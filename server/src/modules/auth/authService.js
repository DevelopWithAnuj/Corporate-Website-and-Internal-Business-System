import { createSessionToken, hashSessionToken } from './session.js';
import { UnauthorizedError, ValidationError } from '../../utils/errors.js';
import {
  runWithDatabaseScope,
  setDatabaseScope,
} from '../../db/requestScope.js';

const ROTATION_INTERVAL_MS = 15 * 60 * 1000;
const ROTATION_GRACE_MS = 10 * 1000;

function toProfile(user) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  };
}

export function createAuthService({
  db,
  supabaseAuth,
  loginThrottle,
  auditService,
  sessionIdleMinutes,
  sessionAbsoluteDays,
  now = () => new Date(),
}) {
  return Object.freeze({
    async forgotPassword(email, context = {}) {
      return runWithDatabaseScope({ accessMode: 'auth' }, async () => {
        const normalizedEmail = email.trim();
        await loginThrottle.delay(normalizedEmail, context.ip ?? 'unknown');
        await loginThrottle.recordFailure(
          normalizedEmail,
          context.ip ?? 'unknown',
        );
        try {
          await supabaseAuth.sendPasswordRecovery({
            email: normalizedEmail,
            redirectTo: context.redirectTo,
          });
          await auditService.record({
            action: 'auth.password_recovery.requested',
            entityType: 'auth',
            ip: context.ip,
            requestId: context.requestId,
            after: {
              identifierHash: loginThrottle.identifierHash(normalizedEmail),
            },
          });
        } catch {
          // Recovery responses remain enumeration-safe and use the same public result.
        }
        return { ok: true };
      });
    },
    async resetPassword(accessToken, password, context = {}) {
      return runWithDatabaseScope({ accessMode: 'auth_reset' }, async () => {
        if (
          typeof accessToken !== 'string' ||
          accessToken.length < 20 ||
          typeof password !== 'string' ||
          password.length < 12
        ) {
          throw new ValidationError('Invalid password reset request');
        }

        let authUser;
        try {
          authUser = await supabaseAuth.getUser(accessToken);
        } catch {
          throw new UnauthorizedError(
            'This password reset link is invalid or has expired.',
          );
        }
        setDatabaseScope({ userId: authUser.id });
        const profile = await db.profile.findFirst({
          where: {
            id: authUser.id,
            isActive: true,
          },
        });
        if (!profile) {
          throw new UnauthorizedError(
            'This password reset link is invalid or has expired.',
          );
        }

        setDatabaseScope({
          accessMode: 'user',
          userId: profile.id,
          userRole: profile.role,
        });
        await supabaseAuth.updateUserById(profile.id, { password });
        await db.session.updateMany({
          where: { userId: profile.id, revokedAt: null },
          data: { revokedAt: now() },
        });
        await db.profile.update({
          where: { id: profile.id },
          data: { mustChangePassword: false, updatedAt: now() },
        });
        await auditService.record({
          actorUserId: profile.id,
          action: 'auth.password.reset.completed',
          entityType: 'auth',
          entityId: profile.id,
          ip: context.ip,
          requestId: context.requestId,
        });
        return { ok: true };
      });
    },
    async login(email, password, context = {}) {
      return runWithDatabaseScope(
        {
          accessMode: 'login',
          loginEmail: email.trim().toLowerCase(),
        },
        async () => {
          await loginThrottle.delay(email, context.ip ?? 'unknown');
          const authResult = await supabaseAuth.signIn(email, password);

          const profile = await db.profile.findFirst({
            where: { email: { equals: email.trim(), mode: 'insensitive' } },
          });
          if (
            !authResult.user ||
            !profile ||
            profile.id !== authResult.user.id ||
            !profile.isActive
          ) {
            await loginThrottle.recordFailure(email, context.ip ?? 'unknown');
            await auditService.record({
              action: 'auth.login.failure',
              entityType: 'auth',
              ip: context.ip,
              requestId: context.requestId,
              after: { identifierHash: loginThrottle.identifierHash(email) },
            });
            return { ok: false };
          }

          setDatabaseScope({
            accessMode: 'user',
            userId: profile.id,
            userRole: profile.role,
          });
          await loginThrottle.clearIdentifier(email);
          const token = createSessionToken();
          const createdAt = now();
          const idleExpiresAt = new Date(
            createdAt.getTime() + sessionIdleMinutes * 60 * 1000,
          );
          const absoluteExpiresAt = new Date(
            createdAt.getTime() + sessionAbsoluteDays * 24 * 60 * 60 * 1000,
          );

          await db.session.create({
            data: {
              userId: profile.id,
              tokenHash: hashSessionToken(token),
              createdAt,
              lastUsedAt: createdAt,
              idleExpiresAt,
              absoluteExpiresAt,
            },
          });

          await db.profile.update({
            where: { id: profile.id },
            data: { lastLoginAt: createdAt },
          });
          try {
            await auditService.record({
              actorUserId: profile.id,
              action: 'auth.login.success',
              entityType: 'auth',
              entityId: profile.id,
              ip: context.ip,
              requestId: context.requestId,
            });
          } catch (error) {
            await db.session.updateMany({
              where: { tokenHash: hashSessionToken(token), revokedAt: null },
              data: { revokedAt: now() },
            });
            throw error;
          }

          return { ok: true, token, profile: toProfile(profile) };
        },
      );
    },

    async authenticate(token, context = {}) {
      if (!token) return undefined;
      const tokenHash = hashSessionToken(token);
      return runWithDatabaseScope(
        { accessMode: 'session', sessionTokenHash: tokenHash },
        async () => {
          let session = await db.session.findUnique({
            where: { tokenHash },
            include: { user: true },
          });
          let isCurrentToken = Boolean(session);
          let tokenHistory;

          if (!session) {
            tokenHistory = await db.sessionTokenHistory.findUnique({
              where: { tokenHash },
              include: { session: { include: { user: true } } },
            });
            session = tokenHistory?.session;
          }
          if (!session || session.revokedAt) return undefined;

          setDatabaseScope({
            accessMode: 'user',
            userId: session.userId,
            userRole: session.user.role,
            sessionId: session.id,
          });

          const current = now();
          if (
            session.idleExpiresAt <= current ||
            session.absoluteExpiresAt <= current ||
            !session.user.isActive
          ) {
            await db.session.updateMany({
              where: { id: session.id, revokedAt: null },
              data: { revokedAt: current },
            });
            return undefined;
          }

          if (!isCurrentToken) {
            if (!tokenHistory || tokenHistory.validUntil <= current) {
              await db.session.updateMany({
                where: { id: session.id, revokedAt: null },
                data: { revokedAt: current },
              });
              await auditService.record({
                actorUserId: session.userId,
                action: 'auth.session.reuse',
                entityType: 'session',
                entityId: session.id,
                ip: context.ip,
                requestId: context.requestId,
                after: { tokenHashPrefix: tokenHash.slice(0, 12) },
              });
              return undefined;
            }

            const accepted = await db.session.updateMany({
              where: {
                id: session.id,
                revokedAt: null,
                idleExpiresAt: { gt: current },
                absoluteExpiresAt: { gt: current },
              },
              data: {
                lastUsedAt: current,
                idleExpiresAt: new Date(
                  Math.min(
                    current.getTime() + sessionIdleMinutes * 60 * 1000,
                    session.absoluteExpiresAt.getTime(),
                  ),
                ),
              },
            });
            if (accepted.count === 0) return undefined;
            return { profile: toProfile(session.user) };
          }

          const lastRotationAt = session.prevValidUntil
            ? session.prevValidUntil.getTime() - ROTATION_GRACE_MS
            : session.createdAt.getTime();
          const shouldRotate =
            current.getTime() - lastRotationAt >= ROTATION_INTERVAL_MS;
          if (shouldRotate) {
            const nextToken = createSessionToken();
            const nextHash = hashSessionToken(nextToken);
            const nextIdleExpiry = new Date(
              Math.min(
                current.getTime() + sessionIdleMinutes * 60 * 1000,
                session.absoluteExpiresAt.getTime(),
              ),
            );
            const graceUntil = new Date(current.getTime() + ROTATION_GRACE_MS);
            const rotated = await db.$queryRaw`
          WITH grace AS (
            SELECT ${graceUntil}::timestamptz AS "valid_until"
          ),
          rotated AS (
            UPDATE "sessions"
            SET "prev_hash" = "token_hash",
                "prev_valid_until" = grace."valid_until",
                "token_hash" = ${nextHash},
                "last_used_at" = ${current},
                "idle_expires_at" = ${nextIdleExpiry}
            FROM grace
            WHERE "sessions"."id" = ${session.id}::uuid
              AND "sessions"."token_hash" = ${tokenHash}
              AND "sessions"."revoked_at" IS NULL
              AND "sessions"."idle_expires_at" > ${current}
              AND "sessions"."absolute_expires_at" > ${current}
            RETURNING "sessions"."id", "sessions"."token_hash"
          ),
          archived AS (
            INSERT INTO "session_token_history" ("session_id", "token_hash", "valid_until")
            SELECT rotated."id", rotated."token_hash", grace."valid_until"
            FROM rotated CROSS JOIN grace
            ON CONFLICT ("token_hash") DO NOTHING
            RETURNING "token_hash"
          )
          SELECT rotated."id"
          FROM rotated
          LEFT JOIN archived ON archived."token_hash" = rotated."token_hash"
        `;

            if (rotated.length > 0) {
              return { profile: toProfile(session.user), token: nextToken };
            }

            const currentHistory = await db.sessionTokenHistory.findUnique({
              where: { tokenHash },
              include: { session: { include: { user: true } } },
            });
            const currentSession = currentHistory?.session;
            if (
              currentSession &&
              currentHistory.validUntil > current &&
              !currentSession.revokedAt &&
              currentSession.user.isActive
            ) {
              return { profile: toProfile(currentSession.user) };
            }
            return undefined;
          }

          const updated = await db.session.updateMany({
            where: {
              id: session.id,
              tokenHash,
              revokedAt: null,
              idleExpiresAt: { gt: current },
              absoluteExpiresAt: { gt: current },
            },
            data: {
              lastUsedAt: current,
              idleExpiresAt: new Date(
                Math.min(
                  current.getTime() + sessionIdleMinutes * 60 * 1000,
                  session.absoluteExpiresAt.getTime(),
                ),
              ),
            },
          });
          if (updated.count > 0) return { profile: toProfile(session.user) };

          const racedHistory = await db.sessionTokenHistory.findUnique({
            where: { tokenHash },
            include: { session: { include: { user: true } } },
          });
          const racedRotation = racedHistory?.session;
          if (
            racedRotation &&
            racedHistory.validUntil > current &&
            !racedRotation.revokedAt &&
            racedRotation.user.isActive
          ) {
            return { profile: toProfile(racedRotation.user) };
          }
          return undefined;
        },
      );
    },

    async logout(token) {
      if (!token) return;
      const tokenHash = hashSessionToken(token);
      return runWithDatabaseScope(
        { accessMode: 'session', sessionTokenHash: tokenHash },
        async () => {
          const activeSession = await db.session.findUnique({
            where: { tokenHash },
            select: { id: true },
          });
          const historicalToken = activeSession
            ? null
            : await db.sessionTokenHistory.findUnique({
                where: { tokenHash },
                select: { sessionId: true },
              });
          const sessionId = activeSession?.id ?? historicalToken?.sessionId;
          if (!sessionId) return;
          setDatabaseScope({ sessionId, accessMode: 'user' });
          await db.session.updateMany({
            where: { id: sessionId, revokedAt: null },
            data: { revokedAt: now() },
          });
        },
      );
    },
  });
}

import { createHash, randomBytes } from 'node:crypto';
import {
  applyDatabaseScope,
  getDatabaseScope,
  runWithDatabaseScope,
  setDatabaseScope,
} from '../../db/requestScope.js';
import {
  ForbiddenError,
  UnauthorizedError,
  ValidationError,
} from '../../utils/errors.js';

const VERIFICATION_TTL_MS = 60 * 60 * 1000;
const GENERIC_SIGNUP_RESULT = Object.freeze({
  accepted: true,
  message: 'If this email can be registered, a verification link will be sent.',
});

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function createToken() {
  return randomBytes(32).toString('base64url');
}

function isDuplicateUserError(error) {
  return (
    error?.code === 'P2002' ||
    error?.code === 'email_exists' ||
    error?.code === 'user_already_exists'
  );
}

function resolveOrigin(requestOrigin, clientOrigins) {
  if (requestOrigin && !clientOrigins.includes(requestOrigin)) {
    throw new ForbiddenError('The request origin is not allowed.');
  }
  const origin = requestOrigin ?? clientOrigins[0];
  if (!origin) throw new Error('A client origin is required for verification.');
  return origin;
}

function verificationUrl(origin, token) {
  const url = new URL('/verify-email', `${origin}/`);
  url.hash = new URLSearchParams({ token }).toString();
  return url.toString();
}

export function createCustomerAuthService({
  db,
  supabaseAuth,
  loginThrottle,
  auditService,
  mailService,
  clientOrigins,
  now = () => new Date(),
}) {
  if (!Array.isArray(clientOrigins) || clientOrigins.length === 0) {
    throw new Error(
      'At least one client origin is required for customer registration',
    );
  }

  const sendVerificationEmail = async (email, token, origin) => {
    const url = verificationUrl(origin, token);
    await mailService.send({
      to: email,
      subject: 'Verify your URJAVYA POWER account',
      text: `Verify your email address to activate your customer account:\n\n${url}\n\nThis link expires in one hour.`,
      html: `<p>Verify your email address to activate your customer account.</p><p><a href="${url}">Verify email</a></p><p>This link expires in one hour.</p>`,
    });
  };

  const resendIfPendingCustomer = async (email, origin) =>
    runWithDatabaseScope(
      { accessMode: 'customer_resend', loginEmail: email },
      async () => {
        const profile = await db.profile.findFirst({
          where: {
            email: { equals: email, mode: 'insensitive' },
            role: 'customer',
            isActive: false,
          },
          select: { id: true },
        });
        if (!profile) return;

        const token = createToken();
        const tokenHash = hashToken(token);
        const expiresAt = new Date(now().getTime() + VERIFICATION_TTL_MS);
        setDatabaseScope({ userId: profile.id });
        await db.$transaction(async (transaction) => {
          await applyDatabaseScope(transaction, getDatabaseScope());
          const verification =
            await transaction.customerEmailVerification.findUnique({
              where: { profileId: profile.id },
              select: { id: true },
            });
          if (verification) {
            await transaction.customerEmailVerification.update({
              where: { profileId: profile.id },
              data: { tokenHash, expiresAt, verifiedAt: null },
            });
          } else {
            await transaction.customerEmailVerification.create({
              data: { profileId: profile.id, tokenHash, expiresAt },
            });
          }
        });
        await sendVerificationEmail(email, token, origin);
      },
    );

  return Object.freeze({
    async register({ email, fullName, password }, context = {}) {
      const normalizedEmail = email.trim().toLowerCase();
      const origin = resolveOrigin(context.origin, clientOrigins);
      await runWithDatabaseScope({ accessMode: 'auth' }, () =>
        loginThrottle.delay(normalizedEmail, context.ip ?? 'unknown'),
      );

      let authUser;
      try {
        authUser = await supabaseAuth.createUser({
          email: normalizedEmail,
          password,
          emailConfirmed: false,
        });
      } catch (error) {
        if (!isDuplicateUserError(error)) throw error;
        await resendIfPendingCustomer(normalizedEmail, origin);
        return GENERIC_SIGNUP_RESULT;
      }

      const token = createToken();
      const tokenHash = hashToken(token);
      const createdAt = now();
      try {
        await runWithDatabaseScope(
          { accessMode: 'customer_signup', userId: authUser.id },
          async () => {
            await db.$transaction(async (transaction) => {
              await applyDatabaseScope(transaction, getDatabaseScope());
              await transaction.profile.create({
                data: {
                  id: authUser.id,
                  email: normalizedEmail,
                  fullName: fullName.trim(),
                  role: 'customer',
                  isActive: false,
                  createdBy: null,
                  createdAt,
                },
              });
              await transaction.customerEmailVerification.create({
                data: {
                  profileId: authUser.id,
                  tokenHash,
                  expiresAt: new Date(
                    createdAt.getTime() + VERIFICATION_TTL_MS,
                  ),
                },
              });
              await auditService.record(
                {
                  action: 'customer.signup.requested',
                  entityType: 'profile',
                  entityId: authUser.id,
                  ip: context.ip,
                  requestId: context.requestId,
                },
                transaction,
              );
            });
          },
        );
        await sendVerificationEmail(normalizedEmail, token, origin);
      } catch (error) {
        const compensationErrors = [];
        try {
          await runWithDatabaseScope({ accessMode: 'system' }, () =>
            db.profile.deleteMany({ where: { id: authUser.id } }),
          );
        } catch (compensationError) {
          compensationErrors.push(compensationError);
        }
        try {
          await supabaseAuth.deleteUser(authUser.id);
        } catch (compensationError) {
          compensationErrors.push(compensationError);
        }
        if (compensationErrors.length > 0) {
          throw new AggregateError(
            [error, ...compensationErrors],
            'Customer registration failed and the new account could not be fully removed',
          );
        }
        throw error;
      }

      return GENERIC_SIGNUP_RESULT;
    },

    async verifyEmail(token, context = {}) {
      if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
        throw new ValidationError(
          'This verification link is invalid or expired.',
        );
      }
      const tokenHash = hashToken(token);
      return runWithDatabaseScope(
        {
          accessMode: 'customer_verify',
          customerVerificationTokenHash: tokenHash,
        },
        async () => {
          await db.$transaction(async (transaction) => {
            const verification =
              await transaction.customerEmailVerification.findUnique({
                where: { tokenHash },
                include: { profile: true },
              });
            if (
              !verification ||
              verification.verifiedAt ||
              verification.expiresAt <= now() ||
              verification.profile.role !== 'customer' ||
              verification.profile.isActive
            ) {
              throw new UnauthorizedError(
                'This verification link is invalid or expired.',
              );
            }

            const userScope = {
              ...getDatabaseScope(),
              userId: verification.profileId,
              userRole: 'customer',
            };
            setDatabaseScope(userScope);
            await applyDatabaseScope(transaction, userScope);
            await supabaseAuth.updateUserById(verification.profileId, {
              email_confirm: true,
            });
            const verifiedAt = now();
            await transaction.profile.update({
              where: { id: verification.profileId },
              data: { isActive: true, updatedAt: verifiedAt },
            });
            await transaction.customerEmailVerification.update({
              where: { id: verification.id },
              data: { verifiedAt },
            });
            await auditService.record(
              {
                actorUserId: verification.profileId,
                action: 'customer.email.verified',
                entityType: 'profile',
                entityId: verification.profileId,
                ip: context.ip,
                requestId: context.requestId,
              },
              transaction,
            );
          });
          return { verified: true };
        },
      );
    },
  });
}

import { createSessionToken, hashSessionToken } from './session.js';

export function createAuthService({
  db,
  supabaseAuth,
  sessionIdleMinutes,
  sessionAbsoluteDays,
}) {
  const now = () => new Date();

  return Object.freeze({
    async login(email, password) {
      const authResult = await supabaseAuth.signIn(email, password);
      if (!authResult.user) return { ok: false };

      const profile = await db.profile.findUnique({
        where: { id: authResult.user.id },
      });
      if (!profile || !profile.isActive) return { ok: false };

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

      return {
        ok: true,
        token,
        profile: {
          id: profile.id,
          email: profile.email,
          fullName: profile.fullName,
          role: profile.role,
        },
      };
    },

    async authenticate(token) {
      if (!token) return undefined;
      const session = await db.session.findUnique({
        where: { tokenHash: hashSessionToken(token) },
        include: { user: true },
      });
      if (!session || session.revokedAt) return undefined;

      const current = now();
      if (
        session.idleExpiresAt <= current ||
        session.absoluteExpiresAt <= current ||
        !session.user.isActive
      ) {
        await db.session.update({
          where: { id: session.id },
          data: { revokedAt: current },
        });
        return undefined;
      }

      await db.session.update({
        where: { id: session.id },
        data: {
          lastUsedAt: current,
          idleExpiresAt: new Date(
            current.getTime() + sessionIdleMinutes * 60 * 1000,
          ),
        },
      });

      return {
        id: session.user.id,
        email: session.user.email,
        fullName: session.user.fullName,
        role: session.user.role,
      };
    },

    async logout(token) {
      if (!token) return;
      await db.session.updateMany({
        where: { tokenHash: hashSessionToken(token), revokedAt: null },
        data: { revokedAt: now() },
      });
    },
  });
}

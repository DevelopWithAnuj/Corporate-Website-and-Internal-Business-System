import { SUPER_ADMIN_LIFECYCLE_LOCK } from './superAdminLock.js';

const MIN_PASSWORD_LENGTH = 12;

async function compensate({ db, supabaseAdmin, profileId, errors }) {
  if (profileId) {
    try {
      await db.profile.deleteMany({ where: { id: profileId } });
    } catch (error) {
      errors.push(error);
    }
    try {
      await supabaseAdmin.deleteUser(profileId);
    } catch (error) {
      errors.push(error);
    }
  }
}

export function createSuperAdminBootstrap({ db, supabaseAdmin, auditService }) {
  return Object.freeze({
    async run({ email, fullName, password, allowExisting = false }) {
      const normalizedEmail = email?.trim().toLowerCase();
      const normalizedName = fullName?.trim();
      if (!normalizedEmail || !normalizedName) {
        throw new Error('Email and full name are required');
      }
      if (
        typeof password !== 'string' ||
        password.length < MIN_PASSWORD_LENGTH
      ) {
        throw new Error(
          `Password must contain at least ${MIN_PASSWORD_LENGTH} characters`,
        );
      }

      let createdUserId;
      try {
        const profile = await db.$transaction(
          async (transaction) => {
            await transaction.$queryRaw`
              SELECT pg_advisory_xact_lock(hashtext(${SUPER_ADMIN_LIFECYCLE_LOCK})) IS NULL
            `;
            const existingCount = await transaction.profile.count({
              where: { role: 'super_admin', isActive: true },
            });
            if (existingCount > 0 && !allowExisting) {
              throw new Error('An active Super Admin already exists');
            }

            const user = await supabaseAdmin.createUser({
              email: normalizedEmail,
              password,
            });
            createdUserId = user.id;

            const profile = await transaction.profile.create({
              data: {
                id: user.id,
                email: normalizedEmail,
                fullName: normalizedName,
                role: 'super_admin',
                isActive: true,
                mustChangePassword: false,
              },
            });
            await auditService.record(
              {
                actorUserId: profile.id,
                action: 'user.bootstrap.super_admin',
                entityType: 'profile',
                entityId: profile.id,
                after: { email: normalizedEmail, role: 'super_admin' },
              },
              transaction,
            );
            return profile;
          },
          { maxWait: 10_000, timeout: 30_000 },
        );

        return { id: profile.id };
      } catch (error) {
        if (!createdUserId) throw error;
        const compensationErrors = [];
        await compensate({
          db,
          supabaseAdmin,
          profileId: createdUserId,
          errors: compensationErrors,
        });
        if (compensationErrors.length > 0) {
          throw new AggregateError(
            [error, ...compensationErrors],
            'Super Admin bootstrap failed and compensation was incomplete',
          );
        }
        throw error;
      }
    },
  });
}

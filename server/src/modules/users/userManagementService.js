import { createHash, randomBytes } from 'node:crypto';
import { hasPermission, STAFF_ROLES } from '../auth/permissions.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../utils/errors.js';
import { SUPER_ADMIN_LIFECYCLE_LOCK } from './superAdminLock.js';
import {
  applyDatabaseScope,
  runWithDatabaseScope,
  setDatabaseScope,
} from '../../db/requestScope.js';

const INVITE_TTL_MS = 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 12;
const PAGE_SIZE_MAX = 100;
const PROFILE_FIELDS = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  role: true,
  managerId: true,
  isActive: true,
  mustChangePassword: true,
  createdAt: true,
  updatedAt: true,
};
const ADMIN_ASSIGNABLE_ROLES = new Set([
  'sales_manager',
  'sales_executive',
  'hr',
]);

function hashInviteToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function createInviteToken() {
  return randomBytes(32).toString('base64url');
}

function inviteUrl(clientOrigin, token) {
  const url = new URL('/accept-invite', `${clientOrigin}/`);
  url.hash = new URLSearchParams({ token }).toString();
  return url.toString();
}

function assertCanManage(actor) {
  if (!actor?.id || !hasPermission(actor.role, 'users:manage')) {
    throw new ForbiddenError();
  }
}

function assertCanAssignRole(actor, role) {
  assertCanManage(actor);
  if (!STAFF_ROLES.includes(role)) {
    throw new ValidationError('The requested staff role is invalid.');
  }
  if (
    actor.role === 'admin' &&
    (!hasPermission(actor.role, 'users:assign-role:staff') ||
      !ADMIN_ASSIGNABLE_ROLES.has(role))
  ) {
    throw new ForbiddenError('Administrators can assign only staff roles.');
  }
  if (actor.role !== 'super_admin' && actor.role !== 'admin') {
    throw new ForbiddenError();
  }
}

function assertCanManageTarget(actor, target) {
  if (!target) throw new NotFoundError('User not found.');
  assertCanManage(actor);
  if (target.role === 'super_admin' && actor.role !== 'super_admin') {
    throw new ForbiddenError(
      'Administrators cannot modify a Super Admin account.',
    );
  }
}

function createProfileData(data) {
  return {
    email: data.email.trim().toLowerCase(),
    fullName: data.fullName.trim(),
    phone: data.phone?.trim() || null,
    role: data.role,
    managerId: data.managerId ?? null,
  };
}

function isDuplicateUserError(error) {
  return (
    error?.code === 'P2002' ||
    error?.code === 'email_exists' ||
    error?.code === 'user_already_exists'
  );
}

async function compensateCreatedUser({ db, supabaseAdmin, userId }) {
  const errors = [];
  try {
    await db.profile.deleteMany({ where: { id: userId } });
  } catch (error) {
    errors.push(error);
  }
  try {
    await supabaseAdmin.deleteUser(userId);
  } catch (error) {
    errors.push(error);
  }
  return errors;
}

export function createUserManagementService({
  db,
  supabaseAdmin,
  auditService,
  mailService,
  clientOrigin,
  clientOrigins = clientOrigin ? [clientOrigin] : [],
  now = () => new Date(),
}) {
  if (clientOrigins.length === 0) {
    throw new Error('At least one client origin is required for invites');
  }
  const resolveClientOrigin = (requestOrigin) => {
    if (requestOrigin && !clientOrigins.includes(requestOrigin)) {
      throw new ForbiddenError('The request origin is not allowed.');
    }
    return requestOrigin ?? clientOrigins[0];
  };

  const sendAccountLinkEmail = async ({ email, subject, action, link }) => {
    if (!mailService) return;
    await mailService.send({
      to: email,
      subject,
      text: `${action}\n\n${link}\n\nThis link is single-use and time-limited. Do not share it.`,
      html: `<p>${action}</p><p><a href="${link}">${action}</a></p><p>This link is single-use and time-limited. Do not share it.</p>`,
    });
  };

  return Object.freeze({
    async invite(actor, data, context = {}) {
      assertCanAssignRole(actor, data.role);
      const origin = resolveClientOrigin(context.origin);
      const profileData = createProfileData(data);
      const token = createInviteToken();
      const tokenHash = hashInviteToken(token);
      let expiresAt;
      const temporaryPassword = randomBytes(48).toString('base64url');
      let createdUserId;

      try {
        const profile = await db.$transaction(
          async (transaction) => {
            if (profileData.managerId) {
              const manager = await transaction.profile.findUnique({
                where: { id: profileData.managerId },
                select: { id: true, isActive: true },
              });
              if (!manager?.isActive) {
                throw new ValidationError(
                  'The selected manager is not active.',
                );
              }
            }
            const user = await supabaseAdmin.createUser({
              email: profileData.email,
              password: temporaryPassword,
              emailConfirmed: false,
            });
            createdUserId = user.id;
            expiresAt = new Date(now().getTime() + INVITE_TTL_MS);
            const createdProfile = await transaction.profile.create({
              data: {
                id: user.id,
                ...profileData,
                isActive: false,
                mustChangePassword: true,
                createdBy: actor.id,
              },
              select: PROFILE_FIELDS,
            });
            await transaction.userInvite.create({
              data: {
                userId: user.id,
                createdBy: actor.id,
                tokenHash,
                expiresAt,
              },
            });
            await auditService.record(
              {
                actorUserId: actor.id,
                action: 'user.invite.created',
                entityType: 'profile',
                entityId: user.id,
                after: { role: profileData.role },
                ...context,
              },
              transaction,
            );
            return createdProfile;
          },
          { maxWait: 10_000, timeout: 30_000 },
        );

        const result = {
          profile,
          inviteUrl: inviteUrl(origin, token),
          expiresAt,
        };
        await sendAccountLinkEmail({
          email: profileData.email,
          subject: 'Invitation to URJAVYA POWER',
          action: 'Accept your staff invitation',
          link: result.inviteUrl,
        });
        return result;
      } catch (error) {
        if (createdUserId) {
          const compensationErrors = await compensateCreatedUser({
            db,
            supabaseAdmin,
            userId: createdUserId,
          });
          if (compensationErrors.length > 0) {
            throw new AggregateError(
              [error, ...compensationErrors],
              'User invitation failed and compensation was incomplete',
            );
          }
        }
        if (isDuplicateUserError(error)) {
          throw new ConflictError('A user with this email already exists.');
        }
        throw error;
      }
    },

    async reinvite(actor, userId, context = {}) {
      assertCanManage(actor);
      const origin = resolveClientOrigin(context.origin);
      const token = createInviteToken();
      const tokenHash = hashInviteToken(token);
      let expiresAt;

      const profile = await db.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT pg_advisory_xact_lock(hashtext(${'urjavya.user-invite.' + userId})) IS NULL
        `;
        expiresAt = new Date(now().getTime() + INVITE_TTL_MS);
        const target = await transaction.profile.findUnique({
          where: { id: userId },
          select: PROFILE_FIELDS,
        });
        assertCanManageTarget(actor, target);
        if (target.isActive) {
          throw new ConflictError('An active user does not need an invite.');
        }
        const pendingInvite = await transaction.userInvite.findUnique({
          where: { userId },
        });
        if (
          !pendingInvite ||
          pendingInvite.acceptedAt ||
          pendingInvite.revokedAt
        ) {
          throw new ConflictError('This user cannot be re-invited.');
        }
        await transaction.userInvite.update({
          where: { userId },
          data: { tokenHash, expiresAt, createdBy: actor.id },
        });
        await auditService.record(
          {
            actorUserId: actor.id,
            action: 'user.invite.resent',
            entityType: 'profile',
            entityId: userId,
            after: { role: target.role },
            ...context,
          },
          transaction,
        );
        return target;
      });

      const result = {
        profile,
        inviteUrl: inviteUrl(origin, token),
        expiresAt,
      };
      await sendAccountLinkEmail({
        email: profile.email,
        subject: 'Invitation to URJAVYA POWER',
        action: 'Accept your staff invitation',
        link: result.inviteUrl,
      });
      return result;
    },

    async acceptInvite({ token, password }, context = {}) {
      if (typeof token !== 'string' || token.length < 32) {
        throw new ValidationError(
          'This invitation link is invalid or expired.',
        );
      }
      if (
        typeof password !== 'string' ||
        password.length < MIN_PASSWORD_LENGTH
      ) {
        throw new ValidationError(
          `Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`,
        );
      }
      const tokenHash = hashInviteToken(token);
      return runWithDatabaseScope(
        {
          accessMode: 'invite',
          inviteTokenHash: tokenHash,
        },
        async () => {
          await db.$transaction(
            async (transaction) => {
              const pendingInvite = await transaction.userInvite.findUnique({
                where: { tokenHash },
                select: { userId: true },
              });
              if (!pendingInvite) {
                throw new ValidationError(
                  'This invitation link is invalid or expired.',
                );
              }
              setDatabaseScope({
                accessMode: 'user',
                userId: pendingInvite.userId,
              });
              await applyDatabaseScope(transaction, {
                accessMode: 'user',
                userId: pendingInvite.userId,
              });
              await transaction.$queryRaw`
            SELECT pg_advisory_xact_lock(hashtext(${'urjavya.user-invite.' + pendingInvite.userId})) IS NULL
          `;
              const acceptedAt = now();
              const invite = await transaction.userInvite.findUnique({
                where: { tokenHash },
                include: { user: true },
              });
              if (
                !invite ||
                invite.acceptedAt ||
                invite.revokedAt ||
                invite.expiresAt <= acceptedAt ||
                invite.user.isActive
              ) {
                throw new ValidationError(
                  'This invitation link is invalid or expired.',
                );
              }

              await supabaseAdmin.updateUserById(invite.userId, {
                password,
                email_confirm: true,
              });
              await transaction.profile.update({
                where: { id: invite.userId },
                data: { isActive: true, mustChangePassword: false },
              });
              await transaction.userInvite.update({
                where: { id: invite.id },
                data: { acceptedAt },
              });
              await auditService.record(
                {
                  actorUserId: invite.userId,
                  action: 'user.invite.accepted',
                  entityType: 'profile',
                  entityId: invite.userId,
                  after: { role: invite.user.role, isActive: true },
                  ...context,
                },
                transaction,
              );
            },
            { maxWait: 10_000, timeout: 30_000 },
          );
          return { accepted: true };
        },
      );
    },

    async list({ actor, page = 1, pageSize = 50, role, isActive }) {
      assertCanManage(actor);
      const boundedPageSize = Math.min(pageSize, PAGE_SIZE_MAX);
      const where = {
        role: role ?? { in: STAFF_ROLES },
        ...(role && { role }),
        ...(isActive !== undefined && { isActive }),
      };
      const [users, total] = await Promise.all([
        db.profile.findMany({
          where,
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          skip: (page - 1) * boundedPageSize,
          take: boundedPageSize,
          select: PROFILE_FIELDS,
        }),
        db.profile.count({ where }),
      ]);
      return {
        users,
        pagination: {
          page,
          pageSize: boundedPageSize,
          total,
          totalPages: Math.ceil(total / boundedPageSize),
        },
      };
    },

    async updateProfile(actor, userId, changes, context = {}) {
      assertCanManage(actor);
      return db.$transaction(async (transaction) => {
        const before = await transaction.profile.findUnique({
          where: { id: userId },
          select: PROFILE_FIELDS,
        });
        assertCanManageTarget(actor, before);
        const data = {
          ...(changes.fullName !== undefined && {
            fullName: changes.fullName.trim(),
          }),
          ...(changes.phone !== undefined && {
            phone: changes.phone?.trim() || null,
          }),
          ...(changes.managerId !== undefined && {
            managerId: changes.managerId,
          }),
        };
        if (changes.managerId) {
          if (changes.managerId === userId) {
            throw new ValidationError('A user cannot be their own manager.');
          }
          const manager = await transaction.profile.findUnique({
            where: { id: changes.managerId },
            select: { id: true, isActive: true },
          });
          if (!manager?.isActive) {
            throw new ValidationError('The selected manager is not active.');
          }
        }
        const updated = await transaction.profile.update({
          where: { id: userId },
          data,
          select: PROFILE_FIELDS,
        });
        await auditService.record(
          {
            actorUserId: actor.id,
            action: 'user.profile.updated',
            entityType: 'profile',
            entityId: userId,
            before,
            after: updated,
            ...context,
          },
          transaction,
        );
        return updated;
      });
    },

    async generateRecoveryLink(actor, userId, context = {}) {
      if (
        !hasPermission(actor?.role, 'users:reset-password:all') &&
        !hasPermission(actor?.role, 'users:reset-password:staff')
      ) {
        throw new ForbiddenError();
      }
      const target = await db.profile.findUnique({
        where: { id: userId },
        select: PROFILE_FIELDS,
      });
      assertCanManageTarget(actor, target);
      if (!target.isActive) {
        throw new ConflictError('An inactive user cannot reset a password.');
      }
      const origin = resolveClientOrigin(context.origin);
      const recoveryUrl = await supabaseAdmin.generateRecoveryLink({
        email: target.email,
        redirectTo: new URL('/reset-password', `${origin}/`).toString(),
      });
      await auditService.record({
        actorUserId: actor.id,
        action: 'user.password.recovery_link.created',
        entityType: 'profile',
        entityId: userId,
        ...context,
      });
      await sendAccountLinkEmail({
        email: target.email,
        subject: 'URJAVYA POWER password recovery',
        action: 'Reset your password',
        link: recoveryUrl,
      });
      return { recoveryUrl };
    },

    async changeRole(actor, userId, role, context = {}) {
      assertCanAssignRole(actor, role);
      const updated = await db.$transaction(
        async (transaction) => {
          await transaction.$queryRaw`
            SELECT pg_advisory_xact_lock(hashtext(${SUPER_ADMIN_LIFECYCLE_LOCK})) IS NULL
          `;
          await transaction.$queryRaw`
            SELECT pg_advisory_xact_lock(hashtext(${'urjavya.user-invite.' + userId})) IS NULL
          `;
          const before = await transaction.profile.findUnique({
            where: { id: userId },
            select: PROFILE_FIELDS,
          });
          assertCanManageTarget(actor, before);
          if (before.role === 'customer') {
            throw new ForbiddenError(
              'Customer accounts cannot be promoted through staff role management.',
            );
          }
          if (before.role === role) return before;
          if (before.isActive && before.role === 'super_admin') {
            const activeSuperAdmins = await transaction.profile.count({
              where: { role: 'super_admin', isActive: true },
            });
            if (activeSuperAdmins <= 1) {
              throw new ConflictError(
                'The last active Super Admin cannot be demoted.',
              );
            }
          }
          const changed = await transaction.profile.update({
            where: { id: userId },
            data: { role },
            select: PROFILE_FIELDS,
          });
          await auditService.record(
            {
              actorUserId: actor.id,
              action: 'user.role.changed',
              entityType: 'profile',
              entityId: userId,
              before: { role: before.role },
              after: { role: changed.role },
              ...context,
            },
            transaction,
          );
          return changed;
        },
        { maxWait: 10_000, timeout: 30_000 },
      );
      return updated;
    },

    async disable(actor, userId, context = {}) {
      assertCanManage(actor);
      let banApplied = false;
      try {
        return await db.$transaction(
          async (transaction) => {
            await transaction.$queryRaw`
              SELECT pg_advisory_xact_lock(hashtext(${SUPER_ADMIN_LIFECYCLE_LOCK})) IS NULL
            `;
            await transaction.$queryRaw`
              SELECT pg_advisory_xact_lock(hashtext(${'urjavya.user-invite.' + userId})) IS NULL
            `;
            const before = await transaction.profile.findUnique({
              where: { id: userId },
              select: PROFILE_FIELDS,
            });
            assertCanManageTarget(actor, before);
            const pendingInvite = before.isActive
              ? null
              : await transaction.userInvite.findUnique({
                  where: { userId },
                });
            if (before.isActive && before.role === 'super_admin') {
              const activeSuperAdmins = await transaction.profile.count({
                where: { role: 'super_admin', isActive: true },
              });
              if (activeSuperAdmins <= 1) {
                throw new ConflictError(
                  'The last active Super Admin cannot be disabled.',
                );
              }
            }

            await supabaseAdmin.banUser(userId);
            banApplied = true;
            if (pendingInvite) {
              await transaction.userInvite.update({
                where: { userId },
                data: { revokedAt: now() },
              });
            }
            const updated = await transaction.profile.update({
              where: { id: userId },
              data: { isActive: false },
              select: PROFILE_FIELDS,
            });
            await transaction.session.updateMany({
              where: { userId, revokedAt: null },
              data: { revokedAt: now() },
            });
            await auditService.record(
              {
                actorUserId: actor.id,
                action: 'user.disabled',
                entityType: 'profile',
                entityId: userId,
                before: { isActive: before.isActive, role: before.role },
                after: { isActive: false, role: before.role },
                ...context,
              },
              transaction,
            );
            return updated;
          },
          { maxWait: 10_000, timeout: 30_000 },
        );
      } catch (error) {
        if (banApplied) {
          try {
            await supabaseAdmin.unbanUser(userId);
          } catch (compensationError) {
            throw new AggregateError(
              [error, compensationError],
              'User disable failed and the Supabase ban could not be rolled back',
            );
          }
        }
        throw error;
      }
    },
  });
}

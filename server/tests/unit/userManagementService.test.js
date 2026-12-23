import assert from 'node:assert/strict';
import test from 'node:test';
import { createUserManagementService } from '../../src/modules/users/userManagementService.js';

const SUPER_ADMIN_ID = '11111111-1111-4111-8111-111111111111';
const SECOND_SUPER_ADMIN_ID = '22222222-2222-4222-8222-222222222222';
const ADMIN_ID = '33333333-3333-4333-8333-333333333333';
const FIXED_NOW = new Date('2026-12-19T12:00:00.000Z');

function createDependencies({ profiles = [], failAudit = false } = {}) {
  const state = {
    profiles: new Map(profiles.map((profile) => [profile.id, { ...profile }])),
    invites: new Map(),
    auditEvents: [],
    createdUsers: [],
    deletedUsers: [],
    authUpdates: [],
    recoveryRequests: [],
    revokedSessions: [],
    advisoryLockQueries: [],
  };
  let currentTime = FIXED_NOW;
  const now = () => currentTime;
  const transaction = {
    $queryRaw: async (strings) => {
      const query = strings.join('');
      if (query.includes('pg_advisory_xact_lock')) {
        state.advisoryLockQueries.push(query);
      }
      return [];
    },
    profile: {
      create: async ({ data }) => {
        const profile = {
          ...data,
          createdAt: FIXED_NOW,
          updatedAt: FIXED_NOW,
        };
        state.profiles.set(profile.id, profile);
        return profile;
      },
      findUnique: async ({ where }) => state.profiles.get(where.id) ?? null,
      update: async ({ where, data }) => {
        const profile = { ...state.profiles.get(where.id), ...data };
        state.profiles.set(where.id, profile);
        return profile;
      },
      count: async ({ where }) =>
        [...state.profiles.values()].filter(
          (profile) =>
            profile.role === where.role && profile.isActive === where.isActive,
        ).length,
      findMany: async () => [...state.profiles.values()],
    },
    userInvite: {
      create: async ({ data }) => {
        const invite = {
          ...data,
          id: `invite-${state.invites.size + 1}`,
          acceptedAt: null,
        };
        state.invites.set(invite.userId, invite);
        return invite;
      },
      findUnique: async ({ where, include }) => {
        const invite = where.userId
          ? state.invites.get(where.userId)
          : [...state.invites.values()].find(
              (item) => item.tokenHash === where.tokenHash,
            );
        if (!invite) return null;
        return include
          ? { ...invite, user: state.profiles.get(invite.userId) }
          : invite;
      },
      update: async ({ where, data }) => {
        const invite = where.userId
          ? state.invites.get(where.userId)
          : [...state.invites.values()].find((item) => item.id === where.id);
        Object.assign(invite, data);
        return invite;
      },
    },
    session: {
      updateMany: async ({ where, data }) => {
        state.revokedSessions.push({ where, data });
        return { count: 2 };
      },
    },
  };
  const db = {
    profile: {
      deleteMany: async ({ where }) => state.profiles.delete(where.id),
      findUnique: async ({ where }) => state.profiles.get(where.id) ?? null,
    },
    $transaction: async (callback) => callback(transaction),
  };
  const supabaseAdmin = {
    createUser: async ({ email, password, emailConfirmed }) => {
      const user = {
        id: `auth-user-${state.createdUsers.length + 1}`,
        email,
        password,
        emailConfirmed,
      };
      state.createdUsers.push(user);
      return user;
    },
    deleteUser: async (id) => state.deletedUsers.push(id),
    updateUserById: async (id, attributes) => {
      state.authUpdates.push({ id, attributes });
      return { id };
    },
    banUser: async (id) =>
      state.authUpdates.push({ id, attributes: { ban_duration: '876000h' } }),
    unbanUser: async (id) =>
      state.authUpdates.push({ id, attributes: { ban_duration: 'none' } }),
    generateRecoveryLink: async (input) => {
      state.recoveryRequests.push(input);
      return 'https://auth.example.com/recovery-link';
    },
  };
  const auditService = {
    record: async (event) => {
      if (failAudit) throw new Error('audit unavailable');
      state.auditEvents.push(event);
    },
  };
  const service = createUserManagementService({
    db,
    supabaseAdmin,
    auditService,
    clientOrigin: 'https://staff.example.com',
    now,
  });

  return {
    service,
    state,
    setNow(value) {
      currentTime = value;
    },
  };
}

function parseInviteToken(url) {
  return new URLSearchParams(new URL(url).hash.slice(1)).get('token');
}

function profile(id, role = 'super_admin', isActive = true) {
  return {
    id,
    email: `${id}@example.com`,
    fullName: 'Test User',
    phone: null,
    role,
    managerId: null,
    isActive,
    mustChangePassword: false,
    createdAt: FIXED_NOW,
    updatedAt: FIXED_NOW,
  };
}

test('creates a hashed, one-hour invite and leaves the profile inactive', async () => {
  const { service, state } = createDependencies({
    profiles: [profile(SUPER_ADMIN_ID)],
  });

  const result = await service.invite(
    { id: SUPER_ADMIN_ID, role: 'super_admin' },
    {
      email: ' New.Staff@Example.com ',
      fullName: ' New Staff ',
      role: 'sales_executive',
    },
  );
  const token = parseInviteToken(result.inviteUrl);
  const storedInvite = state.invites.get(result.profile.id);

  assert.equal(result.profile.email, 'new.staff@example.com');
  assert.equal(result.profile.fullName, 'New Staff');
  assert.equal(result.profile.isActive, false);
  assert.equal(result.profile.mustChangePassword, true);
  assert.equal(state.createdUsers[0].emailConfirmed, false);
  assert.equal(
    result.expiresAt.getTime() - FIXED_NOW.getTime(),
    60 * 60 * 1000,
  );
  assert.equal(new URL(result.inviteUrl).pathname, '/accept-invite');
  assert.ok(token);
  assert.notEqual(storedInvite.tokenHash, token);
  assert.equal(state.auditEvents[0].action, 'user.invite.created');
});

test('prevents Administrators from assigning privileged roles or managing a Super Admin', async () => {
  const { service, state } = createDependencies({
    profiles: [
      profile(ADMIN_ID, 'admin'),
      profile(SUPER_ADMIN_ID),
      profile(SECOND_SUPER_ADMIN_ID),
    ],
  });

  test('prevents staff role changes from promoting customer accounts', async () => {
    const customerId = '44444444-4444-4444-8444-444444444444';
    const { service, state } = createDependencies({
      profiles: [
        {
          id: customerId,
          email: 'customer@example.com',
          fullName: 'Customer',
          role: 'customer',
          isActive: true,
        },
      ],
    });

    await assert.rejects(
      service.changeRole(
        { id: SUPER_ADMIN_ID, role: 'super_admin' },
        customerId,
        'sales_executive',
      ),
      { statusCode: 403 },
    );
    assert.equal(state.profiles.get(customerId).role, 'customer');
  });
  const admin = { id: ADMIN_ID, role: 'admin' };

  await assert.rejects(
    service.invite(admin, {
      email: 'admin2@example.com',
      fullName: 'Another Admin',
      role: 'admin',
    }),
    { statusCode: 403 },
  );
  await assert.rejects(
    service.changeRole(admin, SUPER_ADMIN_ID, 'sales_manager'),
    { statusCode: 403 },
  );
  assert.equal(state.createdUsers.length, 0);
});

test('rejects invites with an unknown manager before creating a Supabase user', async () => {
  const { service, state } = createDependencies({
    profiles: [profile(SUPER_ADMIN_ID)],
  });

  await assert.rejects(
    service.invite(
      { id: SUPER_ADMIN_ID, role: 'super_admin' },
      {
        email: 'staff@example.com',
        fullName: 'Staff',
        role: 'sales_executive',
        managerId: SECOND_SUPER_ADMIN_ID,
      },
    ),
    { statusCode: 400 },
  );
  assert.equal(state.createdUsers.length, 0);
});

test('allows authorized staff to request a recovery link and rejects unauthorized roles', async () => {
  const { service, state } = createDependencies({
    profiles: [
      profile(ADMIN_ID, 'admin'),
      profile(SUPER_ADMIN_ID),
      profile(SECOND_SUPER_ADMIN_ID, 'sales_executive'),
    ],
  });

  const result = await service.generateRecoveryLink(
    { id: ADMIN_ID, role: 'admin' },
    SECOND_SUPER_ADMIN_ID,
  );
  assert.equal(result.recoveryUrl, 'https://auth.example.com/recovery-link');
  assert.equal(
    state.recoveryRequests[0].redirectTo,
    'https://staff.example.com/reset-password',
  );
  await assert.rejects(
    service.generateRecoveryLink(
      { id: SECOND_SUPER_ADMIN_ID, role: 'sales_executive' },
      ADMIN_ID,
    ),
    { statusCode: 403 },
  );
  assert.equal(state.recoveryRequests.length, 1);
});

test('accepts a valid invite once and rejects reuse', async () => {
  const { service, state } = createDependencies({
    profiles: [profile(SUPER_ADMIN_ID)],
  });
  const result = await service.invite(
    { id: SUPER_ADMIN_ID, role: 'super_admin' },
    {
      email: 'staff@example.com',
      fullName: 'Staff',
      role: 'hr',
    },
  );
  const token = parseInviteToken(result.inviteUrl);

  assert.deepEqual(
    await service.acceptInvite({ token, password: 'a-strong-password' }),
    {
      accepted: true,
    },
  );
  assert.equal(state.profiles.get(result.profile.id).isActive, true);
  assert.ok(state.invites.get(result.profile.id).acceptedAt);
  assert.deepEqual(state.authUpdates[0], {
    id: result.profile.id,
    attributes: {
      password: 'a-strong-password',
      email_confirm: true,
    },
  });
  await assert.rejects(
    service.acceptInvite({ token, password: 'another-strong-password' }),
    /invalid or expired/,
  );
});

test('re-inviting rotates the stored token and invalidates the previous link', async () => {
  const { service, state } = createDependencies({
    profiles: [profile(SUPER_ADMIN_ID)],
  });
  const actor = { id: SUPER_ADMIN_ID, role: 'super_admin' };
  const firstInvite = await service.invite(actor, {
    email: 'staff@example.com',
    fullName: 'Staff',
    role: 'hr',
  });
  const firstToken = parseInviteToken(firstInvite.inviteUrl);
  const secondInvite = await service.reinvite(actor, firstInvite.profile.id);
  const secondToken = parseInviteToken(secondInvite.inviteUrl);

  assert.notEqual(firstToken, secondToken);
  assert.notEqual(
    state.invites.get(firstInvite.profile.id).tokenHash,
    firstToken,
  );
  await assert.rejects(
    service.acceptInvite({
      token: firstToken,
      password: 'a-strong-password',
    }),
    /invalid or expired/,
  );
  assert.deepEqual(
    await service.acceptInvite({
      token: secondToken,
      password: 'a-strong-password',
    }),
    { accepted: true },
  );
});

test('rejects expired invite links', async () => {
  const { service, setNow } = createDependencies({
    profiles: [profile(SUPER_ADMIN_ID)],
  });
  const result = await service.invite(
    { id: SUPER_ADMIN_ID, role: 'super_admin' },
    {
      email: 'staff@example.com',
      fullName: 'Staff',
      role: 'hr',
    },
  );
  setNow(new Date(FIXED_NOW.getTime() + 60 * 60 * 1000));

  await assert.rejects(
    service.acceptInvite({
      token: parseInviteToken(result.inviteUrl),
      password: 'a-strong-password',
    }),
    /invalid or expired/,
  );
});

test('disabling a pending invitation revokes the link and bans the inactive auth user', async () => {
  const { service, state } = createDependencies({
    profiles: [profile(SUPER_ADMIN_ID)],
  });
  const result = await service.invite(
    { id: SUPER_ADMIN_ID, role: 'super_admin' },
    {
      email: 'pending@example.com',
      fullName: 'Pending Staff',
      role: 'hr',
    },
  );
  const token = parseInviteToken(result.inviteUrl);

  await service.disable(
    { id: SUPER_ADMIN_ID, role: 'super_admin' },
    result.profile.id,
  );

  assert.ok(state.invites.get(result.profile.id).revokedAt);
  assert.deepEqual(state.authUpdates.at(-1), {
    id: result.profile.id,
    attributes: { ban_duration: '876000h' },
  });
  await assert.rejects(
    service.acceptInvite({ token, password: 'a-strong-password' }),
    /invalid or expired/,
  );
});

test('blocks disabling the last Super Admin and revokes sessions when disabling another user', async () => {
  const lastAdminDependencies = createDependencies({
    profiles: [profile(SUPER_ADMIN_ID)],
  });
  await assert.rejects(
    lastAdminDependencies.service.disable(
      { id: SUPER_ADMIN_ID, role: 'super_admin' },
      SUPER_ADMIN_ID,
    ),
    /last active Super Admin/,
  );
  await assert.rejects(
    lastAdminDependencies.service.changeRole(
      { id: SUPER_ADMIN_ID, role: 'super_admin' },
      SUPER_ADMIN_ID,
      'admin',
    ),
    /last active Super Admin/,
  );
  assert.equal(lastAdminDependencies.state.authUpdates.length, 0);

  const { service, state } = createDependencies({
    profiles: [
      profile(SUPER_ADMIN_ID),
      profile(SECOND_SUPER_ADMIN_ID),
      profile(ADMIN_ID, 'admin'),
    ],
  });
  const actor = { id: SUPER_ADMIN_ID, role: 'super_admin' };

  const disabled = await service.disable(actor, ADMIN_ID);

  assert.equal(disabled.isActive, false);
  assert.deepEqual(state.authUpdates.at(-1), {
    id: ADMIN_ID,
    attributes: { ban_duration: '876000h' },
  });
  assert.equal(state.revokedSessions.length, 1);
  assert.equal(state.revokedSessions[0].where.userId, ADMIN_ID);
  assert.equal(state.auditEvents.at(-1).action, 'user.disabled');
  assert.ok(state.advisoryLockQueries.length > 0);
  assert.ok(state.advisoryLockQueries.every((query) => /IS NULL/i.test(query)));
});

test('rolls back the Supabase ban when the required disable audit fails', async () => {
  const { service, state } = createDependencies({
    profiles: [
      profile(SUPER_ADMIN_ID),
      profile(SECOND_SUPER_ADMIN_ID),
      profile(ADMIN_ID, 'admin'),
    ],
    failAudit: true,
  });

  await assert.rejects(
    service.disable({ id: SUPER_ADMIN_ID, role: 'super_admin' }, ADMIN_ID),
    /audit unavailable/,
  );
  assert.deepEqual(state.authUpdates, [
    { id: ADMIN_ID, attributes: { ban_duration: '876000h' } },
    { id: ADMIN_ID, attributes: { ban_duration: 'none' } },
  ]);
});

test('compensates the Supabase user when invite auditing fails', async () => {
  const { service, state } = createDependencies({
    profiles: [profile(SUPER_ADMIN_ID)],
    failAudit: true,
  });

  await assert.rejects(
    service.invite(
      { id: SUPER_ADMIN_ID, role: 'super_admin' },
      {
        email: 'staff@example.com',
        fullName: 'Staff',
        role: 'hr',
      },
    ),
    /audit unavailable/,
  );
  assert.deepEqual(state.deletedUsers, ['auth-user-1']);
});

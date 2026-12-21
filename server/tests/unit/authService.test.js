import assert from 'node:assert/strict';
import test from 'node:test';
import { createAuthService as createAuthServiceUnderTest } from '../../src/modules/auth/authService.js';
import { hashSessionToken } from '../../src/modules/auth/session.js';

function createAuthService(options) {
  return createAuthServiceUnderTest({
    loginThrottle: {
      delay: async () => 0,
      recordFailure: async () => {},
      clearIdentifier: async () => {},
      identifierHash: (identifier) => identifier,
    },
    auditService: { record: async () => {} },
    ...options,
  });
}

function createDb() {
  const state = {
    profile: {
      id: '11111111-1111-4111-8111-111111111111',
      email: 'staff@example.com',
      fullName: 'Staff Member',
      role: 'admin',
      isActive: true,
    },
    session: undefined,
    history: new Map(),
  };

  return {
    state,
    profile: {
      findUnique: async () => state.profile,
      findFirst: async () => state.profile,
      update: async ({ data }) => {
        Object.assign(state.profile, data);
      },
    },
    session: {
      create: async ({ data }) => {
        state.session = {
          id: '22222222-2222-4222-8222-222222222222',
          ...data,
          prevHash: null,
          prevValidUntil: null,
          revokedAt: null,
        };
      },
      findUnique: async ({ where }) =>
        state.session?.tokenHash === where.tokenHash
          ? { ...state.session, user: state.profile }
          : null,
      findFirst: async ({ where }) => {
        const matches =
          (!where.id || state.session?.id === where.id) &&
          ((!where.prevHash && !where.tokenHash) ||
            state.session?.prevHash === where.prevHash ||
            state.session?.tokenHash === where.tokenHash);
        return matches ? { ...state.session, user: state.profile } : null;
      },
      updateMany: async ({ where, data }) => {
        const matches =
          state.session &&
          (!where.id || state.session.id === where.id) &&
          (!where.userId || state.session.userId === where.userId) &&
          (!where.tokenHash || state.session.tokenHash === where.tokenHash) &&
          (!where.prevHash || state.session.prevHash === where.prevHash) &&
          (!where.revokedAt || state.session.revokedAt === where.revokedAt) &&
          (!where.idleExpiresAt ||
            state.session.idleExpiresAt > where.idleExpiresAt.gt) &&
          (!where.absoluteExpiresAt ||
            state.session.absoluteExpiresAt > where.absoluteExpiresAt.gt) &&
          (!where.prevValidUntil ||
            state.session.prevValidUntil > where.prevValidUntil.gt);
        if (matches) Object.assign(state.session, data);
        return { count: matches ? 1 : 0 };
      },
    },
    sessionTokenHistory: {
      findUnique: async ({ where, select }) => {
        const history = state.history.get(where.tokenHash);
        if (!history) return null;
        if (select) return { sessionId: history.sessionId };
        return {
          ...history,
          session: { ...state.session, user: state.profile },
        };
      },
    },
    $queryRaw: async (_strings, ...values) => {
      const [
        prevValidUntil,
        tokenHash,
        lastUsedAt,
        idleExpiresAt,
        id,
        oldHash,
      ] = values;
      if (
        state.session?.id !== id ||
        state.session.tokenHash !== oldHash ||
        state.session.revokedAt ||
        state.session.idleExpiresAt <= lastUsedAt ||
        state.session.absoluteExpiresAt <= lastUsedAt
      ) {
        return [];
      }
      state.session.prevHash = state.session.tokenHash;
      state.session.prevValidUntil = prevValidUntil;
      state.history.set(oldHash, {
        sessionId: id,
        tokenHash: oldHash,
        validUntil: prevValidUntil,
      });
      state.session.tokenHash = tokenHash;
      state.session.lastUsedAt = lastUsedAt;
      state.session.idleExpiresAt = idleExpiresAt;
      return [{ id }];
    },
  };
}

test('login creates an active session and returns a safe profile', async () => {
  const db = createDb();
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () => ({
        user: { id: db.state.profile.id },
      }),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
  });

  const result = await service.login('staff@example.com', 'password123');
  assert.equal(result.ok, true);
  assert.match(result.token, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(result.profile, {
    id: db.state.profile.id,
    email: db.state.profile.email,
    fullName: db.state.profile.fullName,
    role: db.state.profile.role,
  });
  assert.ok(db.state.session.tokenHash);
  assert.ok(db.state.profile.lastLoginAt instanceof Date);
});

test('login rejects a Supabase user without an active profile', async () => {
  const db = createDb();
  db.state.profile.isActive = false;
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () => ({
        user: { id: db.state.profile.id },
      }),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
  });

  assert.deepEqual(await service.login('staff@example.com', 'password123'), {
    ok: false,
  });
});

test('login rejects a Supabase user without a profile row', async () => {
  const db = createDb();
  db.profile.findFirst = async () => null;
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () => ({
        user: { id: db.state.profile.id },
      }),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
  });

  assert.deepEqual(await service.login('staff@example.com', 'password123'), {
    ok: false,
  });
  assert.equal(db.state.session, undefined);
});

test('login audits failures and successful sessions with request context', async () => {
  const db = createDb();
  const auditEvents = [];
  const failedIdentifiers = [];
  const clearedIdentifiers = [];
  let validCredentials = false;
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () =>
        validCredentials ? { user: { id: db.state.profile.id } } : {},
    },
    loginThrottle: {
      delay: async () => 0,
      recordFailure: async (identifier) => failedIdentifiers.push(identifier),
      clearIdentifier: async (identifier) =>
        clearedIdentifiers.push(identifier),
      identifierHash: (identifier) => `hash:${identifier}`,
    },
    auditService: {
      record: async (event) => auditEvents.push(event),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
  });

  assert.deepEqual(
    await service.login('unknown@example.com', 'password123', {
      ip: '192.0.2.1',
      requestId: 'request-failed',
    }),
    { ok: false },
  );
  assert.deepEqual(failedIdentifiers, ['unknown@example.com']);
  assert.equal(auditEvents[0].action, 'auth.login.failure');
  assert.equal(auditEvents[0].entityId, undefined);
  assert.equal(auditEvents[0].requestId, 'request-failed');

  validCredentials = true;
  const success = await service.login('staff@example.com', 'password123', {
    ip: '192.0.2.1',
    requestId: 'request-success',
  });
  assert.equal(success.ok, true);
  assert.equal(auditEvents[1].action, 'auth.login.success');
  assert.equal(auditEvents[1].actorUserId, db.state.profile.id);
  assert.equal(auditEvents[1].requestId, 'request-success');
  assert.deepEqual(clearedIdentifiers, ['staff@example.com']);
});

test('authenticate rejects expired sessions and revokes them', async () => {
  const db = createDb();
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () => ({ user: { id: db.state.profile.id } }),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
  });
  db.state.session = {
    id: '22222222-2222-4222-8222-222222222222',
    tokenHash: hashSessionToken('token'),
    prevHash: null,
    revokedAt: null,
    idleExpiresAt: new Date(0),
    absoluteExpiresAt: new Date(Date.now() + 60_000),
  };

  assert.equal(await service.authenticate('token'), undefined);
  assert.ok(db.state.session.revokedAt instanceof Date);
});

test('authenticate rejects sessions at the absolute lifetime boundary', async () => {
  const db = createDb();
  let current = new Date('2026-12-19T00:00:00.000Z');
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () => ({ user: { id: db.state.profile.id } }),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
    now: () => current,
  });
  const login = await service.login('staff@example.com', 'password123');
  current = new Date(current.getTime() + 30 * 24 * 60 * 60 * 1000);
  db.state.session.idleExpiresAt = new Date(current.getTime() + 60_000);

  assert.equal(await service.authenticate(login.token), undefined);
  assert.equal(db.state.session.revokedAt.getTime(), current.getTime());
});

test('authenticate revokes a session when its profile is disabled', async () => {
  const db = createDb();
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () => ({ user: { id: db.state.profile.id } }),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
  });
  const login = await service.login('staff@example.com', 'password123');
  db.state.profile.isActive = false;

  assert.equal(await service.authenticate(login.token), undefined);
  assert.ok(db.state.session.revokedAt instanceof Date);
});

test('authenticate rotates an aged session and accepts parallel use during grace', async () => {
  const db = createDb();
  let current = new Date('2026-12-19T00:00:00.000Z');
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () => ({ user: { id: db.state.profile.id } }),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
    now: () => current,
  });
  const login = await service.login('staff@example.com', 'password123');
  current = new Date(current.getTime() + 10 * 60 * 1000);
  await service.authenticate(login.token);
  current = new Date(current.getTime() + 5 * 60 * 1000);

  const [first, parallel] = await Promise.all([
    service.authenticate(login.token),
    service.authenticate(login.token),
  ]);

  const rotated = first.token ? first : parallel;
  assert.ok(rotated.token);
  assert.deepEqual(first.profile ?? first, parallel.profile ?? parallel);
  assert.notEqual(db.state.session.prevHash, db.state.session.tokenHash);
  assert.equal(
    (await service.authenticate(login.token)).profile.email,
    'staff@example.com',
  );
});

test('reuse of a rotated session token outside grace revokes that session', async () => {
  const db = createDb();
  const auditEvents = [];
  let current = new Date('2026-12-19T00:00:00.000Z');
  const service = createAuthService({
    db,
    supabaseAuth: {
      signIn: async () => ({ user: { id: db.state.profile.id } }),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
    now: () => current,
    auditService: {
      record: async (event) => auditEvents.push(event),
    },
  });
  const login = await service.login('staff@example.com', 'password123');
  current = new Date(current.getTime() + 15 * 60 * 1000);
  const firstRotation = await service.authenticate(login.token);
  current = new Date(current.getTime() + 15 * 60 * 1000);
  const secondRotation = await service.authenticate(firstRotation.token);
  assert.ok(secondRotation.token);
  current = new Date(current.getTime() + 10 * 1000);

  assert.equal(await service.authenticate(login.token), undefined);
  assert.ok(db.state.session.revokedAt instanceof Date);
  assert.equal(auditEvents[1].action, 'auth.session.reuse');
});

test('forgot password returns safely and sends one recovery link', async () => {
  const db = createDb();
  let recovery;
  const auditEvents = [];
  const service = createAuthService({
    db,
    supabaseAuth: {
      sendPasswordRecovery: async (request) => {
        recovery = request;
      },
    },
    loginThrottle: {
      delay: async () => 0,
      recordFailure: async () => {},
      identifierHash: (identifier) => `hash:${identifier}`,
    },
    auditService: {
      record: async (event) => auditEvents.push(event),
    },
  });

  assert.deepEqual(
    await service.forgotPassword('Staff@Example.com', {
      ip: '192.0.2.10',
      redirectTo: 'https://example.test/reset-password',
    }),
    { ok: true },
  );
  assert.equal(recovery.email, 'Staff@Example.com');
  assert.equal(recovery.redirectTo, 'https://example.test/reset-password');
  assert.equal(auditEvents[0].action, 'auth.password_recovery.requested');
});

test('reset password updates Supabase, revokes sessions and audits success', async () => {
  const db = createDb();
  let updatedPassword;
  const auditEvents = [];
  const service = createAuthService({
    db,
    supabaseAuth: {
      getUser: async () => ({ id: db.state.profile.id }),
      updateUserById: async (id, attributes) => {
        assert.equal(id, db.state.profile.id);
        updatedPassword = attributes.password;
      },
    },
    auditService: {
      record: async (event) => auditEvents.push(event),
    },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
  });

  db.state.session = {
    id: '22222222-2222-4222-8222-222222222222',
    userId: db.state.profile.id,
    revokedAt: null,
  };
  const result = await service.resetPassword(
    'recovery-access-token-value',
    'new-password-123',
    { ip: '192.0.2.11', requestId: 'reset-request' },
  );

  assert.deepEqual(result, { ok: true });
  assert.equal(updatedPassword, 'new-password-123');
  assert.ok(db.state.session.revokedAt instanceof Date);
  assert.equal(db.state.profile.mustChangePassword, false);
  assert.equal(auditEvents[0].action, 'auth.password.reset.completed');
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { createAuthService } from '../../src/modules/auth/authService.js';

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
  };

  return {
    state,
    profile: {
      findUnique: async () => state.profile,
      update: async ({ data }) => {
        Object.assign(state.profile, data);
      },
    },
    session: {
      create: async ({ data }) => {
        state.session = { ...data, revokedAt: null };
      },
      findUnique: async () => ({
        ...state.session,
        user: state.profile,
      }),
      update: async ({ data }) => {
        Object.assign(state.session, data);
      },
      updateMany: async ({ data }) => {
        Object.assign(state.session, data);
      },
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

test('authenticate rejects expired sessions and revokes them', async () => {
  const db = createDb();
  const service = createAuthService({
    db,
    supabaseAuth: { signIn: async () => ({}) },
    sessionIdleMinutes: 30,
    sessionAbsoluteDays: 30,
  });
  db.state.session = {
    id: '22222222-2222-4222-8222-222222222222',
    tokenHash: 'unused',
    revokedAt: null,
    idleExpiresAt: new Date(0),
    absoluteExpiresAt: new Date(Date.now() + 60_000),
  };

  assert.equal(await service.authenticate('token'), undefined);
  assert.ok(db.state.session.revokedAt instanceof Date);
});

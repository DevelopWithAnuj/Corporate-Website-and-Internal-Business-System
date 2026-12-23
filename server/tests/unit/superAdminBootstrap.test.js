import assert from 'node:assert/strict';
import test from 'node:test';
import { createSuperAdminBootstrap } from '../../src/modules/users/superAdminBootstrap.js';

function createDependencies({ existingCount = 0, failProfile = false } = {}) {
  const state = {
    profile: undefined,
    createdUser: undefined,
    deletedUsers: [],
    deletedProfiles: [],
    lockAcquired: false,
    lockQuery: '',
    auditEvents: [],
  };
  const db = {
    profile: {
      deleteMany: async ({ where }) => {
        state.deletedProfiles.push(where.id);
        state.profile = undefined;
      },
    },
    $transaction: async (callback) =>
      callback({
        $queryRaw: async (strings) => {
          state.lockAcquired = true;
          state.lockQuery = strings.join('');
          return [];
        },
        profile: {
          count: async () => existingCount,
          create: async ({ data }) => {
            if (failProfile) throw new Error('profile insertion failed');
            state.profile = data;
            return data;
          },
        },
      }),
  };
  const supabaseAdmin = {
    createUser: async ({ email }) => {
      state.createdUser = {
        id: '11111111-1111-4111-8111-111111111111',
        email,
      };
      return state.createdUser;
    },
    deleteUser: async (id) => state.deletedUsers.push(id),
  };
  const auditService = {
    record: async (event) => state.auditEvents.push(event),
  };

  return {
    state,
    db,
    supabaseAdmin,
    auditService,
    bootstrap: createSuperAdminBootstrap({ db, supabaseAdmin, auditService }),
  };
}

const credentials = {
  email: ' Owner@Example.com ',
  fullName: ' Sample Owner ',
  password: 'a-secure-password',
};

test('creates the first Super Admin under a database advisory lock and audits it', async () => {
  const { bootstrap, state } = createDependencies();

  const result = await bootstrap.run(credentials);

  assert.equal(state.lockAcquired, true);
  assert.match(state.lockQuery, /pg_advisory_xact_lock[\s\S]*IS NULL/i);
  assert.equal(result.id, state.createdUser.id);
  assert.equal(state.profile.email, 'owner@example.com');
  assert.equal(state.profile.fullName, 'Sample Owner');
  assert.equal(state.profile.role, 'super_admin');
  assert.equal(state.profile.isActive, true);
  assert.equal('password' in state.profile, false);
  assert.equal(state.auditEvents[0].action, 'user.bootstrap.super_admin');
  assert.equal(state.auditEvents[0].entityId, state.profile.id);
});

test('refuses another active Super Admin unless the explicit override is given', async () => {
  const dependencies = createDependencies({ existingCount: 1 });

  await assert.rejects(
    dependencies.bootstrap.run(credentials),
    /active Super Admin already exists/,
  );
  assert.equal(dependencies.state.createdUser, undefined);

  const override = createDependencies({ existingCount: 1 });
  assert.equal(
    (
      await override.bootstrap.run({
        ...credentials,
        allowExisting: true,
      })
    ).id,
    override.state.profile.id,
  );
});

test('compensates by deleting the Supabase user when profile creation fails', async () => {
  const { bootstrap, state } = createDependencies({ failProfile: true });

  await assert.rejects(bootstrap.run(credentials), /profile insertion failed/);
  assert.deepEqual(state.deletedUsers, [state.createdUser.id]);
});

test('compensates both records when the required audit write fails', async () => {
  const dependencies = createDependencies();
  dependencies.auditService.record = async () => {
    throw new Error('audit unavailable');
  };

  await assert.rejects(
    dependencies.bootstrap.run(credentials),
    /audit unavailable/,
  );
  assert.deepEqual(dependencies.state.deletedProfiles, [
    dependencies.state.createdUser.id,
  ]);
  assert.deepEqual(dependencies.state.deletedUsers, [
    dependencies.state.createdUser.id,
  ]);
});

test('rejects passwords below the configured minimum before making external calls', async () => {
  const { bootstrap, state } = createDependencies();

  await assert.rejects(
    bootstrap.run({ ...credentials, password: 'short' }),
    /at least 12 characters/,
  );
  assert.equal(state.createdUser, undefined);
});

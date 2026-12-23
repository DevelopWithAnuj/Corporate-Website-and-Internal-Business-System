import assert from 'node:assert/strict';
import test from 'node:test';
import { createCustomerAuthService } from '../../src/modules/auth/customerAuthService.js';
import { hashSessionToken } from '../../src/modules/auth/session.js';

const CUSTOMER_ID = '11111111-1111-4111-8111-111111111111';
const NOW = new Date('2026-12-23T00:00:00.000Z');

function createHarness() {
  const state = {
    profile: null,
    verification: null,
    authUserOptions: null,
    sentMail: [],
    confirmed: false,
  };
  const transaction = {
    $queryRaw: async () => [],
    profile: {
      create: async ({ data }) => {
        state.profile = { ...data, updatedAt: NOW };
      },
      update: async ({ data }) => Object.assign(state.profile, data),
    },
    customerEmailVerification: {
      create: async ({ data }) => {
        state.verification = {
          id: 'verification-1',
          ...data,
          verifiedAt: null,
        };
      },
      findUnique: async ({ where, include }) => {
        const verification =
          state.verification?.tokenHash === where.tokenHash ||
          state.verification?.profileId === where.profileId
            ? state.verification
            : null;
        if (!verification) return null;
        return include
          ? { ...verification, profile: state.profile }
          : verification;
      },
      update: async ({ data }) => Object.assign(state.verification, data),
    },
  };
  const db = {
    profile: {
      findFirst: async () => null,
      deleteMany: async () => ({ count: 1 }),
    },
    $transaction: async (callback) => callback(transaction),
  };
  const service = createCustomerAuthService({
    db,
    supabaseAuth: {
      createUser: async (options) => {
        state.authUserOptions = options;
        return { id: CUSTOMER_ID };
      },
      deleteUser: async () => {},
      updateUserById: async (_id, attributes) => {
        state.confirmed = attributes.email_confirm;
      },
    },
    loginThrottle: { delay: async () => 0 },
    auditService: { record: async () => {} },
    mailService: {
      send: async (message) => state.sentMail.push(message),
    },
    clientOrigins: ['https://urjavya.example'],
    now: () => NOW,
  });
  return { service, state };
}

test('customer registration creates an inactive customer and sends verification', async () => {
  const { service, state } = createHarness();

  const result = await service.register(
    {
      email: ' New.Customer@Example.com ',
      fullName: ' New Customer ',
      password: 'a-strong-customer-password',
    },
    { origin: 'https://urjavya.example' },
  );

  assert.equal(result.accepted, true);
  assert.equal(state.profile.id, CUSTOMER_ID);
  assert.equal(state.profile.email, 'new.customer@example.com');
  assert.equal(state.profile.fullName, 'New Customer');
  assert.equal(state.profile.role, 'customer');
  assert.equal(state.profile.isActive, false);
  assert.equal(state.authUserOptions.emailConfirmed, false);
  assert.equal(state.sentMail.length, 1);
  assert.match(state.sentMail[0].text, /\/verify-email#token=/);
  const link = new URL(state.sentMail[0].text.split('\n')[2]);
  const token = new URLSearchParams(link.hash.slice(1)).get('token');
  assert.equal(state.verification.tokenHash, hashSessionToken(token));
  assert.equal(state.verification.tokenHash.includes(token), false);
});

test('customer verification activates only the account with the matching token', async () => {
  const { service, state } = createHarness();
  await service.register(
    {
      email: 'customer@example.com',
      fullName: 'Customer',
      password: 'a-strong-customer-password',
    },
    { origin: 'https://urjavya.example' },
  );
  const link = new URL(state.sentMail[0].text.split('\n')[2]);
  const token = new URLSearchParams(link.hash.slice(1)).get('token');

  assert.deepEqual(await service.verifyEmail(token), { verified: true });
  assert.equal(state.confirmed, true);
  assert.equal(state.profile.isActive, true);
  assert.ok(state.verification.verifiedAt instanceof Date);
});

test('customer verification rejects malformed and expired links', async () => {
  const { service, state } = createHarness();
  await assert.rejects(service.verifyEmail('invalid'), {
    statusCode: 400,
  });

  state.verification = {
    id: 'verification-1',
    profileId: CUSTOMER_ID,
    tokenHash: hashSessionToken('a'.repeat(43)),
    expiresAt: new Date(NOW.getTime() - 1),
    verifiedAt: null,
  };
  state.profile = {
    id: CUSTOMER_ID,
    email: 'customer@example.com',
    role: 'customer',
    isActive: false,
  };
  await assert.rejects(service.verifyEmail('a'.repeat(43)), {
    statusCode: 401,
  });
  assert.equal(state.profile.isActive, false);
});

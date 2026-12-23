import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createCustomerRoutes } from '../../src/modules/customers/routes.js';
import { silentLogger } from '../helpers.js';

const CUSTOMER_ID = '11111111-1111-4111-8111-111111111111';

function createCustomerApp({ profile, customerProjectService }) {
  return createApp({
    logger: silentLogger,
    customerRoutes: createCustomerRoutes({
      customerProjectService,
      authService: {
        authenticate: async () => ({ profile }),
      },
      sessionCookieName: '__Host-sid',
      cookieSecure: true,
      sessionIdleMinutes: 30,
    }),
  });
}

test('customers can only request their own project dashboard', async () => {
  let requestedCustomerId;
  const app = createCustomerApp({
    profile: { id: CUSTOMER_ID, role: 'customer' },
    customerProjectService: {
      listForCustomer: async (customerId) => {
        requestedCustomerId = customerId;
        return [];
      },
    },
  });

  const res = await request(app)
    .get('/api/v1/customer-projects/me/projects')
    .set('Cookie', '__Host-sid=customer-session');

  assert.equal(res.status, 200);
  assert.deepEqual(res.body.data.projects, []);
  assert.equal(requestedCustomerId, CUSTOMER_ID);
});

test('staff and customers cannot cross project API permissions', async () => {
  const customerService = {
    listForCustomer: async () => [],
    listForStaff: async () => [],
  };
  const customerApp = createCustomerApp({
    profile: { id: CUSTOMER_ID, role: 'customer' },
    customerProjectService: customerService,
  });
  const staffApp = createCustomerApp({
    profile: { id: CUSTOMER_ID, role: 'hr' },
    customerProjectService: customerService,
  });

  const customerDenied = await request(customerApp)
    .get('/api/v1/customer-projects/projects')
    .set('Cookie', '__Host-sid=customer-session');
  const staffDenied = await request(staffApp)
    .get('/api/v1/customer-projects/me/projects')
    .set('Cookie', '__Host-sid=staff-session');

  assert.equal(customerDenied.status, 403);
  assert.equal(staffDenied.status, 403);
});

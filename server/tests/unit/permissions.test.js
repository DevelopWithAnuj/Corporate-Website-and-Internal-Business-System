import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOwnershipFilter,
  getDataScope,
  hasPermission,
  PERMISSION_MATRIX,
  PERMISSIONS_BY_ROLE,
  STAFF_ROLES,
} from '../../src/modules/auth/permissions.js';

test('every role and permission combination matches the provisional matrix', () => {
  for (const [permission, allowedRoles] of Object.entries(PERMISSION_MATRIX)) {
    for (const role of STAFF_ROLES) {
      assert.equal(
        hasPermission(role, permission),
        allowedRoles.includes(role),
        `${role} ${allowedRoles.includes(role) ? 'should' : 'should not'} have ${permission}`,
      );
    }
  }

  for (const role of STAFF_ROLES) {
    assert.deepEqual(
      PERMISSIONS_BY_ROLE[role],
      Object.keys(PERMISSION_MATRIX).filter((permission) =>
        PERMISSION_MATRIX[permission].includes(role),
      ),
    );
  }
});

test('unknown roles and permissions deny access by default', () => {
  assert.equal(hasPermission('unknown', 'leads:read:all'), false);
  assert.equal(hasPermission('admin', 'leads:unlisted'), false);
  assert.equal(getDataScope('hr', 'leads', 'read'), undefined);
  assert.equal(hasPermission('customer', 'customer-projects:read:self'), true);
  assert.equal(hasPermission('customer', 'users:manage'), false);
  assert.equal(hasPermission('customer', 'customer-projects:manage'), false);
});

test('scope selection prefers all, then team, then own records', () => {
  assert.equal(getDataScope('admin', 'leads', 'read'), 'all');
  assert.equal(getDataScope('sales_manager', 'leads', 'read'), 'team');
  assert.equal(getDataScope('sales_executive', 'leads', 'read'), 'own');
});

test('ownership filters fail closed and query own/team records in scope', () => {
  assert.deepEqual(buildOwnershipFilter('all'), {});
  assert.deepEqual(buildOwnershipFilter('own', 'user-1'), {
    ownerUserId: 'user-1',
  });
  assert.deepEqual(buildOwnershipFilter('team', 'manager-1'), {
    OR: [
      { ownerUserId: 'manager-1' },
      { ownerUser: { managerId: 'manager-1' } },
    ],
  });
  assert.throws(() => buildOwnershipFilter('own'), /actor ID is required/);
  assert.throws(
    () => buildOwnershipFilter('unexpected', 'user-1'),
    /Unknown data scope/,
  );
});

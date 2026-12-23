export const STAFF_ROLES = Object.freeze([
  'super_admin',
  'admin',
  'sales_manager',
  'sales_executive',
  'hr',
]);
export const ACCOUNT_ROLES = Object.freeze([...STAFF_ROLES, 'customer']);

export const PERMISSIONS = Object.freeze({
  AUTH_SESSION_SELF: 'auth:session:self',
  USERS_MANAGE: 'users:manage',
  CUSTOMER_PROJECTS_READ_SELF: 'customer-projects:read:self',
  CUSTOMER_PROJECTS_READ_ALL: 'customer-projects:read:all',
  CUSTOMER_PROJECTS_MANAGE: 'customer-projects:manage',
});

const matrix = {
  'auth:session:self': [...STAFF_ROLES, 'customer'],
  'users:manage': ['super_admin', 'admin'],
  'customer-projects:read:self': ['customer'],
  'customer-projects:read:all': ['super_admin', 'admin'],
  'customer-projects:manage': ['super_admin', 'admin'],
  'users:assign-role:all': ['super_admin'],
  'users:assign-role:staff': ['admin'],
  'users:reset-password:all': ['super_admin'],
  'users:reset-password:staff': ['admin'],
  'audit:read': ['super_admin', 'admin'],
  'system-config:manage': ['super_admin', 'admin'],
  'products:read': ['super_admin', 'admin', 'sales_manager', 'sales_executive'],
  'products:write': ['super_admin', 'admin'],
  'products:price:read': ['super_admin', 'admin'],
  'products:price:manage': ['super_admin', 'admin'],
  'leads:read:all': ['super_admin', 'admin'],
  'leads:read:team': ['sales_manager'],
  'leads:read:own': ['sales_executive'],
  'leads:create': ['super_admin', 'admin', 'sales_manager', 'sales_executive'],
  'leads:edit:all': ['super_admin', 'admin'],
  'leads:edit:team': ['sales_manager'],
  'leads:edit:own': ['sales_executive'],
  'leads:assign:all': ['super_admin', 'admin'],
  'leads:assign:team': ['sales_manager'],
  'leads:delete:all': ['super_admin', 'admin'],
  'leads:export:all': ['super_admin', 'admin'],
  'customers:read:all': ['super_admin', 'admin'],
  'customers:read:team': ['sales_manager'],
  'customers:read:own': ['sales_executive'],
  'customers:edit:all': ['super_admin', 'admin'],
  'customers:edit:team': ['sales_manager'],
  'customers:edit:own': ['sales_executive'],
  'quotations:create:all': ['super_admin', 'admin'],
  'quotations:create:team': ['sales_manager'],
  'quotations:create:own': ['sales_executive'],
  'quotations:edit-draft:all': ['super_admin', 'admin'],
  'quotations:edit-draft:team': ['sales_manager'],
  'quotations:edit-draft:own': ['sales_executive'],
  'quotations:read:all': ['super_admin', 'admin'],
  'quotations:read:team': ['sales_manager'],
  'quotations:read:own': ['sales_executive'],
  'quotations:approve:all': ['super_admin', 'admin'],
  'quotations:approve:team': ['sales_manager'],
  'quotations:send:all': ['super_admin', 'admin'],
  'quotations:send:team': ['sales_manager'],
  'quotations:send:own': ['sales_executive'],
  'quotations:override:all': ['super_admin', 'admin'],
  'quotations:override:team': ['sales_manager'],
  'quotations:delete-draft:all': ['super_admin', 'admin'],
  'calculator:use': [
    'super_admin',
    'admin',
    'sales_manager',
    'sales_executive',
  ],
  'jobs:manage': ['super_admin', 'admin', 'hr'],
  'applications:manage': ['super_admin', 'hr'],
  'resumes:download': ['super_admin', 'hr'],
  'dashboard:read:all': ['super_admin', 'admin'],
  'dashboard:read:team': ['sales_manager'],
  'dashboard:read:own': ['sales_executive'],
  'dashboard:read:hr': ['hr'],
};

export const PERMISSION_MATRIX = Object.freeze(
  Object.fromEntries(
    Object.entries(matrix).map(([permission, roles]) => [
      permission,
      Object.freeze([...roles]),
    ]),
  ),
);

export const PERMISSIONS_BY_ROLE = Object.freeze(
  Object.fromEntries(
    ACCOUNT_ROLES.map((role) => [
      role,
      Object.freeze(
        Object.entries(PERMISSION_MATRIX)
          .filter(([, roles]) => roles.includes(role))
          .map(([permission]) => permission),
      ),
    ]),
  ),
);

const permissionSet = new Set(Object.keys(PERMISSION_MATRIX));

export function isKnownPermission(permission) {
  return permissionSet.has(permission);
}

export function hasPermission(role, permission) {
  return PERMISSION_MATRIX[permission]?.includes(role) ?? false;
}

export function getDataScope(role, resource, action) {
  for (const scope of ['all', 'team', 'own']) {
    if (hasPermission(role, `${resource}:${action}:${scope}`)) return scope;
  }
  return undefined;
}

export function buildOwnershipFilter(
  scope,
  actorId,
  {
    ownerField = 'ownerUserId',
    ownerRelation = 'ownerUser',
    managerField = 'managerId',
  } = {},
) {
  if (scope === 'all') return {};
  if (!actorId) throw new Error('An actor ID is required for scoped queries');
  if (scope === 'own') return { [ownerField]: actorId };
  if (scope === 'team') {
    return {
      OR: [
        { [ownerField]: actorId },
        { [ownerRelation]: { [managerField]: actorId } },
      ],
    };
  }
  throw new Error(`Unknown data scope: ${scope}`);
}

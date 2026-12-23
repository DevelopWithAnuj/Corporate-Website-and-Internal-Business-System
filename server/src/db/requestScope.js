import { AsyncLocalStorage } from 'node:async_hooks';

const scopeStorage = new AsyncLocalStorage();
const SCOPE_SETTINGS = Object.freeze([
  ['app.access_mode', 'accessMode'],
  ['app.user_id', 'userId'],
  ['app.user_role', 'userRole'],
  ['app.login_email', 'loginEmail'],
  ['app.login_identifier_hash', 'loginIdentifierHash'],
  ['app.login_ip_hash', 'loginIpHash'],
  ['app.session_token_hash', 'sessionTokenHash'],
  ['app.session_id', 'sessionId'],
  ['app.invite_token_hash', 'inviteTokenHash'],
  ['app.customer_verification_token_hash', 'customerVerificationTokenHash'],
]);

export function runWithDatabaseScope(scope, callback) {
  return scopeStorage.run({ ...scope }, callback);
}

export function setDatabaseScope(scope) {
  const current = scopeStorage.getStore();
  if (!current) {
    throw new Error('Database scope is not active for this request');
  }
  Object.assign(current, scope);
}

export function getDatabaseScope() {
  return scopeStorage.getStore();
}

export async function applyDatabaseScope(transaction, scope) {
  const values = SCOPE_SETTINGS.map(([, key]) => scope[key] ?? '');
  await transaction.$queryRaw`
    SELECT
      set_config('app.access_mode', ${values[0]}, true),
      set_config('app.user_id', ${values[1]}, true),
      set_config('app.user_role', ${values[2]}, true),
      set_config('app.login_email', ${values[3]}, true),
      set_config('app.login_identifier_hash', ${values[4]}, true),
      set_config('app.login_ip_hash', ${values[5]}, true),
      set_config('app.session_token_hash', ${values[6]}, true),
      set_config('app.session_id', ${values[7]}, true),
      set_config('app.invite_token_hash', ${values[8]}, true),
      set_config('app.customer_verification_token_hash', ${values[9]}, true)
  `;
}

export function createScopedPrismaClient(client) {
  return new Proxy(client, {
    get(target, property) {
      const value = Reflect.get(target, property, target);
      if (typeof property === 'string' && isModelDelegate(value)) {
        return new Proxy(value, {
          get(delegate, operation) {
            const method = Reflect.get(delegate, operation, delegate);
            if (typeof method !== 'function') return method;
            return (...args) => {
              const scope = scopeStorage.getStore();
              if (!scope) return Reflect.apply(method, delegate, args);
              return target.$transaction(async (transaction) => {
                await applyDatabaseScope(transaction, scope);
                return Reflect.apply(
                  transaction[property][operation],
                  transaction[property],
                  args,
                );
              });
            };
          },
        });
      }

      if (
        property === '$queryRaw' ||
        property === '$queryRawUnsafe' ||
        property === '$executeRaw' ||
        property === '$executeRawUnsafe'
      ) {
        return (...args) => {
          const scope = scopeStorage.getStore();
          if (!scope) return Reflect.apply(value, target, args);
          return target.$transaction(async (transaction) => {
            await applyDatabaseScope(transaction, scope);
            return Reflect.apply(transaction[property], transaction, args);
          });
        };
      }

      if (property === '$transaction') {
        return (callback, options) => {
          if (typeof callback !== 'function') {
            throw new TypeError(
              'Scoped database transactions require a callback',
            );
          }
          const scope = scopeStorage.getStore();
          return target.$transaction(async (transaction) => {
            if (scope) await applyDatabaseScope(transaction, scope);
            return callback(transaction);
          }, options);
        };
      }

      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

function isModelDelegate(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.findMany === 'function' &&
    typeof value.findUnique === 'function'
  );
}

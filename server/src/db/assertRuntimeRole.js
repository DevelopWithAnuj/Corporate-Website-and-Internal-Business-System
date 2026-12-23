const MAX_CONNECTION_ATTEMPTS = 3;
const CONNECTION_RETRY_DELAY_MS = 500;

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function isDatabaseUnreachable(error) {
  return (
    error?.name === 'PrismaClientInitializationError' &&
    /Can't reach database server/i.test(error.message)
  );
}

export async function assertRuntimeRole(db) {
  let role;
  for (let attempt = 1; attempt <= MAX_CONNECTION_ATTEMPTS; attempt += 1) {
    try {
      [role] = await db.$queryRaw`
        SELECT
          current_user AS name,
          r.rolsuper AS is_superuser,
          r.rolbypassrls AS bypasses_rls
        FROM pg_roles r
        WHERE r.rolname = current_user
      `;
      break;
    } catch (error) {
      if (
        !isDatabaseUnreachable(error) ||
        attempt === MAX_CONNECTION_ATTEMPTS
      ) {
        throw error;
      }
      console.warn(
        `Database connection unavailable; retrying runtime role check (${attempt}/${MAX_CONNECTION_ATTEMPTS - 1}).`,
      );
      await wait(CONNECTION_RETRY_DELAY_MS);
    }
  }

  if (role?.name !== 'app_role' || role.is_superuser || role.bypasses_rls) {
    throw new Error(
      'Runtime database connection must use app_role without superuser or RLS-bypass privileges.',
    );
  }
}

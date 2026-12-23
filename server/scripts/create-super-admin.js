import { createHmac } from 'node:crypto';
import { ConfigError, loadEnvFile, parseConfig } from '../src/config/index.js';
import { createSupabaseAuth } from '../src/modules/auth/supabaseAuth.js';
import { createSuperAdminBootstrap } from '../src/modules/users/superAdminBootstrap.js';
import { createAuditService } from '../src/services/audit.js';
import { runWithDatabaseScope } from '../src/db/requestScope.js';
import { assertRuntimeRole } from '../src/db/assertRuntimeRole.js';

async function main() {
  loadEnvFile();
  parseConfig();

  const { SUPER_ADMIN_EMAIL, SUPER_ADMIN_NAME, SUPER_ADMIN_PASSWORD } =
    process.env;
  if (!SUPER_ADMIN_EMAIL || !SUPER_ADMIN_NAME || !SUPER_ADMIN_PASSWORD) {
    throw new Error(
      'Set SUPER_ADMIN_EMAIL, SUPER_ADMIN_NAME and SUPER_ADMIN_PASSWORD in the current shell',
    );
  }

  const { default: db } = await import('../src/db/db.js');
  try {
    await assertRuntimeRole(db);
    const supabaseAuth = createSupabaseAuth();
    const auditService = createAuditService({
      db,
      hashIp: (ip) =>
        createHmac('sha256', process.env.SUPABASE_SECRET_KEY)
          .update(ip)
          .digest('hex'),
    });
    const bootstrap = createSuperAdminBootstrap({
      db,
      supabaseAdmin: supabaseAuth,
      auditService,
    });
    const allowExisting = process.argv.includes('--allow-existing-super-admin');
    await runWithDatabaseScope({ accessMode: 'system' }, () =>
      bootstrap.run({
        email: SUPER_ADMIN_EMAIL,
        fullName: SUPER_ADMIN_NAME,
        password: SUPER_ADMIN_PASSWORD,
        allowExisting,
      }),
    );
    console.log('Super Admin bootstrap completed.');
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  const errorType =
    error instanceof ConfigError ? error.name : (error?.name ?? 'Error');
  console.error(`Super Admin bootstrap failed (${errorType}).`);
  process.exitCode = 1;
});

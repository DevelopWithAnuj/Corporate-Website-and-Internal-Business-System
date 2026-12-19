# Prisma database migrations

The schema is `server/prisma/schema.prisma`. The initial migration creates the
base tables, enables Row Level Security (RLS), creates the `app_role`, and
grants least-privilege table access.

Commands run from the repository root:

```text
npm --prefix server run prisma:generate
npm --prefix server run prisma:validate
npm --prefix server run prisma:migrate
```

`prisma:migrate` applies checked-in migrations to `DATABASE_URL`. Run it only
with a database user that has permission to create types, tables, roles, and
RLS settings. Do not run it against production without a backup and a reviewed
migration plan.

## Rollback notes

The initial migration is additive. If it must be rolled back, use a database
administrator to:

1. Drop the `app_role` grants and role.
2. Drop the four base tables in dependency order: `files`, `audit_logs`,
   `sessions`, and `profiles`.
3. Drop the `StaffRole` and `FileVisibility` enum types.
4. Remove the migration record from `_prisma_migrations` only after the database
   objects are removed.

Do not run a destructive rollback against a database containing real data.

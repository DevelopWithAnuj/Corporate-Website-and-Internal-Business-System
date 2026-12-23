# Prisma database migrations

The schema is `server/prisma/schema.prisma`. The initial migration creates the
base tables, enables Row Level Security (RLS), creates the `app_role`, and
grants table permissions. The later
`20261221000000_request_scoped_rls` migration replaces broad policies with
request-scoped policies and revokes table grants from `PUBLIC`, `anon`, and
`authenticated`. The customer migrations add a customer-only account role,
email-verification records, customer project timelines, and scoped RLS. The
runtime role is separate from the migration administrator. Direct Supabase
sign-ups remain disabled; customer registration is created server-side and
requires email verification.

Commands run from the repository root:

```text
npm --prefix server run prisma:generate
npm --prefix server run prisma:validate
npm --prefix server run prisma:migrate
```

The API uses `DATABASE_URL`, which must be the restricted runtime role and must
not bypass RLS. Use Supabase's session pooler if the direct endpoint is not
reachable from the runtime network. Prisma CLI migration commands use `MIGRATION_DATABASE_URL`, a
privileged direct connection that can create types, tables, roles, and RLS
settings. Keep these credentials separate. Do not run migrations against
production without a backup and a reviewed migration plan.

## Deployment status

On 23 Dec 2026, all seven checked-in migrations were applied to the confirmed
development Supabase database. `prisma migrate status` reported the database
up to date, and `prisma migrate diff` between the database and Prisma schema
returned an empty migration. This verifies the development database only; it
does not confirm production state or authorize a production deployment.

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

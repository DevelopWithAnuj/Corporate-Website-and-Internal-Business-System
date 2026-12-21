CREATE TABLE "auth_login_attempts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "identifier_hash" TEXT NOT NULL,
    "ip_hash" TEXT NOT NULL,
    "failed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_login_attempts_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "auth_login_attempts_identifier_hash_failed_at_idx"
    ON "auth_login_attempts"("identifier_hash", "failed_at");

CREATE INDEX "auth_login_attempts_ip_hash_failed_at_idx"
    ON "auth_login_attempts"("ip_hash", "failed_at");

ALTER TABLE "auth_login_attempts" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "auth_login_attempts" FROM PUBLIC;
GRANT SELECT, INSERT, DELETE ON "auth_login_attempts" TO app_role;

ALTER TABLE "audit_logs" ALTER COLUMN "entity_id" DROP NOT NULL;

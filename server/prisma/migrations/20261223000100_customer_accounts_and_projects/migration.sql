CREATE TYPE "CustomerProjectStatus" AS ENUM (
    'enquiry_received',
    'site_survey_scheduled',
    'site_survey_completed',
    'proposal_sent',
    'approved',
    'installation_scheduled',
    'installation_in_progress',
    'testing',
    'completed',
    'on_hold'
);

CREATE TABLE "customer_email_verifications" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "profile_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "verified_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_email_verifications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "customer_projects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "status" "CustomerProjectStatus" NOT NULL DEFAULT 'enquiry_received',
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "customer_projects_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "customer_project_updates" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "project_id" UUID NOT NULL,
    "status" "CustomerProjectStatus" NOT NULL,
    "message" VARCHAR(1000),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_project_updates_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "customer_email_verifications_profile_id_key"
    ON "customer_email_verifications"("profile_id");
CREATE UNIQUE INDEX "customer_email_verifications_token_hash_key"
    ON "customer_email_verifications"("token_hash");
CREATE INDEX "customer_email_verifications_expires_at_idx"
    ON "customer_email_verifications"("expires_at");
CREATE INDEX "customer_projects_customer_id_updated_at_idx"
    ON "customer_projects"("customer_id", "updated_at");
CREATE INDEX "customer_projects_status_updated_at_idx"
    ON "customer_projects"("status", "updated_at");
CREATE INDEX "customer_project_updates_project_id_created_at_idx"
    ON "customer_project_updates"("project_id", "created_at");

ALTER TABLE "customer_email_verifications"
    ADD CONSTRAINT "customer_email_verifications_profile_id_fkey"
    FOREIGN KEY ("profile_id") REFERENCES "profiles"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "customer_projects"
    ADD CONSTRAINT "customer_projects_customer_id_fkey"
    FOREIGN KEY ("customer_id") REFERENCES "profiles"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "customer_projects"
    ADD CONSTRAINT "customer_projects_created_by_fkey"
    FOREIGN KEY ("created_by") REFERENCES "profiles"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "customer_project_updates"
    ADD CONSTRAINT "customer_project_updates_project_id_fkey"
    FOREIGN KEY ("project_id") REFERENCES "customer_projects"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "customer_project_updates"
    ADD CONSTRAINT "customer_project_updates_created_by_fkey"
    FOREIGN KEY ("created_by") REFERENCES "profiles"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "customer_email_verifications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "customer_projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "customer_project_updates" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
    "customer_email_verifications",
    "customer_projects",
    "customer_project_updates"
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    "customer_email_verifications",
    "customer_projects",
    "customer_project_updates"
TO app_role;

DROP POLICY IF EXISTS "profiles_select_scoped" ON "profiles";
CREATE POLICY "profiles_select_scoped"
    ON "profiles"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR "manager_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR (
            current_setting('app.access_mode', true) = 'login'
            AND lower("email") = lower(current_setting('app.login_email', true))
        )
        OR (
            current_setting('app.access_mode', true) = 'auth_reset'
            AND "id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
        OR (
            current_setting('app.access_mode', true) = 'session'
            AND (
                EXISTS (
                    SELECT 1
                    FROM "sessions" s
                    WHERE s."user_id" = "profiles"."id"
                      AND s."token_hash" = current_setting('app.session_token_hash', true)
                )
                OR EXISTS (
                    SELECT 1
                    FROM "session_token_history" h
                    WHERE h."token_hash" = current_setting('app.session_token_hash', true)
                      AND EXISTS (
                          SELECT 1
                          FROM "sessions" s
                          WHERE s."id" = h."session_id"
                            AND s."user_id" = "profiles"."id"
                      )
                )
            )
        )
        OR (
            current_setting('app.access_mode', true) = 'invite'
            AND EXISTS (
                SELECT 1
                FROM "user_invites" i
                WHERE i."user_id" = "profiles"."id"
                  AND i."token_hash" = current_setting('app.invite_token_hash', true)
            )
        )
        OR (
            current_setting('app.access_mode', true) = 'customer_verify'
            AND EXISTS (
                SELECT 1
                FROM "customer_email_verifications" v
                WHERE v."profile_id" = "profiles"."id"
                  AND v."token_hash" = current_setting('app.customer_verification_token_hash', true)
            )
        )
        OR (
            current_setting('app.access_mode', true) = 'customer_resend'
            AND lower("email") = lower(current_setting('app.login_email', true))
            AND "role" = 'customer'
            AND "is_active" = false
        )
    );

DROP POLICY IF EXISTS "profiles_insert_scoped" ON "profiles";
CREATE POLICY "profiles_insert_scoped"
    ON "profiles"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.user_role', true) IN ('super_admin', 'admin')
            AND "created_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
        OR (
            current_setting('app.access_mode', true) = 'customer_signup'
            AND "id" = NULLIF(current_setting('app.user_id', true), '')::uuid
            AND "role" = 'customer'
            AND "is_active" = false
            AND "created_by" IS NULL
        )
    );

CREATE POLICY "customer_email_verifications_select_scoped"
    ON "customer_email_verifications"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.access_mode', true) = 'customer_verify'
            AND "token_hash" = current_setting('app.customer_verification_token_hash', true)
        )
        OR (
            current_setting('app.access_mode', true) = 'customer_resend'
            AND "profile_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
    );
CREATE POLICY "customer_email_verifications_insert_scoped"
    ON "customer_email_verifications"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.access_mode', true) = 'customer_signup'
            AND "profile_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
    );
CREATE POLICY "customer_email_verifications_update_scoped"
    ON "customer_email_verifications"
    FOR UPDATE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.access_mode', true) = 'customer_verify'
            AND "token_hash" = current_setting('app.customer_verification_token_hash', true)
        )
        OR (
            current_setting('app.access_mode', true) = 'customer_resend'
            AND "profile_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
    )
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.access_mode', true) = 'customer_verify'
            AND "token_hash" = current_setting('app.customer_verification_token_hash', true)
        )
        OR (
            current_setting('app.access_mode', true) = 'customer_resend'
            AND "profile_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
    );

CREATE POLICY "customer_projects_select_scoped"
    ON "customer_projects"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR (
            current_setting('app.user_role', true) = 'customer'
            AND "customer_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
    );
CREATE POLICY "customer_projects_insert_staff"
    ON "customer_projects"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.user_role', true) IN ('super_admin', 'admin')
            AND "created_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
    );
CREATE POLICY "customer_projects_update_staff"
    ON "customer_projects"
    FOR UPDATE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
    )
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
    );

CREATE POLICY "customer_project_updates_select_scoped"
    ON "customer_project_updates"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR EXISTS (
            SELECT 1
            FROM "customer_projects" p
            WHERE p."id" = "customer_project_updates"."project_id"
              AND p."customer_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
              AND current_setting('app.user_role', true) = 'customer'
        )
    );
CREATE POLICY "customer_project_updates_insert_staff"
    ON "customer_project_updates"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.user_role', true) IN ('super_admin', 'admin')
            AND "created_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
    );

DROP POLICY IF EXISTS "audit_logs_insert_scoped" ON "audit_logs";
CREATE POLICY "audit_logs_insert_scoped"
    ON "audit_logs"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR "actor_user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR (
            "actor_user_id" IS NULL
            AND current_setting('app.access_mode', true) IN ('login', 'auth', 'customer_signup')
        )
    );

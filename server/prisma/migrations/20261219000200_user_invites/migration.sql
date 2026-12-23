CREATE TABLE "user_invites" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "created_by" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "accepted_at" TIMESTAMPTZ(6),
    "revoked_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_invites_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "user_invites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_invites_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "user_invites_user_id_key" ON "user_invites"("user_id");
CREATE UNIQUE INDEX "user_invites_token_hash_key" ON "user_invites"("token_hash");
CREATE INDEX "user_invites_expires_at_idx" ON "user_invites"("expires_at");

ALTER TABLE "user_invites" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "user_invites" FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "user_invites" TO app_role;

CREATE POLICY "user_invites_app_role"
    ON "user_invites"
    FOR ALL
    TO app_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "profiles_app_role"
    ON "profiles"
    FOR ALL
    TO app_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "sessions_app_role"
    ON "sessions"
    FOR ALL
    TO app_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "session_token_history_app_role"
    ON "session_token_history"
    FOR ALL
    TO app_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "auth_login_attempts_app_role"
    ON "auth_login_attempts"
    FOR ALL
    TO app_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "audit_logs_app_role"
    ON "audit_logs"
    FOR ALL
    TO app_role
    USING (true)
    WITH CHECK (true);

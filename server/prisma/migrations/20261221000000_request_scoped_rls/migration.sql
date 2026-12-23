DROP POLICY IF EXISTS "profiles_app_role" ON "profiles";
DROP POLICY IF EXISTS "sessions_app_role" ON "sessions";
DROP POLICY IF EXISTS "session_token_history_app_role" ON "session_token_history";
DROP POLICY IF EXISTS "auth_login_attempts_app_role" ON "auth_login_attempts";
DROP POLICY IF EXISTS "audit_logs_app_role" ON "audit_logs";
DROP POLICY IF EXISTS "user_invites_app_role" ON "user_invites";

REVOKE ALL ON TABLE
    "profiles",
    "sessions",
    "session_token_history",
    "auth_login_attempts",
    "audit_logs",
    "user_invites",
    "files"
FROM PUBLIC, anon, authenticated;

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
    );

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
    );

CREATE POLICY "profiles_update_scoped"
    ON "profiles"
    FOR UPDATE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "id" = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "id" = NULLIF(current_setting('app.user_id', true), '')::uuid
    );

CREATE POLICY "profiles_delete_admin"
    ON "profiles"
    FOR DELETE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
    );

CREATE POLICY "sessions_select_scoped"
    ON "sessions"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR (
            current_setting('app.access_mode', true) = 'session'
            AND (
                "token_hash" = current_setting('app.session_token_hash', true)
                OR "id" = NULLIF(current_setting('app.session_id', true), '')::uuid
                OR EXISTS (
                    SELECT 1
                    FROM "session_token_history" h
                    WHERE h."session_id" = "sessions"."id"
                      AND h."token_hash" = current_setting('app.session_token_hash', true)
                )
            )
        )
    );

CREATE POLICY "sessions_insert_scoped"
    ON "sessions"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
    );

CREATE POLICY "sessions_update_scoped"
    ON "sessions"
    FOR UPDATE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR "id" = NULLIF(current_setting('app.session_id', true), '')::uuid
        OR "token_hash" = current_setting('app.session_token_hash', true)
    )
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR "id" = NULLIF(current_setting('app.session_id', true), '')::uuid
        OR "token_hash" = current_setting('app.session_token_hash', true)
    );

CREATE POLICY "sessions_delete_scoped"
    ON "sessions"
    FOR DELETE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
    );

CREATE POLICY "session_token_history_select_scoped"
    ON "session_token_history"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "token_hash" = current_setting('app.session_token_hash', true)
        OR "session_id" = NULLIF(current_setting('app.session_id', true), '')::uuid
    );

CREATE POLICY "session_token_history_insert_scoped"
    ON "session_token_history"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "session_id" = NULLIF(current_setting('app.session_id', true), '')::uuid
    );

CREATE POLICY "session_token_history_delete_scoped"
    ON "session_token_history"
    FOR DELETE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "session_id" = NULLIF(current_setting('app.session_id', true), '')::uuid
    );

CREATE POLICY "auth_login_attempts_auth_flow"
    ON "auth_login_attempts"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.access_mode', true) IN ('login', 'auth', 'user')
            AND (
                "identifier_hash" = current_setting('app.login_identifier_hash', true)
                OR "ip_hash" = current_setting('app.login_ip_hash', true)
            )
        )
    );

CREATE POLICY "auth_login_attempts_insert_scoped"
    ON "auth_login_attempts"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.access_mode', true) IN ('login', 'auth')
            AND "identifier_hash" = current_setting('app.login_identifier_hash', true)
            AND "ip_hash" = current_setting('app.login_ip_hash', true)
        )
    );

CREATE POLICY "auth_login_attempts_delete_scoped"
    ON "auth_login_attempts"
    FOR DELETE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.access_mode', true) IN ('login', 'auth', 'user')
            AND (
                "failed_at" < now() - interval '15 minutes'
                OR "identifier_hash" = current_setting('app.login_identifier_hash', true)
            )
        )
    );

CREATE POLICY "audit_logs_select_admin"
    ON "audit_logs"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
    );

CREATE POLICY "audit_logs_insert_scoped"
    ON "audit_logs"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR "actor_user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR (
            "actor_user_id" IS NULL
            AND current_setting('app.access_mode', true) IN ('login', 'auth')
        )
    );

CREATE POLICY "user_invites_select_scoped"
    ON "user_invites"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "created_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR (
            current_setting('app.access_mode', true) = 'invite'
            AND "token_hash" = current_setting('app.invite_token_hash', true)
        )
    );

CREATE POLICY "user_invites_insert_admin"
    ON "user_invites"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR (
            current_setting('app.user_role', true) IN ('super_admin', 'admin')
            AND "created_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
        )
    );

CREATE POLICY "user_invites_update_scoped"
    ON "user_invites"
    FOR UPDATE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
        OR (
            current_setting('app.access_mode', true) = 'invite'
            AND "token_hash" = current_setting('app.invite_token_hash', true)
        )
    )
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "user_id" = NULLIF(current_setting('app.user_id', true), '')::uuid
    );

CREATE POLICY "user_invites_delete_admin"
    ON "user_invites"
    FOR DELETE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
    );

CREATE POLICY "files_select_scoped"
    ON "files"
    FOR SELECT
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin', 'hr')
        OR "uploaded_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
    );

CREATE POLICY "files_insert_scoped"
    ON "files"
    FOR INSERT
    TO app_role
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR "uploaded_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
    );

CREATE POLICY "files_update_scoped"
    ON "files"
    FOR UPDATE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "uploaded_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
    )
    WITH CHECK (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
        OR "uploaded_by" = NULLIF(current_setting('app.user_id', true), '')::uuid
    );

CREATE POLICY "files_delete_admin"
    ON "files"
    FOR DELETE
    TO app_role
    USING (
        current_setting('app.access_mode', true) = 'system'
        OR current_setting('app.user_role', true) IN ('super_admin', 'admin')
    );

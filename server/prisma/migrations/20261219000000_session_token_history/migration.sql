CREATE TABLE "session_token_history" (
    "token_hash" TEXT NOT NULL,
    "session_id" UUID NOT NULL,
    "valid_until" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "session_token_history_pkey" PRIMARY KEY ("token_hash")
);

CREATE INDEX "session_token_history_session_id_idx"
    ON "session_token_history"("session_id");

ALTER TABLE "session_token_history"
    ADD CONSTRAINT "session_token_history_session_id_fkey"
    FOREIGN KEY ("session_id") REFERENCES "sessions"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "session_token_history" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "session_token_history" FROM PUBLIC;
GRANT SELECT, INSERT ON "session_token_history" TO app_role;

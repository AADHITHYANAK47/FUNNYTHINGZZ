-- FUNNYTHINGZZZ07 — Migration 003: Server-Side Instagram Connection Storage (Admin-Only)

CREATE TABLE IF NOT EXISTS instagram_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ig_user_id VARCHAR(120) NOT NULL,
    ig_username VARCHAR(120),
    page_id VARCHAR(120),
    page_name VARCHAR(200),
    access_token TEXT NOT NULL,
    meta_app_id VARCHAR(120),
    meta_app_secret TEXT,
    token_expires_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE instagram_connections ENABLE ROW LEVEL SECURITY;
-- No public policies: accessible only via backend server credentials.

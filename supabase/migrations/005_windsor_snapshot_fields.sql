-- FUNNYTHINGZZZ07 — Migration 005: Windsor.ai Snapshot Fields

ALTER TABLE instagram_accounts
    ADD COLUMN IF NOT EXISTS website TEXT;

ALTER TABLE instagram_media
    ALTER COLUMN original_thumbnail_url DROP NOT NULL,
    ADD COLUMN IF NOT EXISTS skip_rate DOUBLE PRECISION;

ALTER TABLE story_insights
    ADD COLUMN IF NOT EXISTS shares BIGINT,
    ADD COLUMN IF NOT EXISTS swipe_forward BIGINT;

ALTER TABLE instagram_daily_insights
    ADD COLUMN IF NOT EXISTS interactions BIGINT,
    ADD COLUMN IF NOT EXISTS likes BIGINT,
    ADD COLUMN IF NOT EXISTS comments BIGINT,
    ADD COLUMN IF NOT EXISTS shares BIGINT,
    ADD COLUMN IF NOT EXISTS saves BIGINT,
    ADD COLUMN IF NOT EXISTS new_followers INTEGER;

-- FUNNYTHINGZZZ07 — Migration 002: Instagram Graph API Auto-Sync, Real Reel Media & RLS

CREATE TABLE IF NOT EXISTS instagram_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instagram_media_id VARCHAR(120) NOT NULL UNIQUE,
    caption TEXT,
    media_type VARCHAR(40) NOT NULL DEFAULT 'VIDEO',
    thumbnail_storage_path TEXT,
    original_thumbnail_url TEXT NOT NULL,
    permalink TEXT NOT NULL,
    published_at TIMESTAMPTZ,
    current_views BIGINT,
    likes BIGINT,
    comments BIGINT,
    shares BIGINT,
    category VARCHAR(120) NOT NULL DEFAULT 'Other AI Entertainment',
    title VARCHAR(220) NOT NULL,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    last_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_instagram_media_category_published
    ON instagram_media (category, is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_instagram_media_featured
    ON instagram_media (is_featured, is_published, current_views DESC);

-- Extend channel_stats with live Instagram snapshot fields
ALTER TABLE channel_stats
    ADD COLUMN IF NOT EXISTS followers_count INTEGER,
    ADD COLUMN IF NOT EXISTS total_synced_media_views BIGINT,
    ADD COLUMN IF NOT EXISTS last_7_days_views BIGINT,
    ADD COLUMN IF NOT EXISTS last_30_days_views BIGINT,
    ADD COLUMN IF NOT EXISTS recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS snapshot_date DATE,
    ADD COLUMN IF NOT EXISTS source VARCHAR(40) NOT NULL DEFAULT 'MANUAL_HISTORICAL';

-- Backfill existing rows cleanly without fabricating unavailable 30-day totals
UPDATE channel_stats
SET followers_count = COALESCE(followers_count, followers),
    last_7_days_views = COALESCE(last_7_days_views, views_7d),
    recorded_at = COALESCE(recorded_at, updated_at)
WHERE followers_count IS NULL;

-- Make legacy fields nullable for API-only snapshots
ALTER TABLE channel_stats
    ALTER COLUMN followers DROP NOT NULL,
    ALTER COLUMN views_7d DROP NOT NULL,
    ALTER COLUMN period_start DROP NOT NULL,
    ALTER COLUMN period_end DROP NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_channel_stats_snapshot_date
    ON channel_stats (snapshot_date)
    WHERE snapshot_date IS NOT NULL;

-- Daily account insights for 7-day / 30-day charts (deduplicated by date)
CREATE TABLE IF NOT EXISTS instagram_daily_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    insight_date DATE NOT NULL UNIQUE,
    views BIGINT,
    reach BIGINT,
    followers_count INTEGER,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Background & manual sync execution logs (admin-only)
CREATE TABLE IF NOT EXISTS sync_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sync_type VARCHAR(60) NOT NULL,
    status VARCHAR(40) NOT NULL,
    error_message TEXT,
    items_synced INTEGER NOT NULL DEFAULT 0,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sync_logs_started_at ON sync_logs (started_at DESC);

-- Storage bucket note: create public bucket 'instagram-covers' in Supabase Storage
-- so backend service-role uploads cached Reel covers without relying on expiring CDN URLs.

-- Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE instagram_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE instagram_daily_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE collaboration_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_published_projects ON projects;
CREATE POLICY public_read_published_projects ON projects
    FOR SELECT USING (published = TRUE);

DROP POLICY IF EXISTS public_read_reels ON reels;
CREATE POLICY public_read_reels ON reels
    FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS public_read_published_instagram_media ON instagram_media;
CREATE POLICY public_read_published_instagram_media ON instagram_media
    FOR SELECT USING (is_published = TRUE);

DROP POLICY IF EXISTS public_read_channel_stats ON channel_stats;
CREATE POLICY public_read_channel_stats ON channel_stats
    FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS public_read_daily_insights ON instagram_daily_insights;
CREATE POLICY public_read_daily_insights ON instagram_daily_insights
    FOR SELECT USING (TRUE);

-- Admin-only / sensitive tables (sync_logs, admin_users, collaboration_enquiries)
-- intentionally have NO public SELECT/UPDATE/DELETE policies; backend uses server-side DB credentials.

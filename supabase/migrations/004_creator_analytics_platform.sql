-- FUNNYTHINGZZZ07 — Migration 004: Complete Instagram Creator Analytics Platform

-- 1. Instagram Account Profile
CREATE TABLE IF NOT EXISTS instagram_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ig_user_id VARCHAR(120) NOT NULL UNIQUE,
    username VARCHAR(120) NOT NULL,
    name VARCHAR(200),
    biography TEXT,
    profile_picture_url TEXT,
    profile_picture_storage_path TEXT,
    followers_count INTEGER,
    follows_count INTEGER,
    media_count INTEGER,
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Extend instagram_media with complete individual insights & product type
ALTER TABLE instagram_media
    ADD COLUMN IF NOT EXISTS media_product_type VARCHAR(40),
    ADD COLUMN IF NOT EXISTS reach BIGINT,
    ADD COLUMN IF NOT EXISTS saved BIGINT,
    ADD COLUMN IF NOT EXISTS total_interactions BIGINT,
    ADD COLUMN IF NOT EXISTS avg_watch_time_ms BIGINT,
    ADD COLUMN IF NOT EXISTS total_watch_time_ms BIGINT,
    ADD COLUMN IF NOT EXISTS follower_reach BIGINT,
    ADD COLUMN IF NOT EXISTS non_follower_reach BIGINT;

-- 3. Historical per-Reel insights snapshots (for tracking views/engagement growth over time)
CREATE TABLE IF NOT EXISTS reel_insights_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    media_id UUID REFERENCES instagram_media(id) ON DELETE CASCADE,
    instagram_media_id VARCHAR(120) NOT NULL,
    views BIGINT,
    reach BIGINT,
    likes BIGINT,
    comments BIGINT,
    shares BIGINT,
    saved BIGINT,
    total_interactions BIGINT,
    avg_watch_time_ms BIGINT,
    total_watch_time_ms BIGINT,
    follower_reach BIGINT,
    non_follower_reach BIGINT,
    snapshot_date DATE NOT NULL,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (instagram_media_id, snapshot_date)
);

-- 4. Historical per-Video insights snapshots
CREATE TABLE IF NOT EXISTS video_insights_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    media_id UUID REFERENCES instagram_media(id) ON DELETE CASCADE,
    instagram_media_id VARCHAR(120) NOT NULL,
    views BIGINT,
    reach BIGINT,
    likes BIGINT,
    comments BIGINT,
    shares BIGINT,
    saved BIGINT,
    total_interactions BIGINT,
    avg_watch_time_ms BIGINT,
    total_watch_time_ms BIGINT,
    snapshot_date DATE NOT NULL,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (instagram_media_id, snapshot_date)
);

-- 5. Historical per-Post insights snapshots
CREATE TABLE IF NOT EXISTS post_insights_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    media_id UUID REFERENCES instagram_media(id) ON DELETE CASCADE,
    instagram_media_id VARCHAR(120) NOT NULL,
    views BIGINT,
    reach BIGINT,
    likes BIGINT,
    comments BIGINT,
    shares BIGINT,
    saved BIGINT,
    total_interactions BIGINT,
    snapshot_date DATE NOT NULL,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (instagram_media_id, snapshot_date)
);

-- 6. Preserved Instagram Story Insights (persisted before 24h expiry)
CREATE TABLE IF NOT EXISTS story_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instagram_story_id VARCHAR(120) NOT NULL UNIQUE,
    caption TEXT,
    media_type VARCHAR(40) NOT NULL DEFAULT 'IMAGE',
    thumbnail_storage_path TEXT,
    original_thumbnail_url TEXT,
    permalink TEXT,
    published_at TIMESTAMPTZ,
    views BIGINT,
    impressions BIGINT,
    reach BIGINT,
    replies BIGINT,
    taps_forward BIGINT,
    taps_back BIGINT,
    exits BIGINT,
    link_clicks BIGINT,
    is_expired BOOLEAN NOT NULL DEFAULT FALSE,
    last_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Daily Account Metric Snapshots
CREATE TABLE IF NOT EXISTS daily_metric_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    snapshot_date DATE NOT NULL UNIQUE,
    total_account_views BIGINT,
    total_reel_views BIGINT,
    total_video_views BIGINT,
    total_post_views BIGINT,
    total_story_views BIGINT,
    total_likes BIGINT,
    total_comments BIGINT,
    total_shares BIGINT,
    total_saves BIGINT,
    total_interactions BIGINT,
    reach BIGINT,
    accounts_reached BIGINT,
    profile_visits BIGINT,
    profile_activity BIGINT,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Follower Snapshots
CREATE TABLE IF NOT EXISTS follower_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    snapshot_date DATE NOT NULL UNIQUE,
    followers_count INTEGER,
    follows_count INTEGER,
    new_followers INTEGER,
    media_count INTEGER,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reel_snapshots_media_date ON reel_insights_snapshots (instagram_media_id, snapshot_date ASC);
CREATE INDEX IF NOT EXISTS idx_video_snapshots_media_date ON video_insights_snapshots (instagram_media_id, snapshot_date ASC);
CREATE INDEX IF NOT EXISTS idx_post_snapshots_media_date ON post_insights_snapshots (instagram_media_id, snapshot_date ASC);
CREATE INDEX IF NOT EXISTS idx_story_insights_published_at ON story_insights (published_at DESC);

-- Row Level Security (RLS)
ALTER TABLE instagram_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reel_insights_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_insights_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_insights_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_metric_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE follower_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_instagram_accounts ON instagram_accounts;
CREATE POLICY public_read_instagram_accounts ON instagram_accounts FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS public_read_reel_snapshots ON reel_insights_snapshots;
CREATE POLICY public_read_reel_snapshots ON reel_insights_snapshots FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS public_read_video_snapshots ON video_insights_snapshots;
CREATE POLICY public_read_video_snapshots ON video_insights_snapshots FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS public_read_post_snapshots ON post_insights_snapshots;
CREATE POLICY public_read_post_snapshots ON post_insights_snapshots FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS public_read_story_insights ON story_insights;
CREATE POLICY public_read_story_insights ON story_insights FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS public_read_daily_metric_snapshots ON daily_metric_snapshots;
CREATE POLICY public_read_daily_metric_snapshots ON daily_metric_snapshots FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS public_read_follower_snapshots ON follower_snapshots;
CREATE POLICY public_read_follower_snapshots ON follower_snapshots FOR SELECT USING (TRUE);

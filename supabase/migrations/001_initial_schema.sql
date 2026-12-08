-- FUNNYTHINGZZZ07 — Initial PostgreSQL / Supabase Schema & Seed Data

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(120) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(80) NOT NULL,
    thumbnail_url TEXT NOT NULL,
    instagram_url TEXT,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(80) NOT NULL,
    thumbnail_url TEXT NOT NULL,
    instagram_url TEXT,
    views BIGINT,
    published_at TIMESTAMPTZ,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS channel_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    followers INTEGER NOT NULL CHECK (followers >= 0),
    views_7d BIGINT NOT NULL CHECK (views_7d >= 0),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collaboration_enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_name VARCHAR(160) NOT NULL,
    contact_name VARCHAR(160) NOT NULL,
    business_email VARCHAR(200) NOT NULL,
    website_or_instagram VARCHAR(255),
    collaboration_type VARCHAR(100) NOT NULL,
    budget VARCHAR(100),
    message TEXT NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'NEW',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(200) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'ADMIN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_published_featured ON projects (published, featured);
CREATE INDEX IF NOT EXISTS idx_reels_featured_published_at ON reels (featured, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status_created_at ON collaboration_enquiries (status, created_at DESC);

-- Seed the 6 original AI Universe series (placeholder covers; no invented Reel URLs)
INSERT INTO projects (slug, title, description, category, thumbnail_url, instagram_url, published, featured)
VALUES
    (
        'mystery-bike',
        'Mystery Bike',
        'High-voltage Tamil AI thriller universe centered on nocturnal rides, suspense twists, and supernatural urban legends.',
        'AI Thriller',
        '/assets/covers/mystery-bike-16x9.png',
        NULL,
        TRUE,
        TRUE
    ),
    (
        'sheru-bhai',
        'Sheru Bhai',
        'Bold comedy-action AI storytelling packed with punchy Tamil humor, larger-than-life characters, and unexpected turns.',
        'AI Comedy & Action',
        '/assets/covers/sheru-bhai-16x9.png',
        NULL,
        TRUE,
        TRUE
    ),
    (
        'biryani-world',
        'Biryani World',
        'Playful food-fantasy AI episodes celebrating flavor, street-style banter, and imaginative culinary adventures.',
        'AI Food Fantasy',
        '/assets/covers/biryani-world-16x9.png',
        NULL,
        TRUE,
        TRUE
    ),
    (
        'love-world',
        'Love World',
        'Cinematic romance and heartfelt Tamil AI shorts exploring emotion, destiny, and vibrant visual storytelling.',
        'AI Romance',
        '/assets/covers/love-world-16x9.png',
        NULL,
        TRUE,
        FALSE
    ),
    (
        'time-machine-love-story',
        'Time Machine Love Story',
        'Sci-fi romantic saga blending time-travel twists with emotional Tamil narrative beats.',
        'AI Sci-Fi Romance',
        '/assets/covers/time-machine-love-story-16x9.png',
        NULL,
        TRUE,
        TRUE
    ),
    (
        'ayyappa-ai-stories',
        'Ayyappa AI Stories',
        'Respectful devotional AI visual stories crafted with serene imagery, reverence, and cultural storytelling.',
        'AI Devotional',
        '/assets/covers/ayyappa-ai-stories-16x9.png',
        NULL,
        TRUE,
        FALSE
    )
ON CONFLICT (slug) DO NOTHING;

-- Historical baseline metrics (editable via Admin; never presented as live telemetry)
INSERT INTO channel_stats (followers, views_7d, period_start, period_end)
SELECT 8761, 1100000, DATE '2026-12-01', DATE '2026-12-07'
WHERE NOT EXISTS (SELECT 1 FROM channel_stats);

-- Placeholder Reel slots (editable in Admin once real Reel thumbnails and URLs are supplied)
INSERT INTO reels (title, description, category, thumbnail_url, instagram_url, views, published_at, featured)
SELECT * FROM (
    VALUES
        ('Mystery Bike — Teaser Placeholder', 'Placeholder card awaiting supplied Reel thumbnail and official Instagram Reel URL.', 'AI Thriller', '/assets/covers/mystery-bike-4x5.png', NULL::TEXT, NULL::BIGINT, NULL::TIMESTAMPTZ, TRUE),
        ('Sheru Bhai — Teaser Placeholder', 'Placeholder card awaiting supplied Reel thumbnail and official Instagram Reel URL.', 'AI Comedy & Action', '/assets/covers/sheru-bhai-4x5.png', NULL::TEXT, NULL::BIGINT, NULL::TIMESTAMPTZ, TRUE),
        ('Biryani World — Teaser Placeholder', 'Placeholder card awaiting supplied Reel thumbnail and official Instagram Reel URL.', 'AI Food Fantasy', '/assets/covers/biryani-world-4x5.png', NULL::TEXT, NULL::BIGINT, NULL::TIMESTAMPTZ, TRUE),
        ('Love World — Teaser Placeholder', 'Placeholder card awaiting supplied Reel thumbnail and official Instagram Reel URL.', 'AI Romance', '/assets/covers/love-world-4x5.png', NULL::TEXT, NULL::BIGINT, NULL::TIMESTAMPTZ, FALSE),
        ('Time Machine Love Story — Teaser Placeholder', 'Placeholder card awaiting supplied Reel thumbnail and official Instagram Reel URL.', 'AI Sci-Fi Romance', '/assets/covers/time-machine-love-story-4x5.png', NULL::TEXT, NULL::BIGINT, NULL::TIMESTAMPTZ, TRUE),
        ('Ayyappa AI Stories — Teaser Placeholder', 'Placeholder card awaiting supplied Reel thumbnail and official Instagram Reel URL.', 'AI Devotional', '/assets/covers/ayyappa-ai-stories-4x5.png', NULL::TEXT, NULL::BIGINT, NULL::TIMESTAMPTZ, FALSE)
) AS seed(title, description, category, thumbnail_url, instagram_url, views, published_at, featured)
WHERE NOT EXISTS (SELECT 1 FROM reels);

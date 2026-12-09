import type { AnalyticsSummary, ChannelStats, Project, StoryCollectionInfo } from '../types';

export const BRAND_INFO = {
  name: 'FUNNYTHINGZZZ07',
  handle: '@funny_thingzzz_07',
  instagramUrl: 'https://www.instagram.com/funny_thingzzz_07/',
  instagramDmUrl: 'https://ig.me/m/funny_thingzzz_07',
  niche: 'Tamil AI videos & entertainment',
  language: 'Tamil',
  audienceFocus: 'Tamil Nadu-focused storytelling audience',
  tagline: 'AI STORIES. BIG IMAGINATION. UNLIMITED ENTERTAINMENT.',
};

export const STORY_COLLECTIONS: StoryCollectionInfo[] = [
  {
    slug: 'mystery-bike-stories',
    name: 'Mystery Bike Stories',
    filterLabel: 'Mystery Bike',
    description:
      'High-voltage Tamil AI thriller universe centered on nocturnal rides, suspense twists, and supernatural urban legends.',
    mediaCount: 0,
  },
  {
    slug: 'sheru-bhai-stories',
    name: 'Sheru Bhai Stories',
    filterLabel: 'Sheru Bhai',
    description:
      'Bold comedy-action AI storytelling packed with punchy Tamil humor, larger-than-life characters, and unexpected turns.',
    mediaCount: 0,
  },
  {
    slug: 'biryani-world',
    name: 'Biryani World',
    filterLabel: 'Biryani World',
    description:
      'Playful food-fantasy AI episodes celebrating flavor, street-style banter, and imaginative culinary adventures.',
    mediaCount: 0,
  },
  {
    slug: 'love-world',
    name: 'Love World',
    filterLabel: 'Love World',
    description:
      'Cinematic romance and heartfelt Tamil AI shorts exploring emotion, destiny, and vibrant visual storytelling.',
    mediaCount: 0,
  },
  {
    slug: 'time-machine-love-story',
    name: 'Time Machine Love Story',
    filterLabel: 'Time Machine',
    description:
      'Sci-fi romantic saga blending time-travel twists with emotional Tamil narrative beats.',
    mediaCount: 0,
  },
  {
    slug: 'ayyappa-ai-stories',
    name: 'Ayyappa AI Stories',
    filterLabel: 'Ayyappa',
    description:
      'Respectful devotional AI visual stories crafted with serene imagery, reverence, and cultural storytelling.',
    mediaCount: 0,
  },
  {
    slug: 'other-ai-entertainment',
    name: 'Other AI Entertainment',
    filterLabel: 'Other',
    description:
      'Standalone Tamil AI entertainment shorts, experiments, and bonus creative episodes.',
    mediaCount: 0,
  },
];

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 'seed-mystery-bike',
    slug: 'mystery-bike-stories',
    title: 'Mystery Bike Stories',
    description:
      'High-voltage Tamil AI thriller universe centered on nocturnal rides, suspense twists, and supernatural urban legends.',
    category: 'Mystery Bike Stories',
    thumbnailUrl: '/assets/covers/mystery-bike-16x9.png',
    instagramUrl: null,
    published: true,
    featured: true,
  },
  {
    id: 'seed-sheru-bhai',
    slug: 'sheru-bhai-stories',
    title: 'Sheru Bhai Stories',
    description:
      'Bold comedy-action AI storytelling packed with punchy Tamil humor, larger-than-life characters, and unexpected turns.',
    category: 'Sheru Bhai Stories',
    thumbnailUrl: '/assets/covers/sheru-bhai-16x9.png',
    instagramUrl: null,
    published: true,
    featured: true,
  },
  {
    id: 'seed-biryani-world',
    slug: 'biryani-world',
    title: 'Biryani World',
    description:
      'Playful food-fantasy AI episodes celebrating flavor, street-style banter, and imaginative culinary adventures.',
    category: 'Biryani World',
    thumbnailUrl: '/assets/covers/biryani-world-16x9.png',
    instagramUrl: null,
    published: true,
    featured: true,
  },
  {
    id: 'seed-love-world',
    slug: 'love-world',
    title: 'Love World',
    description:
      'Cinematic romance and heartfelt Tamil AI shorts exploring emotion, destiny, and vibrant visual storytelling.',
    category: 'Love World',
    thumbnailUrl: '/assets/covers/love-world-16x9.png',
    instagramUrl: null,
    published: true,
    featured: false,
  },
  {
    id: 'seed-time-machine-love-story',
    slug: 'time-machine-love-story',
    title: 'Time Machine Love Story',
    description:
      'Sci-fi romantic saga blending time-travel twists with emotional Tamil narrative beats.',
    category: 'Time Machine Love Story',
    thumbnailUrl: '/assets/covers/time-machine-love-story-16x9.png',
    instagramUrl: null,
    published: true,
    featured: true,
  },
  {
    id: 'seed-ayyappa-ai-stories',
    slug: 'ayyappa-ai-stories',
    title: 'Ayyappa AI Stories',
    description:
      'Respectful devotional AI visual stories crafted with serene imagery, reverence, and cultural storytelling.',
    category: 'Ayyappa AI Stories',
    thumbnailUrl: '/assets/covers/ayyappa-ai-stories-16x9.png',
    instagramUrl: null,
    published: true,
    featured: false,
  },
];

export const FALLBACK_STATS: ChannelStats = {
  id: 'seed-stats-dec-2026',
  followers: 8761,
  views7d: 1_100_000,
  periodStart: '2026-12-01',
  periodEnd: '2026-12-07',
};

export const FALLBACK_ANALYTICS: AnalyticsSummary = {
  apiConfigured: false,
  apiAuthorized: false,
  syncFresh: false,
  lastSuccessfulSyncAt: null,
  lastSyncStatus: 'NOT_CONFIGURED',
  currentFollowers: null,
  combinedSyncedMediaViews: null,
  last7DaysViews: null,
  last30DaysViews: null,
  totalReelCount: 0,
  totalPublishedMediaCount: 0,
  newFollowers: null,
  totalLikes: null,
  totalComments: null,
  totalShares: null,
  bestPerformingReel: null,
  dailyFollowerGrowth: [],
  dailyViewsSeries: [],
  categoryCounts: {},
  manualHistoricalFollowers: 8761,
  manualHistoricalViews7d: 1_100_000,
  manualPeriodStart: '2026-12-01',
  manualPeriodEnd: '2026-12-07',
};

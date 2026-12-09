import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Film, Instagram, Sparkles, Tv } from 'lucide-react';
import {
  fetchAnalyticsSummary,
  fetchCompleteOverview,
  fetchInstagramMedia,
  fetchStoryCollections,
} from '../api/client';
import { AnalyticsSubNav } from '../components/AnalyticsSubNav';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { CenterProfileHub } from '../components/CenterProfileHub';
import { FloatingStoryStage } from '../components/FloatingStoryStage';
import { formatSyncTimestamp, ReelMediaCard } from '../components/ReelMediaCard';
import { ScrollReveal3D } from '../components/ScrollReveal3D';
import { formatDateRange, formatViewsIndian } from '../components/StatsBanner';
import { TiltCard3D } from '../components/TiltCard3D';
import { BRAND_INFO, FALLBACK_ANALYTICS } from '../data/fallbackData';
import { STORY_UNIVERSE_CATALOG } from '../data/storyCollectionsData';
import type {
  AnalyticsSummary,
  CompleteAccountOverview,
  InstagramMedia,
  StoryCollectionInfo,
} from '../types';

const EMPTY_METRIC = { value: null, scope: 'UNAVAILABLE' as const, note: 'Awaiting collection' };

const EMPTY_OVERVIEW: CompleteAccountOverview = {
  apiConfigured: false,
  apiAuthorized: false,
  syncFresh: false,
  preset: 'all',
  rangeStart: null,
  rangeEnd: null,
  lastSuccessfulSyncAt: null,
  profile: null,
  totalAccountViews: EMPTY_METRIC,
  totalReelViews: EMPTY_METRIC,
  totalVideoViews: EMPTY_METRIC,
  totalPostViews: EMPTY_METRIC,
  totalStoryViews: EMPTY_METRIC,
  totalLikes: EMPTY_METRIC,
  totalComments: EMPTY_METRIC,
  totalShares: EMPTY_METRIC,
  totalSaves: EMPTY_METRIC,
  totalInteractions: EMPTY_METRIC,
  currentFollowers: null,
  newFollowers: null,
  followerGrowthPercent: null,
  profileVisits: EMPTY_METRIC,
  profileActivity: EMPTY_METRIC,
  reach: EMPTY_METRIC,
  accountsReached: EMPTY_METRIC,
  totalReelsCount: 0,
  totalVideosCount: 0,
  totalPostsCount: 0,
  totalStoriesCount: 0,
  followerTimeline: [],
  dailyInsightsTimeline: [],
  calculationNote:
    'One-time collected database snapshot. Media sums reflect collected individual records.',
};

export function HomePage() {
  const [media, setMedia] = useState<InstagramMedia[]>([]);
  const [collections, setCollections] = useState<StoryCollectionInfo[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(FALLBACK_ANALYTICS);
  const [overview, setOverview] = useState<CompleteAccountOverview>(EMPTY_OVERVIEW);

  useEffect(() => {
    void fetchInstagramMedia().then((res) => setMedia(res.data));
    void fetchStoryCollections().then((res) => setCollections(res));
    void fetchAnalyticsSummary().then((res) => setAnalytics(res.data));
    void fetchCompleteOverview('all')
      .then(setOverview)
      .catch(() => {});
  }, []);

  const showcaseReels = (media.filter((m) => m.isFeatured).length > 0
    ? media.filter((m) => m.isFeatured)
    : media
  ).slice(0, 4);

  return (
    <div className="space-y-20 pb-24">
      {/* Hero with Central Instagram Profile Hub */}
      <section className="relative overflow-hidden border-b border-rose-200/80 pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="relative mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="animate-levitate-a mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-rose-700 shadow-sm backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-rose-600" />
              {BRAND_INFO.niche}
            </div>

            <div className="mb-3 flex justify-center">
              <span className="font-display text-xs font-bold tracking-[0.35em] text-slate-500 uppercase">
                FUNNYTHINGZZZ<span className="text-rose-600">07</span>
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              <span className="gradient-text">AI Stories. Big Imagination.</span>{' '}
              <span className="font-editorial block text-4xl font-semibold italic text-rose-600 sm:inline sm:text-5xl lg:text-6xl">
                Unlimited Entertainment.
              </span>
            </h1>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-7 py-3 text-sm font-bold text-white shadow-neon transition hover:-translate-y-0.5 hover:brightness-110"
              >
                <Instagram className="h-4 w-4" />
                Follow {BRAND_INFO.handle}
              </a>
              <Link
                to="/collaborate"
                className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-white/90 px-7 py-3 text-sm font-bold text-rose-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-50"
              >
                Collaborate With Brand
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Central Instagram Profile Photo + Surrounding Analytics Cards */}
          <CenterProfileHub overview={overview} />

          {/* Quick Jump to All 7 Analytics Sections */}
          <AnalyticsSubNav />

          {/* Floating 3D Story Poster Stage */}
          <FloatingStoryStage />
        </div>
      </section>

      {/* THE GROWTH OF FUNNYTHINGZZZ07 (One-Time Collected Snapshot) */}
      <ScrollReveal3D>
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel rounded-3xl p-5 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-rose-700">
                  N° 02 // Saved Instagram Snapshot
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-wide text-slate-900 sm:text-3xl">
                  THE GROWTH OF FUNNYTHINGZZZ07
                </h2>
              </div>

              <span className="rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1 text-xs text-slate-700">
                Snapshot collected:{' '}
                {analytics.lastSuccessfulSyncAt
                  ? formatSyncTimestamp(analytics.lastSuccessfulSyncAt)
                  : 'Awaiting initial collection'}
              </span>
            </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TiltCard3D intensity={8} className="rounded-2xl">
              <div className="h-full rounded-2xl border border-rose-200/80 bg-white/90 p-5 shadow-sm">
                <div className="text-xs uppercase tracking-wider text-slate-500">
                  Collected Followers
                </div>
                <div className="mt-1 font-display text-3xl font-bold text-slate-900">
                  <AnimatedCounter
                    value={analytics.currentFollowers}
                    unavailableLabel="Not Available"
                  />
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {analytics.apiAuthorized
                    ? 'From Instagram profile snapshot'
                    : analytics.manualHistoricalFollowers &&
                        analytics.manualPeriodStart &&
                        analytics.manualPeriodEnd
                      ? `Historical ref (${formatDateRange(analytics.manualPeriodStart, analytics.manualPeriodEnd)}): ${analytics.manualHistoricalFollowers.toLocaleString('en-IN')}`
                      : 'Run one-time collection in Admin'}
                </div>
              </div>
            </TiltCard3D>

            <TiltCard3D intensity={8} className="rounded-2xl">
              <div className="h-full rounded-2xl border border-rose-200/80 bg-white/90 p-5 shadow-sm">
                <div className="text-xs uppercase tracking-wider text-slate-500">
                  Combined Views Across Collected Reels &amp; Posts
                </div>
                <div className="mt-1 font-display text-3xl font-bold text-rose-700">
                  <AnimatedCounter
                    value={analytics.combinedSyncedMediaViews}
                    unavailableLabel="Not Available"
                    formatter={(v) => v.toLocaleString('en-IN')}
                  />
                </div>
                <div className="mt-1 text-xs text-slate-500">Sum of collected media views</div>
              </div>
            </TiltCard3D>

            <TiltCard3D intensity={8} className="rounded-2xl">
              <div className="h-full rounded-2xl border border-rose-200/80 bg-white/90 p-5 shadow-sm">
                <div className="text-xs uppercase tracking-wider text-slate-500">
                  Recent Views (7d / 30d)
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-sky-700">
                  {typeof analytics.last7DaysViews === 'number'
                    ? formatViewsIndian(analytics.last7DaysViews)
                    : 'Not Available'}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  30d:{' '}
                  {typeof analytics.last30DaysViews === 'number'
                    ? analytics.last30DaysViews.toLocaleString('en-IN')
                    : 'Not Available'}
                </div>
              </div>
            </TiltCard3D>

            <TiltCard3D intensity={8} className="rounded-2xl">
              <div className="h-full rounded-2xl border border-rose-200/80 bg-white/90 p-5 shadow-sm">
                <div className="text-xs uppercase tracking-wider text-slate-500">
                  Total Collected Reels
                </div>
                <div className="mt-1 font-display text-3xl font-bold text-rose-700">
                  <AnimatedCounter value={analytics.totalReelCount} />
                </div>
                <Link
                  to="/analytics"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-slate-900"
                >
                  Open complete analytics
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </TiltCard3D>
          </div>
        </div>
        </section>
      </ScrollReveal3D>

      {/* OUR CREATIVE UNIVERSE */}
      <ScrollReveal3D delayMs={80}>
        <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-rose-700">
                N° 03 // Original Story Worlds &amp; Instagram Reels
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-wide text-slate-900 sm:text-3xl">
                OUR CREATIVE UNIVERSE
              </h2>
            </div>
            <Link
              to="/universe"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-slate-900"
            >
              Explore all 7 story worlds
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

        {showcaseReels.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {showcaseReels.map((item) => (
              <TiltCard3D key={item.id} intensity={10} className="rounded-2xl">
                <ReelMediaCard media={item} />
              </TiltCard3D>
            ))}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STORY_UNIVERSE_CATALOG.map((story, idx) => {
            const count = collections.find((c) => c.slug === story.slug)?.mediaCount ?? 0;
            return (
              <Link
                key={story.slug}
                to={`/series/${story.slug}`}
                className={`block ${idx % 2 === 0 ? 'sm:translate-y-0' : 'lg:translate-y-3'}`}
              >
                <TiltCard3D intensity={12} className="h-full rounded-2xl">
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-rose-500/30 bg-obsidian-elevated">
                    <div className="relative aspect-[9/16] overflow-hidden bg-black">
                      <img
                        src={story.coverArt}
                        alt={story.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
                      <span
                        className={`absolute top-3 left-3 rounded-full bg-gradient-to-r ${story.accentClass} px-3 py-0.5 text-[10px] font-bold text-black`}
                      >
                        {story.filterLabel}
                      </span>
                      <span className="absolute top-3 right-3 rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
                        {count} Reels
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                          {story.genre}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold text-white">
                          {story.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                          {story.tagline}
                        </p>
                      </div>
                    </div>
                  </article>
                </TiltCard3D>
              </Link>
            );
          })}
        </div>
        </section>
      </ScrollReveal3D>

      {/* Brand Collaboration Strip */}
      <ScrollReveal3D delayMs={100}>
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel grid gap-8 rounded-3xl p-6 md:grid-cols-2 md:items-center sm:p-8 lg:p-12">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-rose-700">
                N° 04 // Brand Partnerships
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                Story-First Tamil Integrations Built to Entertain
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Partner with FUNNYTHINGZZZ07 for custom AI-crafted brand narratives, native Reel
                integrations, product shoutouts, and series sponsorships tailored for Tamil audiences.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/media-kit"
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Tv className="h-4 w-4 text-sky-700" />
                  View Media Kit
                </Link>
                <Link
                  to="/reels"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Film className="h-4 w-4 text-rose-600" />
                  Browse Reels Showcase
                </Link>
              </div>
            </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { title: 'Custom AI Story Reel', desc: 'Original scripted brand episode in Tamil.' },
              { title: 'Universe Integration', desc: 'Native brand placement inside ongoing series.' },
              { title: 'Launch Teasers', desc: 'Cinematic AI visual trailers for apps & events.' },
              { title: 'Direct Brand Enquiries', desc: 'Fast turnaround via form or Instagram DM.' },
            ].map((card) => (
              <TiltCard3D key={card.title} intensity={6} className="rounded-xl">
                <div className="h-full rounded-xl border border-rose-200/80 bg-white/90 p-4 shadow-sm">
                  <div className="font-display text-sm font-bold text-slate-900">{card.title}</div>
                  <p className="mt-1 text-xs text-slate-600">{card.desc}</p>
                </div>
              </TiltCard3D>
            ))}
          </div>
        </div>
        </section>
      </ScrollReveal3D>
    </div>
  );
}

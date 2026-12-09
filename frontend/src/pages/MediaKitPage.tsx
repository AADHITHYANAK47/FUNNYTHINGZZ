import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, Instagram, Sparkles } from 'lucide-react';
import { fetchAnalyticsSummary, fetchInstagramMedia } from '../api/client';
import { formatSyncTimestamp } from '../components/ReelMediaCard';
import { formatDateRange, formatViewsIndian } from '../components/StatsBanner';
import { BRAND_INFO, FALLBACK_ANALYTICS } from '../data/fallbackData';
import type { AnalyticsSummary, InstagramMedia } from '../types';

export function MediaKitPage() {
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(FALLBACK_ANALYTICS);
  const [topReels, setTopReels] = useState<InstagramMedia[]>([]);

  useEffect(() => {
    void fetchAnalyticsSummary().then((res) => setAnalytics(res.data));
    void fetchInstagramMedia().then((res) => {
      const sorted = [...res.data]
        .filter((m) => typeof m.currentViews === 'number')
        .sort((a, b) => (b.currentViews ?? 0) - (a.currentViews ?? 0))
        .slice(0, 3);
      setTopReels(sorted);
    });
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            Brand &amp; Agency Overview
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-5xl">
            Official Media Kit
          </h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-neon hover:brightness-110"
        >
          <Download className="h-4 w-4" />
          Download PDF Media Kit
        </button>
      </div>

      {/* Printable Media Kit Sheet */}
      <section className="print-sheet glass-panel space-y-8 rounded-3xl p-8 text-slate-900 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-rose-200 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-rose-700 print-muted">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Creator Media Kit
            </div>
            <h2 className="font-display text-3xl font-bold text-slate-900">{BRAND_INFO.name}</h2>
            <p className="text-sm text-slate-700 print-muted">{BRAND_INFO.tagline}</p>
            <p className="text-xs text-slate-500 print-muted">
              {BRAND_INFO.niche} &bull; {BRAND_INFO.audienceFocus}
            </p>
          </div>
          <div className="space-y-1 text-sm">
            <div className="font-semibold text-slate-900">Instagram: {BRAND_INFO.handle}</div>
            <div className="text-xs text-slate-600 print-muted">{BRAND_INFO.instagramUrl}</div>
            <div className="text-xs text-slate-600 print-muted">
              Instagram Contact: {BRAND_INFO.instagramDmUrl}
            </div>
          </div>
        </div>

        {/* Database-Backed Statistics */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-slate-900">Channel Performance</h3>
            <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800 print-muted">
              Last updated: {formatSyncTimestamp(analytics.lastSuccessfulSyncAt)}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-rose-200 bg-white/90 p-4 print-sheet">
              <div className="text-xs uppercase tracking-wider text-slate-500 print-muted">
                Current Followers
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-900">
                {typeof analytics.currentFollowers === 'number'
                  ? analytics.currentFollowers.toLocaleString('en-IN')
                  : 'Data unavailable'}
              </div>
              {!analytics.apiAuthorized &&
                analytics.manualHistoricalFollowers &&
                analytics.manualPeriodStart &&
                analytics.manualPeriodEnd && (
                  <div className="mt-1 text-[11px] text-amber-700 print-muted">
                    Historical ({formatDateRange(analytics.manualPeriodStart, analytics.manualPeriodEnd)}):{' '}
                    {analytics.manualHistoricalFollowers.toLocaleString('en-IN')}
                  </div>
                )}
            </div>

            <div className="rounded-xl border border-rose-200 bg-white/90 p-4 print-sheet">
              <div className="text-xs uppercase tracking-wider text-slate-500 print-muted">
                Combined Synced Media Views
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-900">
                {typeof analytics.combinedSyncedMediaViews === 'number'
                  ? analytics.combinedSyncedMediaViews.toLocaleString('en-IN')
                  : 'Data unavailable'}
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 bg-white/90 p-4 print-sheet">
              <div className="text-xs uppercase tracking-wider text-slate-500 print-muted">
                Recent 7-Day Views
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-900">
                {typeof analytics.last7DaysViews === 'number'
                  ? formatViewsIndian(analytics.last7DaysViews)
                  : 'Data unavailable'}
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 bg-white/90 p-4 print-sheet">
              <div className="text-xs uppercase tracking-wider text-slate-500 print-muted">
                Recent 30-Day Views
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-900">
                {typeof analytics.last30DaysViews === 'number'
                  ? formatViewsIndian(analytics.last30DaysViews)
                  : 'Data unavailable'}
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500 print-muted">
            All metrics update directly from synced database records. Engagement rates and audience
            demographics are omitted unless verified directly from Insights.
          </p>
        </div>

        {/* Best Performing Reels */}
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">Best Performing Reels</h3>
          {topReels.length > 0 ? (
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {topReels.map((reel) => (
                <a
                  key={reel.id}
                  href={reel.permalink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-rose-200 bg-white/90 p-3 print-sheet"
                >
                  {reel.resolvedThumbnailUrl && (
                    <img
                      src={reel.resolvedThumbnailUrl}
                      alt={reel.title}
                      className="h-16 w-10 shrink-0 rounded object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-900">{reel.title}</div>
                    <div className="text-xs text-slate-500 print-muted">{reel.category}</div>
                    <div className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 print-muted">
                      {reel.currentViews?.toLocaleString('en-IN')} views
                      <ExternalLink className="no-print h-3 w-3" />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500 print-muted">
              Awaiting synced Instagram Reels with verified view counts.
            </p>
          )}
        </div>

        {/* Content Pillars & Collaboration Formats */}
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">Original Story Collections</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 print-muted">
              <li>&bull; Mystery Bike Stories</li>
              <li>&bull; Sheru Bhai Stories</li>
              <li>&bull; Biryani World</li>
              <li>&bull; Love World</li>
              <li>&bull; Time Machine Love Story</li>
              <li>&bull; Ayyappa AI Stories</li>
              <li>&bull; Other AI Entertainment</li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">Collaboration Services</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 print-muted">
              <li>&bull; Dedicated Tamil AI Story Reel for Brand Launches</li>
              <li>&bull; Native Product Integration Inside Story Collections</li>
              <li>&bull; Co-Branded Multi-Part Mini Series</li>
              <li>&bull; Festive / Cultural &amp; Regional Campaign Shorts</li>
              <li>&bull; Story Mention + Instagram DM / Link Funnel</li>
            </ul>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-rose-200 pt-6">
          <a
            href={BRAND_INFO.instagramDmUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-rose-700 hover:text-slate-900"
          >
            <Instagram className="h-4 w-4" />
            Contact on Instagram ({BRAND_INFO.handle})
          </a>
          <Link
            to="/collaborate"
            className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-black hover:bg-amber-300"
          >
            Request Brand Collaboration
          </Link>
        </div>
      </section>
    </div>
  );
}

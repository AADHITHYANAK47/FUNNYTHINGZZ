import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Instagram, Sparkles } from 'lucide-react';
import { fetchLatestStats } from '../api/client';
import { formatDateRange, formatViewsIndian } from '../components/StatsBanner';
import { BRAND_INFO, FALLBACK_STATS } from '../data/fallbackData';
import type { ChannelStats } from '../types';

export function MediaKitPage() {
  const [stats, setStats] = useState<ChannelStats>(FALLBACK_STATS);

  useEffect(() => {
    void fetchLatestStats().then((res) => setStats(res.data));
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
            Brand & Agency Overview
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-5xl">
            Official Media Kit
          </h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-neon hover:brightness-110"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
      </div>

      {/* Printable Media Kit Sheet */}
      <section className="print-sheet glass-panel space-y-8 rounded-3xl p-8 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-purple-500/25 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-purple-300 print-muted">
              <Sparkles className="h-3.5 w-3.5 text-crown" />
              Creator Media Kit
            </div>
            <h2 className="font-display text-3xl font-bold">{BRAND_INFO.name}</h2>
            <p className="text-sm text-slate-300 print-muted">{BRAND_INFO.tagline}</p>
          </div>
          <div className="space-y-1 text-sm">
            <div className="font-semibold">Instagram: {BRAND_INFO.handle}</div>
            <div className="text-xs text-slate-300 print-muted">{BRAND_INFO.instagramUrl}</div>
            <div className="text-xs text-slate-300 print-muted">DM: {BRAND_INFO.instagramDmUrl}</div>
          </div>
        </div>

        {/* Historical Snapshot */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold">Recorded Channel Performance</h3>
            <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200 print-muted">
              Historical Period: {formatDateRange(stats.periodStart, stats.periodEnd)}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-purple-500/25 bg-black/35 p-4 print-sheet">
              <div className="text-xs uppercase tracking-wider text-slate-400 print-muted">
                Followers
              </div>
              <div className="mt-1 font-display text-2xl font-bold">
                {stats.followers.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-xl border border-purple-500/25 bg-black/35 p-4 print-sheet">
              <div className="text-xs uppercase tracking-wider text-slate-400 print-muted">
                7-Day Views
              </div>
              <div className="mt-1 font-display text-2xl font-bold">
                {formatViewsIndian(stats.views7d)}
              </div>
              <div className="text-xs text-slate-400 print-muted">
                ({stats.views7d.toLocaleString('en-IN')})
              </div>
            </div>
            <div className="rounded-xl border border-purple-500/25 bg-black/35 p-4 print-sheet">
              <div className="text-xs uppercase tracking-wider text-slate-400 print-muted">
                Niche & Language
              </div>
              <div className="mt-1 font-display text-lg font-bold">Tamil AI Entertainment</div>
              <div className="text-xs text-slate-400 print-muted">{BRAND_INFO.audienceFocus}</div>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-400 print-muted">
            Historical reference figures updated via creator admin; current live analytics can be
            shared on brand request.
          </p>
        </div>

        {/* Content Pillars & Collaboration Formats */}
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="font-display text-lg font-bold">Original AI Story Universes</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300 print-muted">
              <li>&bull; Mystery Bike (AI Thriller)</li>
              <li>&bull; Sheru Bhai (AI Comedy & Action)</li>
              <li>&bull; Biryani World (AI Food Fantasy)</li>
              <li>&bull; Love World (AI Romance)</li>
              <li>&bull; Time Machine Love Story (AI Sci-Fi Romance)</li>
              <li>&bull; Ayyappa AI Stories (AI Devotional)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold">Collaboration Formats</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300 print-muted">
              <li>&bull; Dedicated Tamil AI Story Reel for Brand Launches</li>
              <li>&bull; Native Product Integration Inside Existing Story Universes</li>
              <li>&bull; Co-Branded Multi-Part Mini Series</li>
              <li>&bull; Festive / Cultural & Regional Campaign Shorts</li>
              <li>&bull; Story Mention + Link-in-Bio / DM Funnel</li>
            </ul>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-purple-500/25 pt-6">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-fuchsia-300 hover:text-white"
          >
            <Instagram className="h-4 w-4" />
            {BRAND_INFO.handle}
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

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { fetchMediaDetail } from '../api/client';
import { AnalyticsSubNav } from '../components/AnalyticsSubNav';
import type { MediaDetailResponse } from '../types';

function fmt(val: number | null | undefined): string {
  return typeof val === 'number' ? val.toLocaleString('en-IN') : 'Not Available';
}

function fmtDuration(ms: number | null | undefined): string {
  if (typeof ms !== 'number') return 'Not Available';
  const secs = Math.round(ms / 1000);
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function MediaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<MediaDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    void fetchMediaDetail(id)
      .then(setDetail)
      .catch((err) => setError(err instanceof Error ? err.message : 'Not found'));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center text-sm text-rose-300">{error}</div>
    );
  }
  if (!detail) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center text-sm text-slate-400">
        Loading media insights...
      </div>
    );
  }

  const { media, historicalSnapshots } = detail;

  const statsGrid = [
    { label: 'Total Views / Plays', val: fmt(media.currentViews) },
    { label: 'Reach', val: fmt(media.reach) },
    { label: 'Likes', val: fmt(media.likes) },
    { label: 'Comments', val: fmt(media.comments) },
    { label: 'Shares', val: fmt(media.shares) },
    { label: 'Saves', val: fmt(media.saved) },
    { label: 'Total Interactions', val: fmt(media.totalInteractions) },
    { label: 'Average Watch Time', val: fmtDuration(media.avgWatchTimeMs) },
    { label: 'Total Watch Time', val: fmtDuration(media.totalWatchTimeMs) },
    {
      label: 'Skip Rate',
      val:
        typeof media.skipRate === 'number'
          ? `${(media.skipRate * 100).toFixed(1)}%`
          : 'Not Available',
    },
    { label: 'Follower Reach', val: fmt(media.followerReach) },
    { label: 'Non-Follower Reach', val: fmt(media.nonFollowerReach) },
    { label: 'Collection Category', val: media.category },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <AnalyticsSubNav />

      <Link
        to="/analytics/reels"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Media Analytics
      </Link>

      <div className="glass-panel grid gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12">
        <div className="mx-auto w-60 lg:col-span-4 lg:w-full">
          <div className="aspect-[9/16] overflow-hidden rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-pink-50 shadow-sm">
            {media.resolvedThumbnailUrl ? (
              <img
                src={media.resolvedThumbnailUrl}
                alt={media.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <span className="rounded-full border border-rose-300 bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                  {media.mediaProductType || media.mediaType}
                </span>
                <p className="mt-3 font-display text-xl font-bold text-slate-900">{media.title}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Original thumbnail URL was not returned in Windsor export
                </p>
              </div>
            )}
          </div>
          <a
            href={media.permalink}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-4 py-2.5 text-xs font-bold text-white shadow-neon"
          >
            Open on Instagram
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="space-y-6 lg:col-span-8">
          <div>
            <div className="text-xs font-semibold text-rose-700">
              {media.mediaProductType || media.mediaType} &bull; Published{' '}
              {media.publishedDateIst || 'Date unavailable'} {media.publishedTimeIst || ''}
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {media.title}
            </h1>
            {media.caption && (
              <p className="mt-3 whitespace-pre-line rounded-xl border border-rose-200 bg-rose-50/50 p-4 text-xs leading-relaxed text-slate-700">
                {media.caption}
              </p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {statsGrid.map((s) => (
              <div key={s.label} className="rounded-xl border border-rose-200/80 bg-white/90 p-3.5 shadow-sm">
                <div className="text-[11px] text-slate-500">{s.label}</div>
                <div className="mt-1 font-display text-lg font-bold text-slate-900">{s.val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Historical Snapshot Growth Comparison */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Historical Growth Snapshots
        </h2>
        {historicalSnapshots.length === 0 ? (
          <p className="text-xs text-slate-500">
            Daily snapshots will accumulate automatically across snapshots to track view and
            engagement growth over time.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-rose-200 text-slate-500">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Views</th>
                  <th className="py-2 pr-4">Reach</th>
                  <th className="py-2 pr-4">Likes</th>
                  <th className="py-2 pr-4">Comments</th>
                  <th className="py-2 pr-4">Shares</th>
                  <th className="py-2 pr-4">Saves</th>
                  <th className="py-2">Interactions</th>
                </tr>
              </thead>
              <tbody>
                {historicalSnapshots.map((snap) => (
                  <tr key={snap.date} className="border-b border-rose-100 text-slate-700">
                    <td className="py-2 pr-4 font-semibold text-slate-900">{snap.date}</td>
                    <td className="py-2 pr-4">{fmt(snap.views)}</td>
                    <td className="py-2 pr-4">{fmt(snap.reach)}</td>
                    <td className="py-2 pr-4">{fmt(snap.likes)}</td>
                    <td className="py-2 pr-4">{fmt(snap.comments)}</td>
                    <td className="py-2 pr-4">{fmt(snap.shares)}</td>
                    <td className="py-2 pr-4">{fmt(snap.saved)}</td>
                    <td className="py-2">{fmt(snap.totalInteractions)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

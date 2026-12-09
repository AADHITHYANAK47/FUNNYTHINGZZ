import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ExternalLink } from 'lucide-react';
import { fetchLeaderboards } from '../api/client';
import { AnalyticsSubNav } from '../components/AnalyticsSubNav';
import type { InstagramMedia, LeaderboardsResponse, StoryInsightItem } from '../types';

type BoardKey =
  | 'topReelsByViews'
  | 'topVideosByViews'
  | 'topStoriesByViews'
  | 'topPostsByInteractions'
  | 'topByShares'
  | 'topByLikes'
  | 'topByComments';

const TABS: Array<{ key: BoardKey; label: string; metricLabel: string }> = [
  { key: 'topReelsByViews', label: 'Top 10 Reels by Views', metricLabel: 'Views' },
  { key: 'topVideosByViews', label: 'Top 10 Videos by Views', metricLabel: 'Views' },
  { key: 'topStoriesByViews', label: 'Top 10 Stories by Views', metricLabel: 'Views' },
  { key: 'topPostsByInteractions', label: 'Top 10 Posts by Interactions', metricLabel: 'Interactions' },
  { key: 'topByShares', label: 'Most Shared Content', metricLabel: 'Shares' },
  { key: 'topByLikes', label: 'Most Liked Content', metricLabel: 'Likes' },
  { key: 'topByComments', label: 'Most Commented Content', metricLabel: 'Comments' },
];

function getMetricValue(
  key: BoardKey,
  item: InstagramMedia | StoryInsightItem,
): number | null {
  if (key === 'topStoriesByViews') {
    return (item as StoryInsightItem).views;
  }
  const m = item as InstagramMedia;
  switch (key) {
    case 'topReelsByViews':
    case 'topVideosByViews':
      return m.currentViews;
    case 'topPostsByInteractions':
      return m.totalInteractions;
    case 'topByShares':
      return m.shares;
    case 'topByLikes':
      return m.likes;
    case 'topByComments':
      return m.comments;
    default:
      return null;
  }
}

export function TopContentPage() {
  const [boards, setBoards] = useState<LeaderboardsResponse | null>(null);
  const [activeTab, setActiveTab] = useState<BoardKey>('topReelsByViews');

  useEffect(() => {
    void fetchLeaderboards()
      .then(setBoards)
      .catch(() => setBoards(null));
  }, []);

  const currentMeta = TABS.find((t) => t.key === activeTab)!;
  const rows = boards ? boards[activeTab] : [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <AnalyticsSubNav />

      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-rose-700">
          <Award className="h-3.5 w-3.5" />
          Top Performing Leaderboards
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Best Performing Content
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Top 10 leaderboards ranked from your one-time collected Instagram dataset.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === t.key
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-neon'
                : 'border border-rose-200 bg-white text-slate-700 hover:border-rose-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-600">
          No collected items with this metric available yet.
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((item, idx) => {
            const metricVal = getMetricValue(activeTab, item);
            const isStory = activeTab === 'topStoriesByViews';
            const title = isStory
              ? (item as StoryInsightItem).caption || `Story ${(item as StoryInsightItem).instagramStoryId}`
              : (item as InstagramMedia).title;
            const caption = item.caption;
            const thumb = item.resolvedThumbnailUrl;
            const permalink = item.permalink;

            return (
              <div
                key={item.id}
                className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 font-display text-sm font-bold text-rose-700">
                    #{idx + 1}
                  </span>
                  {thumb && (
                    <img
                      src={thumb}
                      alt={title}
                      className="h-16 w-10 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    {isStory ? (
                      <div className="truncate font-display text-base font-bold text-slate-900">
                        {title}
                      </div>
                    ) : (
                      <Link
                        to={`/analytics/media/${item.id}`}
                        className="block truncate font-display text-base font-bold text-slate-900 hover:text-rose-700"
                      >
                        {title}
                      </Link>
                    )}
                    {caption && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{caption}</p>
                    )}
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {item.publishedDateIst || 'Date unavailable'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-display text-xl font-bold text-slate-900">
                      {typeof metricVal === 'number'
                        ? metricVal.toLocaleString('en-IN')
                        : 'Not Available'}
                    </div>
                    <div className="text-[11px] text-rose-700">{currentMeta.metricLabel}</div>
                  </div>
                  {permalink && (
                    <a
                      href={permalink}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${title} on Instagram`}
                      className="rounded-xl border border-rose-300 bg-rose-50 p-2.5 text-rose-700 hover:bg-rose-100"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

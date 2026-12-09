import { useEffect, useState } from 'react';
import { Calendar, Radio } from 'lucide-react';
import { fetchStoriesAnalytics } from '../api/client';
import { AnalyticsSubNav } from '../components/AnalyticsSubNav';
import type { StoryInsightItem } from '../types';

function fmt(val: number | null | undefined): string {
  return typeof val === 'number' ? val.toLocaleString('en-IN') : 'Not Available';
}

export function StoriesAnalyticsPage() {
  const [stories, setStories] = useState<StoryInsightItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchStoriesAnalytics()
      .then(setStories)
      .catch(() => setStories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <AnalyticsSubNav />

      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700">
          <Radio className="h-3.5 w-3.5" />
          Preserved Story Insights
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Individual Stories Analytics
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Story metrics retrieved during your one-time snapshot collection are preserved permanently
          in your database. Historical expired Stories or unsupported fields are labeled rather than
          fabricated.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading Stories...</div>
      ) : stories.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-600">
          No active or preserved Stories synced yet. When Stories are active during a sync run,
          their thumbnails, taps, exits, replies, and reach are stored here permanently.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {stories.map((story) => (
            <article
              key={story.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm"
            >
              <div className="relative aspect-[9/16] max-h-80 bg-gradient-to-br from-rose-50 via-white to-pink-50">
                {story.resolvedThumbnailUrl ? (
                  <img
                    src={story.resolvedThumbnailUrl}
                    alt={`Story ${story.instagramStoryId}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-4 text-center text-xs text-slate-500">
                    <span className="font-semibold text-rose-700">Story #{story.instagramStoryId}</span>
                    <span className="mt-1">Thumbnail Not Available in Windsor Export</span>
                  </div>
                )}
                <span
                  className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    story.expired
                      ? 'border border-amber-300 bg-white/95 text-amber-800'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {story.expired ? 'Preserved Historical Snapshot' : 'Active Story'}
                </span>
              </div>

              <div className="space-y-3 p-5 text-xs">
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    {story.publishedDateIst || 'Date unavailable'} {story.publishedTimeIst || ''}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Views</span>
                    <div className="font-bold text-amber-700">{fmt(story.views)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Impressions</span>
                    <div className="font-bold text-slate-900">{fmt(story.impressions)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Reach</span>
                    <div className="font-bold text-sky-700">{fmt(story.reach)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Replies</span>
                    <div className="font-bold text-rose-700">{fmt(story.replies)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Shares</span>
                    <div className="font-bold text-emerald-700">{fmt(story.shares)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Forward Taps</span>
                    <div className="font-bold text-slate-900">{fmt(story.tapsForward)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Swipe Forward</span>
                    <div className="font-bold text-purple-700">{fmt(story.swipeForward)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Backward Taps</span>
                    <div className="font-bold text-slate-900">{fmt(story.tapsBack)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Exits</span>
                    <div className="font-bold text-rose-700">{fmt(story.exits)}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                    <span className="text-slate-500">Link Clicks</span>
                    <div className="font-bold text-emerald-700">{fmt(story.linkClicks)}</div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

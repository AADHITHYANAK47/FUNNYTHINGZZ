import { useEffect, useState } from 'react';
import { fetchCompleteOverview } from '../api/client';
import { AnalyticsSubNav } from '../components/AnalyticsSubNav';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { DailyViewsChart, FollowerGrowthChart } from '../components/GrowthCharts';
import type { CompleteAccountOverview } from '../types';

interface Props {
  mode: 'audience' | 'engagement';
}

export function AudienceEngagementPage({ mode }: Props) {
  const [overview, setOverview] = useState<CompleteAccountOverview | null>(null);

  useEffect(() => {
    void fetchCompleteOverview('90d')
      .then(setOverview)
      .catch(() => setOverview(null));
  }, []);

  if (mode === 'audience') {
    return (
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <AnalyticsSubNav />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            Audience &amp; Followers
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Follower Growth &amp; Reach
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Historical follower snapshots and daily reach trends tracked once per day.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-500">Current Followers</div>
            <div className="mt-1 font-display text-3xl font-bold text-slate-900">
              <AnimatedCounter value={overview?.currentFollowers} unavailableLabel="Not Available" />
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-500">Following</div>
            <div className="mt-1 font-display text-3xl font-bold text-sky-700">
              <AnimatedCounter
                value={overview?.profile?.followsCount}
                unavailableLabel="Not Available"
              />
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-500">New Followers (90d)</div>
            <div className="mt-1 font-display text-3xl font-bold text-emerald-700">
              <AnimatedCounter
                value={overview?.newFollowers}
                unavailableLabel="Not Available"
                formatter={(v) => `${v >= 0 ? '+' : ''}${v.toLocaleString('en-IN')}`}
              />
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-500">Accounts Reached (90d)</div>
            <div className="mt-1 font-display text-3xl font-bold text-rose-700">
              <AnimatedCounter
                value={overview?.accountsReached.value}
                unavailableLabel="Not Available"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel space-y-4 rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">Daily Follower Snapshots</h2>
          <FollowerGrowthChart points={overview?.followerTimeline ?? []} />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <AnalyticsSubNav />
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-700">
          Engagement Analytics
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Likes, Comments, Shares &amp; Saves
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Combined interaction breakdown across synced Reels, videos, and posts.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Likes', val: overview?.totalLikes.value, color: 'text-rose-700' },
          { label: 'Total Comments', val: overview?.totalComments.value, color: 'text-sky-700' },
          { label: 'Total Shares', val: overview?.totalShares.value, color: 'text-emerald-700' },
          { label: 'Total Saves', val: overview?.totalSaves.value, color: 'text-amber-700' },
          {
            label: 'Total Interactions',
            val: overview?.totalInteractions.value,
            color: 'text-rose-700',
          },
        ].map((item) => (
          <div key={item.label} className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-slate-500">{item.label}</div>
            <div className={`mt-1 font-display text-3xl font-bold ${item.color}`}>
              <AnimatedCounter value={item.val} unavailableLabel="Not Available" />
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">Daily Account Views &amp; Activity</h2>
        <DailyViewsChart points={overview?.dailyInsightsTimeline ?? []} />
      </div>
    </div>
  );
}

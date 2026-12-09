import { useEffect, useState } from 'react';
import {
  Activity,
  Bookmark,
  Calendar,
  Eye,
  Film,
  Heart,
  MessageCircle,
  Radio,
  Share2,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { fetchCompleteOverview } from '../api/client';
import { AnalyticsSubNav } from '../components/AnalyticsSubNav';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { CenterProfileHub } from '../components/CenterProfileHub';
import { DailyViewsChart, FollowerGrowthChart } from '../components/GrowthCharts';
import { formatSyncTimestamp } from '../components/ReelMediaCard';
import type { CompleteAccountOverview, MetricValue } from '../types';

const PRESETS = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All available time' },
  { id: 'custom', label: 'Custom range' },
];

const EMPTY_METRIC: MetricValue = { value: null, scope: 'UNAVAILABLE', note: 'Awaiting sync' };

const EMPTY_OVERVIEW: CompleteAccountOverview = {
  apiConfigured: false,
  apiAuthorized: false,
  syncFresh: false,
  preset: '30d',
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
    'Media totals reflect the sum of individually synced records (never summing follower counts or mixing reach with views).',
  limitations: [],
};

function scopeBadge(scope: MetricValue['scope']) {
  switch (scope) {
    case 'LIFETIME':
      return 'Lifetime';
    case 'PERIOD':
      return 'Period';
    case 'ALL_AVAILABLE_TIME':
      return 'All Synced Time';
    case 'SUM_OF_SYNCED_MEDIA':
      return 'Media Sum';
    case 'SUM_OF_STORED_STORIES':
      return 'Stories Sum';
    default:
      return 'Unavailable';
  }
}

export function AnalyticsPage() {
  const [preset, setPreset] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [overview, setOverview] = useState<CompleteAccountOverview>(EMPTY_OVERVIEW);

  useEffect(() => {
    if (preset === 'custom' && !customFrom && !customTo) return;
    void fetchCompleteOverview(preset, customFrom || undefined, customTo || undefined)
      .then(setOverview)
      .catch(() => {});
  }, [preset, customFrom, customTo]);

  const metricCards: Array<{
    title: string;
    metric: MetricValue;
    icon: typeof Eye;
    accent: string;
  }> = [
    { title: 'Total Account Views', metric: overview.totalAccountViews, icon: Eye, accent: 'text-slate-900' },
    { title: 'Total Reel Views', metric: overview.totalReelViews, icon: Film, accent: 'text-sky-700' },
    { title: 'Total Video Views', metric: overview.totalVideoViews, icon: Activity, accent: 'text-purple-700' },
    { title: 'Total Post Views', metric: overview.totalPostViews, icon: Calendar, accent: 'text-rose-700' },
    { title: 'Total Story Views', metric: overview.totalStoryViews, icon: Radio, accent: 'text-amber-700' },
    { title: 'Total Likes', metric: overview.totalLikes, icon: Heart, accent: 'text-rose-600' },
    { title: 'Total Comments', metric: overview.totalComments, icon: MessageCircle, accent: 'text-sky-700' },
    { title: 'Total Shares', metric: overview.totalShares, icon: Share2, accent: 'text-emerald-700' },
    { title: 'Total Saves', metric: overview.totalSaves, icon: Bookmark, accent: 'text-amber-700' },
    { title: 'Total Interactions', metric: overview.totalInteractions, icon: TrendingUp, accent: 'text-rose-700' },
    { title: 'Profile Visits', metric: overview.profileVisits, icon: UserCheck, accent: 'text-cyan-700' },
    { title: 'Profile Activity', metric: overview.profileActivity, icon: Activity, accent: 'text-rose-700' },
    { title: 'Reach', metric: overview.reach, icon: Users, accent: 'text-sky-700' },
    { title: 'Accounts Reached', metric: overview.accountsReached, icon: Users, accent: 'text-rose-700' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            Instagram Creator Analytics Platform
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Account Command Center
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs text-slate-600 shadow-sm">
            One-time snapshot collected:{' '}
            {overview.lastSuccessfulSyncAt
              ? formatSyncTimestamp(overview.lastSuccessfulSyncAt)
              : 'Not yet collected'}
          </span>
        </div>
      </div>

      {/* Central Profile Picture + Circular Analytics Ring + Connecting Lines */}
      <CenterProfileHub overview={overview} />

      {/* All 9 Analytics Sections */}
      <AnalyticsSubNav />

      {/* Date Range Filters */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Date range filter">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                preset === p.id
                  ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-neon'
                  : 'border border-rose-200 bg-white text-slate-600 hover:border-rose-400 hover:text-slate-900'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="date"
              aria-label="Start date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-slate-900"
            />
            <span className="text-slate-500">to</span>
            <input
              type="date"
              aria-label="End date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-slate-900"
            />
          </div>
        )}
      </div>

      {/* Follower Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Current Followers</span>
            <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
              Lifetime
            </span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-900">
            <AnimatedCounter value={overview.currentFollowers} unavailableLabel="Not Available" />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">New Followers</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
              Period Delta
            </span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-emerald-700">
            <AnimatedCounter
              value={overview.newFollowers}
              unavailableLabel="Not Available"
              formatter={(v) => `${v >= 0 ? '+' : ''}${v.toLocaleString('en-IN')}`}
            />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Follower Growth</span>
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800">
              Snapshot %
            </span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-rose-700">
            {typeof overview.followerGrowthPercent === 'number'
              ? `${overview.followerGrowthPercent >= 0 ? '+' : ''}${overview.followerGrowthPercent}%`
              : 'Not Available'}
          </div>
        </div>
      </div>

      {/* 14 Separate Account & Total Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          const badge = scopeBadge(card.metric.scope);
          return (
            <div key={card.title} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">{card.title}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    card.metric.scope === 'UNAVAILABLE'
                      ? 'bg-slate-100 text-slate-500'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {badge}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className={`font-display text-2xl font-bold ${card.accent}`}>
                  <AnimatedCounter
                    value={card.metric.value}
                    unavailableLabel="Not Available"
                  />
                </div>
                <Icon className="h-4 w-4 shrink-0 text-slate-400" />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">{card.metric.note}</p>
            </div>
          );
        })}
      </div>

      <div className="space-y-2 rounded-xl border border-rose-200 bg-white/90 px-4 py-3 text-xs text-slate-700 shadow-sm">
        <p>{overview.calculationNote}</p>
        {overview.limitations && overview.limitations.length > 0 && (
          <ul className="list-disc space-y-1 pl-4 text-[11px] text-slate-500">
            {overview.limitations.map((lim) => (
              <li key={lim}>{lim}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Growth & Views Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel space-y-4 rounded-2xl p-6">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">Follower Snapshot History</h3>
            <p className="text-xs text-slate-500">
              Daily snapshots recorded once per UTC day without double-counting.
            </p>
          </div>
          <FollowerGrowthChart points={overview.followerTimeline} />
        </div>

        <div className="glass-panel space-y-4 rounded-2xl p-6">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">Account Views Timeline</h3>
            <p className="text-xs text-slate-500">
              Daily account-level views insight points in selected window.
            </p>
          </div>
          <DailyViewsChart points={overview.dailyInsightsTimeline} />
        </div>
      </div>
    </div>
  );
}

import type { ChannelStats } from '../types';

export function formatViewsIndian(views: number): string {
  if (views >= 100_000) {
    const lakhs = views / 100_000;
    const formatted = Number.isInteger(lakhs) ? lakhs.toString() : lakhs.toFixed(1);
    return `~${formatted} Lakh`;
  }
  return views.toLocaleString('en-IN');
}

export function formatDateRange(start: string, end: string): string {
  const fmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    return `${start} – ${end}`;
  }
  return `${fmt.format(s)} – ${fmt.format(e)}`;
}

interface Props {
  stats: ChannelStats;
}

export function StatsBanner({ stats }: Props) {
  return (
    <div className="glass-panel rounded-2xl p-6 shadow-neon">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-rose-700">
          Historical Channel Snapshot
        </span>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Period: {formatDateRange(stats.periodStart, stats.periodEnd)}
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-rose-200/80 bg-white/85 p-4">
          <div className="text-xs uppercase tracking-wider text-slate-500">Followers</div>
          <div className="mt-1 font-display text-3xl font-bold text-slate-900">
            {stats.followers.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-xs text-slate-500">Recorded Instagram followers</div>
        </div>
        <div className="rounded-xl border border-rose-200/80 bg-white/85 p-4">
          <div className="text-xs uppercase tracking-wider text-slate-500">7-Day Views</div>
          <div className="mt-1 font-display text-3xl font-bold text-amber-700">
            {formatViewsIndian(stats.views7d)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            ({stats.views7d.toLocaleString('en-IN')} views in period)
          </div>
        </div>
        <div className="rounded-xl border border-rose-200/80 bg-white/85 p-4">
          <div className="text-xs uppercase tracking-wider text-slate-500">Primary Language</div>
          <div className="mt-1 font-display text-2xl font-bold text-rose-700">Tamil</div>
          <div className="mt-1 text-xs text-slate-500">AI storytelling & entertainment</div>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Note: Metrics reflect editable historical reference values for the labeled date window, not
        live analytics.
      </p>
    </div>
  );
}

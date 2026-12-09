import type { DailyViewPoint, FollowerGrowthPoint } from '../types';

interface GrowthChartProps {
  points: FollowerGrowthPoint[];
}

export function FollowerGrowthChart({ points }: GrowthChartProps) {
  const valid = points.filter((p) => typeof p.followersCount === 'number');
  if (valid.length < 2) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-rose-300 bg-rose-50/50 p-6 text-center text-xs text-slate-600">
        Daily follower growth chart will appear once at least 2 consecutive daily snapshots have
        been recorded via the Instagram Graph API.
      </div>
    );
  }

  const values = valid.map((p) => p.followersCount as number);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = Math.max(1, maxVal - minVal);
  const w = 520;
  const h = 180;
  const padX = 20;
  const padY = 20;

  const coords = valid.map((p, idx) => {
    const x = padX + (idx / (valid.length - 1)) * (w - padX * 2);
    const y = h - padY - (((p.followersCount as number) - minVal) / range) * (h - padY * 2);
    return { x, y, p };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-52 w-full" role="img" aria-label="Follower growth chart">
        <defs>
          <linearGradient id="ft-growth-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#facc15" />
          </linearGradient>
        </defs>
        <polyline
          fill="none"
          stroke="url(#ft-growth-line)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
        {coords.map((c) => (
          <g key={c.p.date}>
            <circle cx={c.x} cy={c.y} r="4.5" fill="#facc15" stroke="#06040b" strokeWidth="2" />
            <title>
              {`${c.p.date}: ${c.p.followersCount?.toLocaleString('en-IN')} followers${
                typeof c.p.dailyChange === 'number'
                  ? ` (${c.p.dailyChange >= 0 ? '+' : ''}${c.p.dailyChange})`
                  : ''
              }`}
            </title>
          </g>
        ))}
      </svg>
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>{valid[0].date}</span>
        <span>{valid[valid.length - 1].date}</span>
      </div>
    </div>
  );
}

interface ViewsChartProps {
  points: DailyViewPoint[];
}

export function DailyViewsChart({ points }: ViewsChartProps) {
  const valid = points.filter((p) => typeof p.views === 'number');
  if (valid.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-rose-300 bg-rose-50/50 p-6 text-center text-xs text-slate-600">
        Daily account views insights are unavailable until the Instagram Graph API returns daily
        account-level insights.
      </div>
    );
  }

  const maxViews = Math.max(1, ...valid.map((p) => p.views as number));

  return (
    <div className="space-y-2">
      <div className="flex h-52 items-end gap-1.5 rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
        {valid.map((point) => {
          const pct = Math.max(6, Math.round(((point.views as number) / maxViews) * 100));
          return (
            <div key={point.date} className="group relative flex h-full flex-1 items-end">
              <div
                style={{ height: `${pct}%` }}
                className="w-full rounded-t-md bg-gradient-to-t from-rose-600 to-pink-400 transition group-hover:from-amber-500 group-hover:to-amber-300"
                title={`${point.date}: ${(point.views as number).toLocaleString('en-IN')} views`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>{valid[0].date}</span>
        <span>{valid[valid.length - 1].date}</span>
      </div>
    </div>
  );
}

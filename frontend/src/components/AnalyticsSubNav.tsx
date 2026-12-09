import { NavLink } from 'react-router-dom';

const SECTIONS = [
  { to: '/analytics', label: 'Total Account Analytics', end: true },
  { to: '/analytics/reels', label: 'Reels Analytics' },
  { to: '/analytics/videos', label: 'Video Analytics' },
  { to: '/analytics/stories', label: 'Stories Analytics' },
  { to: '/analytics/posts', label: 'Posts Analytics' },
  { to: '/analytics/top', label: 'Best Performing Content' },
  { to: '/analytics/posting-times', label: 'Posting Time Analysis' },
];

export function AnalyticsSubNav() {
  return (
    <nav
      aria-label="Analytics sections"
      className="flex flex-nowrap gap-2 overflow-x-auto rounded-2xl border border-rose-200 bg-white/90 p-2.5 shadow-sm sm:flex-wrap sm:overflow-visible"
    >
      {SECTIONS.map((s) => (
        <NavLink
          key={s.to}
          to={s.to}
          end={s.end}
          className={({ isActive }) =>
            `shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              isActive
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-neon'
                : 'text-slate-600 hover:bg-rose-50 hover:text-slate-900'
            }`
          }
        >
          {s.label}
        </NavLink>
      ))}
    </nav>
  );
}

import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Instagram, Menu, Sparkles, X } from 'lucide-react';
import { BRAND_INFO } from '../data/fallbackData';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/universe', label: 'AI Universe' },
  { to: '/reels', label: 'Reels' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/media-kit', label: 'Media Kit' },
  { to: '/collaborate', label: 'Collaborate' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 border-b border-rose-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 sm:gap-3" aria-label="FUNNYTHINGZZZ07 Home">
          <img
            src="/assets/funnythingzzz07-official-emblem.jpg"
            alt="FUNNYTHINGZZZ07 Emblem"
            className="h-9 w-9 rounded-full object-cover ring-2 ring-rose-500/70 shadow-sm sm:h-10 sm:w-10"
          />
          <span className="font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            FUNNYTHINGZZZ<span className="text-rose-600">07</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-300'
                    : 'text-slate-600 hover:bg-rose-50/70 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <Instagram className="h-3.5 w-3.5" />
            {BRAND_INFO.handle}
          </a>
          <Link
            to="/collaborate"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-4 py-1.5 text-xs font-semibold text-white shadow-neon transition hover:brightness-110"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            Collaborate
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-white p-2 text-slate-700 md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-rose-100 bg-white px-4 py-4 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-rose-50 text-rose-700' : 'text-slate-700 hover:bg-rose-50/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-rose-100 pt-3">
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700"
              >
                <Instagram className="h-4 w-4" />
                Follow {BRAND_INFO.handle}
              </a>
              <Link
                to="/collaborate"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-rose-600 to-pink-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Collaborate With Us
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

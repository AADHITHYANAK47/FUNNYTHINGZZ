import { Link } from 'react-router-dom';
import { Instagram, Mail, ShieldCheck } from 'lucide-react';
import { BRAND_INFO } from '../data/fallbackData';

export function Footer() {
  return (
    <footer className="no-print border-t border-rose-200/80 bg-white/95">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <img
              src="/assets/funnythingzzz07-official-emblem.jpg"
              alt="FUNNYTHINGZZZ07 Official Emblem"
              className="h-10 w-10 rounded-full object-cover ring-2 ring-rose-500/60"
            />
            <span className="font-display text-lg font-bold tracking-wide text-slate-900">
              {BRAND_INFO.name}
            </span>
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            {BRAND_INFO.tagline}
          </p>
          <p className="text-xs text-slate-600">
            {BRAND_INFO.niche} &bull; {BRAND_INFO.audienceFocus}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-rose-600"
          >
            <Instagram className="h-4 w-4" />
            {BRAND_INFO.handle}
          </a>
          <a
            href={BRAND_INFO.instagramDmUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-sky-700"
          >
            <Mail className="h-4 w-4" />
            Direct DM
          </a>
          <Link to="/media-kit" className="hover:text-slate-900">
            Media Kit
          </Link>
          <Link to="/collaborate" className="hover:text-slate-900">
            Collaborate
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}

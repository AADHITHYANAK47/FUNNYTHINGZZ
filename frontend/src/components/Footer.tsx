import { Link } from 'react-router-dom';
import { Instagram, Mail, ShieldCheck } from 'lucide-react';
import { BRAND_INFO } from '../data/fallbackData';

export function Footer() {
  return (
    <footer className="no-print border-t border-purple-500/20 bg-obsidian-elevated/90">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <img src="/assets/funnythingzzz07-icon.png" alt="" className="h-8 w-8 rounded-lg" />
            <span className="font-display text-lg font-bold tracking-wide text-white">
              {BRAND_INFO.name}
            </span>
          </div>
          <p className="text-xs uppercase tracking-widest text-purple-300/80">
            {BRAND_INFO.tagline}
          </p>
          <p className="text-xs text-slate-400">
            {BRAND_INFO.niche} &bull; {BRAND_INFO.audienceFocus}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-fuchsia-300"
          >
            <Instagram className="h-4 w-4" />
            {BRAND_INFO.handle}
          </a>
          <a
            href={BRAND_INFO.instagramDmUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-cyan-300"
          >
            <Mail className="h-4 w-4" />
            Direct DM
          </a>
          <Link to="/media-kit" className="hover:text-white">
            Media Kit
          </Link>
          <Link to="/collaborate" className="hover:text-white">
            Collaborate
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-slate-400 hover:text-amber-300"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}

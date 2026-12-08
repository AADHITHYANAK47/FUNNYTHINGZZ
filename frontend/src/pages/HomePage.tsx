import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Film, Instagram, Sparkles, Tv } from 'lucide-react';
import { fetchLatestStats, fetchProjects } from '../api/client';
import { StatsBanner } from '../components/StatsBanner';
import { BRAND_INFO, FALLBACK_PROJECTS, FALLBACK_STATS } from '../data/fallbackData';
import type { ChannelStats, Project } from '../types';

export function HomePage() {
  const [projects, setProjects] = useState<Project[]>(FALLBACK_PROJECTS);
  const [stats, setStats] = useState<ChannelStats>(FALLBACK_STATS);

  useEffect(() => {
    void fetchProjects().then((res) => setProjects(res.data));
    void fetchLatestStats().then((res) => setStats(res.data));
  }, []);

  const featured = projects.filter((p) => p.featured).slice(0, 4);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-purple-500/20 pt-14 pb-20 sm:pt-20 sm:pb-24">
        <img
          src="/assets/neon-streak-motif.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-12 mx-auto w-full max-w-6xl opacity-45"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-400/35 bg-purple-950/60 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-purple-200">
              <Sparkles className="h-3.5 w-3.5 text-crown" />
              {BRAND_INFO.niche}
            </div>

            <div className="mb-5 flex justify-center">
              <img
                src="/assets/funnythingzzz07-logo.svg"
                alt="FUNNYTHINGZZZ07"
                className="h-24 w-auto sm:h-32"
              />
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              <span className="gradient-text">{BRAND_INFO.tagline}</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Original Tamil AI story universes built for high-retention entertainment — from
              thrillers and sci-fi romance to comedy, food fantasy, and devotional shorts.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-7 py-3.5 text-sm font-bold text-white shadow-neon transition hover:brightness-110"
              >
                <Instagram className="h-4 w-4" />
                Follow {BRAND_INFO.handle}
              </a>
              <Link
                to="/collaborate"
                className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-400/10 px-7 py-3.5 text-sm font-bold text-amber-200 shadow-gold transition hover:bg-amber-400/20"
              >
                Collaborate With Brand
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-14 max-w-4xl">
            <StatsBanner stats={stats} />
          </div>
        </div>
      </section>

      {/* Featured AI Universe */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-300">
              Original Series
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Inside the AI Universe
            </h2>
          </div>
          <Link
            to="/universe"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-300 hover:text-white"
          >
            Explore all 6 universes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((project) => (
            <article
              key={project.id}
              className="group overflow-hidden rounded-2xl border border-purple-500/25 bg-obsidian-elevated transition hover:-translate-y-1 hover:border-fuchsia-400/50"
            >
              <div className="aspect-video overflow-hidden bg-black">
                <img
                  src={project.thumbnailUrl}
                  alt={project.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <span className="inline-block rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-300">
                  {project.category}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-white">{project.title}</h3>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-300">
                  {project.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Brand Collaboration Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-panel grid gap-8 rounded-3xl p-8 md:grid-cols-2 md:items-center lg:p-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              Brand Partnerships
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              Story-First Tamil Integrations Built to Entertain
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Partner with FUNNYTHINGZZZ07 for custom AI-crafted brand narratives, native Reel
              integrations, product shoutouts, and series sponsorships tailored for Tamil audiences.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/media-kit"
                className="inline-flex items-center gap-2 rounded-xl border border-purple-400/40 bg-purple-950/60 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-900/60"
              >
                <Tv className="h-4 w-4 text-cyan-300" />
                View Media Kit
              </Link>
              <Link
                to="/reels"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                <Film className="h-4 w-4 text-fuchsia-300" />
                Browse Reels Showcase
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { title: 'Custom AI Story Reel', desc: 'Original scripted brand episode in Tamil.' },
              { title: 'Universe Integration', desc: 'Native brand placement inside ongoing series.' },
              { title: 'Launch Teasers', desc: 'Cinematic AI visual trailers for apps & events.' },
              { title: 'Direct Brand Enquiries', desc: 'Fast turnaround via form or Instagram DM.' },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-white/10 bg-black/45 p-4"
              >
                <div className="font-display text-sm font-bold text-white">{card.title}</div>
                <p className="mt-1 text-xs text-slate-400">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

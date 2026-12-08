import { Link } from 'react-router-dom';
import { Clapperboard, Globe2, Instagram, Sparkles } from 'lucide-react';
import { BRAND_INFO } from '../data/fallbackData';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-300">
          About the Channel
        </p>
        <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
          Imagination-Driven Tamil AI Storytelling
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-300">
          {BRAND_INFO.name} ({BRAND_INFO.handle}) is an AI entertainment brand creating original,
          cinematic short-form video stories in Tamil. Every episode blends futuristic AI visuals
          with local humor, emotional drama, suspense, and high-energy pacing.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="glass-panel rounded-2xl p-6">
          <Sparkles className="h-6 w-6 text-crown" />
          <h2 className="mt-4 font-display text-xl font-bold text-white">Original Universes</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Rather than random one-off clips, the channel builds recognizable recurring worlds like
            Mystery Bike, Sheru Bhai, Biryani World, Love World, Time Machine Love Story, and
            Ayyappa AI Stories.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <Clapperboard className="h-6 w-6 text-fuchsia-400" />
          <h2 className="mt-4 font-display text-xl font-bold text-white">Cinematic Craft</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Built for vertical mobile feeds without sacrificing atmosphere — bold pacing, expressive
            storytelling, and genres spanning comedy, thriller, romance, and devotional narratives.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <Globe2 className="h-6 w-6 text-cyan-300" />
          <h2 className="mt-4 font-display text-xl font-bold text-white">Tamil-First Audience</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Content is crafted specifically for Tamil-speaking viewers and Tamil Nadu culture,
            making brand integrations feel native and memorable.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-purple-500/25 bg-obsidian-elevated p-6">
        <div className="flex-1">
          <h2 className="font-display text-lg font-bold text-white">
            Explore the series or start a campaign
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Check out the full AI Universe lineup or connect directly for brand collaborations.
          </p>
        </div>
        <a
          href={BRAND_INFO.instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/10 px-4 py-2.5 text-sm font-semibold text-fuchsia-200 hover:bg-fuchsia-500/20"
        >
          <Instagram className="h-4 w-4" />
          Follow Instagram
        </a>
        <Link
          to="/collaborate"
          className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Collaborate
        </Link>
      </div>
    </div>
  );
}

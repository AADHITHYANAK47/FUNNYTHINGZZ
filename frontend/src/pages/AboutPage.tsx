import { Link } from 'react-router-dom';
import { Clapperboard, Globe2, Instagram, Sparkles } from 'lucide-react';
import { BRAND_INFO } from '../data/fallbackData';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">
          About the Channel
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
          Imagination-Driven Tamil AI Storytelling
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-600">
          {BRAND_INFO.name} ({BRAND_INFO.handle}) is an AI entertainment brand creating original,
          cinematic short-form video stories in Tamil. Every episode blends futuristic AI visuals
          with local humor, emotional drama, suspense, and high-energy pacing.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="glass-panel rounded-2xl p-6">
          <Sparkles className="h-6 w-6 text-amber-600" />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">Original Universes</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Rather than random one-off clips, the channel builds recognizable recurring worlds like
            Mystery Bike, Sheru Bhai, Biryani World, Love World, Time Machine Love Story, and
            Ayyappa AI Stories.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <Clapperboard className="h-6 w-6 text-rose-600" />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">Cinematic Craft</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Built for vertical mobile feeds without sacrificing atmosphere — bold pacing, expressive
            storytelling, and genres spanning comedy, thriller, romance, and devotional narratives.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <Globe2 className="h-6 w-6 text-sky-700" />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">Tamil-First Audience</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Content is crafted specifically for Tamil-speaking viewers and Tamil Nadu culture,
            making brand integrations feel native and memorable.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-rose-200 bg-white/95 p-6 shadow-sm">
        <div className="flex-1">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Explore the series or start a campaign
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Check out the full AI Universe lineup or connect directly for brand collaborations.
          </p>
        </div>
        <a
          href={BRAND_INFO.instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
        >
          <Instagram className="h-4 w-4" />
          Follow Instagram
        </a>
        <Link
          to="/collaborate"
          className="rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Collaborate
        </Link>
      </div>
    </div>
  );
}

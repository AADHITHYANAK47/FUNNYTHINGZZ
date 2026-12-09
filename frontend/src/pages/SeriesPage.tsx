import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, Sparkles } from 'lucide-react';
import { fetchInstagramMedia } from '../api/client';
import { ReelMediaCard } from '../components/ReelMediaCard';
import { TiltCard3D } from '../components/TiltCard3D';
import { STORY_UNIVERSE_CATALOG } from '../data/storyCollectionsData';
import type { InstagramMedia } from '../types';

export function SeriesPage() {
  const { slug } = useParams<{ slug: string }>();
  const story =
    STORY_UNIVERSE_CATALOG.find((c) => c.slug === slug) ?? STORY_UNIVERSE_CATALOG[0];

  const [media, setMedia] = useState<InstagramMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void fetchInstagramMedia(story.name).then((res) => {
      setMedia(res.data);
      setLoading(false);
    });
  }, [story.name]);

  const totalViews = media.reduce((sum, m) => sum + (m.currentViews ?? 0), 0);
  const hasViews = media.some((m) => typeof m.currentViews === 'number');

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <Link
        to="/universe"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to AI Universe
      </Link>

      {/* Hero Banner with Custom 9:16 Poster & Series Lore */}
      <div className="glass-panel grid gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
        <div className="mx-auto w-56 sm:w-64 lg:col-span-4 lg:w-full">
          <TiltCard3D intensity={12} className="rounded-2xl">
            <div className="animate-levitate-a aspect-[9/16] overflow-hidden rounded-2xl border border-rose-200 bg-black shadow-xl">
              <img
                src={story.coverArt}
                alt={story.name}
                className="h-full w-full object-cover"
              />
            </div>
          </TiltCard3D>
        </div>

        <div className="space-y-5 lg:col-span-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-rose-700">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            {story.genre}
          </div>

          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">{story.name}</h1>
          <p className="text-base font-medium text-rose-700">{story.tagline}</p>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {story.description}
          </p>

          <div className="flex flex-wrap gap-2">
            {story.themes.map((theme) => (
              <span
                key={theme}
                className="rounded-full border border-rose-200 bg-rose-50/70 px-3 py-1 text-xs font-medium text-slate-700"
              >
                {theme}
              </span>
            ))}
          </div>

          <div className="grid gap-4 pt-2 sm:grid-cols-3">
            <div className="rounded-2xl border border-rose-200 bg-white/90 p-4">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Synced Reels
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-900">{media.length}</div>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-white/90 p-4">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Collection Views
              </div>
              <div className="mt-1 inline-flex items-center gap-1.5 font-display text-2xl font-bold text-amber-700">
                <Eye className="h-4 w-4" />
                {hasViews ? totalViews.toLocaleString('en-IN') : 'Data unavailable'}
              </div>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-white/90 p-4">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">Format</div>
              <div className="mt-1 text-xs font-semibold text-rose-700">
                {story.episodeFormat}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick switch between all 7 collections */}
      <div className="flex flex-wrap gap-2">
        {STORY_UNIVERSE_CATALOG.map((item) => (
          <Link
            key={item.slug}
            to={`/series/${item.slug}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              item.slug === story.slug
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-neon'
                : 'border border-rose-200 bg-white text-slate-700 hover:border-rose-400'
            }`}
          >
            {item.filterLabel}
          </Link>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading series episodes...</div>
      ) : media.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {media.map((item) => (
            <TiltCard3D key={item.id} intensity={10} className="rounded-2xl">
              <ReelMediaCard media={item} />
            </TiltCard3D>
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-600">
          No synced or manually imported Instagram Reels are assigned to{' '}
          <strong>{story.name}</strong> yet. Connect Instagram in{' '}
          <Link to="/admin" className="font-semibold text-rose-700 underline">
            Admin
          </Link>{' '}
          to pull your real Reel episodes and view counts here.
        </div>
      )}
    </div>
  );
}

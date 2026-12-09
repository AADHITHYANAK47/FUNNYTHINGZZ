import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { fetchStoryCollections } from '../api/client';
import { TiltCard3D } from '../components/TiltCard3D';
import { STORY_UNIVERSE_CATALOG } from '../data/storyCollectionsData';
import type { StoryCollectionInfo } from '../types';

export function UniversePage() {
  const [collections, setCollections] = useState<StoryCollectionInfo[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('all');

  useEffect(() => {
    void fetchStoryCollections().then((res) => setCollections(res));
  }, []);

  const visible =
    selectedSlug === 'all'
      ? STORY_UNIVERSE_CATALOG
      : STORY_UNIVERSE_CATALOG.filter((c) => c.slug === selectedSlug);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-rose-700">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          AI Universe
        </div>
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
          Seven Original Story Worlds
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
          Explore custom artwork, genre themes, episode formats, and synced Instagram Reels for
          every FUNNYTHINGZZZ07 universe.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter story collections">
        <button
          type="button"
          onClick={() => setSelectedSlug('all')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            selectedSlug === 'all'
              ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-neon'
              : 'border border-rose-200 bg-white text-slate-700 hover:border-rose-400'
          }`}
        >
          All Stories
        </button>
        {STORY_UNIVERSE_CATALOG.map((col) => (
          <button
            key={col.slug}
            type="button"
            onClick={() => setSelectedSlug(col.slug)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedSlug === col.slug
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-neon'
                : 'border border-rose-200 bg-white text-slate-700 hover:border-rose-400'
            }`}
          >
            {col.filterLabel}
          </button>
        ))}
      </div>

      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((story) => {
          const count = collections.find((c) => c.slug === story.slug)?.mediaCount ?? 0;
          return (
            <TiltCard3D key={story.slug} intensity={10} className="rounded-2xl">
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm">
                <div className="relative aspect-[9/16] overflow-hidden bg-black">
                  <img
                    src={story.coverArt}
                    alt={story.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
                  <span
                    className={`absolute top-3 left-3 rounded-full bg-gradient-to-r ${story.accentClass} px-3 py-0.5 text-xs font-bold text-black`}
                  >
                    {story.filterLabel}
                  </span>
                  <span className="absolute top-3 right-3 rounded-full border border-white/20 bg-black/75 px-3 py-0.5 text-xs font-semibold text-amber-300">
                    {count} synced Reels
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
                      {story.genre}
                    </div>
                    <h2 className="mt-1 font-display text-xl font-bold text-slate-900">{story.name}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {story.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {story.themes.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] text-rose-800"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-rose-100 pt-4 text-xs">
                    <span className="text-slate-500">{story.episodeFormat}</span>
                    <Link
                      to={`/series/${story.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-rose-700 hover:text-slate-900"
                    >
                      Open Series
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            </TiltCard3D>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Film } from 'lucide-react';
import { fetchReels } from '../api/client';
import { BRAND_INFO, FALLBACK_REELS } from '../data/fallbackData';
import type { Reel } from '../types';

export function ReelsPage() {
  const [reels, setReels] = useState<Reel[]>(FALLBACK_REELS);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    void fetchReels().then((res) => setReels(res.data));
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(reels.map((r) => r.category)))],
    [reels],
  );

  const filtered =
    selectedCategory === 'All'
      ? reels
      : reels.filter((r) => r.category === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-300">
            <Film className="h-3.5 w-3.5" />
            Reels Portfolio
          </div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
            Featured Reels & Story Drops
          </h1>
          <p className="max-w-2xl text-sm text-slate-300 sm:text-base">
            Editable Reels showcase. Placeholder cards are shown until official Reel thumbnails,
            Instagram Reel links, and verified metrics are added in Admin.
          </p>
        </div>

        <a
          href={BRAND_INFO.instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/10 px-4 py-2.5 text-xs font-semibold text-fuchsia-200 hover:bg-fuchsia-500/20"
        >
          View Live Feed on Instagram
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter reels by category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat
                ? 'bg-fuchsia-600 text-white'
                : 'border border-purple-500/30 bg-obsidian-elevated text-slate-300 hover:border-purple-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((reel) => (
          <article
            key={reel.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-purple-500/25 bg-obsidian-elevated"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-black">
              <img
                src={reel.thumbnailUrl}
                alt={reel.title}
                className="h-full w-full object-cover"
              />
              {!reel.instagramUrl && (
                <span className="absolute top-3 left-3 rounded-full border border-white/20 bg-black/75 px-3 py-1 text-[11px] font-medium text-slate-200">
                  Placeholder Cover
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-purple-300">{reel.category}</span>
                  {typeof reel.views === 'number' && (
                    <span className="text-xs font-semibold text-crown">
                      {reel.views.toLocaleString('en-IN')} views
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-white">{reel.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {reel.description}
                </p>
              </div>

              <div className="mt-4 border-t border-white/10 pt-3">
                {reel.instagramUrl ? (
                  <a
                    href={reel.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-fuchsia-300 hover:text-white"
                  >
                    Watch Reel on Instagram
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">Awaiting official Reel URL</span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

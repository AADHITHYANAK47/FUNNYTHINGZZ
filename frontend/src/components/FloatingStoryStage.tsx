import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { STORY_UNIVERSE_CATALOG } from '../data/storyCollectionsData';
import { TiltCard3D } from './TiltCard3D';

export function FloatingStoryStage() {
  const cards = STORY_UNIVERSE_CATALOG.slice(0, 5);

  return (
    <div className="perspective-stage relative mx-auto mt-12 max-w-6xl px-2 py-6">
      {/* Ambient Stage Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-6 bottom-6 rounded-full bg-gradient-to-r from-violet-600/20 via-fuchsia-500/20 to-amber-400/15 blur-3xl"
      />

      {/* Floating HUD Chips */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <span className="animate-levitate-a inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white/90 px-3.5 py-1 text-[11px] font-semibold text-rose-700 shadow-sm backdrop-blur-md">
          <Sparkles className="h-3 w-3 text-amber-600" />
          7 Original AI Story Worlds
        </span>
        <span
          className="animate-levitate-b inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/90 px-3.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur-md"
          style={{ animationDelay: '-2s' }}
        >
          Tamil AI Cinema • 9:16 Vertical
        </span>
      </div>

      {/* 3D Floating Poster Deck (Clean 2-col Mobile, 5-card Stage Desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:items-center">
        {cards.map((story, idx) => {
          const animClass =
            idx === 2
              ? 'animate-levitate-c lg:-translate-y-4 lg:scale-105 z-10'
              : idx % 2 === 0
                ? 'animate-levitate-a'
                : 'animate-levitate-b';

          return (
            <Link
              key={story.slug}
              to={`/series/${story.slug}`}
              className={`block ${animClass} ${idx === 4 ? 'col-span-2 mx-auto w-[62%] sm:col-span-1 sm:w-full' : ''}`}
              style={{ animationDelay: `${idx * -1.1}s` }}
            >
              <TiltCard3D intensity={14} className="rounded-2xl">
                <div
                  className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-purple-400/35 bg-black shadow-2xl"
                  style={{
                    boxShadow: `0 22px 45px -12px rgba(0,0,0,0.85), 0 0 28px -6px ${story.glowColor}`,
                  }}
                >
                  <img
                    src={story.coverArt}
                    alt={story.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <span
                      className={`inline-block rounded-full bg-gradient-to-r ${story.accentClass} px-2.5 py-0.5 text-[10px] font-bold text-black`}
                    >
                      {story.filterLabel}
                    </span>
                    <div className="mt-1.5 font-display text-sm font-bold text-white">
                      {story.name}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-300">
                      {story.genre}
                    </p>
                  </div>
                </div>
              </TiltCard3D>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

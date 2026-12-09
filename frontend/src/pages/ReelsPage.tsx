import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Film } from 'lucide-react';
import { fetchInstagramMedia } from '../api/client';
import { ReelMediaCard } from '../components/ReelMediaCard';
import { TiltCard3D } from '../components/TiltCard3D';
import { BRAND_INFO } from '../data/fallbackData';
import { STORY_UNIVERSE_CATALOG } from '../data/storyCollectionsData';
import type { InstagramMedia } from '../types';

const FILTER_OPTIONS = [
  { label: 'All Stories', value: 'All Stories' },
  { label: 'Mystery Bike', value: 'Mystery Bike Stories' },
  { label: 'Sheru Bhai', value: 'Sheru Bhai Stories' },
  { label: 'Biryani World', value: 'Biryani World' },
  { label: 'Love World', value: 'Love World' },
  { label: 'Time Machine', value: 'Time Machine Love Story' },
  { label: 'Ayyappa', value: 'Ayyappa AI Stories' },
  { label: 'Other AI Entertainment', value: 'Other AI Entertainment' },
];

export function ReelsPage() {
  const [media, setMedia] = useState<InstagramMedia[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All Stories');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void fetchInstagramMedia(selectedCategory).then((res) => {
      setMedia(res.data);
      setLoading(false);
    });
  }, [selectedCategory]);

  const activeCollection = STORY_UNIVERSE_CATALOG.find((c) => c.name === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-rose-700">
            <Film className="h-3.5 w-3.5" />
            Real Instagram Reels Portfolio
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-5xl">
            Story-Based Reels &amp; Covers
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
            Original Instagram Reel covers synced from {BRAND_INFO.handle} or curated in Admin,
            organized across your seven story universes.
          </p>
        </div>

        <a
          href={BRAND_INFO.instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
        >
          View Live Feed on Instagram
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter stories by collection">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setSelectedCategory(opt.value)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === opt.value
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-neon'
                : 'border border-rose-200 bg-white text-slate-700 hover:border-rose-400'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {activeCollection && (
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4">
          <p className="text-xs text-slate-700 sm:text-sm">{activeCollection.description}</p>
          <Link
            to={`/series/${activeCollection.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
          >
            Open dedicated {activeCollection.name} page
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Loading Reels...</div>
      ) : media.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {media.map((item) => (
            <TiltCard3D key={item.id} intensity={10} className="rounded-2xl">
              <ReelMediaCard media={item} />
            </TiltCard3D>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="glass-panel space-y-3 rounded-2xl p-6 text-center">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Awaiting Instagram Sync or Manual Import
            </h2>
            <p className="mx-auto max-w-xl text-sm text-slate-600">
              Connect your Instagram Graph API token in{' '}
              <Link to="/admin" className="font-semibold text-rose-700 underline">
                Admin
              </Link>{' '}
              to replace these collection previews with your live Instagram Reels and view counts.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(activeCollection ? [activeCollection] : STORY_UNIVERSE_CATALOG).map((story) => (
              <Link key={story.slug} to={`/series/${story.slug}`} className="block">
                <TiltCard3D intensity={10} className="rounded-2xl">
                  <article className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-purple-500/30 bg-black">
                    <img
                      src={story.coverArt}
                      alt={story.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />
                    <span
                      className={`absolute top-3 left-3 rounded-full bg-gradient-to-r ${story.accentClass} px-3 py-0.5 text-[10px] font-bold text-black`}
                    >
                      {story.filterLabel}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <div className="text-[11px] font-semibold text-purple-300">{story.genre}</div>
                      <h3 className="mt-1 font-display text-base font-bold text-white">
                        {story.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-300">{story.tagline}</p>
                    </div>
                  </article>
                </TiltCard3D>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

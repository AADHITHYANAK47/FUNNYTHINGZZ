import { Calendar, ExternalLink, Eye, Heart, MessageCircle } from 'lucide-react';
import type { InstagramMedia } from '../types';

interface Props {
  media: InstagramMedia;
}

export function formatShortDate(iso: string | null): string {
  if (!iso) return 'Date unavailable';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function formatSyncTimestamp(iso: string | null): string {
  if (!iso) return 'Not yet synced with Instagram API';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Not yet synced with Instagram API';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

export function ReelMediaCard({ media }: Props) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-rose-400 hover:shadow-neon">
      <a
        href={media.permalink}
        target="_blank"
        rel="noreferrer"
        aria-label={`Watch ${media.title} on Instagram`}
        className="relative aspect-[9/16] w-full overflow-hidden bg-black"
      >
        {media.resolvedThumbnailUrl ? (
          <img
            src={media.resolvedThumbnailUrl}
            alt={media.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-rose-950/60 via-black to-purple-950/60 p-5 text-center">
            <span className="rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-200">
              {media.mediaProductType || media.mediaType}
            </span>
            <p className="mt-3 font-display text-lg font-bold text-white">{media.title}</p>
            <p className="mt-2 text-[11px] text-slate-400">
              Original cover URL not included in Windsor export
            </p>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <span className="absolute top-3 left-3 rounded-full border border-purple-400/40 bg-black/75 px-3 py-1 text-[11px] font-semibold text-purple-200 backdrop-blur-sm">
          {media.category}
        </span>
        {media.isFeatured && (
          <span className="absolute top-3 right-3 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
            Featured
          </span>
        )}
      </a>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="line-clamp-2 font-display text-base font-bold text-slate-900 sm:text-lg">
            {media.title}
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
              <Eye className="h-3.5 w-3.5" />
              {typeof media.currentViews === 'number'
                ? `${media.currentViews.toLocaleString('en-IN')} views`
                : 'Data unavailable'}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              {formatShortDate(media.publishedAt)}
            </span>
          </div>

          {(typeof media.likes === 'number' || typeof media.comments === 'number') && (
            <div className="mt-2 flex items-center gap-4 text-[11px] text-slate-500">
              {typeof media.likes === 'number' && (
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3 w-3 text-rose-600" />
                  {media.likes.toLocaleString('en-IN')}
                </span>
              )}
              {typeof media.comments === 'number' && (
                <span className="inline-flex items-center gap-1">
                  <MessageCircle className="h-3 w-3 text-sky-700" />
                  {media.comments.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          )}
        </div>

        <a
          href={media.permalink}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
        >
          Watch on Instagram
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}

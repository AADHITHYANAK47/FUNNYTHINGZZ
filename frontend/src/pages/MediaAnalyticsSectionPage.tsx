import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, Eye, Heart, MessageCircle, Search, Share2 } from 'lucide-react';
import { fetchAnalyticsMedia } from '../api/client';
import { AnalyticsSubNav } from '../components/AnalyticsSubNav';
import { STORY_COLLECTIONS } from '../data/fallbackData';
import type { InstagramMedia } from '../types';

interface Props {
  mediaType: 'REELS' | 'VIDEO' | 'POST';
  title: string;
  subtitle: string;
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Latest uploaded' },
  { value: 'oldest', label: 'Oldest uploaded' },
  { value: 'views_desc', label: 'Highest views' },
  { value: 'views_asc', label: 'Lowest views' },
  { value: 'likes_desc', label: 'Highest likes' },
  { value: 'shares_desc', label: 'Highest shares' },
  { value: 'comments_desc', label: 'Highest comments' },
];

function fmtOpt(val: number | null | undefined): string {
  return typeof val === 'number' ? val.toLocaleString('en-IN') : 'Not Available';
}

export function MediaAnalyticsSectionPage({ mediaType, title, subtitle }: Props) {
  const [items, setItems] = useState<InstagramMedia[]>([]);
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void fetchAnalyticsMedia({
      type: mediaType,
      sort,
      q: search || undefined,
      from: fromDate || undefined,
      to: toDate || undefined,
      category: category || undefined,
    })
      .then((res) => setItems(res))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [mediaType, sort, search, fromDate, toDate, category]);

  const anyViews = items.some((i) => typeof i.currentViews === 'number');
  const totalViews = items.reduce((s, i) => s + (i.currentViews ?? 0), 0);
  const anyLikes = items.some((i) => typeof i.likes === 'number');
  const totalLikes = items.reduce((s, i) => s + (i.likes ?? 0), 0);
  const anyShares = items.some((i) => typeof i.shares === 'number');
  const totalShares = items.reduce((s, i) => s + (i.shares ?? 0), 0);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <AnalyticsSubNav />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">
            Individual Media Analytics
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>

        <div className="glass-panel flex flex-wrap gap-5 rounded-2xl px-5 py-3 text-xs">
          <div>
            <div className="text-slate-500">Records</div>
            <div className="font-display text-lg font-bold text-slate-900">{items.length}</div>
          </div>
          <div>
            <div className="text-slate-500">Sum Views</div>
            <div className="font-display text-lg font-bold text-amber-700">
              {anyViews ? totalViews.toLocaleString('en-IN') : 'Not Available'}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Sum Likes</div>
            <div className="font-display text-lg font-bold text-rose-700">
              {anyLikes ? totalLikes.toLocaleString('en-IN') : 'Not Available'}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Sum Shares</div>
            <div className="font-display text-lg font-bold text-emerald-700">
              {anyShares ? totalShares.toLocaleString('en-IN') : 'Not Available'}
            </div>
          </div>
        </div>
      </div>

      {/* Search, Sort, Category & Date Filters */}
      <div className="glass-panel grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by caption, title, or YYYY-MM-DD..."
            aria-label="Search media by caption or date"
            className="w-full rounded-xl border border-rose-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder-slate-400"
          />
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort media"
          className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-slate-900"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              Sort: {o.label}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by story collection"
          className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-slate-900"
        >
          <option value="">All Collections</option>
          {STORY_COLLECTIONS.map((c) => (
            <option key={c.slug} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full rounded-xl border border-rose-200 bg-white px-2 py-2 text-[11px] text-slate-900"
          />
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full rounded-xl border border-rose-200 bg-white px-2 py-2 text-[11px] text-slate-900"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Loading media records...</div>
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-600">
          No {mediaType.toLowerCase()} records synced yet matching your filters. Connect Instagram
          in{' '}
          <Link to="/admin" className="font-semibold text-rose-700 underline">
            Admin
          </Link>{' '}
          to retrieve all available paginated media.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm"
            >
              <Link
                to={`/analytics/media/${item.id}`}
                className="relative aspect-[9/16] max-h-96 overflow-hidden bg-gradient-to-br from-rose-50 via-white to-pink-50"
              >
                {item.resolvedThumbnailUrl ? (
                  <img
                    src={item.resolvedThumbnailUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-5 text-center">
                    <span className="rounded-full border border-rose-300 bg-rose-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-800">
                      {item.mediaProductType || item.mediaType}
                    </span>
                    <p className="mt-3 font-display text-lg font-bold text-slate-900">{item.title}</p>
                    <p className="mt-2 text-[11px] text-slate-500">
                      Original cover URL not included in Windsor export
                    </p>
                  </div>
                )}
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800 shadow-sm">
                  {item.category}
                </span>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {item.publishedDateIst || 'Date unavailable'} &bull;{' '}
                      {item.publishedTimeIst || ''}
                    </span>
                  </div>
                  <Link
                    to={`/analytics/media/${item.id}`}
                    className="mt-1.5 block font-display text-lg font-bold text-slate-900 hover:text-rose-700"
                  >
                    {item.title}
                  </Link>
                  {item.caption && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.caption}</p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Eye className="h-3 w-3" /> Views
                      </span>
                      <div className="font-bold text-amber-700">{fmtOpt(item.currentViews)}</div>
                    </div>
                    <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                      <span className="text-slate-500">Reach</span>
                      <div className="font-bold text-slate-900">{fmtOpt(item.reach)}</div>
                    </div>
                    <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Heart className="h-3 w-3" /> Likes
                      </span>
                      <div className="font-bold text-rose-700">{fmtOpt(item.likes)}</div>
                    </div>
                    <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Share2 className="h-3 w-3" /> Shares
                      </span>
                      <div className="font-bold text-emerald-700">{fmtOpt(item.shares)}</div>
                    </div>
                    <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <MessageCircle className="h-3 w-3" /> Comments
                      </span>
                      <div className="font-bold text-sky-700">{fmtOpt(item.comments)}</div>
                    </div>
                    <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                      <span className="text-slate-500">Saves</span>
                      <div className="font-bold text-amber-700">{fmtOpt(item.saved)}</div>
                    </div>
                    <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                      <span className="text-slate-500">Avg Watch</span>
                      <div className="font-bold text-purple-700">
                        {typeof item.avgWatchTimeMs === 'number'
                          ? `${Math.round(item.avgWatchTimeMs / 1000)}s`
                          : 'Not Available'}
                      </div>
                    </div>
                    <div className="rounded-lg border border-rose-100 bg-rose-50/50 p-2">
                      <span className="text-slate-500">Skip Rate</span>
                      <div className="font-bold text-rose-700">
                        {typeof item.skipRate === 'number'
                          ? `${(item.skipRate * 100).toFixed(1)}%`
                          : 'Not Available'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-rose-100 pt-3">
                  <Link
                    to={`/analytics/media/${item.id}`}
                    className="rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-200"
                  >
                    Detailed Analytics →
                  </Link>
                  <a
                    href={item.permalink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-slate-900"
                  >
                    Instagram
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

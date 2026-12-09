import { useEffect, useState } from 'react';
import { Clock, Info } from 'lucide-react';
import { fetchPostingTimes } from '../api/client';
import { AnalyticsSubNav } from '../components/AnalyticsSubNav';
import type { PostingTimeAnalysis } from '../types';

function fmtDec(val: number | null | undefined): string {
  return typeof val === 'number' ? Math.round(val).toLocaleString('en-IN') : 'Not Available';
}

export function PostingTimesPage() {
  const [analysis, setAnalysis] = useState<PostingTimeAnalysis | null>(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    void fetchPostingTimes(fromDate || undefined, toDate || undefined)
      .then(setAnalysis)
      .catch(() => setAnalysis(null));
  }, [fromDate, toDate]);

  const maxAvg = Math.max(
    1,
    ...(analysis?.slots.map((s) => s.avgViews ?? 0) ?? [1]),
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <AnalyticsSubNav />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-sky-700">
            <Clock className="h-3.5 w-3.5" />
            Indian Standard Time (IST)
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Best Posting Time Analysis
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-slate-900"
          />
          <span className="text-slate-500">to</span>
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-slate-900"
          />
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-xs text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
        <p>
          {analysis?.disclaimer ||
            'Calculated from historical publishing timestamps converted to IST (Asia/Kolkata). Does not represent exact follower active hours unless Instagram provides audience active-time data.'}
        </p>
      </div>

      {/* Bar Comparison Chart */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Average Views by IST Time Slot ({analysis?.analyzedMediaCount ?? 0} posts analyzed)
        </h2>
        <div className="space-y-3">
          {(analysis?.slots ?? []).map((slot) => {
            const pct = slot.avgViews ? Math.max(4, Math.round((slot.avgViews / maxAvg) * 100)) : 0;
            return (
              <div key={slot.slotLabel} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">
                    {slot.slotLabel}{' '}
                    {slot.bestSlot && (
                      <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-black">
                        Best Historical Slot
                      </span>
                    )}
                  </span>
                  <span className="text-slate-600">
                    {slot.postCount} posts &bull; Avg {fmtDec(slot.avgViews)} views
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-rose-100">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full ${
                      slot.bestSlot
                        ? 'bg-gradient-to-r from-amber-500 to-rose-600'
                        : 'bg-gradient-to-r from-rose-600 to-sky-500'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Slot Metrics Table */}
      <div className="glass-panel overflow-x-auto rounded-2xl p-6">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-rose-200 text-slate-500">
              <th className="py-2 pr-4">IST Time Slot</th>
              <th className="py-2 pr-4">Posts</th>
              <th className="py-2 pr-4">Avg Views</th>
              <th className="py-2 pr-4">Median Views</th>
              <th className="py-2 pr-4">Avg Likes</th>
              <th className="py-2 pr-4">Avg Shares</th>
              <th className="py-2 pr-4">Avg Comments</th>
              <th className="py-2">Avg Interactions</th>
            </tr>
          </thead>
          <tbody>
            {(analysis?.slots ?? []).map((slot) => (
              <tr key={slot.slotLabel} className="border-b border-rose-100 text-slate-700">
                <td className="py-2.5 pr-4 font-semibold text-slate-900">{slot.slotLabel}</td>
                <td className="py-2.5 pr-4">{slot.postCount}</td>
                <td className="py-2.5 pr-4 font-semibold text-amber-700">{fmtDec(slot.avgViews)}</td>
                <td className="py-2.5 pr-4">{fmtDec(slot.medianViews)}</td>
                <td className="py-2.5 pr-4 text-rose-700">{fmtDec(slot.avgLikes)}</td>
                <td className="py-2.5 pr-4 text-emerald-700">{fmtDec(slot.avgShares)}</td>
                <td className="py-2.5 pr-4 text-sky-700">{fmtDec(slot.avgComments)}</td>
                <td className="py-2.5">{fmtDec(slot.avgInteractions)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

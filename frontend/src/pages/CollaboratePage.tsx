import { useState, type FormEvent } from 'react';
import { CheckCircle2, Instagram, Send } from 'lucide-react';
import { submitEnquiry } from '../api/client';
import { BRAND_INFO } from '../data/fallbackData';
import type { EnquiryPayload } from '../types';

const COLLAB_TYPES = [
  'Dedicated AI Story Reel',
  'Series Universe Integration',
  'Product Launch Teaser',
  'Multi-Part Sponsored Series',
  'Other Brand Partnership',
];

const INITIAL_FORM: EnquiryPayload = {
  brandName: '',
  contactName: '',
  businessEmail: '',
  websiteOrInstagram: '',
  collaborationType: COLLAB_TYPES[0],
  budget: '',
  message: '',
  companyWebsiteTrap: '',
};

export function CollaboratePage() {
  const [form, setForm] = useState<EnquiryPayload>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await submitEnquiry(form);
      setSuccessMsg(res.confirmation);
      setForm(INITIAL_FORM);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not reach the server. Please try again or reach out via Instagram DM.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-300">
            Paid Brand Collaborations
          </p>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Let&apos;s Build Your Next Tamil AI Campaign
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Share your campaign goals, timeline, and concept below. Enquiries go directly to the
            creator dashboard for review.
          </p>

          <div className="glass-panel space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-base font-bold text-white">Direct Instagram DM</h2>
            <p className="text-xs leading-relaxed text-slate-300">
              Prefer messaging directly on Instagram? Reach {BRAND_INFO.handle} anytime for quick
              campaign intros.
            </p>
            <a
              href={BRAND_INFO.instagramDmUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-4 py-2.5 text-sm font-semibold text-fuchsia-200 hover:bg-fuchsia-500/25"
            >
              <Instagram className="h-4 w-4" />
              Message on Instagram
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="glass-panel space-y-5 rounded-3xl p-6 sm:p-8 lg:col-span-3"
        >
          {/* Honeypot anti-spam field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="companyWebsiteTrap">Leave this blank</label>
            <input
              id="companyWebsiteTrap"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.companyWebsiteTrap}
              onChange={(e) => setForm({ ...form, companyWebsiteTrap: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="brandName" className="block text-xs font-semibold text-slate-200">
                Brand / Company Name *
              </label>
              <input
                id="brandName"
                required
                maxLength={160}
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
                placeholder="Acme Foods"
              />
            </div>

            <div>
              <label htmlFor="contactName" className="block text-xs font-semibold text-slate-200">
                Your Name *
              </label>
              <input
                id="contactName"
                required
                maxLength={160}
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
                placeholder="Priya Kumar"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="businessEmail" className="block text-xs font-semibold text-slate-200">
                Business Email *
              </label>
              <input
                id="businessEmail"
                type="email"
                required
                maxLength={200}
                value={form.businessEmail}
                onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
                placeholder="marketing@brand.com"
              />
            </div>

            <div>
              <label
                htmlFor="websiteOrInstagram"
                className="block text-xs font-semibold text-slate-200"
              >
                Website or Instagram Handle
              </label>
              <input
                id="websiteOrInstagram"
                maxLength={255}
                value={form.websiteOrInstagram}
                onChange={(e) => setForm({ ...form, websiteOrInstagram: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
                placeholder="https://... or @brand"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="collaborationType"
                className="block text-xs font-semibold text-slate-200"
              >
                Campaign Format *
              </label>
              <select
                id="collaborationType"
                value={form.collaborationType}
                onChange={(e) => setForm({ ...form, collaborationType: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-obsidian-elevated px-3.5 py-2.5 text-sm text-white"
              >
                {COLLAB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="budget" className="block text-xs font-semibold text-slate-200">
                Estimated Budget (Optional)
              </label>
              <input
                id="budget"
                maxLength={100}
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
                placeholder="e.g. INR 25,000 - 50,000"
              />
            </div>
          </div>

          <div>
            <label htmlFor="message" className="block text-xs font-semibold text-slate-200">
              Campaign Brief & Timeline *
            </label>
            <textarea
              id="message"
              required
              minLength={10}
              maxLength={3000}
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
              placeholder="Tell us about your product, target launch date, and key message..."
            />
          </div>

          {successMsg && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3.5 text-sm text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/40 bg-rose-500/15 p-3.5 text-sm text-rose-200"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-neon transition hover:brightness-110 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Sending Enquiry...' : 'Submit Collaboration Enquiry'}
          </button>
        </form>
      </div>
    </div>
  );
}

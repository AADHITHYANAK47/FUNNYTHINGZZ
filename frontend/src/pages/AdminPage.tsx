import { useEffect, useState, type FormEvent } from 'react';
import { LogOut, Plus, Trash2 } from 'lucide-react';
import {
  adminCreateProject,
  adminCreateReel,
  adminDeleteProject,
  adminDeleteReel,
  adminListEnquiries,
  adminListProjects,
  adminListReels,
  adminLogin,
  adminRecordStats,
  adminUpdateEnquiryStatus,
  fetchLatestStats,
  getSavedSession,
  saveSession,
} from '../api/client';
import type {
  AuthSession,
  ChannelStats,
  CollaborationEnquiry,
  Project,
  Reel,
} from '../types';

type Tab = 'enquiries' | 'projects' | 'reels' | 'stats';

export function AdminPage() {
  const [session, setSession] = useState<AuthSession | null>(() => getSavedSession());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('enquiries');
  const [notice, setNotice] = useState<string | null>(null);

  const [enquiries, setEnquiries] = useState<CollaborationEnquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [reels, setReels] = useState<Reel[]>([]);
  const [statsForm, setStatsForm] = useState({
    followers: 8761,
    views7d: 1100000,
    periodStart: '2026-12-01',
    periodEnd: '2026-12-07',
  });

  const [newProject, setNewProject] = useState({
    slug: '',
    title: '',
    description: '',
    category: 'AI Story',
    thumbnailUrl: '/assets/covers/mystery-bike-16x9.png',
    instagramUrl: '',
    published: true,
    featured: false,
  });

  const [newReel, setNewReel] = useState({
    title: '',
    description: '',
    category: 'AI Story',
    thumbnailUrl: '/assets/covers/mystery-bike-4x5.png',
    instagramUrl: '',
    views: '',
    featured: false,
  });

  useEffect(() => {
    if (!session) return;
    void loadDashboard(session.token);
  }, [session]);

  async function loadDashboard(token: string) {
    try {
      const [enq, proj, rl, latest] = await Promise.all([
        adminListEnquiries(token),
        adminListProjects(token),
        adminListReels(token),
        fetchLatestStats(),
      ]);
      setEnquiries(enq);
      setProjects(proj);
      setReels(rl);
      const st: ChannelStats = latest.data;
      setStatsForm({
        followers: st.followers,
        views7d: st.views7d,
        periodStart: st.periodStart,
        periodEnd: st.periodEnd,
      });
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to load admin data');
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    try {
      const auth = await adminLogin(email, password);
      setSession(auth);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    }
  }

  function handleLogout() {
    saveSession(null);
    setSession(null);
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <form onSubmit={handleLogin} className="glass-panel space-y-5 rounded-3xl p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              Creator Console
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">Admin Sign In</h1>
          </div>

          <div>
            <label htmlFor="adminEmail" className="block text-xs font-semibold text-slate-200">
              Email
            </label>
            <input
              id="adminEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="adminPassword" className="block text-xs font-semibold text-slate-200">
              Password
            </label>
            <input
              id="adminPassword"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          {authError && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 p-3 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-2.5 text-sm font-bold text-white"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-xs text-slate-400">Signed in as {session.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-purple-400/40 bg-purple-950/60 p-3 text-sm text-purple-100">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(['enquiries', 'projects', 'reels', 'stats'] as Tab[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider ${
              tab === item
                ? 'bg-violet-600 text-white'
                : 'border border-purple-500/25 bg-obsidian-elevated text-slate-300'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === 'enquiries' && (
        <div className="space-y-4">
          {enquiries.length === 0 && (
            <p className="text-sm text-slate-400">No collaboration enquiries yet.</p>
          )}
          {enquiries.map((enq) => (
            <div key={enq.id} className="glass-panel space-y-2 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display text-lg font-bold text-white">
                  {enq.brandName} &bull; {enq.collaborationType}
                </div>
                <select
                  aria-label={`Status for ${enq.brandName}`}
                  value={enq.status}
                  onChange={async (e) => {
                    const nextStatus = e.target.value as CollaborationEnquiry['status'];
                    const updated = await adminUpdateEnquiryStatus(session.token, enq.id, nextStatus);
                    setEnquiries((prev) => prev.map((x) => (x.id === enq.id ? updated : x)));
                  }}
                  className="rounded-lg border border-purple-500/30 bg-black/60 px-3 py-1 text-xs font-semibold text-white"
                >
                  {['NEW', 'REVIEWED', 'REPLIED', 'ARCHIVED'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-slate-300">
                {enq.contactName} ({enq.businessEmail})
                {enq.budget ? ` • Budget: ${enq.budget}` : ''}
              </p>
              <p className="text-sm text-slate-200">{enq.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'projects' && (
        <div className="grid gap-8 lg:grid-cols-3">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const created = await adminCreateProject(session.token, {
                ...newProject,
                instagramUrl: newProject.instagramUrl || null,
              });
              setProjects((prev) => [...prev, created]);
              setNewProject({
                slug: '',
                title: '',
                description: '',
                category: 'AI Story',
                thumbnailUrl: '/assets/covers/mystery-bike-16x9.png',
                instagramUrl: '',
                published: true,
                featured: false,
              });
              setNotice('Series project created.');
            }}
            className="glass-panel space-y-3 rounded-2xl p-5"
          >
            <h2 className="font-display text-lg font-bold text-white">Add Series</h2>
            <input
              required
              placeholder="slug (e.g. neon-chronicles)"
              value={newProject.slug}
              onChange={(e) => setNewProject({ ...newProject, slug: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              required
              placeholder="Title"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              required
              placeholder="Category"
              value={newProject.category}
              onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              required
              placeholder="Thumbnail URL"
              value={newProject.thumbnailUrl}
              onChange={(e) => setNewProject({ ...newProject, thumbnailUrl: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              placeholder="Official Instagram URL (optional)"
              value={newProject.instagramUrl}
              onChange={(e) => setNewProject({ ...newProject, instagramUrl: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Description"
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-violet-600 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Save Series
            </button>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {projects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-purple-500/20 bg-obsidian-elevated p-4"
              >
                <div>
                  <div className="font-display font-bold text-white">{p.title}</div>
                  <div className="text-xs text-slate-400">
                    /{p.slug} &bull; {p.category}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminDeleteProject(session.token, p.id);
                    setProjects((prev) => prev.filter((x) => x.id !== p.id));
                  }}
                  aria-label={`Delete ${p.title}`}
                  className="rounded-lg border border-rose-500/30 p-2 text-rose-300 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reels' && (
        <div className="grid gap-8 lg:grid-cols-3">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const created = await adminCreateReel(session.token, {
                title: newReel.title,
                description: newReel.description,
                category: newReel.category,
                thumbnailUrl: newReel.thumbnailUrl,
                instagramUrl: newReel.instagramUrl || null,
                views: newReel.views ? Number(newReel.views) : null,
                publishedAt: null,
                featured: newReel.featured,
              });
              setReels((prev) => [...prev, created]);
              setNewReel({
                title: '',
                description: '',
                category: 'AI Story',
                thumbnailUrl: '/assets/covers/mystery-bike-4x5.png',
                instagramUrl: '',
                views: '',
                featured: false,
              });
              setNotice('Reel item added.');
            }}
            className="glass-panel space-y-3 rounded-2xl p-5"
          >
            <h2 className="font-display text-lg font-bold text-white">Add Reel Card</h2>
            <input
              required
              placeholder="Reel Title"
              value={newReel.title}
              onChange={(e) => setNewReel({ ...newReel, title: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              required
              placeholder="Category"
              value={newReel.category}
              onChange={(e) => setNewReel({ ...newReel, category: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              required
              placeholder="Thumbnail URL"
              value={newReel.thumbnailUrl}
              onChange={(e) => setNewReel({ ...newReel, thumbnailUrl: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              placeholder="Instagram Reel URL (optional)"
              value={newReel.instagramUrl}
              onChange={(e) => setNewReel({ ...newReel, instagramUrl: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              type="number"
              min={0}
              placeholder="Verified Views (optional)"
              value={newReel.views}
              onChange={(e) => setNewReel({ ...newReel, views: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Short description"
              value={newReel.description}
              onChange={(e) => setNewReel({ ...newReel, description: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-fuchsia-600 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Save Reel
            </button>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {reels.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-purple-500/20 bg-obsidian-elevated p-4"
              >
                <div>
                  <div className="font-display font-bold text-white">{r.title}</div>
                  <div className="text-xs text-slate-400">{r.category}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminDeleteReel(session.token, r.id);
                    setReels((prev) => prev.filter((x) => x.id !== r.id));
                  }}
                  aria-label={`Delete ${r.title}`}
                  className="rounded-lg border border-rose-500/30 p-2 text-rose-300 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'stats' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminRecordStats(session.token, statsForm);
            setNotice('Historical channel stats updated.');
          }}
          className="glass-panel max-w-xl space-y-4 rounded-2xl p-6"
        >
          <h2 className="font-display text-lg font-bold text-white">
            Update Historical Channel Stats
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300">Followers</label>
              <input
                type="number"
                min={0}
                required
                value={statsForm.followers}
                onChange={(e) => setStatsForm({ ...statsForm, followers: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">7-Day Views</label>
              <input
                type="number"
                min={0}
                required
                value={statsForm.views7d}
                onChange={(e) => setStatsForm({ ...statsForm, views7d: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">Period Start</label>
              <input
                type="date"
                required
                value={statsForm.periodStart}
                onChange={(e) => setStatsForm({ ...statsForm, periodStart: e.target.value })}
                className="mt-1 w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">Period End</label>
              <input
                type="date"
                required
                value={statsForm.periodEnd}
                onChange={(e) => setStatsForm({ ...statsForm, periodEnd: e.target.value })}
                className="mt-1 w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-black hover:bg-amber-300"
          >
            Save Dated Stats Snapshot
          </button>
        </form>
      )}
    </div>
  );
}

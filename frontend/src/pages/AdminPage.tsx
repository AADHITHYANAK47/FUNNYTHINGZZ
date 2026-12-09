import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, LogOut, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import {
  adminCreateProject,
  adminConnectInstagram,
  adminDeleteMedia,
  adminDeleteProject,
  adminDiscoverInstagramPages,
  adminGetSyncStatus,
  adminImportMedia,
  adminListEnquiries,
  adminListMedia,
  adminListProjects,
  adminLogin,
  adminRecordStats,
  adminTriggerSyncNow,
  adminUpdateEnquiryStatus,
  adminUpdateMedia,
  fetchLatestStats,
  getSavedSession,
  saveSession,
} from '../api/client';
import { formatSyncTimestamp } from '../components/ReelMediaCard';
import { STORY_COLLECTIONS } from '../data/fallbackData';
import type {
  AuthSession,
  ChannelStats,
  CollaborationEnquiry,
  DiscoveredInstagramPage,
  InstagramMedia,
  Project,
  SyncStatus,
} from '../types';

type Tab = 'sync' | 'media' | 'enquiries' | 'projects' | 'stats';

export function AdminPage() {
  const [session, setSession] = useState<AuthSession | null>(() => getSavedSession());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('sync');
  const [notice, setNotice] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [connectForm, setConnectForm] = useState({
    accessToken: '',
    metaAppId: '',
    metaAppSecret: '',
    selectedIgUserId: '',
    selectedPageId: '',
    selectedPageName: '',
  });
  const [discoveredPages, setDiscoveredPages] = useState<DiscoveredInstagramPage[]>([]);
  const [discovering, setDiscovering] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [mediaList, setMediaList] = useState<InstagramMedia[]>([]);
  const [enquiries, setEnquiries] = useState<CollaborationEnquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [statsForm, setStatsForm] = useState({
    followers: 8761,
    views7d: 1100000,
    periodStart: '2026-12-01',
    periodEnd: '2026-12-07',
  });

  const [importForm, setImportForm] = useState({
    permalink: '',
    originalThumbnailUrl: '',
    title: '',
    caption: '',
    mediaType: 'REELS',
    category: STORY_COLLECTIONS[0].name,
    currentViews: '',
    likes: '',
    comments: '',
    isFeatured: false,
    isPublished: true,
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

  useEffect(() => {
    if (!session) return;
    void loadDashboard(session.token);
  }, [session]);

  async function loadDashboard(token: string) {
    try {
      const [sync, media, enq, proj, latest] = await Promise.all([
        adminGetSyncStatus(token),
        adminListMedia(token),
        adminListEnquiries(token),
        adminListProjects(token),
        fetchLatestStats(),
      ]);
      setSyncStatus(sync);
      setMediaList(media);
      setEnquiries(enq);
      setProjects(proj);
      const st: ChannelStats = latest.data;
      if (st.periodStart && st.periodEnd) {
        setStatsForm({
          followers: st.followers ?? 0,
          views7d: st.views7d ?? 0,
          periodStart: st.periodStart,
          periodEnd: st.periodEnd,
        });
      }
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

  async function handleSyncNow() {
    if (!session) return;
    setSyncing(true);
    setNotice(null);
    try {
      const updated = await adminTriggerSyncNow(session.token);
      setSyncStatus(updated);
      const media = await adminListMedia(session.token);
      setMediaList(media);
      setNotice(`Sync completed with status: ${updated.lastSyncStatus}`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <form onSubmit={handleLogin} className="glass-panel space-y-5 rounded-3xl p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-rose-700">
              Creator Console
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">Admin Sign In</h1>
          </div>

          <div>
            <label htmlFor="adminEmail" className="block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              id="adminEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="adminPassword" className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              id="adminPassword"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          {authError && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800">
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 py-2.5 text-sm font-bold text-white shadow-neon"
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
          <h1 className="font-display text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-xs text-slate-500">Signed in as {session.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncNow}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-4 py-2 text-xs font-bold text-white shadow-neon hover:brightness-110 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Collecting...' : 'Collect Instagram Data'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="admin-terminal-surface space-y-6 rounded-3xl bg-[#130916] p-5 text-slate-100 shadow-2xl sm:p-8">

      {notice && (
        <div className="rounded-xl border border-purple-400/40 bg-purple-950/60 p-3 text-sm text-purple-100">
          {notice}
        </div>
      )}

      {syncStatus?.tokenExpiryWarning && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-400/50 bg-amber-500/15 p-4 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <strong>Token Expiry Alert:</strong> Your Meta Instagram Graph API token is expired or
            nearing expiry. Refresh or replace <code>INSTAGRAM_ACCESS_TOKEN</code> in server
            environment variables.
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(['sync', 'media', 'enquiries', 'projects', 'stats'] as Tab[]).map((item) => (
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
            {item === 'sync' ? 'One-Time Collection' : item === 'media' ? 'Reels & Covers' : item}
          </button>
        ))}
      </div>

      {tab === 'sync' && syncStatus && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-slate-400">API Credentials</div>
              <div className="mt-1 font-display text-lg font-bold text-white">
                {syncStatus.apiConfigured ? 'Configured' : 'Not Configured'}
              </div>
              {syncStatus.connectedUsername && (
                <div className="mt-1 text-xs text-fuchsia-300">
                  @{syncStatus.connectedUsername}
                  {syncStatus.connectedPageName ? ` (${syncStatus.connectedPageName})` : ''}
                </div>
              )}
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-slate-400">Authorization Status</div>
              <div className="mt-1 inline-flex items-center gap-1.5 font-display text-lg font-bold text-white">
                {syncStatus.apiAuthorized ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Authorized
                  </>
                ) : (
                  'Awaiting First Successful Sync'
                )}
              </div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-slate-400">Last Successful Sync</div>
              <div className="mt-1 text-sm font-semibold text-white">
                {formatSyncTimestamp(syncStatus.lastSuccessfulSyncAt)}
              </div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-slate-400">Supabase Cover Cache</div>
              <div className="mt-1 text-sm font-semibold text-white">
                {syncStatus.supabaseStorageConfigured ? 'Enabled' : 'Not Configured'}
              </div>
            </div>
          </div>

          {/* Connect Instagram Page & Insights Form */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setConnecting(true);
              setNotice(null);
              try {
                const chosen = discoveredPages.find(
                  (p) => p.igUserId === connectForm.selectedIgUserId,
                );
                const updated = await adminConnectInstagram(session.token, {
                  accessToken: connectForm.accessToken,
                  igUserId: chosen?.igUserId || connectForm.selectedIgUserId || undefined,
                  pageId: chosen?.pageId || connectForm.selectedPageId || undefined,
                  pageName: chosen?.pageName || connectForm.selectedPageName || undefined,
                  metaAppId: connectForm.metaAppId || undefined,
                  metaAppSecret: connectForm.metaAppSecret || undefined,
                });
                setSyncStatus(updated);
                const media = await adminListMedia(session.token);
                setMediaList(media);
                setConnectForm((prev) => ({ ...prev, accessToken: '', metaAppSecret: '' }));
                setNotice(`Instagram connected & sync status: ${updated.lastSyncStatus}`);
              } catch (err) {
                setNotice(err instanceof Error ? err.message : 'Instagram connection failed');
              } finally {
                setConnecting(false);
              }
            }}
            className="glass-panel space-y-4 rounded-2xl p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Connect Instagram Page &amp; Sync Insights
                </h2>
                <p className="text-xs text-slate-400">
                  Paste your Meta Graph API User Access Token (with{' '}
                  <code>instagram_basic</code>, <code>instagram_manage_insights</code>,{' '}
                  <code>pages_show_list</code>, <code>pages_read_engagement</code>). Tokens are
                  stored server-side only and never sent back to the browser.
                </p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-300">
                  Meta Graph API Access Token *
                </label>
                <input
                  type="password"
                  required
                  value={connectForm.accessToken}
                  onChange={(e) =>
                    setConnectForm({ ...connectForm, accessToken: e.target.value })
                  }
                  placeholder="EAAG..."
                  className="mt-1 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Meta App ID (optional, for 60-day refresh)
                </label>
                <input
                  value={connectForm.metaAppId}
                  onChange={(e) => setConnectForm({ ...connectForm, metaAppId: e.target.value })}
                  placeholder="App ID"
                  className="mt-1 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Meta App Secret (optional, for 60-day refresh)
                </label>
                <input
                  type="password"
                  value={connectForm.metaAppSecret}
                  onChange={(e) =>
                    setConnectForm({ ...connectForm, metaAppSecret: e.target.value })
                  }
                  placeholder="App Secret"
                  className="mt-1 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Instagram Business Account ID (auto-detected if blank)
                </label>
                <input
                  value={connectForm.selectedIgUserId}
                  onChange={(e) =>
                    setConnectForm({ ...connectForm, selectedIgUserId: e.target.value })
                  }
                  placeholder="Auto-discover from Facebook Page"
                  className="mt-1 w-full rounded-xl border border-purple-500/30 bg-black/50 px-3.5 py-2 text-xs text-white"
                />
              </div>
            </div>

            {discoveredPages.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Discovered Linked Facebook Pages &amp; Instagram Accounts
                </label>
                <select
                  value={connectForm.selectedIgUserId}
                  onChange={(e) =>
                    setConnectForm({ ...connectForm, selectedIgUserId: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-purple-500/30 bg-obsidian-elevated px-3.5 py-2 text-xs text-white"
                >
                  {discoveredPages.map((p) => (
                    <option key={p.igUserId} value={p.igUserId}>
                      @{p.igUsername || p.igUserId} — Facebook Page: {p.pageName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={discovering || !connectForm.accessToken.trim()}
                onClick={async () => {
                  setDiscovering(true);
                  setNotice(null);
                  try {
                    const pages = await adminDiscoverInstagramPages(
                      session.token,
                      connectForm.accessToken,
                    );
                    setDiscoveredPages(pages);
                    if (pages.length > 0) {
                      const preferred =
                        pages.find((p) => p.igUsername?.toLowerCase() === 'funny_thingzzz_07') ||
                        pages[0];
                      setConnectForm((prev) => ({
                        ...prev,
                        selectedIgUserId: preferred.igUserId,
                        selectedPageId: preferred.pageId,
                        selectedPageName: preferred.pageName,
                      }));
                      setNotice(
                        `Found ${pages.length} linked Instagram Page(s): @${preferred.igUsername || preferred.igUserId}`,
                      );
                    } else {
                      setNotice(
                        'No linked Instagram Business/Creator accounts found on this token.',
                      );
                    }
                  } catch (err) {
                    setNotice(err instanceof Error ? err.message : 'Discovery failed');
                  } finally {
                    setDiscovering(false);
                  }
                }}
                className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50"
              >
                {discovering ? 'Checking Pages...' : '1. Discover Connected Pages'}
              </button>

              <button
                type="submit"
                disabled={connecting || !connectForm.accessToken.trim()}
                className="rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 px-5 py-2 text-xs font-bold text-white shadow-neon hover:brightness-110 disabled:opacity-50"
              >
                {connecting ? 'Connecting & Collecting...' : '2. Connect & Collect Instagram Data'}
              </button>
            </div>
          </form>

          {syncStatus.lastErrorMessage && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
              <strong>Latest Sync Error:</strong> {syncStatus.lastErrorMessage}
            </div>
          )}

          <div className="glass-panel space-y-3 rounded-2xl p-5">
            <h2 className="font-display text-lg font-bold text-white">Recent Sync Logs</h2>
            {syncStatus.recentLogs.length === 0 ? (
              <p className="text-xs text-slate-400">No sync runs recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {syncStatus.recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 p-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-white">{log.syncType}</span> &bull;{' '}
                      <span
                        className={
                          log.status === 'SUCCESS'
                            ? 'text-emerald-300'
                            : log.status === 'FAILED'
                              ? 'text-rose-300'
                              : 'text-amber-300'
                        }
                      >
                        {log.status}
                      </span>{' '}
                      &bull; {log.itemsSynced} items
                      {log.errorMessage && (
                        <div className="mt-1 text-rose-300">{log.errorMessage}</div>
                      )}
                    </div>
                    <div className="text-slate-400">{formatSyncTimestamp(log.startedAt)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'media' && (
        <div className="grid gap-8 lg:grid-cols-3">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const imported = await adminImportMedia(session.token, {
                  permalink: importForm.permalink,
                  originalThumbnailUrl: importForm.originalThumbnailUrl,
                  title: importForm.title,
                  caption: importForm.caption || undefined,
                  mediaType: importForm.mediaType,
                  category: importForm.category,
                  currentViews: importForm.currentViews ? Number(importForm.currentViews) : null,
                  likes: importForm.likes ? Number(importForm.likes) : null,
                  comments: importForm.comments ? Number(importForm.comments) : null,
                  isFeatured: importForm.isFeatured,
                  isPublished: importForm.isPublished,
                });
                setMediaList((prev) => [
                  imported,
                  ...prev.filter((m) => m.id !== imported.id),
                ]);
                setImportForm({
                  permalink: '',
                  originalThumbnailUrl: '',
                  title: '',
                  caption: '',
                  mediaType: 'REELS',
                  category: STORY_COLLECTIONS[0].name,
                  currentViews: '',
                  likes: '',
                  comments: '',
                  isFeatured: false,
                  isPublished: true,
                });
                setNotice('Instagram Reel imported/updated successfully.');
              } catch (err) {
                setNotice(err instanceof Error ? err.message : 'Manual import failed');
              }
            }}
            className="glass-panel space-y-3 rounded-2xl p-5"
          >
            <h2 className="font-display text-lg font-bold text-white">
              Manual Reel Import (Fallback)
            </h2>
            <p className="text-[11px] text-slate-400">
              Use this fallback to import official Reel URLs and covers before Meta API permissions
              are approved.
            </p>
            <input
              required
              placeholder="Instagram Reel Permalink (https://www.instagram.com/reel/...)"
              value={importForm.permalink}
              onChange={(e) => setImportForm({ ...importForm, permalink: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              required
              placeholder="Original Cover / Thumbnail URL"
              value={importForm.originalThumbnailUrl}
              onChange={(e) =>
                setImportForm({ ...importForm, originalThumbnailUrl: e.target.value })
              }
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <input
              required
              placeholder="Story Title"
              value={importForm.title}
              onChange={(e) => setImportForm({ ...importForm, title: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <select
              value={importForm.category}
              onChange={(e) => setImportForm({ ...importForm, category: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-obsidian-elevated px-3 py-2 text-xs text-white"
            >
              {STORY_COLLECTIONS.map((col) => (
                <option key={col.slug} value={col.name}>
                  {col.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={0}
                placeholder="Views"
                value={importForm.currentViews}
                onChange={(e) => setImportForm({ ...importForm, currentViews: e.target.value })}
                className="rounded-lg border border-purple-500/30 bg-black/50 px-2.5 py-2 text-xs text-white"
              />
              <input
                type="number"
                min={0}
                placeholder="Likes"
                value={importForm.likes}
                onChange={(e) => setImportForm({ ...importForm, likes: e.target.value })}
                className="rounded-lg border border-purple-500/30 bg-black/50 px-2.5 py-2 text-xs text-white"
              />
              <input
                type="number"
                min={0}
                placeholder="Comments"
                value={importForm.comments}
                onChange={(e) => setImportForm({ ...importForm, comments: e.target.value })}
                className="rounded-lg border border-purple-500/30 bg-black/50 px-2.5 py-2 text-xs text-white"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Caption (optional)"
              value={importForm.caption}
              onChange={(e) => setImportForm({ ...importForm, caption: e.target.value })}
              className="w-full rounded-lg border border-purple-500/30 bg-black/50 px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-fuchsia-600 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Import Reel
            </button>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {mediaList.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-xs text-slate-400">
                No synced or imported Instagram media yet.
              </div>
            ) : (
              mediaList.map((item) => (
                <EditableMediaRow
                  key={item.id}
                  item={item}
                  onSave={async (updatedPayload) => {
                    const saved = await adminUpdateMedia(session.token, item.id, updatedPayload);
                    setMediaList((prev) => prev.map((x) => (x.id === item.id ? saved : x)));
                    setNotice(`Updated "${saved.title}".`);
                  }}
                  onDelete={async () => {
                    await adminDeleteMedia(session.token, item.id);
                    setMediaList((prev) => prev.filter((x) => x.id !== item.id));
                  }}
                />
              ))
            )}
          </div>
        </div>
      )}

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

      {tab === 'stats' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminRecordStats(session.token, statsForm);
            setNotice('Manual historical channel stats updated.');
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
    </div>
  );
}

interface EditableMediaRowProps {
  item: InstagramMedia;
  onSave: (payload: {
    title: string;
    category: string;
    caption?: string;
    currentViews?: number | null;
    likes?: number | null;
    comments?: number | null;
    shares?: number | null;
    isFeatured: boolean;
    isPublished: boolean;
  }) => Promise<void>;
  onDelete: () => Promise<void>;
}

function EditableMediaRow({ item, onSave, onDelete }: EditableMediaRowProps) {
  const [title, setTitle] = useState(item.title);
  const [category, setCategory] = useState(item.category);
  const [isFeatured, setIsFeatured] = useState(item.isFeatured);
  const [isPublished, setIsPublished] = useState(item.isPublished);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-purple-500/20 bg-obsidian-elevated p-4 sm:flex-row sm:items-center">
      {item.resolvedThumbnailUrl ? (
        <img
          src={item.resolvedThumbnailUrl}
          alt={item.title}
          className="h-24 w-16 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-black/50 text-[10px] text-slate-400">
          No Img
        </div>
      )}
      <div className="grid flex-1 gap-2 sm:grid-cols-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Edit title"
          className="rounded-lg border border-purple-500/30 bg-black/50 px-2.5 py-1.5 text-xs text-white"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Edit category"
          className="rounded-lg border border-purple-500/30 bg-black/60 px-2.5 py-1.5 text-xs text-white"
        >
          {STORY_COLLECTIONS.map((col) => (
            <option key={col.slug} value={col.name}>
              {col.name}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 sm:col-span-2">
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Featured
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Published (uncheck to hide unrelated/sponsored posts)
          </label>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() =>
            onSave({
              title,
              category,
              caption: item.caption ?? undefined,
              currentViews: item.currentViews,
              likes: item.likes,
              comments: item.comments,
              shares: item.shares,
              isFeatured,
              isPublished,
            })
          }
          className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
        >
          <Save className="h-3.5 w-3.5" />
          Save
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${item.title}`}
          className="rounded-lg border border-rose-500/30 p-2 text-rose-300 hover:bg-rose-500/15"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

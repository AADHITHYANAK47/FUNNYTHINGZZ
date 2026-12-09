import {
  FALLBACK_ANALYTICS,
  FALLBACK_PROJECTS,
  FALLBACK_STATS,
  STORY_COLLECTIONS,
} from '../data/fallbackData';
import type {
  AnalyticsSummary,
  AuthSession,
  ChannelStats,
  CollaborationEnquiry,
  CompleteAccountOverview,
  ConnectInstagramPayload,
  DiscoveredInstagramPage,
  EnquiryPayload,
  InstagramMedia,
  LeaderboardsResponse,
  ManualMediaImportPayload,
  MediaDetailResponse,
  MediaUpdatePayload,
  PostingTimeAnalysis,
  Project,
  StoryCollectionInfo,
  StoryInsightItem,
  SyncStatus,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'ft07_admin_session';

export function getSavedSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    return;
  }
  localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(session));
}

async function requestJson<T>(path: string, init?: RequestInit, token?: string): Promise<T> {
  const headers = new Headers(init?.headers || {});
  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { error?: string; fields?: Record<string, string> };
      if (body.fields) {
        const firstField = Object.entries(body.fields)[0];
        if (firstField) {
          message = `${firstField[0]}: ${firstField[1]}`;
        }
      } else if (body.error) {
        message = body.error;
      }
    } catch {
      // ignore parse failure
    }
    throw new Error(message);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export async function fetchProjects(): Promise<{ data: Project[]; fromFallback: boolean }> {
  try {
    const data = await requestJson<Project[]>('/api/projects');
    return { data, fromFallback: false };
  } catch {
    return { data: FALLBACK_PROJECTS, fromFallback: true };
  }
}

export async function fetchInstagramMedia(
  category?: string,
  featured?: boolean,
): Promise<{ data: InstagramMedia[]; fromFallback: boolean }> {
  try {
    const params = new URLSearchParams();
    if (category && category !== 'All Stories' && category !== 'All') {
      params.set('category', category);
    }
    if (featured !== undefined) {
      params.set('featured', String(featured));
    }
    const qs = params.toString() ? `?${params.toString()}` : '';
    const data = await requestJson<InstagramMedia[]>(`/api/media${qs}`);
    return { data, fromFallback: false };
  } catch {
    return { data: [], fromFallback: true };
  }
}

export async function fetchStoryCollections(): Promise<StoryCollectionInfo[]> {
  try {
    return await requestJson<StoryCollectionInfo[]>('/api/media/collections');
  } catch {
    return STORY_COLLECTIONS;
  }
}

export async function fetchAnalyticsSummary(): Promise<{
  data: AnalyticsSummary;
  fromFallback: boolean;
}> {
  try {
    const data = await requestJson<AnalyticsSummary>('/api/analytics/summary');
    return { data, fromFallback: false };
  } catch {
    return { data: FALLBACK_ANALYTICS, fromFallback: true };
  }
}

export async function fetchCompleteOverview(
  preset = '30d',
  from?: string,
  to?: string,
): Promise<CompleteAccountOverview> {
  const params = new URLSearchParams({ preset });
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  return requestJson<CompleteAccountOverview>(`/api/analytics/overview?${params.toString()}`);
}

export async function fetchAnalyticsMedia(opts: {
  type?: 'ALL' | 'REELS' | 'VIDEO' | 'POST';
  sort?: string;
  q?: string;
  from?: string;
  to?: string;
  category?: string;
}): Promise<InstagramMedia[]> {
  const params = new URLSearchParams();
  if (opts.type) params.set('type', opts.type);
  if (opts.sort) params.set('sort', opts.sort);
  if (opts.q) params.set('q', opts.q);
  if (opts.from) params.set('from', opts.from);
  if (opts.to) params.set('to', opts.to);
  if (opts.category) params.set('category', opts.category);
  return requestJson<InstagramMedia[]>(`/api/analytics/media?${params.toString()}`);
}

export async function fetchMediaDetail(id: string): Promise<MediaDetailResponse> {
  return requestJson<MediaDetailResponse>(`/api/analytics/media/${id}`);
}

export async function fetchStoriesAnalytics(): Promise<StoryInsightItem[]> {
  return requestJson<StoryInsightItem[]>('/api/analytics/stories');
}

export async function fetchPostingTimes(from?: string, to?: string): Promise<PostingTimeAnalysis> {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return requestJson<PostingTimeAnalysis>(`/api/analytics/posting-times${qs}`);
}

export async function fetchLeaderboards(): Promise<LeaderboardsResponse> {
  return requestJson<LeaderboardsResponse>('/api/analytics/leaderboards');
}

export async function fetchLatestStats(): Promise<{ data: ChannelStats; fromFallback: boolean }> {
  try {
    const data = await requestJson<ChannelStats>('/api/stats/latest');
    return { data, fromFallback: false };
  } catch {
    return { data: FALLBACK_STATS, fromFallback: true };
  }
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<{ confirmation: string }> {
  return requestJson<{ confirmation: string }>('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminLogin(email: string, password: string): Promise<AuthSession> {
  const session = await requestJson<AuthSession>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  saveSession(session);
  return session;
}

export async function adminListProjects(token: string): Promise<Project[]> {
  return requestJson<Project[]>('/api/admin/projects', undefined, token);
}

export async function adminCreateProject(
  token: string,
  payload: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<Project> {
  return requestJson<Project>('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) }, token);
}

export async function adminDeleteProject(token: string, id: string): Promise<void> {
  return requestJson<void>(`/api/admin/projects/${id}`, { method: 'DELETE' }, token);
}

export async function adminListMedia(token: string): Promise<InstagramMedia[]> {
  return requestJson<InstagramMedia[]>('/api/admin/media', undefined, token);
}

export async function adminImportMedia(
  token: string,
  payload: ManualMediaImportPayload,
): Promise<InstagramMedia> {
  return requestJson<InstagramMedia>(
    '/api/admin/media/import',
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
}

export async function adminUpdateMedia(
  token: string,
  id: string,
  payload: MediaUpdatePayload,
): Promise<InstagramMedia> {
  return requestJson<InstagramMedia>(
    `/api/admin/media/${id}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token,
  );
}

export async function adminDeleteMedia(token: string, id: string): Promise<void> {
  return requestJson<void>(`/api/admin/media/${id}`, { method: 'DELETE' }, token);
}

export async function adminGetSyncStatus(token: string): Promise<SyncStatus> {
  return requestJson<SyncStatus>('/api/admin/sync/status', undefined, token);
}

export async function adminDiscoverInstagramPages(
  token: string,
  accessToken: string,
): Promise<DiscoveredInstagramPage[]> {
  return requestJson<DiscoveredInstagramPage[]>(
    '/api/admin/sync/discover',
    { method: 'POST', body: JSON.stringify({ accessToken }) },
    token,
  );
}

export async function adminConnectInstagram(
  token: string,
  payload: ConnectInstagramPayload,
): Promise<SyncStatus> {
  return requestJson<SyncStatus>(
    '/api/admin/sync/connect',
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
}

export async function adminGetOAuthUrl(token: string, redirectUri: string): Promise<{ url: string }> {
  return requestJson<{ url: string }>(
    `/api/admin/oauth/url?redirectUri=${encodeURIComponent(redirectUri)}`,
    undefined,
    token,
  );
}

export async function adminExchangeOAuthCode(
  token: string,
  code: string,
  redirectUri: string,
): Promise<SyncStatus> {
  return requestJson<SyncStatus>(
    '/api/admin/oauth/exchange',
    { method: 'POST', body: JSON.stringify({ code, redirectUri }) },
    token,
  );
}

export async function adminTriggerSyncNow(token: string): Promise<SyncStatus> {
  return requestJson<SyncStatus>('/api/admin/collect', { method: 'POST' }, token);
}

export async function adminRecordStats(
  token: string,
  payload: Omit<ChannelStats, 'id' | 'updatedAt'>,
): Promise<ChannelStats> {
  return requestJson<ChannelStats>('/api/admin/stats', { method: 'POST', body: JSON.stringify(payload) }, token);
}

export async function adminListEnquiries(token: string): Promise<CollaborationEnquiry[]> {
  return requestJson<CollaborationEnquiry[]>('/api/admin/enquiries', undefined, token);
}

export async function adminUpdateEnquiryStatus(
  token: string,
  id: string,
  status: CollaborationEnquiry['status'],
): Promise<CollaborationEnquiry> {
  return requestJson<CollaborationEnquiry>(
    `/api/admin/enquiries/${id}/status`,
    { method: 'PATCH', body: JSON.stringify({ status }) },
    token,
  );
}

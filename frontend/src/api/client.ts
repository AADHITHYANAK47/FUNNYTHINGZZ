import { FALLBACK_PROJECTS, FALLBACK_REELS, FALLBACK_STATS } from '../data/fallbackData';
import type {
  AuthSession,
  ChannelStats,
  CollaborationEnquiry,
  EnquiryPayload,
  Project,
  Reel,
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

export async function fetchReels(): Promise<{ data: Reel[]; fromFallback: boolean }> {
  try {
    const data = await requestJson<Reel[]>('/api/reels');
    return { data, fromFallback: false };
  } catch {
    return { data: FALLBACK_REELS, fromFallback: true };
  }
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

export async function adminUpdateProject(
  token: string,
  id: string,
  payload: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<Project> {
  return requestJson<Project>(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token);
}

export async function adminDeleteProject(token: string, id: string): Promise<void> {
  return requestJson<void>(`/api/admin/projects/${id}`, { method: 'DELETE' }, token);
}

export async function adminListReels(token: string): Promise<Reel[]> {
  return requestJson<Reel[]>('/api/admin/reels', undefined, token);
}

export async function adminCreateReel(
  token: string,
  payload: Omit<Reel, 'id' | 'createdAt'>,
): Promise<Reel> {
  return requestJson<Reel>('/api/admin/reels', { method: 'POST', body: JSON.stringify(payload) }, token);
}

export async function adminDeleteReel(token: string, id: string): Promise<void> {
  return requestJson<void>(`/api/admin/reels/${id}`, { method: 'DELETE' }, token);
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

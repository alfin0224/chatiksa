import type { AuthMeResponse } from '@chatiksa/shared';

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    credentials: 'include',
    cache: 'no-store',
  });

  const data = (await res.json().catch(() => ({}))) as unknown;

  if (!res.ok) {
    const message =
      typeof data === 'object' &&
      data &&
      'message' in data &&
      typeof (data as { message: unknown }).message === 'string'
        ? (data as { message: string }).message
        : `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}

export function getMe() {
  return api<AuthMeResponse>('/api/auth/me');
}

export function login(body: { email: string; password: string }) {
  return api<AuthMeResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function register(body: {
  email: string;
  password: string;
  name: string;
  tenantName: string;
  workspaceName?: string;
}) {
  return api<AuthMeResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function logout() {
  return api<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export function selectWorkspace(workspaceId: string) {
  return api<AuthMeResponse>('/api/auth/workspace/select', {
    method: 'POST',
    body: JSON.stringify({ workspaceId }),
  });
}

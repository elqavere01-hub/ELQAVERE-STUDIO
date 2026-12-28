// In-memory Bearer token store (never persisted to localStorage or sessionStorage)
let adminToken: string | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: unknown;
    auth?: boolean;
  } = {},
): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth && adminToken) {
    headers['Authorization'] = `Bearer ${adminToken}`;
  }

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const msg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Permintaan gagal (${res.status}).`;

    if (res.status === 401 && auth && adminToken && onUnauthorizedHandler) {
      onUnauthorizedHandler();
    }
    throw new ApiError(msg, res.status);
  }

  return data as T;
}

export async function fetchCollection<T>(collection: string, query?: string): Promise<T[]> {
  const suffix = query ? `?${query}` : '';
  const data = await apiRequest<{ items: T[] }>(`/api/admin/records/${collection}${suffix}`);
  return data.items || [];
}

export async function createRecord<T>(collection: string, payload: Record<string, unknown>): Promise<T> {
  const data = await apiRequest<{ item: T }>(`/api/admin/records/${collection}`, {
    method: 'POST',
    body: payload,
  });
  return data.item;
}

export async function updateRecord<T>(
  collection: string,
  id: string,
  payload: Record<string, unknown>,
): Promise<T> {
  const data = await apiRequest<{ item: T }>(`/api/admin/records/${collection}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
  });
  return data.item;
}

export async function deleteRecord(collection: string, id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/admin/records/${collection}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

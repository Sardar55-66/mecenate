import { API_BASE_URL } from '../config/env';
import type { ApiError } from './types';

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export async function apiGet<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return handleResponse<T>(res);
}

export async function apiPostJson<T>(path: string, token: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  return handleResponse<T>(res);
}

async function handleResponse<T>(res: Response): Promise<T> {
  const json = (await res.json()) as Record<string, unknown>;

  // Envelope from OpenAPI / https://k8s.mectest.ru/test-app/docs — errors may carry ok:false
  if (json.ok === false) {
    const err = json.error as ApiError['error'] | undefined;
    throw new ApiRequestError(err?.message ?? 'Request failed', res.status, err?.code);
  }

  if (!res.ok) {
    const err = json.error as ApiError['error'] | undefined;
    throw new ApiRequestError(err?.message ?? `HTTP ${res.status}`, res.status, err?.code);
  }

  if ('data' in json && json.data !== undefined) {
    return json.data as T;
  }

  throw new ApiRequestError('Ответ API без поля data', res.status);
}

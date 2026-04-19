const DEFAULT_API = 'https://k8s.mectest.ru/test-app';
const DEFAULT_WS = 'wss://k8s.mectest.ru/test-app';

export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL ?? DEFAULT_API).replace(
  /\/$/,
  '',
);

export const WS_BASE_URL = (process.env.EXPO_PUBLIC_WS_BASE_URL ?? DEFAULT_WS).replace(/\/$/, '');

export function buildWsUrl(token: string): string {
  const q = new URLSearchParams({ token });
  return `${WS_BASE_URL}/ws?${q.toString()}`;
}

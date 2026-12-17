export const API_URL = process.env.API_URL ?? 'http://localhost:3000';
export const REALTIME_URL = process.env.REALTIME_URL ?? 'ws://localhost:3001';

export function wakeRealtime() {
  fetch(REALTIME_URL.replace(/^ws/, 'http')).catch(() => {});
}

export function nextPage(url) {
  const next = url.searchParams.get('next') ?? '';
  return next.startsWith('/games/') ? next : '/games/battleship';
}

export async function api(fetch, path, { method = 'GET', body } = {}) {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  } catch {
    return {
      ok: false,
      status: 503,
      data: { error: 'The game server is not responding. It may be waking up, so try again in a minute.' },
    };
  }
}

export async function logIn(fetch, cookies, email, password) {
  const result = await api(fetch, '/api/auth/login', { method: 'POST', body: { email, password } });
  if (result.ok) {
    cookies.set('session', result.data.token, { path: '/', expires: new Date(result.data.expiresAt) });
  }
  return result;
}

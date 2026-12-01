import { API_URL, api } from '#lib/server/api.js';

export async function handle({ event, resolve }) {
  event.locals.user = null;

  if (event.cookies.get('session')) {
    const { ok, status, data } = await api(event.fetch, '/api/auth/me');
    if (ok) {
      event.locals.user = data.user;
    } else if (status === 401) {
      event.cookies.delete('session', { path: '/' });
    }
  }

  return resolve(event);
}

export async function handleFetch({ event, request, fetch }) {
  const token = event.cookies.get('session');
  if (token && request.url.startsWith(API_URL)) {
    request.headers.set('Authorization', `Bearer ${token}`);
  }
  return fetch(request);
}

import { redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export async function POST({ fetch, cookies }) {
  if (cookies.get('session')) {
    await api(fetch, '/api/auth/logout', { method: 'POST' });
    cookies.delete('session', { path: '/' });
  }
  redirect(303, '/');
}

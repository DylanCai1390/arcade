import { error, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export async function GET({ url, fetch, cookies }) {
  const state = cookies.get('github_state');
  cookies.delete('github_state', { path: '/' });

  if (!state || url.searchParams.get('state') !== state) {
    error(400, 'This GitHub login could not be checked. Go back and try logging in again.');
  }

  const code = url.searchParams.get('code');
  if (!code) {
    error(400, 'GitHub did not finish the login. Go back and try again.');
  }

  const { ok, status, data } = await api(fetch, '/api/auth/github', { method: 'POST', body: { code } });
  if (!ok) error(status, data.error);

  cookies.set('session', data.token, { path: '/', expires: new Date(data.expiresAt) });
  redirect(303, '/games/liars-dice');
}

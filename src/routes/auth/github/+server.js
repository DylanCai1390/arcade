import { randomBytes } from 'node:crypto';
import { error, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export async function GET({ fetch, cookies }) {
  const state = randomBytes(16).toString('hex');
  const { ok, status, data } = await api(fetch, `/api/auth/github/url?state=${state}`);
  if (!ok) error(status, data.error);

  cookies.set('github_state', state, { path: '/', maxAge: 10 * 60 });
  redirect(303, data.url, { external: ['https://github.com'] });
}

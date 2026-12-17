import { error, redirect } from '@sveltejs/kit';
import { api, REALTIME_URL, wakeRealtime } from '#lib/server/api.js';

export async function load({ fetch, params, locals }) {
  if (!locals.user) redirect(303, `/login?next=/games/liars-dice/${params.id}`);

  wakeRealtime();
  const { ok, status, data } = await api(fetch, `/api/dice/${params.id}`);
  if (!ok) error(status, data.error);

  return { game: data.game, realtimeUrl: REALTIME_URL };
}

import { fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export function load({ fetch, params }) {
  return { game: api(fetch, `/api/games/${params.id}`) };
}

export const actions = {
  join: async ({ fetch, params }) => {
    const { ok, status, data } = await api(fetch, `/api/games/${params.id}/players`, { method: 'POST' });
    if (!ok) return fail(status, { error: data.error });
    redirect(303, `/games/battleship/${params.id}`);
  },

  fire: async ({ request, fetch, params }) => {
    const form = await request.formData();
    const [x, y] = String(form.get('target') ?? '').split(',').map(Number);

    const { ok, status, data } = await api(fetch, `/api/games/${params.id}/shots`, {
      method: 'POST',
      body: { x, y },
    });
    if (!ok) return fail(status, { error: data.error });

    return { shot: data.shot, game: data.game };
  },
};

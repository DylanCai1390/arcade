import { fail, redirect } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export function load({ fetch }) {
  return { games: api(fetch, '/api/games') };
}

export const actions = {
  create: async ({ fetch }) => {
    const { ok, status, data } = await api(fetch, '/api/games', { method: 'POST' });
    if (!ok) return fail(status, { error: data.error });
    redirect(303, `/games/battleship/${data.game.id}`);
  },
};

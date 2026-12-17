import { fail, redirect } from '@sveltejs/kit';
import { api, wakeRealtime } from '#lib/server/api.js';

export function load() {
  wakeRealtime();
}

export const actions = {
  create: async ({ fetch }) => {
    const { ok, status, data } = await api(fetch, '/api/dice', { method: 'POST' });
    if (!ok) return fail(status, { error: data.error });
    redirect(303, `/games/liars-dice/${data.game.id}`);
  },

  join: async ({ request }) => {
    const form = await request.formData();
    const code = String(form.get('code') ?? '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      return fail(400, { code, error: 'A room code is 6 letters and numbers.' });
    }
    redirect(303, `/games/liars-dice/${code}`);
  },
};

import { fail, redirect } from '@sveltejs/kit';
import { logIn, nextPage } from '#lib/server/api.js';

export function load({ locals, url }) {
  if (locals.user) redirect(303, nextPage(url));
}

export const actions = {
  default: async ({ request, fetch, cookies, url }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');

    const { ok, status, data } = await logIn(fetch, cookies, email, password);
    if (!ok) return fail(status, { email, error: data.error });

    redirect(303, nextPage(url));
  },
};

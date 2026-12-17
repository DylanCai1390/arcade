import { fail, redirect } from '@sveltejs/kit';
import { api, logIn, nextPage } from '#lib/server/api.js';

export function load({ locals, url }) {
  if (locals.user) redirect(303, nextPage(url));
}

export const actions = {
  default: async ({ request, fetch, cookies, url }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');

    const signup = await api(fetch, '/api/auth/signup', { method: 'POST', body: { email, password } });
    if (!signup.ok) return fail(signup.status, { email, error: signup.data.error });

    const login = await logIn(fetch, cookies, email, password);
    if (!login.ok) return fail(login.status, { email, error: login.data.error });

    redirect(303, nextPage(url));
  },
};

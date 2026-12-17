import { json } from '@sveltejs/kit';
import { api } from '#lib/server/api.js';

export async function POST({ fetch }) {
  const { status, data } = await api(fetch, '/api/auth/ticket', { method: 'POST' });
  return json(data, { status });
}

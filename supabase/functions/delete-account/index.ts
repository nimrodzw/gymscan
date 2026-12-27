import { admin, caller, cors, reply } from '../_shared/http.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply({ error: 'method' }, 405);
  const user = await caller(req);
  if (!user) return reply({ error: 'sign in first' }, 401);
  // Profiles and scans go with it through their foreign keys.
  const { error } = await admin().auth.admin.deleteUser(user.id);
  if (error) { console.error('delete failed', error.message); return reply({ error: 'delete failed' }, 500); }
  return reply({ ok: true });
});

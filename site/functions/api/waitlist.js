// Cloudflare Pages Function: POST /api/waitlist på maideon.com.
// Lagrer påmeldingen i KV (binding WAITLIST, se site/wrangler.toml). Lagrer IKKE IP-adresse.
// Les lista: cd site && npx wrangler kv key list --binding WAITLIST --remote
const json = (status, data) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

export async function onRequestPost({ request, env }) {
  if (!env.WAITLIST) return json(503, { error: 'Ventelista er ikke koblet til lagring ennå.' });
  const type = request.headers.get('Content-Type') || '';
  if (!type.includes('application/json')) return json(415, { error: 'Send JSON.' });
  const raw = await request.text();
  if (raw.length > 4000) return json(413, { error: 'For stor forespørsel.' });
  let b; try { b = JSON.parse(raw); } catch { return json(400, { error: 'Ugyldig JSON.' }); }

  // Honningkrukke-felt: ekte brukere ser det ikke. Botter fyller det — lat som det gikk bra.
  if (b.website) return json(200, { ok: true });

  const email = String(b.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(400, { error: 'Ugyldig e-post.' });

  const key = 'email:' + email;
  if (await env.WAITLIST.get(key)) return json(200, { ok: true, already: true });
  await env.WAITLIST.put(key, JSON.stringify({
    email,
    how: String(b.how || '').slice(0, 300),
    lang: b.lang === 'en' ? 'en' : 'no',
    country: request.cf?.country || '',
    at: new Date().toISOString()
  }));
  return json(200, { ok: true });
}

export const onRequestGet = () => json(405, { error: 'Bruk POST.' });

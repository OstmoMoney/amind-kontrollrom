// Cloudflare Pages Function: POST /api/waitlist på maideon.com.
// Lagrer påmeldingen i KV (binding WAITLIST, se site/wrangler.toml). Lagrer IKKE IP-adresse.
// Les lista: cd site && npx wrangler kv key list --binding WAITLIST --remote
// Varsel: hver ny påmelding sendes til Workeren «maideon-notify» (site/notify-worker), som
// e-poster eieren. Pages kan ikke sende e-post selv. Feiler varselet, lagres påmeldingen likevel.

const json = (status, data) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

export async function onRequestPost({ request, env, waitUntil }) {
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
  const entry = {
    email,
    how: String(b.how || '').slice(0, 300),
    lang: b.lang === 'en' ? 'en' : 'no',
    country: request.cf?.country || '',
    at: new Date().toISOString()
  };
  await env.WAITLIST.put(key, JSON.stringify(entry));
  // Varselet sendes etter svaret, så en e-postfeil aldri stopper påmeldingen.
  waitUntil((async () => {
    try { const total = (await env.WAITLIST.list({ prefix: 'email:' })).keys.length; if (env.NOTIFY_WORKER) await env.NOTIFY_WORKER.fetch('https://notify/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entry, total }) }); }
    catch (err) { console.log('Varsel ikke sendt:', err?.message || err); }
  })());
  return json(200, { ok: true });
}

export const onRequestGet = () => json(405, { error: 'Bruk POST.' });

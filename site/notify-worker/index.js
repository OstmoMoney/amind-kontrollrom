// Sender én varsel-e-post per ny påmelding. Kalles bare fra Pages-funksjonen (service binding).
// Cloudflare Email Routing sender gratis til verifiserte adresser i kontoen.
import { EmailMessage } from 'cloudflare:email';

const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t)));
const clean = (x, n) => String(x ?? '').replace(/[\r\n]+/g, ' ').slice(0, n);

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('Bruk POST.', { status: 405 });
    if (!env.NOTIFY_TO) return new Response('NOTIFY_TO mangler.', { status: 503 });
    const { entry = {}, total = 0 } = await request.json().catch(() => ({}));
    const email = clean(entry.email, 254);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return new Response('Ugyldig.', { status: 400 });
    const from = env.NOTIFY_FROM || 'venteliste@maideon.com';
    const body = [`${email} meldte seg på ventelista på maideon.com.`, '',
      `Hva de vil bygge: ${clean(entry.how, 300) || '(ikke oppgitt)'}`, `Språk: ${clean(entry.lang, 5)}`,
      `Land: ${clean(entry.country, 5) || 'ukjent'}`, `Tid: ${clean(entry.at, 40)}`, '', `Påmeldinger totalt: ${Number(total) || 0}`].join('\r\n');
    const raw = [`From: Maideon <${from}>`, `To: ${env.NOTIFY_TO}`, `Reply-To: ${email}`,
      `Subject: =?UTF-8?B?${b64(`Maideon: ${email} vil på ventelista`)}?=`, `Message-ID: <${crypto.randomUUID()}@maideon.com>`,
      `Date: ${new Date().toUTCString()}`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '',
      b64(body).replace(/.{76}/g, '$&\r\n')].join('\r\n');
    await env.NOTIFY.send(new EmailMessage(from, env.NOTIFY_TO, raw));
    return new Response('ok');
  }
};

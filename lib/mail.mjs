// E-post fra Outlook via Microsoft Graph.
// Engangsoppsett: npm run mail:login (device code — du logger inn i nettleseren selv).
// Tokenet lagres i data/secrets/ og forlater aldri maskinen din.
import fs from 'node:fs';
import path from 'node:path';
import { DATA } from './store.mjs';

const TOKEN_FILE = path.join(DATA, 'secrets', 'ms-token.json');
// Mail.Read i tillegg til Mail.Send: så Postmannen kan lese svarene dine på e-post.
const SCOPE = 'offline_access Mail.Send Mail.Read User.Read';

function tenant() { return process.env.MAIDEON_MS_TENANT || 'consumers'; }
function clientId() { return process.env.MAIDEON_MS_CLIENT_ID || ''; }
function authUrl(p) { return `https://login.microsoftonline.com/${tenant()}/oauth2/v2.0/${p}`; }

export function mailStatus() {
  return {
    configured: Boolean(clientId() && process.env.MAIDEON_MAIL_TO),
    loggedIn: fs.existsSync(TOKEN_FILE),
    to: process.env.MAIDEON_MAIL_TO ? process.env.MAIDEON_MAIL_TO.replace(/^(.{2}).*(@.*)$/, '$1…$2') : null
  };
}

async function post(url, params) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params)
  });
  return { ok: res.ok, status: res.status, body: await res.json().catch(() => ({})) };
}

function saveToken(body) {
  fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true });
  fs.writeFileSync(TOKEN_FILE, JSON.stringify({
    refresh_token: body.refresh_token,
    access_token: body.access_token,
    expires_at: Date.now() + (body.expires_in - 60) * 1000
  }, null, 2));
}

// Device code-innlogging. Skriver instruksjonen til konsollet og venter.
export async function deviceLogin(log = console.log) {
  if (!clientId()) throw new Error('MAIDEON_MS_CLIENT_ID mangler i .env — se README.');
  const start = await post(authUrl('devicecode'), { client_id: clientId(), scope: SCOPE });
  if (!start.ok) throw new Error('Kunne ikke starte innlogging: ' + JSON.stringify(start.body));
  log('\n' + start.body.message + '\n');
  const deadline = Date.now() + start.body.expires_in * 1000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, (start.body.interval || 5) * 1000));
    const t = await post(authUrl('token'), {
      client_id: clientId(),
      grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
      device_code: start.body.device_code
    });
    if (t.ok) { saveToken(t.body); return true; }
    if (t.body.error !== 'authorization_pending' && t.body.error !== 'slow_down') {
      throw new Error('Innlogging feilet: ' + (t.body.error_description || t.body.error));
    }
  }
  throw new Error('Innloggingen gikk ut på tid.');
}

async function accessToken() {
  if (!fs.existsSync(TOKEN_FILE)) throw new Error('Ikke logget inn. Kjør: npm run mail:login');
  const tok = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8'));
  if (tok.access_token && tok.expires_at > Date.now()) return tok.access_token;
  const t = await post(authUrl('token'), {
    client_id: clientId(), grant_type: 'refresh_token', refresh_token: tok.refresh_token, scope: SCOPE
  });
  if (!t.ok) throw new Error('Fornying av innlogging feilet. Kjør npm run mail:login på nytt.');
  saveToken(t.body);
  return t.body.access_token;
}

export async function sendMail({ subject, html, to = process.env.MAIDEON_MAIL_TO }) {
  if (!to) throw new Error('MAIDEON_MAIL_TO mangler i .env.');
  const token = await accessToken();
  const res = await fetch('https://graph.microsoft.com/v1.0/me/sendMail', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: {
        subject,
        body: { contentType: 'HTML', content: wrap(html) },
        toRecipients: [{ emailAddress: { address: to } }]
      },
      saveToSentItems: true
    })
  });
  if (!res.ok) throw new Error('Graph svarte ' + res.status + ': ' + (await res.text()).slice(0, 300));
  return true;
}

function wrap(html) {
  return `<div style="font-family:-apple-system,Segoe UI,sans-serif;font-size:15px;line-height:1.55;color:#252423;max-width:620px">${html}<p style="color:#93908d;font-size:12px;margin-top:28px">Sendt av Maideon 2.0</p></div>`;
}

// Kutt vekk den siterte originalen, så vi sitter igjen med bare det Trym faktisk skrev.
function cleanReply(text) {
  let t = String(text || '').replace(/\r/g, '');
  const markers = [/_{5,}/, /\bFrom:\s/i, /\bFra:\s/i, /\bSent:\s/i, /\bSendt:\s/i, /-{2,}\s*Original/i, /\bOn\b.{0,90}\bwrote:/i, /\bden\b.{0,90}\bskrev:/i, /Sendt av Maideon/i,
    // Mobil-signaturer
    /\bSent from my\b/i, /\bSendt fra min\b/i, /\bSendt fra Outlook\b/i, /\bSent from Outlook\b/i, /\b(Get|Hent) Outlook for\b/i];
  let cut = t.length;
  for (const re of markers) { const i = t.search(re); if (i > 0 && i < cut) cut = i; }
  return t.slice(0, cut).trim();
}

// Les nylige meldinger fra innboksen (for å fange svar på agent-spørsmål).
// Returnerer [{ subject, from, receivedAt, text }].
export async function readReplies({ top = 25 } = {}) {
  const token = await accessToken();
  const url = 'https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messages'
    + `?$top=${top}&$orderby=receivedDateTime desc`
    + '&$select=subject,from,receivedDateTime,bodyPreview,body';
  const res = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
  if (!res.ok) throw new Error('Graph (lese) svarte ' + res.status + ': ' + (await res.text()).slice(0, 200));
  const data = await res.json().catch(() => ({}));
  return (data.value || []).map((m) => ({
    subject: m.subject || '',
    from: (m.from?.emailAddress?.address || '').toLowerCase(),
    receivedAt: m.receivedDateTime,
    text: cleanReply(m.bodyPreview || '')
  }));
}

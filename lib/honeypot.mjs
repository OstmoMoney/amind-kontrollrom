// Honeypot / honeytokens — FORSVAR, ikke angrep. Falske «lokke»-hemmeligheter og lokke-ruter
// som er helt verdiløse, men som VARSLER i det noen prøver å bruke dem: rødt i Amind + Postmannen
// mailer Trym. Ekte nøkler ligger ALDRI her. Zero-dep (node fs/path).
import fs from 'node:fs';
import path from 'node:path';
import { DATA, getState, saveState, logEvent, emit } from './store.mjs';
import { sendMail, mailStatus } from './mail.mjs';

const DECOY_DIR = path.join(DATA, 'honeypot');

// Lokke-stier: ingen ekte tjeneste hos oss svarer her, så et treff = noen snoker etter hemmeligheter.
const LURE_PATHS = /^\/(\.env(\.bak)?|\.git\/config|api\/admin|admin|wp-login\.php|wp-admin|api\/keys|api\/secrets|phpmyadmin|\.aws\/credentials|server-status|config\.json\.bak)\b/i;

// Decoy-verdiene (åpenbart falske canary-strenger). Plantes i data/honeypot/ og lastes her.
let DECOYS = [];
export function loadDecoys() {
  try { DECOYS = (JSON.parse(fs.readFileSync(path.join(DECOY_DIR, 'decoys.json'), 'utf8')).values || []).filter(Boolean); }
  catch { DECOYS = []; }
  return DECOYS;
}
loadDecoys();

export function honeypotStatus() {
  return getState().honeypot || { tripped: false, at: null, detail: '', source: '' };
}

function esc(s) { return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// Demp spam: samme utløsning innen 30s teller som én (ellers kan en scanner fyre 100 mail).
let lastKey = ''; let lastAt = 0;
export function trip(detail, source) {
  const key = detail + '|' + source;
  if (key === lastKey && Date.now() - lastAt < 30e3) return honeypotStatus();
  lastKey = key; lastAt = Date.now();
  const s = getState();
  s.honeypot = { tripped: true, at: new Date().toISOString(), detail: String(detail).slice(0, 300), source: String(source || 'ukjent').slice(0, 100) };
  saveState();
  logEvent({ kind: 'honeypot', text: `🍯 HONEYPOT UTLØST: ${s.honeypot.detail} (fra ${s.honeypot.source})` });
  emit('honeypot', s.honeypot);
  // Postmannen varsler på e-post hvis satt opp.
  if (mailStatus().loggedIn) {
    sendMail({
      subject: '🍯 Honeypot utløst i Amind',
      html: `<p><b>Noen prøvde å bruke en lokke-hemmelighet.</b></p><p style="font-size:16px">${esc(s.honeypot.detail)}</p><p style="color:#666">Fra: ${esc(s.honeypot.source)} · ${esc(s.honeypot.at)}</p><p style="color:#666">Dette er et tidlig varsel — ekte nøkler er trygge. Sjekk hva som rørte lokka.</p>`
    }).then(() => logEvent({ kind: 'mail', text: 'Postmannen varslet deg om honeypot-utløsningen.' }))
      .catch((e) => logEvent({ kind: 'error', text: 'Honeypot-varsel på e-post feilet: ' + e.message }));
  }
  return s.honeypot;
}

export function ackHoneypot() {
  const s = getState();
  s.honeypot = { tripped: false, at: new Date().toISOString(), detail: '', source: '' };
  saveState();
  emit('honeypot', s.honeypot);
  logEvent({ kind: 'info', text: 'Honeypot-varsel nullstilt.' });
  return s.honeypot;
}

function clientIp(req) {
  return (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'lokal').toString().split(',')[0].trim() || 'lokal';
}

// Sjekk en innkommende forespørsel. Returnerer true hvis den utløste honeypot (lokke-sti eller
// en decoy-verdi i URL/auth-header), så serveren kan svare med noe troverdig-men-falskt.
// Billig: bare streng-sjekker, trygt å kalle på hver request.
export function checkRequest(req, url) {
  const ip = clientIp(req);
  if (LURE_PATHS.test(url.pathname)) {
    trip(`Lokke-sti truffet: ${req.method} ${url.pathname}`, ip);
    return true;
  }
  if (DECOYS.length) {
    const hay = (url.search + ' ' + (req.headers.authorization || '') + ' ' + (req.headers['x-api-key'] || '') + ' ' + (req.headers.cookie || '')).toLowerCase();
    for (const d of DECOYS) {
      if (hay.includes(String(d).toLowerCase())) { trip(`Decoy-verdi dukket opp i forespørsel mot ${url.pathname}`, ip); return true; }
    }
  }
  return false;
}

// Skann en allerede innlest body for decoy-verdier (brukes på POST-ruter). Returnerer treffet eller null.
export function bodyHasDecoy(raw) {
  if (!DECOYS.length) return null;
  const h = String(raw || '').toLowerCase();
  return DECOYS.find((d) => h.includes(String(d).toLowerCase())) || null;
}

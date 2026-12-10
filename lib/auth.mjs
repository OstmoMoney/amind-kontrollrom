// Ekte Google/GitHub-innlogging (OAuth 2.0) — zero-dep, bare node https + crypto.
// Hemmeligheter (client-id/secret) leses fra data/oauth.local.json som ALDRI committes
// (Trym oppretter OAuth-appene selv og fyller fila). Økter lagres i data/auth.sessions.local.json.
// Cookie: maideon_sess (HttpOnly). Serveren lytter bare på 127.0.0.1, så dette er lokal innlogging.
import https from 'node:https';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DATA, logEvent } from './store.mjs';

const CFG_FILE = path.join(DATA, 'oauth.local.json');
const SESS_FILE = path.join(DATA, 'auth.sessions.local.json');

export function oauthConfig() {
  try { return JSON.parse(fs.readFileSync(CFG_FILE, 'utf8')); } catch { return {}; }
}
function baseUrl() {
  return (oauthConfig().baseUrl || process.env.MAIDEON_BASE_URL || 'http://localhost:4310').replace(/\/$/, '');
}

let sessions = (() => { try { return JSON.parse(fs.readFileSync(SESS_FILE, 'utf8')); } catch { return {}; } })();
function saveSessions() { try { fs.writeFileSync(SESS_FILE, JSON.stringify(sessions, null, 2)); } catch { /* ok */ } }

const pending = new Map(); // state → { provider, at }  (CSRF-vern, kortlevd)

const PROVIDERS = {
  google: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    userUrl: 'https://openidconnect.googleapis.com/v1/userinfo'
  },
  github: {
    authUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    scope: 'read:user user:email',
    userUrl: 'https://api.github.com/user'
  }
};

// Liten HTTPS-hjelper som alltid gir JSON tilbake.
function httpsJson(method, urlStr, { headers = {}, form = null } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const data = form ? new URLSearchParams(form).toString() : null;
    const h = { Accept: 'application/json', 'User-Agent': 'Maideon', ...headers };
    if (data) { h['Content-Type'] = 'application/x-www-form-urlencoded'; h['Content-Length'] = Buffer.byteLength(data); }
    const r = https.request(u, { method, headers: h }, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => { try { resolve({ status: res.statusCode, json: raw ? JSON.parse(raw) : {} }); } catch { resolve({ status: res.statusCode, json: {}, raw }); } });
    });
    r.on('error', reject);
    r.setTimeout(15000, () => r.destroy(new Error('timeout mot ' + u.host)));
    if (data) r.write(data);
    r.end();
  });
}

function parseCookies(req) {
  const out = {};
  for (const c of (req.headers.cookie || '').split(';')) {
    const i = c.indexOf('=');
    if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim());
  }
  return out;
}

// Hvem er logget inn på denne forespørselen? (eller null)
export function currentUser(req) {
  const c = parseCookies(req);
  const s = c.maideon_sess && sessions[c.maideon_sess];
  return s ? s.user : null;
}

function sendJson(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
function sendHtml(res, code, html) {
  res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

function startLogin(res, provider) {
  const cfg = oauthConfig()[provider];
  if (!cfg || !cfg.clientId) {
    return sendJson(res, 400, { error: `OAuth for ${provider} er ikke satt opp. Opprett appen og fyll data/oauth.local.json (se data/oauth.local.example.json).` });
  }
  const st = crypto.randomBytes(16).toString('hex');
  pending.set(st, { provider, at: Date.now() });
  // Rydd gamle ventende states (> 10 min).
  for (const [k, v] of pending) if (Date.now() - v.at > 6e5) pending.delete(k);
  const P = PROVIDERS[provider];
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: `${baseUrl()}/auth/callback/${provider}`,
    response_type: 'code',
    scope: P.scope,
    state: st
  });
  if (provider === 'google') params.set('access_type', 'online');
  res.writeHead(302, { Location: `${P.authUrl}?${params.toString()}` });
  res.end();
}

async function callback(req, res, provider) {
  const u = new URL(req.url, 'http://localhost');
  const code = u.searchParams.get('code');
  const st = u.searchParams.get('state');
  const pend = st && pending.get(st);
  if (!code || !pend || pend.provider !== provider) {
    return sendHtml(res, 400, '<p>Innlogging feilet (ugyldig state). Lukk vinduet og prøv igjen.</p>');
  }
  pending.delete(st);
  const cfg = oauthConfig()[provider];
  const P = PROVIDERS[provider];
  try {
    const tok = await httpsJson('POST', P.tokenUrl, {
      form: {
        client_id: cfg.clientId, client_secret: cfg.clientSecret, code,
        redirect_uri: `${baseUrl()}/auth/callback/${provider}`, grant_type: 'authorization_code'
      }
    });
    const accessToken = tok.json.access_token;
    if (!accessToken) throw new Error('fikk ingen access_token fra ' + provider);
    const prof = await httpsJson('GET', P.userUrl, { headers: { Authorization: `Bearer ${accessToken}` } });
    let email = prof.json.email || '';
    if (provider === 'github' && !email) {
      const em = await httpsJson('GET', 'https://api.github.com/user/emails', { headers: { Authorization: `Bearer ${accessToken}` } });
      if (Array.isArray(em.json)) { const primary = em.json.find((e) => e.primary) || em.json[0]; email = (primary && primary.email) || ''; }
    }
    const user = {
      provider,
      id: String(prof.json.sub || prof.json.id || ''),
      name: prof.json.name || prof.json.login || email || 'bruker',
      email,
      avatar: prof.json.picture || prof.json.avatar_url || ''
    };
    const sid = crypto.randomBytes(24).toString('hex');
    sessions[sid] = { user, createdAt: new Date().toISOString() };
    saveSessions();
    logEvent({ kind: 'info', text: `Innlogging: ${user.name} via ${provider}.` });
    res.writeHead(302, {
      'Set-Cookie': `maideon_sess=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 86400}`,
      Location: '/'
    });
    res.end();
  } catch (e) {
    logEvent({ kind: 'error', text: 'OAuth-callback feilet (' + provider + '): ' + e.message });
    sendHtml(res, 400, '<p>Innlogging feilet: ' + e.message + '. Lukk vinduet og prøv igjen.</p>');
  }
}

// Lag en innlogget økt for en bruker (brukes av gh-innloggingen). Returnerer Set-Cookie-verdien.
export function createSession(user) {
  const sid = crypto.randomBytes(24).toString('hex');
  sessions[sid] = { user, createdAt: new Date().toISOString() };
  saveSessions();
  return `maideon_sess=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 86400}`;
}

// Returnerer true hvis forespørselen var en /auth/*-rute (da er svaret allerede sendt).
export async function handleAuth(req, res, pathname) {
  let m;
  if ((m = pathname.match(/^\/auth\/(google|github)$/)) && req.method === 'GET') { startLogin(res, m[1]); return true; }
  if ((m = pathname.match(/^\/auth\/callback\/(google|github)$/)) && req.method === 'GET') { await callback(req, res, m[1]); return true; }
  if (pathname === '/auth/logout' && req.method === 'POST') {
    const c = parseCookies(req);
    if (c.maideon_sess) { delete sessions[c.maideon_sess]; saveSessions(); }
    res.writeHead(200, { 'Set-Cookie': 'maideon_sess=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0', 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true }));
    return true;
  }
  return false;
}

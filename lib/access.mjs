// Venteliste etter innlogging: en ny konto (GitHub/Google) kommer ikke inn før eieren har godkjent den.
// Eier = loginene i MAIDEON_OWNER, ellers den første kontoen som logger inn på denne installasjonen.
// Lagres i data/access.local.json (gitignored — inneholder brukernavn og e-post).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA, logEvent, emit } from './store.mjs';
import { sendMail, mailStatus } from './mail.mjs';

const FILE = path.join(DATA, 'access.local.json');
let db = (() => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return { owner: null, users: {} }; } })();
db.users ||= {};
const save = () => { try { fs.writeFileSync(FILE, JSON.stringify(db, null, 2)); } catch { /* ok */ } };

export const userKey = (u) => (u ? String(u.login || `${u.provider}:${u.id}`).toLowerCase() : null);
const envOwners = () => (process.env.MAIDEON_OWNER || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function isOwner(user) {
  const k = userKey(user);
  if (!k) return false;
  const env = envOwners();
  const mail = String(user.email || '').toLowerCase();
  return env.length ? (env.includes(k) || (!!mail && env.includes(mail))) : db.owner === k;
}

// 'owner' | 'approved' | 'pending' | 'denied' | null (ikke innlogget)
export function accessOf(user) {
  const k = userKey(user);
  if (!k) return null;
  if (isOwner(user)) return 'owner';
  return db.users[k]?.status || 'new';
}

// Kalles når en innlogget bruker dukker opp. Første konto uten MAIDEON_OWNER blir eier;
// ellers havner en ny konto på ventelista og eieren får e-post med godkjenn/avvis-lenker.
export function admit(user) {
  const k = userKey(user);
  if (!k) return null;
  if (!envOwners().length && !db.owner) {
    db.owner = k; save();
    logEvent({ kind: 'info', text: `${user.login || k} er eier av denne Maideon-installasjonen og godkjenner nye brukere.` });
    return 'owner';
  }
  const cur = accessOf(user);
  if (cur !== 'new') return cur;
  const token = crypto.randomBytes(18).toString('hex');
  db.users[k] = {
    status: 'pending', at: new Date().toISOString(), token,
    login: user.login || '', name: user.name || '', email: user.email || '', avatar: user.avatar || '', provider: user.provider || ''
  };
  save();
  logEvent({ kind: 'info', text: `Ny bruker på ventelista: ${user.login || user.name || k}. Godkjenn under «Til godkjenning».` });
  emit('access', { login: k, status: 'pending' });
  notifyOwner(k).catch((e) => logEvent({ kind: 'error', text: 'Venteliste-e-post feilet: ' + e.message }));
  return 'pending';
}

// Send e-post til eieren. Er e-post ikke satt opp, sier vi det høyt i strømmen i stedet for å tie.
export async function mailOwner(subject, html) {
  const st = mailStatus();
  if (!st.configured || !st.loggedIn) {
    logEvent({ kind: 'error', text: `E-postvarsel ikke sendt («${subject}»): e-post er ikke satt opp. Se README → «E-post fra Outlook» (MAIDEON_MS_CLIENT_ID, MAIDEON_MAIL_TO og npm run mail:login).` });
    return false;
  }
  await sendMail({ subject, html });
  logEvent({ kind: 'info', text: `E-post sendt til ${st.to}: ${subject}` });
  return true;
}

async function notifyOwner(k) {
  const u = db.users[k];
  const base = (process.env.MAIDEON_BASE_URL || `http://localhost:${process.env.MAIDEON_PORT || 4310}`).replace(/\/$/, '');
  const link = (d) => `${base}/access/decide?token=${u.token}&d=${d}`;
  await mailOwner(`Maideon: ${u.login || u.name || k} vil inn`, `<p><b>${esc(u.name || u.login)}</b> (${esc(u.provider)}: ${esc(u.login || k)}${u.email ? ', ' + esc(u.email) : ''}) har logget inn og står på ventelista.</p>
      <p><a href="${link('approve')}" style="background:#3ee0b5;color:#04130e;padding:9px 16px;border-radius:8px;text-decoration:none;font-weight:600">Godkjenn</a>
      &nbsp; <a href="${link('deny')}" style="color:#999">Avvis</a></p>
      <p style="color:#888;font-size:12px">Lenkene virker på maskinen der Maideon kjører. Du kan også godkjenne i appen under «Til godkjenning».</p>`);
}

export function decide(k, status, by = 'eier') {
  k = String(k || '').toLowerCase();
  const u = db.users[k];
  if (!u || !['approved', 'denied', 'pending'].includes(status)) return null;
  u.status = status; u.decidedAt = new Date().toISOString(); u.token = crypto.randomBytes(18).toString('hex'); // gammel lenke slutter å virke
  save();
  logEvent({ kind: 'info', text: `${u.login || k} ble ${status === 'approved' ? 'godkjent' : status === 'denied' ? 'avvist' : 'satt tilbake på ventelista'} av ${by}.` });
  emit('access', { login: k, status });
  return u;
}

export function byToken(token) {
  const t = Buffer.from(String(token || ''));
  if (t.length < 20) return null;
  const hit = Object.entries(db.users).find(([, u]) => {
    const b = Buffer.from(String(u.token || ''));
    return b.length === t.length && crypto.timingSafeEqual(b, t);
  });
  return hit ? { key: hit[0], ...hit[1] } : null;
}

export function listAccess() {
  return Object.entries(db.users).map(([key, u]) => ({ key, login: u.login, name: u.name, avatar: u.avatar, provider: u.provider, status: u.status, at: u.at }))
    .sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1) || String(b.at).localeCompare(String(a.at)));
}

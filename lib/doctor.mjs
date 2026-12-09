// Doctoren — leser EKTE status og krysser av løype-steg selv. Leser aldri-skriver mot
// virkeligheten (gh/wrangler/HTTP er read-only); den oppdaterer bare data/projects.json
// og data/connections.json. Spec: wiki/arkitektur/kontroll-plan.md §5.
import { execSync } from 'node:child_process';
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { readJson, saveJson, logEvent, emit } from './store.mjs';

// Bare trygge navn slipper inn i et shell-kall (våre egne data, men vær forsiktig likevel).
const SAFE = /^[A-Za-z0-9._/-]+$/;

function sh(cmd, opts = {}) {
  try {
    const out = execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 45000, windowsHide: true, ...opts });
    return { ok: true, out: out.toString() };
  } catch (e) {
    return { ok: false, out: ((e.stdout || '') + (e.stderr || '')).toString(), code: e.status };
  }
}

function httpStatus(url, timeout = 8000) {
  return new Promise((resolve) => {
    try {
      const lib = url.startsWith('https') ? https : http;
      const req = lib.get(url, { timeout }, (res) => { res.resume(); resolve(res.statusCode || 0); });
      req.on('error', () => resolve(0));
      req.on('timeout', () => { req.destroy(); resolve(0); });
    } catch { resolve(0); }
  });
}

// Finn en prosjektmappe som har wrangler installert — derfra kjører vi konto-brede lesinger.
function wranglerDir(projects) {
  for (const p of projects) {
    if (p.path && fs.existsSync(path.join(p.path, 'node_modules', 'wrangler'))) return p.path;
  }
  return null;
}

// Les Cloudflare-tilstand én gang per doctor-kjøring (d1- og r2-lister er konto-brede).
function getCloud(projects) {
  const cf = { linked: false, accountId: null, d1: [], r2Text: '', r2Enabled: true };
  const dir = wranglerDir(projects);
  if (!dir) return cf;
  const who = sh('npx wrangler whoami', { cwd: dir });
  cf.linked = who.ok;
  const mId = who.out.match(/\b([0-9a-f]{32})\b/);
  if (mId) cf.accountId = mId[1];
  const d1 = sh('npx wrangler d1 list --json', { cwd: dir });
  if (d1.ok) {
    const i = d1.out.indexOf('[');
    if (i >= 0) { try { cf.d1 = JSON.parse(d1.out.slice(i)).map((x) => x.name); } catch { /* ignore */ } }
  }
  const r2 = sh('npx wrangler r2 bucket list', { cwd: dir });
  cf.r2Text = r2.out;
  if (!r2.ok && /enable R2|not enabled/i.test(r2.out)) cf.r2Enabled = false;
  return cf;
}

function ghLogin() {
  const r = sh('gh api user -q .login');
  return r.ok ? r.out.trim() : null;
}

function setStep(pl, id, state, note) {
  const s = pl && pl.steps && pl.steps.find((x) => x.id === id);
  if (!s) return;
  s.state = state;
  if (note) s.note = note;
}

async function checkProject(pr, cloud) {
  const checks = [];
  const pl = pr.pipeline;

  // Repo
  if (pr.repo && pr.repo.owner && pr.repo.name && SAFE.test(pr.repo.owner) && SAFE.test(pr.repo.name)) {
    const r = sh(`gh repo view ${pr.repo.owner}/${pr.repo.name} --json name,isPrivate`);
    const ok = r.ok && /"name"/.test(r.out);
    pr.repo.state = ok ? 'linked' : 'missing';
    setStep(pl, 'repo', ok ? 'done' : 'missing', ok ? undefined : 'Repo ikke funnet hos GitHub');
    checks.push({ id: 'repo', ok, detail: ok ? `${pr.repo.owner}/${pr.repo.name}` : 'ikke funnet' });
  } else if (pr.repo) {
    checks.push({ id: 'repo', ok: null, detail: 'ikke satt' });
  }

  // Database (D1)
  if (pr.infra && pr.infra.db && pr.infra.db.kind === 'd1') {
    const name = pr.infra.db.name;
    const ok = cloud.d1.includes(name);
    pr.infra.db.state = ok ? 'live' : 'missing';
    setStep(pl, 'db', ok ? 'done' : 'missing', ok ? undefined : 'D1-databasen finnes ikke hos Cloudflare');
    checks.push({ id: 'db', ok, detail: ok ? `D1 «${name}»` : `fant ikke «${name}»` });
  }

  // Lager (R2)
  if (pr.infra && pr.infra.storage && pr.infra.storage.kind === 'r2') {
    const bucket = pr.infra.storage.bucket;
    if (!cloud.r2Enabled) {
      pr.infra.storage.state = 'disabled';
      setStep(pl, 'r2-enable', 'blocked', 'R2 ikke påskrudd i dashbordet');
      checks.push({ id: 'storage', ok: false, detail: 'R2 ikke påskrudd' });
    } else {
      const ok = cloud.r2Text.includes(bucket);
      pr.infra.storage.state = ok ? 'live' : 'missing';
      setStep(pl, 'r2-enable', ok ? 'done' : 'blocked', ok ? undefined : 'Bøtta finnes ikke ennå');
      checks.push({ id: 'storage', ok, detail: ok ? `R2 «${bucket}»` : `fant ikke «${bucket}»` });
    }
  }

  // Deploy (svarer URL-en?)
  if (pr.infra && pr.infra.deploy) {
    const url = pr.infra.deploy.url;
    if (url) {
      const code = await httpStatus(url);
      const ok = code >= 200 && code < 400;
      pr.infra.deploy.state = ok ? 'deployed' : 'none';
      setStep(pl, 'deploy-preview', ok ? 'done' : 'pending', ok ? undefined : `URL svarte ${code || 'ikke'}`);
      checks.push({ id: 'deploy', ok, detail: ok ? `${url} (${code})` : `svarer ikke (${code})` });
    } else {
      checks.push({ id: 'deploy', ok: null, detail: 'ikke deployet' });
    }
  }

  // «Du er her» = første steg som ikke er done
  if (pl && Array.isArray(pl.steps)) {
    const next = pl.steps.find((s) => s.state !== 'done');
    pl.youAreHere = next ? next.n : pl.steps.length;
  }

  pr.health = {
    checkedAt: new Date().toISOString(),
    ok: checks.every((c) => c.ok !== false),
    checks
  };
  return checks;
}

// Kjør doctoren på ett prosjekt (id) eller alle (id = null).
export async function runDoctor(projectId = null) {
  const projects = readJson('projects.json', []);
  const conns = readJson('connections.json', {});
  const cloud = getCloud(projects);
  const gh = ghLogin();

  conns.providers = conns.providers || {};
  if (conns.providers.github) conns.providers.github.state = gh ? 'linked' : 'none';
  if (gh && conns.providers.github) conns.providers.github.account = gh;
  if (conns.providers.cloudflare) {
    conns.providers.cloudflare.state = cloud.linked ? 'linked' : 'none';
    if (cloud.accountId) conns.providers.cloudflare.accountId = cloud.accountId;
    conns.providers.cloudflare.features = conns.providers.cloudflare.features || {};
    conns.providers.cloudflare.features.r2 = cloud.r2Enabled ? 'available' : 'disabled';
  }

  const targets = projectId ? projects.filter((p) => p.id === projectId) : projects;
  for (const pr of targets) await checkProject(pr, cloud);

  saveJson('projects.json', projects);
  conns.updatedAt = new Date().toISOString().slice(0, 10);
  saveJson('connections.json', conns);

  const ids = targets.map((p) => p.id);
  logEvent({ kind: 'info', text: `Doctor sjekket: ${ids.join(', ') || 'ingen'} (ekte status mot GitHub/Cloudflare).` });
  emit('doctor', { ids });

  return {
    ran: ids,
    connections: conns.providers,
    projects: targets.map((p) => ({
      id: p.id,
      youAreHere: p.pipeline ? p.pipeline.youAreHere : null,
      ok: p.health ? p.health.ok : null,
      checks: p.health ? p.health.checks : []
    }))
  };
}

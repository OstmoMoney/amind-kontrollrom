// Infra-motoren (Vaktmesterens verktøybelte) — kjører de GRATIS, automatiske løype-stegene
// som ikke er agent-arbeid: GitHub-repo, D1-database, R2-bøtte, deploy til preview.
// Alt her er gratis og innenfor «klar til publisering». Betal-steg (domene, paywall, butikk)
// ligger ALDRI her. Kjøres kun når Trym har gitt Maideon-tillatelse (se driver.mjs). Spec: §4.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { readJson, saveJson, logEvent } from './store.mjs';

// Bare trygge navn slipper inn i et shell-kall (våre egne data, men vær forsiktig likevel).
const SAFE = /^[A-Za-z0-9._-]+$/;
const ok = (detail, extra = {}) => ({ ok: true, detail, ...extra });
const no = (detail) => ({ ok: false, detail });

// Async shell (spawn, shell:true) — blokkerer ikke serverens event-loop slik execSync ville.
function sh(command, cwd, timeout = 180000) {
  return new Promise((resolve) => {
    const child = spawn(command, { cwd, shell: true, windowsHide: true });
    let out = '';
    const t = setTimeout(() => { try { child.kill(); } catch { /* */ } }, timeout);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    child.on('error', (e) => { clearTimeout(t); resolve({ ok: false, out: out + String(e) }); });
    child.on('close', (code) => { clearTimeout(t); resolve({ ok: code === 0, code, out }); });
  });
}

// Lagre endringer på ett prosjekt tilbake til projects.json (Doctoren bekrefter etterpå mot virkeligheten).
function patchProject(prId, patch) {
  const projects = readJson('projects.json', []);
  const p = projects.find((x) => x.id === prId);
  if (!p) return;
  patch(p);
  saveJson('projects.json', projects);
}

// ---------- GitHub: privat repo + første push ----------
// Aldri push før hemmelighets-sjekken er grønn. Privat repo under den innloggede kontoen.
async function repo(pr) {
  if (pr.repo?.state === 'linked') return ok('Repo finnes allerede');
  const dir = pr.path;
  if (!dir || !fs.existsSync(dir)) return no('Mangler prosjektmappe');
  const name = pr.repo?.name || pr.id;
  if (!SAFE.test(name)) return no('Ugyldig repo-navn: ' + name);

  // Init om nødvendig.
  if (!fs.existsSync(path.join(dir, '.git'))) {
    const init = await sh('git init -b main', dir, 30000);
    if (!init.ok) return no('git init feilet: ' + init.out.slice(-200));
  }
  await sh('git add -A', dir, 60000);

  // HEMMELIGHETS-SJEKK: ingen .env/.dev.vars/*.pem/*.key skal være staget.
  const tracked = await sh('git ls-files', dir, 30000);
  const bad = tracked.out.split('\n').map((x) => x.trim()).filter((f) =>
    /(^|\/)\.env($|\.)|(^|\/)\.dev\.vars$|\.pem$|\.key$|(^|\/)secrets?\.json$/i.test(f));
  if (bad.length) return no('STOPPET: hemmeligheter ville blitt pushet (' + bad.slice(0, 3).join(', ') + '). Fiks .gitignore først.');

  // Commit (tolerant: «nothing to commit» når alt alt er committet er greit).
  const commit = await sh('git commit -m "Maideon: første commit"', dir, 60000);
  if (!commit.ok && !/nothing to commit|clean/i.test(commit.out)) {
    return no('git commit feilet: ' + commit.out.slice(-200));
  }
  // Opprett privat repo og push (gh bruker den innloggede kontoen som eier).
  const create = await sh(`gh repo create ${name} --private --source=. --push`, dir, 120000);
  if (!create.ok && !/already exists|name already exists/i.test(create.out)) {
    return no('gh repo create feilet: ' + create.out.slice(-200));
  }
  const who = await sh('gh api user -q .login', dir, 30000);
  const owner = who.ok ? who.out.trim() : (pr.repo?.owner || null);
  patchProject(pr.id, (p) => {
    p.repo = { ...(p.repo || {}), provider: 'github', owner, name, private: true,
      url: owner ? `https://github.com/${owner}/${name}` : null, state: 'linked' };
  });
  return ok(`Privat repo ${owner ? owner + '/' : ''}${name} opprettet og pushet`, { url: owner ? `https://github.com/${owner}/${name}` : null });
}

// ---------- Cloudflare D1: database + migrasjoner ----------
async function db(pr) {
  const d = pr.infra?.db;
  if (!d || d.kind !== 'd1') return ok('Ingen D1 for dette prosjektet');
  if (d.state === 'live') return ok('Database finnes allerede');
  const dir = pr.path;
  if (!dir || !fs.existsSync(dir)) return no('Mangler prosjektmappe');
  const name = d.name;
  if (!SAFE.test(name)) return no('Ugyldig database-navn: ' + name);

  const create = await sh(`npx wrangler d1 create ${name}`, dir, 120000);
  const idMatch = create.out.match(/\b([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\b/);
  if (!create.ok && !/already exists/i.test(create.out)) {
    return no('d1 create feilet: ' + create.out.slice(-200));
  }
  // Skriv database_id inn i wrangler.jsonc så bindingen peker riktig.
  const id = idMatch ? idMatch[1] : d.id;
  const wPath = path.join(dir, 'wrangler.jsonc');
  if (id && fs.existsSync(wPath)) {
    let w = fs.readFileSync(wPath, 'utf8');
    if (/"database_id"\s*:\s*"[^"]*"/.test(w)) {
      w = w.replace(/"database_id"\s*:\s*"[^"]*"/, `"database_id": "${id}"`);
      fs.writeFileSync(wPath, w);
    }
  }
  // Migrasjoner til remote (om mappa finnes).
  if (fs.existsSync(path.join(dir, 'migrations'))) {
    const mig = await sh(`npx wrangler d1 migrations apply ${name} --remote`, dir, 180000);
    if (!mig.ok && !/No migrations to apply|already applied/i.test(mig.out)) {
      return no('Database laget, men migrasjoner feilet: ' + mig.out.slice(-200));
    }
  }
  patchProject(pr.id, (p) => { p.infra.db = { ...(p.infra.db || {}), id: id || null, migrations: 'applied', state: 'live' }; });
  return ok(`D1 «${name}» opprettet${idMatch ? ' + migrasjoner kjørt' : ''}`);
}

// ---------- Cloudflare R2: bøtte (bare etter at R2 er skrudd på) ----------
async function r2(pr) {
  const st = pr.infra?.storage;
  if (!st || st.kind !== 'r2') return ok('Ingen R2 for dette prosjektet');
  if (st.state === 'live') return ok('Bøtte finnes allerede');
  const dir = pr.path;
  if (!dir || !fs.existsSync(dir)) return no('Mangler prosjektmappe');
  const bucket = st.bucket;
  if (!SAFE.test(bucket)) return no('Ugyldig bøtte-navn: ' + bucket);

  const create = await sh(`npx wrangler r2 bucket create ${bucket}`, dir, 120000);
  if (!create.ok && !/already (exists|owned)/i.test(create.out)) {
    if (/enable R2|not enabled/i.test(create.out)) return no('R2 er ikke skrudd på i Cloudflare-dashbordet ennå');
    return no('r2 bucket create feilet: ' + create.out.slice(-200));
  }
  patchProject(pr.id, (p) => { p.infra.storage = { ...(p.infra.storage || {}), state: 'live' }; });
  return ok(`R2-bøtte «${bucket}» opprettet`);
}

// ---------- Deploy til preview (workers.dev) ----------
async function deploy(pr) {
  const dp = pr.infra?.deploy;
  if (!dp) return ok('Ingen deploy for dette prosjektet');
  const dir = pr.path;
  if (!dir || !fs.existsSync(dir)) return no('Mangler prosjektmappe');

  // Bygg først (Astro+Cloudflare baker wrangler-config inn ved bygging — se minne).
  if (fs.existsSync(path.join(dir, 'package.json'))) {
    const pkg = readJson(path.join(dir, 'package.json'), {});
    if (pkg.scripts?.build) {
      const build = await sh('npm run build', dir, 300000);
      if (!build.ok) return no('Bygging feilet: ' + build.out.slice(-200));
    }
  }
  const dep = await sh('npx wrangler deploy', dir, 300000);
  if (!dep.ok) return no('wrangler deploy feilet: ' + dep.out.slice(-200));
  const url = (dep.out.match(/https:\/\/[^\s]+\.workers\.dev/) || [])[0] || null;
  patchProject(pr.id, (p) => { p.infra.deploy = { ...(p.infra.deploy || {}), url, state: url ? 'deployed' : 'none' }; });
  return ok(url ? `Deployet til ${url}` : 'Deployet', { url });
}

// Hvilke løype-steg infra-motoren eier (resten er agent-arbeid eller betal-/Trym-sperrer).
export const INFRA_STEPS = { repo, db, 'r2-enable': r2, 'deploy-preview': deploy };

// Kjør ett infra-steg. Returnerer {ok, detail, url?}. Logger alltid.
export async function runInfra(stepId, pr) {
  const fn = INFRA_STEPS[stepId];
  if (!fn) return no('Ukjent infra-steg: ' + stepId);
  logEvent({ kind: 'info', text: `Driver (infra): kjører «${stepId}» for ${pr.name} …` });
  let res;
  try { res = await fn(pr); } catch (e) { res = no(String(e?.message || e).slice(0, 200)); }
  logEvent({ kind: res.ok ? 'info' : 'error', text: `Driver (infra): ${stepId} — ${res.detail}` });
  return res;
}

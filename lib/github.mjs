// GitHub via den offisielle `gh`-CLI-en. Maideon lagrer ingen GitHub-token selv:
// gh holder innloggingen i maskinens nøkkelring, og vi spør den om bruker og repoer.
// Innlogging (gh auth login --web) er en vanlig device-flyt der brukeren selv godkjenner i nettleseren.
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, seeds, logEvent } from './store.mjs';

function gh(args, { timeout = 20000 } = {}) {
  return new Promise((resolve) => {
    execFile('gh', args, { timeout, windowsHide: true, maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) => {
      resolve({ ok: !err, code: err ? (err.code ?? 1) : 0, out: String(stdout || ''), err: String(stderr || '') });
    });
  });
}

let ghInstalled = null;
async function installed() {
  if (ghInstalled === null) ghInstalled = (await gh(['--version'], { timeout: 8000 })).ok;
  return ghInstalled;
}

// Hvem er logget inn i gh på denne maskinen? (null hvis ingen)
let userCache = { at: 0, user: null };
export async function ghUser(force = false) {
  if (!force && Date.now() - userCache.at < 30000) return userCache.user;
  let user = null;
  if (await installed()) {
    const r = await gh(['api', 'user', '--jq', '{login:.login,name:.name,avatar:.avatar_url,id:.id}']);
    if (r.ok) { try { const j = JSON.parse(r.out); user = { provider: 'github', via: 'gh', id: String(j.id), login: j.login, name: j.name || j.login, avatar: j.avatar || '' }; } catch { /* ignorer */ } }
  }
  userCache = { at: Date.now(), user };
  return user;
}

// Pågående innlogging (device-flyt). gh skriver en engangskode og åpner nettleseren selv.
let login = null; // { proc, code, url, startedAt, done, error }
export async function ghLoginStart() {
  if (!(await installed())) return { error: 'GitHub CLI (gh) er ikke installert. Installer: winget install GitHub.cli' };
  const u = await ghUser(true);
  if (u) return { loggedIn: true, user: u };
  if (login && !login.done && Date.now() - login.startedAt < 10 * 60000) return { pending: true, code: login.code, url: login.url };
  login = { code: null, url: 'https://github.com/login/device', startedAt: Date.now(), done: false, error: null };
  const proc = spawn('gh', ['auth', 'login', '--web', '--hostname', 'github.com', '--git-protocol', 'https'], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  login.proc = proc;
  const onData = (buf) => {
    const t = String(buf);
    const m = t.match(/one-time code:\s*([A-Z0-9]{4}-[A-Z0-9]{4})/i);
    if (m) login.code = m[1];
    const um = t.match(/https:\/\/github\.com\/login\/device\S*/);
    if (um) login.url = um[0];
    if (/Press Enter/i.test(t)) { try { proc.stdin.write('\n'); } catch { /* ok */ } }
  };
  proc.stdout.on('data', onData);
  proc.stderr.on('data', onData);
  proc.on('close', async (code) => {
    login.done = true;
    if (code !== 0) login.error = 'Innloggingen ble avbrutt.';
    const usr = await ghUser(true);
    if (usr) logEvent({ kind: 'info', text: `GitHub koblet til: ${usr.login}.` });
  });
  // Vent kort på koden så UI-et kan vise den med en gang.
  for (let i = 0; i < 40 && !login.code && !login.done; i++) await new Promise((r) => setTimeout(r, 150));
  return { pending: true, code: login.code, url: login.url };
}
export async function ghLoginStatus() {
  const u = await ghUser(true);
  return { loggedIn: !!u, user: u, pending: !!(login && !login.done), code: login?.code || null, url: login?.url || null, error: login?.error || null };
}

// Hvor ligger brukerens lokale prosjekter? Vi leter etter git-kloner der.
export function workspaceRoots() {
  const t = seeds().templates || {};
  const cands = [process.env.MAIDEON_WORKSPACE, t.projectsRoot, path.dirname(ROOT), path.join(os.homedir(), '_dev'), path.join(os.homedir(), 'Projects'), path.join(os.homedir(), 'source', 'repos')];
  return [...new Set(cands.filter(Boolean).map((p) => path.resolve(p)))].filter((p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } });
}
export function defaultCloneRoot() {
  const t = seeds().templates || {};
  for (const p of [process.env.MAIDEON_WORKSPACE, t.projectsRoot, path.dirname(ROOT)]) { try { if (p && fs.statSync(p).isDirectory()) return path.resolve(p); } catch { /* neste */ } }
  return path.dirname(ROOT);
}

// owner/name → lokal mappe, ved å lese .git/config i mapper inntil 3 nivåer ned.
let localCache = { at: 0, map: new Map() };
export function localClones(force = false) {
  if (!force && Date.now() - localCache.at < 60000) return localCache.map;
  const map = new Map();
  const skip = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'external', 'AppData']);
  const walk = (dir, depth) => {
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    if (ents.some((e) => e.name === '.git')) {
      try {
        const cfg = fs.readFileSync(path.join(dir, '.git', 'config'), 'utf8');
        for (const m of cfg.matchAll(/github\.com[:/]([\w.-]+)\/([\w.-]+?)(?:\.git)?\s*$/gim)) {
          const key = `${m[1]}/${m[2]}`.toLowerCase();
          if (!map.has(key)) map.set(key, dir);
        }
      } catch { /* ikke en vanlig klon */ }
      return;
    }
    if (depth <= 0) return;
    for (const e of ents) if (e.isDirectory() && !skip.has(e.name) && !e.name.startsWith('.')) walk(path.join(dir, e.name), depth - 1);
  };
  for (const r of workspaceRoots()) walk(r, 3);
  localCache = { at: Date.now(), map };
  return map;
}

// Brukerens repoer (egne + organisasjoner de har tilgang til via gh), med lokal mappe hvis funnet.
let repoCache = { at: 0, login: null, list: [] };
export async function ghRepos(force = false) {
  const u = await ghUser();
  if (!u) return { loggedIn: false, repos: [] };
  if (!force && repoCache.login === u.login && Date.now() - repoCache.at < 60000) return { loggedIn: true, user: u, repos: repoCache.list };
  const r = await gh(['repo', 'list', '--limit', '100', '--json', 'name,nameWithOwner,description,isPrivate,updatedAt,url,primaryLanguage'], { timeout: 30000 });
  if (!r.ok) return { loggedIn: true, user: u, repos: [], error: (r.err || 'gh repo list feilet').trim().slice(0, 300) };
  let list = []; try { list = JSON.parse(r.out); } catch { /* tom */ }
  const local = localClones();
  list = list.map((x) => ({
    name: x.name, full: x.nameWithOwner, description: x.description || '', private: !!x.isPrivate,
    updatedAt: x.updatedAt, url: x.url, language: x.primaryLanguage?.name || '',
    localPath: local.get(String(x.nameWithOwner).toLowerCase()) || null
  })).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  repoCache = { at: Date.now(), login: u.login, list };
  return { loggedIn: true, user: u, repos: list };
}

// Klon et repo lokalt (brukeren ba om det i UI-et).
export async function ghClone(full, intoRoot = defaultCloneRoot()) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(full)) throw new Error('Ugyldig repo-navn.');
  const dest = path.join(intoRoot, full.split('/')[1]);
  if (fs.existsSync(dest)) throw new Error(`Mappa finnes allerede: ${dest}`);
  const r = await gh(['repo', 'clone', full, dest], { timeout: 300000 });
  if (!r.ok) throw new Error((r.err || 'Kloning feilet').trim().slice(0, 300));
  localCache.at = 0; repoCache.at = 0;
  return dest;
}

// Gjett playbook ut fra innholdet i en lokal mappe.
export function guessTemplate(dir) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    if (deps.expo || deps['react-native']) return 'app-expo';
  } catch { /* ingen package.json */ }
  if (dir && fs.existsSync(path.join(dir, 'app.json')) && fs.existsSync(path.join(dir, 'App.tsx'))) return 'app-expo';
  return 'web-cloudflare';
}

// ---------- Lokale mapper som prosjekter ----------
// GitHub-remote for en lokal mappe (owner/name), eller null.
export function readRemote(dir) {
  try {
    const cfg = fs.readFileSync(path.join(dir, '.git', 'config'), 'utf8');
    const m = cfg.match(/github\.com[:/]([\w.-]+)\/([\w.-]+?)(?:\.git)?\s*$/im);
    return m ? `${m[1]}/${m[2]}` : null;
  } catch { return null; }
}
const looksLikeProject = (dir) => ['.git', 'package.json', 'index.html', 'app.json', 'pyproject.toml', 'requirements.txt', 'Cargo.toml', 'go.mod']
  .some((f) => fs.existsSync(path.join(dir, f)));

// Mapper i arbeidsområdene som ser ut som prosjekter (inntil 2 nivåer ned).
export function localFolders() {
  const out = [];
  const seen = new Set();
  const skip = new Set(['node_modules', 'dist', 'build', 'external', 'AppData', 'brag-output', 'wiki', 'data']);
  const walk = (dir, depth) => {
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (!e.isDirectory() || e.name.startsWith('.') || skip.has(e.name)) continue;
      const full = path.join(dir, e.name);
      const key = full.toLowerCase();
      if (seen.has(key) || path.resolve(full) === path.resolve(ROOT)) continue;
      if (looksLikeProject(full)) {
        seen.add(key);
        out.push({ path: full, name: e.name, git: fs.existsSync(path.join(full, '.git')), remote: readRemote(full) });
      } else if (depth > 0) walk(full, depth - 1);
    }
  };
  for (const r of workspaceRoots()) walk(r, 1);
  return out.sort((a, b) => a.name.localeCompare(b.name)).slice(0, 80);
}

function run(cmd, args, cwd, timeout = 120000) {
  return new Promise((resolve) => {
    execFile(cmd, args, { cwd, timeout, windowsHide: true, maxBuffer: 16 * 1024 * 1024 }, (err, stdout, stderr) =>
      resolve({ ok: !err, out: String(stdout || ''), err: String(stderr || err?.message || '') }));
  });
}
// Filer som aldri skal opp på GitHub.
const SECRET_RE = /(^|\/)(\.env(\..*)?|.*\.pem|.*\.key|id_rsa.*|.*\.local\.json|credentials\.json|secrets?\/.*)$/i;

// Last opp en lokal mappe til et nytt PRIVAT GitHub-repo. Stopper hvis hemmeligheter ville blitt med.
export async function ghPublish(dir, name) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new Error('Mappa finnes ikke.');
  if (readRemote(dir)) throw new Error('Mappa er allerede koblet til GitHub.');
  const u = await ghUser(true);
  if (!u) throw new Error('Koble til GitHub først.');
  const safe = String(name || path.basename(dir)).toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-|-$/g, '') || 'prosjekt';
  if (!fs.existsSync(path.join(dir, '.git'))) {
    const gi = path.join(dir, '.gitignore');
    if (!fs.existsSync(gi)) fs.writeFileSync(gi, 'node_modules/\n.env\n.env.*\n*.local.json\ndist/\nbuild/\n.DS_Store\n');
    const init = await run('git', ['init', '-b', 'main'], dir);
    if (!init.ok) throw new Error('git init feilet: ' + init.err.slice(0, 200));
  }
  await run('git', ['add', '-A'], dir);
  const staged = (await run('git', ['ls-files'], dir)).out.split(/\r?\n/).filter(Boolean);
  const leaks = staged.filter((f) => SECRET_RE.test(f));
  if (leaks.length) {
    await run('git', ['reset', '-q'], dir);
    throw new Error(`Stoppet: disse filene ser ut som hemmeligheter og ville blitt lastet opp: ${leaks.slice(0, 5).join(', ')}. Legg dem i .gitignore først.`);
  }
  const head = await run('git', ['rev-parse', '--verify', 'HEAD'], dir);
  if (!head.ok || (await run('git', ['status', '--porcelain'], dir)).out.trim()) {
    const c = await run('git', ['-c', 'user.useConfigOnly=false', 'commit', '-m', 'Første versjon (lastet opp med Maideon)'], dir);
    if (!c.ok && !/nothing to commit/i.test(c.out + c.err)) throw new Error('Commit feilet: ' + (c.err || c.out).slice(0, 200));
  }
  const r = await gh(['repo', 'create', safe, '--private', '--source', dir, '--remote', 'origin', '--push'], { timeout: 300000 });
  if (!r.ok) throw new Error('Opplasting feilet: ' + (r.err || r.out).trim().slice(0, 300));
  localCache.at = 0; repoCache.at = 0;
  return { full: `${u.login}/${safe}`, url: `https://github.com/${u.login}/${safe}` };
}

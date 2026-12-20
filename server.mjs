// Maideon 2.0 — server. Ingen avhengigheter: node server.mjs
// Lytter bare på 127.0.0.1, så ingen andre på nettet når den.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, WIKI, loadEnv, bus, getState, saveState, seeds, saveAgents, saveJson, readJson, setAgentState, logEvent, emit, memoryReview, decideMemory } from './lib/store.mjs';
import { runAgent, stopAgent, isRunning, tickScheduler, tokenFreezeStatus, clearTokenFreeze, budgetStatus, tokenUse, setBudget, resetBudget, tickNight, nightStatus, setNightMode } from './lib/runner.mjs';
import { mailStatus, sendMail, readReplies } from './lib/mail.mjs';
import { devStatus, startDev, stopDev, stopAllDev } from './lib/devserver.mjs';
import { pollInbound, inboundStatus } from './lib/inbound.mjs';
import { runDoctor } from './lib/doctor.mjs';
import { runDriver } from './lib/driver.mjs';
import { tickLocalModel, localModelStatus, detectOllama } from './lib/localmodel.mjs';
import { handleAuth, currentUser, createSession } from './lib/auth.mjs';
import { honeypotStatus, checkRequest, ackHoneypot } from './lib/honeypot.mjs';
import { launchGate, recordReceipt, REQUIRED as GATE_REQUIRED } from './lib/gate.mjs';
import { listPreviews, addPreview, redesignPreviews, clearPreviews, previewFile, previewsSnapshot, MIME as PREVIEW_MIME } from './lib/previews.mjs';
import { admit, accessOf, isOwner, decide, byToken, listAccess, mailOwner } from './lib/access.mjs';
import { ghUser, ghLoginStart, ghLoginStatus, ghRepos, ghClone, localClones, guessTemplate, localFolders, readRemote, ghPublish } from './lib/github.mjs';
import { providersStatus, setProvider } from './lib/providers.mjs';
import { listTools, setTool, listSkills, detectMcp, TEAMS } from './lib/skills.mjs';
import { listThreads, newThread, addMessage, deleteThread, chatsSnapshot } from './lib/chat.mjs';
import { status as modelPlanStatus, setOn as setModelPlan } from './lib/modelplan.mjs';
import { ensureContext, listContext } from './lib/context.mjs';
import { profileOf } from './lib/profiles.mjs';
import { STYLES, SHOWCASE, listMotion, saveVideo, resetVideo, deleteVideo } from './lib/motion.mjs';
import { filmStatus, orderFilms, cancelFilm, filmDeleted, tickFilms } from './lib/filmjobs.mjs';

loadEnv();
const PORT = Number(process.env.MAIDEON_PORT || 4310);
const PUBLIC = path.join(ROOT, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.webm': 'video/webm' };

function json(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function bodyText(req) {
  let raw = '';
  for await (const c of req) { raw += c; if (raw.length > 1e5) break; }
  return raw;
}
async function body(req) {
  let raw = '';
  for await (const c of req) { raw += c; if (raw.length > 1e6) break; }
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}
// Større body-leser for bildeopplasting (previews): data-URL-er er base64 og kan være noen MB.
async function bodyBig(req) {
  let raw = '';
  for await (const c of req) { raw += c; if (raw.length > 9e6) break; }
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}

// Prosjekter tilhører en bruker (GitHub-login). En ny bruker ser bare sine egne.
// Eldre prosjekter uten eier vises bare for logins i MAIDEON_OWNER (kommaseparert, i .env).
const ownerKey = (u) => (u ? (u.login || `${u.provider}:${u.id}`) : 'demo');
function canSee(req, project) {
  const u = currentUser(req);
  const k = ownerKey(u);
  if (project.owner && project.owner.toLowerCase() === k.toLowerCase()) return true;
  // Eierne i MAIDEON_OWNER (login eller e-post) ser også prosjekter uten eier og prosjektene til de andre eier-kontoene.
  const owners = (process.env.MAIDEON_OWNER || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const meOwner = owners.includes(k.toLowerCase()) || (!!u?.email && owners.includes(String(u.email).toLowerCase()));
  if (!meOwner) return false;
  return !project.owner || owners.includes(project.owner.toLowerCase());
}
// Eldre prosjekter uten eier tilhører den GitHub-kontoen som eier repoet til ett av dem.
// Kobler den kontoen seg på, blir alle eierløse prosjekter hennes/hans — og forsvinner for alle andre.
function claimLegacy(user) {
  if (!user?.login) return 0;
  const projects = seeds().projects;
  const orphans = projects.filter((x) => !x.owner);
  const login = user.login.toLowerCase();
  const mine = orphans.some((x) => String(x.repo?.owner || '').toLowerCase() === login)
    || (process.env.MAIDEON_OWNER || '').split(',').map((x) => x.trim().toLowerCase()).includes(login);
  if (!mine || !orphans.length) return 0;
  for (const x of orphans) x.owner = user.login;
  saveJson('projects.json', projects);
  logEvent({ kind: 'info', text: `${orphans.length} eksisterende prosjekter knyttet til GitHub-kontoen ${user.login}.` });
  return orphans.length;
}
const PCOLORS = ['#3ee0b5', '#7c6cf0', '#f59e0b', '#38bdf8', '#f472b6', '#a3e635', '#fb7185', '#22d3ee'];
const slug = (t) => String(t || 'prosjekt').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'prosjekt';
function createProject(req, { name, goal = '', template = 'web-cloudflare', repo = null, localPath = '' }) {
  const sd = seeds();
  const projects = sd.projects;
  const tmpl = sd.pipelines[template] ? template : 'web-cloudflare';
  const tsteps = sd.pipelines[tmpl].steps || [];
  let id = slug(name); let i = 2; while (projects.some((x) => x.id === id)) id = `${slug(name)}-${i++}`;
  const done = new Set();
  if (localPath) done.add('scaffold');
  if (repo) done.add('repo');
  const steps = tsteps.map((t) => ({ n: t.n, id: t.id, state: done.has(t.id) ? 'done' : 'pending', ...(t.gate ? { gate: t.gate } : {}) }));
  const firstOpen = steps.find((x) => x.state !== 'done');
  const proj = {
    id, name: String(name).slice(0, 80), owner: ownerKey(currentUser(req)), tagline: String(goal).slice(0, 200),
    kind: tmpl === 'app-expo' ? 'Mobilapp' : 'Nettside', status: done.size ? 'i gang' : 'nytt',
    progress: Math.round((steps.filter((x) => x.state === 'done').length / Math.max(steps.length, 1)) * 100),
    color: PCOLORS[projects.length % PCOLORS.length], path: localPath || '', site: '', stack: [],
    summary: goal ? `Mål: ${goal}` : '', next: firstOpen ? `Steg ${firstOpen.n}` : '', missing: [], tools: [], agents: [],
    standards: Object.fromEntries((sd.standards || []).map((x) => [x.id, 'relevant'])),
    repo: repo ? { provider: 'github', owner: repo.full.split('/')[0], name: repo.full.split('/')[1], private: !!repo.private, url: repo.url || `https://github.com/${repo.full}`, state: 'linked' }
               : { provider: 'github', owner: null, name: null, private: true, url: null, state: 'none' },
    infra: {}, secrets: { location: 'ikke satt', keys: [] },
    pipeline: { template: tmpl, readyAt: sd.pipelines[tmpl].readyAt, youAreHere: firstOpen?.n || 1, steps },
    createdAt: new Date().toISOString()
  };
  projects.push(proj);
  saveJson('projects.json', projects);
  try { ensureContext(proj); } catch { /* wikien kan mangle skrivetilgang; ikke kritisk */ }
  logEvent({ kind: 'info', text: `Nytt prosjekt: ${proj.name}${repo ? ' (fra ' + repo.full + ')' : ''}.` });
  return proj;
}

function snapshot(req) {
  const s = getState();
  const sd = seeds();
  return {
    ...sd,
    projects: sd.projects.filter((pr) => canSee(req, pr)),
    me: currentUser(req),
    access: accessOf(currentUser(req)),
    agents: sd.agents.map((a) => ({ ...a, profile: profileOf(a), state: { status: 'idle', ...s.agentState[a.id], running: isRunning(a.id) } })),
    sessions: Object.values(s.sessions),
    inbox: s.inbox.slice(-100).reverse(),
    runs: s.runs.slice(-60).reverse(),
    events: s.events.slice(-80).reverse(),
    projectNotes: s.projectNotes,
    standardsState: s.standards,
    grants: s.grants,
    mail: mailStatus(),
    dev: devStatus(),
    inbound: inboundStatus(),
    tokenFreeze: tokenFreezeStatus(),
    tokenUse: tokenUse(),
    budget: budgetStatus(),
    night: nightStatus(),
    localModel: localModelStatus(),
    honeypot: honeypotStatus(),
    previews: previewsSnapshot(sd.projects.filter((pr) => canSee(req, pr)).map((pr) => pr.id)),
    chats: chatsSnapshot(sd.projects.filter((pr) => canSee(req, pr)).map((pr) => pr.id)),
    modelPlan: modelPlanStatus(),
    now: new Date().toISOString()
  };
}

// Test-pakke: samler alt Trym trenger for å teste ett prosjekt i én mappe (_maideon-test)
// inne i prosjektet — rapportene (wiki, QA, launch), en samlerapport og start-kommandoen.
function makeTestPack(id) {
  const project = seeds().projects.find((p) => p.id === id);
  if (!project || !project.path || !fs.existsSync(project.path)) throw new Error('Prosjektet har ingen mappe på disk ennå.');
  const dir = path.join(project.path, '_maideon-test');
  fs.mkdirSync(dir, { recursive: true });
  const copied = [];
  const wdir = path.join(WIKI, id);
  if (fs.existsSync(wdir)) {
    for (const f of fs.readdirSync(wdir)) {
      if (f.endsWith('.md')) { try { fs.copyFileSync(path.join(wdir, f), path.join(dir, 'wiki-' + f)); copied.push('wiki-' + f); } catch { /* hopp over */ } }
    }
  }
  for (const f of ['QA.md', 'LAUNCH.md', 'README.md']) {
    const src = path.join(project.path, f);
    if (fs.existsSync(src)) { try { fs.copyFileSync(src, path.join(dir, f)); copied.push(f); } catch { /* hopp over */ } }
  }
  const s = getState();
  const notes = s.projectNotes[id];
  const std = s.standards[id] || {};
  const devCmd = project.dev?.cmd || (project.kind === 'Mobilapp' ? 'npx expo start' : 'npm run dev');
  const lines = [
    `# ${project.name} — testpakke`, '',
    `Samlet av Maideon ${new Date().toLocaleString('no')}. Alt for å teste prosjektet ett sted.`, '',
    '## Start prosjektet', '```', `cd ${project.path}`, devCmd, '```',
    project.dev?.port ? `Åpnes på http://localhost:${project.dev.port}` : '', '',
    '## Status', `- ${project.status} · ${project.progress} %`, `- Stack: ${(project.stack || []).join(', ')}`, '',
    '## Standarder',
    ...seeds().standards.filter((x) => project.standards?.[x.id] && project.standards[x.id] !== 'na')
      .map((x) => `- ${x.name}: ${std[x.id]?.status || 'ikke sjekket'}${std[x.id]?.note ? ' — ' + std[x.id].note : ''}`),
    '', '## Mangler / neste',
    ...(((notes?.missing?.length ? notes.missing : project.missing) || []).map((mm) => `- ${mm}`)),
    notes?.next ? `\nNeste: ${notes.next}` : '', '',
    '## Rapporter i denne mappa', ...copied.map((f) => `- ${f}`)
  ].filter((x) => x !== undefined && x !== '');
  try { fs.writeFileSync(path.join(dir, 'RAPPORTER.md'), lines.join('\n') + '\n'); copied.push('RAPPORTER.md'); } catch { /* ok */ }
  return { dir, files: copied, devCmd, port: project.dev?.port || null };
}

function listWiki(dir = WIKI, base = '') {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.join(base, e.name);
    if (e.isDirectory()) out.push(...listWiki(path.join(dir, e.name), rel));
    else if (e.name.endsWith('.md')) out.push({ path: rel.replaceAll('\\', '/'), text: fs.readFileSync(path.join(dir, e.name), 'utf8').slice(0, 20000) });
  }
  return out;
}

// Maideon er avskilt: bare økter som jobber I Maideon eller et av VÅRE registrerte
// prosjekter vises i verdenen. En tilfeldig Claude-økt i en annen mappe (f.eks.
// C:\Users\trymr\App2.2) skal ikke dukke opp her, selv om hooken er global.
function sessionAllowed(cwd) {
  if (!cwd) return false;
  const norm = (p) => path.resolve(p).replace(/\\/g, '/').toLowerCase().replace(/\/+$/, '');
  const c = norm(cwd);
  const sd = seeds();
  const roots = [ROOT, WIKI, sd.templates?.projectsRoot, ...sd.projects.map((p) => p.path).filter(Boolean)]
    .filter(Boolean).map(norm);
  return roots.some((r) => c === r || c.startsWith(r + '/'));
}

// Hendelser fra Claude Code-hooks: dine egne, interaktive økter dukker opp i verdenen.
function onHook(ev) {
  // Hold Maideon avskilt: ignorer økter utenfor Maideon og de registrerte prosjektene.
  if (!sessionAllowed(ev.cwd)) return;
  const s = getState();
  const id = 'sesjon-' + String(ev.session_id || 'ukjent').slice(0, 8);
  const name = ev.cwd ? path.basename(ev.cwd) : 'Claude-økt';
  const prev = s.sessions[id] || { id, name, cwd: ev.cwd, startedAt: new Date().toISOString() };
  let status = prev.status || 'idle';
  let activity = prev.activity || '';
  switch (ev.hook_event_name) {
    case 'SessionStart': status = 'idle'; activity = 'Ny økt'; break;
    case 'UserPromptSubmit': status = 'working'; activity = 'Tenker …'; break;
    case 'PreToolUse': status = 'working'; activity = ev.tool_name + (ev.tool_input?.file_path ? ' ' + path.basename(ev.tool_input.file_path) : ''); break;
    case 'Notification':
      // Bare ekte «venter på deg»-meldinger; ikke f.eks. «login successful».
      if (/permission|waiting|input|approve|needs your/i.test(ev.message || '')) { status = 'needs_human'; activity = ev.message; }
      else activity = ev.message || activity;
      break;
    case 'Stop': status = 'idle'; activity = 'Ferdig'; break;
    case 'SessionEnd': delete s.sessions[id]; saveState(); emit('session', { id, gone: true }); return;
  }
  s.sessions[id] = { ...prev, status, activity, updatedAt: new Date().toISOString() };
  saveState();
  emit('session', s.sessions[id]);
  if (ev.hook_event_name === 'Notification' && status === 'needs_human') logEvent({ agentId: id, kind: 'needs_human', text: `${name}: ${activity}` });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    // Honeypot: treffer noen en lokke-sti (/.env, /api/admin …) eller sender en decoy-verdi,
    // utløses rødt varsel + e-post. Svar troverdig-men-falskt så snokeren ikke skjønner de ble sett.
    if (checkRequest(req, url)) {
      const adminish = /admin|wp-login|wp-admin|phpmyadmin/i.test(p);
      res.writeHead(adminish ? 401 : 200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(adminish ? 'Unauthorized' : '# not found\n');
      return;
    }
    // Venteliste-sperre: innlogget, men ikke godkjent ennå → ingen tilgang til appens API.
    if (p.startsWith('/api/') && p !== '/api/waitlist' && p !== '/api/me') {
      const me = currentUser(req);
      if (me) {
        const acc = admit(me);
        if (acc === 'pending' || acc === 'denied') return json(res, 403, { waitlist: true, access: acc, user: me });
      }
    }
    if (p === '/api/all' && req.method === 'GET') return json(res, 200, snapshot(req));
    if (p === '/api/wiki' && req.method === 'GET') return json(res, 200, listWiki());

    if (p === '/api/stream') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write('retry: 2000\n\n');
      const send = (e) => res.write(`data: ${JSON.stringify(e)}\n\n`);
      const ping = setInterval(() => res.write(': ping\n\n'), 25000);
      bus.on('change', send);
      req.on('close', () => { clearInterval(ping); bus.off('change', send); });
      return;
    }

    // Verktøy og skills: innebygd (alltid på), konto (kobles til fra panelet) eller valgfri.
    // Ingen nøkler lagres her: «koblet til» er brukerens egen bekreftelse på at de har logget inn hos leverandøren.
    if (p === '/api/tools' && req.method === 'GET') {
      return json(res, 200, { teams: TEAMS, tools: listTools(), skills: listSkills().map((x) => ({ id: x.id, name: x.name, group: x.group, source: x.source, description: x.description })) });
    }
    // Se etter kontoer som alt er koblet til i Claude («claude mcp list»). Leser bare navn og status.
    if (p === '/api/tools/detect' && req.method === 'POST') {
      if (!isOwner(currentUser(req))) return json(res, 403, { error: 'Bare eieren kan se etter koblinger.' });
      const m = await detectMcp(true);
      return json(res, 200, { ok: m.ok, found: [...m.ids], tools: listTools() });
    }
    if (p === '/api/tools' && req.method === 'POST') {
      if (!isOwner(currentUser(req))) return json(res, 403, { error: 'Bare eieren kan koble verktøy til og fra.' });
      const b = await body(req);
      let saved;
      try { saved = setTool(String(b.id || ''), { on: b.on, linked: b.linked }); } catch (e) { return json(res, 400, { error: e.message }); }
      logEvent({ kind: 'info', text: `${saved.name}: ${saved.kind === 'konto' ? (saved.linked ? 'koblet til' : 'ikke koblet til') + ', ' : ''}${saved.on ? 'på' : 'av'}.` });
      return json(res, 200, { ok: true, tools: listTools() });
    }

    // Modell-kilder: Claude, GPT (Codex), Gemini, OpenCode. Ingen nøkler her — CLI-ene logger inn selv.
    // Modellstandarden: kraftigste modell planlegger og kontrollerer, Sonnet bygger.
    if (p === '/api/modelplan' && req.method === 'GET') return json(res, 200, modelPlanStatus());
    if (p === '/api/modelplan' && req.method === 'POST') {
      if (!isOwner(currentUser(req))) return json(res, 403, { error: 'Bare eieren kan endre modellstandarden.' });
      const b = await body(req);
      const st = setModelPlan(b.on !== false);
      logEvent({ kind: 'info', text: `Modellstandard ${st.on ? 'slått på' : 'slått av'}.` });
      return json(res, 200, st);
    }
    if (p === '/api/providers' && req.method === 'GET') return json(res, 200, { providers: await providersStatus() });
    if (p === '/api/providers' && req.method === 'POST') {
      const b = await body(req);
      const saved = setProvider(String(b.id || ''), { enabled: b.enabled, model: b.model, exclusive: !!b.exclusive });
      logEvent({ kind: 'info', text: `Modell-kilde «${b.id}» ${saved.enabled ? 'koblet på' : 'koblet av'}${b.exclusive ? ' (eksklusiv)' : ''}${saved.model ? ' (' + saved.model + ')' : ''}.` });
      return json(res, 200, { ok: true, providers: await providersStatus() });
    }

    if (p === '/api/hook' && req.method === 'POST') { onHook(await body(req)); return json(res, 200, { ok: true }); }

    // Innlogging (Google/GitHub OAuth). /auth/* håndteres i egen modul; svaret er sendt når den returnerer true.
    if (p.startsWith('/auth/')) { if (await handleAuth(req, res, p)) return; }
    if (p === '/api/me' && req.method === 'GET') {
      const me = currentUser(req);
      return json(res, 200, { user: me, access: me ? admit(me) : null });
    }

    // Godkjenn/avvis fra lenken i e-posten. Lenken (engangstoken) er fullmakten; GET viser bare en
    // bekreftelse, selve avgjørelsen skjer med POST så forhåndsvisning av lenken ikke godkjenner noen.
    if (p === '/access/decide') {
      const tok = url.searchParams.get('token') || (req.method === 'POST' ? new URLSearchParams(await bodyText(req)).get('token') : '');
      const u = byToken(tok);
      const d = url.searchParams.get('d') === 'deny' ? 'denied' : 'approved';
      const page = (msg) => { res.writeHead(u ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(`<!doctype html><meta charset="utf-8"><title>Maideon</title><body style="font:16px system-ui;background:#0b0d0c;color:#e8ece9;display:grid;place-items:center;min-height:100vh;margin:0"><div style="max-width:420px;padding:28px;border:1px solid #1f2a25;border-radius:14px;background:#111614">${msg}</div></body>`); };
      if (!u) return page('<p>Lenken er brukt eller utløpt. Åpne appen og se «Til godkjenning».</p>');
      const who = String(u.login || u.name || u.key).replace(/[&<>"]/g, '');
      if (req.method === 'POST') { decide(u.key, d, 'eier (e-postlenke)'); return page(`<p><b>${who}</b> er ${d === 'approved' ? 'godkjent og kommer inn neste gang siden lastes' : 'avvist'}.</p><p><a style="color:#3ee0b5" href="/app.html">Til appen →</a></p>`); }
      return page(`<p>${d === 'approved' ? 'Godkjenn' : 'Avvis'} <b>${who}</b>?</p><form method="post"><input type="hidden" name="token" value="${tok.replace(/[^a-f0-9]/g, '')}"><button style="background:${d === 'approved' ? '#3ee0b5' : '#e5484d'};border:0;border-radius:8px;padding:10px 18px;font-weight:600;cursor:pointer">${d === 'approved' ? 'Godkjenn' : 'Avvis'}</button></form>`);
    }

    // Eieren godkjenner nye brukere i appen.
    if (p === '/api/access' && req.method === 'GET') {
      if (!isOwner(currentUser(req))) return json(res, 403, { error: 'Bare eieren ser ventelista.' });
      return json(res, 200, { users: listAccess() });
    }
    // Til godkjenning: nye brukere (bare eieren) og funn i hukommelsen som venter (karantene/motsigelser).
    if (p === '/api/review' && req.method === 'GET') {
      const me = currentUser(req);
      const visible = new Set(seeds().projects.filter((pr) => canSee(req, pr)).map((pr) => pr.id));
      const memory = memoryReview(seeds().agents.map((a) => a.id))
        .filter((x) => (x.projectId ? visible.has(x.projectId) : isOwner(me)));
      return json(res, 200, { users: isOwner(me) ? listAccess().filter((u) => u.status === 'pending') : [], memory });
    }
    const memM = p.match(/^\/api\/memory\/([\w-]+)\/([\w-]+)$/);
    if (memM && req.method === 'POST') {
      const [, agentId, id] = memM;
      const item = memoryReview([agentId]).find((x) => x.id === id);
      if (!item) return json(res, 404, { error: 'Fant ikke funnet.' });
      const pr = item.projectId && seeds().projects.find((x) => x.id === item.projectId);
      if (pr ? !canSee(req, pr) : !isOwner(currentUser(req))) return json(res, 403, { error: 'Ikke ditt funn.' });
      const b = await body(req);
      if (!decideMemory(agentId, id, String(b.action || ''))) return json(res, 400, { error: 'Ukjent valg.' });
      logEvent({ agentId, kind: 'info', text: `Hukommelse: ${b.action} på «${String(item.summary).slice(0, 80)}».` });
      return json(res, 200, { ok: true });
    }
    const accM = p.match(/^\/api\/access\/([^/]+)$/);
    if (accM && req.method === 'POST') {
      if (!isOwner(currentUser(req))) return json(res, 403, { error: 'Bare eieren kan godkjenne.' });
      const key = decodeURIComponent(accM[1]);
      const b = await body(req);
      const u = decide(key, b.status, currentUser(req).login || 'eier');
      return u ? json(res, 200, { ok: true }) : json(res, 404, { error: 'Fant ikke brukeren.' });
    }

    // Venteliste for den offentlige appen: lagrer e-post + hvordan de fant oss.
    if (p === '/api/waitlist' && req.method === 'POST') {
      const b = await body(req);
      const email = String(b.email || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { error: 'Ugyldig e-post.' });
      const list = readJson('waitlist.json', []);
      if (!list.some((x) => String(x.email).toLowerCase() === email.toLowerCase())) {
        list.push({ email, how: String(b.how || '').slice(0, 500), at: new Date().toISOString() });
        saveJson('waitlist.json', list);
        logEvent({ kind: 'info', text: `Venteliste: ${email} meldte seg på.` });
        const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        mailOwner(`Maideon: ${email} vil på ventelista`, `<p><b>${e(email)}</b> meldte seg på ventelista.</p>${b.how ? `<p style="color:#666">Hvordan de fant oss: ${e(String(b.how).slice(0, 500))}</p>` : ''}<p style="color:#888;font-size:12px">${list.length} på lista totalt.</p>`)
          .catch((err) => logEvent({ kind: 'error', text: 'Venteliste-e-post feilet: ' + err.message }));
      }
      return json(res, 200, { ok: true, count: list.length });
    }

    let m;
    // Prosjekt-ruter: bare eieren når prosjektet.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\//))) {
      const pr = seeds().projects.find((x) => x.id === m[1]);
      if (pr && !canSee(req, pr)) return json(res, 404, { error: 'Fant ikke prosjektet.' });
    }

    // Motion graphics: videoene til et prosjekt som redigerbar spesifikasjon (lib/motion.mjs).
    // «_maideon» er Maideons egne eksempelvideoer, laget med de fire skillene.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/motion(?:\/([\w-]+)(\/reset)?)?$/))) {
      const pr = m[1] === SHOWCASE ? null : seeds().projects.find((x) => x.id === m[1]);
      if (m[1] !== SHOWCASE && !pr) return json(res, 404, { error: 'Fant ikke prosjektet.' });
      try {
        if (req.method === 'GET' && !m[2]) return json(res, 200, { styles: STYLES, ...listMotion(pr), film: pr ? filmStatus(pr.id) : null });
        if (req.method === 'PUT' && m[2] && !m[3]) {
          const b = await body(req);
          const v = saveVideo(pr, { ...b, id: m[2] });
          logEvent({ kind: 'info', text: `Motion: «${v.title}» lagret for ${pr ? pr.name : 'Maideon'}.` });
          return json(res, 200, { video: v });
        }
        if (req.method === 'POST' && m[2] && m[3]) return json(res, 200, { video: resetVideo(pr, m[2]) });
        if (req.method === 'DELETE' && m[2] && !m[3]) { const gone = listMotion(pr).videos.find((v) => v.id === m[2]); deleteVideo(pr, m[2]); if (pr && gone?.film) filmDeleted(pr.id, gone.style); return json(res, 200, { ok: true }); }
      } catch (err) { return json(res, 400, { error: err.message }); }
      return json(res, 405, { error: 'Ikke støttet.' });
    }

    // Bestill ekte filmer: { styles: ['brag', …], wish, format }. DELETE tar en film ut av køen.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/film(?:\/([\w-]+))?$/))) {
      const pr = seeds().projects.find((x) => x.id === m[1]);
      if (!pr) return json(res, 404, { error: 'Fant ikke prosjektet.' });
      try {
        if (req.method === 'POST' && !m[2]) { const b = await body(req); return json(res, 200, { ordered: orderFilms(pr, { styles: b.styles, wish: b.wish, format: b.format }), film: filmStatus(pr.id) }); }
        if (req.method === 'DELETE' && m[2]) { cancelFilm(pr.id, m[2]); return json(res, 200, { film: filmStatus(pr.id) }); }
      } catch (err) { return json(res, 400, { error: err.message }); }
      return json(res, 405, { error: 'Ikke støttet.' });
    }

    // Kontekstkildene til et prosjekt, med tillitsnivå (vises i playbook-popupen).
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/context$/)) && req.method === 'GET') {
      const pr = seeds().projects.find((x) => x.id === m[1]);
      if (!pr) return json(res, 404, { error: 'Fant ikke prosjektet.' });
      ensureContext(pr);
      return json(res, 200, { files: listContext(pr).map(({ kind, file, trust }) => ({ kind, file, trust })) });
    }
    if (p === '/api/honeypot/clear' && req.method === 'POST') {
      const s = getState(); if (s.honeypot) { s.honeypot.tripped = false; saveState(); }
      return json(res, 200, { ok: true });
    }

    // GitHub via gh-CLI: status, innlogging (device-flyt), repoer, import og kloning.
    if (p === '/api/github' && req.method === 'GET') return json(res, 200, await ghLoginStatus());
    if (p === '/api/github/connect' && req.method === 'POST') {
      const r = await ghLoginStart();
      if (r.loggedIn) {
        const acc = admit(r.user);
        if (acc === 'owner' || acc === 'approved') claimLegacy(r.user);
        const cookie = createSession(r.user);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Set-Cookie': cookie });
        return res.end(JSON.stringify({ loggedIn: true, user: r.user, access: acc }));
      }
      return json(res, r.error ? 400 : 200, r);
    }
    if (p === '/api/github/repos' && req.method === 'GET') {
      const me = currentUser(req);
      if (!me || me.provider !== 'github') return json(res, 200, { loggedIn: false, repos: [] });
      const r = await ghRepos(url.searchParams.get('fresh') === '1');
      const mine = seeds().projects.filter((pr) => canSee(req, pr));
      const linked = new Map(mine.filter((pr) => pr.repo?.owner && pr.repo?.name).map((pr) => [`${pr.repo.owner}/${pr.repo.name}`.toLowerCase(), pr.id]));
      return json(res, 200, { ...r, repos: (r.repos || []).map((x) => ({ ...x, projectId: linked.get(x.full.toLowerCase()) || null })) });
    }
    if (p === '/api/projects' && req.method === 'POST') {
      const b = await body(req);
      const name = String(b.name || '').trim();
      if (!name) return json(res, 400, { error: 'Gi prosjektet et navn.' });
      return json(res, 200, { project: createProject(req, { name, goal: String(b.goal || ''), template: b.template }) });
    }
    if (p === '/api/projects/import' && req.method === 'POST') {
      const me = currentUser(req);
      if (!me || me.provider !== 'github') return json(res, 401, { error: 'Koble til GitHub først.' });
      const b = await body(req);
      const r = await ghRepos();
      const repo = (r.repos || []).find((x) => x.full.toLowerCase() === String(b.full || '').toLowerCase());
      if (!repo) return json(res, 404, { error: 'Fant ikke repoet på kontoen din.' });
      const localPath = repo.localPath || '';
      return json(res, 200, { project: createProject(req, { name: repo.name, goal: repo.description, template: localPath ? guessTemplate(localPath) : (b.template || 'web-cloudflare'), repo, localPath }) });
    }
    // Lokale mapper: list det som ser ut som prosjekter, legg til en mappe, last den opp til GitHub.
    if (p === '/api/local/folders' && req.method === 'GET') {
      const mine = new Set(seeds().projects.filter((pr) => canSee(req, pr) && pr.path).map((pr) => path.resolve(pr.path).toLowerCase()));
      return json(res, 200, { folders: localFolders().filter((f) => !mine.has(path.resolve(f.path).toLowerCase())) });
    }
    if (p === '/api/projects/local' && req.method === 'POST') {
      const b = await body(req);
      const dir = path.resolve(String(b.path || '').trim().replace(/^["']|["']$/g, ''));
      if (!b.path || !fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return json(res, 400, { error: 'Fant ikke mappa. Lim inn hele stien, f.eks. C:\\Users\\deg\\Prosjekter\\min-app' });
      if (path.resolve(dir) === path.resolve(ROOT)) return json(res, 400, { error: 'Det er Maideon selv.' });
      const taken = seeds().projects.find((pr) => canSee(req, pr) && pr.path && path.resolve(pr.path).toLowerCase() === dir.toLowerCase());
      if (taken) return json(res, 200, { project: taken });
      const remote = readRemote(dir);
      const repo = remote ? { full: remote, private: true, url: `https://github.com/${remote}` } : null;
      return json(res, 200, { project: createProject(req, { name: b.name || path.basename(dir), goal: '', template: guessTemplate(dir), repo, localPath: dir }) });
    }
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/publish$/)) && req.method === 'POST') {
      const me = currentUser(req);
      if (!me || me.provider !== 'github') return json(res, 401, { error: 'Koble til GitHub først.' });
      const projects = seeds().projects;
      const pr = projects.find((x) => x.id === m[1]);
      if (!pr?.path) return json(res, 400, { error: 'Prosjektet har ingen lokal mappe.' });
      try {
        const r = await ghPublish(pr.path, pr.id);
        pr.repo = { provider: 'github', owner: r.full.split('/')[0], name: r.full.split('/')[1], private: true, url: r.url, state: 'linked' };
        const st = pr.pipeline?.steps?.find((x) => x.id === 'repo'); if (st) st.state = 'done';
        saveJson('projects.json', projects);
        logEvent({ kind: 'info', text: `${pr.name} lastet opp til GitHub (${r.full}, privat).` });
        return json(res, 200, { repo: pr.repo });
      } catch (e) { return json(res, 400, { error: e.message }); }
    }
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/clone$/)) && req.method === 'POST') {
      const projects = seeds().projects;
      const pr = projects.find((x) => x.id === m[1]);
      if (!pr?.repo?.owner || !pr?.repo?.name) return json(res, 400, { error: 'Prosjektet har ikke noe GitHub-repo.' });
      if (pr.path && fs.existsSync(pr.path)) return json(res, 200, { path: pr.path });
      try {
        const dest = await ghClone(`${pr.repo.owner}/${pr.repo.name}`);
        pr.path = dest;
        const sc = pr.pipeline?.steps?.find((x) => x.id === 'scaffold'); if (sc) sc.state = 'done';
        saveJson('projects.json', projects);
        logEvent({ kind: 'info', text: `Klonet ${pr.repo.owner}/${pr.repo.name} til ${dest}.` });
        return json(res, 200, { path: dest });
      } catch (e) { return json(res, 400, { error: e.message }); }
    }
    // Chat mot prosjektet: meldingen lagres i en tråd og går til resepsjonen, som sender den til riktig rolle.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/chat$/))) {
      const pr = seeds().projects.find((x) => x.id === m[1]);
      if (!pr) return json(res, 404, { error: 'Fant ikke prosjektet.' });
      if (req.method === 'GET') return json(res, 200, { threads: listThreads(pr.id) });
      if (req.method === 'POST') {
        const b = await body(req);
        const text = String(b.text || '').trim();
        if (b.delete) return json(res, 200, { ok: deleteThread(pr.id, String(b.delete)), threads: listThreads(pr.id) });
        let thread = listThreads(pr.id).find((t) => t.id === b.threadId);
        if (!thread) thread = newThread(pr.id, text);
        if (!text) return json(res, 200, { thread, threads: listThreads(pr.id) });
        addMessage(pr.id, thread.id, { role: 'user', text, by: currentUser(req)?.login || '' });
        try {
          runAgent('resepsjon', { task: text, reason: 'chat', project: pr.id, chat: { projectId: pr.id, threadId: thread.id } });
        } catch (e) {
          addMessage(pr.id, thread.id, { role: 'system', status: 'error', text: 'Meldingen er lagret, men agenten kunne ikke starte nå: ' + e.message });
        }
        return json(res, 200, { thread: listThreads(pr.id).find((t) => t.id === thread.id), threads: listThreads(pr.id) });
      }
    }
    if ((m = p.match(/^\/api\/agents\/([\w-]+)\/run$/)) && req.method === 'POST') {
      const b = await body(req);
      return json(res, 200, runAgent(m[1], { task: b.task, reason: 'manuell', project: b.project || null }));
    }
    if ((m = p.match(/^\/api\/agents\/([\w-]+)\/stop$/)) && req.method === 'POST') {
      stopAgent(m[1]); return json(res, 200, { ok: true });
    }
    if (p === '/api/tokenfreeze/clear' && req.method === 'POST') {
      clearTokenFreeze(); return json(res, 200, { ok: true, tokenFreeze: tokenFreezeStatus() });
    }
    if (p === '/api/honeypot/ack' && req.method === 'POST') {
      return json(res, 200, { ok: true, honeypot: ackHoneypot() });
    }
    if (p === '/api/budget' && req.method === 'POST') {
      const b = await body(req);
      return json(res, 200, { ok: true, budget: b.reset ? resetBudget() : setBudget(b.capUsd) });
    }
    if (p === '/api/nightmode' && req.method === 'POST') {
      const b = await body(req);
      return json(res, 200, { ok: true, night: setNightMode(!!b.on, b.max ?? null) });
    }
    if ((m = p.match(/^\/api\/agents\/([\w-]+)\/ungrant$/)) && req.method === 'POST') {
      const s = getState();
      if (s.grants[m[1]]) { delete s.grants[m[1]]; saveState(); logEvent({ agentId: m[1], kind: 'info', text: 'Maideon-tillatelsen ble trukket tilbake.' }); emit('agent', { id: m[1] }); }
      return json(res, 200, { ok: true });
    }
    // «Gi tillatelse»-knappen i chatten: TRYM (ikke agenten selv) gir en menneske-gitt Maideon-
    // tillatelse og lar driveren ta steget på nytt. Agenten gir aldri seg selv lov.
    if ((m = p.match(/^\/api\/agents\/([\w-]+)\/grant$/)) && req.method === 'POST') {
      const s = getState();
      const agent = seeds().agents.find((a) => a.id === m[1]);
      if (!agent) return json(res, 404, { error: 'Ukjent agent' });
      const b = await body(req);
      s.grants[m[1]] = { level: b.level === 'full' ? 'full' : 'basic', at: new Date().toISOString(), by: 'Trym (chat)' };
      if (s.agentState[m[1]]?.status === 'needs_human') s.agentState[m[1]].status = 'idle';
      saveState();
      logEvent({ agentId: m[1], kind: 'grant', text: `Maideon ga ${agent.name} ${s.grants[m[1]].level === 'full' ? 'full tillatelse (også penger/uopprettelig)' : 'tillatelse til å handle uten å spørre'} — gitt fra chatten.` });
      emit('agent', { id: m[1] });
      let started = false;
      if (b.project && b.rerun !== false) { try { await runDriver(b.project, { dry: false }); started = true; } catch (e) { logEvent({ agentId: m[1], kind: 'error', text: e.message }); } }
      return json(res, 200, { ok: true, grant: s.grants[m[1]], started });
    }
    if ((m = p.match(/^\/api\/agents\/([\w-]+)\/toggle$/)) && req.method === 'POST') {
      const agents = seeds().agents;
      const a = agents.find((x) => x.id === m[1]);
      if (!a) return json(res, 404, { error: 'Ukjent agent' });
      a.enabled = !a.enabled;
      saveAgents(agents);
      emit('agents', {});
      return json(res, 200, { enabled: a.enabled });
    }
    if ((m = p.match(/^\/api\/inbox\/([\w-]+)\/(answer|dismiss)$/)) && req.method === 'POST') {
      const s = getState();
      const q = s.inbox.find((x) => x.id === m[1]);
      if (!q) return json(res, 404, { error: 'Fant ikke spørsmålet' });
      const b = await body(req);
      q.status = m[2] === 'answer' ? 'answered' : 'dismissed';
      q.answer = b.answer || '';
      q.answeredAt = new Date().toISOString();
      if (q.agentId && s.agentState[q.agentId]?.status === 'needs_human') s.agentState[q.agentId].status = 'idle';
      saveState();
      emit('inbox', q);
      if (b.rerun && q.agentId && !isRunning(q.agentId) && seeds().agents.some((a) => a.id === q.agentId)) {
        runAgent(q.agentId, { reason: 'svar fra Trym', project: q.projectId || null });
      }
      return json(res, 200, q);
    }
    if ((m = p.match(/^\/api\/dev\/([\w-]+)\/(start|stop)$/)) && req.method === 'POST') {
      if (m[2] === 'start') startDev(m[1]); else stopDev(m[1]);
      return json(res, 200, devStatus()[m[1]] || {});
    }
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/testpack$/)) && req.method === 'POST') {
      const b = await body(req);
      const pack = makeTestPack(m[1]);
      if (b.start !== false) { try { startDev(m[1]); } catch { /* dev-start er valgfritt */ } }
      logEvent({ kind: 'info', text: `Testpakke laget for ${m[1]}: ${pack.files.length} filer i _maideon-test/` });
      return json(res, 200, pack);
    }
    // A1: prosjekt-tråd — hvert prosjekts «egen sesjon» = dets samlede kjøringer, notater og
    // fase-status ett sted. Ikke en ekte Claude Code-app-sesjon (standalone-server kan ikke
    // spawne sånne), men en navngitt, vedvarende tråd per prosjekt i dashbordet.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/thread$/)) && req.method === 'GET') {
      const s = getState();
      const project = seeds().projects.find((x) => x.id === m[1]);
      if (!project) return json(res, 404, { error: 'ukjent prosjekt' });
      const runs = s.runs.filter((r) => r.project === m[1]).slice(-80).reverse();
      return json(res, 200, {
        project: { id: project.id, name: project.name, kind: project.kind, path: project.path || '' },
        notes: s.projectNotes[m[1]] || null,
        standards: s.standards[m[1]] || {},
        runs, dev: devStatus()[m[1]] || null
      });
    }
    // Doctoren: les ekte status og kryss av løype-steg. Hele parken, eller ett prosjekt.
    if (p === '/api/doctor' && req.method === 'POST') {
      return json(res, 200, await runDoctor(null));
    }
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/doctor$/)) && req.method === 'POST') {
      return json(res, 200, await runDoctor(m[1]));
    }
    // Driveren: gå løypa for ett prosjekt — start neste arbeids-steg, legg sperrer i innboks.
    // {dry:true} regner ut planen uten å starte noe.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/driver$/)) && req.method === 'POST') {
      const b = await body(req);
      return json(res, 200, await runDriver(m[1], { dry: !!b.dry }));
    }
    // Standard-avhuking: Trym skrur en standard på (relevant) eller av (na) for ett prosjekt.
    // Lagres i projects.json (project.standards) — samme felt runner/doctor/driver alt leser.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/standards$/)) && req.method === 'POST') {
      const b = await body(req);
      const sid = String(b.id || '');
      const st = b.state;
      if (!['relevant', 'na'].includes(st)) return json(res, 400, { error: "state må være 'relevant' eller 'na'" });
      if (!seeds().standards.some((x) => x.id === sid)) return json(res, 400, { error: 'ukjent standard: ' + sid });
      const projects = seeds().projects;
      const proj = projects.find((x) => x.id === m[1]);
      if (!proj) return json(res, 404, { error: 'ukjent prosjekt' });
      proj.standards = proj.standards || {};
      proj.standards[sid] = st;
      saveJson('projects.json', projects);
      // Settes den til 'na', speil det i status-visningen med en gang.
      if (st === 'na') {
        const s = getState();
        (s.standards[m[1]] || (s.standards[m[1]] = {}))[sid] = { status: 'na', note: 'Slått av av deg', at: new Date().toISOString(), by: 'Trym' };
        saveState();
      }
      logEvent({ kind: 'info', text: `Standard «${sid}» satt til ${st} for ${proj.name}.` });
      emit('project', { id: m[1], standards: proj.standards });
      return json(res, 200, { ok: true, id: sid, state: st, standards: proj.standards });
    }
    // Previews: serve ett bilde som rå bytes (må stå FØR den generelle previews-GET-en).
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/previews\/([\w-]+)$/)) && req.method === 'GET') {
      const hit = previewFile(m[1], m[2]);
      if (!hit) return json(res, 404, { error: 'ukjent bilde' });
      const buf = fs.readFileSync(hit.path);
      res.writeHead(200, { 'Content-Type': PREVIEW_MIME[hit.ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      return res.end(buf);
    }
    // Previews: liste for ett prosjekt.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/previews$/)) && req.method === 'GET') {
      if (!seeds().projects.some((x) => x.id === m[1])) return json(res, 404, { error: 'ukjent prosjekt' });
      return json(res, 200, { previews: previewsSnapshot([m[1]])[m[1]] || { current: [], reference: null } });
    }
    // Previews: legg til ett bilde.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/previews$/)) && req.method === 'POST') {
      if (!seeds().projects.some((x) => x.id === m[1])) return json(res, 404, { error: 'ukjent prosjekt' });
      const b = await bodyBig(req);
      try { addPreview(m[1], { dataUrl: b.dataUrl, label: b.label }); return json(res, 200, { ok: true, previews: previewsSnapshot([m[1]])[m[1]] }); }
      catch (e) { return json(res, 400, { error: String(e.message || e) }); }
    }
    // Previews: nytt design (slett gamle, behold 1 referanse).
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/previews\/redesign$/)) && req.method === 'POST') {
      if (!seeds().projects.some((x) => x.id === m[1])) return json(res, 404, { error: 'ukjent prosjekt' });
      const b = await bodyBig(req);
      try { redesignPreviews(m[1], Array.isArray(b.images) ? b.images : []); return json(res, 200, { ok: true, previews: previewsSnapshot([m[1]])[m[1]] }); }
      catch (e) { return json(res, 400, { error: String(e.message || e) }); }
    }
    // Previews: tøm alt.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/previews\/clear$/)) && req.method === 'POST') {
      if (!seeds().projects.some((x) => x.id === m[1])) return json(res, 404, { error: 'ukjent prosjekt' });
      clearPreviews(m[1]);
      return json(res, 200, { ok: true });
    }
    // Launch-gate: portstatus for et prosjekt (ready + hver kvittering).
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/gate$/)) && req.method === 'GET') {
      if (!seeds().projects.some((x) => x.id === m[1])) return json(res, 404, { error: 'ukjent prosjekt' });
      return json(res, 200, { gate: launchGate(m[1]), required: GATE_REQUIRED });
    }
    // Registrer en kvittering (agentene kaller denne når de er ferdige).
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/receipt$/)) && req.method === 'POST') {
      if (!seeds().projects.some((x) => x.id === m[1])) return json(res, 404, { error: 'ukjent prosjekt' });
      const b = await body(req);
      try {
        const rec = recordReceipt(m[1], String(b.kind || ''), { status: b.status, detail: b.detail, log: b.log, by: b.by });
        return json(res, 200, { ok: true, receipt: rec, gate: launchGate(m[1]) });
      } catch (e) {
        return json(res, 400, { error: String(e.message || e) });
      }
    }
    // PORTEN: prøv å merke prosjektet klart til lansering. Koden NEKTER uten alle kvitteringer.
    if ((m = p.match(/^\/api\/projects\/([\w-]+)\/launch-ready$/)) && req.method === 'POST') {
      const projects = seeds().projects;
      const proj = projects.find((x) => x.id === m[1]);
      if (!proj) return json(res, 404, { error: 'ukjent prosjekt' });
      const gate = launchGate(m[1]);
      if (!gate.ready) {
        logEvent({ kind: 'gate', text: `Lansering NEKTET for ${proj.name}: mangler ${gate.missing.concat(gate.failing).join(', ') || 'kvitteringer'}.` });
        return json(res, 409, { ok: false, error: 'Porten nekter: kvittering mangler eller feilet.', gate });
      }
      proj.launchReady = true;
      proj.launchReadyAt = new Date().toISOString();
      saveJson('projects.json', projects);
      logEvent({ kind: 'gate', text: `${proj.name} merket KLART til lansering — alle kvitteringer bestått.` });
      emit('project', { id: m[1], launchReady: true });
      return json(res, 200, { ok: true, launchReady: true, gate });
    }
    if (p === '/api/mail/test' && req.method === 'POST') {
      await sendMail({ subject: 'Test fra Maideon 2.0', html: '<p>E-posten fungerer. Agentene kan nå skrive til deg.</p>' });
      logEvent({ kind: 'mail', text: 'Test-e-post sendt.' });
      return json(res, 200, { ok: true });
    }

    // Statiske filer — no-store så nettleseren alltid henter friskt (slipper hard-refresh).
    let file = path.normalize(path.join(PUBLIC, p === '/' ? 'index.html' : p));
    if (!file.startsWith(PUBLIC)) return json(res, 403, { error: 'Nei' });
    const ext = path.extname(p);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      // Filer med endelse (bilde, video …) som mangler → 404, ikke forsiden.
      if (ext && ext !== '.html') { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Finnes ikke'); }
      file = path.join(PUBLIC, 'index.html');
    }
    // Video: støtt Range så nettleseren kan spole og starte raskt.
    if (/\.(mp4|webm)$/i.test(file)) {
      const size = fs.statSync(file).size;
      const rm = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      if (rm) {
        const start = rm[1] ? Number(rm[1]) : Math.max(0, size - Number(rm[2]));
        const end = rm[1] && rm[2] ? Math.min(Number(rm[2]), size - 1) : size - 1;
        if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
        res.writeHead(206, { 'Content-Type': MIME[path.extname(file)], 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'public, max-age=3600' });
        return fs.createReadStream(file, { start, end }).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)], 'Accept-Ranges': 'bytes', 'Content-Length': size, 'Cache-Control': 'public, max-age=3600' });
      return fs.createReadStream(file).pipe(res);
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store, max-age=0'
    });
    fs.createReadStream(file).pipe(res);
  } catch (err) {
    json(res, 400, { error: err.message });
  }
});

// Bakgrunnsjobber (planlegger, e-post, innboks, opprydding) kjøres BARE av instansen
// som faktisk eier porten — se server.listen nederst. Slik kan to serverkopier aldri
// kjøre hver sin planlegger mot samme data/state.json og drepe hverandres agenter.
function startBackgroundJobs() {
  // Agenter som sto i «working» da serveren ble stoppet, er ikke lenger i gang.
  for (const [id, st] of Object.entries(getState().agentState)) {
    if (st.status === 'working') getState().agentState[id] = { ...st, status: 'idle', activity: '' };
  }
  // Fjern med en gang økter som ikke hører hjemme i Maideon (fra før avskillingen).
  for (const [id, sess] of Object.entries(getState().sessions)) {
    if (!sessionAllowed(sess.cwd)) { delete getState().sessions[id]; emit('session', { id, gone: true }); }
  }
  saveState();

  // Økter fra hooks som har vært stille i 30 min forsvinner fra verdenen.
  setInterval(() => {
    const s = getState();
    for (const [id, sess] of Object.entries(s.sessions)) {
      // Stille i 30 min, ELLER en økt som ikke hører hjemme i Maideon (utenfor prosjektene våre) → fjern.
      if (Date.now() - Date.parse(sess.updatedAt) > 30 * 60e3 || !sessionAllowed(sess.cwd)) { delete s.sessions[id]; emit('session', { id, gone: true }); }
    }
    saveState();
  }, 60e3);

  // Brag er standard: lages når prosjektet er bygget. Samme tikk driver filmkøen.
  setInterval(tickFilms, 60e3);
  setTimeout(tickFilms, 15e3);

  setInterval(tickScheduler, 30e3);
  setTimeout(tickScheduler, 5e3);

  // Natt-modus: tikker ett og ett research-oppdrag når den er PÅ (no-op ellers).
  // Arm den ved oppstart med miljøvariabel MAIDEON_NIGHT=1 (Trym velger det bevisst).
  if (process.env.MAIDEON_NIGHT === '1') { try { setNightMode(true, process.env.MAIDEON_NIGHT_MAX ? Number(process.env.MAIDEON_NIGHT_MAX) : null); } catch { /* ignorer */ } }
  setInterval(tickNight, 60e3);
  setTimeout(tickNight, 20e3);

  setInterval(pollMailReplies, 60e3);
  setTimeout(pollMailReplies, 12e3);
  setInterval(pollInbound, 60e3);
  setTimeout(pollInbound, 18e3);

  // Token-vakt → lokal modell: når tokenene er frosset, hold den lokale reserve-modellen
  // oppe og varm. No-op når tokenene ikke er frosset (sjekker bare en flagg-status).
  setTimeout(() => detectOllama(), 8e3);
  setInterval(() => { tickLocalModel(tokenFreezeStatus().frozen); }, 60e3);
}

// To-veis e-post: les svar fra innboksen og koble dem til åpne spørsmål.
// Et svar på varselet (emnet har [#id]) blir lagret og kjører agenten videre —
// akkurat som å svare i Innboksen i Maideon.
// La Postmannen reise seg og gå til posten mens han håndterer e-post,
// så det synes i verdenen. Går tilbake til ro etter noen sekunder.
let postmanRest = null;
function postmanWorks(activity) {
  const mail = seeds().agents.find((a) => a.kind === 'mail');
  if (!mail || isRunning(mail.id)) return;
  setAgentState(mail.id, { status: 'working', activity });
  clearTimeout(postmanRest);
  postmanRest = setTimeout(() => {
    if (!isRunning(mail.id) && getState().agentState[mail.id]?.status === 'working') {
      setAgentState(mail.id, { status: 'idle', activity: '' });
    }
  }, 7000);
}

let mailPollBusy = false;
let mailPollLastErr = '';
async function pollMailReplies() {
  if (mailPollBusy || process.env.MAIDEON_MAIL_REPLIES === '0') return;
  if (!mailStatus().loggedIn) return;
  const s = getState();
  const open = s.inbox.filter((q) => q.status === 'open');
  if (!open.length) return;
  mailPollBusy = true;
  try {
    const msgs = await readReplies();
    mailPollLastErr = '';
    const mine = (process.env.MAIDEON_MAIL_TO || '').toLowerCase();
    for (const q of open) {
      const tag = `[#${q.id}]`;
      const m = msgs.find((x) =>
        x.subject.includes(tag) &&
        Date.parse(x.receivedAt) > Date.parse(q.at) &&
        (!mine || x.from === mine) &&
        x.text);
      if (!m) continue;
      postmanWorks('leser svaret ditt …');
      q.status = 'answered';
      q.answer = m.text;
      q.answeredAt = new Date().toISOString();
      q.via = 'e-post';
      if (q.agentId && s.agentState[q.agentId]?.status === 'needs_human') s.agentState[q.agentId].status = 'idle';
      saveState();
      emit('inbox', q);
      logEvent({ agentId: q.agentId || undefined, kind: 'mail', text: `Postmannen leste svaret ditt på e-post: «${m.text.slice(0, 70)}»` });
      if (q.agentId && !isRunning(q.agentId) && seeds().agents.some((a) => a.id === q.agentId)) {
        try { runAgent(q.agentId, { reason: 'svar på e-post' }); } catch { /* logges av runner */ }
      }
    }
  } catch (e) {
    // Ikke spam loggen: meld bare når feilen endrer seg (f.eks. mangler Mail.Read ennå).
    if (e.message !== mailPollLastErr) { mailPollLastErr = e.message; logEvent({ kind: 'error', text: 'Kunne ikke lese e-postsvar: ' + e.message + ' (har du gitt Mail.Read og kjørt mail:login på nytt?)' }); }
  } finally {
    mailPollBusy = false;
  }
}
// (Pollerne for e-post og innkommende kommandoer startes i startBackgroundJobs,
//  slik at bare porteieren kjører dem.)

// Ikke la Expo og tunnelen leve videre når Maideon stoppes.
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => { stopAllDev(); setTimeout(() => process.exit(0), 300); });
process.on('exit', stopAllDev);

// Éninstans-vakt: får vi ikke porten, kjører det allerede en Maideon-server.
// Avslutt STRAKS (før noen bakgrunnsjobb rekker å starte) så vi aldri får to
// planleggere som slåss om samme state.json.
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} er allerede i bruk — en Maideon-server kjører fra før. Avslutter denne kopien (ingen planlegger startet).`);
    process.exit(0);
  }
  throw e;
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Maideon 2.0 kjører på http://localhost:${PORT}`);
  startBackgroundJobs(); // kun porteieren kjører planlegger, e-post og opprydding
});

// Amind 2.0 — server. Ingen avhengigheter: node server.mjs
// Lytter bare på 127.0.0.1, så ingen andre på nettet når den.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, WIKI, loadEnv, bus, getState, saveState, seeds, saveAgents, saveJson, readJson, setAgentState, logEvent, emit
} from './lib/store.mjs';
import { runAgent, stopAgent, isRunning, tickScheduler, tokenFreezeStatus, clearTokenFreeze, budgetStatus, setBudget, resetBudget, tickNight, nightStatus, setNightMode } from './lib/runner.mjs';
import { mailStatus, sendMail, readReplies } from './lib/mail.mjs';
import { devStatus, startDev, stopDev, stopAllDev } from './lib/devserver.mjs';
import { pollInbound, inboundStatus } from './lib/inbound.mjs';
import { runDoctor } from './lib/doctor.mjs';
import { runDriver } from './lib/driver.mjs';
import { tickLocalModel, localModelStatus, detectOllama } from './lib/localmodel.mjs';
import { handleAuth, currentUser } from './lib/auth.mjs';

loadEnv();
const PORT = Number(process.env.AMIND_PORT || 4310);
const PUBLIC = path.join(ROOT, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon' };

function json(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function body(req) {
  let raw = '';
  for await (const c of req) { raw += c; if (raw.length > 1e6) break; }
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}

function snapshot() {
  const s = getState();
  const sd = seeds();
  return {
    ...sd,
    agents: sd.agents.map((a) => ({ ...a, state: { status: 'idle', ...s.agentState[a.id], running: isRunning(a.id) } })),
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
    budget: budgetStatus(),
    night: nightStatus(),
    localModel: localModelStatus(),
    now: new Date().toISOString()
  };
}

// Test-pakke: samler alt Trym trenger for å teste ett prosjekt i én mappe (_amind-test)
// inne i prosjektet — rapportene (wiki, QA, launch), en samlerapport og start-kommandoen.
function makeTestPack(id) {
  const project = seeds().projects.find((p) => p.id === id);
  if (!project || !project.path || !fs.existsSync(project.path)) throw new Error('Prosjektet har ingen mappe på disk ennå.');
  const dir = path.join(project.path, '_amind-test');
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
    `Samlet av Amind ${new Date().toLocaleString('no')}. Alt for å teste prosjektet ett sted.`, '',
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

// Amind er avskilt: bare økter som jobber I Amind eller et av VÅRE registrerte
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
  // Hold Amind avskilt: ignorer økter utenfor Amind og de registrerte prosjektene.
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
    if (p === '/api/all' && req.method === 'GET') return json(res, 200, snapshot());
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

    if (p === '/api/hook' && req.method === 'POST') { onHook(await body(req)); return json(res, 200, { ok: true }); }

    // Innlogging (Google/GitHub OAuth). /auth/* håndteres i egen modul; svaret er sendt når den returnerer true.
    if (p.startsWith('/auth/')) { if (await handleAuth(req, res, p)) return; }
    if (p === '/api/me' && req.method === 'GET') return json(res, 200, { user: currentUser(req) });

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
      }
      return json(res, 200, { ok: true, count: list.length });
    }

    let m;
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
      if (s.grants[m[1]]) { delete s.grants[m[1]]; saveState(); logEvent({ agentId: m[1], kind: 'info', text: 'Amind-tillatelsen ble trukket tilbake.' }); emit('agent', { id: m[1] }); }
      return json(res, 200, { ok: true });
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
      logEvent({ kind: 'info', text: `Testpakke laget for ${m[1]}: ${pack.files.length} filer i _amind-test/` });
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
    if (p === '/api/mail/test' && req.method === 'POST') {
      await sendMail({ subject: 'Test fra Amind 2.0', html: '<p>E-posten fungerer. Agentene kan nå skrive til deg.</p>' });
      logEvent({ kind: 'mail', text: 'Test-e-post sendt.' });
      return json(res, 200, { ok: true });
    }

    // Statiske filer — no-store så nettleseren alltid henter friskt (slipper hard-refresh).
    let file = path.normalize(path.join(PUBLIC, p === '/' ? 'index.html' : p));
    if (!file.startsWith(PUBLIC)) return json(res, 403, { error: 'Nei' });
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(PUBLIC, 'index.html');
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
  // Fjern med en gang økter som ikke hører hjemme i Amind (fra før avskillingen).
  for (const [id, sess] of Object.entries(getState().sessions)) {
    if (!sessionAllowed(sess.cwd)) { delete getState().sessions[id]; emit('session', { id, gone: true }); }
  }
  saveState();

  // Økter fra hooks som har vært stille i 30 min forsvinner fra verdenen.
  setInterval(() => {
    const s = getState();
    for (const [id, sess] of Object.entries(s.sessions)) {
      // Stille i 30 min, ELLER en økt som ikke hører hjemme i Amind (utenfor prosjektene våre) → fjern.
      if (Date.now() - Date.parse(sess.updatedAt) > 30 * 60e3 || !sessionAllowed(sess.cwd)) { delete s.sessions[id]; emit('session', { id, gone: true }); }
    }
    saveState();
  }, 60e3);

  setInterval(tickScheduler, 30e3);
  setTimeout(tickScheduler, 5e3);

  // Natt-modus: tikker ett og ett research-oppdrag når den er PÅ (no-op ellers).
  // Arm den ved oppstart med miljøvariabel AMIND_NIGHT=1 (Trym velger det bevisst).
  if (process.env.AMIND_NIGHT === '1') { try { setNightMode(true, process.env.AMIND_NIGHT_MAX ? Number(process.env.AMIND_NIGHT_MAX) : null); } catch { /* ignorer */ } }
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
// akkurat som å svare i Innboksen i Amind.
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
  if (mailPollBusy || process.env.AMIND_MAIL_REPLIES === '0') return;
  if (!mailStatus().loggedIn) return;
  const s = getState();
  const open = s.inbox.filter((q) => q.status === 'open');
  if (!open.length) return;
  mailPollBusy = true;
  try {
    const msgs = await readReplies();
    mailPollLastErr = '';
    const mine = (process.env.AMIND_MAIL_TO || '').toLowerCase();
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

// Ikke la Expo og tunnelen leve videre når Amind stoppes.
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => { stopAllDev(); setTimeout(() => process.exit(0), 300); });
process.on('exit', stopAllDev);

// Éninstans-vakt: får vi ikke porten, kjører det allerede en Amind-server.
// Avslutt STRAKS (før noen bakgrunnsjobb rekker å starte) så vi aldri får to
// planleggere som slåss om samme state.json.
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} er allerede i bruk — en Amind-server kjører fra før. Avslutter denne kopien (ingen planlegger startet).`);
    process.exit(0);
  }
  throw e;
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Amind 2.0 kjører på http://localhost:${PORT}`);
  startBackgroundJobs(); // kun porteieren kjører planlegger, e-post og opprydding
});

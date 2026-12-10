// Lagring for Maideon 2.0. Alt er JSON-filer i data/ — ingen database.
// Seed-filene (tools, agents, …) redigeres for hånd. state.json skrives av appen.
import fs from 'node:fs';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA = process.env.MAIDEON_DATA_DIR || path.join(ROOT, 'data');
export const WIKI = path.join(ROOT, 'wiki');
const STATE_FILE = path.join(DATA, 'state.json');
const MEMORY_DIR = path.join(DATA, 'memory');

export const bus = new EventEmitter();
bus.setMaxListeners(100);

// Enkel .env-leser, så vi slipper avhengigheter.
export function loadEnv() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  // Bakoverkompatibelt: gamle AMIND_*-variabler i .env virker fortsatt som MAIDEON_*.
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith('AMIND_')) { const nk = 'MAIDEON_' + k.slice(6); if (!(nk in process.env)) process.env[nk] = v; }
  }
}

export function readJson(name, fallback) {
  const file = path.join(DATA, name);
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

function writeAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

const EMPTY_STATE = {
  agentState: {},   // id → { status, activity, lastRunAt, lastSummary, totalCost, runs }
  sessions: {},     // interaktive Claude Code-økter fra hooks
  inbox: [],        // spørsmål som venter på Trym
  runs: [],         // siste kjøringer
  events: [],       // siste hendelser (vises i loggen)
  projectNotes: {}, // projectId → { missing, next, at, by }
  standards: {},    // projectId → { standardId → { status, note, at, by } }
  lastScheduled: {}, // agentId → nøkkel for siste planlagte kjøring
  grants: {}        // agentId → { level: 'basic'|'full', at, note } — Maideon-tillatelse fra Trym
};

let state = null;
export function getState() {
  if (!state) state = { ...structuredClone(EMPTY_STATE), ...readJson('state.json', {}) };
  return state;
}

let saveTimer = null;
export function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => writeAtomic(STATE_FILE, state), 150);
}

export function emit(type, payload) {
  bus.emit('change', { type, payload, at: new Date().toISOString() });
}

export function logEvent(ev) {
  const s = getState();
  const entry = { id: rid('e'), at: new Date().toISOString(), ...ev };
  s.events.push(entry);
  if (s.events.length > 300) s.events.splice(0, s.events.length - 300);
  saveState();
  emit('event', entry);
  return entry;
}

export function setAgentState(id, patch) {
  const s = getState();
  s.agentState[id] = { status: 'idle', totalCost: 0, runs: 0, ...s.agentState[id], ...patch, updatedAt: new Date().toISOString() };
  saveState();
  emit('agent', { id, ...s.agentState[id] });
}

export function addInbox(item) {
  const s = getState();
  const entry = { id: rid('q'), at: new Date().toISOString(), status: 'open', ...item };
  s.inbox.push(entry);
  saveState();
  emit('inbox', entry);
  return entry;
}

// Minnestrøm per agent (Generative Agents): én linje per kjøring, bare tillegg (append-only).
// Hvert funn har id, prosjekt og tillit. Et nytt funn kan ERSTATTE et eldre (replaces) eller
// MOTSI det (contradicts → Trym avgjør). Funn som bygger på en ukjent kilde havner i KARANTENE og
// brukes ikke som grunnlag før Trym godkjenner dem. Avgjørelser skrives som egne linjer {decide, trust}.
const DECAY_DAYS = 30;
function memFile(agentId) { return path.join(MEMORY_DIR, String(agentId).replace(/[^\w-]/g, '') + '.jsonl'); }
function readMem(agentId) {
  const file = memFile(agentId);
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}
// Slår sammen linjene til gjeldende tilstand per funn.
function memState(agentId) {
  const rows = readMem(agentId);
  const items = [], byId = new Map();
  rows.forEach((r, i) => {
    if (r.decide) { const it = byId.get(r.decide); if (it) { if (r.trust) it.trust = r.trust; if (r.resolved) it.resolved = true; } return; }
    const it = { ...r, id: r.id || `old${i}`, trust: r.trust || 'egen' };
    items.push(it); byId.set(it.id, it);
  });
  for (const it of items) {
    if (it.replaces && byId.has(it.replaces) && it.trust !== 'avvist' && it.trust !== 'karantene') byId.get(it.replaces).supersededBy = it.id;
  }
  return { items, byId };
}

export function remember(agentId, entry) {
  fs.mkdirSync(MEMORY_DIR, { recursive: true });
  const it = { id: rid('m'), at: new Date().toISOString(), ...entry };
  fs.appendFileSync(memFile(agentId), JSON.stringify(it) + '\n');
  return it;
}

// Det rollen skal huske nå: gjeldende funn (ikke erstattet, ikke avvist), nyeste først i tid,
// med karantene-funn merket for seg. old = eldre enn DECAY_DAYS (vektes ned i prompten).
export function recall(agentId, n = 6, projectId) {
  const { items } = memState(agentId);
  const now = Date.now();
  const live = items.filter((m) => !m.supersededBy && m.trust !== 'avvist' && (!projectId || !m.projectId || m.projectId === projectId))
    .map((m) => ({ ...m, old: now - Date.parse(m.at) > DECAY_DAYS * 864e5 }));
  const fresh = live.filter((m) => m.trust !== 'karantene');
  // Nyere funn først i utvalget, eldre bare hvis det er plass (forfall).
  const pick = [...fresh.filter((m) => !m.old).slice(-n), ...fresh.filter((m) => m.old).slice(-Math.max(0, n - fresh.filter((m) => !m.old).length))];
  pick.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  return [...pick.slice(-n), ...live.filter((m) => m.trust === 'karantene').slice(-3)];
}

// Funn som venter på Trym: karantene (fra ukjent kilde) og motsigelser.
export function memoryReview(agentIds) {
  const out = [];
  for (const a of agentIds) {
    const { items, byId } = memState(a);
    for (const m of items) {
      if (m.trust === 'karantene') out.push({ kind: 'karantene', agentId: a, id: m.id, at: m.at, projectId: m.projectId || null, summary: m.summary, source: m.source || '' });
      else if (m.contradicts && !m.resolved && m.trust !== 'avvist' && byId.has(m.contradicts) && byId.get(m.contradicts).trust !== 'avvist' && !byId.get(m.contradicts).supersededBy)
        out.push({ kind: 'motsigelse', agentId: a, id: m.id, at: m.at, projectId: m.projectId || null, summary: m.summary, other: { id: m.contradicts, summary: byId.get(m.contradicts).summary, at: byId.get(m.contradicts).at } });
    }
  }
  return out.sort((x, y) => String(y.at).localeCompare(String(x.at)));
}

// action: approve|reject (karantene), keep-new|keep-old|both (motsigelse)
export function decideMemory(agentId, id, action) {
  const { byId } = memState(agentId);
  const it = byId.get(id);
  if (!it) return null;
  const line = (o) => fs.appendFileSync(memFile(agentId), JSON.stringify({ at: new Date().toISOString(), ...o }) + '\n');
  if (action === 'approve') line({ decide: id, trust: 'verifisert' });
  else if (action === 'reject') line({ decide: id, trust: 'avvist' });
  else if (action === 'keep-new' && it.contradicts) { line({ decide: it.contradicts, trust: 'avvist' }); line({ decide: id, resolved: true }); }
  else if (action === 'keep-old') line({ decide: id, trust: 'avvist' });
  else if (action === 'both') line({ decide: id, resolved: true });
  else return null;
  return it;
}

export function rid(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function seeds() {
  return {
    tools: readJson('tools.json', []),
    design: readJson('design.json', []),
    models: readJson('models.json', {}),
    projects: readJson('projects.json', []),
    agents: readJson('agents.json', []),
    standards: readJson('standards.json', []),
    uncertain: readJson('uncertain.json', []),
    templates: readJson('templates.json', {}),
    connections: readJson('connections.json', {}),
    pipelines: readJson('pipelines.json', {})
  };
}

export function saveAgents(agents) {
  writeAtomic(path.join(DATA, 'agents.json'), agents);
}

// Generell, atomisk lagring av en data/<navn>.json-fil (brukes av doctoren o.l.).
export function saveJson(name, data) {
  writeAtomic(path.join(DATA, name), data);
}

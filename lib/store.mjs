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

// Minnestrøm per agent (Generative Agents): én linje per kjøring.
export function remember(agentId, entry) {
  fs.mkdirSync(MEMORY_DIR, { recursive: true });
  fs.appendFileSync(path.join(MEMORY_DIR, agentId + '.jsonl'), JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n');
}

export function recall(agentId, n = 6) {
  const file = path.join(MEMORY_DIR, agentId + '.jsonl');
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).slice(-n).map((l) => {
    try { return JSON.parse(l); } catch { return null; }
  }).filter(Boolean);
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

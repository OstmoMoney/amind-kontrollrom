// Lokal modell som reserve-hjerne. Når Claude-abonnementets tokens er tomme (token-vakt
// fryser nye kjøringer), starter vi den lokale Ollama-modellen hvis den er nede, og holder
// den våken med en ping hvert ~4 min — slik at den er klar med en gang i stedet for å måtte
// lastes inn (treg første gang på CPU/iGPU) i det øyeblikket noe trenger den.
// Zero-dep: bare node http + spawn. Ingen avhengigheter.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { logEvent, emit } from './store.mjs';

const OLLAMA = (process.env.MAIDEON_OLLAMA_URL || 'http://localhost:11434').replace(/\/$/, '');
// Standardmodellen vi satte opp lokalt (MoE, ~3B aktive — smart men rask nok på CPU).
export const LOCAL_MODEL = process.env.MAIDEON_LOCAL_MODEL || 'qwen3:30b-a3b';
const PING_MS = 4 * 60e3;       // hold-våken-intervall
const KEEP_ALIVE = '30m';       // be Ollama holde modellen i minnet i 30 min per ping

const state = {
  ollamaUp: false,
  model: LOCAL_MODEL,
  models: [],
  loaded: false,
  startedByUs: false,
  lastPingAt: null,
  lastError: ''
};
export function localModelStatus() { return { ...state }; }

// Liten HTTP-hjelper mot den lokale Ollama-en.
function call(method, pathname, body, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const u = new URL(pathname, OLLAMA);
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const headers = data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {};
    const r = http.request(u, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => resolve({ status: res.statusCode, body: raw }));
    });
    r.on('error', reject);
    r.setTimeout(timeoutMs, () => r.destroy(new Error('timeout')));
    if (data) r.write(data);
    r.end();
  });
}

// Er Ollama oppe? Leser modellista (GET /api/tags).
export async function detectOllama() {
  try {
    const r = await call('GET', '/api/tags', null, 3000);
    if (r.status === 200) {
      const j = JSON.parse(r.body);
      state.ollamaUp = true;
      state.models = (j.models || []).map((m) => m.name);
      return true;
    }
  } catch { /* nede */ }
  state.ollamaUp = false;
  return false;
}

// Start Ollama-serveren hvis den er nede (på Windows kjører den som regel alt som tjeneste,
// så dette er bare en fallback). Venter opptil ~16s på at den svarer.
let starting = false;
export async function ensureOllama() {
  if (await detectOllama()) return true;
  if (starting) return false;
  starting = true;
  try {
    const child = spawn(process.env.MAIDEON_OLLAMA_BIN || 'ollama', ['serve'],
      { detached: true, stdio: 'ignore', windowsHide: true });
    child.unref();
    state.startedByUs = true;
    logEvent({ kind: 'info', text: 'Token-vakt: Claude-tokenene er tomme — startet lokal Ollama som reserve-hjerne.' });
    for (let i = 0; i < 8; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      if (await detectOllama()) break;
    }
  } catch (e) {
    state.lastError = e.message;
    logEvent({ kind: 'error', text: 'Token-vakt: klarte ikke starte lokal Ollama: ' + e.message });
  } finally {
    starting = false;
  }
  return state.ollamaUp;
}

// Last modellen inn i minnet (tom prompt + keep_alive) så den er varm og svarer raskt.
// Første gang kan dette ta en stund på CPU/iGPU — derfor høy timeout.
export async function warm(model = state.model) {
  try {
    const r = await call('POST', '/api/generate', { model, keep_alive: KEEP_ALIVE, stream: false }, 180000);
    state.loaded = r.status === 200;
    state.lastPingAt = new Date().toISOString();
    state.lastError = r.status === 200 ? '' : ('Ollama svarte ' + r.status + ' — er modellen «' + model + '» lastet ned?');
    return state.loaded;
  } catch (e) {
    state.lastError = e.message;
    return false;
  }
}

// Kalles jevnlig av serveren. Aktiv KUN når tokenene er frosset: da sørger den for at Ollama
// er oppe og modellen varm. Når frysen er over, slipper den (og Ollama slipper modellen selv
// etter keep_alive). Ruting av selve agent-kjøringene til den lokale modellen er et senere steg.
let lastWarm = 0;
let wasFrozen = false;
export async function tickLocalModel(frozen) {
  if (!frozen) {
    if (wasFrozen) { wasFrozen = false; emit('localmodel', localModelStatus()); }
    return;
  }
  wasFrozen = true;
  const up = await ensureOllama();
  if (!up) return;
  if (Date.now() - lastWarm >= PING_MS) {
    lastWarm = Date.now();
    await warm();
    emit('localmodel', localModelStatus());
  }
}

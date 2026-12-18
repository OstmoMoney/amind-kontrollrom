// Chat mot et prosjekt: tråder med meldinger, lagret i state.json.
//
// En tråd er en logg: det du skrev, og det agenten svarte eller gjorde. Meldingen din går til
// resepsjonen, som sender den videre til riktig rolle. Hvert ledd i kjeden svarer i samme tråd
// (runner.mjs sender «chat» videre ved overlevering).
import { getState, saveState, emit, rid } from './store.mjs';

const MAX_THREADS = 40, MAX_MSGS = 200;

function bucket(projectId) {
  const s = getState();
  if (!s.chats) s.chats = {};
  if (!s.chats[projectId]) s.chats[projectId] = [];
  return s.chats[projectId];
}

export function listThreads(projectId) {
  return bucket(projectId).slice().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export function newThread(projectId, title = '') {
  const list = bucket(projectId);
  const now = new Date().toISOString();
  const t = { id: rid('c'), title: String(title).replace(/\s+/g, ' ').trim().slice(0, 60) || 'Ny chat', at: now, updatedAt: now, messages: [] };
  list.push(t);
  if (list.length > MAX_THREADS) list.splice(0, list.length - MAX_THREADS);
  saveState();
  return t;
}

export function addMessage(projectId, threadId, msg) {
  const t = bucket(projectId).find((x) => x.id === threadId);
  if (!t) return null;
  const m = { id: rid('m'), at: new Date().toISOString(), role: 'agent', text: '', ...msg };
  m.text = String(m.text || '').slice(0, 6000);
  t.messages.push(m);
  if (t.messages.length > MAX_MSGS) t.messages.splice(0, t.messages.length - MAX_MSGS);
  if (m.role === 'user' && t.messages.filter((x) => x.role === 'user').length === 1) t.title = m.text.replace(/\s+/g, ' ').trim().slice(0, 60) || t.title;
  t.updatedAt = m.at;
  saveState();
  emit('chat', { projectId, threadId, message: m });
  return m;
}

export function deleteThread(projectId, threadId) {
  const list = bucket(projectId);
  const i = list.findIndex((x) => x.id === threadId);
  if (i < 0) return false;
  list.splice(i, 1); saveState(); emit('chat', { projectId, threadId, deleted: true });
  return true;
}

// Til /api/all: trådene for prosjektene brukeren får se.
export function chatsSnapshot(projectIds) {
  const out = {};
  for (const id of projectIds) { const l = listThreads(id); if (l.length) out[id] = l; }
  return out;
}

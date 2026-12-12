// Prosjekt-previews: opptil 4 bilder per prosjekt av det som faktisk bygges (app/nettside),
// så man ser hvordan designet ligger an — ikke bare tekststatus.
//
// Ved REDESIGN: de gamle bildene fjernes, men ÉN beholdes som REFERANSE, så man kan se
// og lære hva man gikk bort fra. Trym sin idé.
//
// Lagring: data/previews/<pid>/manifest.json + bildefilene. Zero-dep: bilder kommer inn
// som data-URL (base64) og skrives til disk. Serveres som rå bytes av server.mjs.

import fs from 'node:fs';
import path from 'node:path';
import { DATA, emit, logEvent, rid } from './store.mjs';

const DIR = path.join(DATA, 'previews');
const MAX = 4;
const MAX_BYTES = 4 * 1024 * 1024;
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg' };
export const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' };

const pdir = (pid) => path.join(DIR, pid);
const manifestPath = (pid) => path.join(pdir(pid), 'manifest.json');

function load(pid) {
  try { return JSON.parse(fs.readFileSync(manifestPath(pid), 'utf8')); }
  catch { return { pid, current: [], reference: null, updatedAt: null }; }
}
function save(pid, m) {
  fs.mkdirSync(pdir(pid), { recursive: true });
  m.updatedAt = new Date().toISOString();
  fs.writeFileSync(manifestPath(pid), JSON.stringify(m, null, 2));
}
function delFile(pid, file) { try { fs.unlinkSync(path.join(pdir(pid), file)); } catch { /* finnes ikke */ } }

function writeImage(pid, dataUrl) {
  const mm = /^data:([^;,]+)(;base64)?,(.*)$/s.exec(dataUrl || '');
  if (!mm) throw new Error('ugyldig bilde (forventet data-URL)');
  const ext = EXT[mm[1]];
  if (!ext) throw new Error('bildetype ikke støttet: ' + mm[1]);
  const buf = mm[2] ? Buffer.from(mm[3], 'base64') : Buffer.from(decodeURIComponent(mm[3]), 'utf8');
  if (buf.length > MAX_BYTES) throw new Error('bilde for stort (maks 4 MB)');
  const id = rid('img');
  const file = `${id}.${ext}`;
  fs.mkdirSync(pdir(pid), { recursive: true });
  fs.writeFileSync(path.join(pdir(pid), file), buf);
  return { id, file };
}

export function listPreviews(pid) { return load(pid); }

// Legg til ett bilde (cap 4, dropp eldste).
export function addPreview(pid, { dataUrl, label = '' } = {}) {
  const img = writeImage(pid, dataUrl);
  const m = load(pid);
  m.current = m.current || [];
  m.current.push({ id: img.id, file: img.file, label: String(label), at: new Date().toISOString() });
  while (m.current.length > MAX) delFile(pid, m.current.shift().file);
  save(pid, m);
  logEvent({ kind: 'preview', text: `Nytt preview-bilde for ${pid}${label ? ' (' + label + ')' : ''}.` });
  emit('preview', { pid });
  return m;
}

// Nytt design: behold ÉN gammel (nyeste current) som referanse, slett resten, sett nye current.
export function redesignPreviews(pid, images = []) {
  const m = load(pid);
  const old = m.current || [];
  let newRef = m.reference;
  if (old.length) {
    const keep = old[old.length - 1];
    if (m.reference && m.reference.file && m.reference.file !== keep.file) delFile(pid, m.reference.file);
    newRef = { id: keep.id, file: keep.file, note: 'Tidligere design — referanse (hva vi gikk bort fra)', at: keep.at };
    for (const o of old) if (o.file !== keep.file) delFile(pid, o.file);
  }
  const current = [];
  for (const im of images.slice(0, MAX)) {
    const img = writeImage(pid, im.dataUrl);
    current.push({ id: img.id, file: img.file, label: String(im.label || ''), at: new Date().toISOString() });
  }
  const nm = { pid, current, reference: newRef || null, updatedAt: null };
  save(pid, nm);
  logEvent({ kind: 'preview', text: `Design byttet for ${pid}: ${current.length} nye bilder, 1 referanse beholdt.` });
  emit('preview', { pid });
  return nm;
}

export function clearPreviews(pid) {
  const m = load(pid);
  for (const o of (m.current || [])) delFile(pid, o.file);
  if (m.reference) delFile(pid, m.reference.file);
  const nm = { pid, current: [], reference: null, updatedAt: null };
  save(pid, nm);
  emit('preview', { pid });
  return nm;
}

// Finn fila for ett bilde-id (current eller referanse). Returnerer {path, ext} eller null.
export function previewFile(pid, imgId) {
  const m = load(pid);
  const hit = (m.current || []).find((x) => x.id === imgId) || (m.reference && m.reference.id === imgId ? m.reference : null);
  if (!hit) return null;
  const fp = path.join(pdir(pid), hit.file);
  if (!fs.existsSync(fp)) return null;
  return { path: fp, ext: path.extname(hit.file).slice(1).toLowerCase() };
}

// Lett kart for /api/all: pid -> {current:[{id,url,label,at}], reference:{id,url,note}|null}.
export function previewsSnapshot(pids) {
  const out = {};
  for (const pid of pids) {
    const m = load(pid);
    if (!(m.current && m.current.length) && !m.reference) continue;
    const url = (x) => `/api/projects/${pid}/previews/${x.id}`;
    out[pid] = {
      current: (m.current || []).map((x) => ({ id: x.id, url: url(x), label: x.label, at: x.at })),
      reference: m.reference ? { id: m.reference.id, url: url(m.reference), note: m.reference.note } : null,
      updatedAt: m.updatedAt,
    };
  }
  return out;
}

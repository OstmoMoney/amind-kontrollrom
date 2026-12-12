// Launch-gate: koden krever ekte KVITTERINGER før et prosjekt kan merkes «klart til lansering».
// Prinsipp: tillit → bevis. En standard som bare står i en prompt er «be om det».
// Her sjekker koden at beviset faktisk finnes og bestod — ellers nektes lansering.
//
// Kvittering = et bevis en ekte kjøring la igjen, lagret i data/receipts/<prosjekt>.json.
// Hver kvittering: { kind, status:'pass'|'fail', at, detail, log, by }.
//   - log kan være en filsti (f.eks. en BLA.md / security-rapport) eller kort tekst.
// Porten er åpen KUN når alle påkrevde kvitteringer finnes og har status 'pass'.

import fs from 'node:fs';
import path from 'node:path';
import { DATA, emit, logEvent } from './store.mjs';

const RECEIPTS_DIR = path.join(DATA, 'receipts');

// De påkrevde portene før lansering. Rekkefølgen er visningsrekkefølgen.
export const REQUIRED = [
  { kind: 'test', label: 'Testing', why: 'Testene må ha kjørt grønt.', by: 'Testeren' },
  { kind: 'security', label: 'Sikkerhet', why: 'Sikkerhetsgjennomgang uten blokkerende funn.', by: 'Sikkerhetsvakten' },
  { kind: 'blind', label: 'Blind brukertest', why: 'En blind agent (null kjennskap til koden) kom gjennom flyten og la igjen logg.', by: 'Blind agent' },
];
const KINDS = new Set(REQUIRED.map((r) => r.kind));

function receiptFile(pid) {
  return path.join(RECEIPTS_DIR, `${pid}.json`);
}

export function loadReceipts(pid) {
  try {
    return JSON.parse(fs.readFileSync(receiptFile(pid), 'utf8'));
  } catch {
    return { pid, receipts: {} };
  }
}

function saveReceipts(pid, data) {
  fs.mkdirSync(RECEIPTS_DIR, { recursive: true });
  fs.writeFileSync(receiptFile(pid), JSON.stringify(data, null, 2));
}

// Registrer en kvittering. status må være 'pass' eller 'fail'.
export function recordReceipt(pid, kind, { status, detail = '', log = '', by = '' } = {}) {
  if (!KINDS.has(kind)) throw new Error(`ukjent kvittering: ${kind} (gyldige: ${[...KINDS].join(', ')})`);
  if (!['pass', 'fail'].includes(status)) throw new Error("status må være 'pass' eller 'fail'");
  const data = loadReceipts(pid);
  const rec = { kind, status, at: new Date().toISOString(), detail: String(detail), log: String(log), by: String(by) };
  data.pid = pid;
  data.receipts = data.receipts || {};
  data.receipts[kind] = rec;
  saveReceipts(pid, data);
  logEvent({ kind: 'gate', text: `Kvittering «${kind}» = ${status} for ${pid}${detail ? ' — ' + detail : ''}.` });
  emit('gate', { pid, kind, status });
  return rec;
}

// Portens status for ett prosjekt. ready = alle påkrevde kvitteringer finnes og er 'pass'.
export function launchGate(pid) {
  const data = loadReceipts(pid);
  const have = data.receipts || {};
  const checks = REQUIRED.map((r) => {
    const rec = have[r.kind];
    const status = !rec ? 'missing' : rec.status; // 'pass' | 'fail' | 'missing'
    return {
      kind: r.kind,
      label: r.label,
      why: r.why,
      status,
      at: rec?.at || null,
      detail: rec?.detail || '',
      log: rec?.log || '',
      by: rec?.by || r.by,
    };
  });
  const missing = checks.filter((c) => c.status === 'missing').map((c) => c.kind);
  const failing = checks.filter((c) => c.status === 'fail').map((c) => c.kind);
  return { pid, ready: missing.length === 0 && failing.length === 0, checks, missing, failing, at: new Date().toISOString() };
}

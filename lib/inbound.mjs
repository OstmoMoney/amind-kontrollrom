// Innkommende e-post-kommandoer: sender Trym en fersk e-post (ikke et svar på et
// [#id]-spørsmål), fanger Maideon den og setter riktig agent i gang — f.eks.
// «jeg ønsker et nytt prosjekt» → Prosjektstarteren reiser hus, mappe, stack, GitHub.
//
// SIKKERHET: hele kanalen er AV som standard. Sett MAIDEON_INBOUND=1 i .env for å armere.
// Trigger er avsender = din adresse (ditt valg). Avsender kan i teorien forfalskes,
// derfor er master-bryteren (MAIDEON_INBOUND) det bevisste vernet, og penger/GitHub
// krever i tillegg at Prosjektstarteren har «full tillatelse av maideon».
import { getState, saveState, logEvent, emit } from './store.mjs';
import { runAgent, isRunning } from './runner.mjs';
import { readReplies, mailStatus } from './mail.mjs';

// Ser dette ut som «start et nytt prosjekt»?
const NEW_PROJECT = /\b(nytt prosjekt|ny app|ny nettside|ny side|nytt prosjekt|start(e|er)?\s+(et\s+)?prosjekt|lag(e|er)?\s+(en\s+)?(app|nettside|side)|bygg(e|er)?\s+(en\s+)?(app|nettside))\b/i;

function keyOf(m) { return `${m.from}|${m.receivedAt}|${m.subject}`.slice(0, 200); }
function isReply(subject) { return /\[#\w+\]/.test(String(subject || '')); }

let busy = false;
export async function pollInbound() {
  if (busy) return;
  if (process.env.MAIDEON_INBOUND !== '1') return;      // kanalen må armeres bevisst
  if (!mailStatus().loggedIn) return;
  const me = (process.env.MAIDEON_MAIL_TO || '').toLowerCase();
  if (!me) return;

  const s = getState();
  const inb = s.inbound || (s.inbound = { since: null, seen: [] });
  // Første gang: start klokka nå, så vi ikke svarer på gammel e-post i innboksen.
  if (!inb.since) { inb.since = new Date().toISOString(); saveState(); return; }

  busy = true;
  try {
    const msgs = await readReplies({ top: 25 });
    const seen = new Set(inb.seen);
    // Eldste først, så kommandoer kjøres i rekkefølge.
    const fresh = msgs
      .filter((m) => m.from === me && !isReply(m.subject) && m.text
        && Date.parse(m.receivedAt) > Date.parse(inb.since) && !seen.has(keyOf(m)))
      .sort((a, b) => Date.parse(a.receivedAt) - Date.parse(b.receivedAt));

    for (const m of fresh) {
      inb.seen.push(keyOf(m));
      inb.since = m.receivedAt;
      const task = (m.subject && !/^re:/i.test(m.subject) ? m.subject + '. ' : '') + m.text;
      const newProject = NEW_PROJECT.test(m.subject + ' ' + m.text);
      const agentId = newProject ? 'prosjektstarter' : 'resepsjon';
      if (isRunning(agentId)) { inb.seen.pop(); continue; } // prøv igjen neste runde
      logEvent({ agentId, kind: 'mail', text: `E-postkommando fra deg → ${newProject ? 'Prosjektstarteren' : 'Resepsjonisten'}: «${task.slice(0, 90)}»` });
      try { runAgent(agentId, { task, reason: 'e-post' }); }
      catch (e) { logEvent({ agentId, kind: 'error', text: 'Kunne ikke starte fra e-post: ' + e.message }); }
    }
    if (inb.seen.length > 200) inb.seen.splice(0, inb.seen.length - 200);
    saveState();
    emit('inbound', { armed: true });
  } catch (e) {
    logEvent({ kind: 'error', text: 'Kunne ikke lese e-postkommandoer: ' + e.message });
  } finally {
    busy = false;
  }
}

export function inboundStatus() {
  const s = getState();
  return { armed: process.env.MAIDEON_INBOUND === '1', loggedIn: mailStatus().loggedIn, since: s.inbound?.since || null };
}

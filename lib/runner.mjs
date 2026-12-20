// Kjører en agent som en hodeløs Claude Code-økt (claude -p).
// Agenten lever bare mens den jobber: status «working» fra start til slutt, ellers «idle».
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, WIKI, getState, saveState, seeds, setAgentState, logEvent, addInbox, remember, recall, rid, emit
} from './store.mjs';
import { sendMail, mailStatus } from './mail.mjs';
import os from 'node:os';
import { activeDefaultProvider, buildCommand, providerConfig, shellQuote } from './providers.mjs';
import { skillsSection, toolsText, SKILLS_DIR } from './skills.mjs';
import { profileOf, READ_DENY } from './profiles.mjs';
import { addMessage as chatSay } from './chat.mjs';
import { modelFor, modelSection, markUnavailable, savePlan, planTry, MODEL_GONE } from './modelplan.mjs';
import { contextSection, canary, tripHoneypot } from './context.mjs';

const running = new Map(); // agentId → child process
const MAX_MS = 20 * 60 * 1000;

// Postmannen reiser seg og går til posten mens han leverer/henter e-post,
// så det synes i verdenen. Går tilbake til ro etter noen sekunder.
let _postmanRest = null;
function pulsePostman(activity) {
  const mail = seeds().agents.find((a) => a.kind === 'mail');
  if (!mail || running.has(mail.id)) return;
  setAgentState(mail.id, { status: 'working', activity });
  clearTimeout(_postmanRest);
  _postmanRest = setTimeout(() => {
    if (!running.has(mail.id) && getState().agentState[mail.id]?.status === 'working') {
      setAgentState(mail.id, { status: 'idle', activity: '' });
    }
  }, 7000);
}

const REPORT = `Avslutt ALLTID svaret med nøyaktig én kodeblokk merket maideon, med JSON på denne formen:
\`\`\`maideon
{"status":"ok|needs_human|error","summary":"1–3 setninger om hva du fant eller gjorde","question":"ett konkret spørsmål til Trym, eller tom streng","missing":["ting som mangler i prosjektet"],"next":"neste steg","handoff":null,"injection":"","replaces":"","contradicts":"","fromUnknown":false}
\`\`\`
Vær selvstendig. Gjør så mye du kan selv før du spør:
- Finn svaret i koden, filene eller git før du spør — ikke spør om noe du kan slå opp.
- Still ALDRI et spørsmål Trym allerede har svart på (se svarene i oppgaven). Handle på svaret.
- Bruk needs_human BARE når en avgjørelse bare Trym kan ta faktisk blokkerer deg (penger, publisering, retning, noe uopprettelig). Da: ett konkret spørsmål, og foreslå selv det du mener er riktig.
- Kan oppgaven løses uten en avgjørelse, sett status ok og gjør/foreslå neste steg i "next" — ikke spør «vil du at jeg skal …», bare gjør det som er trygt.
- Hukommelse: erstatter funnet ditt et eldre funn fra minnet, sett "replaces" til id-en i [klammer]. Motsier det et eldre funn uten at du vet hvem som har rett, sett "contradicts" til id-en — Trym avgjør. Bygger funnet på en UKJENT kilde, sett "fromUnknown": true (havner i karantene).
- Trenger du skrivetilgang du ikke har, og det er innenfor det Trym har bedt om: sett "handoff" til {"agent":"bygger","task":"nøyaktig hva som skal gjøres"} og status ok. Maideon starter Byggeren. Ikke spør om lov til å gjøre det du alt er bedt om.`;

// ---------- Maideon-tillatelse ----------
// Maideon = Trym, gud over byen. Skriver Trym at agenten «kan få tillatelse av Maideon»,
// slutter agenten å stoppe for å spørre om lov — den handler, Maideon har alt sagt ja.
// «Full» tillatelse dekker også penger/uopprettelige steg; vanlig gjør det ikke.
const MAIDEON_GRANT = /tillatelse (av|fra) (?:maideon|amind)|(?:maideon|amind) (gir|gir deg|sier ja|godkjenner|tillater)|spør (?:maideon|amind)|(?:maideon|amind)-?tillatelse/i;
const MAIDEON_FULL = /full(e|t)? ((?:maideon|amind)-?tillatelse|tillatelse (av|fra) (?:maideon|amind))|(?:maideon|amind)[^.\n]*\b(også penger|penger også|uansett|inkludert penger|full tillatelse)/i;
const MAIDEON_REVOKE = /(trekk|fjern|stopp|avslutt|slå av)[^.\n]*(?:maideon|amind)-?tillatelse|(?:maideon|amind) trekker|ingen (?:maideon|amind)-?tillatelse/i;

function detectGrant(text) {
  const t = String(text || '');
  if (!t) return null;
  if (MAIDEON_REVOKE.test(t)) return { action: 'revoke' };
  if (MAIDEON_GRANT.test(t)) return { action: 'grant', level: MAIDEON_FULL.test(t) ? 'full' : 'basic' };
  return null;
}

// Oppdaterer lagret tillatelse fra det Trym har skrevet (oppgave + svar), returnerer gjeldende grant.
function applyGrant(agent, task, answers) {
  const s = getState();
  const text = [task, ...answers.map((q) => q.answer)].filter(Boolean).join('\n');
  const g = detectGrant(text);
  if (g?.action === 'revoke' && s.grants[agent.id]) {
    delete s.grants[agent.id]; saveState();
    logEvent({ agentId: agent.id, kind: 'info', text: `${agent.name} mistet Maideon-tillatelsen — du trakk den tilbake.` });
    emit('agent', { id: agent.id });
  } else if (g?.action === 'grant') {
    s.grants[agent.id] = { level: g.level, at: new Date().toISOString(), by: 'Trym' };
    saveState();
    logEvent({ agentId: agent.id, kind: 'grant', text: `Maideon ga ${agent.name} ${g.level === 'full' ? 'full tillatelse (også penger/uopprettelig)' : 'tillatelse til å handle uten å spørre'}.` });
    emit('agent', { id: agent.id });
  }
  return s.grants[agent.id] || null;
}

function profileSection(prof, grant) {
  return `

## Profil (håndheves i koden)
- Tilgang: ${prof.access === 'write' ? 'SKRIV' + (prof.writeScope === 'wiki' ? ' (bare i wikien / gjeldende mappe)' : prof.writeScope === 'film' ? ' (bare i filmmappa; prosjektet er lesetilgang)' : ' (i prosjektmappa)') : 'LES — du kan ikke endre filer. Trenger noe endres: bruk handoff i maideon-blokken.'}
- Verktøy: ${prof.tools.join(', ') || '(ingen — svar bare med tekst)'}${prof.access === 'read' && grant ? '\n- Tillatelse fra Trym gir ikke lese-profiler skrivetilgang.' : ''}`;
}

function grantSection(grant) {
  if (!grant) return '';
  return `

## Maideon-tillatelse — du har fått lov
Maideon (Trym, gud over byen) har gitt deg stående tillatelse. Ville du ellers satt status "needs_human" bare for å be om lov, en retning eller en go-ahead på noe som er innenfor oppgaven — IKKE spør. Handle. Maideon har alt sagt ja. Skriv i "summary" hva du gjorde på Maideon sin fullmakt.
Sett fortsatt needs_human KUN når du mangler et faktum du umulig kan finne selv${grant.level === 'full'
    ? '. Full tillatelse: også penger, abonnement og uopprettelige steg er forhåndsgodkjent — vær likevel edruelig og velg det billigste/tryggeste som løser oppgaven.'
    : ', ELLER når noe koster ekte penger eller er uopprettelig utenfor prosjektet (abonnement, kjøp, publisering til verden). Det ber du om én gang — vanlig Maideon-tillatelse dekker ikke penger.'}`;
}

export function isRunning(id) { return running.has(id); }

export function stateDigest(projectId = null) {
  const s = getState();
  const { projects, agents } = seeds();
  const since = Date.now() - 7 * 864e5;
  const lines = [];
  const scopeProjects = projectId ? projects.filter((p) => p.id === projectId) : projects;
  for (const p of scopeProjects) {
    const note = s.projectNotes[p.id];
    lines.push(`## ${p.name} (${p.status}, ${p.progress} %)`);
    lines.push(`Neste: ${note?.next || p.next}`);
    lines.push(`Mangler: ${(note?.missing?.length ? note.missing : p.missing).join('; ')}`);
  }
  lines.push('\n## Agentkjøringer siste 7 dager');
  for (const r of s.runs.filter((r) => Date.parse(r.at) > since && (!projectId || r.project === projectId))) {
    const a = agents.find((x) => x.id === r.agentId);
    lines.push(`- ${r.at.slice(0, 10)} ${a?.name || r.agentId}: [${r.status}] ${r.summary}`);
  }
  const open = s.inbox.filter((q) => q.status === 'open' && (!projectId || q.projectId === projectId));
  lines.push('\n## Åpne spørsmål i innboksen');
  lines.push(open.length ? open.map((q) => `- ${q.question}`).join('\n') : '- ingen');
  return lines.join('\n');
}

function fill(template, agent, project, task) {
  const s = getState();
  const answers = s.inbox.filter((q) => q.agentId === agent.id && q.status === 'answered' && !q.consumed && (!project || q.projectId === project.id));
  const memory = recall(agent.id, 6, project?.id).map((m) => `- [${m.id}] ${m.at.slice(0, 10)} [${m.status}]${m.trust === 'karantene' ? ' [KARANTENE — fra ukjent kilde, IKKE grunnlag før Trym godkjenner]' : m.trust === 'verifisert' ? ' [verifisert]' : ''}${m.old ? ' [eldre enn 30 d — sjekk før du stoler på det]' : ''} ${m.summary}`).join('\n') || '- (ingen ennå)';
  let ans = answers.map((q) => `- Du spurte: ${q.question}\n  Trym svarte: ${q.answer}`).join('\n');
  // Eldre svar også, så agenten ikke spør om det samme hver gang.
  const older = s.inbox.filter((q) => q.agentId === agent.id && q.status === 'answered' && q.consumed && (!project || q.projectId === project.id)).slice(-5);
  if (older.length) ans += '\n\nTidligere svar (allerede avgjort, ikke spør igjen):\n' + older.map((q) => `- ${q.question} → ${q.answer}`).join('\n');
  if (task) ans = `- Ny oppgave: ${task}\n` + ans;
  return {
    text: template
      .replaceAll('{{PROJECT_NAME}}', project?.name || 'Maideon')
      .replaceAll('{{PROJECT}}', project ? JSON.stringify({ ...project, notat: s.projectNotes[project.id] }, null, 2) : '(ingen)')
      .replaceAll('{{MEMORY}}', memory)
      .replaceAll('{{ANSWERS}}', ans || '- (ingen)')
      .replaceAll('{{STACK}}', () => {
        const t = seeds().templates?.kinds || {};
        const lines = Object.entries(t).map(([k, v]) =>
          `- ${k} (${v.label}): ${(v.stack || []).join(', ')}  · scaffold: ${v.scaffold || ''}  · lansering: ${(v.launch || []).join(', ')}${v.note ? '  · ' + v.note : ''}`);
        return lines.join('\n') || '- (ingen maler definert)';
      })
      .replaceAll('{{TOOLS}}', () => toolsText())
      .replaceAll('{{STANDARDS}}', () => {
        const st = getState().standards[project?.id] || {};
        return seeds().standards.map((x) => {
          const cur = st[x.id];
          const decl = project?.standards?.[x.id];
          const scope = decl === 'na' ? ' [Trym: gjelder IKKE dette prosjektet → sett na]' : decl === 'relevant' ? ' [Trym: gjelder dette prosjektet → IKKE sett na, vurder ok/delvis/mangler]' : '';
          return `- ${x.id} (${x.name}): ${x.short}${x.skills?.length ? `  · innebygde skills: ${x.skills.join(', ')}` : ''}${scope}${cur ? `  [sist: ${cur.status}]` : ''}`;
        }).join('\n');
      })
      .replaceAll('{{STATE}}', () => stateDigest(project?.id || null))
      .replaceAll('{{AGENTS}}', () => seeds().agents.filter((a) => a.enabled && a.id !== agent.id).map((a) => {
        const writes = (a.allowedTools || []).some((t) => /^(Edit|Write|Bash\(git (add|commit)|Bash\(npx expo install)/.test(t));
        return `- ${a.id} (${a.name}${writes ? ', kan skrive' : ', bare lese'}): ${a.role}`;
      }).join('\n'))
      .replaceAll('{{PROJECTS}}', () => project
        ? `- ${project.id} (${project.name}, ${project.kind}) — DU JOBBER KUN I DETTE PROSJEKTET`
        : (seeds().projects.map((p) => `- ${p.id} (${p.name}, ${p.kind}${p.path ? '' : ', ingen mappe ennå'})`).join('\n') || '- (ingen)')),
    answers
  };
}

function resolveDir(dir, project) {
  if (dir === '{project}') return project?.path;
  if (dir === 'wiki') return WIKI;
  if (dir === '.' || !dir) return ROOT;
  return path.isAbsolute(dir) ? dir : path.join(ROOT, dir);
}

function describe(name, input = {}) {
  const f = (p) => (p ? path.basename(String(p)) : '');
  switch (name) {
    case 'Read': return 'Leser ' + f(input.file_path);
    case 'Write': return 'Skriver ' + f(input.file_path);
    case 'Edit': return 'Endrer ' + f(input.file_path);
    case 'Glob': return 'Leter etter ' + (input.pattern || 'filer');
    case 'Grep': return 'Søker etter «' + String(input.pattern || '').slice(0, 30) + '»';
    case 'Bash': return '$ ' + String(input.command || '').replace(/^cd\s+("[^"]*"|\S+)\s*&&\s*/, '').slice(0, 60);
    default: return name;
  }
}

function parseReport(text) {
  const m = String(text || '').match(/```(?:maideon|amind)\s*([\s\S]*?)```/);
  if (m) {
    try { return JSON.parse(m[1]); } catch { /* faller videre */ }
  }
  return { status: 'ok', summary: String(text || '').replace(/\s+/g, ' ').slice(-300), question: '', missing: [], next: '' };
}

const MAX_HOPS = 6; // hele kjeden: resepsjon→starter→produktsjef→bygger→tester→standardvakt

// Token-vakt: nærmer abonnementet seg 5-timers-grensa, fryser vi nye kjøringer til reset.
// Reaktiv v1: oppdager usage-/rate-limit-signalet fra claude-CLI-ens svar og fryser i ~1 time
// (auto-gjenopptar). Blokkerer bare NYE starter — reversibelt og selvhelende.
// Krasj-sikring: en uhåndtert feil i én kjøring (f.eks. rar agent-utskrift i close-handleren)
// skal ALDRI drepe hele serveren. Vi logger og lever videre — dette var grunnen til at serveren
// forsvant stille midt i en runde (unhandled rejection = Node avslutter prosessen som standard).
if (!globalThis.__maideonGuarded) {
  globalThis.__maideonGuarded = true;
  process.on('uncaughtException', (err) => { try { logEvent({ kind: 'error', text: 'Uhåndtert feil fanget (serveren lever videre): ' + String(err?.stack || err?.message || err).slice(0, 300) }); } catch { /* */ } });
  process.on('unhandledRejection', (err) => { try { logEvent({ kind: 'error', text: 'Uhåndtert promise-feil fanget (serveren lever videre): ' + String(err?.stack || err?.message || err).slice(0, 300) }); } catch { /* */ } });
}

let frozenUntil = 0;
// Token-frysen huskes nå i state, så en restart ikke hopper over grensa (var før kun i minnet —
// derfor fyrte en runde 10:50 selv om kontoen var frosset til 11:50).
function getFrozenUntil() { const sv = Number(getState().tokenFrozenUntil) || 0; if (sv > frozenUntil) frozenUntil = sv; return frozenUntil; }
function setFrozenUntil(t) { frozenUntil = t; getState().tokenFrozenUntil = t; saveState(); }
export function tokenFreezeStatus() { const f = getFrozenUntil(); return { frozen: Date.now() < f, until: f ? new Date(f).toISOString() : null }; }
export function clearTokenFreeze() { setFrozenUntil(0); logEvent({ kind: 'info', text: 'Token-vakt: frys opphevet manuelt.' }); }

// Budsjettvokter: HARD sikkerhetsgrense. Summerer faktisk USD-forbruk (total_cost_usd) per
// døgn; når dagsbudsjettet nås, fryses NYE kjøringer til budsjettet nullstilles (nytt døgn)
// eller Trym hever/opphever det manuelt. Dette STOPPER forbruk — det er ikke en mekanisme
// for ubetjent autonomi (agenter som HANDLER uten menneske krever fortsatt grant fra Trym).
const DAY_MS = 864e5;
// Faktiske tokens fra Claude-CLI-ens resultat (usage). Andre modell-kilder rapporterer ikke tokens her.
function tokensOf(result) {
  const u = result?.usage;
  if (!u) return null;
  const n = (x) => Number(x) || 0;
  return { in: n(u.input_tokens), cacheWrite: n(u.cache_creation_input_tokens), cacheRead: n(u.cache_read_input_tokens), out: n(u.output_tokens) };
}
const FIVE_H = 5 * 3600e3;
// Tokens brukt av Maideons egne kjøringer siste 5 timer (samme vindu som Claude-abonnementets grense).
export function tokenUse() {
  const since = Date.now() - FIVE_H;
  const runs = getState().runs.filter((r) => Date.parse(r.at) > since);
  const t = { in: 0, cacheWrite: 0, cacheRead: 0, out: 0 };
  let counted = 0;
  for (const r of runs) if (r.tokens) { counted++; for (const k of Object.keys(t)) t[k] += r.tokens[k] || 0; }
  return { ...t, total: t.in + t.cacheWrite + t.cacheRead + t.out, runs: runs.length, counted, windowHours: 5 };
}

function budgetState() {
  const s = getState();
  if (!s.budget) s.budget = { capUsd: 10, spentUsd: 0, windowStart: Date.now(), frozen: false };
  if (Date.now() - s.budget.windowStart >= DAY_MS) { s.budget.spentUsd = 0; s.budget.windowStart = Date.now(); s.budget.frozen = false; }
  return s.budget;
}
const r2 = (n) => Math.round(n * 100) / 100;
export function budgetStatus() {
  const b = budgetState();
  return { capUsd: b.capUsd, spentUsd: r2(b.spentUsd), frozen: !!b.frozen, windowStart: new Date(b.windowStart).toISOString(), remaining: Math.max(0, r2(b.capUsd - b.spentUsd)) };
}
export function setBudget(capUsd) {
  const b = budgetState(); b.capUsd = Math.max(0, Number(capUsd) || 0);
  if (b.spentUsd < b.capUsd) b.frozen = false;
  saveState(); logEvent({ kind: 'info', text: `Budsjettvokter: dagsbudsjett satt til $${b.capUsd}.` });
  return budgetStatus();
}
export function resetBudget() {
  const b = budgetState(); b.spentUsd = 0; b.windowStart = Date.now(); b.frozen = false;
  saveState(); logEvent({ kind: 'info', text: 'Budsjettvokter: dagsforbruk nullstilt manuelt.' });
  return budgetStatus();
}

// Natt-modus: produktiv pause-autonomi. Når PÅ kjører research-rollene ETT OG ETT på IKKE-gated
// backlog (undersøke, planlegge, docs, lokale tester) uten å kaskade videre i kjeden. Alt som
// trenger Tryms OK (deploy, push, publisering, kontoer, Cloudflare, betaling/paywall, sletting,
// git, domene) kjøres ALDRI automatisk — det legges i innboksen som «venter på Trym».
// Fail-safe: oppgaveteksten lages her og ber aldri om gated handling; budsjettvakten er bremsen;
// maks-kapp hindrer runaway selv under budsjett. Dette er bevisst bundet autonomi, ikke fri drift.
const NIGHT = {
  researchers: ['arkitekt', 'produktsjef', 'bibliotekar', 'sikkerhetsvakt'],
  gated: /(deploy|utrull|push|publiser|lanser|app ?store|google play|konto|cloudflare|betal|paywall|abonnement|slett|secret|hemmelig|\bgit\b|github|penger|domene|\bdns\b|innloggin|login)/i,
  maxPerNight: 12
};
let nightCursor = 0;
function nightState() { const s = getState(); if (!s.night) s.night = { on: false, runsTonight: 0, since: null, max: null }; return s.night; }
function nightMax() { const n = nightState(); return n.max && n.max > 0 ? n.max : NIGHT.maxPerNight; }
export function nightStatus() { const n = nightState(); return { on: !!n.on, runsTonight: n.runsTonight || 0, maxPerNight: nightMax(), since: n.since }; }
export function setNightMode(on, max = null) {
  const n = nightState();
  if (max != null && Number(max) > 0) n.max = Math.floor(Number(max));
  n.on = !!on; if (on) { n.runsTonight = 0; n.since = new Date().toISOString(); }
  saveState();
  logEvent({ kind: 'info', text: on
    ? `Natt-modus PÅ: research-agenter jobber på trygt (ikke-gated) arbeid, ett om gangen, maks ${nightMax()} runder. Budsjettvakten ($-taket) er den egentlige bremsen. Alt som trenger din OK køes i innboksen.`
    : 'Natt-modus AV.' });
  emit('night', nightStatus());
  return nightStatus();
}
export function tickNight() {
  const n = nightState();
  if (!n.on) return;
  // Bremser: budsjett/token frosset, eller noen jobber alt → vent.
  const b = budgetState();
  if (b.frozen || (b.capUsd > 0 && b.spentUsd >= b.capUsd)) return;
  if (Date.now() < getFrozenUntil()) return;
  if (running.size > 0) return;
  if ((n.runsTonight || 0) >= nightMax()) {
    n.on = false; saveState();
    logEvent({ kind: 'info', text: `Natt-modus: nådde maks ${nightMax()} runder — stopper til du er tilbake.` });
    emit('night', nightStatus());
    return;
  }
  const s = getState();
  const projects = seeds().projects.filter((p) => p.path);
  const already = new Set((s.inbox || []).filter((i) => i.status === 'open' && i.night).map((i) => i.key));
  const safe = [];
  for (const p of projects) {
    const note = s.projectNotes[p.id];
    const items = [...(note?.missing || []), ...(note?.next ? [note.next] : []), ...(p.missing || []), ...(p.next ? [p.next] : [])];
    for (const raw of items) {
      // Del sammensatte punkter («fyll katalog; deretter utrulling») i delsetninger, så ETT
      // gated ord ikke parkerer trygt arbeid i samme setning. Hver del vurderes for seg.
      const parts = String(raw || '')
        .split(/;|\.(?=\s|$)|(?<![\p{L}\p{N}])(?:deretter|og så|før (?:utrulling|lansering|publisering))(?![\p{L}\p{N}])/iu)
        .map((x) => x.trim())
        .filter(Boolean);
      for (const text of parts) {
        if (NIGHT.gated.test(text)) {
          const key = p.id + '::' + text.slice(0, 80);
          if (!already.has(key)) addInbox({ agentId: null, projectId: p.id, night: true, key, question: `Venter på din OK: ${text}`, context: `Natt-modus parkerte dette fordi det trenger deg (${p.name}).` });
          continue;
        }
        safe.push({ project: p.id, projectName: p.name, text });
      }
    }
  }
  if (!safe.length) return; // ingenting trygt igjen å gjøre
  const t = safe[nightCursor % safe.length]; nightCursor++;
  const agentId = NIGHT.researchers[(n.runsTonight || 0) % NIGHT.researchers.length];
  n.runsTonight = (n.runsTonight || 0) + 1; saveState();
  const task = `NATT-RESEARCH (kun trygt arbeid — INGEN commit, push, deploy, publisering, kontoer, betaling eller sletting): undersøk og forbered «${t.text}» for ${t.projectName}. Les koden/kilder, skriv funn og en konkret plan. Trenger noe Tryms OK, IKKE gjør det — beskriv det tydelig i rapporten så han ser det i morgen.`;
  try { runAgent(agentId, { task, reason: 'natt-research', project: t.project, noHandoff: true }); }
  catch (e) { logEvent({ kind: 'error', text: 'Natt-modus: ' + e.message }); }
}
// Gemini-fallback: når Claude er tom for kvote og Gemini er påkoblet, flytter vi jobben dit
// i stedet for å fryse byen i en time. Slås av med providers.gemini.fallback = false.
const geminiFallbackReady = () => providerConfig('gemini').enabled === true && providerConfig('gemini').fallback !== false;

export function runAgent(agentId, { task, reason = 'manuell', depth = 0, inheritGrant = null, project: projectId = null, noHandoff = false, savePlanFor = null, chat = null, providerOverride = null, fallbackDone = false, film = null, onDone = null } = {}) {
  const runOpts = { task, reason, depth, inheritGrant, project: projectId, noHandoff, savePlanFor, chat, film, onDone };
  let fallbackProvider = providerOverride;
  const { agents, projects } = seeds();
  const agent = agents.find((a) => a.id === agentId);
  if (!agent) throw new Error('Ukjent agent: ' + agentId);
  if (running.has(agentId)) throw new Error(agent.name + ' jobber allerede.');
  // Filmskaperen får bare jobbe i en filmmappe Maideon har laget (lib/filmjobs.mjs).
  if (agent.writeScope === 'film' && !film) throw new Error('Filmer bestilles i Motion graphics.');
  const effectiveDefault = activeDefaultProvider();
  if (Date.now() < getFrozenUntil()) {
    if (!fallbackProvider && (agent.provider || effectiveDefault) === 'claude' && geminiFallbackReady()) fallbackProvider = 'gemini';
    else if ((fallbackProvider || agent.provider || effectiveDefault) === 'claude') throw new Error('Token-vakt: Claude er frosset til ' + new Date(getFrozenUntil()).toLocaleTimeString('no') + ' — bytt til Gemini i switchen nede til venstre hvis du vil kjøre videre.');
  }
  { const b = budgetState(); if (b.frozen || (b.capUsd > 0 && b.spentUsd >= b.capUsd)) { b.frozen = true; saveState(); throw new Error(`Budsjettvokter: dagsbudsjettet på $${b.capUsd} er nådd ($${r2(b.spentUsd)} brukt). Nye kjøringer er frosset til nytt døgn eller til du hever/nullstiller budsjettet.`); } }
  // Prosjekt-per-kjøring: oppgaven bærer sitt eget prosjekt (fra resepsjonen og nedover
  // kjeden), så agentene er prosjekt-agnostiske. Faller tilbake til agentens faste
  // project kun hvis kjøringen ikke oppga noe. Dette gjør at f.eks. byggeren ikke lenger
  // er hardbundet til buzzed og kjører git/npm i riktig mappe for oppgavens prosjekt.
  const project = projects.find((p) => p.id === (projectId || agent.project)) || null;
  const cwd = film ? film.dir : resolveDir(agent.cwd, project);
  if (!cwd || !fs.existsSync(cwd)) throw new Error('Mappa finnes ikke: ' + cwd);
  fs.mkdirSync(WIKI, { recursive: true });

  const filled = fill(agent.prompt, agent, project, task);
  // Rollen er en tilgangsprofil, håndhevet her — ikke i prompten.
  const prof = profileOf(agent);
  if (film) prof.tools = prof.tools.map((t) => t.replace('{filmtool}', `node "${path.join(ROOT, 'scripts', 'film.mjs').replace(/\\/g, '/')}"`));
  if (prof.stripped.length) logEvent({ agentId: agent.id, kind: 'info', text: `${agent.name} er en lese-profil — fjernet skriveverktøy: ${prof.stripped.join(', ')}.` });
  const answers = filled.answers;
  let grant = film ? null : applyGrant(agent, task, answers); // en tillatelse utvider aldri filmmappa
  // Arv tillatelse ved overlevering: ga Trym pipelinen lov (f.eks. prosjektstarter),
  // skal ikke neste ledd (byggeren) stoppe og spørre på nytt om det samme. Arven er
  // flyktig (lagres ikke som stående grant) og bærer samme nivå som den som overleverte,
  // så «full» (penger/uopprettelig) spres bare når Trym faktisk ga full tillatelse.
  if (!grant && inheritGrant) {
    grant = { level: inheritGrant.level, at: new Date().toISOString(), by: `Maideon (arvet via ${inheritGrant.from})` };
    logEvent({ agentId: agent.id, kind: 'grant', text: `${agent.name} arvet Maideon-tillatelse (${inheritGrant.level}) fra ${inheritGrant.from} — slipper å spørre om lov på nytt.` });
  }
  // Alle agenter får kartet over Trym sine verktøy, design og wiki — uansett hvilken mappe de jobber i.
  const D = path.join(ROOT, 'data');
  const prompt = filled.text + `

## Kart: dette har Trym lagt til, bruk det
- LES FØRST — driftsmanualen «Slik jobber vi» (design, verktøybruk, standarder inkl. MiroFish): ${path.join(WIKI, 'index.md')}. Trym er streng på at du faktisk TAR I BRUK design.json, verktøyene og standardene — å hoppe over det regnes som ikke ferdig.
- Designreferanser (stil, fonter, farger, animasjon): ${path.join(D, 'design.json')}
- Verktøy og kontoer (feltet «kind»: innebygd, konto eller valgfri): ${path.join(D, 'tools.json')}
- Modeller og pris: ${path.join(D, 'models.json')}
- Prosjekter: ${path.join(D, 'projects.json')}
- Wiki (det agentene har lært, prosjektsider): ${WIKI}
Når Trym nevner «designet», «verktøyene» eller «det jeg har lagt til», er det disse filene. Les dem selv i stedet for å spørre hvor de ligger.`
    + skillsSection()
    + modelSection(agent, project)
    + profileSection(prof, grant)
    + contextSection(project, prof.context)
    + (prof.access === 'read' ? '' : grantSection(grant));
  // Har agenten Maideon-tillatelse, slipper den gjennom alle tillatelses-sjekker (også
  // prosjektets egen .claude/settings.local.json) — «Maideon sa ja» skal faktisk kunne handle.
  // Uten tillatelse: dontAsk + allowedTools (avslår det som ikke er forhåndsgodkjent).
  // Lese-profiler får aldri bypass, selv med tillatelse: tillatelse gir lov til å HANDLE, ikke ny tilgang.
  const mode = grant && prof.access === 'write' ? 'bypassPermissions' : 'dontAsk';
  // Modellstandarden: kraftigste modell planlegger og kontrollerer, Sonnet bygger (lib/modelplan.mjs).
  const picked = modelFor(agent);
  const args = ['-p', '--model', picked.model, '--output-format', 'stream-json', '--verbose',
    '--permission-mode', mode, '--append-system-prompt', REPORT];
  if (mode !== 'bypassPermissions' && prof.tools.length) args.push('--allowedTools', prof.tools.join(','));
  if (prof.access === 'read') args.push('--disallowedTools', READ_DENY.join(','));
  // Filmskaperen: prosjektets egne tillatelser skal ikke kunne åpne mer enn filmmappa.
  if (film) args.push('--setting-sources', 'user');
  // Alle får lese Maideon-dataene og wikien.
  const extraDirs = [];
  if (film) { args.push('--add-dir', film.project); extraDirs.push(film.project); }
  for (const dir of [path.join(ROOT, 'data'), WIKI, SKILLS_DIR]) if (dir !== cwd) { args.push('--add-dir', dir); extraDirs.push(dir); }
  for (const d of agent.addDirs || []) {
    const dir = resolveDir(d, project);
    if (dir) { args.push('--add-dir', dir); extraDirs.push(dir); }
  }

  const runId = rid('run');
  const startedAt = Date.now();
  // Ikke arv miljøet fra en Claude-økt som startet serveren (desktop-appen o.l.) —
  // da tror agenten at den er en under-økt og bruker feil innlogging.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =>
    !/^(CLAUDE_|CLAUDECODE$|ANTHROPIC_BASE_URL$)/.test(k)));
  if (film) env.MAIDEON_FILM_PROJECT = film.project;
  env.MAIDEON_AGENT = agentId; // hooken hopper over agentenes egne økter, ellers vises de dobbelt
  // Modell-kilde: Claude Code (standard), Gemini (når eksklusiv switch står på Gemini),
  // eller en annen påkoblet CLI (GPT/Codex, OpenCode).
  const provider = fallbackProvider || agent.provider || activeDefaultProvider();
  let child, textMode = false, promptFile = null, stdinPrompt = prompt;
  if (provider === 'claude') {
    child = spawn(process.env.MAIDEON_CLAUDE_BIN || 'claude', args, { cwd, env, windowsHide: true });
  } else {
    if (providerConfig(provider).enabled !== true) throw new Error(`Modell-kilden «${provider}» er ikke koblet på. Slå den på under Oppsett → Modell-kilder.`);
    textMode = true;
    stdinPrompt = prompt + '\n\n' + REPORT;
    promptFile = path.join(os.tmpdir(), `maideon-${runId}.md`);
    const c = buildCommand(provider, { model: agent.providerModel, grant, promptFile, access: prof.access, addDirs: extraDirs });
    fs.writeFileSync(promptFile, stdinPrompt);
    const win = process.platform === 'win32';
    child = win
      ? spawn([c.bin, ...c.args].map(shellQuote).join(' '), { cwd, env, windowsHide: true, shell: true })
      : spawn(c.bin, c.args, { cwd, env, windowsHide: true });
    if (!c.stdin) stdinPrompt = '';
  }
  running.set(agentId, child);
  setAgentState(agentId, { status: 'working', activity: 'Starter opp …', runId });
  logEvent({ agentId, kind: 'start', text: `${agent.name} startet (${reason})` });

  let buf = '';
  let result = null;
  let stderr = '';
  let text = '';
  let rawAll = '';
  child.stdout.on('data', (chunk) => {
    if (rawAll.length < 4e6) rawAll += chunk;
    if (textMode) {
      text += chunk;
      const last = String(chunk).split(/\r?\n/).map((x) => x.trim()).filter(Boolean).pop();
      if (last && !last.startsWith('```')) { const activity = last.slice(0, 90); setAgentState(agentId, { status: 'working', activity }); emit('activity', { agentId, activity }); }
      return;
    }
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (msg.type === 'assistant') {
        for (const block of msg.message?.content || []) {
          if (block.type === 'tool_use') {
            const activity = describe(block.name, block.input);
            setAgentState(agentId, { status: 'working', activity });
            emit('activity', { agentId, activity });
          }
        }
      } else if (msg.type === 'result') {
        result = msg;
      }
    }
  });
  child.stderr.on('data', (c) => { stderr += c; });
  if (stdinPrompt) child.stdin.write(stdinPrompt);
  child.stdin.end();

  const killer = setTimeout(() => killTree(child), film ? 2 * MAX_MS : MAX_MS);

  child.on('error', (err) => { stderr += String(err); });
  child.on('close', async (code) => {
    clearTimeout(killer);
    running.delete(agentId);
    if (promptFile) fs.rm(promptFile, { force: true }, () => {});
    if (textMode) result = { result: text, is_error: code !== 0 && code !== null };
    const s = getState();
    const failed = !result || result.is_error || (code !== 0 && code !== null && !result);
    const report = failed
      ? { status: 'error', summary: (result?.result || stderr || 'Avsluttet med kode ' + code).toString().slice(0, 400), question: '', missing: [], next: '' }
      : parseReport(result.result);
    // Honeypot: rollen rapporterte et forsøk på å styre den fra ukjent innhold, eller fellenøkkelen
    // dukket opp i det den gjorde/skrev (verktøykall inkludert).
    if (report.injection) tripHoneypot({ agentId, detail: `${agent.name} stoppet instrukser fra ukjent kilde: ${report.injection}`, source: project?.name || '' });
    if (rawAll.includes(canary())) tripHoneypot({ agentId, detail: `Fellenøkkelen ble brukt eller skrevet ut av ${agent.name}`, source: project?.name || '' });
    // Token-vakt: oppdag bruksgrense (5-timers / rate / quota) og frys nye kjøringer til reset.
    // Leser reset-tidspunktet agenten oppgir («resets 1:10am»), ellers frys 1 time. Auto-gjenopptar.
    // MERK: «requires usage credits» (f.eks. Fable-modell) er IKKE en bruksgrense — da fryser vi
    // ikke hele byen, den ene agenten bare feiler på modell-config.
    const errTxt = (result?.result || stderr || '').toString();
    const hitLimit = failed && !/requires usage credits|manage usage credits/i.test(errTxt)
        && /5-?hour limit|hit your .{0,20}limit|usage limit|rate ?limit|too many requests|overloaded|quota|\b429\b|limit.{0,8}resets?|resets? (at )?\d/i.test(errTxt);
    let fellBackToGemini = false;
    if (hitLimit && provider === 'claude' && !fallbackDone && geminiFallbackReady()) {
      fellBackToGemini = true;
      logEvent({ agentId, kind: 'info', text: `${agent.name}: Claude traff bruksgrensa — bytter til Gemini og prøver oppgaven på nytt.` });
      emit('tokenfreeze', { fallback: 'gemini' });
    } else if (hitLimit) {
      let until = Date.now() + 60 * 60e3;
      const mt = errTxt.match(/resets?\s*(?:at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
      if (mt) {
        const d = new Date(); let h = Number(mt[1]); const min = Number(mt[2] || 0);
        if (/pm/i.test(mt[3] || '') && h < 12) h += 12;
        if (/am/i.test(mt[3] || '') && h === 12) h = 0;
        d.setHours(h, min, 0, 0);
        if (d.getTime() <= Date.now()) d.setTime(d.getTime() + 864e5);
        until = d.getTime();
      }
      setFrozenUntil(Math.max(getFrozenUntil(), until));
      const nn = getState().night; if (nn && nn.runsTonight > 0) nn.runsTonight--; // grense-feil teller ikke mot natt-kvoten
      logEvent({ kind: 'error', text: `Token-vakt: traff bruksgrensa. Fryser nye kjøringer til ${new Date(frozenUntil).toLocaleString('no')}. Gjenopptas automatisk.` });
      emit('tokenfreeze', { until: new Date(frozenUntil).toISOString() });
    }
    if (report.status === 'error' && /authenticat|OAuth|log ?in|session expired|could not be refreshed|credential/i.test(report.summary)) {
      report.summary = 'Innlogging feilet. Prøv å kjøre agenten én gang til — ofte er det et blaff. Holder det fram: åpne en terminal, kjør «claude» og skriv /login. (' + report.summary.slice(0, 100) + ')';
    }
    // Modellstandarden: har du ikke den kraftigste modellen, går vi ett trinn ned og prøver igjen.
    let retryModel = null;
    if (failed && provider === 'claude' && picked.byStandard && MODEL_GONE.test(errTxt)) {
      retryModel = markUnavailable(picked.model);
      if (retryModel) { report.summary = `${picked.model} er ikke tilgjengelig i abonnementet ditt. Prøver igjen med ${retryModel}.`; logEvent({ agentId, kind: 'info', text: `Modellstandard: ${report.summary}` }); }
    }
    // Byggeplan: planleggerens svar lagres som oppskrift for byggeren.
    if (savePlanFor && project && !retryModel) {
      const ok = !failed && savePlan(project, savePlanFor, result?.result, picked.model);
      if (ok) logEvent({ agentId, kind: 'done', text: `Byggeplan for «${savePlanFor}» er klar. Byggeren (Sonnet) følger den.` });
      else { const n = planTry(project, savePlanFor); logEvent({ agentId, kind: 'info', text: `Fikk ingen byggeplan for «${savePlanFor}» (forsøk ${n}).${n >= 2 ? ' Byggeren går videre uten plan.' : ''}` }); }
    }
    const cost = Number(result?.total_cost_usd || 0);
    // Budsjettvokter: summer faktisk forbruk; frys ved dagsgrensa (hard stopp).
    if (cost > 0) {
      const b = budgetState(); b.spentUsd += cost;
      if (b.capUsd > 0 && b.spentUsd >= b.capUsd && !b.frozen) {
        b.frozen = true;
        logEvent({ kind: 'error', text: `Budsjettvokter: dagsbudsjettet på $${b.capUsd} er nådd ($${r2(b.spentUsd)} brukt). Fryser nye kjøringer til nytt døgn eller til du hever/nullstiller.` });
        emit('budget', budgetStatus());
      }
    }
    const run = {
      id: runId, agentId, project: project?.id || null, at: new Date().toISOString(), reason, status: report.status,
      summary: report.summary, cost, tokens: tokensOf(result), durationMs: Date.now() - startedAt, turns: result?.num_turns || 0, model: provider === 'claude' ? picked.model : `${provider}:${agent.providerModel || providerConfig(provider).model || 'standard'}`
    };
    s.runs.push(run);
    if (s.runs.length > 200) s.runs.splice(0, s.runs.length - 200);
    for (const q of answers) q.consumed = true;

    if (project && (report.missing?.length || report.next)) {
      s.projectNotes[project.id] = { missing: report.missing || [], next: report.next || '', at: run.at, by: agent.name };
    }
    // Motion graphics: Reklamemakeren kan bestille filmer; filmkøen (lib/filmjobs.mjs) tar imot.
    if (project && Array.isArray(report.film?.styles)) emit('film-order', { project: project.id, styles: report.film.styles, wish: report.film.wish || '', format: report.film.format });
    // Standard-status: en agent kan rapportere hvordan prosjektet ligger an på standardene.
    if (project && report.standards && typeof report.standards === 'object') {
      const known = new Set(seeds().standards.map((x) => x.id));
      const cur = s.standards[project.id] || (s.standards[project.id] = {});
      for (const [sid, v] of Object.entries(report.standards)) {
        if (!known.has(sid) || !v) continue;
        let status = typeof v === 'string' ? v : v.status;
        if (!['ok', 'delvis', 'mangler', 'na'].includes(status)) continue;
        // Trym bestemmer om en standard gjelder, ikke agenten. Sier prosjektet «relevant»,
        // får agenten ikke sette na — da er den relevant, bare ikke gjort ennå.
        const declared = project.standards?.[sid];
        if (declared === 'relevant' && status === 'na') status = 'mangler';
        if (declared === 'na') status = 'na';
        cur[sid] = { status, note: (typeof v === 'object' ? v.note : '') || '', at: run.at, by: agent.name };
      }
    }
    const prev = s.agentState[agentId] || {};
    setAgentState(agentId, {
      status: report.status === 'needs_human' ? 'needs_human' : report.status === 'error' ? 'error' : 'idle',
      activity: '', lastRunAt: run.at, lastSummary: report.summary,
      totalCost: (prev.totalCost || 0) + cost, runs: (prev.runs || 0) + 1
    });
    const memId = (x) => (typeof x === 'string' && /^m_[\w]+$/.test(x) ? x : undefined);
    const mem = remember(agentId, {
      status: report.status, summary: report.summary, next: report.next, projectId: project?.id || null,
      replaces: memId(report.replaces), contradicts: memId(report.contradicts),
      trust: report.fromUnknown === true || report.injection ? 'karantene' : 'egen'
    });
    if (mem.contradicts) { logEvent({ agentId, kind: 'info', text: `${agent.name}: nytt funn motsier et eldre — avgjør under «Til godkjenning».` }); emit('review', { agentId }); }
    if (mem.trust === 'karantene') { logEvent({ agentId, kind: 'info', text: `${agent.name}: funn fra ukjent kilde lagt i karantene til du godkjenner det.` }); emit('review', { agentId }); }
    logEvent({ agentId, kind: report.status, text: `${agent.name}: ${report.summary}` });
    emit('run', run);
    // Chat: svaret havner i tråden meldingen kom fra (også når jobben er gitt videre i kjeden).
    if (chat && !retryModel && !fellBackToGemini) chatSay(chat.projectId, chat.threadId, { role: 'agent', agentId, agentName: agent.name, model: run.model, status: report.status, runId,
      text: [report.summary, report.question ? 'Spørsmål til deg: ' + report.question : '', report.next ? 'Neste: ' + report.next : ''].filter(Boolean).join('\n\n') });
    if (retryModel) { setTimeout(() => { try { runAgent(agentId, runOpts); } catch (e) { logEvent({ agentId, kind: 'error', text: e.message }); } }, 1500); return; }
    if (fellBackToGemini) { setTimeout(() => { try { runAgent(agentId, { ...runOpts, providerOverride: 'gemini', fallbackDone: true }); } catch (e) { logEvent({ agentId, kind: 'error', text: e.message }); } }, 1500); return; }

    if (report.status === 'needs_human' && report.question) {
      // Ikke still samme spørsmål to ganger: finnes et likt åpent eller nylig besvart
      // spørsmål fra samme agent, dropp det nye.
      const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9æøå ]/g, '').replace(/\s+/g, ' ').trim();
      const q = norm(report.question);
      const weekAgo = Date.now() - 7 * 864e5;
      const dupe = s.inbox.some((x) => x.agentId === agentId
        && (x.status === 'open' || (x.answeredAt && Date.parse(x.answeredAt) > weekAgo) || Date.parse(x.at) > weekAgo)
        && norm(x.question) === q);
      if (dupe) {
        logEvent({ agentId, kind: 'info', text: `${agent.name} stilte et spørsmål den alt har stilt — hoppet over.` });
      } else {
        const entry = addInbox({ agentId, projectId: project?.id || null, question: report.question, context: report.summary });
        if (process.env.MAIDEON_MAIL_ON_HUMAN === '1' && mailStatus().loggedIn) {
          // [#id] i emnet lar Postmannen koble svaret ditt tilbake til spørsmålet.
          sendMail({
            subject: `${agent.name} trenger deg [#${entry.id}]`,
            html: `<p><b>${esc(agent.name)}</b> spør:</p><p style="font-size:17px">${esc(report.question)}</p><p style="color:#666">${esc(report.summary)}</p><p style="margin-top:18px;padding-top:14px;border-top:1px solid #eee"><b>Svar på denne e-posten</b> med avgjørelsen din, så kjører agenten videre. Skriv svaret øverst.</p>`
          }).catch((e) => logEvent({ agentId, kind: 'error', text: 'E-post feilet: ' + e.message }));
          pulsePostman('leverer beskjed til deg …');
        }
      }
    }
    // Overlevering: en agent gir jobben videre til neste i kjeden (f.eks. starter→produktsjef→bygger).
    // Bundet dybde (MAX_HOPS) hindrer evige kjeder.
    const h = report.handoff;
    // Fix C: står en agent INNE i et prosjekt, kan den ikke bytte prosjekt eller
    // opprette nytt med mindre Trym uttrykkelig ba om det. Koden overstyrer modellen, så
    // en vag melding aldri kan sprette til feil prosjekt.
    if (h?.agent && project
      && !/\b(nytt prosjekt|ny app|ny nettside|ny side|start(e|er)?\s+(et\s+)?prosjekt|lag(e|er)?\s+(en\s+)?(app|nettside|side)|bygg(e|er)?\s+(en\s+)?(app|nettside))\b/i.test(String(task || ''))) {
      if (h.agent === 'prosjektstarter' || (h.project && h.project !== project.id)) {
        logEvent({ agentId, kind: 'info', text: `Maideon holdt oppgaven i ${project.name} (du ba ikke om nytt eller annet prosjekt).` });
      }
      h.project = project.id;
      if (h.agent === 'prosjektstarter') {
        h.agent = 'vokter';
        h.task = `Statussjekk ${project.name}: hva er gjort, hvor står vi, hva mangler. Trym skrev: «${String(task || '').slice(0, 200)}»`;
      }
    }
    if (noHandoff && h?.agent && h.task) {
      logEvent({ agentId, kind: 'info', text: `${agent.name} ville overlevere til ${h.agent}, men natt-modus kjører kun enkle research-runder — parkert til Trym er tilbake.` });
    } else if (h?.agent && h.task && report.status !== 'error' && depth < MAX_HOPS && h.agent !== agentId) {
      const target = seeds().agents.find((a) => a.id === h.agent && a.enabled);
      if (target && !running.has(target.id)) {
        logEvent({ agentId, kind: 'handoff', text: `${agent.name} ga oppgaven videre til ${target.name}: ${h.task}` });
        try { runAgent(target.id, { task: `${h.task} (fra ${agent.name})`, reason: 'overlevering', chat, depth: depth + 1, inheritGrant: grant ? { level: grant.level, from: agent.name } : null, project: h.project || project?.id || null }); }
        catch (e) { logEvent({ agentId: target.id, kind: 'error', text: e.message }); }
      }
    } else if (h?.agent && h.task && depth >= MAX_HOPS) {
      logEvent({ agentId, kind: 'info', text: `${agent.name} ville overlevere til ${h.agent}, men kjeden nådde makslengde — start det selv om det trengs.` });
    }
    if (agent.kind === 'mail' && report.status !== 'error') {
      if (mailStatus().loggedIn) {
        sendMail({ subject: 'Ukesrapport fra Maideon', html: report.summary })
          .then(() => logEvent({ agentId, kind: 'mail', text: 'Ukesrapporten er sendt.' }))
          .catch((e) => logEvent({ agentId, kind: 'error', text: 'E-post feilet: ' + e.message }));
      } else {
        logEvent({ agentId, kind: 'error', text: 'Rapporten er skrevet, men e-post er ikke satt opp (npm run mail:login).' });
      }
    }
    saveState();
    if (onDone) { try { onDone(report); } catch (e) { logEvent({ agentId, kind: 'error', text: e.message }); } }
  });
  return { runId };
}

// Dreper HELE prosess-treet. child.kill() på Windows dreper bare den direkte
// child-prosessen (cmd-skallet eller claude-wrapperen), ikke barna dens — derfor
// hopet det seg opp orphan-prosesser som spiste RAM. taskkill /T dreper treet.
function killTree(child) {
  if (!child) return;
  try {
    if (process.platform === 'win32' && child.pid) {
      spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true, stdio: 'ignore' });
    } else {
      child.kill();
    }
  } catch { try { child.kill(); } catch {} }
}

export function stopAgent(agentId) {
  const child = running.get(agentId);
  if (child) killTree(child);
}

function esc(s) {
  return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// Planlegger: «daily 08:00», «weekly mon 08:00» eller «manual».
// Kjører en glemt kjøring hvis serveren startes innen to timer etter tidspunktet.
const DAYS = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
export function tickScheduler() {
  const s = getState();
  const now = new Date();
  for (const agent of seeds().agents) {
    if (!agent.enabled || !agent.schedule || agent.schedule === 'manual') continue;
    const parts = agent.schedule.split(/\s+/);
    const time = parts.at(-1);
    if (parts[0] === 'weekly' && DAYS[parts[1]] !== now.getDay()) continue;
    const [h, m] = time.split(':').map(Number);
    const due = new Date(now); due.setHours(h, m, 0, 0);
    const key = due.toISOString().slice(0, 16);
    if (now < due || now - due > 2 * 3600e3 || s.lastScheduled[agent.id] === key || running.has(agent.id)) continue;
    s.lastScheduled[agent.id] = key;
    saveState();
    try { runAgent(agent.id, { reason: 'planlagt' }); }
    catch (e) { logEvent({ agentId: agent.id, kind: 'error', text: e.message }); }
  }
}

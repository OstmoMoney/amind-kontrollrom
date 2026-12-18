// Driveren (Vaktmesterens hånd) — går løypa for ETT prosjekt, kjører Doctoren først for
// fersk status, og tar så det NESTE steget (ett om gangen):
//   • agent-arbeid (scaffold/PRD/design/MVP/test/sikkerhet) → starter riktig agent
//   • gratis infra (repo/db/R2-bøtte/deploy) → kjører infra-motoren — men BARE når Trym har
//     gitt Maideon-tillatelse (ellers køes det som «trenger din tillatelse»)
//   • betal-/Trym-sperre (R2-vilkår, domene, paywall, butikk) → legges i innboksen, stopp
// Stopper ALLTID ved første ting som koster penger eller krever deg. Spec: §2b/§4.
import { readJson, getState, addInbox, logEvent, emit } from './store.mjs';
import { runAgent, isRunning } from './runner.mjs';
import { runDoctor } from './doctor.mjs';
import { runInfra, INFRA_STEPS } from './infra.mjs';
import { isOn as modelPlanOn, PLAN_STEPS, PLANNER, hasPlan, planTries, planTask, planPath } from './modelplan.mjs';

// Hvilken agent kjører hvilket arbeids-steg.
const AGENT_FOR = {
  scaffold: 'prosjektstarter',
  prd: 'produktsjef',
  design: 'bygger',
  mvp: 'bygger',
  test: 'tester',
  security: 'sikkerhetsvakt',
  privacy: 'sikkerhetsvakt',
  'store-assets': 'reklamemaker',
  'launch-prep': 'bygger'
};

// Infra-steg kjøres på vegne av Prosjektstarteren (den som eier repo/push/deploy). Uten dens
// Maideon-tillatelse kjører vi ALDRI push/deploy/provisjonering automatisk — da køes det til Trym.
const INFRA_GRANT_AGENT = 'prosjektstarter';

function taskFor(stepId, pr, book) {
  const steps = (book.run || []).join(' ');
  return `${book.title || stepId} for ${pr.name} (løype-steg «${stepId}»). ${steps} `
    + 'Følg data/design.json og standardene. Fullfør bare dette steget — ikke overlever videre.';
}

function openBlockerExists(stepId, projectId) {
  return getState().inbox.some((q) => q.status === 'open' && q.projectId === projectId && q.step === stepId);
}

// Kjør driveren på ett prosjekt. dry=true: regn ut planen uten å starte agenter, kjøre infra eller skrive innboks.
export async function runDriver(projectId, { dry = false } = {}) {
  if (!projectId) return { error: 'projectId kreves' };
  if (!dry) await runDoctor(projectId);

  const pr = readJson('projects.json', []).find((p) => p.id === projectId);
  if (!pr || !pr.pipeline) return { error: 'ukjent prosjekt eller mangler løype' };

  const books = readJson('playbooks.json', {});
  const conns = readJson('connections.json', {});
  const r2Enabled = conns.providers?.cloudflare?.features?.r2 !== 'disabled';
  const grant = getState().grants?.[INFRA_GRANT_AGENT] || null;
  const steps = pr.pipeline.steps.slice().sort((a, b) => a.n - b.n);

  const plan = [];
  let acted = null;   // det vi faktisk gjorde denne runden (agent startet eller infra kjørt)
  let queued = null;  // det som venter på Trym (sperre eller tillatelse)

  for (const s of steps) {
    if (s.state === 'done') { plan.push({ n: s.n, id: s.id, state: 'done' }); continue; }
    // Vi handler på FØRSTE ikke-ferdige steg («du er her»). Resten er bare «kommer».
    if (acted || queued) { plan.push({ n: s.n, id: s.id, state: 'kommer' }); continue; }

    const book = books[s.id] || {};
    const agent = AGENT_FOR[s.id];
    const infraFn = INFRA_STEPS[s.id];
    let gate = s.gate || book.gate || 'auto';
    // R2-bøtta: Trym-sperre så lenge R2 er AV, men automatisk (infra) straks R2 er på.
    if (s.id === 'r2-enable') gate = r2Enabled ? 'auto' : 'trym';

    // --- Betal-/Trym-sperre: køes, og er stoppunktet ---
    if (gate !== 'auto') {
      queued = { n: s.n, id: s.id, gate, text: book.onBlock || book.title || s.id };
      if (!dry && !openBlockerExists(s.id, pr.id)) {
        const msg = `${pr.name} — neste steg venter på deg (${gate === 'pay' ? 'koster penger' : 'din handling'}): ${book.onBlock || book.title || s.id}`;
        addInbox({ kind: 'driver', projectId: pr.id, step: s.id, gate, text: msg, question: msg });
      }
      plan.push({ n: s.n, id: s.id, state: 'blokkert', gate });
      continue;
    }

    // --- Agent-arbeid ---
    if (agent) {
      if (isRunning(agent)) { acted = { n: s.n, id: s.id, agent, already: true }; plan.push({ n: s.n, id: s.id, state: 'kjører', agent }); continue; }
      // Modellstandarden: før byggeren skriver kode, lager planleggeren (kraftigste modell) en byggeplan.
      if (agent === 'bygger' && modelPlanOn() && PLAN_STEPS.includes(s.id) && !hasPlan(pr, s.id) && planTries(pr, s.id) < 2) {
        if (isRunning(PLANNER)) { acted = { n: s.n, id: s.id, agent: PLANNER, already: true }; plan.push({ n: s.n, id: s.id, state: 'planlegges', agent: PLANNER }); continue; }
        if (!dry) runAgent(PLANNER, { task: planTask(s.id, pr, book.title), reason: 'driver', project: pr.id, noHandoff: true, savePlanFor: s.id });
        acted = { n: s.n, id: s.id, agent: PLANNER, planning: true };
        plan.push({ n: s.n, id: s.id, state: dry ? 'ville planlagt' : 'planlegges', agent: PLANNER });
        continue;
      }
      const planNote = hasPlan(pr, s.id) ? ` Følg byggeplanen: ${planPath(pr, s.id)}` : '';
      if (!dry) runAgent(agent, { task: taskFor(s.id, pr, book) + planNote, reason: 'driver', project: pr.id, noHandoff: true });
      acted = { n: s.n, id: s.id, agent };
      plan.push({ n: s.n, id: s.id, state: dry ? 'ville startet' : 'startet', agent });
      continue;
    }

    // --- Gratis infra (repo/db/R2-bøtte/deploy) ---
    if (infraFn) {
      if (!grant) {
        // Ikke en betal-sperre, men krever Tryms tillatelse før vi pusher/deployer.
        queued = { n: s.n, id: s.id, gate: 'grant', text: book.title || s.id };
        if (!dry && !openBlockerExists(s.id, pr.id)) {
          const msg = `${pr.name} — Driveren kan gjøre «${book.title || s.id}» automatisk og gratis, men trenger din tillatelse. Gi Prosjektstarteren Maideon-tillatelse (skriv «prosjektstarter kan få tillatelse av maideon» i en oppgave), eller gjør steget selv.`;
          addInbox({ kind: 'driver', projectId: pr.id, step: s.id, gate: 'grant', text: msg, question: msg });
        }
        plan.push({ n: s.n, id: s.id, state: 'trenger tillatelse' });
        continue;
      }
      if (dry) { acted = { n: s.n, id: s.id, infra: s.id, dry: true, detail: 'ville kjørt' }; plan.push({ n: s.n, id: s.id, state: 'ville kjørt (infra)' }); continue; }
      const res = await runInfra(s.id, pr);
      acted = { n: s.n, id: s.id, infra: s.id, ok: res.ok, detail: res.detail, url: res.url || null };
      plan.push({ n: s.n, id: s.id, state: res.ok ? 'kjørt (infra)' : 'infra feilet', detail: res.detail });
      continue;
    }

    // --- Ingen utfører ennå (f.eks. eas-build for Expo-apper) ---
    queued = { n: s.n, id: s.id, gate: 'manual', text: book.title || s.id };
    plan.push({ n: s.n, id: s.id, state: 'ikke automatisert ennå' });
  }

  if (!dry) {
    const did = acted
      ? (acted.agent ? `startet ${acted.agent} på «${acted.id}»` : `infra «${acted.id}»: ${acted.detail}`)
      : 'ingen handling';
    logEvent({ kind: 'info', text: `Driver (${pr.id}): ${did}${queued ? `; venter på deg: «${queued.id}» (${queued.gate})` : ''}.` });
    emit('driver', { id: pr.id, acted, queued });
  }

  return { project: pr.id, youAreHere: pr.pipeline.youAreHere, dispatched: acted, queued, plan };
}

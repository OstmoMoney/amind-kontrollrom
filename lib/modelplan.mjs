// Modellstandarden: hvem tenker, hvem bygger, hvem kontrollerer.
//
//   planlegge  (analyse, plan, arkitektur)  → den kraftigste modellen som er tilgjengelig
//   bygge      (skrive koden etter planen)  → Sonnet
//   kontrollere (review, test, sikkerhet)   → den kraftigste modellen som er tilgjengelig
//
// Hensikten: den dyre modellen skal ikke skrive all koden. Den skriver en byggeplan som er så
// konkret at Sonnet kan følge den, og den kontrollerer resultatet etterpå. Det gir bedre
// resultat, færre tokens og raskere kjøring.
//
// Standarden gjelder alle prosjekter, nye og pågående, og håndheves her i koden (ikke i
// prompten). Rutineroller (resepsjon, postmann, bibliotekar) beholder sin egen, billige modell.
// «Kraftigst tilgjengelig»: vi prøver stigen ovenfra. Sier Claude at en modell ikke er med i
// abonnementet, merker vi den som utilgjengelig i et døgn og går ett trinn ned.
import fs from 'node:fs';
import path from 'node:path';
import { WIKI, getState, saveState } from './store.mjs';

export const STRONG = ['claude-fable-5-2', 'claude-opus-5-5', 'claude-sonnet-5-5'];
export const BUILDER = 'claude-sonnet-5-5';
const DAY = 24 * 3600e3;

// Rolle → fase. Roller som ikke står her, er rutine og beholder modellen sin.
export const PHASE = {
  produktsjef: 'plan', arkitekt: 'plan',
  prosjektstarter: 'build', bygger: 'build', markedsforer: 'build', reklamemaker: 'build', filmskaper: 'build',
  tester: 'review', sikkerhetsvakt: 'review', standardvakt: 'review'
  // vokter og vaktmester kjører daglige rutinesjekker og beholder modellen sin, så de ikke brenner tokens.
};
// Løype-steg der byggeren skriver kode. Disse får en byggeplan fra planleggeren først.
export const PLAN_STEPS = ['design', 'mvp', 'launch-prep'];
export const PLANNER = 'arkitekt';

function cfg() {
  const s = getState();
  if (!s.modelPlan) s.modelPlan = { on: true, unavailable: {}, tries: {} };
  if (!s.modelPlan.unavailable) s.modelPlan.unavailable = {};
  if (!s.modelPlan.tries) s.modelPlan.tries = {};
  return s.modelPlan;
}

export const isOn = () => cfg().on !== false;
export function setOn(on) { cfg().on = !!on; saveState(); return status(); }

export function strongest() {
  const un = cfg().unavailable;
  return STRONG.find((m) => !(un[m] && Date.now() - un[m] < DAY)) || BUILDER;
}

// Modellen en rolle faktisk kjører på.
export function modelFor(agent) {
  const phase = PHASE[agent.id];
  if (!isOn() || !phase) return { model: agent.model, phase: phase || 'rutine', byStandard: false };
  return { model: phase === 'build' ? BUILDER : strongest(), phase, byStandard: true };
}

// Feilen betyr «denne modellen har du ikke», ikke «du er tom for kvote».
export const MODEL_GONE = /requires usage credits|manage usage credits|model[^.\n]{0,40}(not found|not available|does not exist|isn't available|not supported)|invalid model|unknown model|do(es)? not have access to[^.\n]{0,30}model/i;

// Merk modellen som utilgjengelig. Returnerer neste trinn på stigen, eller null hvis vi er nederst.
export function markUnavailable(model) {
  const i = STRONG.indexOf(model);
  if (i < 0 || i === STRONG.length - 1) return null;
  cfg().unavailable[model] = Date.now();
  saveState();
  return strongest();
}

// --- Byggeplanen: planleggerens leveranse, byggerens oppskrift ---
export function planPath(project, stepId) {
  return path.join(WIKI, project.id, 'context', `byggeplan-${stepId}.md`);
}
export function hasPlan(project, stepId) {
  try { return fs.statSync(planPath(project, stepId)).size > 200; } catch { return false; }
}
// Planleggeren er en lese-rolle. Maideon lagrer svaret dens som byggeplan (samme mønster som
// Motion graphics): rollen får ingen skrivetilgang, koden skriver fila.
export function savePlan(project, stepId, text, model) {
  const body = String(text || '').replace(/```(?:maideon|amind)[\s\S]*?```/g, '').trim();
  if (body.length < 200) return false;
  const file = planPath(project, stepId);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `<!-- Byggeplan for steg «${stepId}». Skrevet av planleggeren (${model}) ${new Date().toISOString().slice(0, 10)}. Byggeren følger denne. -->\n\n${body}\n`);
  return true;
}
// Har planleggeren feilet to ganger på samme steg, bygger vi uten plan i stedet for å stå fast.
export function planTry(project, stepId) {
  const k = `${project.id}:${stepId}`;
  const c = cfg(); c.tries[k] = (c.tries[k] || 0) + 1; saveState();
  return c.tries[k];
}
export const planTries = (project, stepId) => cfg().tries[`${project.id}:${stepId}`] || 0;

export function planTask(stepId, project, bookTitle) {
  return `BYGGEPLAN for steget «${bookTitle || stepId}» i ${project.name}. Du planlegger, du bygger ikke. `
    + 'Les PRD, design og koden som finnes. Svaret ditt lagres som byggeplan og følges av en annen modell (Sonnet) som ikke har lest det du har lest, så skriv det den trenger for å gjøre jobben riktig uten å gjette. '
    + 'Planen skal ha: 1) Mål og hva som er ferdig-kriteriet. 2) Arkitektur og valgene du har tatt, med én linje begrunnelse hver. 3) Filer som skal lages eller endres, med sti og hva som skal stå i hver. '
    + '4) Rekkefølgen, som nummererte steg som hvert kan testes. 5) Fallgruver og ting byggeren IKKE skal gjøre. 6) Slik sjekkes det: kommandoer og hva som skal sees. '
    + 'Skriv planen som vanlig markdown i svaret, før rapportblokka. Ikke skriv selve koden, bare det som trengs for å unngå feil (signaturer, datafelter, navn).';
}

// Avsnittet rollen får i prompten.
export function modelSection(agent, project, stepId) {
  const { phase, byStandard } = modelFor(agent);
  if (!byStandard) return '';
  const plans = project ? PLAN_STEPS.filter((s) => hasPlan(project, s)).map((s) => planPath(project, s)) : [];
  const lines = ['', '', '## Arbeidsdeling (Maideons modellstandard)',
    'Den kraftigste modellen planlegger og kontrollerer. Sonnet bygger. Slik blir resultatet bedre, billigere og raskere.'];
  if (phase === 'plan') lines.push('Du PLANLEGGER. Skriv så konkret at byggeren kan følge planen uten å gjette: filer, rekkefølge, valg og ferdig-kriterier. Ikke skriv hele koden selv.');
  if (phase === 'build') {
    lines.push('Du BYGGER. Følg byggeplanen steg for steg. Les den først, og bli kjent med hva som skal skje før du skriver kode.',
      'Avvik fra planen bare når den er feil eller umulig, og si da hva du endret og hvorfor i rapporten. Ikke planlegg arkitekturen på nytt.');
    lines.push(plans.length ? `Byggeplan(er): ${plans.join(' · ')}` : 'Det finnes ingen byggeplan for dette steget. Les PRD og design, og hold endringen liten.');
  }
  if (phase === 'review') {
    lines.push('Du KONTROLLERER. Sjekk det som er bygget mot byggeplanen, PRD og standardene. Finn feil og avvik, og si konkret hva byggeren må rette (fil og linje).',
      'Du retter ikke selv: send rettingen til byggeren med "handoff".');
    if (plans.length) lines.push(`Byggeplan(er) å kontrollere mot: ${plans.join(' · ')}`);
  }
  return lines.join('\n');
}

export function status() {
  const c = cfg();
  const un = Object.entries(c.unavailable).filter(([, at]) => Date.now() - at < DAY).map(([m]) => m);
  return { on: isOn(), strongest: strongest(), builder: BUILDER, ladder: STRONG, unavailable: un, phases: PHASE, planSteps: PLAN_STEPS };
}

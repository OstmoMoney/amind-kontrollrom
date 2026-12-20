// Filmkøen: én film om gangen, laget av Filmskaperen og rendret av Maideon.
//
// LÅST I KODEN, ikke overlatt til en agent:
//   • Brag er standarden. Hvert prosjekt får sin brag-film automatisk når MVP-en er bygget (BRAG_AFTER).
//   • De andre stilene lages bare når brukeren velger dem i Motion graphics.
//   • Filmskaperen skriver bare i data/film/<prosjekt>/<stil>, aldri i prosjektet.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, bus, getState, saveState, emit, logEvent, seeds } from './store.mjs';
import { runAgent, isRunning, tokenFreezeStatus } from './runner.mjs';
import { FILM_DIR, filmMissing } from './film.mjs';
import { STYLES, FORMATS, listMotion, attachFilm } from './motion.mjs';

export const FILMMAKER = 'filmskaper';
export const BRAG_AFTER = 'mvp';
const MAX_AUTO = 2;
const MEDIA = path.join(ROOT, 'public', 'media', 'motion');
const SIZE = { '9:16': '1080×1920', '16:9': '1920×1080', '1:1': '1080×1080' };
let live = null; // { project, style, phase: 'lager'|'rendrer', progress }

function cfg() { const s = getState(); if (!s.films) s.films = {}; s.films.queue ??= []; s.films.tries ??= {}; s.films.errors ??= {}; s.films.off ??= {}; return s.films; }
const changed = (pid) => { saveState(); emit('film', { project: pid }); };

export function filmStatus(pid) {
  const c = cfg();
  return { missing: filmMissing(), current: live?.project === pid ? live : null, busyElsewhere: !!live && live.project !== pid,
    queue: c.queue.filter((j) => j.project === pid).map((j) => j.style), errors: c.errors[pid] || {}, frozen: tokenFreezeStatus().frozen };
}

export function orderFilms(project, { styles, wish = '', format = '9:16', auto = false } = {}) {
  if (!project?.path || !fs.existsSync(project.path)) throw new Error('Prosjektet har ingen kodemappe ennå.');
  const miss = filmMissing();
  if (miss.length) throw new Error(`Mangler ${miss.join(' og ')} på maskinen. Det trengs for å lage filmen.`);
  const want = [...new Set(Array.isArray(styles) ? styles : [])].filter((s) => STYLES.some((x) => x.id === s));
  if (!want.length) throw new Error('Velg minst én film.');
  const c = cfg(); let n = 0;
  for (const style of want) {
    if ((live?.project === project.id && live.style === style) || c.queue.some((j) => j.project === project.id && j.style === style)) continue;
    c.queue.push({ project: project.id, style, wish: String(wish || '').slice(0, 1500), format: FORMATS.includes(format) ? format : '9:16', auto });
    if (c.errors[project.id]) delete c.errors[project.id][style];
    if (style === 'brag') delete c.off[project.id];
    n++;
  }
  changed(project.id); next();
  return n;
}

export function cancelFilm(pid, style) { const c = cfg(); c.queue = c.queue.filter((j) => !(j.project === pid && j.style === style)); changed(pid); }
// Sletter brukeren brag-filmen selv, skal den ikke komme tilbake av seg selv.
export function filmDeleted(pid, style) { if (style === 'brag') { cfg().off[pid] = true; saveState(); } }

function taskFor(job, project) {
  const st = STYLES.find((s) => s.id === job.style), dir = path.join(FILM_DIR, project.id, job.style);
  const cmd = `node "${path.join(ROOT, 'scripts', 'film.mjs').replace(/\\/g, '/')}"`;
  const others = listMotion(project).videos.filter((v) => v.film && v.id !== job.style).map((v) => v.title);
  return `Lag filmen «${st.name}» (stil: ${job.style}) for ${project.name}.
- Format: ${job.format}, altså ${SIZE[job.format]}.
- Prosjektets kode (bare lesing): ${project.path}
- Mappa du jobber i og leverer i: ${dir}
- Framgangsmåte: ${path.join(ROOT, 'skills', 'brag', 'SKILL.md')}${job.style === 'brag' ? '' : `, og uttrykket for «${job.style}» i ${path.join(ROOT, 'skills', 'motion-graphics', 'SKILL.md')}`}
- Kommandoene: ${cmd} stills 0.5 2.2 4 · ${cmd} asset <fil i prosjektet> · ${cmd} capture <http://localhost:port> <navn>
${fs.existsSync(path.join(dir, 'film.html')) ? '- Det finnes en tidligere versjon i mappa (film.html). Les den før du bestemmer om du endrer den eller lager ny.\n' : ''}${others.length ? `- Prosjektet har alt disse filmene, så velg en annen vinkel: ${others.join(', ')}\n` : ''}${job.wish ? `\nBrukerens ønske for denne filmen (går foran stilen, men ikke foran lovene):\n${job.wish}` : '\nIngen spesielle ønsker. Finn den beste vinkelen selv.'}`;
}

function fail(job, text) {
  const c = cfg(); (c.errors[job.project] ??= {})[job.style] = String(text).slice(0, 300);
  logEvent({ agentId: FILMMAKER, kind: 'error', text: `Filmen «${job.style}» ble ikke ferdig: ${String(text).slice(0, 200)}` });
  live = null; c.current = null; changed(job.project); setTimeout(next, 1500);
}

function next() {
  if (live || isRunning(FILMMAKER) || tokenFreezeStatus().frozen) return;
  const c = cfg(), job = c.queue[0];
  if (!job) return;
  const project = seeds().projects.find((p) => p.id === job.project);
  if (!project) { c.queue.shift(); saveState(); return next(); }
  const dir = path.join(FILM_DIR, project.id, job.style), film = path.join(dir, 'film.html');
  fs.mkdirSync(dir, { recursive: true });
  const before = fs.existsSync(film) ? fs.statSync(film).mtimeMs : 0;
  try {
    runAgent(FILMMAKER, { task: taskFor(job, project), reason: job.auto ? 'brag er standard' : 'bestilt film', project: project.id, noHandoff: true,
      film: { dir, project: project.path },
      onDone: (report) => {
        const now = fs.existsSync(film) ? fs.statSync(film).mtimeMs : 0;
        if (now <= before) return fail(job, report.status === 'error' ? report.summary : 'Filmskaperen leverte ingen ny film. ' + (report.question || report.summary || ''));
        render(job, project, dir);
      } });
  } catch (e) { // budsjett, frys o.l.: la jobben stå i køen og prøv igjen senere
    c.errors[job.project] = { ...(c.errors[job.project] || {}), [job.style]: 'Venter: ' + e.message }; changed(job.project); return;
  }
  c.queue.shift(); if (c.errors[job.project]) delete c.errors[job.project][job.style];
  c.current = job;
  live = { project: job.project, style: job.style, phase: 'lager', progress: 0 };
  changed(job.project);
}

function render(job, project, dir) {
  live = { ...live, phase: 'rendrer' }; changed(project.id);
  const name = `${job.style}-${Date.now()}.mp4`, out = path.join(MEDIA, project.id, name);
  const child = spawn(process.execPath, [path.join(ROOT, 'scripts', 'film-render.mjs'), dir, out], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  const kill = setTimeout(() => child.kill(), 20 * 60e3);
  let buf = '', ok = null, err = 'Renderingen stoppet.', sent = 0;
  child.stdout.on('data', (d) => {
    buf += d; let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (l.startsWith('p ')) { live.progress = Number(l.slice(2)) || 0; if (Date.now() - sent > 1500) { sent = Date.now(); emit('film', { project: project.id }); } }
      else if (l.startsWith('ok ')) ok = JSON.parse(l.slice(3)); else if (l.startsWith('feil ')) err = l.slice(5);
    }
  });
  child.on('error', (e) => { err = e.message; });
  child.on('close', () => {
    clearTimeout(kill);
    if (!ok) return fail(job, err);
    let share = ''; try { share = fs.readFileSync(path.join(dir, 'share-copy.txt'), 'utf8').trim(); } catch { /* valgfri */ }
    try { attachFilm(project, { style: job.style, file: name, info: ok, share, wish: job.wish }); } catch (e) { return fail(job, e.message); }
    logEvent({ agentId: FILMMAKER, kind: 'done', text: `Filmen «${job.style}» for ${project.name} er klar i Motion graphics.` });
    live = null; cfg().current = null; changed(project.id); setTimeout(next, 1500);
  });
}

// Reklamemakeren kan bestille en film i rapporten sin.
bus.on('change', (e) => {
  if (e?.type !== 'film-order') return;
  const p = seeds().projects.find((x) => x.id === e.payload.project);
  try { orderFilms(p, e.payload); } catch (err) { logEvent({ agentId: FILMMAKER, kind: 'error', text: err.message }); }
});

// Skal prosjektet få brag-filmen sin nå?
export function bragDue(project) {
  if (!project?.path || !project.pipeline?.steps?.some((s) => s.id === BRAG_AFTER && s.state === 'done')) return false;
  const c = cfg();
  if (c.off[project.id] || (c.tries[project.id] || 0) >= MAX_AUTO) return false;
  if (live?.project === project.id && live.style === 'brag') return false;
  if (c.queue.some((j) => j.project === project.id && j.style === 'brag')) return false;
  return !listMotion(project).videos.some((v) => v.film && v.style === 'brag');
}

export function tickFilms() {
  // Ble Maideon startet på nytt midt i en film, tas den opp igjen én gang.
  const f = cfg();
  if (!live && f.current) {
    const job = f.current; f.current = null;
    if (!job.resumed) f.queue.unshift({ ...job, resumed: true }); else (f.errors[job.project] ??= {})[job.style] = 'Avbrutt da Maideon ble startet på nytt. Lag filmen på nytt.';
    saveState();
  }
  if (!filmMissing().length) for (const p of seeds().projects) {
    if (!bragDue(p) || !fs.existsSync(p.path)) continue;
    const c = cfg(); c.tries[p.id] = (c.tries[p.id] || 0) + 1;
    logEvent({ agentId: FILMMAKER, kind: 'info', text: `${p.name} er bygget. Brag-filmen lages nå, som standard.` });
    orderFilms(p, { styles: ['brag'], auto: true, format: /app|spill/i.test(p.kind || '') ? '9:16' : '16:9' });
  }
  next();
}

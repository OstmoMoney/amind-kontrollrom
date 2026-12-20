// Motion graphics i Maideon.
//
// PRINSIPP: skills er bygget inn som kode, ikke noe brukeren installerer.
// Maideon-brukere skal aldri trenge å kjøre `npx skills add`, installere Remotion, Manim, Python,
// ffmpeg eller en plugin for å lage en video. Det Maideon lærte av skillene under, er skrevet om
// til Maideons egen motor (public/motion.js), som tegner videoen live i nettleseren fra en
// redigerbar spesifikasjon (JSON) og eksporterer MP4/WebM uten noe annet installert.
// Det samme gjelder alle skills Maideon tar inn: oppskriften bygges inn i koden eller i rollens
// instruks, og agenten bruker den uten at brukeren må installere noe.
//
// Stilene og skillene de bygger på (testet mot Maideon i des. 2026, alle vurdert trygge):
//   produkt   ← Remotion-skills (remotion-dev/skills): polert produktvideo, scenebytter, typografi
//   diagram   ← manim_skill (adithya-s-k, MIT): tegnede streker, presise forklaringsdiagrammer
//   forteller ← manim-skill (Yusuke710, MIT): manus først, tale styrer timingen, teksting
//   tegnet    ← animation-studio (Afaq Rashid, MIT): håndtegnet «boil», figurer, musikk på takt
// Vi kopierer ikke kode eller tekst fra skillene; motoren er Maideons egen.
//
// Lagring: data/motion/<prosjekt-id>.json (gitignored, per installasjon).
// Et prosjekt har ingen videoer før Reklamemakeren har laget dem fra prosjektets EGEN kode og
// design (farger, navn, tekster). Maideons design brukes bare på Maideons egne eksempler.
//
// TO TING ER LÅST I KODEN, ikke overlatt til en agent:
//  1. Brag er standarden. Hvert prosjekt får en EKTE brag-film (egen HTML-film rendret til MP4, se
//     lib/filmjobs.mjs) når MVP-en er bygget. De andre stilene er valg brukeren tar.
//     Canvas-motoren under brukes bare til Maideons egne eksempler og gamle utkast.
//  2. Scenetypene problem/playbook/roles/connect/local tegner MAIDEONS egen agent-by (sverm,
//     gående agent, 127.0.0.1, read/write-kort, modell-hub). De er derfor låst til Maideons egne
//     demoer. Prosjektvideoer kan BARE bruke nøytrale typer (intro/hook/feature/stat/cta/outro),
//     som ikke tegner noe Maideon-spesifikt. Slik kan en prosjektvideo aldri ende opp som en
//     Maideon-demo med nye farger og navn — innholdet OG formen kommer fra prosjektet selv.
import fs from 'node:fs';
import path from 'node:path';
import { DATA, ROOT } from './store.mjs';

const DIR = path.join(DATA, 'motion');
export const SHOWCASE = '_maideon';

export const STYLES = [
  { id: 'brag', name: 'Brag', skill: 'Brag', source: 'github.com/latent-spaces/brag', license: 'MIT', always: true,
    what: 'Standard, lages alltid: en kort lanseringsfilm som viser produktet i bruk, med sterk krok og musikk på takt.' },
  { id: 'produkt', name: 'Produkt', skill: 'Remotion', source: 'github.com/remotion-dev/skills', license: 'Remotion-lisens (skills-teksten er ikke kopiert)',
    what: 'Rolig og påkostet: kameraet følger én hel handling i produktet, fra start til slutt.' },
  { id: 'diagram', name: 'Diagram', skill: 'manim_skill', source: 'github.com/adithya-s-k/manim_skill', license: 'MIT',
    what: 'Forklarer hvordan det virker: streker tegnes og bygger seg opp til den ekte skjermen.' },
  { id: 'forteller', name: 'Forteller', skill: 'manim-skill (Yusuke710)', source: 'github.com/Yusuke710/manim-skill', license: 'MIT',
    what: 'Manus først: en liten fortelling der tekstingen styrer timingen.' },
  { id: 'tegnet', name: 'Tegnet', skill: 'animation-studio', source: 'github.com/i-afaqrashid/claude-animation-studio', license: 'MIT',
    what: 'Håndtegnet og leken: en liten sketsj om folk som bruker produktet.' },
  { id: 'kinetisk', name: 'Kinetisk', skill: 'HyperFrames', source: 'github.com/heygen-com/hyperframes', license: 'Apache-2.0 (ingen kode kopiert)', filmOnly: true,
    what: 'Ordene er filmen: typografi som slår inn på takten og blir til skjermene i produktet.' }
];
const STYLE_IDS = STYLES.map((s) => s.id);
// Nøytrale scenetyper: trygge for alle prosjekter, tegner ingenting Maideon-spesifikt.
export const GENERIC_KINDS = ['intro', 'hook', 'feature', 'stat', 'cta', 'outro'];
// Maideon-demotyper: tegner agent-byen. Kun lov i Maideons egne eksempler (_maideon).
const SHOWCASE_ONLY_KINDS = ['problem', 'playbook', 'roles', 'connect', 'local'];
const ALL_KINDS = [...GENERIC_KINDS, ...SHOWCASE_ONLY_KINDS];
export const FORMATS = ['16:9', '9:16', '1:1'];

const scene = (kind, dur, kicker, title, sub = '', items = [], say = '') => ({ kind, dur, kicker, title, sub, items, say });

// Maideon selv: de fire videoene som ble laget med skillene, med originalene ved siden av.
function showcaseVideos() {
  const brand = { name: 'Maideon', tagline: 'Orchestrate your own agent city.', url: 'maideon.com', accent: '#5be3c4', bg: '#121110' };
  const tools = ['Claude', 'GPT', 'Gemini', 'OpenCode · NVIDIA', 'GitHub', 'Cloudflare', 'Email'];
  const steps = ['Validate', 'PRD', 'Design', 'Build', 'Test', 'Launch'];
  const v = (id, style, title, original, scenes) => ({ id, title, style, format: '16:9', music: true, brand: { ...brand }, original, scenes });
  return [
    v('produkt', 'produkt', 'Lansering · Remotion-stil', '/media/motion/_maideon/remotion.mp4', [
      scene('intro', 3.5, 'The control room for AI agents', 'Maideon', 'Orchestrate your own agent city.'),
      scene('playbook', 6, 'Roles, not personalities', 'One agent walks the playbook', 'Each step is an access profile.', steps),
      scene('connect', 5, 'Plug in your models', 'Claude, GPT, Gemini and more', '', [...tools, 'Local model']),
      scene('local', 4.5, '127.0.0.1', 'Runs locally.', 'You own everything.'),
      scene('outro', 4, 'maideon.com', 'Orchestrate your own agent city.', '')
    ]),
    v('diagram', 'diagram', 'Sverm mot én agent · Manim-stil', '/media/motion/_maideon/manim-adithya.mp4', [
      scene('intro', 3.5, 'A local control room for AI agents', 'Maideon', ''),
      scene('problem', 6, 'Agent swarm', 'Personas talking past each other', 'Lost context. Rising costs.'),
      scene('playbook', 7, 'One agent', 'A role is an access profile.', 'Enforced in code, not in the prompt.', ['Read', 'Write', 'Read', 'Write', 'Read']),
      scene('connect', 5, '127.0.0.1 · you own everything', 'Connected, locally', '', tools),
      scene('outro', 4, 'maideon.com', 'Orchestrate your own agent city.', '')
    ]),
    v('forteller', 'forteller', 'Forklart med stemme · Yusuke-stil', '/media/motion/_maideon/manim-yusuke.mp4', [
      scene('intro', 4, 'Maideon', 'Meet Maideon', 'A local control room for AI agents.', [], 'Meet Maideon, a local control room for AI agents.'),
      scene('problem', 6, 'Not a swarm', 'One agent walks a playbook', '', [], 'Instead of a swarm of agents with personalities, one agent walks a playbook.'),
      scene('roles', 6, 'Roles', 'Enforced in code, not in the prompt', '', ['Tester · read', 'Builder · write', 'Guard · read'], 'At each step it takes on a role. And each role is an access profile, enforced in code.'),
      scene('connect', 5, 'Connected', 'Your models, your tools', '', tools, 'It connects to your models and your tools.'),
      scene('local', 4, 'Local', 'Runs locally. You own it.', '', [], 'And it all runs on your machine.'),
      scene('outro', 4, 'maideon.com', 'Orchestrate your own agent city.', '', [], 'Orchestrate your own agent city.')
    ]),
    v('tegnet', 'tegnet', 'Agent-byen · animation-studio-stil', '/media/motion/_maideon/animation-studio.mp4', [
      scene('intro', 3, '', 'Maideon', 'your goal: launch my app'),
      scene('playbook', 8, 'roles, not personalities', 'A new hat at every building', '', ['Product', 'Design', 'Build', 'Test', 'Guard', 'Ad']),
      scene('local', 5, 'costs money?', 'You approve ✓', 'Your machine. Your city.'),
      scene('connect', 4, '', 'Plug it all in', '', ['Claude', 'GPT', 'Gemini', 'GitHub', 'Cloudflare', 'Email']),
      scene('outro', 4, 'maideon.com', 'Orchestrate your own agent city.', '')
    ])
  ];
}

const str = (x, n) => String(x ?? '').slice(0, n);
const hex = (x, d) => (/^#[0-9a-f]{6}$/i.test(String(x || '')) ? String(x) : d);

// Godtar bare kjente felt, så en agent eller et skjema ikke kan legge inn hva som helst.
// showcase=true (kun Maideons egne _maideon-eksempler) låser opp agent-by-scenetypene;
// alle andre (ekte prosjekter) får bare nøytrale typer, med 'feature' som fallback.
export function cleanVideo(v, fallbackId, showcase = false) {
  const style = STYLE_IDS.includes(v?.style) ? v.style : 'produkt';
  const allowed = showcase ? ALL_KINDS : GENERIC_KINDS;
  const kindFallback = showcase ? 'intro' : 'feature';
  const scenes = (Array.isArray(v?.scenes) ? v.scenes : []).slice(0, 14).map((s) => ({
    kind: allowed.includes(s?.kind) ? s.kind : kindFallback,
    dur: Math.min(20, Math.max(1, Number(s?.dur) || 4)),
    kicker: str(s?.kicker, 80), title: str(s?.title, 120), sub: str(s?.sub, 160),
    items: (Array.isArray(s?.items) ? s.items : []).slice(0, 10).map((x) => str(x, 40)).filter(Boolean),
    say: str(s?.say, 300)
  }));
  const original = typeof v?.original === 'string' && /^\/media\/motion\/[\w-]+\/[\w.-]+\.(mp4|webm)$/.test(v.original) ? v.original : null;
  const media = (x) => (typeof x === 'string' && /^\/media\/motion\/[\w-]+\/[\w.-]+\.(mp4|webm)$/.test(x) ? x : null);
  return {
    ...(v?.film && original ? { film: true, prev: media(v.prev), seconds: Number(v.seconds) || 0, share: str(v.share, 600), wish: str(v.wish, 1500), madeAt: str(v.madeAt, 30) } : {}),
    id: str(v?.id || fallbackId || style, 40).replace(/[^\w-]/g, '') || style,
    title: str(v?.title, 80) || 'Video', style,
    format: FORMATS.includes(v?.format) ? v.format : '16:9',
    music: v?.music !== false,
    brand: {
      name: str(v?.brand?.name, 60), tagline: str(v?.brand?.tagline, 120), url: str(v?.brand?.url, 80),
      accent: hex(v?.brand?.accent, '#5be3c4'), bg: hex(v?.brand?.bg, '#121110')
    },
    original, scenes: scenes.length ? scenes : [scene('intro', 4, '', 'Tittel', '')]
  };
}

const file = (pid) => path.join(DIR, `${pid}.json`);

export function listMotion(project) {
  const pid = project?.id || SHOWCASE;
  const showcase = pid === SHOWCASE;
  try {
    const saved = JSON.parse(fs.readFileSync(file(pid), 'utf8'));
    if (Array.isArray(saved.videos) && saved.videos.length) return { videos: saved.videos.map((v) => cleanVideo(v, undefined, showcase)), saved: true };
  } catch {}
  const videos = showcase ? showcaseVideos() : [];
  return { videos: videos.map((v) => cleanVideo(v, undefined, showcase)), saved: false };
}

function writeAll(pid, videos) {
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = file(pid) + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ videos, updatedAt: new Date().toISOString() }, null, 2));
  fs.renameSync(tmp, file(pid));
}

export function saveVideo(project, video) {
  const pid = project?.id || SHOWCASE;
  const { videos } = listMotion(project);
  const v = cleanVideo(video, undefined, pid === SHOWCASE);
  const i = videos.findIndex((x) => x.id === v.id);
  if (i >= 0) { if (videos[i].film) throw new Error('En ferdig film endres ved å lage den på nytt med et ønske.'); v.original = videos[i].original; videos[i] = v; } else { if (videos.length >= 12) throw new Error('Maks 12 videoer per prosjekt.'); videos.push(v); }
  writeAll(pid, videos);
  return v;
}

export function resetVideo(project, id) {
  const pid = project?.id || SHOWCASE;
  const def = (pid === SHOWCASE ? showcaseVideos() : []).map((v) => cleanVideo(v, undefined, pid === SHOWCASE)).find((v) => v.id === id);
  if (!def) throw new Error('Prosjektvideoer har ingen standardversjon. Be Reklamemakeren lage dem på nytt.');
  return saveVideo(project, def);
}

// En ferdig rendret film legges inn på prosjektet. Forrige versjon beholdes, eldre slettes.
export function attachFilm(project, { style, file: name, info, share = '', wish = '' }) {
  const { videos } = listMotion(project), st = STYLES.find((s) => s.id === style), url = (n) => `/media/motion/${project.id}/${n}`;
  const i = videos.findIndex((v) => v.id === style), old = i >= 0 ? videos[i] : null;
  if (old?.film) removeMedia(old.prev);
  const v = cleanVideo({ ...(old && !old.film ? { brand: old.brand } : old || {}), id: style, style, film: true, title: `${project.name} · ${st.name}`,
    format: info.width === info.height ? '1:1' : info.width > info.height ? '16:9' : '9:16', original: url(name), prev: old?.film ? old.original : null,
    seconds: info.duration, share, wish, madeAt: new Date().toISOString(), scenes: [] });
  writeAll(project.id, [...(style === 'brag' ? [v] : []), ...videos.filter((x) => x.id !== style), ...(style === 'brag' ? [] : [v])]);
  return v;
}

function removeMedia(url) {
  if (!url || !/^\/media\/motion\/[\w-]+\/[\w.-]+\.(mp4|webm)$/.test(url)) return;
  const f = path.join(ROOT, 'public', url);
  for (const x of [f, f.replace(/\.(mp4|webm)$/, '.jpg')]) fs.rmSync(x, { force: true });
}

export function deleteVideo(project, id) {
  const pid = project?.id || SHOWCASE;
  const { videos } = listMotion(project);
  const gone = videos.find((v) => v.id === id);
  if (gone?.film) { removeMedia(gone.original); removeMedia(gone.prev); }
  writeAll(pid, videos.filter((v) => v.id !== id));
}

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
//  1. «brag» er alltid med. Det er den innebygde hovedstilen; hver prosjektvideo-leveranse
//     skal inneholde minst én brag-video. Den er ikke et valgfritt alternativ på linje med de andre.
//  2. Scenetypene problem/playbook/roles/connect/local tegner MAIDEONS egen agent-by (sverm,
//     gående agent, 127.0.0.1, read/write-kort, modell-hub). De er derfor låst til Maideons egne
//     demoer. Prosjektvideoer kan BARE bruke nøytrale typer (intro/hook/feature/stat/cta/outro),
//     som ikke tegner noe Maideon-spesifikt. Slik kan en prosjektvideo aldri ende opp som en
//     Maideon-demo med nye farger og navn — innholdet OG formen kommer fra prosjektet selv.
import fs from 'node:fs';
import path from 'node:path';
import { DATA } from './store.mjs';

const DIR = path.join(DATA, 'motion');
export const SHOWCASE = '_maideon';

export const STYLES = [
  { id: 'brag', name: 'Brag', skill: 'Brag', source: 'built-in (Maideon)', license: 'Maideon', always: true,
    what: 'Innebygd hovedstil, alltid med: rask, selvsikker showcase-reklame for TikTok/Reels med sterk hook, tydelige poeng, kraftig glød og CTA.' },
  { id: 'produkt', name: 'Produkt', skill: 'Remotion', source: 'github.com/remotion-dev/skills', license: 'Remotion-lisens (skills-teksten er ikke kopiert)',
    what: 'Polert lanseringsvideo: nodenett, glatte scenebytter, tydelig typografi.' },
  { id: 'diagram', name: 'Diagram', skill: 'manim_skill', source: 'github.com/adithya-s-k/manim_skill', license: 'MIT',
    what: 'Forklaring i 3Blue1Brown-stil: streker som tegnes, presise diagrammer.' },
  { id: 'forteller', name: 'Forteller', skill: 'manim-skill (Yusuke710)', source: 'github.com/Yusuke710/manim-skill', license: 'MIT',
    what: 'Manus først: fortellerstemme og teksting styrer timingen.' },
  { id: 'tegnet', name: 'Tegnet', skill: 'animation-studio', source: 'github.com/i-afaqrashid/claude-animation-studio', license: 'MIT',
    what: 'Håndtegnet kortfilm: skjelvende streker, en liten agent-figur, musikk på takt.' }
];
const STYLE_IDS = STYLES.map((s) => s.id);
// Nøytrale scenetyper: trygge for alle prosjekter, tegner ingenting Maideon-spesifikt.
export const GENERIC_KINDS = ['intro', 'hook', 'feature', 'stat', 'cta', 'outro'];
// Maideon-demotyper: tegner agent-byen. Kun lov i Maideons egne eksempler (_maideon).
const SHOWCASE_ONLY_KINDS = ['problem', 'playbook', 'roles', 'connect', 'local'];
const ALL_KINDS = [...GENERIC_KINDS, ...SHOWCASE_ONLY_KINDS];
const FORMATS = ['16:9', '9:16', '1:1'];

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
  return {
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
  if (i >= 0) { v.original = videos[i].original; videos[i] = v; } else { if (videos.length >= 12) throw new Error('Maks 12 videoer per prosjekt.'); videos.push(v); }
  writeAll(pid, videos);
  return v;
}

export function resetVideo(project, id) {
  const pid = project?.id || SHOWCASE;
  const def = (pid === SHOWCASE ? showcaseVideos() : []).map((v) => cleanVideo(v, undefined, pid === SHOWCASE)).find((v) => v.id === id);
  if (!def) throw new Error('Prosjektvideoer har ingen standardversjon. Be Reklamemakeren lage dem på nytt.');
  return saveVideo(project, def);
}

// Reklamemakeren leverer videoene i rapporten («motion»: {videos:[…]}); de lagres her.
// Brag er låst som alltid-med: leverer agenten ingen brag-video, lager vi den fra den sterkeste
// leveransen, så et prosjekt aldri står uten hovedversjonen.
export function saveFromReport(project, motion) {
  if (!project || !Array.isArray(motion?.videos)) return 0;
  let n = 0;
  const saved = [];
  for (const v of motion.videos.slice(0, 8)) { try { saved.push(saveVideo(project, v)); n++; } catch {} }
  if (n && !saved.some((v) => v.style === 'brag')) {
    const base = saved.find((v) => v.style === 'produkt') || saved[0];
    try { saveVideo(project, { ...base, id: 'brag', style: 'brag', format: '9:16', title: `${base.brand?.name || base.title} · Brag` }); n++; } catch {}
  }
  return n;
}

export function deleteVideo(project, id) {
  const pid = project?.id || SHOWCASE;
  const { videos } = listMotion(project);
  writeAll(pid, videos.filter((v) => v.id !== id));
}

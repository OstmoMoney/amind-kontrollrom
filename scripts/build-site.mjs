// Bygger den offentlige nettsiden (maideon.com) til site/public/.
// Bare forsiden og det den trenger følger med — aldri kontrollrommet, data/ eller wiki/.
// Offentlig modus (window.MAIDEON_PUBLIC) gjør innloggingskortet om til en venteliste,
// fordi innlogging og agentene bare kjører på eierens egen maskin.
//   node scripts/build-site.mjs   →   cd site && npx wrangler pages deploy
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'public');
const OUT = path.join(ROOT, 'site', 'public');

// Hviteliste: alt annet blir igjen hjemme.
const FILES = [
  'icon.svg', 'i18n.js',
  'i18n/common.en.js', 'i18n/landing.en.js',
  'media/maideon-demo-no.mp4', 'media/maideon-demo-en.mp4',
  'media/maideon-demo-no.jpg', 'media/maideon-demo-en.jpg'
];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const f of FILES) {
  const from = path.join(SRC, f), to = path.join(OUT, f);
  if (!fs.existsSync(from)) throw new Error('Mangler ' + f);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

let html = fs.readFileSync(path.join(SRC, 'landing.html'), 'utf8');
const flag = '<script>window.MAIDEON_PUBLIC=true</script>';
if (!html.includes('<script src="/i18n.js">')) throw new Error('Fant ikke i18n-skriptet i landing.html');
html = html.replace('<script src="/i18n.js">', flag + '<script src="/i18n.js">');
// gh-connect trengs ikke offentlig (innlogging via gh-CLI finnes bare lokalt).
html = html.replace('<script src="/gh-connect.js"></script>', '');
fs.writeFileSync(path.join(OUT, 'index.html'), html);

// Sikkerhetsnett: ingenting i bygget skal peke på lokale API-er utenom ventelista.
const leaks = (html.match(/['"`]\/(api\/(?!waitlist|me['"`])|auth\/|app\.html|connect\.html)/g) || []);
const sizes = FILES.map((f) => fs.statSync(path.join(OUT, f)).size).reduce((a, b) => a + b, 0) + html.length;
console.log(`site/public bygget: ${FILES.length + 1} filer, ${(sizes / 1e6).toFixed(1)} MB.` + (leaks.length ? ` (lokale lenker som er skjult i offentlig modus: ${[...new Set(leaks)].join(', ')})` : ''));

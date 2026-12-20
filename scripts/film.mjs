// Filmskaperens eneste kommando. Alt holdes inne i filmens egen mappe (data/film/<prosjekt>/<stil>).
//   node scripts/film.mjs stills 0.5 2.2 …      → stills/sheet.jpg + ett bilde per tidspunkt
//   node scripts/film.mjs asset <fil i prosjektet>  → kopierer bilde/ikon/skrift inn i mappa
//   node scripts/film.mjs capture <http://localhost:port/…> <navn>  → skjerm som kjører lokalt
import fs from 'node:fs';
import path from 'node:path';
import { FILM_DIR, filmStills, capture, sheet } from '../lib/film.mjs';

const real = (p) => fs.realpathSync.native(p);
const inside = (p, root) => { const r = path.relative(root, p); return !!r && !r.startsWith('..') && !path.isAbsolute(r); };
try {
  const dir = real(process.cwd());
  if (!inside(dir, real(FILM_DIR))) throw new Error('Kjør kommandoen i filmmappa.');
  const [cmd, ...a] = process.argv.slice(2);
  if (cmd === 'stills') {
    const times = a.map(Number).filter((n) => n >= 0 && n <= 90).slice(0, 40);
    if (!times.length) throw new Error('Skriv tidspunktene i sekunder: stills 0.5 2.2 4');
    const out = path.join(dir, 'stills');
    fs.rmSync(out, { recursive: true, force: true });
    const r = await filmStills(path.join(dir, 'film.html'), times, out);
    await sheet(r.files, path.join(out, 'sheet.jpg'));
    console.log(`OK. ${r.film.width}x${r.film.height}, ${r.film.duration} s. Åpne stills/sheet.jpg (rad for rad): ${times.join(' ')}`);
  } else if (cmd === 'asset') {
    const root = process.env.MAIDEON_FILM_PROJECT; if (!root) throw new Error('Mangler prosjektmappe.');
    const src = real(path.resolve(root, a[0] || ''));
    if (!inside(src, real(root))) throw new Error('Fila ligger utenfor prosjektet.');
    if (!/\.(png|jpe?g|webp|gif|svg|ttf|otf|woff2?)$/i.test(src)) throw new Error('Bare bilder, ikoner og skrifter.');
    if (fs.statSync(src).size > 15e6) throw new Error('Fila er for stor (maks 15 MB).');
    fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
    fs.copyFileSync(src, path.join(dir, 'assets', path.basename(src)));
    console.log(`OK. Bruk assets/${path.basename(src)}`);
  } else if (cmd === 'capture') {
    const u = new URL(a[0]);
    if (!['localhost', '127.0.0.1'].includes(u.hostname) || u.protocol !== 'http:' || ['4310', process.env.PORT].includes(u.port)) throw new Error('Bare prosjektets egen side på localhost.');
    const name = String(a[1] || 'skjerm').replace(/[^\w-]/g, '').slice(0, 40) || 'skjerm';
    await capture(u.href, path.join(dir, 'capture', name));
    console.log(`OK. capture/${name}.png og capture/${name}.html`);
  } else throw new Error('Ukjent kommando. Bruk stills, asset eller capture.');
} catch (e) { console.error('Feil: ' + e.message); process.exit(1); }

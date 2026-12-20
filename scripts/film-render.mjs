// Rendrer en ferdig film med lyd, i egen prosess så kontrollrommet aldri fryser.
//   node scripts/film-render.mjs <filmmappe> <ut.mp4>
// Skriver «p 0.42» underveis og «ok {json}» eller «feil …» til slutt.
import fs from 'node:fs';
import path from 'node:path';
import { renderFilm, filmInfo } from '../lib/film.mjs';
import { renderScore } from '../lib/filmaudio.mjs';

const [dir, out] = process.argv.slice(2);
const wav = out.replace(/\.mp4$/, '.wav');
try {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const film = path.join(dir, 'film.html');
  const info = await filmInfo(film);
  renderScore(info.audio || {}, info.duration, wav);
  await renderFilm(film, out, { audio: wav, onProgress: (p) => console.log('p ' + p.toFixed(3)) });
  console.log('ok ' + JSON.stringify({ width: info.width, height: info.height, duration: info.duration }));
} catch (e) { console.log('feil ' + e.message.replace(/\s+/g, ' ').slice(0, 300)); process.exitCode = 1; }
finally { fs.rmSync(wav, { force: true }); }

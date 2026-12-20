// Filmmotoren bak brag: gjør en HTML-film om til MP4.
//
// En film er én HTML-fil der hvert bilde er en ren funksjon av tiden:
//   window.FILM = { width, height, fps, duration, poster }   (poster = sekund for miniatyrbildet)
//   window.renderAt(t)                                        (tegn bildet ved t sekunder)
// Maideon åpner fila i nettleseren som allerede er på maskinen (Chrome eller Edge, uten vindu),
// tar ett bilde per rute og setter dem sammen med lyden i FFmpeg. Ingen npm-pakker.
//
// Nettleseren snakkes med over DevTools-protokollen, med en egen midlertidig profil. Filmen
// får aldri se brukerens egne innlogginger.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { DATA } from './store.mjs';

export const FILM_DIR = path.join(DATA, 'film');
const FFMPEG = () => process.env.MAIDEON_FFMPEG || 'ffmpeg';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function findBrowser() {
  const env = process.env;
  const list = [env.MAIDEON_BROWSER,
    ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((d) => [
      path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  return list.find((f) => f && fs.existsSync(f)) || null;
}

// Det som mangler på maskinen for å lage film, i klartekst. Tom liste = klar.
let toolsAt = 0, toolsMissing = [];
export function filmMissing() {
  if (Date.now() - toolsAt < 60e3) return toolsMissing;
  toolsMissing = [];
  if (!findBrowser()) toolsMissing.push('Chrome eller Edge');
  if (spawnSync(FFMPEG(), ['-version'], { windowsHide: true, stdio: 'ignore' }).status !== 0) toolsMissing.push('FFmpeg');
  toolsAt = Date.now();
  return toolsMissing;
}

// Åpner en side i en nettleser uten vindu. Returnerer { send, eval, shot, close }.
export async function openPage(url, { width, height, scale = 1, lang = 'nb-NO', init = '', onlyDir = null }) {
  const bin = findBrowser();
  if (!bin) throw new Error('Fant verken Chrome eller Edge på maskinen.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'maideon-film-'));
  const child = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb',
    `--lang=${lang}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let ws;
  const close = async () => {
    try { ws?.close(); } catch { /* */ }
    if (child.exitCode === null) { child.kill(); await Promise.race([once(child, 'exit'), sleep(3000)]); }
    for (let i = 0; i < 5; i++) { try { fs.rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(300); } }
  };
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    let port;
    for (let i = 0; i < 100 && !port; i++) { try { port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim(); } catch { /* */ } if (!port) await sleep(100); }
    if (!port) throw new Error('Nettleseren startet ikke.');
    const tab = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === 'page');
    ws = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = () => bad(new Error('Fikk ikke kontakt med nettleseren.')); });
    let id = 0; const waiting = new Map(), errors = [];
    // Filmen er skrevet av en agent: den får bare lese sin egen mappe, og aldri nettet.
    const allowed = (u) => {
      if (/^(data|blob):/.test(u)) return true;
      try { const r = path.relative(fs.realpathSync.native(onlyDir), fs.realpathSync.native(fileURLToPath(u.split(/[?#]/)[0]))); return !r.startsWith('..') && !path.isAbsolute(r); } catch { return false; }
    };
    let loaded; const load = new Promise((r) => (loaded = r));
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (w) { if (m.error) w.bad(new Error(m.error.message)); else w.ok(m.result); } }
      else if (m.method === 'Page.loadEventFired') loaded();
      else if (m.method === 'Fetch.requestPaused') send(...(allowed(m.params.request.url) ? ['Fetch.continueRequest', { requestId: m.params.requestId }] : ['Fetch.failRequest', { requestId: m.params.requestId, errorReason: 'AccessDenied' }])).catch(() => {});
      else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    ws.onclose = () => { for (const w of waiting.values()) w.bad(new Error('Nettleseren ble lukket.')); waiting.clear(); };
    const send = (method, params = {}) => new Promise((ok, bad) => { const n = ++id; waiting.set(n, { ok, bad }); ws.send(JSON.stringify({ id: n, method, params })); });
    const evaluate = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
    if (onlyDir) await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
    if (init) await send('Page.addScriptToEvaluateOnNewDocument', { source: init });
    await send('Page.navigate', { url });
    await Promise.race([load, sleep(30000)]);
    const shot = async (opt = { format: 'png' }) => Buffer.from((await send('Page.captureScreenshot', opt)).data, 'base64');
    return { send, eval: evaluate, shot, close, errors };
  } catch (err) { await close(); throw err; }
}

async function openFilm(file) {
  const probe = await openPage(pathToFileURL(file).href, { width: 1080, height: 1920, onlyDir: path.dirname(file) });
  try {
    await probe.eval('document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{throw new Error("Bildet mangler: "+i.src)})))).then(()=>window.filmReady||true).then(()=>true)');
    const film = await probe.eval('window.FILM && typeof window.renderAt==="function" ? ({...window.FILM}) : null');
    if (!film) throw new Error('Filmen mangler window.FILM eller window.renderAt.');
    const { width, height, fps, duration } = film;
    if (!([width, height].every((n) => Number.isInteger(n) && n >= 320 && n <= 3840 && n % 2 === 0) && fps >= 12 && fps <= 60 && duration >= 3 && duration <= 90)) throw new Error('Filmen har ugyldig størrelse, bildefrekvens eller lengde.');
    await probe.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    return { page: probe, film };
  } catch (err) { await probe.close(); throw err; }
}

export async function filmInfo(file) { const { page, film } = await openFilm(file); await page.close(); return film; }

// Stillbilder ved gitte tidspunkt, for å se over filmen før full rendring.
export async function filmStills(file, times, outDir) {
  const { page, film } = await openFilm(file);
  try {
    fs.mkdirSync(outDir, { recursive: true });
    const out = [];
    for (const t of times) {
      await page.eval(`window.renderAt(${Number(t)})`);
      const f = path.join(outDir, `t${Number(t).toFixed(2).padStart(5, '0')}.jpg`);
      fs.writeFileSync(f, await page.shot({ format: 'jpeg', quality: 88 })); out.push(f);
    }
    if (page.errors.length) throw new Error('Feil i filmen: ' + page.errors[0]);
    return { film, files: out };
  } finally { await page.close(); }
}

// Alle bildene på ett ark, så filmen kan vurderes i ett blikk.
export async function sheet(files, out) {
  const cols = Math.min(6, files.length), w = 300;
  const list = files.flatMap((f) => ['-i', f]);
  const fc = files.map((_, i) => `[${i}]scale=${w}:-2[a${i}]`).join(';') + ';' + (files.length === 1 ? '[a0]null'
    : files.map((_, i) => `[a${i}]`).join('') + `xstack=inputs=${files.length}:fill=gray:layout=${files.map((_, i) => `${(i % cols) * (w + 4)}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }, () => 'h0').join('+') : 0}`).join('|')}`);
  const r = spawnSync(FFMPEG(), ['-y', '-loglevel', 'error', ...list, '-filter_complex', fc, '-frames:v', '1', out], { windowsHide: true });
  if (r.status !== 0) throw new Error('FFmpeg: ' + String(r.stderr || 'mangler').slice(-300));
}

// En skjerm fra prosjektet som kjører lokalt: bilde og HTML med stilene, uten skript.
export async function capture(url, out, size = { width: 390, height: 844, scale: 2 }) {
  const page = await openPage(url, size);
  try {
    await sleep(2500);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out + '.png', await page.shot());
    fs.writeFileSync(out + '.html', await page.eval(`(()=>{const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText)}catch{return []}}).join('\\n');const b=document.body.cloneNode(true);b.querySelectorAll('script,iframe').forEach(e=>e.remove());return '<!doctype html><meta charset="utf-8"><style>'+css+'</style>'+b.outerHTML})()`));
  } finally { await page.close(); }
}

// Full rendring: <out>.mp4 og <out>.jpg. Miniatyrbildet legges også inn som første bilde.
export async function renderFilm(file, out, { audio = null, onProgress = () => {} } = {}) {
  const { page, film } = await openFilm(file);
  const tmp = out.replace(/\.mp4$/, '.tmp.mp4');
  let ff;
  try {
    const total = Math.round(film.duration * film.fps);
    const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(film.fps), '-i', '-'];
    if (audio) args.push('-i', audio);
    args.push('-map', '0:v', ...(audio ? ['-map', '1:a', '-c:a', 'aac', '-b:a', '192k'] : []), '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p',
      '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-t', String(film.duration), '-movflags', '+faststart', tmp);
    ff = spawn(FFMPEG(), args, { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
    let err = ''; ff.stderr.on('data', (d) => (err += d)); ff.stdin.on('error', () => {});
    const done = new Promise((ok, bad) => { ff.on('error', () => bad(new Error('Fant ikke FFmpeg.'))); ff.on('close', (c) => (c ? bad(new Error('FFmpeg: ' + err.slice(-300))) : ok())); });
    done.catch(() => {});
    const frame = async (t) => { await page.eval(`window.renderAt(${t})`); return page.shot({ format: 'jpeg', quality: 96 }); };
    const poster = await frame(Number(film.poster) || film.duration / 2);
    for (let i = 0; i < total; i++) {
      const img = i === 0 ? poster : await frame(i / film.fps);
      if (ff.exitCode !== null) break;
      if (!ff.stdin.write(img)) await Promise.race([once(ff.stdin, 'drain'), done]);
      if (i % 15 === 0) onProgress(i / total);
    }
    ff.stdin.end(); await done;
    if (page.errors.length) throw new Error('Feil i filmen: ' + page.errors[0]);
    fs.writeFileSync(out.replace(/\.mp4$/, '.jpg'), poster);
    fs.renameSync(tmp, out);
    return { ...film, frames: total };
  } finally { if (ff && ff.exitCode === null) ff.kill(); fs.rmSync(tmp, { force: true }); await page.close(); }
}

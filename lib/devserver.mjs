// Starter en prosjekt-utviklingsserver (Expo) bak en gratis Cloudflare-tunnel,
// så du kan skanne QR-koden med mobilen fra hvor som helst.
// Lever videre etter at en agent er ferdig — det er derfor dette ikke er en agent.
import { spawn, execFile, execFileSync } from 'node:child_process';
import { seeds, emit, logEvent } from './store.mjs';

// Dreper det som holder porten (gammel Metro som ikke ble ryddet). Ellers:
// «Port 8081 is unavailable». Kjøres rett før Expo starter.
function freePort(port) {
  try {
    if (process.platform === 'win32') {
      const out = execFileSync('netstat', ['-ano'], { encoding: 'utf8' });
      const pids = new Set();
      for (const l of out.split(/\r?\n/)) {
        const m = l.match(new RegExp(`[:.]${port}\\s+.*LISTENING\\s+(\\d+)`));
        if (m) pids.add(m[1]);
      }
      for (const pid of pids) { try { execFileSync('taskkill', ['/pid', pid, '/T', '/F'], { stdio: 'ignore' }); } catch { /* borte alt */ } }
    } else {
      try { execFileSync('bash', ['-c', `fuser -k ${port}/tcp`], { stdio: 'ignore' }); } catch { /* ingen */ }
    }
  } catch { /* netstat feilet — prøv å starte likevel */ }
}

const servers = new Map(); // projectId → { status, url, tunnel, log, procs }

function pub(id) {
  const s = servers.get(id);
  return s ? { status: s.status, url: s.url, tunnel: s.tunnel, error: s.error, log: s.log.slice(-12), startedAt: s.startedAt } : { status: 'off' };
}

export function devStatus() {
  return Object.fromEntries(seeds().projects.filter((p) => p.dev).map((p) => [p.id, pub(p.id)]));
}

function update(id, patch) {
  Object.assign(servers.get(id), patch);
  emit('dev', { projectId: id, ...pub(id) });
}

function line(id, text) {
  const s = servers.get(id);
  for (const l of String(text).replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/)) {
    if (l.trim()) s.log.push(l.trim().slice(0, 200));
  }
  if (s.log.length > 80) s.log.splice(0, s.log.length - 80);
}

function kill(proc) {
  if (!proc?.pid || proc.exitCode !== null) return;
  // På Windows må hele prosesstreet drepes, ellers lever Metro videre.
  if (process.platform === 'win32') execFile('taskkill', ['/pid', String(proc.pid), '/T', '/F'], () => {});
  else proc.kill();
}

export function stopDev(id) {
  const s = servers.get(id);
  if (!s) return;
  s.stopping = true;
  for (const p of s.procs) kill(p);
  const port = seeds().projects.find((p) => p.id === id)?.dev?.port || 8081;
  freePort(port); // sørg for at porten faktisk er fri etterpå
  update(id, { status: 'off', url: '', tunnel: '' });
  servers.delete(id);
}

export function startDev(id) {
  const project = seeds().projects.find((p) => p.id === id);
  if (!project?.dev) throw new Error('Prosjektet har ingen dev-server satt opp.');
  const existing = servers.get(id);
  if (existing && ['ready', 'starting', 'tunnel'].includes(existing.status)) throw new Error('Den kjører allerede.');
  if (existing) stopDev(id); // rydd en tidligere feilet kjøring
  const port = project.dev.port || 8081;
  freePort(port); // ta porten tilbake fra en gammel Metro før vi starter
  const s = { status: 'tunnel', url: '', tunnel: '', error: '', log: [], procs: [], startedAt: new Date().toISOString() };
  servers.set(id, s);
  emit('dev', { projectId: id, ...pub(id) });

  const fail = (msg) => {
    if (s.stopping) return;
    for (const p of s.procs) kill(p);
    update(id, { status: 'error', error: msg });
    logEvent({ kind: 'error', text: `${project.name}: ${msg}` });
  };

  // 1) Tunnel først, så vi vet adressen Expo skal annonsere.
  const cf = spawn('cloudflared', ['tunnel', '--no-autoupdate', '--url', `http://localhost:${port}`], { windowsHide: true });
  s.procs.push(cf);
  cf.on('error', () => fail('Fant ikke cloudflared. Installer: winget install Cloudflare.cloudflared'));
  cf.on('close', () => { if (!s.stopping && s.status !== 'error') fail('Tunnelen stoppet.'); });
  const timer = setTimeout(() => { if (!s.tunnel) fail('Fikk ingen tunnel-adresse fra Cloudflare innen 40 sek.'); }, 40e3);

  const onCf = (chunk) => {
    line(id, chunk);
    const m = String(chunk).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (m && !s.tunnel) {
      clearTimeout(timer);
      update(id, { tunnel: m[0], status: 'starting' });
      startExpo(m[0]);
    }
  };
  cf.stdout.on('data', onCf);
  cf.stderr.on('data', onCf);

  // 2) Expo, som annonserer tunnel-adressen i stedet for den lokale.
  function startExpo(tunnel) {
    const env = { ...process.env, EXPO_PACKAGER_PROXY_URL: tunnel, BROWSER: 'none' };
    delete env.CI; // CI-modus slår av automatisk omlasting når du endrer kode
    const ex = spawn(`${project.dev.cmd || 'npx expo start'} --port ${port}`, { cwd: project.path, env, shell: true, windowsHide: true });
    s.procs.push(ex);
    const host = tunnel.replace(/^https:\/\//, '');
    const onEx = (chunk) => {
      line(id, chunk);
      const txt = String(chunk);
      const m = txt.match(/exps?:\/\/[^\s]+/);
      if (/Port \d+ is (unavailable|being used)/i.test(txt)) return fail(`Port ${port} var opptatt. Prøv Start Expo én gang til — Maideon frigjør porten nå.`);
      if (m && !s.url) update(id, { url: m[0].replace(/^exp:/, 'exps:'), status: 'ready' });
      else if (/Waiting on|Metro waiting|Logs for your project/i.test(txt) && !s.url) update(id, { url: 'exps://' + host, status: 'ready' }); // https, for tunnelen sender http videre til https
      else emit('dev', { projectId: id, ...pub(id) });
    };
    ex.stdout.on('data', onEx);
    ex.stderr.on('data', onEx);
    ex.on('close', (code) => { if (!s.stopping && s.status !== 'error') fail(`Expo stoppet (kode ${code}). Se loggen.`); });
  }
}

export function stopAllDev() {
  for (const id of [...servers.keys()]) stopDev(id);
}

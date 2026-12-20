// Lydsporet til en brag-film. Musikk og effekter lages som én låt, i samme toneart og på samme
// taktrutenett, så alt lander på klippene. Ingen lydfiler, ingen lisenser, ingen installasjon.
//
// Filmen beskriver lyden i window.FILM.audio:
//   { bpm, root: 45 (MIDI), mode: 'minor'|'major', sections: [{ from, to, energy: 0..3 }], cues: [{ t, kind, gain? }] }
//   energy 0 = bare flate, 1 = + bass, 2 = + trommer, 3 = full låt. kind = se CUES under.
import fs from 'node:fs';

const SR = 48000;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export const CUES = ['impact', 'whoosh', 'pop', 'tap', 'tick', 'reveal', 'sting', 'riser'];

export function renderScore(a = {}, duration, outFile) {
  const n = Math.round(duration * SR), L = new Float32Array(n), R = new Float32Array(n), wetL = new Float32Array(n), wetR = new Float32Array(n);
  const bpm = Math.min(180, Math.max(60, Number(a.bpm) || 120)), beat = 60 / bpm, root = Math.min(57, Math.max(33, Number(a.root) || 45));
  const minor = a.mode !== 'major', prog = minor ? [0, -4, 3, -2] : [0, 5, -3, 7];
  const third = (d) => (minor ? (d === 0 ? 3 : 4) : (d === -3 ? 3 : 4));
  const secs = (Array.isArray(a.sections) && a.sections.length ? a.sections : [{ from: 0, to: duration, energy: 3 }]);
  const energy = (t) => Number(secs.find((s) => t >= s.from - 1e-6 && t < s.to - 1e-6)?.energy ?? 0);
  let seed = 7; const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
  const duck = new Float32Array(n).fill(1);
  // f(tid siden start, nummer) → verdi
  const add = (t0, len, gain, f, pan = 0, send = 0) => {
    const s = Math.round(t0 * SR), e = Math.min(n, s + Math.round(len * SR)), gl = gain * Math.min(1, 1 - pan), gr = gain * Math.min(1, 1 + pan);
    for (let i = Math.max(0, s); i < e; i++) { const v = f((i - s) / SR); L[i] += v * gl; R[i] += v * gr; if (send) { wetL[i] += v * gl * send; wetR[i] += v * gr * send; } }
  };
  const filt = (cut, type = 'lp') => { let y = 0; return (x, c = cut) => { y += (1 - Math.exp(-2 * Math.PI * c / SR)) * (x - y); return type === 'lp' ? y : x - y; }; };
  const kick = (t, g = 0.62) => { add(t, 0.34, g, (x) => Math.sin(2 * Math.PI * (48 * x + 105 / 26 * (1 - Math.exp(-26 * x)))) * Math.exp(-x * 11) * Math.min(1, x * 900)); const s = Math.round(t * SR); for (let i = 0; i < 0.24 * SR && s + i < n; i++) duck[s + i] = Math.min(duck[s + i], 0.35 + 0.65 * (i / (0.24 * SR))); };
  const clap = (t, g = 0.15) => { const h = filt(900, 'hp'), l = filt(6500); add(t, 0.2, g, (x) => l(h(noise())) * Math.exp(-x * 22) * (x < 0.02 ? Math.abs(Math.sin(x * 420)) : 1), 0, 0.35); };
  const hat = (t, g, len = 0.05) => { const h = filt(7500, 'hp'); add(t, len, g, (x) => h(noise()) * Math.exp(-x * (3.5 / len)), 0.25); };

  // Musikk: flaten og bassen legges i egen buss, så kicken kan pumpe den
  const mL = new Float32Array(n), mR = new Float32Array(n);
  const music = (t0, len, gain, f, pan = 0, send = 0) => { const s = Math.round(t0 * SR), e = Math.min(n, s + Math.round(len * SR)); for (let i = Math.max(0, s); i < e; i++) { const v = f((i - s) / SR) * gain; mL[i] += v * (1 - Math.max(0, pan)); mR[i] += v * (1 + Math.min(0, pan)); if (send) { wetL[i] += v * send; wetR[i] += v * send; } } };
  const saw = (f, x) => { const p = (f * x) % 1; return 2 * p - 1; };
  for (let b = 0; b * beat < duration; b++) {
    const t = b * beat, e = energy(t), chord = prog[Math.floor(b / 4) % 4], r = root + chord;
    if (b % 4 === 0) [0, third(chord), 7, 12].forEach((iv, k) => { const f = hz(r + 12 + iv), lp = filt(500), len = beat * 4; music(t, len + 0.25, 0.05, (x) => lp(saw(f * 1.003, x) + saw(f * 0.997, x), 350 + 900 * Math.min(1, e / 3)) * Math.min(1, x * 8) * Math.min(1, (len + 0.25 - x) * 4), (k - 1.5) * 0.3, 0.25); });
    if (e >= 1) for (const o of e >= 2 ? [0, 0.5, 0.75] : [0]) { const f = hz(r - (r > 45 ? 12 : 0)), lp = filt(400), len = beat * (e >= 2 ? 0.32 : 0.9); music(t + o * beat, len, 0.3, (x) => (Math.sin(2 * Math.PI * f * x) * 0.8 + lp(saw(f, x)) * 0.5) * Math.min(1, x * 200) * Math.min(1, (len - x) * 60)); }
    if (e >= 2) { kick(t); if (b % 2 === 1) clap(t); hat(t + beat / 2, 0.07, 0.09); }
    if (e >= 3) {
      hat(t + beat / 4, 0.028); hat(t + beat * 0.75, 0.034);
      const mel = [12, 19, third(chord) + 12, 24]; // plukket motiv
      [0, 0.75, 1.5].forEach((o, k) => { if (o < 1 || b % 2 === 0) { const f = hz(r + 12 + mel[(b + k) % 4]); music(t + o * beat, 0.32, 0.075, (x) => (Math.sin(2 * Math.PI * f * x) + 0.35 * Math.sin(4 * Math.PI * f * x)) * Math.exp(-x * 11) * Math.min(1, x * 400), k % 2 ? 0.35 : -0.35, 0.5); } });
    }
  }
  for (let i = 0; i < n; i++) { L[i] += mL[i] * duck[i]; R[i] += mR[i] * duck[i]; }

  // Effekter i samme toneart
  const tone = (t, m, len, g, decay = 8, send = 0.4) => add(t, len, g, (x) => (Math.sin(2 * Math.PI * hz(m) * x) + 0.3 * Math.sin(4 * Math.PI * hz(m) * x)) * Math.exp(-x * decay) * Math.min(1, x * 300), 0, send);
  for (const c of Array.isArray(a.cues) ? a.cues.slice(0, 200) : []) {
    const t = Number(c.t), g = Math.min(1.5, Number(c.gain) || 1); if (!(t >= 0 && t < duration)) continue;
    if (c.kind === 'impact') { kick(t, 0.75 * g); const l = filt(1400); add(t, 0.5, 0.2 * g, (x) => l(noise()) * Math.exp(-x * 11), 0, 0.5); tone(t, root, 0.6, 0.2 * g, 6); }
    else if (c.kind === 'whoosh') { const l = filt(800), h = filt(300, 'hp'), len = 0.42; add(t - len * 0.6, len, 0.17 * g, (x) => { const k = x / len; return h(l(noise(), 500 + 4200 * Math.sin(Math.PI * k))) * Math.sin(Math.PI * k) ** 2; }, 0, 0.3); }
    else if (c.kind === 'pop') tone(t, root + 36, 0.22, 0.1 * g, 18);
    else if (c.kind === 'tap') { const l = filt(2600); add(t, 0.05, 0.22 * g, (x) => l(noise()) * Math.exp(-x * 90)); tone(t, root + 24, 0.1, 0.07 * g, 35, 0.1); }
    else if (c.kind === 'tick') { const l = filt(3800); add(t, 0.025, 0.12 * g, (x) => l(noise()) * Math.exp(-x * 170)); tone(t, root + 43, 0.05, 0.025 * g, 70, 0.1); }
    else if (c.kind === 'reveal') [0, third(0), 7, 12].forEach((iv, k) => tone(t + k * beat / 8, root + 24 + iv, 1.1, 0.075 * g, 4, 0.7));
    else if (c.kind === 'sting') [0, 1, 6].forEach((iv) => tone(t, root + 12 + iv, 1, 0.12 * g, 4, 0.6));
    else if (c.kind === 'riser') { const h = filt(700, 'hp'), l = filt(900), len = beat * 4; add(t - len, len, 0.12 * g, (x) => l(h(noise()), 600 + 6000 * (x / len) ** 2) * (x / len) ** 2, 0, 0.3); }
  }

  // Rom (enkel Schroeder-klang), myk metning, inn- og uttoning
  const verb = (x, o) => { const out = new Float32Array(n); for (const d of [1557, 1617, 1491, 1422]) { const D = d + o, b = new Float32Array(D); let lp = 0; for (let i = 0; i < n; i++) { const y = b[i % D]; lp = y * 0.7 + lp * 0.3; b[i % D] = x[i] + lp * 0.8; out[i] += y * 0.25; } } for (const d of [225, 556]) { const D = d + o, b = new Float32Array(D); for (let i = 0; i < n; i++) { const y = b[i % D], v = out[i] + y * 0.5; b[i % D] = v; out[i] = y - v * 0.5; } } return out; };
  const vL = verb(wetL, 0), vR = verb(wetR, 23);
  let peak = 0;
  for (let i = 0; i < n; i++) { const f = Math.min(1, (n - i) / (0.6 * SR)); L[i] = Math.tanh((L[i] + vL[i] * 0.5) * 1.5) * f; R[i] = Math.tanh((R[i] + vR[i] * 0.5) * 1.5) * f; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
  const g = peak ? 0.84 / peak : 1, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
  fs.writeFileSync(outFile, buf);
  return outFile;
}

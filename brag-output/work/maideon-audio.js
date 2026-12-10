// Deterministic soundtrack for the Maideon demo: 84 BPM dark pad + pulse, synced SFX from window.EVENTS.
window.__renderAudio = async function (dur = 24.5) {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(dur * SR), SR);
  let seed = 1337; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const B = 60 / 84; // beat
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // ---- buses
  const master = ctx.createGain(); master.gain.value = 1;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 2.5; comp.attack.value = .01; comp.release.value = .25; comp.knee.value = 8;
  const out=ctx.createGain(); out.gain.value=.5; master.connect(out).connect(ctx.destination);
  // master fade: in at loop start, out at the end (seamless-ish loop)
  master.gain.setValueAtTime(0, 0); master.gain.linearRampToValueAtTime(1, .25);
  master.gain.setValueAtTime(1, dur - 2.6); master.gain.linearRampToValueAtTime(0, dur - .1);
  // reverb (generated IR)
  const ir = ctx.createBuffer(2, SR * 2.6, SR);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
  const verb = ctx.createConvolver(); verb.buffer = ir; const wet = ctx.createGain(); wet.gain.value = .32; verb.connect(wet).connect(master);
  const music = ctx.createGain(); music.gain.value = .9; music.connect(master);
  const sfx = ctx.createGain(); sfx.gain.value = 1; sfx.connect(master);
  const send = (node, amt) => { const g = ctx.createGain(); g.gain.value = amt; node.connect(g).connect(verb); };
  // noise buffer
  const nb = ctx.createBuffer(1, SR, SR); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const noise = (t, len) => { const s = ctx.createBufferSource(); s.buffer = nb; s.start(t, rnd() * .5, len + .05); return s; };
  const pan = (node, p) => { const pn = ctx.createStereoPanner(); pn.pan.value = p; node.connect(pn); return pn; };

  // ---- harmony (A minor world). chords as midi; [start, end, notes]
  const CH = [
    [0, 5.714, [45, 52, 55, 59, 60]],        // Am9
    [5.714, 11.43, [41, 48, 52, 57, 60]],    // Fmaj7
    [11.43, 16.45, [48, 55, 59, 64, 67]],    // Cmaj7
    [16.45, 20.7, [40, 47, 52, 57, 59]],     // Esus (tension at the pay gate)
    [20.7, dur, [45, 52, 57, 59, 64, 71]],   // Am(add9) resolve
  ];
  const rootAt = t => CH.find(c => t >= c[0] && t < c[1])[2][0];

  // pad
  CH.forEach(([a, b, notes], ci) => {
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .6;
    if (ci === 0) { lp.frequency.setValueAtTime(380, 0); lp.frequency.linearRampToValueAtTime(900, 3.3); }
    else if (ci === 4) { lp.frequency.setValueAtTime(600, a); lp.frequency.exponentialRampToValueAtTime(2600, a + 1.4); lp.frequency.exponentialRampToValueAtTime(900, dur); }
    else lp.frequency.value = ci === 3 ? 700 : 950;
    const g = ctx.createGain(); const peak = ci === 4 ? .05 : .036;
    const att = ci === 0 ? 1.6 : (ci === 4 ? .9 : .5);
    g.gain.setValueAtTime(0, Math.max(0, a - .35)); g.gain.linearRampToValueAtTime(peak, a + att);
    g.gain.setValueAtTime(peak, b - .1); g.gain.linearRampToValueAtTime(0, Math.min(dur, b + .9));
    lp.connect(g); g.connect(music); send(g, .7);
    notes.forEach((m, k) => [-7, 7].forEach((det, j) => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det + (k % 2 ? 3 : -3);
      const v = ctx.createGain(); v.gain.value = m < 48 ? .7 : 1; o.connect(v); pan(v, (j ? .35 : -.35) * (k % 2 ? 1 : -1) * .8).connect(lp);
      o.start(Math.max(0, a - .4)); o.stop(Math.min(dur, b + 1));
    }));
  });

  // pulse: sub kick + pumping bass + hats + pluck arp, on one beat grid from t=0
  for (let k = 0; k * B < dur; k++) {
    const t = k * B;
    const inGroove = t >= 3.2 && t < 16.4, gate = t >= 16.4 && t < 20.6;
    if ((inGroove && (t >= 7.1 || k % 2 === 0)) || (gate && k % 2 === 0)) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(44, t + .14);
      const g = ctx.createGain(); const v = gate ? .22 : (t < 7.1 ? .3 : .42);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + .4);
      o.connect(g).connect(music); o.start(t); o.stop(t + .45);
    }
    if (inGroove) { // bass, pumped
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(rootAt(t) - 12 < 28 ? rootAt(t) : rootAt(t) - 12);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + B * .45); g.gain.linearRampToValueAtTime(0, t + B * .98);
      o.connect(lp).connect(g).connect(music); o.start(t); o.stop(t + B);
    }
    if (t >= 7.1 && t < 16.4) { // offbeat hat
      const th = t + B / 2; const s = noise(th, .05); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
      const g = ctx.createGain(); g.gain.setValueAtTime(.05, th); g.gain.exponentialRampToValueAtTime(.001, th + .045);
      s.connect(hp).connect(g); pan(g, .25).connect(music);
    }
    if (t >= 7.1 && t < 16.4) for (let h = 0; h < 2; h++) { // 8th-note pluck arp
      const tp = t + h * B / 2; const ch = CH.find(c => tp >= c[0] && tp < c[1])[2]; const idx = (k * 2 + h) % 4;
      const m = ch[[1, 3, 2, 4][idx] % ch.length] + 12;
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, tp); g.gain.linearRampToValueAtTime(.045, tp + .006); g.gain.exponentialRampToValueAtTime(.001, tp + .32);
      o.connect(lp).connect(g); const p = pan(g, h ? .35 : -.35); p.connect(music); send(g, .5); o.start(tp); o.stop(tp + .35);
    }
  }

  // ---- SFX
  const bell = (t, base, amp, len = 2.2) => {
    [[1, 1], [2.0, .38], [3.01, .18], [4.2, .08]].forEach(([r, a], i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = base * r;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp * a, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len / (1 + i * .6));
      o.connect(g).connect(sfx); send(g, 1.1); o.start(t); o.stop(t + len + .1);
    });
  };
  const blip = (t, f, amp, len = .14, type = 'sine', p = 0) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    o.connect(g); pan(g, p).connect(sfx); send(g, .6); o.start(t); o.stop(t + len + .05); return o;
  };
  const click = (t, f, amp, len, p) => {
    const s = noise(t, len); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.3;
    const g = ctx.createGain(); g.gain.setValueAtTime(amp, t); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    s.connect(bp).connect(g); pan(g, p).connect(sfx); send(g, .15);
  };
  for (const e of window.EVENTS) {
    const t = e.t;
    switch (e.k) {
      case 'wake': { // soft upward bloop + bell
        const o = blip(t, 440, .09, .35); o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(880, t + .14);
        bell(t + .06, mtof(81), .085, 2.6); bell(t + .06, mtof(88), .03, 2.0); break; }
      case 'key': click(t, 2600 + rnd() * 1800, .07 + rnd() * .035, .016, (rnd() - .5) * .4); break;
      case 'space': click(t, 1500, .06, .02, 0); break;
      case 'enter': click(t, 1700, .1, .03, 0); blip(t, 220, .03, .06); break;
      case 'line': blip(t, mtof(93), .018, .05, 'sine', .2); break;
      case 'check': blip(t, mtof(88), .05, .13, 'sine', .15); blip(t + .06, mtof(93), .045, .18, 'sine', .15); break;
      case 'confirm': [81, 84, 88].forEach((m, i) => blip(t + i * .07, mtof(m), .05, .35, 'sine', -.1 + i * .1)); break;
      case 'role': { const o = blip(t, 660, .04, .16, 'triangle'); o.frequency.setValueAtTime(587, t); o.frequency.exponentialRampToValueAtTime(880, t + .08); break; }
      case 'swoosh': {
        const s = noise(t - .25, .8); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .9;
        bp.frequency.setValueAtTime(350, t - .25); bp.frequency.exponentialRampToValueAtTime(2200, t + .45);
        const g = ctx.createGain(); g.gain.setValueAtTime(0, t - .25); g.gain.linearRampToValueAtTime(.045, t + .1); g.gain.linearRampToValueAtTime(0, t + .5);
        s.connect(bp).connect(g).connect(sfx); send(g, .8); break; }
      case 'gate': [[t, 57], [t + .42, 52]].forEach(([tt, m]) => { // low two-note pause tone
        [['sine', 1, .16], ['triangle', 2, .03]].forEach(([ty, r, a]) => {
          const o = ctx.createOscillator(); o.type = ty; o.frequency.value = mtof(m - 12) * r;
          const g = ctx.createGain(); g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(a, tt + .02); g.gain.setValueAtTime(a, tt + .22); g.gain.exponentialRampToValueAtTime(.0008, tt + 1.2);
          o.connect(g).connect(sfx); send(g, .7); o.start(tt); o.stop(tt + 1.3);
        }); }); break;
      case 'outro': { // resolving swell (filtered noise rise) + chime on the wordmark
        const s = noise(t - .6, 1.4); const bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.setValueAtTime(300, t - .6); bp.frequency.exponentialRampToValueAtTime(4000, t + .5);
        const g = ctx.createGain(); g.gain.setValueAtTime(0, t - .6); g.gain.linearRampToValueAtTime(.035, t + .45); g.gain.linearRampToValueAtTime(0, t + .8);
        s.connect(bp).connect(g).connect(sfx); send(g, 1);
        bell(t + .62, mtof(81), .07, 3.0); bell(t + .62, mtof(76), .04, 3.0); bell(t + .76, mtof(88), .025, 2.4); break; }
    }
  }

  const buf = await ctx.startRendering();
  // 16-bit WAV
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length;
  const ab = new ArrayBuffer(44 + n * 4), dv = new DataView(ab);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
  dv.setUint32(24, SR, true); dv.setUint32(28, SR * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
  let peak = 0;
  for (let i = 0; i < n; i++) { const a = Math.max(-1, Math.min(1, L[i])), b = Math.max(-1, Math.min(1, R[i])); peak = Math.max(peak, Math.abs(a), Math.abs(b)); dv.setInt16(44 + i * 4, a * 32767, true); dv.setInt16(46 + i * 4, b * 32767, true); }
  const u8 = new Uint8Array(ab); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return { b64: btoa(s), peak };
};

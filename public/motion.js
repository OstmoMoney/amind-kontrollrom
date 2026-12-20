// Maideons innebygde motion graphics-motor. Ingen avhengigheter, ingenting å installere.
// Tegner en video fra en spesifikasjon (se lib/motion.mjs) rett i et <canvas>, spiller syntetisert
// musikk med Web Audio, og eksporterer MP4/WebM med MediaRecorder — alt i nettleseren.
// Fire stiler bygger på det vi lærte av fire skills (se toppen av lib/motion.mjs):
//   produkt (Remotion) · diagram (manim_skill) · forteller (manim-skill/Yusuke710) · tegnet (animation-studio)
(function () {
  const FONT = '"Inter","Segoe UI",system-ui,sans-serif';
  const MONO = '"JetBrains Mono",Consolas,ui-monospace,monospace';
  const HAND = '"Segoe Print","Comic Sans MS","Chalkboard SE",cursive';
  const FG = '#f6f4f2', DIM = 'rgba(246,244,242,.58)', FAINT = 'rgba(246,244,242,.16)', RED = '#ff7a6b';

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const seg = (lt, a, len) => clamp((lt - a) / len);
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  function size(format) { return format === '9:16' ? { W: 1080, H: 1920 } : format === '1:1' ? { W: 1080, H: 1080 } : { W: 1920, H: 1080 }; }
  const duration = (v) => (v?.scenes || []).reduce((s, x) => s + (Number(x.dur) || 0), 0);
  function sceneAt(v, t) {
    let acc = 0;
    for (let i = 0; i < v.scenes.length; i++) { const d = v.scenes[i].dur; if (t < acc + d || i === v.scenes.length - 1) return { i, s: v.scenes[i], lt: clamp(t - acc, 0, d), D: d, start: acc }; acc += d; }
    return { i: 0, s: v.scenes[0], lt: 0, D: 1, start: 0 };
  }

  /* ---------- tegneprimitiver (stilen bestemmer strekens karakter) ---------- */
  function boil(c, x, y, k = 1) { // håndtegnet «boil»: streken skjelver 8 ganger i sekundet
    if (c.style !== 'tegnet') return [x, y];
    const f = Math.floor(c.t * 8), r = rng((x * 73856093) ^ (y * 19349663) ^ (f * 83492791));
    return [x + (r() - 0.5) * 3.2 * c.u * k, y + (r() - 0.5) * 3.2 * c.u * k];
  }
  function path(c, pts, prog = 1, color = FG, w = 3, close = false) {
    const ctx = c.ctx; if (prog <= 0 || pts.length < 2) return;
    const all = close ? [...pts, pts[0]] : pts;
    let total = 0; const L = []; for (let i = 1; i < all.length; i++) { const d = Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]); L.push(d); total += d; }
    let left = total * clamp(prog);
    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = w * c.u; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.moveTo(...boil(c, all[0][0], all[0][1]));
    for (let i = 1; i < all.length && left > 0; i++) {
      const k = Math.min(1, left / (L[i - 1] || 1)); left -= L[i - 1];
      const x = all[i - 1][0] + (all[i][0] - all[i - 1][0]) * k, y = all[i - 1][1] + (all[i][1] - all[i - 1][1]) * k;
      if (c.style === 'tegnet') { // del opp lange streker så de kan skjelve
        const n = Math.max(1, Math.round((L[i - 1] * k) / (40 * c.u)));
        for (let j = 1; j <= n; j++) ctx.lineTo(...boil(c, all[i - 1][0] + (x - all[i - 1][0]) * j / n, all[i - 1][1] + (y - all[i - 1][1]) * j / n));
      } else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const line = (c, x1, y1, x2, y2, prog, color, w) => path(c, [[x1, y1], [x2, y2]], prog, color, w);
  function circlePts(x, y, r, n = 48) { const p = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * Math.PI * 2; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return p; }
  function circle(c, x, y, r, prog = 1, stroke = FG, fill = null, w = 3) {
    if (fill && prog >= 1) { const ctx = c.ctx; ctx.beginPath(); ctx.fillStyle = fill; ctx.arc(...boil(c, x, y, .5), r, 0, Math.PI * 2); ctx.fill(); }
    if (stroke) path(c, circlePts(x, y, r), prog, stroke, w, true);
  }
  function rrPts(x, y, w, h, r) {
    const p = [], q = 6;
    const arc = (cx, cy, a0) => { for (let i = 0; i <= q; i++) { const a = a0 + i / q * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    arc(x + w - r, y + r, -Math.PI / 2); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, Math.PI / 2); arc(x + r, y + r, Math.PI);
    return p;
  }
  const isSmooth = (c) => c.style === 'produkt' || c.style === 'brag';
  function rbox(c, x, y, w, h, r, prog = 1, stroke = FAINT, fill = null, lw = 2) {
    const ctx = c.ctx;
    if (fill && prog > 0) { ctx.save(); ctx.globalAlpha *= isSmooth(c) ? ease(prog) : (prog >= 1 ? 1 : prog * .6); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); }
    if (stroke) { if (isSmooth(c)) { ctx.save(); ctx.globalAlpha *= ease(prog); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = lw * c.u; ctx.stroke(); ctx.restore(); } else path(c, rrPts(x, y, w, h, r), prog, stroke, lw, true); }
  }
  function font(c, size, weight = 600, kind = 'sans') {
    const fam = kind === 'mono' ? MONO : (c.style === 'tegnet' && kind !== 'plain' ? HAND : FONT);
    return `${weight} ${Math.round(size * c.u)}px ${fam}`;
  }
  // Tekst: produkt glir inn, de andre «skrives» tegn for tegn (Manim Write / håndskrift).
  function text(c, s, x, y, size, o = {}) {
    if (!s) return 0;
    const ctx = c.ctx, prog = clamp(o.prog ?? 1); if (prog <= 0) return 0;
    let px = size; ctx.font = font(c, px, o.weight ?? 600, o.kind);
    const max = o.max ?? c.W * .84;
    while (ctx.measureText(s).width > max && px > 10) { px *= .94; ctx.font = font(c, px, o.weight ?? 600, o.kind); }
    ctx.save(); ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = o.color || FG;
    if (o.spacing) ctx.letterSpacing = `${o.spacing * c.u}px`;
    let str = s, dy = 0;
    if (isSmooth(c)) { ctx.globalAlpha *= ease(prog); dy = (1 - ease(prog)) * (c.style === 'brag' ? 38 : 26) * c.u; }
    else str = s.slice(0, Math.ceil(s.length * prog));
    const [bx, by] = boil(c, x, y, .35);
    ctx.fillText(str, bx, by + dy);
    ctx.restore();
    return px;
  }
  function agent(c, x, y, r, idx = 0, glow = 1) {
    const ctx = c.ctx, A = c.A;
    if (c.style === 'tegnet') { // liten robot med hatt som skifter farge per rolle
      const hats = [A, '#f7c66b', '#9fb4ff', '#f0abfc', '#ff9f7a', '#8ee6a0'];
      const bob = Math.sin(c.t * 9) * 3 * c.u;
      rbox(c, x - r, y - r + bob, r * 2, r * 1.7, r * .35, 1, FG, '#2a2724', 3);
      circle(c, x - r * .38, y - r * .25 + bob, r * .16, 1, null, FG); circle(c, x + r * .38, y - r * .25 + bob, r * .16, 1, null, FG);
      line(c, x, y - r + bob, x, y - r * 1.45 + bob, 1, FG, 3); circle(c, x, y - r * 1.55 + bob, r * .12, 1, null, A);
      path(c, [[x - r * 1.05, y - r * .98 + bob], [x - r * .6, y - r * 1.5 + bob], [x + r * .6, y - r * 1.5 + bob], [x + r * 1.05, y - r * .98 + bob]], 1, hats[idx % hats.length], 6);
      line(c, x - r * .6, y + r * .7 + bob, x - r * .6, y + r * 1.25, 1, FG, 3); line(c, x + r * .6, y + r * .7 + bob, x + r * .6, y + r * 1.25, 1, FG, 3);
      return;
    }
    if (isSmooth(c) && glow) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * (c.style === 'brag' ? 4.2 : 3.2)); g.addColorStop(0, hexA(A, (c.style === 'brag' ? .48 : .35) * glow)); g.addColorStop(1, hexA(A, 0)); ctx.fillStyle = g; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); }
    circle(c, x, y, r, 1, isSmooth(c) ? null : A, isSmooth(c) ? A : hexA(A, .22), 3);
    const blink = (c.t % 3.2) < .12 ? .15 : 1, ey = r * .22 * blink;
    ctx.fillStyle = isSmooth(c) ? '#0d0c0b' : FG;
    ctx.beginPath(); ctx.ellipse(x - r * .32, y - r * .1, r * .11, Math.max(1, ey), 0, 0, Math.PI * 2); ctx.ellipse(x + r * .32, y - r * .1, r * .11, Math.max(1, ey), 0, 0, Math.PI * 2); ctx.fill();
  }
  function mark(c, x, y, s, prog = 1) { // merkevarens kvadrat med forbokstaven
    rbox(c, x - s / 2, y - s / 2, s, s, s * .24, prog, c.A, prog >= 1 ? hexA(c.A, isSmooth(c) ? .14 : .1) : null, 3);
    text(c, (c.v.brand.name || 'M').slice(0, 1).toUpperCase(), x, y + s * .2, s * .56 / c.u, { align: 'center', weight: 800, color: c.A, prog: seg(prog, .6, .4), kind: 'plain' });
  }

  /* ---------- bakgrunn per stil ---------- */
  function background(c) {
    const { ctx, W, H } = c;
    ctx.fillStyle = c.v.brand.bg; ctx.fillRect(0, 0, W, H);
    if (c.style === 'brag') { // dynamisk showcase-glød + pulserende energi for TikTok/Reels
      const px = W * (.5 + .22 * Math.sin(c.t * .55)), py = H * (.32 + .14 * Math.cos(c.t * .45));
      const g1 = ctx.createRadialGradient(px, py, 0, px, py, Math.max(W, H) * .62);
      g1.addColorStop(0, hexA(c.A, .26)); g1.addColorStop(1, hexA(c.A, 0)); ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
      const g2 = ctx.createRadialGradient(W - px, H - py * .6, 0, W - px, H - py * .6, Math.max(W, H) * .5);
      g2.addColorStop(0, 'rgba(169,112,255,.16)'); g2.addColorStop(1, 'rgba(169,112,255,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    } else if (c.style === 'produkt') { // nodenett som driver sakte + varm glød
      const r = rng(7), pts = [];
      for (let i = 0; i < 46; i++) pts.push([(r() * W + Math.sin(c.t * .2 + i) * 30 * c.u), (r() * H + Math.cos(c.t * .17 + i * 1.7) * 30 * c.u)]);
      ctx.lineWidth = 1 * c.u;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d < 260 * c.u) { ctx.strokeStyle = hexA(c.A, .07 * (1 - d / (260 * c.u))); ctx.beginPath(); ctx.moveTo(...pts[i]); ctx.lineTo(...pts[j]); ctx.stroke(); } }
      for (const p of pts) { ctx.fillStyle = hexA(c.A, .22); ctx.beginPath(); ctx.arc(p[0], p[1], 2.2 * c.u, 0, 7); ctx.fill(); }
      const gx = W * (.7 + .1 * Math.sin(c.t * .3)), g = ctx.createRadialGradient(gx, H * .3, 0, gx, H * .3, W * .55);
      g.addColorStop(0, hexA(c.A, .09)); g.addColorStop(1, hexA(c.A, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (c.style === 'tegnet') { // papirkorn som også «koker»
      const r = rng(Math.floor(c.t * 8) + 1); ctx.fillStyle = 'rgba(246,244,242,.035)';
      for (let i = 0; i < 160; i++) ctx.fillRect(r() * W, r() * H, 2 * c.u, 2 * c.u);
      line(c, W * .04, H * .9, W * .96, H * .9, 1, 'rgba(246,244,242,.12)', 2);
    } else { // diagram/forteller: flatt, svak vignett
      const g = ctx.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, W * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  }

  function header(c, s, lt) {
    const x = c.W * .08, top = c.H * (c.W > c.H ? .15 : .1);
    text(c, (s.kicker || '').toUpperCase(), x, top, 22, { kind: 'mono', weight: 500, color: c.A, spacing: 3, prog: seg(lt, .05, .5) });
    text(c, s.title, x, top + 78 * c.u, 64, { weight: 700, prog: seg(lt, .25, .7) });
    text(c, s.sub, x, top + 130 * c.u, 30, { weight: 400, color: DIM, prog: seg(lt, .6, .7), kind: 'plain' });
  }

  /* ---------- scenetyper ---------- */
  const KIND = {
    intro(c, s, lt) {
      const { W, H } = c, cx = W / 2, cy = H * .4;
      mark(c, cx, cy - 60 * c.u, 132 * c.u, seg(lt, 0, .9));
      text(c, (s.kicker || '').toUpperCase(), cx, cy + 70 * c.u, 22, { align: 'center', kind: 'mono', weight: 500, color: c.A, spacing: 4, prog: seg(lt, .5, .6) });
      text(c, s.title || c.v.brand.name, cx, cy + 170 * c.u, 104, { align: 'center', weight: 800, prog: seg(lt, .7, .8) });
      text(c, s.sub, cx, cy + 240 * c.u, 34, { align: 'center', weight: 400, color: DIM, prog: seg(lt, 1.2, .9), kind: 'plain' });
    },
    /* ---- nøytrale prosjekt-scenetyper (ingen Maideon-identitet) ---- */
    hook(c, s, lt) { // én stor, fengende linje midt på skjermen (brag sin 2-sek hook)
      const { W, H } = c, cx = W / 2, cy = H * .44;
      text(c, (s.kicker || '').toUpperCase(), cx, cy - 110 * c.u, 24, { align: 'center', kind: 'mono', weight: 500, color: c.A, spacing: 4, prog: seg(lt, .05, .5) });
      text(c, s.title, cx, cy + 10 * c.u, 118, { align: 'center', weight: 800, prog: seg(lt, .25, .6) });
      text(c, s.sub, cx, cy + 112 * c.u, 34, { align: 'center', weight: 400, color: DIM, prog: seg(lt, .9, .8), kind: 'plain' });
    },
    feature(c, s, lt) { // overskrift + nøytral punktliste (ingen agenter, roboter eller tilgangskort)
      header(c, s, lt);
      const items = s.items?.length ? s.items : [], { W, H } = c, wide = W > H;
      const n = Math.max(1, items.length), top = H * (wide ? .44 : .46);
      const rowH = Math.min(wide ? 118 * c.u : 150 * c.u, (H * (wide ? .4 : .44)) / n);
      items.forEach((it, i) => {
        const y = top + i * rowH, x = W * .12, p = seg(lt, .5 + i * .14, .5);
        circle(c, x + 13 * c.u, y - 12 * c.u, 11 * c.u, p, c.A, hexA(c.A, .28), 2.5);
        text(c, it, x + 50 * c.u, y, 40, { weight: 600, prog: seg(lt, .6 + i * .14, .5), max: W * .76 });
      });
    },
    stat(c, s, lt) { // ett stort tall eller nøkkelpoeng
      const { W, H } = c, cx = W / 2, cy = H * .42;
      text(c, (s.kicker || '').toUpperCase(), cx, cy - 80 * c.u, 24, { align: 'center', kind: 'mono', weight: 500, color: c.A, spacing: 3, prog: seg(lt, .05, .5) });
      text(c, s.title, cx, cy + 60 * c.u, 150, { align: 'center', weight: 800, color: c.A, prog: seg(lt, .3, .7) });
      text(c, s.sub, cx, cy + 150 * c.u, 32, { align: 'center', weight: 400, color: DIM, prog: seg(lt, .85, .7), kind: 'plain' });
    },
    cta(c, s, lt, D) { return KIND.outro(c, s, lt, D); }, // avslutning: logo + oppfordring + url
    problem(c, s, lt, D) {
      header(c, s, lt);
      const { W, H } = c, wide = W > H, cx = wide ? W * .3 : W * .5, cy = wide ? H * .64 : H * .5, R = 170 * c.u, r = rng(3);
      const n = 7, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4; pts.push([cx + Math.cos(a) * R * (0.75 + r() * .4), cy + Math.sin(a) * R * (.75 + r() * .4)]); }
      const chaos = seg(lt, .6, 1.2), flick = Math.floor(c.t * 6);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const rr = rng(i * 31 + j * 7 + flick)(); if (rr < .55) line(c, ...pts[i], ...pts[j], chaos, hexA(RED, .55), 2); }
      pts.forEach((p, i) => { circle(c, p[0], p[1], 26 * c.u, seg(lt, .2 + i * .08, .5), DIM, '#211f1d', 2.5); text(c, ['PM', 'Dev', 'QA', 'UX', 'Ops', 'Sec', 'Ads'][i], p[0], p[1] + 7 * c.u, 18, { align: 'center', kind: 'mono', weight: 500, color: DIM, prog: seg(lt, .3 + i * .08, .4) }); });
      const cross = seg(lt, D * .5, .6);
      if (cross > 0) { line(c, cx - R * 1.2, cy - R * 1.2, cx + R * 1.2, cy + R * 1.2, cross, RED, 6); line(c, cx + R * 1.2, cy - R * 1.2, cx - R * 1.2, cy + R * 1.2, seg(lt, D * .5 + .3, .6), RED, 6); }
      const one = seg(lt, D * .58, .8);
      if (one > 0) {
        const ox = wide ? W * .72 : W * .5, oy = wide ? H * .64 : H * .8;
        c.ctx.save(); c.ctx.globalAlpha *= ease(one); agent(c, ox, oy, 46 * c.u, 0); c.ctx.restore();
        text(c, '1', ox + 70 * c.u, oy - 40 * c.u, 40, { kind: 'mono', weight: 600, color: c.A, prog: one });
      }
    },
    playbook(c, s, lt, D) {
      header(c, s, lt);
      const items = s.items?.length ? s.items : ['1', '2', '3', '4', '5'], n = items.length, { W, H } = c, wide = W > H;
      const pos = (i) => wide ? [W * .12 + (W * .76) * (n === 1 ? .5 : i / (n - 1)), H * .66] : [W * .5, H * .32 + (H * .56) * (n === 1 ? .5 : i / (n - 1))];
      for (let i = 0; i < n - 1; i++) line(c, ...pos(i), ...pos(i + 1), seg(lt, .4 + i * .15, .4), FAINT, 3);
      const walk = clamp((lt - 1) / Math.max(.5, D - 1.6)), f = walk * (n - 1), cur = Math.min(n - 1, Math.round(f));
      items.forEach((it, i) => {
        const [x, y] = pos(i), done = i <= f + .001, here = i === cur && walk > 0;
        circle(c, x, y, 22 * c.u, seg(lt, .3 + i * .12, .4), done ? c.A : DIM, done ? hexA(c.A, .25) : '#1b1a18', 3);
        text(c, it, wide ? x : x + 60 * c.u, wide ? y + 74 * c.u : y + 9 * c.u, 26, { align: wide ? 'center' : 'left', weight: here ? 700 : 500, color: here ? FG : DIM, prog: seg(lt, .5 + i * .12, .5), max: wide ? W * .76 / n : W * .5 });
      });
      const i0 = Math.floor(f), k = ease(f - i0), a = pos(i0), b = pos(Math.min(n - 1, i0 + 1));
      const ax = a[0] + (b[0] - a[0]) * k, ay = a[1] + (b[1] - a[1]) * k - (wide ? 92 : 0) * c.u, axx = wide ? ax : ax - 120 * c.u;
      if (lt > .6) {
        agent(c, axx, ay, 36 * c.u, cur);
        const lab = String(items[cur] || '').toUpperCase(), bw = Math.max(110, lab.length * 15 + 40) * c.u;
        if (c.style !== 'tegnet') { rbox(c, axx - bw / 2, ay - 100 * c.u, bw, 40 * c.u, 20 * c.u, 1, hexA(c.A, .5), hexA(c.A, .12), 1.5); text(c, lab, axx, ay - 73 * c.u, 18, { align: 'center', kind: 'mono', weight: 600, color: c.A }); }
        else text(c, lab.toLowerCase(), axx, ay - 75 * c.u, 30, { align: 'center', color: c.A });
      }
    },
    roles(c, s, lt) {
      header(c, s, lt);
      const items = s.items?.length ? s.items : ['Rolle · read'], n = items.length, { W, H } = c, wide = W > H;
      const cw = wide ? Math.min(420 * c.u, W * .8 / n - 30 * c.u) : W * .78, ch = 200 * c.u;
      items.forEach((it, i) => {
        const [name, acc = ''] = String(it).split('·').map((x) => x.trim());
        const x = wide ? W / 2 - (n * cw + (n - 1) * 30 * c.u) / 2 + i * (cw + 30 * c.u) : W * .11, y = wide ? H * .48 : H * .3 + i * (ch + 30 * c.u);
        const p = seg(lt, .7 + i * .45, .6), write = /write|skriv/i.test(acc);
        rbox(c, x, y, cw, ch, 18 * c.u, p, write ? hexA(c.A, .6) : FAINT, '#1a1917', 2);
        text(c, name, x + 30 * c.u, y + 72 * c.u, 38, { weight: 700, prog: seg(lt, .9 + i * .45, .5), max: cw - 60 * c.u });
        if (acc) { const chip = acc.toUpperCase(); rbox(c, x + 30 * c.u, y + 112 * c.u, (chip.length * 14 + 36) * c.u, 40 * c.u, 20 * c.u, p, write ? c.A : DIM, write ? hexA(c.A, .14) : null, 1.5); text(c, chip, x + 48 * c.u, y + 139 * c.u, 18, { kind: 'mono', weight: 600, color: write ? c.A : DIM, prog: p }); }
      });
    },
    connect(c, s, lt) {
      header(c, s, lt);
      const items = s.items?.length ? s.items : ['A', 'B', 'C'], n = items.length, { W, H } = c, wide = W > H;
      const cx = W / 2, cy = wide ? H * .64 : H * .58, rx = wide ? W * .3 : W * .36, ry = wide ? H * .2 : H * .26;
      mark(c, cx, cy, 104 * c.u, seg(lt, .2, .8));
      items.forEach((it, i) => {
        const a = -Math.PI / 2 + i / n * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, p = seg(lt, .8 + i * .22, .5);
        line(c, cx + Math.cos(a) * 64 * c.u, cy + Math.sin(a) * 64 * c.u, x, y, p, hexA(c.A, .45), 2);
        if (p >= 1 && c.style === 'produkt') { const q = (c.t * .6 + i * .13) % 1; circle(c, cx + (x - cx) * q, cy + (y - cy) * q, 4 * c.u, 1, null, c.A); }
        c.ctx.font = font(c, 24, 600); const tw = c.ctx.measureText(it).width + 44 * c.u;
        rbox(c, x - tw / 2, y - 28 * c.u, tw, 56 * c.u, 28 * c.u, p, p >= 1 ? hexA(c.A, .55) : FAINT, '#1b1a18', 1.5);
        text(c, it, x, y + 9 * c.u, 24, { align: 'center', weight: 600, prog: seg(lt, 1 + i * .22, .4) });
      });
    },
    local(c, s, lt) {
      const { W, H } = c, wide = W > H, fw = wide ? W * .56 : W * .82, fh = wide ? H * .5 : H * .36, fx = W / 2 - fw / 2, fy = wide ? H * .3 : H * .36;
      text(c, (s.kicker || '').toUpperCase(), W * .08, H * (wide ? .15 : .1), 22, { kind: 'mono', weight: 500, color: c.A, spacing: 3, prog: seg(lt, .05, .5) });
      rbox(c, fx, fy, fw, fh, 22 * c.u, seg(lt, .1, 1), hexA(c.A, .5), '#161514', 2.5);
      text(c, '127.0.0.1', fx + 26 * c.u, fy + 44 * c.u, 18, { kind: 'mono', weight: 500, color: DIM, prog: seg(lt, .6, .5) });
      const r = rng(11), nb = 7, bw = fw * .78 / nb;
      for (let i = 0; i < nb; i++) { // en liten by som lyser opp
        const bh = fh * (.25 + r() * .4), bx = fx + fw * .11 + i * bw, by = fy + fh * .86 - bh, p = seg(lt, .7 + i * .1, .5);
        rbox(c, bx + 6 * c.u, by, bw - 12 * c.u, bh, 6 * c.u, p, FAINT, '#211f1d', 1.5);
        const lit = seg(lt, 1.6 + i * .12, .3);
        for (let wy = by + 16 * c.u; wy < by + bh - 16 * c.u; wy += 26 * c.u) for (let wx = bx + 18 * c.u; wx < bx + bw - 24 * c.u; wx += 22 * c.u) if (r() < .7) { c.ctx.fillStyle = hexA(c.A, .15 + .6 * lit * (r() < .6 ? 1 : .3)); c.ctx.fillRect(...boil(c, wx, wy, .3), 9 * c.u, 11 * c.u); }
      }
      text(c, s.title, W / 2, fy + fh + 90 * c.u, 56, { align: 'center', weight: 700, prog: seg(lt, 1.2, .7) });
      text(c, s.sub, W / 2, fy + fh + 140 * c.u, 30, { align: 'center', weight: 400, color: DIM, prog: seg(lt, 1.6, .7), kind: 'plain' });
    },
    outro(c, s, lt) {
      const { W, H } = c, cx = W / 2, cy = H * .42;
      mark(c, cx, cy - 40 * c.u, 112 * c.u, seg(lt, 0, .8));
      text(c, s.title || c.v.brand.tagline, cx, cy + 110 * c.u, 64, { align: 'center', weight: 700, prog: seg(lt, .4, .9) });
      text(c, s.sub, cx, cy + 170 * c.u, 30, { align: 'center', weight: 400, color: DIM, prog: seg(lt, .9, .7), kind: 'plain' });
      const url = s.kicker || c.v.brand.url;
      text(c, url, cx, cy + 240 * c.u, 30, { align: 'center', kind: 'mono', weight: 500, color: c.A, prog: seg(lt, 1.2, .7) });
    }
  };

  function subtitles(c, s, lt, D) { // forteller: teksting som følger talen ord for ord
    if (!s.say) return;
    const words = s.say.split(/\s+/), k = Math.ceil(words.length * clamp((lt - .2) / Math.max(.5, D - .8)));
    if (k <= 0) return;
    const shown = words.slice(Math.max(0, k - 12), k).join(' ');
    const ctx = c.ctx; ctx.font = font(c, 30, 500, 'plain');
    const tw = Math.min(c.W * .86, ctx.measureText(shown).width + 48 * c.u);
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(c.W / 2 - tw / 2, c.H * .9 - 46 * c.u, tw, 64 * c.u, 12 * c.u); ctx.fill();
    text(c, shown, c.W / 2, c.H * .9 - 4 * c.u, 30, { align: 'center', weight: 500, kind: 'plain', max: c.W * .82 });
  }

  function draw(ctx, v, t) {
    const { W, H } = size(v.format);
    const c = { ctx, W, H, u: Math.min(W, H) / 1080, v, A: v.brand.accent, style: v.style, t };
    const { s, lt, D } = sceneAt(v, t);
    ctx.save(); background(c);
    const fadeIn = c.style === 'produkt' ? ease(seg(lt, 0, .35)) : 1, fadeOut = 1 - seg(lt, D - .3, .3);
    ctx.globalAlpha = Math.min(fadeIn, fadeOut);
    (KIND[s.kind] || KIND.intro)(c, s, lt, D);
    ctx.globalAlpha = 1;
    if (c.style === 'forteller') subtitles(c, s, lt, D);
    ctx.restore();
  }

  /* ---------- musikk: syntetisert, ingen lydfiler ---------- */
  const CHORDS = [[110, 130.81, 164.81], [87.31, 110, 130.81], [130.81, 164.81, 196], [98, 123.47, 146.83]];
  const PENTA = [440, 493.88, 587.33, 659.25, 783.99, 880, 987.77];
  function schedule(ac, dest, v, from = 0) {
    const nodes = [], now = ac.currentTime + .05, bpm = v.style === 'tegnet' ? 120 : 92, beat = 60 / bpm;
    const master = ac.createGain(); master.gain.value = .9; master.connect(dest); nodes.push(master);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = v.style === 'produkt' ? 2400 : 1600; lp.connect(master);
    const note = (f, t0, len, gain, type = 'sine', out = lp) => {
      const at = now + t0 - from; if (at + len < now) return;
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      const s0 = Math.max(now, at); g.gain.setValueAtTime(0, s0); g.gain.linearRampToValueAtTime(gain, s0 + Math.min(.6, len * .3)); g.gain.linearRampToValueAtTime(0, at + len);
      o.connect(g); g.connect(out); o.start(s0); o.stop(at + len + .05); nodes.push(o);
    };
    let acc = 0;
    v.scenes.forEach((s, i) => {
      const ch = CHORDS[i % CHORDS.length], last = i === v.scenes.length - 1;
      ch.forEach((f) => { note(f, acc, s.dur + .4, last ? .05 : .035, 'triangle'); note(f * 2, acc, s.dur + .4, .012, 'sine'); });
      if (v.style !== 'diagram') for (let b = 0; b < s.dur / beat - .5; b++) note(ch[0] * 4, acc + b * beat, .14, b % 4 === 0 ? .03 : .014, 'sine', master);
      if (s.kind === 'playbook') { const n = Math.max(1, s.items?.length || 5); for (let k = 0; k < n; k++) note(PENTA[k % PENTA.length], acc + 1 + k * Math.max(.5, s.dur - 1.6) / Math.max(1, n - 1), .5, .05, v.style === 'tegnet' ? 'triangle' : 'sine', master); }
      if (s.kind === 'connect') (s.items || []).forEach((_, k) => note(PENTA[(k + 2) % PENTA.length] * .5, acc + .8 + k * .22, .35, .035, 'sine', master));
      acc += s.dur;
    });
    return { stop() { nodes.forEach((n) => { try { n.stop ? n.stop() : n.disconnect(); } catch {} }); } };
  }

  /* ---------- spiller ---------- */
  class Player {
    constructor(canvas, video, onTime) { this.cv = canvas; this.ctx = canvas.getContext('2d'); this.onTime = onTime || (() => {}); this.t = 0; this.playing = false; this.voice = true; this.sound = true; this.set(video); }
    set(video) { this.v = video; const { W, H } = size(video.format); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } this.t = Math.min(this.t, duration(video)); this.frame(); }
    get dur() { return duration(this.v); }
    frame() { draw(this.ctx, this.v, this.t); this.onTime(this.t, this.dur); }
    play() {
      if (this.playing) return; if (this.t >= this.dur - .05) this.t = 0;
      this.playing = true; this.t0 = performance.now() - this.t * 1000; this.lastScene = -1;
      if (this.sound) { this.ac = this.ac || new AudioContext(); this.ac.resume(); if (this.v.music) this.music = schedule(this.ac, this.ac.destination, this.v, this.t); }
      const loop = () => {
        if (!this.playing) return;
        this.t = (performance.now() - this.t0) / 1000;
        if (this.t >= this.dur) { this.t = this.dur; this.frame(); return this.pause(); }
        const { i, s, lt } = sceneAt(this.v, this.t);
        if (i !== this.lastScene) { this.lastScene = i; if (this.voice && this.v.style === 'forteller' && s.say && lt < .5) this.speak(s.say); }
        this.frame(); this.raf = requestAnimationFrame(loop);
      };
      loop();
    }
    speak(say) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(say); u.lang = /[æøå]/i.test(say) ? 'nb-NO' : 'en-US'; u.rate = 1; speechSynthesis.speak(u); } catch {} }
    pause() { this.playing = false; cancelAnimationFrame(this.raf); this.music?.stop(); this.music = null; try { speechSynthesis.cancel(); } catch {} this.onTime(this.t, this.dur); }
    seek(t) { const was = this.playing; if (was) this.pause(); this.t = clamp(t, 0, this.dur); this.frame(); if (was) this.play(); }
    destroy() { this.pause(); try { this.ac?.close(); } catch {} }
  }

  // Eksport: tegner videoen i sanntid på et eget lerret og tar opp bilde + musikk.
  async function exportVideo(v, onProgress = () => {}) {
    const { W, H } = size(v.format), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d'), ac = new AudioContext(), dest = ac.createMediaStreamDestination();
    const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
    const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    if (!mime) throw new Error('Nettleseren kan ikke ta opp video.');
    const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...(v.music ? dest.stream.getAudioTracks() : [])]);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8e6 }), chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise((res) => (rec.onstop = res));
    draw(ctx, v, 0); await ac.resume();
    const music = v.music ? schedule(ac, dest, v, 0) : null, D = duration(v);
    rec.start(250); const t0 = performance.now();
    await new Promise((res) => { const tick = () => { const t = (performance.now() - t0) / 1000; draw(ctx, v, Math.min(t, D)); onProgress(Math.min(1, t / D)); if (t >= D + .2) return res(); requestAnimationFrame(tick); }; tick(); });
    rec.stop(); await done; music?.stop(); ac.close();
    return { blob: new Blob(chunks, { type: mime.split(';')[0] }), ext: mime.startsWith('video/mp4') ? 'mp4' : 'webm' };
  }

  window.Motion = { size, duration, draw, sceneAt, Player, exportVideo, KINDS: Object.keys(KIND) };
})();

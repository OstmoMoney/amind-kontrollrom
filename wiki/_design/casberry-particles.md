---
name: Casberry Particles
link: https://particles.casberry.in
lisens: ikke oppgitt på siden (nettjeneste, ikke et bibliotek). Eksemplene her bruker Three.js, som er MIT.
hentet: 2026-12-11
---

# Casberry Particles

## Hva det er

En nettbasert partikkelsimulator fra Casberry, bygget på Three.js og WebGL. Du velger en formasjon (kule, kube, spiral, smultring, tåke, ildfluer og flere), skrur på fysikk og etterbehandling, og kan eksportere resultatet som kode. Siden oppgir versjon 2.0.0 og et standardfelt på 20 000 partikler.

## Hva Maideon tok herfra

Fra `data/design.json`: partikkelfeltet på forsiden, med noen hundre punkter i stedet for 20 000. Design.json sier 695 punkter. Koden i `public/landing.html` har `N = 520` i dag.

- **Hvor:** `<canvas id="bg">` i `public/landing.html`, tegnet med Three.js 0.170.0 fra et importkart. Lerretet ligger fast bak alt innhold (`position: fixed; z-index: 0`).
- **Form:** en Fibonacci-kule med radius 6,4, der hvert punkt skyves tilfeldig inn til 72–100 % av radien. Hvert punkt har streker til sine to nærmeste naboer innenfor avstand 2,3.
- **Lys:** additiv blanding, myk rund tekstur på 64 px, punktstørrelse 0,42, strekalfa 0,14 og en kjerne med alfa 0,05–0,10.
- **Farge:** de fleste punktene er Maideons grønne aksent. Rundt 11 % er blå og 7 % fiolette.
- **Bevegelse:** jevn rotasjon på 0,0016 radianer per bilde, og kameraet følger pekeren med 4 % innhenting per bilde. Ved redusert bevegelse går rotasjonen ned til 0,0006.
- **Det Maideon lot ligge:** håndbevegelser, etterbehandling, eksport og selve antallet. Feltet er bakgrunn, ikke hovedsak.

## Prinsipper

1. Få punkter, godt lys. 300–800 punkter med additiv blanding ser rikere ut enn 20 000 uten. Maideon bruker 520.
2. Bruk en formasjon, ikke støy. En kule, ring eller spiral gir øyet noe å lese. Golden-vinkelen (ca. 2,4 radianer) fordeler punkter jevnt på en kule.
3. Tegn alt i ett kall: ett `Points`-objekt og ett `LineSegments`-objekt. Ikke ett objekt per partikkel.
4. Begrens pikseltettheten til 2 (`Math.min(devicePixelRatio, 2)`).
5. Bevegelsen skal være langsom: en full omdreining på 60–90 sekunder. Pekeren flytter kameraet mykt med 3–6 % innhenting per bilde.
6. Dybde lages med tåke, ikke med flere partikler. Maideon bruker eksponentiell tåke med tetthet 0,055 i bakgrunnsfargen.
7. Fjærfysikk i Casberry-stil: stivhet rundt 2,0, demping rundt 0,08 og pekerradius rundt 2,5 enheter.
8. Glød skal være forsiktig. Casberry har glød på som standard med styrke 0,5 og terskel 0,25. Maideon får samme inntrykk med additiv blanding og sparer etterbehandlingen.
9. Feltet er bakgrunn. Legg en vignett over (alfa 0,55 i kantene), og demp feltet når leseren scroller forbi helten.
10. Ved `prefers-reduced-motion`: senk farten til en tredel eller stå stille. Stopp tegningen når fanen er skjult.

## Eksempler

Eksempel 1–7 bygger på hverandre og kan limes inn i samme modul i rekkefølge. Eksempel 8–10 står alene.

### 1. Installasjon og grunnoppsett
Brukes når en side skal ha et 3D-felt som fast bakgrunn.
```html
<canvas id="bg" style="position:fixed;inset:0;z-index:0;display:block"></canvas>
<script type="importmap">
  { "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js" } }
</script>
<script type="module">
  import * as THREE from "three";
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("bg"), antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x121110, 0.055);
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 13);
  const felt = new THREE.Group();
  scene.add(felt);
  function tilpass() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  }
  addEventListener("resize", tilpass);
  tilpass();
  // eksempel 2–7 limes inn her
</script>
```

### 2. Punkter jevnt fordelt på en kule
Brukes som startformasjon. Tilfeldig radius gjør kula til en sky.
```js
const ANTALL = 520, RADIUS = 6.4;
const gyllen = Math.PI * (3 - Math.sqrt(5));
const punkter = [];
for (let i = 0; i < ANTALL; i++) {
  const y = 1 - (i / (ANTALL - 1)) * 2;
  const ring = Math.sqrt(1 - y * y);
  const vinkel = gyllen * i;
  const r = RADIUS * (0.72 + 0.28 * Math.random());
  punkter.push(new THREE.Vector3(Math.cos(vinkel) * ring * r, y * r, Math.sin(vinkel) * ring * r));
}
```

### 3. Myk, rund partikkel uten bildefil
Brukes i stedet for å laste ned en tekstur. Tegnes én gang på et lite lerret.
```js
function mykPrikk(storrelse = 64) {
  const c = document.createElement("canvas");
  c.width = c.height = storrelse;
  const g = c.getContext("2d"), h = storrelse / 2;
  const toning = g.createRadialGradient(h, h, 0, h, h, h);
  toning.addColorStop(0, "rgba(255,255,255,1)");
  toning.addColorStop(0.35, "rgba(255,255,255,.55)");
  toning.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = toning;
  g.fillRect(0, 0, storrelse, storrelse);
  return new THREE.CanvasTexture(c);
}
```

### 4. Ett tegnekall med farge per punkt og additiv blanding
Brukes når punktene skal lyse der de overlapper, og noen få skal ha en annen farge.
```js
const posisjoner = new Float32Array(ANTALL * 3), farger = new Float32Array(ANTALL * 3);
const aksent = new THREE.Color().setHSL(0.45, 0.55, 0.62);
const bla = new THREE.Color().setHSL(0.58, 0.45, 0.62);
const fiolett = new THREE.Color().setHSL(0.80, 0.45, 0.64);
punkter.forEach((p, i) => {
  p.toArray(posisjoner, i * 3);
  const t = Math.random();
  (t > 0.93 ? fiolett : t > 0.82 ? bla : aksent).toArray(farger, i * 3);
});
const geometri = new THREE.BufferGeometry();
geometri.setAttribute("position", new THREE.BufferAttribute(posisjoner, 3));
geometri.setAttribute("color", new THREE.BufferAttribute(farger, 3));
const materiale = new THREE.PointsMaterial({
  size: 0.42, map: mykPrikk(), vertexColors: true, transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
});
felt.add(new THREE.Points(geometri, materiale));
```

### 5. Streker til de nærmeste naboene
Brukes når feltet skal ligne et nettverk. Bygges én gang, ikke per bilde.
```js
const NABOER = 2, MAKS_AVSTAND = 2.3, strekpunkter = [];
for (let i = 0; i < ANTALL; i++) {
  const nære = [];
  for (let j = 0; j < ANTALL; j++) {
    if (i === j) continue;
    const d = punkter[i].distanceTo(punkter[j]);
    if (d < MAKS_AVSTAND) nære.push([d, j]);
  }
  nære.sort((a, b) => a[0] - b[0]);
  for (const [, j] of nære.slice(0, NABOER)) {
    if (j > i) strekpunkter.push(...punkter[i].toArray(), ...punkter[j].toArray());
  }
}
const strekgeometri = new THREE.BufferGeometry();
strekgeometri.setAttribute("position", new THREE.Float32BufferAttribute(strekpunkter, 3));
felt.add(new THREE.LineSegments(strekgeometri, new THREE.LineBasicMaterial({
  color: aksent, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false,
})));
```

### 6. Rolig rotasjon, peker-parallakse og redusert bevegelse
Brukes som tegneløkke. Pekeren flytter kameraet, ikke partiklene.
```js
const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
let malX = 0, malY = 0, x = 0, y = 0, tid = 0, kjorer = true;
addEventListener("pointermove", (e) => {
  malX = e.clientX / innerWidth - 0.5;
  malY = e.clientY / innerHeight - 0.5;
});
document.addEventListener("visibilitychange", () => {
  kjorer = !document.hidden;
  if (kjorer) requestAnimationFrame(bilde);
});
function bilde() {
  if (!kjorer) return;
  tid += 0.01;
  x += (malX - x) * 0.04;
  y += (malY - y) * 0.04;
  felt.rotation.y += rolig ? 0.0006 : 0.0016;
  felt.rotation.x = -y * 0.5;
  camera.position.set(x * 2.2, -y * 1.6, 13);
  camera.lookAt(0, 0, 0);
  materiale.size = 0.40 + Math.sin(tid * 1.6) * 0.03;
  renderer.render(scene, camera);
  requestAnimationFrame(bilde);
}
bilde();
```

### 7. Bytte formasjon: fra kule til ring
Brukes når feltet skal forme seg om, for eksempel mellom to seksjoner. Hvert punkt glir mot sitt nye mål.
```js
const ringmal = punkter.map((_, i) => {
  const u = (i / ANTALL) * Math.PI * 2, v = (i * gyllen) % (Math.PI * 2);
  const stor = 5, liten = 1.6;
  return new THREE.Vector3((stor + liten * Math.cos(v)) * Math.cos(u), liten * Math.sin(v), (stor + liten * Math.cos(v)) * Math.sin(u));
});
let mal = punkter;
function settFormasjon(navn) { mal = navn === "ring" ? ringmal : punkter; }
function flyttMotMal(andel = 0.05) {
  const p = geometri.attributes.position;
  for (let i = 0; i < ANTALL; i++) {
    p.setXYZ(i,
      p.getX(i) + (mal[i].x - p.getX(i)) * andel,
      p.getY(i) + (mal[i].y - p.getY(i)) * andel,
      p.getZ(i) + (mal[i].z - p.getZ(i)) * andel);
  }
  p.needsUpdate = true;
}
// Kall flyttMotMal() først i bilde(). Strekene fra eksempel 5 følger ikke med; skjul dem under byttet.
```

### 8. Demp feltet når leseren scroller forbi helten
Brukes alltid når feltet ligger bak tekst lenger ned på siden.
```html
<style>
  #bg { transition: opacity .4s ease; }
  .vignett { position: fixed; inset: 0; z-index: 1; pointer-events: none;
             background: radial-gradient(130% 110% at 50% 40%, transparent 55%, rgba(0,0,0,.55) 100%); }
</style>
<div class="vignett"></div>
<script>
  const bg = document.getElementById("bg");
  addEventListener("scroll", () => {
    const andel = Math.min(scrollY / innerHeight, 1);
    bg.style.opacity = String(1 - andel * 0.75);
  }, { passive: true });
</script>
```

### 9. Uten Three.js: partikler på 2D-lerret med fjær mot hjemposisjon
Brukes når siden ikke skal laste et 3D-bibliotek. Pekeren dytter punktene unna, og fjæren drar dem tilbake.
```html
<canvas id="felt2d" style="width:100%;height:320px;display:block;background:#0f0e0d"></canvas>
<script>
  const lerret = document.getElementById("felt2d"), ctx = lerret.getContext("2d");
  const STIVHET = 0.02, DEMPING = 0.08, REKKEVIDDE = 90;
  let prikker = [], peker = { x: -999, y: -999 }, b = 0, h = 0;
  function oppsett() {
    const tetthet = Math.min(devicePixelRatio || 1, 2);
    b = lerret.clientWidth; h = lerret.clientHeight;
    lerret.width = b * tetthet; lerret.height = h * tetthet;
    ctx.setTransform(tetthet, 0, 0, tetthet, 0, 0);
    prikker = Array.from({ length: 400 }, () => {
      const x = Math.random() * b, y = Math.random() * h;
      return { x, y, hx: x, hy: y, vx: 0, vy: 0 };
    });
  }
  lerret.addEventListener("pointermove", (e) => {
    const r = lerret.getBoundingClientRect();
    peker = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  lerret.addEventListener("pointerleave", () => (peker = { x: -999, y: -999 }));
  function tegn() {
    ctx.clearRect(0, 0, b, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "rgba(62,224,181,.55)";
    for (const p of prikker) {
      const dx = p.x - peker.x, dy = p.y - peker.y, d = Math.hypot(dx, dy);
      if (d < REKKEVIDDE && d > 0.01) {
        const kraft = (1 - d / REKKEVIDDE) * 1.2;
        p.vx += (dx / d) * kraft; p.vy += (dy / d) * kraft;
      }
      p.vx += (p.hx - p.x) * STIVHET; p.vy += (p.hy - p.y) * STIVHET;
      p.vx *= 1 - DEMPING; p.vy *= 1 - DEMPING;
      p.x += p.vx; p.y += p.vy;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(tegn);
  }
  addEventListener("resize", oppsett);
  oppsett(); tegn();
</script>
```

### 10. Statusmerke i kontrollpanel-stil
Brukes når et panel over feltet skal vise tilstand. Casberry bruker små merker med 10–12 % fyll og 25–32 % kant i samme farge.
```html
<style>
  .merke { --f: oklch(.84 .145 171); display: inline-block;
           font: 700 9px "Geist Mono", ui-monospace, monospace; text-transform: uppercase; letter-spacing: .09em;
           padding: 3px 8px; border-radius: 999px; color: var(--f);
           background: color-mix(in oklch, var(--f) 12%, transparent);
           border: 1px solid color-mix(in oklch, var(--f) 30%, transparent); }
  .rund  { width: 36px; height: 36px; border-radius: 50%; color: #f6f4f2;
           background: rgba(0,0,0,.45); border: 1px solid rgba(255,255,255,.12); backdrop-filter: blur(12px); }
</style>
<span class="merke">Klar</span>
<button class="rund" aria-label="Pause">❚❚</button>
```

## Gjør / ikke gjør

- Gjør: bygg geometrien én gang og endre bare rotasjon og kamera per bilde.
- Gjør: sett `depthWrite: false` sammen med additiv blanding, ellers får punktene svarte firkanter rundt seg.
- Gjør: kall `renderer.setSize(bredde, høyde, false)`, så styrer CSS størrelsen på lerretet.
- Gjør: gi teksten over feltet egen bakgrunn eller vignett, så kontrasten holder.
- Ikke gjør: kopier 20 000 partikler fordi kilden har det. Maideon valgte bevisst noen hundre.
- Ikke gjør: finn naboer i hvert bilde. Dobbeltløkka i eksempel 5 er 270 000 avstandsmålinger og hører hjemme i oppstarten.
- Ikke gjør: la feltet reagere hardt på pekeren. Det skal følge, ikke hoppe.
- Ikke gjør: legg flere felt på samme side.

## Se mer

- https://particles.casberry.in — selve simulatoren, med formasjoner, fysikkmoduser og kodeeksport.
- https://particles.casberry.in/changelog.html — endringsloggen, med det som er nytt i 2.0.0.
- https://github.com/CasberryIndia — Casberrys GitHub-konto.
- https://shaderstudio.dev — søsterproduktet for prosedyrale shadere.
- https://threejs.org/docs/#api/en/objects/Points — `Points`, som tegner alle partiklene i ett kall.
- https://threejs.org/docs/#api/en/materials/PointsMaterial — størrelse, tekstur og blanding for punkter.
- https://threejs.org/docs/#api/en/core/BufferGeometry — hvordan posisjoner og farger legges i attributter.
- https://threejs.org/docs/#api/en/scenes/FogExp2 — eksponentiell tåke for dybde.

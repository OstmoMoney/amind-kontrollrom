---
name: Retro 3D (Maideon 2.0)
link: (ingen nettside; Maideons egen stil)
lisens: Maideons egen. Eksemplene bruker Three.js (MIT) og skriften Silkscreen (SIL Open Font License).
hentet: 2026-12-11
---

# Retro 3D

## Hva det er

Maideons egen stil for Verden-visningen: lav oppløsning, flate farger og kantete former, slik 3D så ut på PlayStation 1. Stilen gjelder bare lerretet. Rammen, etikettene og resten av appen beholder roen fra Maideon.

## Hva Maideon tok herfra

Fra `data/design.json`: ny for 2.0, Verden-visningen tegnes i lav oppløsning (pikselert), med flate farger og PS1-aktig stil.

Slik står det i koden i dag (`public/app.html`, Simulation-visningen):

- **Lerretet:** `<canvas id="simCanvas">` i `.simwrap`, tegnet med 2D-kontekst i `simFrame()`. Rammen har radius 16 px, hårstrek-kant og et rutenett på 28 px i bakgrunnen.
- **Innholdet:** stegene i playbooken som ringer på en sti, én agentkule med øyne som ser seg rundt og blunker, rolleprikker i bane rundt kula, og en stiplet ring merket «DU».
- **Farger:** flate fyllfarger hentet fra CSS-variablene (`--accent`, `--warn`, `--bad`) gjennom `cssColor()`. Ferdige steg er nøytrale.
- **Bevegelse:** kula glir mot målet med 6 % per bilde og dupper 1,2–2,4 px. Alt stopper ved `prefers-reduced-motion`.
- **Piksel-spor:** skriften Silkscreen (`--pixel`) i merket øverst til venstre.
- **Ikke på plass ennå:** lerretet tegnes fortsatt i full oppløsning (opptil 2× pikseltetthet) med myke kanter og glød. Det finnes ingen `image-rendering: pixelated`, ingen fast intern oppløsning og ingen 3D. Oppskriftene under er måten å få det til på.

## Prinsipper

1. Fast intern oppløsning. Bruk 320 × 180 (16:9) eller 320 × 240 (4:3, vanlig på PS1). Lerretet tegnes der og skaleres opp.
2. Skaler bare med hele tall (2×, 3×, 4×) og med `image-rendering: pixelated`. Halve piksler gir ujevne kanter.
3. Ingen kantutjevning: `antialias: false` i WebGL og `imageSmoothingEnabled = false` i 2D.
4. Flate farger. Én farge per flate, ingen toninger og ingen glød. Skygge er en mørkere farge fra samme palett.
5. Liten palett: 16–32 farger. Runder du hver kanal til 5 bit (32 nivåer), får du PS1-ens fargedybde.
6. Få polygoner: 50–300 trekanter per figur, flat skyggelegging, ingen glatte normaler.
7. Teksturer er små (32–128 px) og bruker nærmeste-nabo-filter uten mipmaps.
8. Hjørnene hopper. Rund skjermposisjonen til det interne pikselrutenettet, så dirrer geometrien litt når kameraet flytter seg.
9. Kort sikt. Lineær tåke i bakgrunnsfargen fra 6 til 22 enheter skjuler at verden er liten.
10. Figurer animeres i 12–15 bilder per sekund, mens kameraet kan gå i 60. Tekst tegnes aldri i lerretet, men som HTML over det.

## Eksempler

### 1. Lavoppløst lerret som skaleres med hele tall
Brukes som grunnlag for alt annet på denne siden.
```html
<style>
  .verden { display: grid; place-items: center; border: 1px solid rgba(246,244,242,.14); border-radius: 16px;
            overflow: hidden; height: min(460px, 52vh); background: #0f0e0d; }
  .verden canvas { image-rendering: pixelated; }
</style>
<div class="verden"><canvas id="verden" width="320" height="180"></canvas></div>
<script>
  const ramme = document.querySelector(".verden"), lerret = document.getElementById("verden");
  function tilpass() {
    const skala = Math.max(1, Math.floor(Math.min(ramme.clientWidth / 320, ramme.clientHeight / 180)));
    lerret.style.width = 320 * skala + "px";
    lerret.style.height = 180 * skala + "px";
  }
  new ResizeObserver(tilpass).observe(ramme);
</script>
```

### 2. Palett og 5-bits farger
Brukes når farger fra CSS eller bilder skal ned til flate retrofarger.
```js
const PALETT = {
  natt: "#0f0e0d", jord: "#2a2928", stein: "#6d6a67", lys: "#f6f4f2",
  agent: "#3ee0b5", venter: "#f0c040", feil: "#e05a4a", himmel: "#3a4a6b",
};
// Runder hver kanal til 32 nivåer, som på PS1
function fem_bit(r, g, b) {
  const q = (v) => Math.round(v / 255 * 31) * 8;
  return [q(r), q(g), q(b)];
}
// Mørkere flate i samme farge: gang med 0,7 og rund av igjen
function skygge([r, g, b]) { return fem_bit(r * 0.7, g * 0.7, b * 0.7); }
```

### 3. Rastrering med Bayer-mønster
Brukes når en toning likevel trengs, for eksempel på himmelen. Mønsteret erstatter mellomtonene.
```js
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function raster(ctx, b, h, nivaer = 32) {
  const bilde = ctx.getImageData(0, 0, b, h), d = bilde.data, trinn = 255 / (nivaer - 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = (y * b + x) * 4, terskel = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * trinn;
    for (let k = 0; k < 3; k++) d[i + k] = Math.round((d[i + k] + terskel) / trinn) * trinn;
  }
  ctx.putImageData(bilde, 0, 0);
}
// Kall raster(ctx, 320, 180) sist i hvert bilde, eller bare på bakgrunnen én gang.
```

### 4. Maideon-verdenen i 2D: fliser, agent og «DU»
Brukes når Verden-visningen skal bli pikselert uten 3D. Bygger på lerretet fra eksempel 1.
```js
const ctx = lerret.getContext("2d");
ctx.imageSmoothingEnabled = false;
const steg = [{ x: 40, tilstand: "ferdig" }, { x: 100, tilstand: "ferdig" }, { x: 160, tilstand: "pågår" },
              { x: 220, tilstand: "neste" }, { x: 280, tilstand: "neste" }];
const FARGE = { ferdig: "#6d6a67", "pågår": "#f0c040", neste: "#2a2928" };
const agent = { x: 40, mal: 160 };
const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
let sist = 0, rute = 0;

function flis(x, y, farge) {            // flat topp og mørkere forkant
  ctx.fillStyle = farge;     ctx.fillRect(x - 12, y, 24, 8);
  ctx.fillStyle = "#1a1918"; ctx.fillRect(x - 12, y + 8, 24, 4);
}
function figur(x, y, blunk) {           // kantete kropp, to øyne
  ctx.fillStyle = "#3ee0b5"; ctx.fillRect(x - 6, y - 14, 12, 12);
  ctx.fillStyle = "#28a888"; ctx.fillRect(x - 6, y - 4, 12, 2);
  ctx.fillStyle = "#0f0e0d";
  if (!blunk) { ctx.fillRect(x - 4, y - 11, 2, 3); ctx.fillRect(x + 2, y - 11, 2, 3); }
  else        { ctx.fillRect(x - 4, y - 9, 2, 1);  ctx.fillRect(x + 2, y - 9, 2, 1); }
}
function bilde(na) {
  requestAnimationFrame(bilde);
  if (na - sist < 1000 / 12) return;     // 12 bilder i sekundet
  sist = na; rute++;
  ctx.fillStyle = "#0f0e0d"; ctx.fillRect(0, 0, 320, 180);
  ctx.fillStyle = "#2a2928"; ctx.fillRect(40, 123, 240, 2);          // stien
  for (const s of steg) flis(s.x, 120, FARGE[s.tilstand]);
  ctx.strokeStyle = "#f0c040"; ctx.setLineDash([2, 2]); ctx.strokeRect(289.5, 59.5, 20, 20); ctx.setLineDash([]);  // DU
  agent.x += Math.sign(agent.mal - agent.x) * Math.min(4, Math.abs(agent.mal - agent.x));
  const dupp = rolig ? 0 : rute % 4 < 2 ? 0 : 1;
  figur(Math.round(agent.x), 118 - dupp, !rolig && rute % 40 === 0);
}
requestAnimationFrame(bilde);
```

Alle koordinater er hele tall. Halve piksler gir uskarpe kanter, bortsett fra 1 px-streker som skal ligge på `.5`.

### 5. Three.js i lav oppløsning
Brukes når verden skal være ekte 3D. Samme lerret og skalering som i eksempel 1.
```html
<script type="importmap">
  { "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js" } }
</script>
<script type="module">
  import * as THREE from "three";
  const B = 320, H = 180;
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("verden"), antialias: false });
  renderer.setPixelRatio(1);
  renderer.setSize(B, H, false);         // false: CSS styrer visningsstørrelsen
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f0e0d);
  scene.fog = new THREE.Fog(0x0f0e0d, 6, 22);
  const camera = new THREE.PerspectiveCamera(50, B / H, 0.1, 40);
  camera.position.set(0, 4, 9);
  camera.lookAt(0, 0.5, 0);
  // eksempel 6–9 limes inn her
</script>
```

### 6. Flat skyggelegging på kantete former
Brukes for bakke, bygninger og figurer. Ett retningslys og litt grunnlys er nok.
```js
scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const sol = new THREE.DirectionalLight(0xffffff, 1.6);
sol.position.set(3, 6, 2);
scene.add(sol);

const flat = (farge) => new THREE.MeshLambertMaterial({ color: farge, flatShading: true });
const bakke = new THREE.Mesh(new THREE.PlaneGeometry(40, 40, 8, 8), flat(0x2a2928));
bakke.rotation.x = -Math.PI / 2;
scene.add(bakke);

const agent = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), flat(0x3ee0b5));   // 20 trekanter
agent.position.y = 0.9;
scene.add(agent);

const stegfliser = [-4, -2, 0, 2, 4].map((x, i) => {
  const flis = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 1.2), flat(i < 2 ? 0x6d6a67 : i === 2 ? 0xf0c040 : 0x3a3938));
  flis.position.set(x, 0.125, 0);
  scene.add(flis);
  return flis;
});
```

### 7. Hjørner som hopper til pikselrutenettet
Brukes for å få den dirrende PS1-følelsen. Legges på materialene fra eksempel 6.
```js
function medHopp(materiale, bredde = 320, hoyde = 180) {
  materiale.onBeforeCompile = (shader) => {
    shader.uniforms.uRuter = { value: new THREE.Vector2(bredde / 2, hoyde / 2) };
    shader.vertexShader = "uniform vec2 uRuter;\n" + shader.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
       vec4 hopp = gl_Position;
       hopp.xyz /= hopp.w;
       hopp.xy = floor(hopp.xy * uRuter) / uRuter;
       hopp.xyz *= hopp.w;
       gl_Position = hopp;`
    );
  };
  return materiale;
}
agent.material = medHopp(flat(0x3ee0b5));
```

### 8. Liten tekstur med nærmeste-nabo-filter
Brukes når en flate trenger mønster. Teksturen tegnes i kode, så ingen bildefil lastes.
```js
function rutetekstur(a = "#2a2928", b = "#211f1e", ruter = 8, piksler = 32) {
  const c = document.createElement("canvas");
  c.width = c.height = piksler;
  const g = c.getContext("2d"), s = piksler / ruter;
  for (let y = 0; y < ruter; y++) for (let x = 0; x < ruter; x++) {
    g.fillStyle = (x + y) % 2 ? a : b;
    g.fillRect(x * s, y * s, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 10);
  return t;
}
bakke.material = new THREE.MeshLambertMaterial({ map: rutetekstur(), flatShading: true });
```

### 9. Tegneløkke: figurer i 12 bilder per sekund, kamera i 60
Brukes for å få hakkete figurer uten at kameraet rykker.
```js
const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
let malX = 0, forrigeTikk = 0, tikk = 0;
function settSteg(nummer) { malX = stegfliser[nummer].position.x; }
settSteg(2);

function bilde(na) {
  requestAnimationFrame(bilde);
  if (document.hidden) return;
  if (na - forrigeTikk > 1000 / 12) {                 // figurene flytter seg i trinn
    forrigeTikk = na; tikk++;
    agent.position.x += Math.sign(malX - agent.position.x) * Math.min(0.25, Math.abs(malX - agent.position.x));
    if (!rolig) {
      agent.rotation.y = tikk * 0.26;
      agent.position.y = 0.9 + (tikk % 4 < 2 ? 0 : 0.08);
    }
  }
  if (!rolig) camera.position.x = Math.sin(na / 4000) * 1.5;   // kameraet glir jevnt
  camera.lookAt(0, 0.5, 0);
  renderer.render(scene, camera);
}
requestAnimationFrame(bilde);
```

### 10. Etiketter og ramme utenfor lerretet
Brukes alltid. Tekst i 320 × 180 blir uleselig, så navn og status ligger som HTML over lerretet.
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Silkscreen&display=swap">
<style>
  .verden { position: relative; }
  .lapp { position: absolute; transform: translate(-50%, -100%); padding: 3px 8px; border-radius: 4px; white-space: nowrap;
          font: 8px/1.4 "Silkscreen", ui-monospace, monospace; letter-spacing: .04em; text-transform: uppercase;
          color: #f6f4f2; background: rgba(20,19,18,.92); border: 1px solid rgba(246,244,242,.14); }
  .lapp.venter { border-color: #f0c040; color: #f0c040; }
</style>
<script>
  function settLapp(tekst, xIntern, yIntern, venter = false) {
    const lerret = document.getElementById("verden"), ramme = lerret.parentElement;
    const lapp = ramme.querySelector(".lapp") || ramme.appendChild(document.createElement("div"));
    lapp.className = "lapp" + (venter ? " venter" : "");
    lapp.textContent = tekst;
    const skala = lerret.clientWidth / 320;
    lapp.style.left = lerret.offsetLeft + xIntern * skala + "px";
    lapp.style.top = lerret.offsetTop + yIntern * skala - 6 + "px";
  }
  // settLapp("Agenten · som bygger", 160, 100);
</script>
```

Silkscreen er tegnet for 8 px. Bruk 8, 16 eller 24 px, ikke størrelser imellom.

## Gjør / ikke gjør

- Gjør: hold stilen inne i lerretet. Rammen har fortsatt hårstrek-kant, radius 16 px og vanlig Geist rundt seg.
- Gjør: bruk Maideons signalfarger også her: grønn for agenten som jobber, gul for «venter på deg», rød for feil.
- Gjør: sett `renderer.setPixelRatio(1)`. Høy pikseltetthet opphever hele effekten.
- Gjør: test på en skjerm med 125 % og 150 % skalering. Heltallsskaleringen i eksempel 1 hindrer ujevne piksler.
- Ikke gjør: bland glød, uskarphet eller myke skygger inn i lerretet. `shadowBlur` og toninger hører til den gamle visningen.
- Ikke gjør: skriv tekst i lerretet.
- Ikke gjør: bruk retrostilen på knapper, kort og skjemaer. Resten av appen skal være rolig.
- Ikke gjør: øk oppløsningen for å få plass til mer. Vis heller mindre av verden om gangen.

## Se mer

- `public/app.html`, funksjonene `simFrame()`, `orb()` og `eyes()` — dagens Simulation-visning, som retrostilen skal erstatte.
- `data/design.json` — den korte beskrivelsen av stilen.
- https://developer.mozilla.org/en-US/docs/Web/CSS/image-rendering — `image-rendering: pixelated` og nettleserstøtte.
- https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled — skru av utjevning i 2D-lerret.
- https://threejs.org/docs/#api/en/renderers/WebGLRenderer — `antialias`, `setPixelRatio` og `setSize`.
- https://threejs.org/docs/#api/en/materials/MeshLambertMaterial — materialet som brukes med `flatShading`.
- https://threejs.org/docs/#api/en/textures/Texture — filtre, mipmaps og gjentakelse for teksturer.
- https://threejs.org/docs/#api/en/scenes/Fog — lineær tåke for kort sikt.
- https://fonts.google.com/specimen/Silkscreen — pikselskriften Maideon bruker i merket.

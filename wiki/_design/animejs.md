---
name: Anime.js
link: https://animejs.com
lisens: MIT (pakken `animejs` på npm)
hentet: 2026-12-11
---

# Anime.js

## Hva det er

Anime.js er en animasjonsmotor i ren JavaScript uten avhengigheter. Den animerer CSS-egenskaper, SVG, DOM-attributter og vanlige JavaScript-objekter, og har tidslinjer, scroll-styring, tekstsplitting og layout-overganger innebygd. Sjekket mot versjon 5.0.1, som bruker det modulbaserte API-et som kom i v4 (`import { animate } from 'animejs'`).

## Hva Maideon tok herfra

Fra `data/design.json`: en varm brunsvart base (#252423 og naboene) og fargetone-mekanismen `--hue` + `--c1..--c8`, slik at hvert prosjekt får sin egen farge uten if-setninger. Maideon tok fargesystemet på nettsiden, ikke biblioteket. Ingen av sidene i `public/` laster Anime.js.

- **Varm base:** `:root` i `public/app.html` og `public/landing.html`. Bakgrunnen er `#0f0e0d`/`#121110` med trinnene `#1a1918`, `#211f1e`, `#2a2928`, og teksten er varm hvit `#f6f4f2`. `#252423` brukes som tekstfarge i e-postene (`lib/mail.mjs`).
- **Farge per prosjekt:** kortene `.pbc` i `public/landing.html` leser én variabel, `--c`, og blander den inn i kant, glød og kicker med `color-mix`. Agentkulene i `public/app.html` gjør det samme (`.acard .ao`).
- **`--hue` og `--c1..--c8`:** står i design.json, men finnes ikke som variabler i CSS-en i dag. Oppskriften står i eksempel 12.
- **Observert på animejs.com:** hver farge har åtte trinn. Trinn 2–8 er grunnfargen blandet med bakgrunnen i 7, 35, 58, 75, 85, 92 og 97 %.

## Prinsipper

1. Tider er i millisekunder. Standard varighet er 1000 ms og standard kurve er `'out(2)'`. Sett alltid varighet selv i UI: 150–250 ms for hover, 400–700 ms for innganger.
2. Kurver skrives som tekst: `'outExpo'`, `'inOutCirc'`, `'outBack'`. Styrken settes i parentes, for eksempel `'out(3)'`. Standard styrke er 1,675.
3. Fjær lages med `spring({ bounce, duration })`. `bounce` er 0,5 som standard, og dokumentasjonen anbefaler −0,5 til 0,5. Fjæren bestemmer varigheten selv.
4. Forskyvning lages med `stagger(50)`–`stagger(120)` i ms. Rutenett forskyves fra midten med `{ grid: [kolonner, rader], from: 'center' }`.
5. Tidslinjer plasserer steg relativt: `'<'` er slutten på forrige steg, `'<<'` er starten på forrige, `'-=200'` gir 200 ms overlapp.
6. Scroll kobles på med `autoplay: onScroll(...)`. `sync: true` følger scrollen direkte, og et tall mellom 0 og 1 glatter ut (0,5 henter seg inn på omtrent ett sekund).
7. Standard terskler er `enter: 'end start'` og `leave: 'start end'`. Først står kanten på beholderen, så kanten på elementet.
8. Én farge per prosjekt: sett fargetonen ett sted, og la åtte trinn regnes ut med `color-mix`. Aldri en egen grå; mørke trinn er fargen blandet med bakgrunnen.
9. Rydd opp: samle animasjoner i `createScope()` og kall `revert()` når visningen forsvinner.
10. Ved `prefers-reduced-motion` settes varigheten til 0 gjennom `mediaQueries` i scopet.

## Eksempler

### 1. Installasjon og første inngang
Brukes når en side uten byggesteg skal ha en inngang på overskriften.
```html
<h1 class="tittel" style="opacity:0">Kontrollrommet</h1>
<script type="module">
  import { animate } from "https://cdn.jsdelivr.net/npm/animejs@5.0.1/+esm";
  animate(".tittel", { opacity: [0, 1], y: [14, 0], duration: 700, ease: "outExpo" });
</script>
```

Med byggesteg: `npm install animejs`, og så `import { animate } from 'animejs'`.

### 2. Liste og rutenett med forskyvning
Brukes når rader eller fliser kommer inn samtidig.
```js
import { animate, stagger } from 'animejs';

// Rader ovenfra og ned
animate('.rad', { opacity: [0, 1], y: [16, 0], duration: 450, ease: 'out(3)', delay: stagger(80) });

// Fliser i et 6 × 4-rutenett, fra midten og utover
animate('.flis', {
  scale: [0.6, 1], opacity: [0, 1], duration: 500, ease: 'outBack',
  delay: stagger(40, { grid: [6, 4], from: 'center' }),
});
```

### 3. Tidslinje for en dialog
Brukes når tre–fire ting skal skje i fast rekkefølge med litt overlapp.
```js
import { createTimeline, stagger } from 'animejs';

const apne = createTimeline({ defaults: { duration: 250, ease: 'out(3)' } })
  .add('.slor',   { opacity: [0, 1], duration: 180 })
  .add('.dialog', { opacity: [0, 1], scale: [0.96, 1] }, '-=100')
  .add('.dialog .rad', { opacity: [0, 1], y: [8, 0], delay: stagger(40) }, '<<+=120');
// apne.pause(), apne.play(), apne.reverse(), apne.seek(200)
```

### 4. Scroll som styrer fremdriften
Brukes når en animasjon skal følge scrollposisjonen, for eksempel en strek som tegnes eller en bakgrunn som dempes.
```js
import { animate, onScroll } from 'animejs';

animate('.bakgrunn', {
  opacity: [1, 0.25],
  ease: 'linear',
  autoplay: onScroll({ target: '.helt', enter: 'top top', leave: 'top bottom', sync: 0.5 }),
});
```

Her starter animasjonen når toppen av `.helt` treffer toppen av vinduet, og er ferdig når bunnen av `.helt` gjør det.

### 5. Vis når elementet kommer inn i bildet
Brukes når seksjoner skal tones inn første gang de vises.
```js
import { animate, onScroll, utils } from 'animejs';

utils.$('.seksjon').forEach((el) => {
  animate(el, {
    opacity: [0, 1], y: [22, 0], duration: 900, ease: 'outExpo',
    autoplay: onScroll({ target: el, enter: 'bottom top' }),
  });
});
```

### 6. Strek som tegner seg selv (SVG)
Brukes for koblinger i et kart, haker og ikoner som skal tegnes.
```html
<svg viewBox="0 0 200 60" width="200"><path class="strek" d="M5 50 C 60 5, 140 5, 195 50"
  fill="none" stroke="#f6f4f2" stroke-opacity=".4" stroke-width="1.5"/></svg>
<script type="module">
  import { animate, svg, stagger } from "https://cdn.jsdelivr.net/npm/animejs@5.0.1/+esm";
  animate(svg.createDrawable(".strek"), {
    draw: ["0 0", "0 1"], duration: 1600, ease: "inOutCubic", delay: stagger(120),
  });
</script>
```

### 7. Tall som teller
Brukes når et nøkkeltall skal telle opp.
```js
import { animate, utils } from 'animejs';

const el = document.querySelector('.antall');
const teller = { verdi: 0 };
animate(teller, {
  verdi: 1284, duration: 1200, ease: 'outExpo',
  modifier: utils.round(0),
  onUpdate: () => (el.textContent = teller.verdi.toLocaleString('nb-NO')),
});
```

### 8. Overskrift bokstav for bokstav
Brukes på én overskrift per side, aldri på brødtekst.
```js
import { animate, splitText, stagger } from 'animejs';

const { chars } = splitText('.helt h1', { chars: true });
animate(chars, {
  opacity: [0, 1], y: ['0.4em', 0], duration: 600, ease: 'outExpo', delay: stagger(22),
});
```

### 9. Hover og trykk med fjær
Brukes når en knapp skal føles fysisk.
```js
import { animate, spring } from 'animejs';

const knapp = document.querySelector('.knapp');
const fjaer = spring({ bounce: 0.35, duration: 350 });
knapp.addEventListener('pointerenter', () => animate(knapp, { y: -2, duration: 150, ease: 'out(3)' }));
knapp.addEventListener('pointerleave', () => animate(knapp, { y: 0, scale: 1, ease: fjaer }));
knapp.addEventListener('pointerdown',  () => animate(knapp, { scale: 0.97, duration: 100 }));
knapp.addEventListener('pointerup',    () => animate(knapp, { scale: 1, ease: fjaer }));
```

### 10. Bytte mellom rutenett og liste
Brukes når samme elementer skal flytte seg til en ny layout, for eksempel kort som blir til rader.
```js
import { createLayout } from 'animejs';

const rot = document.querySelector('.prosjekter');
const layout = createLayout(rot);
document.querySelector('.bytt').addEventListener('click', () => {
  layout.update(() => rot.classList.toggle('som-liste'), { duration: 500, ease: 'outExpo' });
});
```

CSS-en bestemmer de to tilstandene. `createLayout` måler før og etter og animerer forskjellen.

### 11. Scope: opprydding, skjermbredde og redusert bevegelse
Brukes i komponenter som monteres og fjernes, og alltid når bevegelsen er mer enn en toning.
```js
import { animate, createScope, stagger } from 'animejs';

const scope = createScope({
  root: document.querySelector('.panel'),
  mediaQueries: { smal: '(max-width: 640px)', rolig: '(prefers-reduced-motion: reduce)' },
}).add((self) => {
  const { smal, rolig } = self.matches;
  animate('.rad', {
    opacity: [0, 1], x: rolig ? 0 : [smal ? -8 : -14, 0],
    duration: rolig ? 0 : 450, delay: rolig ? 0 : stagger(60),
  });
});
// Når panelet fjernes: scope.revert();
```

I React: lag scopet i `useEffect`, lagre det i en `useRef`, og returner `() => scope.current.revert()`.

### 12. Det Maideon tok: én fargetone, åtte trinn
Brukes når hvert prosjekt, hver agent eller hver kategori skal ha sin egen farge. Ren CSS, uten bibliotek.
```html
<style>
  :root { --bg: #0f0e0d; --fg-1: #f6f4f2; }
  .prosjekt {
    --hue: 171;
    --c1: oklch(.84 .145 var(--hue));
    --c2: color-mix(in oklab, var(--bg)  7%, var(--c1));
    --c3: color-mix(in oklab, var(--bg) 35%, var(--c1));
    --c4: color-mix(in oklab, var(--bg) 58%, var(--c1));
    --c5: color-mix(in oklab, var(--bg) 75%, var(--c1));
    --c6: color-mix(in oklab, var(--bg) 85%, var(--c1));
    --c7: color-mix(in oklab, var(--bg) 92%, var(--c1));
    --c8: color-mix(in oklab, var(--bg) 97%, var(--c1));
    background: var(--c8); border: 1px solid var(--c6); border-radius: 16px; padding: 22px; color: var(--fg-1);
  }
  .prosjekt:hover { border-color: var(--c4); }
  .prosjekt .kicker { color: var(--c1); font: 500 10px "Geist Mono", monospace; text-transform: uppercase; letter-spacing: .16em; }
  .prosjekt .prikk  { width: 7px; height: 7px; border-radius: 50%; background: var(--c1); box-shadow: 0 0 10px var(--c3); }
</style>
<article class="prosjekt" style="--hue:300"><div class="kicker">Buzzed</div><i class="prikk"></i></article>
<article class="prosjekt" style="--hue:85"><div class="kicker">Knitting by Siri</div><i class="prikk"></i></article>
```

Fargen settes med `style="--hue:…"` fra dataene. Ingen klasser per prosjekt og ingen if-setninger.

## Gjør / ikke gjør

- Gjør: importer bare det du bruker. Hver del har egen sti, for eksempel `animejs/timeline` og `animejs/text`.
- Gjør: bruk `waapi.animate()` (ca. 3 kB) når du bare trenger enkle overganger på HTML-elementer.
- Gjør: lås versjonen i CDN-lenken.
- Gjør: bruk `x`, `y`, `scale` og `rotate` i stedet for `left`, `top` og `width`.
- Ikke gjør: skriv v3-kode. `anime({ targets, easing: 'easeOutExpo' })` er borte. Nå heter det `animate(targets, { ease: 'outExpo' })`.
- Ikke gjør: bland sekunder og millisekunder. Motion bruker sekunder, Anime.js bruker millisekunder.
- Ikke gjør: la standardvarigheten på 1000 ms stå i UI. Den er for treg for alt annet enn store innganger.
- Ikke gjør: splitt lange tekster i bokstaver. Hold deg til én overskrift.

## Se mer

- https://animejs.com/documentation/getting-started — installasjon, moduler og bruk med React.
- https://animejs.com/documentation/animation — `animate()`, verdityper, keyframes, avspilling og tilbakekall.
- https://animejs.com/documentation/timeline — tidslinjer, etiketter og tidsposisjoner.
- https://animejs.com/documentation/utilities/stagger — forskyvning i tid, verdi og rutenett.
- https://animejs.com/documentation/events/onscroll — scroll-observatøren, terskler og synkmoduser.
- https://animejs.com/documentation/easings — innebygde kurver, kubisk bezier, trinn og fjær.
- https://animejs.com/documentation/svg — tegning av streker, morfing og bevegelse langs en bane.
- https://animejs.com/documentation/text — tekstsplitting i linjer, ord og bokstaver.
- https://animejs.com/documentation/layout — automatiske overganger mellom to layouter.
- https://animejs.com/documentation/scope — scope, mediespørringer og opprydding.

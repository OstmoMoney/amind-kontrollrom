---
name: Motion
link: https://motion.dev
lisens: MIT (pakken `motion` på npm, tidligere Framer Motion)
hentet: 2026-12-11
---

# Motion

## Hva det er

Motion er et animasjonsbibliotek for JavaScript, React og Vue. Det het Framer Motion før, og React-delen importeres nå fra `motion/react`. Det dekker enkle tweens, fjærer, bevegelser (hover, trykk), scroll-drevet animasjon og layout-overganger. Sjekket mot versjon 15.0.2.

## Hva Maideon tok herfra

Fra `data/design.json`: mono-kickers i uppercase, skravering for låst innhold og statuspiller med 10 % fargefyll. Maideon tok altså uttrykket på nettsiden, ikke biblioteket. Ingen av sidene i `public/` laster Motion.

- **Kicker:** `.kicker` i `public/app.html` og `public/landing.html`. Geist Mono 500, 10–11 px, uppercase, sperring `.16em`–`.18em`, farge `--fg-4`. Står over hver overskrift.
- **Statuspiller:** `.pill` i `public/app.html`. Mono 10 px, radius 20 px, kant 1 px. Varianter `on`, `warn`, `bad` setter tekstfarge og en kant med 45 % av fargen. Ro-laget lenger ned i samme fil gjør `.pill.on` nøytral.
- **Skravering:** står i design.json, men finnes ikke i CSS-en i dag. Oppskriften står i eksempel 12.
- **Bevegelsen:** Maideon lager sine innganger i ren CSS, med samme form som Motion bruker: kort varighet, ease-out, forskjøvet start. Se `.reveal`/`.in` og `.sr` i `public/landing.html`.

## Prinsipper

1. Standard varighet i `animate()` er 0,3 s, og 0,8 s når du gir flere keyframes. Tider er i sekunder, ikke millisekunder.
2. Flytt og skaler med fjær, ton med kurve. I React får `x`, `y` og `scale` fjær som standard, mens `opacity` og farger får varighet og kurve.
3. Styr fjærer med `bounce` og `duration` først. `bounce` er 0,25 som standard og går fra −1 til 1. Setter du `stiffness`, `damping` eller `mass`, overstyrer de `bounce` og `duration`.
4. Innganger: 14–22 px opp, alfa 0 → 1, 0,3–0,7 s, ease-out. Maideon bruker `cubic-bezier(.2,.7,.2,1)`, som i Motion skrives `[0.2, 0.7, 0.2, 1]`.
5. Forskyv lister med 0,05–0,11 s per rad. Maideon bruker 110 ms per rad og 120 ms før første.
6. Hover skal svare på 0,12–0,2 s. Trykk skalerer til 0,96–0,98, aldri under 0,95.
7. Scroll-drevet animasjon skal være lineær (`ease: "linear"`), ellers føles den seig. Glatt heller ut med en fjær etterpå.
8. Animer bare `transform`, `opacity` og `filter`. Layout-endringer tar du med `layout`, som regner om til transform.
9. Ut-animasjoner er kortere enn inn-animasjoner: omtrent to tredeler av tiden.
10. Respekter `prefers-reduced-motion`: behold toningen, fjern forflytningen.

## Eksempler

### 1. Installasjon og første inngang (ren JavaScript)
Brukes når en side uten byggesteg skal ha en inngang på overskriften.
```html
<h1 class="tittel" style="opacity:0">Kontrollrommet</h1>
<script type="module">
  import { animate } from "https://cdn.jsdelivr.net/npm/motion@15.0.2/+esm";
  animate(".tittel", { opacity: [0, 1], y: [14, 0] },
    { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] });
</script>
```

Med byggesteg: `npm install motion`, og så `import { animate } from "motion"`.

### 2. Liste med forskyvning
Brukes når flere rader kommer inn samtidig, for eksempel stegene i en playbook.
```js
import { animate, stagger } from "motion";

animate(".rad", { opacity: [0, 1], y: [16, 0] }, {
  duration: 0.45,
  ease: "easeOut",
  delay: stagger(0.11, { startDelay: 0.12 }),
});
```

### 3. Hover og trykk uten React
Brukes når kort og knapper skal svare på pekeren, og falsk hover på berøringsskjerm skal filtreres bort.
```js
import { animate, hover, press } from "motion";

hover(".kort", (el) => {
  animate(el, { y: -3 }, { duration: 0.15 });
  return () => animate(el, { y: 0 }, { duration: 0.2 });
});

press(".knapp", (el) => {
  animate(el, { scale: 0.97 }, { duration: 0.1 });
  return () => animate(el, { scale: 1 }, { type: "spring", bounce: 0.3, duration: 0.35 });
});
```

### 4. Vis når elementet kommer inn i bildet
Brukes når seksjoner lenger ned på siden skal tones inn første gang de vises.
```js
import { animate, inView } from "motion";

inView(".seksjon", (el) => {
  animate(el, { opacity: [0, 1], y: [22, 0], filter: ["blur(6px)", "blur(0px)"] },
    { duration: 0.9, ease: [0.2, 0.7, 0.2, 1] });
}, { amount: 0.25 });
```

Returnerer du en funksjon fra tilbakekallet, kjører den når elementet forlater bildet.

### 5. Scroll-drevet fremdrift og parallakse
Brukes når noe skal følge scrollposisjonen, for eksempel en lesefremdrift eller en bakgrunn som dempes.
```js
import { animate, scroll } from "motion";

// Fremdriftslinje øverst på siden
scroll(animate(".fremdrift", { scaleX: [0, 1] }, { ease: "linear" }));

// Bakgrunnen dempes mens helten forlater bildet
scroll(animate(".bakgrunn", { opacity: [1, 0.25] }, { ease: "linear" }), {
  target: document.querySelector(".helt"),
  offset: ["start start", "end start"],
});
```

Sett `transform-origin: left` på `.fremdrift`.

### 6. Tall som teller
Brukes når et nøkkeltall skal telle opp i stedet for å hoppe.
```js
import { animate } from "motion";

const el = document.querySelector(".antall");
animate(0, 1284, {
  duration: 1.2,
  ease: "circOut",
  onUpdate: (v) => (el.textContent = Math.round(v).toLocaleString("nb-NO")),
});
```

Sett `font-variant-numeric: tabular-nums` på elementet, så bredden står stille.

### 7. Sekvens på én tidslinje
Brukes når tre–fire ting skal skje i fast rekkefølge, for eksempel åpning av en dialog.
```js
import { animate } from "motion";

const spilling = animate([
  [".slør",   { opacity: [0, 1] },                    { duration: 0.18 }],
  [".dialog", { opacity: [0, 1], scale: [0.96, 1] },  { duration: 0.25, at: 0.05 }],
  [".dialog .rad", { opacity: [0, 1], y: [8, 0] },    { duration: 0.2, at: 0.2 }],
]);
// spilling.pause(), spilling.play(), spilling.speed = 2, await spilling
```

### 8. React: inngang, hover og trykk på én komponent
Brukes for knapper og kort i en React-app.
```jsx
import { motion } from "motion/react";

export function Hovedknapp({ children, ...rest }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
```

### 9. React: liste der foreldren styrer forskyvningen
Brukes når rekkefølgen skal styres ett sted i stedet for med en forsinkelse per rad.
```jsx
import { motion, stagger } from "motion/react";

const liste = {
  skjult: {},
  synlig: { transition: { delayChildren: stagger(0.08) } },
};
const rad = {
  skjult: { opacity: 0, y: 12 },
  synlig: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export function Stegliste({ steg }) {
  return (
    <motion.ul variants={liste} initial="skjult" animate="synlig">
      {steg.map((s) => (
        <motion.li key={s.id} variants={rad}>{s.tittel}</motion.li>
      ))}
    </motion.ul>
  );
}
```

### 10. React: inn og ut, og naboer som flytter seg
Brukes når rader legges til og fjernes, og resten av lista skal gli på plass.
```jsx
import { AnimatePresence, motion } from "motion/react";

export function Varsler({ varsler, fjern }) {
  return (
    <ul>
      <AnimatePresence mode="popLayout" initial={false}>
        {varsler.map((v) => (
          <motion.li
            key={v.id}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
            transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
            onClick={() => fjern(v.id)}
          >
            {v.tekst}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
```

Hver rad må ha en stabil `key`. Indeksen i lista holder ikke.

### 11. React: markør som glir mellom faner
Brukes når en understrek eller bakgrunn skal flytte seg fra valgt fane til neste.
```jsx
import { motion } from "motion/react";

export function Faner({ faner, valgt, velg }) {
  return (
    <nav style={{ display: "flex", gap: 4 }}>
      {faner.map((f) => (
        <button key={f} onClick={() => velg(f)} style={{ position: "relative", padding: "8px 12px" }}>
          {f}
          {f === valgt && (
            <motion.span
              layoutId="fanemarkor"
              style={{ position: "absolute", inset: 0, borderRadius: 8, background: "rgba(246,244,242,.07)" }}
              transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
            />
          )}
        </button>
      ))}
    </nav>
  );
}
```

Sett `borderRadius` i `style`, så retter Motion opp forvrengningen mens elementet skaleres.

### 12. Det Maideon tok: kicker, statuspille og skravering
Brukes når et Maideon-prosjekt skal ha samme merkelapper som kontrollrommet. Ren CSS, uten bibliotek.
```html
<style>
  .kicker { font: 500 10px "Geist Mono", ui-monospace, monospace; text-transform: uppercase;
            letter-spacing: .16em; color: #93908d; }
  .pille  { --f: oklch(.84 .145 171);
            font: 500 10px "Geist Mono", ui-monospace, monospace; text-transform: uppercase;
            letter-spacing: .06em; padding: 3px 9px; border-radius: 20px; color: var(--f);
            background: color-mix(in oklch, var(--f) 10%, transparent);
            border: 1px solid color-mix(in oklch, var(--f) 45%, transparent); }
  .pille.venter { --f: oklch(.84 .15 85); }
  .pille.feil   { --f: oklch(.68 .2 25); }
  .last  { position: relative; border: 1px dashed rgba(246,244,242,.14); border-radius: 12px;
           background: repeating-linear-gradient(135deg,
             rgba(246,244,242,.06) 0 1px, transparent 1px 8px); color: #93908d; }
</style>
<div class="kicker">Aktivt prosjekt</div>
<span class="pille">live</span> <span class="pille venter">pågår</span> <span class="pille feil">blokkert</span>
<div class="last" style="padding:24px">Låst til steg 4 er ferdig</div>
```

## Gjør / ikke gjør

- Gjør: bruk `motion/mini` (ca. 3 kB) når du bare trenger `animate()` på HTML-stiler. Full `animate()` er ca. 22 kB.
- Gjør: lås versjonen i CDN-lenken. `@latest` kan endre oppførsel uten varsel.
- Gjør: sett `initial={false}` på `AnimatePresence` når innholdet finnes ved første visning.
- Gjør: endre layout med `style` eller `className`, og la `layout` animere forskjellen.
- Ikke gjør: importer fra `framer-motion` i ny kode. Riktig sti er `motion/react`.
- Ikke gjør: animer `width`, `height`, `top` eller `left` direkte.
- Ikke gjør: bruk `layout` på elementer med `display: inline` eller på SVG. Det virker ikke.
- Ikke gjør: la mer enn ett element per skjerm sprette. Resten skal bare tone.

## Se mer

- https://motion.dev/docs/quick-start — installasjon, CDN-lenker og første animasjon.
- https://motion.dev/docs/animate — alle valg for `animate()`: varighet, fjær, sekvenser og kontroller.
- https://motion.dev/docs/scroll — scroll-drevet animasjon og `offset`-syntaksen.
- https://motion.dev/docs/inview — utløs noe når et element kommer inn i bildet.
- https://motion.dev/docs/hover og https://motion.dev/docs/press — bevegelser uten React.
- https://motion.dev/docs/stagger — forskyvning med `startDelay`, `from` og `ease`.
- https://motion.dev/docs/react-animation — `motion`-komponenten, varianter og orkestrering.
- https://motion.dev/docs/react-layout-animations — `layout`, `layoutId` og fallgruvene.
- https://motion.dev/docs/react-animate-presence — ut-animasjoner og de tre modusene.
- https://motion.dev/docs/react-scroll-animations — `whileInView`, `useScroll`, `useTransform` og `useSpring`.

---
name: Skecher UI
link: https://skecher-ui.com
lisens: Ingen lisensfil i repoet (github.com/CoDesign-Spa27/skecher-ui). README sier «open source», men uten lisens gjelder vanlig opphavsrett. Ikke kopier komponentkode derfra. Teksten og kodeeksemplene her er Maideons egne
hentet: 2026-12-18
---

# Skecher UI

## Hva det er

Skecher UI er en liten samling på 35 React-komponenter med mye bevegelse, bygd for shadcn-CLI-en med Tailwind og Motion. Kjennetegnet er «gooey»-effekten, der former smelter sammen som dråper, og formendringer der en knapp vokser til en meny. Resten er fjærstyrte kontroller (dock, glidebryter, faner) og teksteffekter. Prosjektet er lite (62 stjerner i desember 2026) og har én hovedutvikler.

## Hva Maideon tar herfra

Bare teknikkene, skrevet på nytt: smeltefilteret, formendring med delt layout, og fjærtallene for kontroller som dras. Komponentene installeres ikke i Maideon-prosjekter før repoet har fått en lisens.

## Prinsipper

1. **Smelting er uskarphet pluss hard terskel.** Et SVG-filter gjør formene uskarpe (5–6 px), og en fargematrise skrur alfakontrasten opp (faktor 20–24, forskyvning −10 til −16). Der to former overlapper, flyter kantene sammen.
2. **Filteret ligger på beholderen, innholdet utenfor.** Tekst og ikoner blir grøtete av filteret. De ligger i et eget lag oppå.
3. **Sammen går sakte, fra hverandre går fort.** Sammensmelting bruker fjær (stivhet 440–560, demping 42–48) med 80–130 ms forsinkelse. Deling bruker 100–160 ms med en brå kurve.
4. **Dra følger hånden, slipp setter seg.** Under dra: stiv fjær (stivhet 400, demping 44, masse 0,4). Etter slipp: mykere (stivhet 200, demping 26, masse 0,5).
5. **Formendring er én flate som endrer størrelse.** Knappen og menyen er samme element med delt layout-ID. Varighet 0,3 s, sprett 0.
6. **Trykk er 3 % mindre.** `scale(.97)` over 160 ms med kurven `cubic-bezier(.23,1,.32,1)`.
7. **Tekst som bytter bruker 220 ms** og svak sprett (0,12). Strømmende tekst toner inn hvert ord over 250 ms.
8. **Redusert bevegelse betyr varighet 0,** ikke «litt mindre». Filteret kan stå, animasjonen fjernes.
9. **Bevegelse er svar, ikke pynt.** Den brukes for tilbakemelding, tilstand og orientering. Ingen løkker som går av seg selv ved siden av innhold som skal leses.

## Eksempler

Eksempel 1–2 er ren HTML/CSS. Eksempel 3–6 forutsetter React og pakken `motion`.

### 1. Smeltefilteret
Brukes én gang per side. Alle beholdere som skal smelte peker på samme filter.

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="smelt">
    <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="uskarp" />
    <feColorMatrix in="uskarp" mode="matrix"
      values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -12" />
  </filter>
</svg>
```

### 2. To dråper som smelter sammen (ren CSS)
Brukes for å forstå effekten. Formene må ha heldekkende farge. Gjennomsiktighet ødelegger terskelen.

```html
<style>
  .kar { position: relative; width: 220px; height: 64px; filter: url(#smelt); }
  .draape { position: absolute; top: 8px; width: 48px; height: 48px; border-radius: 50%;
            background: #f6f4f2; transition: translate 400ms cubic-bezier(.23,1,.32,1); }
  .draape.a { left: 40px; } .draape.b { left: 132px; }
  .kar:hover .a { translate: 30px 0; } .kar:hover .b { translate: -30px 0; }
  @media (prefers-reduced-motion: reduce) { .draape { transition-duration: 1ms; } }
</style>
<div class="kar"><span class="draape a"></span><span class="draape b"></span></div>
```

### 3. Verktøylinje der valgt knapp smelter ut
Brukes for 3–5 handlinger. Bakgrunnslaget har filteret, ikonlaget ligger oppå uten.

```tsx
import { motion } from "motion/react";
import { useState } from "react";

const valg = ["Skriv", "Tegn", "Del"];

export function Verktoylinje() {
  const [aktiv, setAktiv] = useState(0);
  return (
    <div style={{ position: "relative", width: 240, height: 48 }}>
      <div style={{ position: "absolute", inset: 0, filter: "url(#smelt)" }} aria-hidden="true">
        <div style={{ position: "absolute", inset: "8px 0", borderRadius: 16, background: "#2a2826" }} />
        <motion.div
          animate={{ x: aktiv * 80 + 8 }}
          transition={{ type: "spring", stiffness: 300, damping: 34, mass: 0.8 }}
          style={{ position: "absolute", top: 0, width: 64, height: 48, borderRadius: 24, background: "#2a2826" }}
        />
      </div>
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(3, 80px)", height: 48 }}>
        {valg.map((navn, i) => (
          <button key={navn} onClick={() => setAktiv(i)} aria-pressed={i === aktiv}
            style={{ border: 0, background: "none", color: "#f6f4f2", font: "500 14px/1 system-ui" }}>
            {navn}
          </button>
        ))}
      </div>
    </div>
  );
}
```

### 4. Knapp som vokser til meny
Brukes når en handling har 2–5 undervalg. Samme `layoutId` gjør at flaten endrer form i stedet for å bytte.

```tsx
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const form = { type: "spring", duration: 0.3, bounce: 0 } as const;

export function FormMeny() {
  const [apen, setApen] = useState(false);
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {apen ? (
        <motion.div key="meny" layoutId="flate" transition={form}
          style={{ width: 200, padding: 8, borderRadius: 16, background: "#1a1918", border: "1px solid #33302e" }}>
          {["Del lenke", "Eksporter", "Arkiver"].map((t) => (
            <button key={t} onClick={() => setApen(false)}
              style={{ display: "block", width: "100%", padding: 10, border: 0, background: "none", color: "#f6f4f2", textAlign: "left" }}>
              {t}
            </button>
          ))}
        </motion.div>
      ) : (
        <motion.button key="knapp" layoutId="flate" transition={form} onClick={() => setApen(true)}
          style={{ height: 40, padding: "0 16px", borderRadius: 20, background: "#1a1918", border: "1px solid #33302e", color: "#f6f4f2" }}>
          Mer
        </motion.button>
      )}
    </AnimatePresence>
  );
}
```

### 5. Faneindikator med fjær
Brukes for 2–5 faner. Indikatoren er ett element som flytter seg, ikke ett per fane.

```tsx
import { motion } from "motion/react";
import { useState } from "react";

export function Faner({ navn }: { navn: string[] }) {
  const [valgt, setValgt] = useState(navn[0]);
  return (
    <div role="tablist" style={{ display: "flex", gap: 4 }}>
      {navn.map((n) => (
        <button key={n} role="tab" aria-selected={n === valgt} onClick={() => setValgt(n)}
          style={{ position: "relative", padding: "8px 14px", border: 0, background: "none", color: "#f6f4f2" }}>
          {n === valgt && (
            <motion.span layoutId="fane-flate"
              transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }}
              style={{ position: "absolute", inset: 0, borderRadius: 10, background: "rgb(246 244 242 / .1)" }} />
          )}
          <span style={{ position: "relative" }}>{n}</span>
        </button>
      ))}
    </div>
  );
}
```

### 6. Glidebryter med to fjærer
Brukes for verdier som dras. Stiv fjær mens fingeren er nede, myk når den slipper.

```tsx
import { motion, useMotionValue, useSpring } from "motion/react";
import { useState } from "react";

export function Glider({ bredde = 240 }: { bredde?: number }) {
  const [drar, setDrar] = useState(false);
  const x = useMotionValue(0);
  const myk = useSpring(x, drar
    ? { stiffness: 400, damping: 44, mass: 0.4 }
    : { stiffness: 200, damping: 26, mass: 0.5 });
  return (
    <div style={{ position: "relative", width: bredde, height: 28 }}
      onPointerDown={(e) => { setDrar(true); e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerUp={() => setDrar(false)}
      onPointerMove={(e) => {
        if (!drar) return;
        const kant = e.currentTarget.getBoundingClientRect();
        x.set(Math.max(0, Math.min(bredde - 28, e.clientX - kant.left - 14)));
      }}>
      <div style={{ position: "absolute", inset: "12px 0", borderRadius: 2, background: "rgb(246 244 242 / .18)" }} />
      <motion.div style={{ x: myk, width: 28, height: 28, borderRadius: 14, background: "#f6f4f2" }} />
    </div>
  );
}
```

Eksempelet viser bare fjærene. En ekte glidebryter trenger `role="slider"`, piltaster og `aria-valuenow`.

## Gjør / ikke gjør

- **Gjør:** bruk smelting på ett sted per skjerm, for eksempel én verktøylinje eller ett filter.
- **Gjør:** hold tekst og ikoner utenfor laget med filteret.
- **Gjør:** bruk heldekkende farger i former som skal smelte.
- **Gjør:** sett varighet til 0 ved redusert bevegelse.
- **Ikke gjør:** legg smeltefilter på store flater eller lister. Filteret tegnes på nytt for hvert bilde og blir tungt.
- **Ikke gjør:** bruk smelting sammen med partikkelfelt eller glasseffekt på samme skjerm.
- **Ikke gjør:** installer komponentene med `shadcn add CoDesign-Spa27/skecher-ui/...` i et kundeprosjekt før repoet har en lisens.

## Se mer

- https://skecher-ui.com: forhåndsvisning av alle komponentene.
- https://github.com/CoDesign-Spa27/skecher-ui: kildekoden. Sjekk om det har kommet en `LICENSE`-fil.
- [arc-ui.md](arc-ui.md): rolig bevegelse med åpen lisens, hvis prosjektet trenger ferdige komponenter.
- [motion.md](motion.md): Maideons generelle regler for overganger.

---
name: Arc (uiarc.dev)
link: https://uiarc.dev
lisens: MIT for den åpne delen (121 komponenter og 22 blokker i github.com/kuratlielia/uiarc). Arc Pro er betalt og ligger ikke i repoet. Teksten og kodeeksemplene her er Maideons egne
hentet: 2026-12-18
---

# Arc

## Hva det er

Arc er et React-bibliotek med rolig bevegelse bygd inn i hver komponent. Komponentene er vanlig kildekode du eier: CSS-moduler som leser et lite sett CSS-variabler, og Motion for animasjon. Tailwind trengs ikke. Alt installeres med shadcn-CLI-en fra navnerommet `@uiarc`, og biblioteket har egen MCP-server og `llms.txt` for agenter.

## Hva Maideon tar herfra

- **Bevegelsestabellen:** fem varigheter, fire kurver og fjærer uten sprett. Den passer som standard når et prosjekt ikke har egne tall.
- **Semantiske variabler i tre lag:** flate, tekst og kant har tre trinn hver. Komponenter leser aldri en rå farge.
- **Én aksent styrt med et attributt** (`data-accent`), og mørk modus som egne verdier i stedet for invertering.
- **Fokusregelen:** ingen ring ved museklikk, tydelig omriss ved tastatur.

## Prinsipper

1. **Fem varigheter, ikke flere.** 120 ms (øyeblikkelig), 160 ms (rask), 180 ms (ut), 240 ms (standard) og 480 ms (overveid). Det meste i et grensesnitt er 160–240 ms.
2. **Inn er myk, ut er brå.** Inn: `cubic-bezier(.16,1,.3,1)`. Ut: `cubic-bezier(.7,0,.84,0)`. Elementer som flytter seg mens de er synlige bruker `cubic-bezier(.65,0,.35,1)`.
3. **Fjærer spretter ikke.** Trykk, brytere og små indikatorer: synlig varighet 0,26 s og sprett 0. Paneler og høydeendringer: 0,4 s og sprett 0. Formendringer: 0,42 s og sprett 0.
4. **Forskyvning har tak.** 16 ms per tegn, 40 ms per ord, 80 ms per linje, 35 ms per listeelement. Summen holdes under ca. 0,4 s.
5. **Uskarphet er liten og kort.** 2, 4 eller 8 px, bare i overganger mellom tekst eller innhold.
6. **Runde former i tre trinn.** Kontroller 18 px, paneler 26 px, store flater 34 px, pille 9999 px.
7. **Kontrollhøyder 36 / 44 / 50 px.** Mellomstørrelsen treffer 44 px, som er minste trygge treffflate.
8. **Skygge i tre nivåer, alle svake.** Hvilende 3,5 % svart, løftet 6,5 %, flytende 10,5 % i lys modus. I mørk modus er de sterkere (18–34 %), fordi flatene ligger nær hverandre i lyshet.
9. **Mørk modus er stilt for seg.** Bakgrunn 19 % lyshet, flate 21,5 %, løftet flate 24 %, dempet flate 26 %. Hvert lag er 2–2,5 prosentpoeng lysere enn det under.
10. **Status har alltid tekst.** Farge alene bærer aldri betydning.

## Eksempler

Eksempel 1–5 er ren HTML/CSS og kjører overalt. Eksempel 6–8 forutsetter React og pakken `motion`.

### 1. Oppsett
Brukes én gang. Registrer navnerommet i `components.json`, og hent så variablene og komponentene.

```bash
# i components.json: "registries": { "@uiarc": "https://uiarc.dev/r/{name}.json" }
npx shadcn@latest add @uiarc/arc-foundation     # variablene (foundation.css)
npx shadcn@latest add @uiarc/button @uiarc/dialog
claude mcp add --transport http arc https://uiarc.dev/api/mcp   # valgfritt: søk og dokumentasjon for agenten
```

Filene havner i `components/arc/`. Importer `foundation.css` én gang i rota av appen.

### 2. Variabler i tre lag
Brukes som grunnmur i et prosjekt uten Arc. Bytt verdiene til prosjektets farger og behold navnene.

```css
:root {
  --bakgrunn: oklch(100% 0 0);
  --flate: oklch(100% 0 0);      --flate-dempet: oklch(97.8% 0 0);
  --tekst: oklch(15% 0 0);       --tekst-2: oklch(46% 0 0);   --tekst-3: oklch(59% 0 0);
  --kant: oklch(93.5% 0 0);      --kant-svak: oklch(96.5% 0 0); --kant-sterk: oklch(82% 0 0);
  --aksent: oklch(33% 0 0);      --aksent-svak: oklch(33% 0 0 / .1);
  --r-kontroll: 18px; --r-panel: 26px; --r-flate: 34px;
  --h-sm: 36px; --h-md: 44px; --h-lg: 50px;
}
:root[data-theme="dark"] {
  --bakgrunn: oklch(19% 0 0);
  --flate: oklch(21.5% 0 0);     --flate-dempet: oklch(26% 0 0);
  --tekst: oklch(96% 0 0);       --tekst-2: oklch(77% 0 0);   --tekst-3: oklch(64% 0 0);
  --kant: oklch(29% 0 0);        --kant-svak: oklch(25% 0 0); --kant-sterk: oklch(40% 0 0);
  --aksent: oklch(80% 0 0);      --aksent-svak: oklch(80% 0 0 / .13);
}
```

### 3. Aksent med ett attributt
Brukes når brukeren skal kunne velge farge, eller når samme mal brukes av flere merker.

```html
<style>
  :root[data-accent="fiolett"] { --aksent: #7747ff; --aksent-svak: rgb(119 71 255 / .13); }
  :root[data-accent="gronn"]   { --aksent: #0db879; --aksent-svak: rgb(13 184 121 / .13); }
  .merke { padding: 4px 12px; border-radius: 9999px; font: 500 13px/1.4 system-ui;
           color: var(--aksent); background: var(--aksent-svak); }
</style>
<html data-accent="fiolett">
  <span class="merke">Valgt</span>
</html>
```

### 4. Bevegelsesvariabler i CSS
Brukes for alle CSS-overganger. Én varighet og én kurve per overgang, aldri `all`.

```css
:root {
  --t-straks: 120ms; --t-rask: 160ms; --t-standard: 240ms; --t-overveid: 480ms;
  --kurve-inn: cubic-bezier(.16,1,.3,1);
  --kurve-ut: cubic-bezier(.7,0,.84,0);
  --kurve-flytt: cubic-bezier(.65,0,.35,1);
}
.panel { opacity: 0; translate: 0 8px;
         transition: opacity var(--t-standard) var(--kurve-inn), translate var(--t-standard) var(--kurve-inn); }
.panel[data-apen="true"] { opacity: 1; translate: 0 0; }
@media (prefers-reduced-motion: reduce) { .panel { transition-duration: 1ms; translate: 0 0; } }
```

### 5. Fokus bare for tastatur
Brukes globalt. Museklikk gir ingen ring, tastatur gir 2 px omriss med 2 px avstand.

```css
:focus:not(:focus-visible) { outline: none; }
:focus-visible {
  outline: 2px solid color-mix(in oklab, var(--aksent) 72%, transparent);
  outline-offset: 2px;
}
input:focus-visible, textarea:focus-visible { outline: none; border-color: var(--kant-sterk); }
```

### 6. Knapp med trykkfjær
Brukes for alle knapper. Skaleringen styres av Motion, fargen av CSS, så berøring også får svar.

```tsx
import { motion } from "motion/react";

const trykk = { type: "spring", visualDuration: 0.26, bounce: 0 } as const;

export function Knapp({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      transition={trykk}
      style={{
        height: 44, padding: "0 20px", borderRadius: 18, border: 0,
        background: "var(--aksent)", color: "var(--bakgrunn)", font: "500 15px/1 system-ui",
      }}
    >
      {children}
    </motion.button>
  );
}
```

### 7. Liste som kommer inn forskjøvet
Brukes når 3–10 elementer vises samtidig. 35 ms mellom hvert, og taket på 0,4 s gjør at lange lister ikke blir trege.

```tsx
import { motion, useReducedMotion } from "motion/react";

export function Liste({ rader }: { rader: string[] }) {
  const rolig = useReducedMotion();
  const steg = Math.min(0.035, 0.4 / Math.max(rader.length, 1));
  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {rader.map((tekst, i) => (
        <motion.li
          key={tekst}
          initial={rolig ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1], delay: i * steg }}
          style={{ padding: "12px 0", borderBottom: "1px solid var(--kant-svak)" }}
        >
          {tekst}
        </motion.li>
      ))}
    </ul>
  );
}
```

### 8. Panel som åpner seg uten sprett
Brukes for utvidbare kort og høydeendringer. Innholdet tones inn med 4 px uskarphet som forsvinner.

```tsx
import { AnimatePresence, motion } from "motion/react";

const rolig = { type: "spring", visualDuration: 0.4, bounce: 0 } as const;

export function Utvidbar({ apen, children }: { apen: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {apen && (
        <motion.div
          initial={{ height: 0, opacity: 0, filter: "blur(4px)" }}
          animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
          exit={{ height: 0, opacity: 0, transition: { duration: 0.18, ease: [0.7, 0, 0.84, 0] } }}
          transition={rolig}
          style={{ overflow: "hidden" }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

## Gjør / ikke gjør

- **Gjør:** hent varighet og kurve fra tabellen. Fem varigheter holder for et helt produkt.
- **Gjør:** bruk fjær med sprett 0 for alt brukeren tar på. Det kjennes raskt uten å dirre.
- **Gjør:** still mørk modus som egne verdier, med 2–2,5 prosentpoeng lyshet mellom lagene.
- **Gjør:** la komponenter lese variabler, og bytt aksent med `data-accent`.
- **Gjør:** gi hver animasjon en vei for `prefers-reduced-motion`.
- **Ikke gjør:** legg sprett på paneler, menyer og høydeendringer.
- **Ikke gjør:** la samlet forskyvning i en liste gå over 0,4 s.
- **Ikke gjør:** vis fokusring ved museklikk, eller fjern den for tastatur.
- **Ikke gjør:** bland Arcs runde former (18–34 px) med en kantet kilde som `coss-ui` i samme prosjekt.

## Se mer

- https://uiarc.dev/components: alle komponentene med forhåndsvisning.
- https://uiarc.dev/docs/installation: oppsett for Next.js og Vite.
- https://uiarc.dev/docs/theming: variablene og aksentene.
- https://uiarc.dev/docs/motion: fjærer, varigheter og redusert bevegelse.
- https://uiarc.dev/docs/ai: MCP-server og oppsett per agentverktøy.
- https://uiarc.dev/llms.txt: indeks for agenter.
- https://github.com/kuratlielia/uiarc: kildekoden (MIT).

---
name: Bklit UI
link: https://bklit.com
lisens: MIT for diagramkomponentene og registeret (Bklit Studio er proprietært)
hentet: 2026-12-11
---

# Bklit UI

## Hva det er

Bklit UI er i dag et åpent React-bibliotek for diagrammer og datavisualisering, bygget på d3, Motion og Tailwind CSS 4. Komponentene settes sammen av små deler (rot, serie, rutenett, akse, verktøytips) og installeres via shadcn-CLI-en med navnerommet `@bklit`. Nettstedet har også et galleri, ferdige blokker og Studio, en editor der du justerer et diagram og kopierer koden.

## Hva Maideon tok herfra

Fra `data/design.json`: «Kantlyset som følger markøren rundt kortet.»

Du finner det to steder i `public/landing.html`:
- Innloggingskortet (`.card::before`): en radial gradient på 240 × 240 px plassert i `--mx`/`--my`, med aksentfargen på 26 % og gjennomsiktig fra 60 %. Laget har `opacity: 0`, går til 0.9 ved hover over 0.4 s og bruker `mix-blend-mode: screen`.
- Funksjonskortene lenger ned: samme teknikk med 260 × 200 px og kortets egen farge (`--c`) på 22 %.

JavaScript-delen er én `pointermove`-lytter per kort som regner markørens posisjon om til prosent av kortets bredde og høyde.

Viktig: kantlyset er ikke en komponent du kan installere fra Bklit i dag. Dokumentasjonen dekker bare diagrammer. Effekten er Maideons egen kode, inspirert av uttrykket på nettstedet. Denne siden dekker derfor to ting: kantlyset slik Maideon bygger det, og diagrammene Bklit faktisk leverer.

## Prinsipper

1. **Lyset er et lag, ikke en skygge.** Et `::before`-lag med radial gradient oppå kortet. Kortets kant og bakgrunn endres ikke.
2. **Posisjonen ligger i to CSS-variabler.** `--mx` og `--my` i prosent. JavaScript setter bare disse to, og CSS gjør resten.
3. **Lyset er lite og svakt.** Radius 180–260 px, fargen på 22–26 % alfa, helt gjennomsiktig ved 60–70 % av radien.
4. **Av i ro, på ved hover.** `opacity: 0` → `0.9` over 0.4 s. Ingen animasjon når markøren ikke er over kortet.
5. **Fargen er prosjektets aksent**, blandet med `color-mix(in oklch, var(--accent) 26%, transparent)`. Ikke en fast farge.
6. **Diagramfarger er variabler.** `--chart-1` til `--chart-5` for serier, `--chart-positive` og `--chart-negative` for trend, `--chart-grid` for rutenett. Avledede farger følger automatisk.
7. **Diagramstandarder:** strek 2 px, fyll 40 % som toner til 0 %, 40 px marg på alle sider, sideforhold 2:1, bare vannrette rutenettlinjer, 5 merker på x-aksen.
8. **Innkjøring tar 1100 ms**, og settes til 0 når brukeren har bedt om redusert bevegelse.
9. **Sparklines er 32 px høye** med 1.5 px strek, og fyller bredden til forelderen.
10. **Berøringsskjerm har ingen markør.** Slå kantlyset av med `@media (hover: none)`, eller la det stå fast øverst i kortet.

## Eksempler

Eksempel 1–6 er ren HTML/CSS/JS og kjører overalt. Eksempel 7–11 er React.

### 1. Kantlys på ett kort
Brukes på skjermens viktigste kort, for eksempel innlogging. Dette er Maideon-varianten.

```html
<style>
  body { margin:0; min-height:100vh; display:grid; place-items:center; background:#121110; font:14px/1.5 system-ui; }
  .lyskort {
    --accent: oklch(.84 .145 171);
    position:relative; overflow:hidden; width:340px; padding:28px; border-radius:16px;
    border:1px solid rgb(246 244 242 / .14); background:#1a1918; color:#f6f4f2;
  }
  .lyskort::before {
    content:""; position:absolute; inset:-1px; border-radius:inherit; pointer-events:none;
    background:radial-gradient(240px 240px at var(--mx, 50%) var(--my, 0%),
      color-mix(in oklch, var(--accent) 26%, transparent), transparent 60%);
    opacity:0; transition:opacity .4s ease; mix-blend-mode:screen;
  }
  .lyskort:hover::before { opacity:.9; }
  @media (hover:none) { .lyskort::before { display:none; } }
</style>

<div class="lyskort"><h2>Logg inn</h2><p>Flytt markøren over kortet.</p></div>

<script>
  document.querySelectorAll(".lyskort").forEach((kort) => {
    kort.addEventListener("pointermove", (e) => {
      const r = kort.getBoundingClientRect();
      kort.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      kort.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });
</script>
```

### 2. Lys bare i selve kanten
Brukes når kortets innhold ikke skal farges. En maske klipper bort alt unntatt 1 px langs kanten.

```html
<style>
  .kantkort {
    --accent: oklch(.84 .145 171);
    position:relative; width:300px; padding:24px; border-radius:14px;
    border:1px solid rgb(246 244 242 / .1); background:#1a1918; color:#f6f4f2; font:14px system-ui;
  }
  .kantkort::before {
    content:""; position:absolute; inset:-1px; border-radius:inherit; padding:1px; pointer-events:none;
    background:radial-gradient(180px circle at var(--mx, 50%) var(--my, 50%), var(--accent), transparent 70%);
    -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite:xor; mask-composite:exclude;
    opacity:0; transition:opacity .3s ease;
  }
  .kantkort:hover::before { opacity:1; }
</style>

<div class="kantkort">Bare kanten lyser opp nær markøren.</div>
<!-- Bruk samme pointermove-skript som i eksempel 1, men sett --mx/--my i piksler:
     kort.style.setProperty("--mx", (e.clientX - r.left) + "px") -->
```

### 3. Rutenett av kort med felles lys
Brukes i funksjonsoversikter. Én lytter på beholderen oppdaterer alle kortene, så nabokort lyser svakt.

```html
<style>
  .lysgrid { display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; max-width:720px; }
  .lysgrid > article {
    position:relative; overflow:hidden; padding:20px; border-radius:14px; min-height:110px;
    border:1px solid rgb(246 244 242 / .1); background:#1a1918; color:#f6f4f2; font:14px system-ui;
  }
  .lysgrid > article::before {
    content:""; position:absolute; inset:0; pointer-events:none;
    background:radial-gradient(260px circle at var(--mx, -999px) var(--my, -999px),
      color-mix(in oklch, var(--c, #7dd) 22%, transparent), transparent 65%);
    opacity:0; transition:opacity .4s;
  }
  .lysgrid:hover > article::before { opacity:1; }
</style>

<section class="lysgrid" id="lysgrid">
  <article style="--c:oklch(.84 .145 171)">Nettside</article>
  <article style="--c:oklch(.72 .17 300)">Mobilapp</article>
  <article style="--c:oklch(.74 .12 245)">Automasjon</article>
</section>

<script>
  const grid = document.getElementById("lysgrid");
  grid.addEventListener("pointermove", (e) => {
    for (const kort of grid.children) {
      const r = kort.getBoundingClientRect();
      kort.style.setProperty("--mx", e.clientX - r.left + "px");
      kort.style.setProperty("--my", e.clientY - r.top + "px");
    }
  });
</script>
```

### 4. Knapp med kantlys
Brukes på én hovedknapp på en forside. Aldri på vanlige knapper inne i appen.

```html
<style>
  .lysknapp {
    position:relative; overflow:hidden; height:44px; padding:0 20px; border-radius:10px; cursor:pointer;
    border:1px solid rgb(246 244 242 / .16); background:rgb(246 244 242 / .04); color:#f6f4f2; font:500 14px system-ui;
  }
  .lysknapp::before {
    content:""; position:absolute; inset:0; pointer-events:none;
    background:radial-gradient(90px circle at var(--mx, 50%) var(--my, 50%), rgb(246 244 242 / .18), transparent 70%);
    opacity:0; transition:opacity .25s;
  }
  .lysknapp:hover::before { opacity:1; }
  .lysknapp:focus-visible { outline:2px solid #f6f4f2; outline-offset:2px; }
  .lysknapp:disabled { opacity:.5; cursor:not-allowed; }
  .lysknapp:disabled::before { display:none; }
</style>

<button class="lysknapp" onpointermove="
  const r = this.getBoundingClientRect();
  this.style.setProperty('--mx', event.clientX - r.left + 'px');
  this.style.setProperty('--my', event.clientY - r.top + 'px');">Kom i gang</button>
```

### 5. Tastatur og redusert bevegelse
Brukes sammen med eksempel 1–4. Fokus fra tastatur får et fast lys øverst, og overgangen slås av ved behov.

```css
.lyskort:focus-within::before { opacity: .9; }   /* --mx/--my faller tilbake til 50% / 0% */

@media (prefers-reduced-motion: reduce) {
  .lyskort::before, .kantkort::before, .lysknapp::before { transition: none; }
}
```

### 6. Fargetema for diagrammer
Brukes én gang per prosjekt. Bytt seriefargene til prosjektets farger, så følger linjer, skala og forklaring med.

```css
:root {
  --chart-1: oklch(0.84 0.145 171);   /* prosjektets aksent */
  --chart-2: oklch(0.74 0.12 245);
  --chart-3: oklch(0.72 0.17 300);
  --chart-positive: oklch(0.77 0.18 163);
  --chart-negative: oklch(0.70 0.19 22);
  --chart-grid: rgb(246 244 242 / 0.09);          /* hårstrek i stedet for fast grå */
  --chart-background: transparent;
}
```

### 7. React-krok for kantlys
Brukes i React-prosjekter. Kroken setter variablene, og CSS-en fra eksempel 1 tegner lyset.

```tsx
import { useCallback, type PointerEvent } from "react";

export function useKantlys<T extends HTMLElement>() {
  return useCallback((e: PointerEvent<T>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  }, []);
}

export function Lyskort({ children }: { children: React.ReactNode }) {
  const onPointerMove = useKantlys<HTMLDivElement>();
  return <div className="lyskort" onPointerMove={onPointerMove}>{children}</div>;
}
```

### 8. Arealdiagram
Brukes for utvikling over tid. Installer med `npx shadcn@latest add @bklit/area-chart`.

```tsx
import { Area, AreaChart, ChartTooltip, Grid, XAxis } from "@bklitui/ui/charts";

const besok = [
  { date: new Date("2026-12-01"), nett: 120, app: 40 },
  { date: new Date("2026-12-02"), nett: 180, app: 65 },
  { date: new Date("2026-12-03"), nett: 150, app: 90 },
  { date: new Date("2026-12-04"), nett: 240, app: 110 },
];

export function Besoksgraf() {
  return (
    <AreaChart data={besok} xDataKey="date" aspectRatio="2 / 1">
      <Grid horizontal />
      <Area dataKey="nett" fill="var(--chart-1)" fillOpacity={0.4} strokeWidth={2} />
      <Area dataKey="app" fill="var(--chart-2)" fillOpacity={0.25} strokeWidth={2} />
      <XAxis numTicks={4} />
      <ChartTooltip />
    </AreaChart>
  );
}
```

### 9. Nøkkeltallskort med sparkline
Brukes i oversikter. Tallet bærer budskapet, og linja viser bare retningen.

```tsx
import { AreaSparkline } from "@bklitui/ui/charts";

export function Tallflis({ etikett, verdi, serie }: { etikett: string; verdi: string; serie: { v: number }[] }) {
  return (
    <div className="lyskort w-56">
      <p className="text-xs uppercase tracking-widest opacity-60">{etikett}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">{verdi}</p>
      <div className="mt-3">
        <AreaSparkline data={serie} dataKey="v" height={32} color="var(--chart-1)" />
      </div>
    </div>
  );
}
```

### 10. Tabell med sparkline per rad
Brukes når mange serier skal sammenlignes. Fast bredde på 96 px gjør at radene kan leses nedover.

```tsx
import { LineSparkline } from "@bklitui/ui/charts";

type Rad = { navn: string; na: number; serie: { v: number }[] };

export function Trendtabell({ rader }: { rader: Rad[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs opacity-60">
          <th className="py-2 font-medium">Prosjekt</th>
          <th className="font-medium">Siste 14 dager</th>
          <th className="text-right font-medium">Nå</th>
        </tr>
      </thead>
      <tbody>
        {rader.map((r) => (
          <tr key={r.navn} className="border-t border-white/10">
            <td className="py-2">{r.navn}</td>
            <td><LineSparkline data={r.serie} dataKey="v" width={96} height={24} strokeWidth={1.5} /></td>
            <td className="text-right tabular-nums">{r.na}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### 11. Tom tilstand og lasteskjelett for diagram
Brukes rundt alle diagrammer. Rammen har samme sideforhold som grafen, så siden ikke hopper når data kommer.

```tsx
export function Diagramramme({ laster, tom, children }: { laster: boolean; tom: boolean; children: React.ReactNode }) {
  if (laster) {
    return <div className="aspect-[2/1] w-full animate-pulse rounded-xl bg-white/5 motion-reduce:animate-none" aria-busy="true" />;
  }
  if (tom) {
    return (
      <div className="grid aspect-[2/1] w-full place-items-center rounded-xl border border-dashed border-white/15 text-center">
        <div>
          <p className="text-sm font-medium">Ingen data ennå</p>
          <p className="mt-1 text-xs opacity-60">Grafen fylles når første besøk kommer inn.</p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
```

## Gjør / ikke gjør

- **Gjør:** bruk kantlys på ett kort eller én kortgruppe per skjerm.
- **Gjør:** hold fargen på 22–26 % og radien under 260 px.
- **Gjør:** sett `pointer-events: none` på lyslaget, ellers stjeler det klikk.
- **Gjør:** styr alle diagramfarger gjennom `--chart-*`-variablene.
- **Gjør:** gi diagrammet en ramme med fast sideforhold for lasting og tom tilstand.
- **Ikke gjør:** bruk kantlys på rader i en liste eller tabell. Det blir urolig.
- **Ikke gjør:** kombiner kantlys med farget skygge eller glød på samme kort.
- **Ikke gjør:** la lyset være den eneste hover-indikatoren. Berøring og tastatur ser det ikke.

## Se mer

- https://bklit.com/docs — introduksjon og komponentoversikt.
- https://bklit.com/docs/installation — oppsett av navnerommet og CLI-kommandoer.
- https://bklit.com/docs/theming — alle `--chart-*`-variablene og de seks palettene.
- https://bklit.com/docs/components/area-chart — arealdiagram med egenskaper og standardverdier.
- https://bklit.com/docs/components/sparkline — linje-, areal- og søyle-sparklines.
- https://bklit.com/docs/utility/grid — rutenett med kanttoning og stiplede linjer.
- https://bklit.com/docs/utility/tooltip — verktøytips, trådkors og datomerke.
- https://bklit.com/charts — galleri over alle diagramtypene.
- https://bklit.com/blocks — ferdige oppsett med kort og diagram sammen.
- https://bklit.com/studio — juster et diagram visuelt og kopier koden.

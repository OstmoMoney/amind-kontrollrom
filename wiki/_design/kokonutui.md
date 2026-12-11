---
name: KokonutUI
link: https://kokonutui.com
lisens: MIT (gratiskomponentene; Pro-delen er betalt)
hentet: 2026-12-11
---

# KokonutUI

## Hva det er

KokonutUI er en samling åpne React-komponenter for AI-chat og agent-apper, pluss kortene, feltene og knappene rundt dem. Den bygger på Tailwind CSS 4, shadcn/ui og Motion, og installeres som kildekode via shadcn-CLI-en med navnerommet `@kokonutui`. Kategoriene er AI, bakgrunner, kort, navigasjon, felt, media, tilbakemelding, tekst og knapper.

## Hva Maideon tok herfra

Fra `data/design.json`: «Hårstreker som forgrunnsfarge med alfa, aldri en egen grå.»

Maideon har ingen grå kantfarge. Alle streker er forgrunnsfargen `rgb(246 244 242)` med tre alfatrinn, definert i `:root` i både `public/app.html` og `public/landing.html`:

- `--line`: 8–9 % (skillelinjer, rolige kanter)
- `--line-2`: 14 % (kort, knapper, felt)
- `--line-3`: 19–20 % (hover, valgt)

Flater følger samme regel: `rgba(255,255,255,.015)` for piller, `.03` for felt og `.05–.06` ved hover. Fordelen er at strekene tilpasser seg uansett hvilken bakgrunn eller prosjektfarge som ligger under.

Merk: KokonutUI er ikke gjennomført på dette. Chat-feltet bruker ringer og fyll med alfa (svart 8 %, hvit 10 %, svart 4 %), mens flere kort bruker faste zinc-toner. Maideon tok alfa-varianten og gjorde den til regel.

## Prinsipper

1. **Streken er forgrunnen med alfa.** Lys modus: svart med 5–8 %. Mørk modus: hvit med 10–15 %. Aldri en egen grå som må vedlikeholdes per tema.
2. **Tre trinn holder.** Ro 8–9 %, kant 14 %, aktiv 19–20 %. Hover flytter et element ett trinn opp.
3. **Fyll følger samme skala.** 1.5–4 % for hvilende flater, 5–6 % ved hover, 7–10 % for valgt.
4. **Ring i stedet for kant på sammensatte felt.** En 1 px ring med alfa rundt hele chat-feltet, og en mørkere ring (ca. 20 %) når tekstfeltet inni har fokus.
5. **Nestede radier.** Ytre beholder 22 px, indre boks 18 px. Forskjellen tilsvarer avstanden mellom lagene (4 px), så hjørnene ligger parallelt. Kort bruker 24 px, rader og menyer 6–12 px, piller er helt runde.
6. **Liten, tett typografi.** Brødtekst 14 px, skrivefelt 15 px, gruppetitler og hjelpetekst 11 px, minste merker 10 px. Store tall i kort er 36 px, halvfet, med stram sperring.
7. **Rader er 36 px, feltrader 44 px.** Ikoner 16 px i dempet farge. Tastatursnarveier vises som små taster på 20 px høyde.
8. **Bevegelse er kort og uten sprett.** 120–200 ms for hover, meny og fane. 380–420 ms for tall og grafer. Kurven er en rask ease-out, `cubic-bezier(0.23, 1, 0.32, 1)`. Menyer starter på 95 % skala.
9. **Redusert bevegelse respekteres alltid.** `motion-reduce:transition-none` i klassene og `useReducedMotion` i koden.
10. **Farge er signal.** Nøytralt overalt, og farge bare på det som betyr noe: grønt for opp, rødt for ned, blått for fokus og slipp-sone.

## Eksempler

Eksemplene er React med Tailwind 4, bortsett fra eksempel 2 som er ren CSS. De viser mønsteret med egne komponenter. Eksempel 12 bruker en ekte KokonutUI-komponent.

### 1. Oppsett
Brukes én gang per prosjekt før du henter komponenter.

```jsonc
// components.json — legg til navnerommet
{
  "registries": {
    "@kokonutui": "https://kokonutui.com/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest init                                        # hvis components.json mangler
npx shadcn@latest add https://kokonutui.com/r/utils.json      # cn-hjelperen de fleste bruker
npx shadcn@latest add @kokonutui/action-search-bar            # havner i components/kokonutui/
```

### 2. Hårstrek-skalaen (ren CSS)
Brukes som grunnmur i alle prosjekter. Bytt `--fg` til prosjektets forgrunnsfarge, så følger alt med.

```html
<style>
  :root {
    --fg: 246 244 242;                 /* forgrunn som RGB-kanaler */
    --line:   rgb(var(--fg) / .09);
    --line-2: rgb(var(--fg) / .14);
    --line-3: rgb(var(--fg) / .20);
    --fill:   rgb(var(--fg) / .03);
    --fill-2: rgb(var(--fg) / .06);
  }
  body { margin:0; padding:32px; background:#121110; color:rgb(var(--fg)); font:14px/1.5 system-ui; }
  .rad { display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid var(--line); }
  .boks { border:1px solid var(--line-2); border-radius:12px; padding:16px; background:var(--fill); }
  .boks:hover { border-color:var(--line-3); background:var(--fill-2); }
</style>

<div class="rad"><span>Skillelinje</span><span>9 %</span></div>
<div class="rad"><span>Kant</span><span>14 %</span></div>
<p class="boks">Hold over meg: kanten går fra 14 til 20 %.</p>
```

### 3. Knapper
Brukes for alle handlinger. Sekundærknappen har ingen egen farge, bare alfa.

```tsx
export function Knapper() {
  const felles =
    "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors duration-150 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 " +
    "disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none";
  return (
    <div className="flex items-center gap-2">
      <button className={`${felles} bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200`}>
        Send
      </button>
      <button className={`${felles} bg-black/[0.04] text-zinc-900 ring-1 ring-black/[0.08] hover:bg-black/[0.07] dark:bg-white/[0.04] dark:text-white dark:ring-white/10 dark:hover:bg-white/[0.08]`}>
        Legg ved
      </button>
      <button className={`${felles} text-zinc-600 hover:bg-black/5 dark:text-white/60 dark:hover:bg-white/5`} disabled>
        Stopp
      </button>
    </div>
  );
}
```

### 4. Nøkkeltallskort
Brukes for ett tall med endring. Tallet er størst, alt annet er dempet.

```tsx
export function Tallkort({ etikett, verdi, endring }: { etikett: string; verdi: string; endring: number }) {
  const opp = endring >= 0;
  return (
    <section className="w-full max-w-xs rounded-3xl bg-white p-5 ring-1 ring-black/[0.08] dark:bg-zinc-950 dark:ring-white/10">
      <p className="text-sm text-zinc-500 dark:text-white/60">{etikett}</p>
      <p className="mt-1 text-4xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-white">{verdi}</p>
      <p className={`mt-2 text-sm ${opp ? "text-emerald-600" : "text-rose-600"}`}>
        {opp ? "▲" : "▼"} {Math.abs(endring)} % fra forrige uke
      </p>
    </section>
  );
}
```

### 5. Chat-felt med nestede radier
Brukes som hovedfelt i agent- og chat-apper. Ringen blir mørkere når tekstfeltet har fokus.

```tsx
import { useState } from "react";

export function Skrivefelt({ onSend }: { onSend: (tekst: string) => void }) {
  const [tekst, setTekst] = useState("");
  return (
    <div className="w-full max-w-xl rounded-[22px] bg-black/[0.04] p-1 ring-1 ring-black/[0.08] transition-shadow duration-150 has-[textarea:focus-visible]:ring-black/20 dark:bg-white/[0.04] dark:ring-white/10 dark:has-[textarea:focus-visible]:ring-white/25">
      <div className="rounded-[18px] bg-white dark:bg-zinc-900">
        <textarea
          value={tekst}
          onChange={(e) => setTekst(e.target.value)}
          rows={2}
          placeholder="Beskriv hva du vil bygge"
          className="w-full resize-none bg-transparent px-4 pt-3 text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-white"
        />
        <div className="flex items-center justify-between px-3 pb-3">
          <span className="rounded-full bg-black/5 px-2.5 py-1 text-xs text-zinc-600 dark:bg-white/10 dark:text-white/60">Standard modell</span>
          <button
            disabled={!tekst.trim()}
            onClick={() => { onSend(tekst); setTekst(""); }}
            className="grid size-8 place-items-center rounded-full bg-zinc-900 text-white disabled:opacity-30 dark:bg-white dark:text-zinc-900"
            aria-label="Send"
          >↑</button>
        </div>
      </div>
    </div>
  );
}
```

### 6. Liste med rader og tastatursnarvei
Brukes i menyer, kommandolister og sidepaneler. Valgt rad har fyll, ikke farget kant.

```tsx
const valg = [
  { navn: "Nytt prosjekt", tast: "N" },
  { navn: "Søk i filer", tast: "F" },
  { navn: "Innstillinger", tast: "," },
];

export function Kommandoliste({ aktiv = 0 }: { aktiv?: number }) {
  return (
    <ul className="w-72 rounded-xl bg-white p-1.5 ring-1 ring-black/[0.08] dark:bg-zinc-950 dark:ring-white/10" role="listbox">
      <li className="px-2 pb-1 pt-1.5 text-[11px] font-medium text-zinc-500 dark:text-white/50">Handlinger</li>
      {valg.map((v, i) => (
        <li
          key={v.navn}
          role="option"
          aria-selected={i === aktiv}
          className="flex h-9 items-center justify-between rounded-md px-2 text-sm text-zinc-800 aria-selected:bg-black/5 dark:text-white/90 dark:aria-selected:bg-white/10"
        >
          {v.navn}
          <kbd className="grid h-5 min-w-5 place-items-center rounded border border-black/10 bg-black/[0.03] px-1 font-sans text-[11px] text-zinc-500 dark:border-white/10 dark:bg-white/5 dark:text-white/50">
            {v.tast}
          </kbd>
        </li>
      ))}
    </ul>
  );
}
```

### 7. Segmentvelger
Brukes for 2–4 gjensidig utelukkende valg, som periode eller visning.

```tsx
import { useState } from "react";

export function Periodevelger({ perioder = [7, 30, 90] }: { perioder?: number[] }) {
  const [valgt, setValgt] = useState(perioder[1]);
  return (
    <div className="inline-flex rounded-full bg-black/[0.04] p-0.5 dark:bg-white/[0.06]" role="radiogroup" aria-label="Periode">
      {perioder.map((p) => (
        <button
          key={p}
          role="radio"
          aria-checked={p === valgt}
          onClick={() => setValgt(p)}
          className="rounded-full px-3 py-1 text-xs font-medium text-zinc-500 transition-colors duration-200 aria-checked:bg-white aria-checked:text-zinc-950 aria-checked:shadow-sm motion-reduce:transition-none dark:text-white/50 dark:aria-checked:bg-white/15 dark:aria-checked:text-white"
        >
          {p} d
        </button>
      ))}
    </div>
  );
}
```

### 8. Statuspiller
Brukes for korte tilstander. Nøytral som standard, farge bare når tilstanden krever oppmerksomhet.

```tsx
type Tone = "noytral" | "ok" | "feil";
const toner: Record<Tone, string> = {
  noytral: "bg-black/[0.04] text-zinc-600 ring-black/[0.08] dark:bg-white/[0.05] dark:text-white/60 dark:ring-white/10",
  ok: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  feil: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
};

export function Pille({ tone = "noytral", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${toner[tone]}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  );
}
```

### 9. Tom tilstand
Brukes når chatten eller lista er tom. Forslagene fungerer som snarveier inn.

```tsx
export function TomChat({ forslag, onVelg }: { forslag: string[]; onVelg: (f: string) => void }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <div className="grid size-11 place-items-center rounded-2xl bg-black/[0.04] ring-1 ring-black/[0.08] dark:bg-white/[0.05] dark:ring-white/10">✦</div>
      <div>
        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Hva vil du bygge?</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-white/60">Velg et forslag eller skriv selv.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {forslag.slice(0, 3).map((f) => (
          <button key={f} onClick={() => onVelg(f)} className="rounded-full px-3 py-1.5 text-xs text-zinc-700 ring-1 ring-black/[0.08] hover:bg-black/5 dark:text-white/80 dark:ring-white/10 dark:hover:bg-white/5">
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}
```

### 10. Lasteskjelett og «tenker»-tilstand
Brukes mens svaret genereres. Skjelettet er forgrunnen med alfa, så det virker på alle bakgrunner.

```tsx
export function SvarSkjelett() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2" aria-busy="true" aria-label="Agenten jobber">
      {["w-11/12", "w-4/5", "w-2/3"].map((b) => (
        <div key={b} className={`h-3 ${b} animate-pulse rounded-full bg-black/[0.07] motion-reduce:animate-none dark:bg-white/10`} />
      ))}
      <p className="mt-1 text-xs text-zinc-500 dark:text-white/50">Leser filer …</p>
    </div>
  );
}
```

### 11. Dialog
Brukes for bekreftelser. Samme ring og radius som kortene, og dempet bakteppe.

```tsx
import { useEffect, useRef } from "react";

export function Bekreft({ aapen, onLukk, onJa }: { aapen: boolean; onLukk: () => void; onJa: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aapen && !d.open) d.showModal();
    if (!aapen && d.open) d.close();
  }, [aapen]);
  return (
    <dialog ref={ref} onClose={onLukk} className="m-auto w-[min(92vw,380px)] rounded-3xl bg-white p-5 text-zinc-900 ring-1 ring-black/[0.08] backdrop:bg-black/40 dark:bg-zinc-950 dark:text-white dark:ring-white/10">
      <h2 className="text-base font-semibold">Stoppe agenten?</h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-white/60">Arbeidet så langt blir lagret.</p>
      <div className="mt-5 flex justify-end gap-2">
        <button onClick={onLukk} className="h-9 rounded-lg px-3.5 text-sm hover:bg-black/5 dark:hover:bg-white/5">Fortsett</button>
        <button onClick={onJa} className="h-9 rounded-lg bg-zinc-900 px-3.5 text-sm font-medium text-white dark:bg-white dark:text-zinc-900">Stopp</button>
      </div>
    </dialog>
  );
}
```

### 12. Ekte komponent: kommandopaletten
Brukes når appen trenger søk og hurtighandlinger. Installer med `npx shadcn@latest add @kokonutui/action-search-bar`.

```tsx
import ActionSearchBar, { type CommandItem } from "@/components/kokonutui/action-search-bar";

const kommandoer: CommandItem[] = [
  { id: "nytt", label: "Nytt prosjekt", group: "Handlinger", shortcut: "N" },
  { id: "deploy", label: "Deploy til produksjon", group: "Handlinger", keywords: ["publiser"] },
  { id: "tema", label: "Bytt tema", group: "Utseende" },
];

export function Palett() {
  return (
    <ActionSearchBar
      items={kommandoer}
      shortcut
      placeholder="Søk eller hopp til …"
      onSelect={(item) => console.log("Valgt:", item.id)}
    />
  );
}
```

## Gjør / ikke gjør

- **Gjør:** definer forgrunnen én gang og lag streker og fyll med alfa fra den.
- **Gjør:** hold deg til tre strektrinn og flytt ett trinn opp ved hover.
- **Gjør:** bruk ring rundt sammensatte felt, og la den reagere på fokus inni.
- **Gjør:** regn indre radius som ytre radius minus avstanden mellom lagene.
- **Gjør:** slå av overganger for brukere som har bedt om redusert bevegelse.
- **Ikke gjør:** innfør en egen grå kantfarge (`#333`, `zinc-800`) ved siden av alfa-skalaen.
- **Ikke gjør:** bruk alfa på tekst under ca. 50 % på mørk bakgrunn. Kontrasten blir for lav.
- **Ikke gjør:** bruk sprettende fjærer på menyer og faner. Kort ease-out er regelen.

## Se mer

- https://kokonutui.com/docs — installasjon, navnerom og oppsett for agenter.
- https://kokonutui.com/docs/ai/ai-prompt — chat-felt med modellvelger, vedlegg og kommandomeny.
- https://kokonutui.com/docs/ai/ai-composer — større skrivefelt for agent-apper.
- https://kokonutui.com/docs/ai/ai-tool-calls — visning av verktøykall i en samtale.
- https://kokonutui.com/docs/ai/ai-loading — tilstander mens agenten jobber.
- https://kokonutui.com/docs/navigation/action-search-bar — kommandopalett med undersider og snarveier.
- https://kokonutui.com/docs/navigation/smooth-tab — faner med glidende markør.
- https://kokonutui.com/docs/cards/metric-card — nøkkeltallskort med periodevelger og graf.
- https://kokonutui.com/docs/cards/liquid-glass-card — glasskort, nyttig som referanse for lag og kanter.

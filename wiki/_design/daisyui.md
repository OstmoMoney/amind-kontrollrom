---
name: daisyUI
link: https://daisyui.com
lisens: MIT
hentet: 2026-12-11
---

# daisyUI

## Hva det er

daisyUI er et komponentbibliotek som legger semantiske klassenavn (`btn`, `card`, `modal`, `badge` …) oppå Tailwind CSS. Det er ren CSS uten JavaScript, så det virker i alle rammeverk. Versjon 5 er bygget for Tailwind 4 og settes opp i CSS-fila med `@plugin "daisyui";`, ikke i `tailwind.config.js`.

## Hva Maideon tok herfra

Fra `data/design.json`: «Ekte .btn/.card/.pill-klasser i stedet for tjue Tailwind-klasser per linje.»

Maideon bruker ikke daisyUI som avhengighet. Det er selve ideen som er lånt: én klasse per komponent, og varianter som tilleggsklasser. Du ser det i `public/landing.html` (`.card`, `.chip`, `.oauth`, `.enter`, `.ghost`) og i `public/app.html` (`.pill`, `.pill.on`, `.dbtn`, `.kicker`, `.toast`). Tilstand skrives som en ekstra klasse (`.on`, `.sel`, `.done`) i stedet for en ny rad med utility-klasser.

Bruk denne siden på to måter:
- Prosjektet har Tailwind 4: installer daisyUI og bruk klassene direkte.
- Prosjektet har ren CSS: skriv egne klasser etter samme navnemønster (se eksempel 12).

## Prinsipper

1. **Én klasse = én komponent.** `btn` gir en ferdig knapp. Varianter legges til som `btn-primary`, `btn-outline`, `btn-sm`. Aldri mer enn 3–4 klasser for en standardkomponent.
2. **Farger er roller, ikke fargenavn.** `primary`, `secondary`, `accent`, `neutral`, `info`, `success`, `warning`, `error`, og flatene `base-100`, `base-200`, `base-300`. Hver farge har en `-content`-partner for tekst oppå. Skriv `bg-base-200 text-base-content`, ikke `bg-zinc-900`.
3. **Ingen `dark:`-varianter.** Temaet bytter verdiene bak rollene. Mørk modus er et tema (`data-theme="dark"`), ikke en ekstra klasse per element.
4. **Tre radier styrer alt.** `--radius-selector` (avkrysning, bryter, merke), `--radius-field` (knapp, felt, fane), `--radius-box` (kort, dialog, varsel). Standardtemaet bruker ca. 0.5 / 0.25 / 0.5 rem. Maideon bruker 20 px piller, 10 px felt og 16 px kort.
5. **Kant er 1 px** via `--border`. Felt (`input`, `select`, `textarea`) har kant som standard i v5. `-ghost` fjerner den.
6. **Fem størrelser:** `xs`, `sm`, `md` (standard), `lg`, `xl`. Samme skala på knapp, felt, merke, fane, tabell og kort. Knapp i `md` er ca. 40 px høy, `sm` ca. 32 px, `xs` ca. 24 px (10/8/6 × `--size-field` på 0.25 rem).
7. **Fem stiler:** fylt (standard), `-outline`, `-dash`, `-soft`, `-ghost`. `-soft` gir svakt fargefyll, omtrent det Maideon bruker i statuspiller.
8. **Dybde og støy er av/på.** `--depth: 0|1` og `--noise: 0|1` i temaet. Sett begge til 0 for den flate, rolige Maideon-stilen.
9. **Deaktivert:** bruk `disabled`-attributtet på ekte knapper og felt. På lenker og `div`: `btn-disabled` sammen med `aria-disabled="true"` og `tabindex="-1"`.
10. **Gamle v4-navn finnes ikke lenger.** `input-bordered`, `form-control`, `label-text`, `card-bordered`, `card-compact`, `btm-nav`, `btn-group`, `tabs-lifted`, `tabs-bordered`, `tabs-boxed` er borte. Bruk `input`, `fieldset` + `label`, `card-border`, `card-sm`, `dock`, `join`, `tabs-lift`, `tabs-border`, `tabs-box`.

## Eksempler

Alle eksemplene kjører når siden har daisyUI 5 og Tailwind 4. Raskeste prøveoppsett uten bygg:

```html
<link href="https://cdn.jsdelivr.net/npm/daisyui@5" rel="stylesheet" type="text/css" />
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
```

### 1. Oppsett og eget tema
Brukes én gang per prosjekt. Legg prosjektets farger inn i rollene, så følger alle komponentene med.

```css
@import "tailwindcss";
@plugin "daisyui" { themes: false; }

@plugin "daisyui/theme" {
  name: "prosjekt";
  default: true;
  color-scheme: dark;
  --color-base-100: #121110;
  --color-base-200: #1a1918;
  --color-base-300: #2a2928;
  --color-base-content: #f6f4f2;
  --color-primary: oklch(84% 0.145 171);
  --color-primary-content: #09120f;
  --color-neutral: #211f1e;
  --color-neutral-content: #d9d6d3;
  --color-warning: oklch(84% 0.15 85);
  --color-error: oklch(68% 0.2 25);
  --radius-selector: 1.25rem;
  --radius-field: 0.625rem;
  --radius-box: 1rem;
  --border: 1px;
  --depth: 0;
  --noise: 0;
}
```

### 2. Knapper
Én `btn-primary` per skjerm. Resten er `btn-ghost` eller `btn-outline`.

```html
<div class="flex flex-wrap items-center gap-2">
  <button class="btn btn-primary">Neste steg</button>
  <button class="btn btn-outline">Avbryt</button>
  <button class="btn btn-ghost btn-sm">Hopp over</button>
  <button class="btn btn-soft btn-error btn-sm">Slett</button>
  <button class="btn" disabled>Låst</button>
  <button class="btn btn-primary">
    <span class="loading loading-spinner loading-sm"></span> Lagrer
  </button>
  <button class="btn btn-square btn-ghost" aria-label="Meny">≡</button>
</div>
```

### 3. Kort
Brukes for én avgrenset ting med tittel, tekst og handling.

```html
<article class="card card-border bg-base-200 w-80">
  <div class="card-body">
    <h2 class="card-title">Byggelogg</h2>
    <p class="text-base-content/70">Siste kjøring tok 42 sekunder og endte uten feil.</p>
    <div class="card-actions justify-end">
      <button class="btn btn-sm btn-ghost">Detaljer</button>
      <button class="btn btn-sm btn-primary">Kjør igjen</button>
    </div>
  </div>
</article>
```

### 4. Skjemafelt med validering
Brukes for alle skjema. `fieldset` erstatter `form-control`, og `validator` viser feil først etter at brukeren har skrevet.

```html
<fieldset class="fieldset w-80">
  <legend class="fieldset-legend">E-post</legend>
  <input type="email" class="input validator w-full" placeholder="deg@firma.no" required />
  <p class="validator-hint">Skriv en gyldig e-postadresse.</p>

  <label class="label" for="plan">Plan</label>
  <select id="plan" class="select w-full">
    <option>Gratis</option>
    <option>Team</option>
  </select>

  <label class="label mt-2">
    <input type="checkbox" class="toggle toggle-sm" checked /> Ukentlig sammendrag
  </label>
</fieldset>
```

### 5. Tabell
Brukes for data med faste kolonner. `table-sm` i tette paneler, `table-zebra` først over ca. 8 rader.

```html
<div class="overflow-x-auto rounded-box border border-base-content/10">
  <table class="table table-sm">
    <thead>
      <tr><th>Prosjekt</th><th>Status</th><th class="text-right">Sist endret</th></tr>
    </thead>
    <tbody>
      <tr class="hover:bg-base-200">
        <td>Nettbutikk</td>
        <td><span class="badge badge-soft badge-success badge-sm">Live</span></td>
        <td class="text-right text-base-content/60">i dag</td>
      </tr>
      <tr class="hover:bg-base-200">
        <td>Bookingapp</td>
        <td><span class="badge badge-soft badge-warning badge-sm">Venter</span></td>
        <td class="text-right text-base-content/60">i går</td>
      </tr>
    </tbody>
  </table>
</div>
```

### 6. Liste
Brukes når hver rad har ikon, to linjer tekst og en handling. Bedre enn tabell på mobil.

```html
<ul class="list bg-base-200 rounded-box w-96">
  <li class="list-row items-center">
    <div class="size-9 rounded-full bg-base-300 grid place-items-center">A</div>
    <div class="list-col-grow">
      <div class="font-medium">Arkitekten</div>
      <div class="text-xs text-base-content/60">Skrev PRD for tre minutter siden</div>
    </div>
    <button class="btn btn-ghost btn-xs">Åpne</button>
  </li>
  <li class="list-row items-center">
    <div class="size-9 rounded-full bg-base-300 grid place-items-center">T</div>
    <div class="list-col-grow">
      <div class="font-medium">Testeren</div>
      <div class="text-xs text-base-content/60">Venter på bygg</div>
    </div>
    <button class="btn btn-ghost btn-xs">Åpne</button>
  </li>
</ul>
```

### 7. Toppnavigasjon med nedtrekksmeny
Brukes som fast topplinje. Tre soner: start, senter, slutt.

```html
<header class="navbar bg-base-100 border-b border-base-content/10 px-4">
  <div class="navbar-start font-semibold">Prosjektnavn</div>
  <nav class="navbar-center hidden md:flex">
    <ul class="menu menu-horizontal menu-sm gap-1">
      <li><a class="menu-active">Oversikt</a></li>
      <li><a>Agenter</a></li>
      <li><a>Innstillinger</a></li>
    </ul>
  </nav>
  <div class="navbar-end">
    <div class="dropdown dropdown-end">
      <div tabindex="0" role="button" class="btn btn-ghost btn-circle" aria-label="Konto">SJ</div>
      <ul tabindex="0" class="dropdown-content menu bg-base-200 rounded-box z-10 mt-2 w-48 p-2 border border-base-content/10">
        <li><a>Profil</a></li>
        <li><a>Logg ut</a></li>
      </ul>
    </div>
  </div>
</header>
```

### 8. Faner
Brukes for 2–5 visninger av samme innhold. `tabs-border` er roligst, `tabs-box` passer som segmentvelger.

```html
<div role="tablist" class="tabs tabs-border">
  <a role="tab" class="tab tab-active">Plan</a>
  <a role="tab" class="tab">Design</a>
  <a role="tab" class="tab">Kode</a>
  <a role="tab" class="tab tab-disabled" aria-disabled="true">Deploy</a>
</div>
```

### 9. Dialog
Brukes for bekreftelser og korte skjema. Bygger på nettleserens `<dialog>`, så Escape og fokusfelle er innebygd.

```html
<button class="btn" onclick="slettDialog.showModal()">Slett prosjekt</button>

<dialog id="slettDialog" class="modal modal-bottom sm:modal-middle">
  <div class="modal-box">
    <h3 class="text-lg font-semibold">Slette prosjektet?</h3>
    <p class="py-3 text-base-content/70">Filene flyttes til papirkurven i 30 dager.</p>
    <div class="modal-action">
      <form method="dialog" class="flex gap-2">
        <button class="btn btn-ghost">Avbryt</button>
        <button class="btn btn-error">Slett</button>
      </form>
    </div>
  </div>
  <form method="dialog" class="modal-backdrop"><button>Lukk</button></form>
</dialog>
```

### 10. Merker, piller og statusprikk
Brukes for korte tilstander. `badge-soft` tilsvarer Maideons piller med ca. 10 % fargefyll.

```html
<div class="flex items-center gap-2">
  <span class="badge badge-soft badge-success">Ferdig</span>
  <span class="badge badge-soft badge-warning">Pågår</span>
  <span class="badge badge-outline">Utkast</span>
  <span class="badge badge-ghost badge-sm">v2.1</span>
  <span class="inline-flex items-center gap-2 text-sm">
    <span class="status status-success" aria-hidden="true"></span> Tilkoblet
  </span>
</div>
```

### 11. Tom tilstand
daisyUI har ingen egen klasse for dette. Sett den sammen av kort med stiplet kant, tekst og én knapp.

```html
<section class="card card-dash bg-base-100 max-w-md mx-auto">
  <div class="card-body items-center text-center gap-3">
    <div class="size-12 rounded-full bg-base-200 grid place-items-center text-xl">＋</div>
    <h2 class="card-title">Ingen prosjekter ennå</h2>
    <p class="text-base-content/60">Start med en idé på én setning. Resten bygges steg for steg.</p>
    <button class="btn btn-primary btn-sm">Nytt prosjekt</button>
  </div>
</section>
```

### 12. Lasteskjelett
Brukes mens data hentes. Skjelettet skal ha samme form som det ferdige innholdet.

```html
<div class="flex w-72 flex-col gap-3" aria-busy="true" aria-label="Laster">
  <div class="flex items-center gap-3">
    <div class="skeleton size-10 shrink-0 rounded-full"></div>
    <div class="flex flex-1 flex-col gap-2">
      <div class="skeleton h-3 w-2/3"></div>
      <div class="skeleton h-3 w-1/3"></div>
    </div>
  </div>
  <div class="skeleton h-24 w-full"></div>
</div>
```

### 13. Samme mønster uten Tailwind (slik Maideon gjør det)
Brukes i prosjekter med ren CSS. Klassene heter det samme, så HTML-en blir like kort.

```html
<style>
  :root { --fg: 246 244 242; --accent: oklch(.84 .145 171); }
  .btn  { display:inline-flex; align-items:center; gap:8px; height:40px; padding:0 16px;
          border:1px solid rgb(var(--fg) / .14); border-radius:10px;
          background:rgb(var(--fg) / .03); color:rgb(var(--fg)); font:500 14px system-ui; cursor:pointer; }
  .btn:hover { border-color:rgb(var(--fg) / .2); background:rgb(var(--fg) / .06); }
  .btn:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
  .btn:disabled { opacity:.5; cursor:not-allowed; }
  .btn-primary { background:var(--accent); border-color:transparent; color:#09120f; }
  .btn-sm { height:32px; padding:0 12px; font-size:13px; }
  .card { border:1px solid rgb(var(--fg) / .14); border-radius:16px; padding:24px; background:#1a1918; color:rgb(var(--fg)); }
  .pill { display:inline-flex; align-items:center; gap:6px; padding:3px 10px; border-radius:20px;
          border:1px solid rgb(var(--fg) / .14); color:rgb(var(--fg) / .7); font:500 11px ui-monospace, monospace; }
  .pill.on { border-color:rgb(var(--fg) / .22); background:rgb(var(--fg) / .07); color:rgb(var(--fg)); }
</style>

<div class="card">
  <span class="pill on">Aktiv</span> <span class="pill">Utkast</span>
  <p>Kortet, pillene og knappene bruker én klasse hver.</p>
  <button class="btn btn-primary">Fortsett</button>
  <button class="btn btn-sm">Senere</button>
</div>
```

## Gjør / ikke gjør

- **Gjør:** definer prosjektets farger én gang i et tema, og bruk rollenavnene overalt.
- **Gjør:** bruk `btn-primary` på nøyaktig én handling per skjerm.
- **Gjør:** bruk `<dialog class="modal">` og `form method="dialog"` framfor egen JavaScript for åpne/lukke.
- **Gjør:** bruk `fieldset` + `label` + `validator` for skjema.
- **Ikke gjør:** bland rollefarger med Tailwinds faste farger (`bg-blue-500`) i samme komponent.
- **Ikke gjør:** skriv `dark:`-varianter på daisyUI-farger. Temaet håndterer det.
- **Ikke gjør:** bruk v4-klasser som `input-bordered`, `form-control` eller `btm-nav`. De gjør ingenting i v5.
- **Ikke gjør:** slå på både `--depth: 1` og `--noise: 1` i et Maideon-prosjekt. Kanten skal gjøre jobben.

## Se mer

- https://daisyui.com/docs/install/ — oppsett for Tailwind 4 og de vanlige rammeverkene.
- https://daisyui.com/docs/themes/ — innebygde temaer, egne temaer og `data-theme`.
- https://daisyui.com/docs/colors/ — rollefargene og hvordan `-content` virker.
- https://daisyui.com/docs/upgrade/ — alle klassenavn som endret seg fra v4 til v5.
- https://daisyui.com/components/ — oversikt over alle komponentene med levende eksempler.
- https://daisyui.com/components/modal/ — de tre måtene å åpne en dialog på.
- https://daisyui.com/components/fieldset/ — skjemaoppsett med `fieldset`, `legend` og `label`.
- https://daisyui.com/components/validator/ — feilvisning som følger nettleserens validering.
- https://daisyui.com/theme-generator/ — lag et tema visuelt og kopier CSS-en.
- https://daisyui.com/llms.txt — kompakt klassereferanse skrevet for agenter.

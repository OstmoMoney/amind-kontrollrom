---
name: Manus
link: https://manus.im
lisens: ikke relevant (produktnettside, ikke et bibliotek). Siden er brukt som observasjon, ingenting er kopiert.
hentet: 2026-12-11
---

# Manus

## Hva det er

Manus er en AI-agent som utfører oppgaver for brukeren. Forsiden er nesten tom: ett spørsmål, ett skrivefelt og noen få forslag. Alt annet ligger bak menyen eller langt nede på siden.

## Hva Maideon tok herfra

Fra `data/design.json`: roen. Ett fremhevet element per skjerm, ellers hårstreker.

- **Ro-laget i `public/app.html`:** en egen CSS-blokk som overstyrer resten. Aksentfargen brukes bare på hovedhandlingen og på det som er live akkurat nå. Ferdig, på og valgt er nøytrale.
- **Nøytrale tilstander:** `--on: rgba(246,244,242,.78)`, `--on-line: rgba(246,244,242,.22)` og `--on-fill: rgba(246,244,242,.07)`. Brytere får hvit knott, ferdige steg får grå prikk, og fremdriftslinjer er hvite uten glød.
- **Valgt:** lysere kant (`--line-3`) og svakt fyll, aldri farget glød.
- **Signalfarger som beholdes:** gult for «venter på deg» og rødt for feil. De betyr noe fordi de er alene.
- **Dempede ikoner:** fargeprikker i kolonnene får `saturate(.15)` og alfa 0,8.
- **Den ene fremhevingen:** knappen «Neste steg» i agentkortet (`.driver`).
- **Forskjellen:** Manus er lys, Maideon er mørk. Prinsippet er det samme, fargene er snudd.

## Prinsipper

Tallene er målt på forsiden 11. desember 2026, i et smalt vindu (438 px).

1. Én hovedhandling per skjerm. På forsiden er det skrivefeltet. Alt annet er sekundært og ser slik ut.
2. Nesten ingen farge. Bakgrunnen er varm off-white (`rgb(248,248,247)`), teksten er nesten svart (`rgb(26,26,26)`). Den eneste mørke flaten er én fylt knapp i topplinja.
3. Kanten gjør jobben. Skrivefeltet har 1 px kant i lys grå og en skygge med bare 2 % alfa (0 12px 32px). Forslagene har 1 px kant med 6 % svart.
4. To skrifter med hver sin rolle: en serif (Libre Baskerville, vekt 400) bare på spørsmålet, og systemets sans-serif på alt annet.
5. Overskriften er liten: 28 px med linjehøyde 42 px i smalt vindu. Den roper ikke.
6. Runde former på det du kan trykke på: skrivefeltet har radius 22 px, forslagene er helt runde (høyde 40 px, luft 7 × 12 px), små knapper har radius 8 px og høyde 32 px.
7. Overganger er korte og like: 0,15 s med `cubic-bezier(.4,0,.2,1)`.
8. Kunngjøringer er en stripe med 4 % fyll og vanlig tekst, ikke et farget banner.
9. Sekundær tekst lages med alfa på forgrunnsfargen (60 % i menyen), ikke med en egen grå.
10. Mye luft. Helten er midtstilt, og under forslagene er resten av skjermen tom.

## Eksempler

Eksemplene er skrevet for Maideons mørke base. Eksempel 1 viser de samme variablene i lys utgave. `rgb(from …)` krever en nettleser fra 2024 eller nyere.

### 1. Variablene: mørk og lys utgave
Brukes først i hvert prosjekt. Resten av eksemplene leser disse.
```html
<style>
  :root {
    --bg: #0f0e0d; --flate: #1a1918; --fg: #f6f4f2;
    --fg-2: rgb(from var(--fg) r g b / .78);
    --fg-3: rgb(from var(--fg) r g b / .55);
    --strek: rgb(from var(--fg) r g b / .08);
    --strek-2: rgb(from var(--fg) r g b / .14);
    --fyll: rgb(from var(--fg) r g b / .07);
    --aksent: oklch(.84 .145 171);
    --overgang: .15s cubic-bezier(.4, 0, .2, 1);
  }
  .lys { --bg: #f8f8f7; --flate: #ffffff; --fg: #1a1a1a; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.55 "Geist", system-ui, sans-serif; }
</style>
```

### 2. Helten: ett spørsmål og ett felt
Brukes på startsiden i et verktøy der brukeren skal skrive hva de vil.
```html
<style>
  .helt { min-height: 70vh; display: grid; place-content: center; justify-items: center; gap: 28px; padding: 24px; }
  .helt h1 { margin: 0; font: 400 clamp(28px, 4vw, 40px)/1.5 Georgia, "Times New Roman", serif; text-align: center; }
  .helt > * { width: min(100%, 720px); }
</style>
<main class="helt">
  <h1>Hva skal vi bygge i dag?</h1>
  <!-- skrivefeltet fra eksempel 3 -->
  <!-- forslagene fra eksempel 4 -->
</main>
```

### 3. Skrivefeltet som eneste fremheving
Brukes som hovedhandling. Det er det eneste på skjermen med flate, skygge og fokusring.
```html
<style>
  .felt { background: var(--flate); border: 1px solid var(--strek-2); border-radius: 22px; padding: 12px 8px 12px 16px;
          display: grid; gap: 12px; box-shadow: 0 12px 32px rgb(0 0 0 / .12); transition: border-color var(--overgang); }
  .felt:focus-within { border-color: rgb(from var(--fg) r g b / .3); }
  .felt textarea { all: unset; min-height: 48px; font: inherit; color: var(--fg); }
  .felt textarea::placeholder { color: var(--fg-3); }
  .felt .rad { display: flex; justify-content: space-between; align-items: center; }
  .rund { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--strek-2); background: none; color: var(--fg-2); cursor: pointer; }
  .rund.send { border: 0; background: var(--aksent); color: #0f0e0d; }
  .rund.send:disabled { background: var(--fyll); color: var(--fg-3); cursor: default; }
</style>
<form class="felt">
  <textarea placeholder="Beskriv oppgaven" aria-label="Oppgave" rows="2"></textarea>
  <div class="rad">
    <button class="rund" type="button" aria-label="Legg ved">+</button>
    <button class="rund send" type="submit" aria-label="Send" disabled>↑</button>
  </div>
</form>
<script>
  const felt = document.querySelector(".felt textarea"), send = document.querySelector(".rund.send");
  felt.addEventListener("input", () => (send.disabled = felt.value.trim() === ""));
</script>
```

Send-knappen er nøytral til det står noe i feltet. Først da får den aksentfargen.

### 4. Forslag som hårstrek-brikker
Brukes under skrivefeltet for tre til fem vanlige oppgaver. Aldri flere enn det får plass til på én linje, pluss «Mer».
```html
<style>
  .forslag { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
  .brikke { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 14px; border-radius: 999px;
            border: 1px solid var(--strek); background: none; color: var(--fg-2); font: inherit; cursor: pointer;
            transition: background var(--overgang), border-color var(--overgang), color var(--overgang); }
  .brikke:hover { background: var(--fyll); border-color: var(--strek-2); color: var(--fg); }
  .brikke:active { transform: scale(.98); }
  .brikke small { font: 500 9px "Geist Mono", monospace; text-transform: uppercase; letter-spacing: .08em; color: var(--fg-3); }
</style>
<div class="forslag">
  <button class="brikke">Lag nettside</button>
  <button class="brikke">Lag presentasjon</button>
  <button class="brikke">Lag video <small>ny</small></button>
  <button class="brikke">Mer</button>
</div>
```

### 5. Topplinje med én fylt knapp
Brukes øverst på alle sider. Bare én knapp er fylt, og den er nøytral, ikke aksentfarget.
```html
<style>
  .topp { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px; }
  .topp nav { display: flex; align-items: center; gap: 6px; }
  .topp a { color: var(--fg-3); text-decoration: none; padding: 6px 10px; border-radius: 8px; font-size: 14px; transition: color var(--overgang); }
  .topp a:hover { color: var(--fg); }
  .liten { height: 32px; padding: 0 12px; border-radius: 8px; font-family: inherit; font-size: 14px; font-weight: 500; cursor: pointer; }
  .liten.fylt { background: var(--fg); color: var(--bg); border: 0; }
  .liten.strek { background: none; color: var(--fg); border: 1px solid var(--strek-2); }
</style>
<header class="topp">
  <strong>Maideon</strong>
  <nav>
    <a href="#priser">Priser</a><a href="#hjelp">Hjelp</a>
    <button class="liten fylt">Logg inn</button>
    <button class="liten strek">Registrer</button>
  </nav>
</header>
```

### 6. Kunngjøring som stille stripe
Brukes for én nyhet om gangen. Ingen farge, ingen ikon som blinker.
```html
<style>
  .stripe { display: flex; justify-content: center; gap: 8px; padding: 12px 24px; background: var(--fyll);
            color: var(--fg); text-decoration: none; font-size: 14px; }
  .stripe span { transition: transform .3s; }
  .stripe:hover span { transform: translateX(3px); }
</style>
<a class="stripe" href="#nytt">Nytt: Verden-visningen er her <span aria-hidden="true">→</span></a>
```

### 7. Liste med hårstreker i stedet for kort
Brukes når mange like rader skal vises. Ingen bokser, bare en strek mellom radene.
```html
<style>
  .liste { list-style: none; margin: 0; padding: 0; }
  .liste li { display: flex; align-items: center; gap: 12px; padding: 12px 4px; border-top: 1px solid var(--strek); }
  .liste li:last-child { border-bottom: 1px solid var(--strek); }
  .liste .navn { flex: 1; }
  .liste .meta { color: var(--fg-3); font: 500 10px "Geist Mono", monospace; text-transform: uppercase; letter-spacing: .08em; }
  .prikk { width: 7px; height: 7px; border-radius: 50%; background: var(--fg-3); }
  .prikk.live { background: var(--aksent); box-shadow: 0 0 10px var(--aksent); }
</style>
<ul class="liste">
  <li><i class="prikk"></i><span class="navn">Kravspesifikasjon</span><span class="meta">ferdig</span></li>
  <li><i class="prikk live"></i><span class="navn">Design</span><span class="meta">pågår</span></li>
  <li><i class="prikk" style="opacity:.4"></i><span class="navn">Test</span><span class="meta">neste</span></li>
</ul>
```

Bare raden som er live har farge. Ferdig er grå, ikke grønn.

### 8. Nøytrale tilstander: på, valgt og fremdrift
Brukes for brytere, valgte kort og fremdriftslinjer. Dette er ro-laget fra `public/app.html` i kortform.
```html
<style>
  .bryter { width: 38px; height: 22px; border-radius: 20px; border: 1px solid var(--strek-2); background: none; position: relative; cursor: pointer;
            transition: background .2s, border-color .2s; }
  .bryter::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%;
                   background: var(--fg-3); transition: transform .2s, background .2s; }
  .bryter[aria-checked="true"] { background: var(--fyll); border-color: rgb(from var(--fg) r g b / .22); }
  .bryter[aria-checked="true"]::after { transform: translateX(16px); background: var(--fg-2); }
  .valg { border: 1px solid var(--strek); border-radius: 12px; padding: 12px 14px; cursor: pointer; transition: border-color var(--overgang), background var(--overgang); }
  .valg[aria-selected="true"] { border-color: rgb(from var(--fg) r g b / .2); background: var(--fyll); }
  .linje { height: 2px; background: var(--strek); border-radius: 2px; overflow: hidden; }
  .linje i { display: block; height: 100%; width: 40%; background: var(--fg-2); transition: width .5s cubic-bezier(.2, .7, .2, 1); }
</style>
<button class="bryter" role="switch" aria-checked="true" aria-label="Varsler"
        onclick="this.setAttribute('aria-checked', this.getAttribute('aria-checked') !== 'true')"></button>
<div class="valg" aria-selected="true">Valgt prosjekt</div>
<div class="linje"><i></i></div>
```

### 9. Tom tilstand med én vei videre
Brukes når en visning ikke har innhold ennå. Én setning, én knapp, ingen illustrasjon.
```html
<style>
  .tom { display: grid; justify-items: center; gap: 14px; padding: 72px 24px; text-align: center; color: var(--fg-3); }
  .tom h2 { margin: 0; font: 400 22px/1.4 Georgia, serif; color: var(--fg); }
  .hoved { height: 40px; padding: 0 18px; border-radius: 10px; border: 0; background: var(--aksent); color: #0f0e0d; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
           transition: transform .12s ease, box-shadow .2s ease; }
  .hoved:hover { box-shadow: 0 0 0 4px color-mix(in oklch, var(--aksent) 18%, transparent); }
  .hoved:active { transform: scale(.98); }
</style>
<section class="tom">
  <h2>Ingen prosjekter ennå</h2>
  <p style="margin:0">Start det første, så tar agenten det derfra.</p>
  <button class="hoved">Nytt prosjekt</button>
</section>
```

### 10. Rolig inngang
Brukes på helten og ingen andre steder. Tre elementer, 110 ms mellom hvert.
```html
<style>
  .inn { opacity: 0; transform: translateY(14px); animation: inn .7s cubic-bezier(.2, .7, .2, 1) forwards; animation-delay: calc(var(--n) * 110ms + 120ms); }
  @keyframes inn { to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .inn { animation-duration: .01s; animation-delay: 0s; } }
</style>
<h1 class="inn" style="--n:0">Hva skal vi bygge i dag?</h1>
<form class="inn" style="--n:1">…</form>
<div class="inn" style="--n:2">…</div>
```

## Gjør / ikke gjør

- Gjør: tell aksentfargen. Finner du den mer enn ett sted på skjermen, og det andre stedet ikke er noe som er live, fjern den.
- Gjør: lag grått med alfa på forgrunnsfargen, så virker det på både mørk og lys bakgrunn.
- Gjør: bruk serif bare på den ene setningen som snakker til brukeren.
- Gjør: la tilstander som ferdig, på og valgt være nøytrale. Spar farge til det som krever handling.
- Ikke gjør: legg skygge på alt. Ett element per skjerm kan ha skygge.
- Ikke gjør: fyll forsiden med funksjonskort. Vis hovedhandlingen først, og legg resten lenger ned.
- Ikke gjør: bruk grønn for «ferdig». I Maideon betyr grønn «skjer nå».
- Ikke gjør: lag fargede kunngjøringsbannere. En stripe med 4–7 % fyll holder.

## Se mer

- https://manus.im — forsiden: spørsmålet, skrivefeltet og forslagene.
- https://manus.im/features — oversikt over funksjonene.
- https://manus.im/pricing — prissiden, nyttig som mønster for sammenligning av planer.
- https://manus.im/blog — bloggen, nyttig som mønster for artikkelsider.
- https://manus.im/updates — oppdateringer og endringslogg.
- https://manus.im/brand — merkevaresiden med logo og retningslinjer.
- https://manus.im/docs — dokumentasjonen.
- https://manus.im/playbook — samling med eksempler på oppgaver.

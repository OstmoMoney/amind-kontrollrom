# KnittingBySiri: offline-oppstart (QA 1a)

2026-12-07, Produktsjefen. Natt-research: lest kode, `dist/` og kilder. **Ingenting er kjørt eller endret i koden.** Merk: oppgaven var merket Buzzed, men gjelder knittingbysiri.

## Konklusjon

Bygg en liten, håndskrevet service worker som gir **gjesten full offline lesing**, og en offline-beskjed for alt som krever konto. Ingen ny avhengighet. PDF-en og tellingen ligger allerede på enheten, så det som mangler er selve appfilene.

## Funn

| # | Funn | Hvor |
|---|---|---|
| 1 | Ingen service worker eller webmanifest. | søk i `src/`, `public/` |
| 2 | Gjestens PDF ligger i IndexedDB, telling og posisjon i `localStorage`. | `src/client/storage.ts` |
| 3 | `/les/` uten parametere bruker bare lokale data. Virker offline hvis HTML, JS, CSS og pdf.js ligger i cache. | `Reader.tsx` `loadSource` |
| 4 | Forsiden venter på `/api/me`. Offline gir feilen `null`, altså gjestevisning med «Fortsett på …». Riktig for gjest, feil for innlogget (QA 1b). | `Home.tsx`, `api.ts` `useMe` |
| 5 | Strikketøy og kontooppskrifter henter data og PDF fra `/api/*`. Offline gir de «Åpne en oppskrift», som er misvisende. | `Reader.tsx` `loadSource` |
| 6 | `fetchPatternBytes` fanger ikke nettfeil, så brukeren kan få nettleserens engelske feiltekst. | `Reader.tsx:27` |
| 7 | pdf.js henter tegnkart, fonter og wasm først ved behov. En PDF som trenger dem, kan tegnes feil offline hvis de ikke er cachet. | `PdfView.tsx` |
| 8 | CSP har `default-src 'self'` og `worker-src 'self' blob:`. Det tillater egen `/sw.js` og manifest. Registreringen må ligge i et skript fra eget domene (eller et Astro-behandlet `<script>` som får hash). | `astro.config.mjs` |
| 9 | Sidene er statiske, med inline-skript og `<meta>`-CSP. HTML-en kan caches som den er, så lenge HTML og `/_astro/`-filer kommer fra **samme bygg**. | `dist/client/les/index.html` |
| 10 | `dist/` er et eksisterende bygg, og jeg vet ikke om det er laget etter de siste endringene. Fillisten må genereres av hvert bygg, ikke skrives for hånd. | `dist/` |
| 11 | Mappa har ikke `.git`. Det finnes ingen måte å angre på før første commit. | rot |

## Plan for Byggeren

**0. Først:** `git init` og commit, kjør `check`, `test`, `build`, `e2e`. Dagens usjekkede endringer må være grønne før noe nytt legges på.

**1. Generer service workeren ved bygging.** En liten Astro-integrasjon (samme mønster som `scripts/test-login-flag.mjs`) som i `astro:build:done` lister filene i klientmappa og skriver `sw.js` med filliste og versjon (hash av innholdet).

Hvorfor ikke `@vite-pwa/astro`: jeg fant ingen bekreftet støtte for Astro 7, og behovet er lite.

**2. Hva som caches**

| Innhold | Strategi |
|---|---|
| `/`, `/les/`, CSS, JS, pdf-worker, favicon | Hentes ved installasjon |
| `/pdfjs/standard_fonts/` og `/pdfjs/wasm/` | Hentes ved installasjon (mål størrelsen først) |
| `/pdfjs/cmaps/` | Caches ved første bruk |
| Andre sider (navigasjon) | Nett først, ellers `/offline/` |
| `/api/*`, ikke-GET, andre domener | **Aldri** i service workeren |

`/api/*` holdes utenfor så private data og PDF-er ikke havner i en cache som overlever utlogging.

**3. Regler**
- Navigasjon til `/les/?…` skal treffe cachet `/les/` (`ignoreSearch`).
- Cache den endelige URL-en (`/les/`, med skråstrek). Cloudflare omdirigerer som standard mellom varianter ([HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling)), og et omdirigert svar kan ikke brukes på navigasjon.
- Ny versjon tar over ved neste åpning. Ikke `skipWaiting`, ellers kan en åpen leser få filer fra to bygg.
- Slett gamle cacher i `activate`.
- `/sw.js` skal ikke langtidscaches (sjekk headeren i bygget).

**4. Sider og tekst**
- Ny `/offline/`: «Du er uten nett. Oppskriften du har på enheten, virker fortsatt.» Knapp til `/les/` og «Prøv igjen». Følg `tokens.css` (lys, varm).
- `Reader.tsx`: ved nettfeil (status 0) for `?strikketoy=` / `?oppskrift=`, vis «Ingen nett» med «Prøv igjen», ikke filvelgeren. Fang også nettfeil i `fetchPatternBytes`. Gjøres sammen med QA 1b.

**5. Manifest** (`manifest.webmanifest`, `display: standalone`, ikoner 192 og 512 px). Ikonene må lages fra `favicon.svg`. Manifestet trengs ikke for QA 1a, men for installering på hjemskjerm.

**6. Tester** (Playwright mot ferdig bygg, med `context.setOffline(true)`)
1. Besøk forsiden, åpne PDF, tell, gå offline, last `/les/` på nytt: side 1 tegnes og radtallet stemmer.
2. Offline kald åpning av `/`: «Fortsett på …» vises.
3. Offline `/konto/`: offline-siden vises.
4. `/api/*` finnes ikke i noen cache.
5. Eksisterende tester er grønne, uten CSP-brudd.

Manuelt: flymodus på ekte iPhone og Android. Til slutt oppdateres `QA.md`, `iso.md` (ny lagring på enheten) og `/personvern/`.

## Begrensninger

- Offline virker først **etter ett besøk med nett**.
- Safari kan slette lagret data etter sju dager uten bruk av siden. Det gjelder også service worker-registreringen. Apper på hjemskjermen ser ut til å telle for seg, men jeg fant ingen fersk offisiell bekreftelse ([WebKit-sak](https://bugs.webkit.org/show_bug.cgi?id=209501), [The Register](https://www.theregister.com/2020/03/26/apple_relax_were_not_totally/)). Ikke lov brukeren at filen ligger der for alltid.
- Innlogget offline lesing (egne strikketøy uten nett) er **ikke** med. Det krever lokal kopi av private PDF-er, opprydding ved utlogging og konfliktregler. Hører til P1.

## Til Trym

Ingenting her koster penger eller publiserer noe. Ett valg om omfang:

**Skal innloggede kunne lese strikketøyet uten nett før lansering?** Anbefaling: nei. Ta gjest + offline-beskjed nå (retter QA 1a), og la innlogget offline vente til strikkere har testet. PRD har offline lesing som P1, så dette tar bare en del av P1 tidlig.

Byggeren må startes med `knittingbysiri` som arbeidsmappe og med git og npm tillatt (se Lærdom i `wiki/index.md`).

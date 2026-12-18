# KnittingBySiri: PRD

Status: ferdig, 2026-12-07 (Produktsjefen). Grunnlag: [validering.md](validering.md) (GO med vilkår) og [mirofish.md](mirofish.md). Personvern og sikkerhet: [iso.md](iso.md).
Mappe: `C:\Users\trymr\Desktop\Prosjekter\knittingbysiri`. MVP (P0) er bygget. 2026-12-07 gikk check (0 feil), build, 41 Vitest-tester og 9 Playwright-tester gjennom etter at seks feil fra Testeren ble rettet (Byggeren). Ikke committet (ingen git-repo), ikke utrullet, ikke testet på ekte strikkere. *Korreksjon 2026-12-13: git-repo finnes siden 08.12 (`4d11611`, `1add01d`), se [index](index.md).*

Historikk: et tidligere forsøk som Expo-app (2026-12-06) finnes ikke lenger på disk. Dette er en nettside. Mørkt tema ble avvist.

## Problem

Strikkere har oppskrifter spredt som PDF-er, lenker og utskrifter. Mens de strikker, mister de plassen, og hendene er opptatt.

## Målgruppe

Hobbystrikkere som følger oppskrift på mobil eller nettbrett. Norsk først. Antagelse: ingen er intervjuet.

## Løsning

En norsk nettside der du åpner en oppskrift, teller rader på samme skjerm og finner igjen plassen neste gang. Verktøyet er hovedsaken, katalogen et lite tillegg.

## Kjernefunksjoner

Nummeret i parentes viser til Tryms bestilling.

### P0 (MVP), i byggerekkefølge
1. **Lesevisning med teller** (5, 3)
   - PDF med pdf.js, teller fast nederst på samme skjerm.
   - Stor +1-flate, −1 og angre. Skjermen holdes våken (Wake Lock, med beskjed hvis nettleseren ikke støtter det).
   - Husker side, zoom, posisjon og tellerstand.
   - Mønster: brukeren slår på «har diagram/mønster» og oppgir antall rader i rapporten. Viser totalrad og rapportrad (rad 3 av 8, 4. rapport). Radmarkør som flyttes for hånd. Ingen automatisk gjenkjenning.
2. **Prøv uten konto** (nytt, fra MiroFish): åpne en lokal PDF i lesevisningen. Filen sendes ikke til serveren. Tellerstand lagres i nettleseren.
3. **Konto og Mine oppskrifter** (2): last opp PDF, liste, søk på tittel, slett, last ned igjen.
4. **Oppskriftsdata** (4): pinnestørrelse, strikkefasthet, garnmengde, garntype, alternative garn. Brukeren fyller inn selv. Alle felt er valgfrie, og tomme felt vises som «ikke oppgitt». Alternative garn skrives inn for hånd; ingen automatiske forslag.
5. **Prosjektoversikt** (6): navn, oppskrift, status (planlagt, på pinnene, ferdig, lagt bort), rad X av Y, notater. Forsiden for innloggede.
6. **Katalog** (1): offentlige sider med tittel, designer, kilde-URL, lisens, lisens-URL og dato kontrollert. Kreditering vises. Start med de to kandidatene i validering.md, etter at hver er kontrollert. Færre er greit, oppdiktede er ikke det.
7. **Slette konto og eksportere data** (personvern).

### P1
Flere frie tellere, offline lesing (PWA), filter i katalogen, opplasting av flere filer, dempet kveldsvisning.

### P2
Garnlager.

## Brukerflyt

1. **Gjest:** forside → «Åpne en oppskrift» → velg PDF → lesevisning → tell. Tilbud om konto for å lagre.
2. **Ny bruker:** logg inn → last opp PDF → fyll inn det du vet om garn og pinner → «Start strikketøy» → lesevisning.
3. **Tilbake:** forside viser strikketøy på pinnene → ett trykk → samme side, zoom og rad.
4. **Katalog:** bla → oppskriftsside med lisens og kilde → åpne kilden.

## Regler

**Lisens.** Innhold hos oss: bare CC0, CC BY, CC BY-SA, offentlig eiendom eller skriftlig tillatelse. NC og ND utelates. For offentlig eiendom: opphavsperson død i 1955 eller tidligere (eller ukjent og klart utløpt), kontrollert per verk. Ingen skraping. Datamodellen skal gjøre det umulig å publisere en oppføring uten lisens og dato kontrollert.

**Opplastede PDF-er.** Private for eieren, ingen deling eller offentlige lenker. Server sjekker at filen faktisk er PDF. Forslag: maks 20 MB per fil og 200 MB per bruker (R2 sin gratiskvote er 10 GB).

## Stack

Astro + TypeScript, React-øyer til leser, teller og brukerdel, Cloudflare Workers med statiske filer, D1, privat R2-bøtte (bare via Worker med eierskapssjekk), pdf.js, Vitest og Playwright.

**Innlogging:** Better Auth på D1 med Google-innlogging og passnøkler. Ikke passord i MVP. Byggeren sjekker mot gjeldende dokumentasjon om en passnøkkel kan opprette ny konto, eller bare legges til en eksisterende. Google krever klientnøkler fra Trym. Lokalt brukes en testinnlogging som ikke kan være med i produksjonsbygget, og det skal testes.

**Bygges lokalt** med wrangler. Ingen konto, ingen kostnad og ingen utrulling uten Tryms ja. R2 må aktiveres gjennom en kasse før utrulling.

## Design

Les `AgentRunner\data\design.json` og kjør skillen `design-inspirasjon` FØR skjermene bygges. Retning: lys, varm, håndlaget. Start i `src/styles/tokens.css`.

| Fra design.json | Her |
|---|---|
| Mono-uppercase kickers, statuspiller med ca. 10 % fyll | Metadata og prosjektstatus (salvie, oker) |
| Hårstreker som forgrunn med alfa, kant framfor skygge | Alle kort og skiller |
| Ett fremhevet element per skjerm | Lesevisning: +1. Forside: aktivt strikketøy |
| `--hue`-mekanismen (Anime.js) | Valgfri egen farge per strikketøy |
| Mørk base, partikler, kantlys som følger markøren, retro 3D | Brukes ikke |

Rolig bevegelse, `prefers-reduced-motion` respekteres. Trykkflater minst 48 px, +1 vesentlig større. Kontrast minst WCAG AA. UI-tekst på norsk uten KI-floskler.

## Suksesskriterier

MVP er ferdig når:
- Gjest kan åpne en PDF og telle på 360 px bredde uten å logge inn.
- Etter omlasting er side, zoom og tellerstand tilbake.
- Bruker A får avslag på bruker B sin PDF, prosjekter og data (testet).
- Sletting av konto fjerner både rader i D1 og filer i R2 (testet).
- Hver katalogoppføring har lisens, kilde og dato.
- `npm run check`, `npm test` (må inneholde ekte tester) og `npm run build` går gjennom, og Playwright dekker opplasting og lesing på mobilbredde.

Etter test med tre til fem strikkere: minst tre fant plassen igjen dagen etter og vil bruke den på neste strikketøy. Dette er et forslag til terskel.

## Ikke-mål

Deling og salg av oppskrifter, sosialt innhold, automatisk lesing av diagrammer, KI-funksjoner, skraping, mobilapp i butikkene, betaling, andre språk enn norsk.

## Standarder

- **Testing:** Vitest for teller, rapportregning, tilgangskontroll og filkontroll. Playwright på mobilbredde (se over).
- **Cloudflare:** sikkerhetsheadere/CSP, Turnstile på innlogging og opplasting (testnøkler lokalt), rate limiting, secrets utenfor koden, WAF ved utrulling. `security-audit` før publisering.
- **BLA:** `npx bla-agents harden` på en **kopi** av ferdig bygg, rett før publisering. Verifiser at siden virker etterpå. Sjekk pakken før den kjøres (usikker kilde, mange like forks).
- **ISO 27001/27701:** [iso.md](iso.md) holdes oppdatert med det som faktisk bygges. 42001 gjelder ikke uten KI-funksjoner.
- **MiroFish:** gjort før bygging. Ny runde før P1 og før lansering.
- **Lansering:** PostHog og betaling utsettes. Krever Tryms ja.

## Åpent for Trym

Rene lenkeoppføringer i katalogen: ja eller nei? Anbefalt ja, i egen merket del. Bygges ikke før det er avgjort.

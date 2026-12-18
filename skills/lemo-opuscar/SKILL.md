---
name: lemo-opuscar
description: Lag en kort film helt i kode i en av de rundt 100 ferdige filmstilene i Lemo-Opuscar (akvarell, ukiyo-e, blueprint, lavpoly-øy, hvit 3D-modell, LiDAR, produkt-teardown, neonrør og flere). Bruk når brukeren ber om en film, forklaringsvideo eller promo i en navngitt visuell stil, eller vil ha et annet uttrykk enn Maideons egne fire motion graphics-stiler. Krever at Lemo-Opuscar er installert på maskinen.
---

# Lemo-Opuscar (filmstiler i kode)

Lemo-Opuscar er et bibliotek med filmstiler for Claude Code. Hver stil er en stilbeskrivelse pluss en demofilm laget i kode. Du velger stil, skriver et opplegg og bygger filmen med HTML/canvas, three.js eller Blender-Python, alt etter stilen. Flere av stilene er 3D.

Maideon har ikke bygd inn biblioteket. Stilbeskrivelsene har lisensen CC BY-NC 4.0, som ikke tillater at de legges i et kommersielt produkt. Brukeren må derfor ha installert det selv. Denne fila er Maideons egen veiviser og inneholder ingenting fra biblioteket.

## Når du bruker det

- Brukeren navngir en stil fra galleriet, eller ber om et tydelig håndlaget eller filmatisk uttrykk.
- Filmen er kort (typisk 30–60 sekunder) og skal lages uten opptak.
- Bruk Maideons `motion-graphics` i stedet når en av de fire innebygde stilene holder. Den krever ingenting ekstra.

## Sjekk først

1. Finn biblioteket: mappa `~/lemo-opuscar` (standard), eller en klone brukeren peker på. Den skal inneholde `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md` og `styles/`.
2. Finnes den ikke: stopp og si fra i rapporten at Lemo-Opuscar ikke er installert. Ikke klon eller installer på egen hånd. Brukeren installerer slik:
   ```
   claude plugin marketplace add lemomo-ai/lemo-opuscar
   claude plugin install lemo-opuscar@lemolab
   ```
   eller `git clone https://github.com/lemomo-ai/lemo-opuscar.git`.
3. Sjekk systemverktøyene biblioteket krever: Node 20+, ffmpeg 7+ og Python 3.11+. Mangler noe, meld det. Ikke installer systemprogramvare selv.

## Slik jobber du

1. Les `AGENTS.md` i biblioteket og følg rekkefølgen der: finn stilen, still spørsmålene dine i én runde, skriv opplegget, produser, lever.
2. Les stilens `styles/<stil>/STYLE.md` før du skriver en linje kode. Stilindeksen ligger i `styles/README.md`.
3. Legg prosjektet i en egen mappe i brukerens prosjekt, ikke inne i biblioteket.
4. Be biblioteket om stillbilder underveis og se på dem før du rendrer hele filmen.
5. Lever filmen sammen med en kreditering av tredjepartsmateriale du har brukt (musikk, kart, fonter).

## Regler

- Filmer laget med biblioteket er brukerens egne, også kommersielle, og trenger ingen kreditering av Lemo-Opuscar.
- Kopier ikke `STYLE.md`-filer eller andre tekster fra biblioteket inn i Maideon, i andre repoer eller i offentlige leveranser. De kan ligge i prosjektfilene som følger den ene filmen.
- Figuren Clawd og andres logoer og grensesnitt som vises i demofilmene er ikke lisensiert. Bruk dem ikke.
- Stiler merket ✦ trenger en bildegenerator brukeren selv har. Stemme og musikk er egne tillegg som lastes ned ved behov. Spør før du henter dem.
- Oppsettskriptet i pluginen kloner og oppdaterer biblioteket fra GitHub og installerer pakker. Kjør det bare når brukeren har bedt om installasjon.

## Rapport

Si hvilken stil du brukte, hvor filmen ligger, hva som ble lastet ned, og hva som eventuelt mangler (bibliotek, systemverktøy, bildegenerator).

---
name: archify
description: Lager validerte arkitektur-, flyt-, sekvens-, dataflyt-, tilstands-, ERD-, klasse-, tre-, tidslinje- og fossefallsdiagrammer som selvstendige HTML-filer med Archify, et eget Node-program. Bruk når et system, en API-flyt, et dataskjema eller en prosess skal tegnes og kontrolleres maskinelt, eller når en kodebase skal få en arkitekturdiagnose. Programmet må være installert på forhånd; er det ikke det, sier du fra og bruker en annen diagram-skill.
---

# Archify («arkitekten»)

Archify er et kommandolinjeprogram i Node pakket som en skill. Agenten skriver en JSON-beskrivelse av diagrammet, og programmet validerer den, tegner den og sjekker resultatet i en ekte nettleser. Maideon har ikke programmet innebygd (pakka er på rundt 24 MB). Denne fila forklarer bruken når det allerede er på plass.

## Sjekk først om det er tilgjengelig

1. Finn mappa der Archify er installert (den inneholder `bin/archify.mjs`, `schemas/` og `examples/`). Vanlige steder er `~/.claude/skills/archify/` og `.claude/skills/archify/` i prosjektet.
2. Kjør `node <archify>/bin/archify.mjs doctor`. Den sier om oppsettet virker.
3. Finner du ikke programmet: ikke installer noe selv. Skriv i rapporten at Archify ikke er koblet til, og lag diagrammet med `diagram-design` i stedet.

## Arbeidsgang

1. Velg type: `architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline` eller `waterfall`. Er du i tvil: `node <archify>/bin/archify.mjs guide "<beskrivelse>" --json`.
2. Les skjemaet i `schemas/<type>.schema.json` og ett eksempel i `examples/`. Eksemplene viser form, ikke fakta.
3. Skriv `candidate.json` i en egen mappe, `.archify/<type>-<navn>-<tidsstempel>/`. For arkitektur: bruk `"layout": {"mode": "auto"}` og la programmet plassere boksene.
4. Lever med ett kall:
   `node <archify>/bin/archify.mjs finalize <type> <candidate.json> <ut.html> --quality showcase --json`
   For diagram bygd på en ekte kodebase, legg til `--repo-root <rot>`.
5. Avslutningskode ulik 0 betyr at det ikke er levert. Les kvitteringen, rett det den peker på, og kjør `finalize` på nytt.

Arkitekturdiagnose av en kodebase: `node <archify>/bin/archify.mjs code-analysis prepare <rot> --out <mappe>`.

## Dette må du vite

- Krever Node.js 18 eller nyere. Nettlesersjekken og eksport til SVG trenger Chrome eller Chromium.
- `finalize` gjør et oppslag mot `archify.si` for å se etter ny versjon. Det sendes ikke prosjektdata, og ingenting installeres. Oppslaget slås av med miljøvariabelen `ARCHIFY_UPDATE_CHECK_DISABLED=1`. Oppdater aldri på eget initiativ.
- Den originale skillen kan skrive en linje i agentens globale regelfil (for eksempel `~/.claude/CLAUDE.md`) for å bytte «explainer»-modus. Gjør aldri det i Maideon.
- Merkevarelogoer i diagrammer er eiernes varemerker. Bruk dem bare for teknologi systemet faktisk bruker.

## Slik installerer brukeren det selv

Dette gjør brukeren, ikke du:

1. Kjør `npx -y skills@latest add https://archify.si --skill archify --agent claude-code --global --copy --yes`
2. Start økten på nytt.
3. Kontroller med `node ~/.claude/skills/archify/bin/archify.mjs doctor`.

Ingen konto eller API-nøkkel trengs.

## I rapporten

Lenk til HTML-fila med full sti. Si om de automatiske kontrollene besto, og om du faktisk har sett på resultatet. Si tydelig fra hvis Archify manglet og du brukte noe annet.

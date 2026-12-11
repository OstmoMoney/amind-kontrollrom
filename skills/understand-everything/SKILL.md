---
name: understand-everything
description: Forklarer en kodebase ved hjelp av Understand-Anything, et eget program som bygger en kunnskapsgraf over filer, funksjoner og avhengigheter og viser den i et lokalt dashbord. Bruk når noen skal lære seg en ukjent kodebase, trenger en onboarding-guide, eller vil se hva en endring berører. Programmet må være installert på forhånd; er det ikke det, sier du fra og forklarer koden på vanlig måte.
---

# Understand-Anything («læreren»)

Understand-Anything er et tillegg (plugin) til kodeagenter, ikke en ren tekst-skill. Det analyserer et prosjekt og skriver `knowledge-graph.json` i prosjektets datamappe (`.ua/`, eller `.understand-anything/` hvis den finnes fra før). Maideon har ikke programmet innebygd. Denne fila forklarer når og hvordan du bruker det hvis det allerede er på plass.

## Sjekk først om det er tilgjengelig

1. Finnes `.ua/knowledge-graph.json` eller `.understand-anything/knowledge-graph.json` i prosjektet? Da kan du lese grafen direkte og svare ut fra den.
2. Har økten kommandoen `/understand` (i Codex: `$understand`)? Da er tillegget installert.
3. Hvis ingen av delene stemmer: ikke installer noe selv. Skriv i rapporten at Understand-Anything ikke er koblet til, og forklar koden ved å lese den på vanlig måte.

## Kommandoer (når tillegget er installert)

- `/understand` analyserer hele kodebasen. Senere kjøringer er inkrementelle. `/understand src/frontend` avgrenser til en undermappe, `--full` tvinger full ny analyse, `--language <kode>` velger språk for forklaringene.
- `/understand-dashboard` åpner det interaktive dashbordet lokalt.
- `/understand-chat <spørsmål>` svarer på spørsmål ut fra grafen.
- `/understand-explain <fil eller funksjon>` går i dybden på én del.
- `/understand-onboard` lager en onboarding-guide for nye på laget.
- `/understand-diff` viser hva de gjeldende endringene berører.
- `/understand-domain` henter ut forretningsdomener og flyter.
- `/understand-knowledge <mappe>` lager graf av en markdown-wiki.

## Dette må du vite før du kjører noe

- Første `/understand` leser hele kodebasen og kan bruke svært mange tokens på store prosjekter. Si fra til brukeren før du starter, og foreslå en undermappe hvis prosjektet er stort.
- Første kjøring bygger tillegget med `pnpm install`. Det krever Node.js 22 eller nyere og pnpm 10 eller nyere, og nett.
- `/understand --auto-update` legger inn automatisk oppdatering ved commit. Slå det bare på når brukeren ber om det.
- Datamappa (`.ua/`) inneholder sammendrag av koden. Spør brukeren om den skal sjekkes inn eller legges i `.gitignore`.

## Slik installerer brukeren det selv

Dette gjør brukeren, ikke du:

1. I Claude Code: `/plugin marketplace add Egonex-AI/Understand-Anything`
2. Deretter: `/plugin install understand-anything`
3. Start økten på nytt og kjør `/understand`.

Ingen konto eller API-nøkkel trengs. Analysen bruker modellen agenten allerede kjører på.

## I rapporten

Skriv alltid om du brukte grafen, eller om Understand-Anything manglet og du leste koden direkte. Ikke påstå at en analyse er kjørt når den ikke er det.

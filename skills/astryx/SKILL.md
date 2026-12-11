---
name: astryx
description: Bygg React-grensesnitt med Astryx, Metas åpne designsystem (150+ komponenter, temaer, sidemaler og en CLI laget for agenter). Bruk når prosjektet allerede har @astryxdesign-pakker, når brukeren ber om Astryx, eller når et nytt React 19-prosjekt trenger et ferdig komponentbibliotek og ikke har valgt et annet. Legges inn som vanlig npm-avhengighet i prosjektet; ingen konto, ingenting installeres på maskinen.
---

# Astryx (designsystem fra Meta)

Astryx er et komponentbibliotek for React 19+ med egen CLI. CLI-en svarer på spørsmål om komponenter, maler og temaer, slik at du ikke trenger å lese pakkefilene. Lisensen er MIT og det trengs ingen konto.

## Når du bruker det

- Prosjektet har `@astryxdesign/core` i `package.json`: bruk Astryx, og følg Astryx-teksten prosjektet selv har i `AGENTS.md` eller `CLAUDE.md`.
- Nytt React-prosjekt uten valgt UI-bibliotek: Astryx er et godt valg når siden er app-preget (tabeller, skjemaer, dashbord).
- Eksisterende app med et annet UI-bibliotek: behold det som er der. Bytt bare hvis brukeren ber om Astryx.
- Ikke React, eller React under versjon 19: Astryx passer ikke. Si fra og bruk designskillene i Maideon.

## Oppsett i prosjektet

Installer alltid i prosjektmappa, aldri globalt (`npm i -g` endrer brukerens maskin og legger tekst i agentoppsettet deres).

```bash
npm install @astryxdesign/core @astryxdesign/theme-neutral @stylexjs/stylex
npm install -D @astryxdesign/cli
npx astryx init
```

`init` stiller ingen spørsmål. Den skriver ut oppsettsstegene (stilark og tema) og legger en Astryx-veiledning i prosjektets `AGENTS.md`/`CLAUDE.md`. Si i rapporten at de filene ble endret. Har prosjektet allerede `core`, legg til `cli` i samme versjon.

## Arbeidsflyt: start alltid fra en mal

1. `npx astryx build "<hva siden skal brukes til>"` peker ut malen du skal starte fra og hva den mangler.
2. `npx astryx template <navn> <sti>` legger malen inn. Behold ramme, avstand og polstring. Bytt ut innholdet.
3. `npx astryx component <Navn>` før du bruker en komponent, for å lese propsene. `npx astryx search '<behov>'` og `npx astryx docs <tema>` for alt annet.

Navn i Astryx avviker fra andre biblioteker: knapper, merker og faner tar teksten i `label` (Text, Heading og Link tar children), boolske props starter med `is` eller `has`, og alle inndatafelt tar `value` og `onChange`.

## Før du leverer

- Les hver fil på nytt. Bytt rå `<div>`/`<span>`, importert CSS og hardkodede farger eller px-verdier med en komponent eller et token.
- Bygg prosjektet og lever bygget, ikke en beskrivelse av det.
- Bruk Maideons designskills (`impeccable`, `hallmark`, `taste-skill`) til å vurdere resultatet. Astryx gir byggeklossene, ikke smaken.

## Rapporter

Si hvilke pakker og versjoner du la til, at `astryx init` endret `AGENTS.md`/`CLAUDE.md`, og hvilken mal siden bygger på.

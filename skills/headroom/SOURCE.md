# Kilde: headroom

- **Kilde:** https://github.com/headroomlabs-ai/headroom (https://github.com/chopratejas/headroom videresender hit)
- **Commit:** b3efcc954d55287763bdae3a826624ae883e7d95
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0, Copyright 2025 Headroom Contributors.
- **Type:** bibliotek (Python og npm), proxy, MCP-server og innpakking av kodeagenter.
- **Kopiert:** ingenting. `SKILL.md` er skrevet av Maideon med egne ord. Kommandoer og miljøvariabler er sjekket mot `README.md` og `skills/headroom/SKILL.md` i commiten over.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest i sin helhet: `skills/headroom/SKILL.md` (70 linjer) og delene «Start here», «What it does» og «Telemetry» i `README.md`. Kildekoden (Python og Rust, 121 MB) er ikke gjennomgått.
- Anonym telemetri er på som standard. Den sender komprimeringstall, leverandør- og modell-ID, operativsystem og arkitektur, ifølge README ikke innhold. Maideons skill ber agenten slå den av.
- `headroom wrap <agent>` og proxyen legger seg mellom agenten og modellen, og `headroom learn` skriver til `CLAUDE.md`-filer. Det er ikke bygd inn, og skillet forbyr agenten å sette det opp.
- Oppstrøms-skillet er ryddig, men er ikke kopiert, fordi det også anbefaler `headroom wrap claude` og ikke slår av telemetri.

## Utelatt

- Hele repoet. Pakka hentes fra PyPI eller npm i prosjektet som bygges.

## Under-skills

- Ingen. Bare `SKILL.md` i rota.

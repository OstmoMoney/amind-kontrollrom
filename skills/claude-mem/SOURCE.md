# Kilde: claude-mem

- **Kilde:** https://github.com/thedotmack/claude-mem
- **Commit:** d29bfbbadd2b78a901b95b6b0ff1fe184c3b8a85 (2026-12-10)
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0, Copyright 2026 Alex Newman.
- **Type:** program (plugin med hooks, lokal bakgrunnstjeneste på Bun, SQLite- og Chroma-database). Ingenting er kopiert. `SKILL.md` er skrevet av Maideon med egne ord, og verktøynavn og kommandoer er sjekket mot oppstrøms `README.md` og `plugin/skills/mem-search/SKILL.md`.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD (bare teksten; programmet er ikke bygd inn)

- Lest i sin helhet: `plugin/skills/make-plan`, `do`, `handoff`, `what-the`, `learn-codebase` og første del av `mem-search`. Lest i utdrag: `README.md`. Kildekoden (`src/`, 98 MB repo) og de øvrige skillene er ikke gjennomgått.
- Programmet fanger opp all verktøybruk i hver økt og sender den til en KI-modell for komprimering. Anonym bruksstatistikk er på som standard (`npx claude-mem telemetry disable` slår den av). Skysynk til cmem.ai er valgfri.
- Installasjonen registrerer hooks, installerer Bun og `uv` og starter en tjeneste. Derfor er det valgfritt og ikke bygd inn.
- Av de 31 skillene i `plugin/skills/` trenger de fleste tjenesten, eller de er vedlikeholdsverktøy for claude-mem-repoet selv. Noen få er rene tekst-skills uten avhengighet til minnet (blant dem `make-plan`, `do`, `pathfinder`, `learn-codebase`, `what-the`). De er ikke tatt inn, fordi de ikke har med minne å gjøre og overlapper med `superpowers`.

## Utelatt

- Alt: `src/`, `plugin/` (hooks, skills, bygd tjeneste), `scripts/`, `install/`, `docs/`, integrasjonsmappene, `.git`.

## Under-skills

- Ingen. Bare `SKILL.md` i rota.

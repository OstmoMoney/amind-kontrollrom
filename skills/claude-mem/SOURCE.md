# Kilde: claude-mem

- **Kilde:** https://github.com/thedotmack/claude-mem
- **Commit:** d29bfbbadd2b78a901b95b6b0ff1fe184c3b8a85 (2026-12-10)
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0, Copyright 2026 Alex Newman. `LICENSE` ligger uendret i mappa.
- **Type:** program (plugin med hooks, lokal bakgrunnstjeneste på Bun, SQLite- og Chroma-database) med 31 skills. Programmet er ikke bygd inn.
- **Kopiert:** `plugin/skills/pathfinder/SKILL.md` uendret som `pathfinder/SKILL.md`. `SKILL.md` i rota er skrevet av Maideon med egne ord, og verktøynavn og kommandoer er sjekket mot oppstrøms `README.md` og `plugin/skills/mem-search/SKILL.md`.

## Tekst-skillene vurdert mot superpowers

Fem skills i `plugin/skills/` er ren tekst uten avhengighet til minnet:

- `pathfinder`: **tatt inn.** Kartlegger kodebasen i flytdiagrammer per funksjon, finner dupliserte løsninger og foreslår én samlet arkitektur før en refaktorering. Ingenting i `superpowers` eller `ponytail` gjør dette. Det viser til `/make-plan` og `/do`; i Maideon brukes `superpowers/writing-plans` og `superpowers/executing-plans`.
- `make-plan`: ikke tatt inn. Samme jobb som `superpowers/writing-plans`.
- `do`: ikke tatt inn. Samme jobb som `superpowers/executing-plans` og `subagent-driven-development`, og det committer og pusher etter hver fase uten å spørre.
- `learn-codebase`: ikke tatt inn. Ber agenten lese hver eneste kildefil uansett størrelse og ber den som vurderer skillet la være å advare om kostnaden. `understand-everything` dekker behovet.
- `what-the`: ikke tatt inn. Én setning («forklar hvem, hva, hvor, hvorfor og når»), tilfører ingenting.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD (bare teksten; programmet er ikke bygd inn)

- Lest i sin helhet: `pathfinder`, `do`, `learn-codebase`, `what-the`, de første 70 linjene av `make-plan`, og fra forrige gjennomgang `handoff` og første del av `mem-search`. Lest i utdrag: `README.md`. Kildekoden (`src/`, 131 MB repo) og de øvrige skillene er ikke gjennomgått.
- `pathfinder` er ren markdown uten skript eller nettverkskall, og uten skjulte unicode-tegn. Det skriver en mappe `PATHFINDER-<dato>/` i prosjektet og starter flere subagenter, så det bruker en del tokens på store kodebaser.
- Programmet fanger opp all verktøybruk i hver økt og sender den til en KI-modell for komprimering. Anonym bruksstatistikk er på som standard (`npx claude-mem telemetry disable` slår den av). Skysynk til cmem.ai er valgfri.
- Installasjonen registrerer hooks, installerer Bun og `uv` og starter en tjeneste. Derfor er det valgfritt og ikke bygd inn.

## Utelatt

- `src/`, hooks, bygd tjeneste, `scripts/`, `install/`, `docs/`, integrasjonsmappene, `.git` og de 30 andre skillene.

## Under-skills

- `SKILL.md` i rota: søk i minnet fra tidligere økter når claude-mem allerede er installert.
- `pathfinder`: arkitekturkartlegging og duplikatjakt før en refaktorering. Virker uten claude-mem.

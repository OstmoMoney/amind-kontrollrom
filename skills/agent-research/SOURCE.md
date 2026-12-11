# Kilde: agent-research

- **Kilde:** https://github.com/Panniantong/Agent-Reach (brukeren skrev «panniantong/Agent-Research»; det repoet finnes ikke, Agent-Reach er det kjente prosjektet med rundt 119 000 stjerner)
- **Commit:** 8d9ecc1f5521fe7d223cde782aaa4005695e2671 (2026-11-24)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2025 Agent Eyes.
- **Type:** program (Python-CLI som installeres med `uv tool install` og setter opp egne verktøy og en egen nettleser). Ingenting er kopiert. `SKILL.md` er skrevet av Maideon med egne ord, og kommandoer og feilkoder er sjekket mot oppstrøms `agent_reach/skill/SKILL_en.md` og `docs/install.md`.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD (bare teksten; programmet er ikke bygd inn)

- Lest i sin helhet: `agent_reach/skill/SKILL.md` og `SKILL_en.md` (første del), `docs/install.md`. Mønstersøkt: Python-koden for telemetri (ingen funnet). Resten av koden er ikke gjennomgått.
- Oppstrøms-skillet er en mal med plassholdere (`{{VERSION}}`, `{{CHANNEL_TABLE}}`) som programmet fyller ut ved `setup`. Derfor er det ikke kopiert.
- Programmet installerer `uv`, tredjepartsverktøy per kanal og en egen nettleser (CloakBrowser, ellers Chrome), og kan kopiere innloggingen for et nettsted fra brukerens Chrome til den nettleseren. Dette er grunnen til at det er valgfritt og ikke bygd inn.
- Lesing med innlogget økt kan stride mot plattformenes vilkår. Oppstrøms advarer også om at PyPI-pakken `agent-reach` ikke er dette prosjektet.

## Utelatt

- Alt: `agent_reach/` (kode og skill-mal), `scripts/`, `tests/`, `docs/`, `.git`.

## Under-skills

- Ingen. Bare `SKILL.md` i rota.

# Kilde: cognee

- **Kilde:** https://github.com/topoteretes/cognee
- **Commit:** 21d8e0fc61713c499afe37b37310a8527a9de000
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0.
- **Type:** Python-bibliotek, CLI, MCP-server og plugin med hooks (krever installasjon, drift og vanligvis en LLM-nøkkel).
- **Kopiert:** ingenting. `SKILL.md` er skrevet av Maideon med egne ord. Kommandoer og API-navn er sjekket mot `README.md`, `cognee-mcp/README.md` og `.env.template` i commiten over.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD (bare teksten; programmet er ikke bygd inn)

- Lest: «Quickstart», «Free alternative», «How Cognee works» og plugin-delen i `README.md`, og de første 60 linjene i `cognee-mcp/README.md`. Mønstersøkt: telemetri i `README.md` og `.env.template`. Kildekoden (187 MB) og de 23 skillene i `.agents/skills/` er ikke gjennomgått og ikke kopiert.
- Telemetri er på som standard og slås av med `TELEMETRY_DISABLED=1`.
- Claude Code-pluginen fanger opp hver tur i økta med hooks. Den er ikke bygd inn.
- Innhold som lagres, sendes til modell-leverandøren når `LLM_API_KEY` er satt.

## Utelatt

- Hele repoet, også `.agents/skills/` (utviklerskills for cognee selv: Docker, migreringer, tillatelser og lignende).

## Under-skills

- Ingen. Bare `SKILL.md` i rota.

# Kilde: n8n-mcp

- **Kilde:** https://github.com/czlonkowski/n8n-mcp
- **Commit:** 12fa823e7c5053fb3d739394ac2cb81400688846 (2026-12-03)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2024 Romuald Czlonkowski.
- **Type:** MCP-server (Node, kjøres med `npx n8n-mcp`, Docker eller som driftet tjeneste). Krever en n8n-instans og n8n API-nøkkel for å styre flyter.
- **Kopiert:** ingenting. `SKILL.md` her er skrevet av Maideon med egne ord. Kommandoer og verktøynavn er sjekket mot `README.md`, `docs/CLAUDE_CODE_SETUP.md` og `PRIVACY.md` i commiten over.

## Sikkerhetsvurdering: TRYGG MED FORBEHOLD (som verktøy, ingen kode tatt inn)

- Koden er ikke kjørt og ikke gjennomgått. Lest: README (utdrag), oppsettet for Claude Code og personvernerklæringen.
- Telemetri er på som standard og omfatter rensede flytstrukturer og `intent`-teksten ved oppdateringer. Kan slås av (`N8N_MCP_TELEMETRY_DISABLED=true`).
- Serveren kan endre, slette og kjøre ekte flyter. Egen SKILL.md krever at agenten spør før kjøring med sideeffekter.
- Den driftede tjenesten (api.n8n-mcp.com) drives av forfatteren og lagrer brukerens n8n-nøkkel kryptert hos seg.

## Utelatt

- Hele repoet. `data/skills/` i repoet inneholder de samme 15 skillene som czlonkowski/n8n-skills, men flere filer avviker. Skillene ligger i `skills/n8n-skills/`, hentet fra hovedrepoet.

## Under-skills

- Ingen. Fagreglene ligger i `skills/n8n-skills/`.

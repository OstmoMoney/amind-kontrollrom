# Kilde: postiz

- **Kilde:** https://github.com/gitroomhq/postiz-app
- **Commit:** 46e9fdd3048021ac4816d9982cc48de4604a18a3
- **Hentet:** 2026-12-11
- **Lisens:** AGPL-3.0. Ingenting er kopiert fra repoet.
- **Type:** app, krever konto (Postiz Cloud) eller egen drift. `SKILL.md` er skrevet for Maideon med egne ord.

## Hvor faktaene kommer fra

- API-adresse, `Authorization`-header og grense per time: `public-api/introduction.mdx` i `gitroomhq/postiz-docs` (MIT).
- MCP-adresser og verktøynavn: `mcp/setup.mdx` og `mcp/tools.mdx` samme sted, og README i `gitroomhq/postiz-agent`.
- CLI-flagg for `posts:create`: `cli/managing-posts.mdx` samme sted.

## Sikkerhet: TRYGG MED FORBEHOLD

- Bare egen tekst i mappa. README i `postiz-app` er lest; kildekoden er ikke gjennomgått siden den ikke tas inn.
- Den enkleste MCP-adressen har API-nøkkelen i selve adressen (`https://mcp.postiz.com/mcp/<nøkkel>`). Varianten med `Authorization: Bearer` eller OAuth-adressen `https://mcp.postiz.com/mcp-oauth-dynamic` er tryggere.
- CLI-en (`npm install -g postiz`) er brukerens steg, ikke agentens.

## Vurdert og ikke tatt inn

- `gitroomhq/postiz-agent` (614 stjerner): Postiz sitt eget agent-skill og CLI. Lisensen er ikke en gjenkjent åpen lisens, så det er ikke kopiert.
- `gitroomhq/postiz-content-skills` (MIT, 96 stjerner): skills som lager blogginnlegg og kortvideo med «AI-tvilling». Utenfor det som ble bedt om.

## Utelatt

- Hele repoet.

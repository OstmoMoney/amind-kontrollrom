# Kilde: context7

- **Kilde:** https://github.com/upstash/context7
- **Commit:** bd79dd99ee929d0dacd0265d69255c8955529b11 (2026-12-11)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2021 Upstash, Inc. `LICENSE` ligger uendret i mappa.
- **Type:** MCP-server og CLI mot en nettjeneste, med egne skills for agenter. Skillene er kopiert uendret fra oppstrøms `skills/`. `SKILL.md` i rota er skrevet av Maideon.
- **Kopiert:** 3 `SKILL.md` og 2 referansefiler (`context7-cli/references/docs.md` og `setup.md`).

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Alle fem kopierte filer er lest i sin helhet. Bare markdown, ingen skript, ingen skjulte tegn, ingen prompt injection. Skillene ber selv agenten la være å sende hemmeligheter i spørringer.
- Forbehold 1: skillene kjører `npx ctx7@latest`, som laster ned og kjører siste versjon av pakken fra npm ved hver bruk. Koden i CLI-en og serveren (`packages/`) er ikke gjennomgått.
- Forbehold 2: `context7-cli` nevner `npm install -g ctx7@latest`, `ctx7 setup` og `ctx7 login`, som endrer maskinen og agentoppsettet. Rot-`SKILL.md` sier at agenten ikke skal kjøre dem i Maideon.
- Forbehold 3: spørringene går til context7.com. `find-docs` har en bevisst pågående beskrivelse («bruk selv når du tror du vet svaret»), som kan gi flere oppslag enn nødvendig.

## Utelatt

- `packages/` (kildekoden til MCP-server, CLI og SDK), `plugins/` (plugin-pakker for Claude, Cursor, Codex og andre, med kopier av de samme skillene), `rules/`, `docs/`, `i18n/`, `public/`, `examples/`, `README.md`, `.git`.

## Under-skills

- `context7` (rota, Maideon): velger rute og setter Maideons regler.
- `find-docs`: dokumentasjonsoppslag med `npx ctx7@latest`, uten MCP.
- `context7-mcp`: det samme med MCP-verktøyene `resolve-library-id` og `query-docs`.
- `context7-cli`: oversikt over `ctx7`-kommandoene, med `references/docs.md` og `references/setup.md`.

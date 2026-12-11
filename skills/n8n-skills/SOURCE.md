# Kilde: n8n-skills

- **Kilde:** https://github.com/czlonkowski/n8n-skills
- **Commit:** f370a6c7085e52ed9749c53820ff495584ecfbf2 (2026-12-09)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2025 Romuald Członkowski. `LICENSE` ligger uendret i mappa. `NOTICES` og `NOTICES-APACHE-2.0.txt` er tatt med fordi repoet opplyser at deler er tilpasset fra n8n-io/skills (Apache-2.0). Det gjelder først og fremst hooks, som ikke er kopiert, og oppbygningen av ruter-skillet.
- **Type:** skill (15 skills, bare tekst og maler).
- **Kopiert:** 15 `SKILL.md`, 66 referansefiler (.md) og 6 malfiler under `n8n-self-hosting/assets/`. Innholdet er ikke endret. Oppstrøms `skills/<navn>/` ligger her som `<navn>/`.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Ingen prompt injection, nøkkelinnsamling, obfuskert kode eller skjulte unicode-tegn funnet. Lenkene går til docs.n8n.io, forfatterens egne sider og eksempeldomener.
- Skillene forutsetter MCP-serveren n8n-mcp (se `skills/n8n-mcp/`). Uten den er de bare fagkunnskap. Med den kan agenten endre, slette og kjøre ekte flyter; skillene ber selv agenten spørre brukeren før kjøring med sideeffekter.
- `n8n-self-hosting` lar agenten sette opp n8n på en server over SSH: installere Docker (get.docker.com), åpne brannmur, lage hemmeligheter og starte tjenester. Skal bare brukes når brukeren uttrykkelig ber om det og har gitt tilgang til serveren.
- `using-n8n-mcp-skills` omtaler PreToolUse-hooks. De finnes bare i oppstrøms plugin og er ikke tatt inn her.

Lest fullt: `using-n8n-mcp-skills/SKILL.md`, `n8n-self-hosting/SKILL.md`, `init-data.sh`, `Caddyfile`, variablene i `.env.*.example`. Mønstersøkt (installasjon, nettverkskall, verter, telemetri, nøkkelmønstre, skjulte tegn): de øvrige 13 `SKILL.md`, alle referansefilene og compose-filene.

## Utelatt

- `hooks/` (skript som kobles inn i Claude Code), `plugin.json`, `mcp.json` (peker til api.n8n-mcp.com), `build.sh`, `evaluations/` (tester), `docs/`, `README.md`, `CLAUDE.md`, `skills.png`, `.git`.

## Merk

- `n8n-self-hosting/assets/` har to filer som starter med punktum (`.env.single.example`, `.env.queue.example`). De inneholder bare plassholdere, ingen hemmeligheter, og er ikke ignorert av `.gitignore`.
- `init-data.sh` er et oppstartsskript for Postgres-containeren i kømodus. Det kjøres ikke av agenten lokalt.

## Under-skills

- `using-n8n-mcp-skills`: inngangen. Ruter til riktig skill og gir oversikt over alle n8n-mcp-verktøyene.
- `n8n-mcp-tools-expert`: valg og bruk av n8n-mcp-verktøyene, credentials, datatabeller, mapper, revisjon.
- `n8n-workflow-patterns`: arkitekturmønstre (webhook, HTTP API, database, AI-agent, tidsstyrt, batch).
- `n8n-node-configuration`: konfigurere noder ut fra levende skjema, avhengigheter mellom felter.
- `n8n-expression-syntax`: uttrykk i `{{ }}`, `$json`, `$node`, datamapping mellom noder.
- `n8n-validation-expert`: tolke valideringsfeil og advarsler, valideringssløyfa, autofiks.
- `n8n-code-javascript`: Code-noder i JavaScript.
- `n8n-code-python`: Code-noder i Python (bare når det er bedt om).
- `n8n-code-tool`: Custom Code Tool som en AI-agent kaller.
- `n8n-error-handling`: feilgrener, nye forsøk, 4xx/5xx-svar, stille feil.
- `n8n-binary-and-data`: filer, bilder, PDF-er og vedlegg i flyter.
- `n8n-subworkflows`: gjenbrukbare underflyter og Execute Workflow.
- `n8n-agents`: AI Agent-noden, verktøydesign, minne, RAG, menneskelig godkjenning.
- `n8n-multi-instance`: kontoer med flere n8n-instanser.
- `n8n-self-hosting`: drift av egen n8n på server (Docker Compose og Caddy), oppgradering og sikkerhetskopi.

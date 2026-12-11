# Kilde: google-analytics

- **Kilde:** https://github.com/googleanalytics/google-analytics-mcp
- **Commit:** 32503a91ba23fc53ce9bc3a4778e458d7156d362 (2026-12-07)
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0 (Google).
- **Type:** mcp, krever konto. Ingen kode er kopiert. `SKILL.md` er skrevet for Maideon med egne ord; verktøynavn og tilkoblingskommando er sjekket mot README.

## Sikkerhet: TRYGG MED FORBEHOLD

- Offisielt Google-prosjekt (3 959 stjerner), pakke `analytics-mcp` på PyPI. README er lest fullt; Python-koden er ikke gjennomgått siden den ikke tas inn.
- Serveren kjøres med `pipx run analytics-mcp`, altså lastes koden fra PyPI når brukeren kobler til. Det er brukerens steg, ikke agentens.
- Standard er bare lesing. Skriveverktøy krever `--allow-write` og omfanget `analytics.edit`.
- Påloggingsfila (Application Default Credentials) ligger på brukerens maskin, utenfor Maideon.

## Utelatt

- Hele repoet (server, Dockerfile, eksempler, tester). Repoet har ingen egne skill-filer for agenter; `skills-lock.json` peker bare til Googles ADK-skills for utviklerne.

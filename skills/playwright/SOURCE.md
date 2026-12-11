# Kilde: playwright

- **Kilde:** https://github.com/microsoft/playwright-mcp
- **Commit:** a01a6ab31664b05cae989d2037fa3aa373002f46 (2026-12-10), pakke `@playwright/mcp` 0.0.87
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0 (Microsoft Corporation)
- **Kopiert:** ingenting. `SKILL.md` er skrevet selv, i egne ord. Ingen kode eller tekst fra repoet ligger her.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Ingen tredjepartstekst i mappa, så ingen prompt injection å arve.
- `npx @playwright/mcp@latest` henter og kjører siste versjon fra npm ved hver kjøring. Vil dere ha forutsigbarhet, lås versjonen (for eksempel `@playwright/mcp@0.0.87`).
- Skillet lar agenten styre en ekte nettleser. Reglene i `SKILL.md` begrenser den til brukerens egen app, uten innlogging med ekte kontoer og uten innsending av skjemaer med virkning.
- Krever Node.js 20 eller nyere og nett ved første kjøring. Mangler nettleseren, lastes Chromium ned (`npx playwright install chromium`).

## Verifisert mot README

- Bekreftet i README: `npx @playwright/mcp@latest`, Node.js 20+, flaggene `--headless`, `--isolated`, `--browser`, `--output-dir`, og verktøynavnene som nevnes i `SKILL.md`.
- Ikke i dette repoets README: `npx playwright test` og `npx playwright install chromium`. De hører til Playwright Test (https://github.com/microsoft/playwright, også Apache-2.0) og er standardkommandoer der.
- README anbefaler selv CLI-varianten (https://github.com/microsoft/playwright-cli) for kodeagenter. Den er ikke vurdert her.

## Under-skills

- `playwright`: nettlesertest på forespørsel, enten via MCP-serveren eller via `npx playwright test`.

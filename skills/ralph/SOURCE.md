# Kilde: ralph

- **Kilde:** https://github.com/anthropics/claude-plugins-official (`plugins/ralph-loop/`). Pluginen het tidligere `ralph-wiggum`. Metoden er beskrevet av Geoffrey Huntley på https://ghuntley.com/ralph/
- **Commit:** 60e6c443233dcc096fe1b0f571d009689815ad92
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0 (pluginen). Ingenting er kopiert.
- **Type:** plugin med stop-hook og bash-skript. `SKILL.md` er skrevet av Maideon med egne ord og beskriver bare metoden.

## Sikkerhetskonklusjon: TRYGG

- `SKILL.md` her er ren tekst uten skript, nettverkskall eller installasjon.
- Lest i sin helhet oppstrøms: `README.md`, `commands/ralph-loop.md`, `commands/help.md`. Ikke gjennomgått: `hooks/stop-hook.sh` og `scripts/setup-ralph-loop.sh`, fordi de ikke brukes.
- Oppstrøms-pluginen registrerer en stop-hook som hindrer agenten i å avslutte og mater inn samme oppdrag på nytt, uten tak på antall runder hvis man ikke setter det. Det er ikke bygd inn. Maideons egen driver sender agenten videre, og skillet har tak på runder og regler for å stoppe.

## Utelatt

- Alt: hook, skript, kommandofiler og plugin-manifest.

## Under-skills

- Ingen. Bare `SKILL.md` i rota.

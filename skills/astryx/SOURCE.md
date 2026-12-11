# Kilde: astryx

- **Kilde:** https://github.com/meta/astryx (plugin-oppføringen https://claudemarketplaces.com/plugins/meta-astryx peker hit)
- **Commit:** b57b7472253c982b9acc7f3e8cd3a493e174ab16
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Meta Platforms, Inc.
- **Type:** bibliotek og CLI (npm-pakkene `@astryxdesign/core`, `@astryxdesign/cli`, temaer). Ikke et pluginmarked: repoet er Metas designsystem, og «markedet» i repoet inneholder én plugin med ett skill.
- **Kopiert:** ingenting. `SKILL.md` er skrevet av Maideon med egne ord. Kommandoene er sjekket mot `README.md` og `plugins/astryx/skills/astryx/SKILL.md` i commiten over.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest i sin helhet: `plugins/astryx/skills/astryx/SKILL.md`, `plugins/astryx/README.md`, `.claude-plugin/marketplace.json`, `packages/cli/scripts/postinstall.mjs` og «Getting Started» i `README.md`. Mønstersøkt: `packages/cli` etter telemetri og nettverksverter (ingen telemetri funnet; treffene på «telemetry» og `169.254.169.254` ligger i dokumentasjonssøk og tester). Resten av repoet (698 MB) er ikke gjennomgått.
- Oppstrøms-skillet ber agenten kjøre `npm i -g @astryxdesign/cli` hvis kommandoen mangler. Global installasjon skriver også et skill til `~/.agents/skills/`. Maideons skill bruker bare prosjektinstallasjon.
- `astryx init` skriver en veiledning inn i prosjektets `AGENTS.md`/`CLAUDE.md`. Skillet ber agenten si fra om det.
- `postinstall` i CLI-pakka skriver bare ut en påminnelse om `init`. Den gjør ingen nettverkskall.

## Utelatt

- Hele repoet. Pakkene hentes fra npm i prosjektet som bygges.

## Under-skills

- Ingen. Bare `SKILL.md` i rota.

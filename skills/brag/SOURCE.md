# Kilde: brag

- **Kilde:** https://github.com/latent-spaces/brag
- **Commit:** cb89b9f44309b0bf4e3cb89e685fadf80c7999ed (2026-10-01)
- **Lisens:** MIT, © 2026 Shunit Haviv Hakimi (se `LICENSE`).
- **Type:** innebygd. `SKILL.md` er brag-slim tilpasset Maideon og oversatt til norsk.

## Hva som er endret
- Maideon rendrer filmen selv (`lib/film.mjs`) med Chrome eller Edge og FFmpeg som alt er på maskinen. Agenten leverer én HTML-fil.
- Musikk og effekter lages av Maideon (`lib/filmaudio.mjs`). Originalens lydfiler (17 MB, CC BY 4.0) er ikke med.
- Filmskaperen kan bare skrive i filmens egen mappe, aldri i prosjektet.

# Kilde: mobile-agent-testers

- **Kilde:** https://github.com/pierridotite/mobile-agent-testers
- **Commit:** c402b903f4de83a4806afdc5cc90bd91250f1983
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Pierre Raffalli. `LICENSE` ligger uendret i mappa.
- **Type:** GitHub-malrepo med arbeidsflyter (kjører i brukerens eget repo på GitHub Actions) og ett agent-skill. Krever GitHub-konto og Claude-innlogging eller API-nøkkel som hemmelighet i repoet.
- **Kopiert:** `plugins/mobile-agent-testers/skills/setup/SKILL.md` uendret som `setup/SKILL.md` (lik `skills/mobile-agent-testers/SKILL.md` bortsett fra navnet). `SKILL.md` i rota er skrevet av Maideon med egne ord, og kommandoene er sjekket mot `README.md`.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest i sin helhet: `skills/mobile-agent-testers/SKILL.md` (119 linjer), `PRIVACY.md` og «Quick start» og «What it does» i `README.md`. Ikke gjennomgått: `setup.sh`, `setup.ps1`, arbeidsflytene og Python-skriptene. De kjører i brukerens repo, ikke i Maideon.
- Skillet har en tydelig regel om at agenten aldri leser, skriver ut eller ber om nøkler, og at brukeren kjører oppsettet selv.
- Ifølge `PRIVACY.md` samler prosjektet ingen data og har ingen server. Rapporter krypteres med brukerens offentlige nøkkel før opplasting.
- Forbehold: kjøringer koster modellbruk og eventuelt Actions-minutter, og et offentlig testrepo viser logger åpent. Skillet ber agenten si dette før første kjøring.

## Utelatt

- Alt annet: arbeidsflyter, `scripts/`, `setup.sh`, `setup.ps1`, `demo-app/`, `dashboard/`, `personas.json`, `briefs/`, `i18n/`, `assets/` (video og bilder), `tests/`, plugin-manifest. Brukeren får dem ved å lage repoet fra malen.

## Under-skills

- `setup`: oppstrøms veiledning for å sette opp testrepoet, peke det mot appen, velge personas, kjøre og gå gjennom funnene.

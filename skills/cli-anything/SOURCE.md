# Kilde: cli-anything

- **Kilde:** https://github.com/HKUDS/CLI-Anything
- **Commit:** 34f519533bc175d2fe287ab8316b0dd99bb9cc43 (2026-09-22)
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0, Copyright 2026 HKUDS CLI-Anything Team. `LICENSE` ligger uendret i mappa. Repoet har ingen `NOTICE`-fil.
- **Kopiert:** bare generator-delen, altså metoden for å bygge et CLI rundt et program. Innholdet er ikke endret, men filene er lagt i den mappestrukturen `SKILL.md` selv beskriver:
  - `SKILL.md` fra `codex-skill/SKILL.md`
  - `references/HARNESS.md`, `references/commands/*.md`, `references/guides/*.md` fra `cli-anything-plugin/`
  - `references/docs/PREVIEW_PROTOCOL.md` fra `docs/`
  - `scripts/repl_skin.py`, `scripts/preview_bundle.py`, `scripts/skill_generator.py`, `scripts/templates/SKILL.md.template` fra `cli-anything-plugin/`

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD (generator-delen)

- Ingen prompt injection, telemetri eller nøkkelinnsamling funnet i det som er kopiert. De tre Python-filene bruker bare standardbiblioteket og har ingen nettverkskall. De er maler agenten kopierer inn i CLI-et den bygger.
- Metoden innebærer at agenten kloner kildekoden til programmet det skal lages CLI for, skriver en Python-pakke og kjører `pip install -e .` og `pytest` lokalt. Det er selve formålet, men det er installasjon og kodekjøring på brukerens maskin.
- `SKILL.md` har en reserveregel: mangler `references/`, skal agenten laste ned metoden fra GitHub-repoet. Filene ligger her, så regelen slår ikke inn. Ikke slett `references/` uten å ta høyde for det.
- Tekstene nevner `cli-hub previews ...` og `npx skills add ...` som hint til sluttbrukere. `cli-hub` følger ikke med og skal ikke installeres av agenten.

## Utelatt, og hvorfor

- `cli-hub-meta-skill/SKILL.md` og `cli-hub-matrix/*/SKILL.md`: **USIKKER, ikke kopiert.** De ber agenten kjøre `pip install cli-anything-hub`, installere flere pip-pakker fra et register, og lese en «live catalog» fra `https://reeceyang.sgp1.cdn.digitaloceanspaces.com/SKILL.md`. Det er instruksjoner som kan endres utenfra etter at vi har sjekket dem. Denne delen blir bare en lenke.
- Ca. 60 ferdige program-CLI-er (`gimp/`, `blender/`, `mailchimp/` og så videre) med hver sin `SKILL.md`: ikke vurdert og ikke kopiert. De er Python-pakker som må installeres, og hører ikke hjemme som skill-tekst.
- `codex-skill/scripts/install.sh` og `install.ps1`, `cli-anything-plugin/scripts/setup-cli-anything.sh`, `verify-plugin.sh`, tester, `cursor-plugin/`, `opencode-commands/` (samme kommandotekster i annet format), README-filer, bilder, `.github/`.

## Under-skills

- `cli-anything`: bygg, utvid, test, valider eller list et CLI-skall («harness») rundt et GUI-program eller et kildekode-repo, slik at en agent kan styre programmet fra kommandolinja. Modusene er beskrevet i `references/commands/` (`cli-anything`, `refine`, `test`, `validate`, `list`).

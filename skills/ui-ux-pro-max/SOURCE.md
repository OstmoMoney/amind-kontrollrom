# Kilde: ui-ux-pro-max

- **Kilde:** https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- **Commit:** 95b29e8302d486bb41278b3e0d3602637d7e059a (2026-12-10), versjon 2.15.0
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2024 Next Level Builder. `LICENSE` ligger uendret i mappa.
- **Type:** skill (tekst, CSV-data og et lokalt søkeskript i Python).
- **Kopiert:** `SKILL.md`, `references/` (2 filer), `data/` (16 filer pluss 23 stack-filer) og fem skript i `scripts/`. Hentet fra `.claude/skills/ui-ux-pro-max/` oppstrøms. Innholdet er ikke endret. 2,5 MB, 48 filer.

## Sikkerhetskonklusjon: TRYGG

- Skriptene (`search.py`, `core.py`, `design_system.py`, `preview.py`, `reasoning_contract.py`) bruker bare Pythons standardbibliotek. Ingen nettverkskall, ingen underprosesser, ingen miljøvariabler utover `COLORTERM`. Importlistene er lest for alle fem; `search.py` (toppen) og lagringsdelen av `design_system.py` er lest, resten er mønstersøkt.
- Skriptet skriver bare når agenten ber om det (`--persist`, `--preview`): til `design-system/<prosjekt>/` under mappa som oppgis, og overskriver ikke uten `--force`. Prosjektnavn vaskes til et trygt mappenavn.
- `SKILL.md` er lest fullt. Den sier selv at skillen ikke installerer pakker og at søketreff er anbefalinger, ikke instrukser. Ingen prompt injection, ingen skjulte unicode-tegn (alle filer sjekket).
- CSV-dataene er mønstersøkt. De inneholder rammeverksråd som nevner `npx`-kommandoer (shadcn, Astro, Nuxt) som eksempler, ikke som noe agenten skal kjøre uoppfordret. Forhåndsvisningen (`preview.html`) laster skrifter fra Google Fonts når den åpnes.

## Krav

- Python 3 uten ekstra pakker. Finnes ikke Python, virker tabellene og `references/` fortsatt som lesestoff.

## Utelatt

- De seks andre skillene i repoet (`banner-design`, `brand`, `design`, `design-system`, `slides`, `ui-styling`, forfatter «claudekit»). `design` kaller Gemini og tre andre bildetjenester med API-nøkler, `ui-styling` kjører `npx shadcn` og har 5,7 MB skrifter og en egen Apache-lisensfil, `brand` og `design-system` kjører underprosesser. De ble ikke vurdert videre.
- `scripts/tests/` (0,5 MB), `scripts/validate_data.py` (bare for vedlikeholderen) og `data/phosphor-icons-upstream.json` (0,9 MB, brukes bare av valideringen).
- CLI-installasjonsprogrammet (`cli/`), nettsted, skjermbilder, README-filer, `.claude-plugin/`.

## Under-skills

- `ui-ux-pro-max`: søkbar designkunnskap (stiler, fargepaletter, skriftpar, UX-regler, ikoner, diagramtyper, 23 teknologistakker) og generering av et designsystem per prosjekt.

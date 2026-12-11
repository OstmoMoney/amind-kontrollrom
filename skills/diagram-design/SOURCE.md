# Kilde: diagram-design

- **Kilde:** https://github.com/cathrynlavery/diagram-design
- **Om navnet:** `cathrynlavery/diagramdesign` finnes ikke. Riktig repo er `cathrynlavery/diagram-design` (ca. 81 000 stjerner).
- **Commit:** 00d7c9184b119eb91205d659e19917bd97c5720e (2026-12-10), skill versjon 2.6
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2025 Cathryn Lavery. `LICENSE` og `THIRD_PARTY_LICENSES.md` ligger uendret i mappa (ikoner fra Tabler og Devicon under MIT, Simple Icons under CC0, skrifter under OFL lastes fra Google Fonts).
- **Type:** skill (tekst, HTML-maler og lokale Python-skript).
- **Kopiert:** `SKILL.md`, `references/` (76 filer), `scripts/` (9 av 11) og `assets/` (maler, ikongalleri og lys-varianten av hvert eksempel), hentet fra `skills/diagram-design/` oppstrøms. Innholdet er ikke endret. 3,5 MB, 188 filer.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest: de første 60 linjene av `SKILL.md`, avsnitt 13, alle linjer som nevner skript, installasjon eller nettadresser, toppen av `report_issue.py`, og `PRIVACY.md`. Resten av `SKILL.md`, `references/` og skriptene er mønstersøkt (importer, nettverk, underprosesser, skjulte unicode-tegn i alle filer). Ingen prompt injection, ingen telemetri. `PRIVACY.md` sier at det ikke finnes tjener, kontoer eller analyse.
- Skriptene som er med bruker bare Pythons standardbibliotek, bortsett fra `export_png.py` og `export_pdf.py` som trenger Playwright. Playwright er ikke installert av Maideon. Uten det virker tegning, `self_check.py`, `verify_geometry.py`, import fra Mermaid, draw.io, Excalidraw og PlantUML og eksport til SVG, men ikke PNG, PDF eller steget «render and look».
- Ferdige diagrammer laster skrifter fra Google Fonts når de åpnes.
- `SKILL.md` avsnitt 13 ber agenten melde feil til forfatterens GitHub-repo med `scripts/report_issue.py`. Skriptet er utelatt, så det steget feiler. Agenten skal ikke sende feilmeldinger ut på annen måte.
- Første gang i et prosjekt spør skillen om stilguiden skal tilpasses, og kan da hente merkevarefarger fra en nettside brukeren oppgir.

## Utelatt

- `scripts/report_issue.py` (sender saker til et eksternt repo via `gh`) og `scripts/mcp_server.py` (egen MCP-tjener, trengs ikke).
- 154 eksempelfiler: `example-*-dark.html` og `example-*-full.html` (2,7 MB). Lys-varianten av hvert eksempel og malene `template-dark.html` og `template-full.html` er med, så mørk og full variant kan fortsatt lages. Henvisninger i `references/` til de utelatte filene treffer ikke.
- Resten av repoet: `commands/`, `prompts/`, byggeskript og tester under rot-`scripts/`, CI, dokumentasjon, skjermbilder, plugin-manifester.

## Under-skills

- `diagram-design`: 54 diagramtyper som selvstendige HTML-filer med innebygd SVG, med egen stilguide, tilgjengelighetssjekk og geometrisjekk.

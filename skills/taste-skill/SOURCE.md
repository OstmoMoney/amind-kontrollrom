# Kilde: taste-skill

- **Kilde:** https://github.com/Leonxlnx/taste-skill
- **Commit:** 952435f63acece7d2fcb4b4d3c1786c1c43603e0 (2026-11-27), tasteskill 2.5.1
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Leonxlnx. `LICENSE` ligger uendret i mappa.
- **Type:** skill med byggesett: tekst, HTML/CSS/JS-maler og kontrollskript i Node. Skillens eget navn i frontmatter er `design-taste-frontend`.
- **Kopiert:** `SKILL.md`, `references/` (22 filer), `library/`, `scripts/` (12 filer) og `assets/` uten rasterbilder, hentet fra `skills/taste-skill/` oppstrøms. Innholdet er ikke endret. 6,0 MB, 551 filer.

## Størrelse: over grensen

- Mappa er 6,0 MB, altså det dobbelte av grensen på ca. 3 MB. Alle bilder er allerede fjernet (oppstrøms er 39 MB). Resten er maler og skript som henger sammen: `scripts/consistency.mjs` alene er 1,0 MB, `assets/` 4,0 MB.
- Vil dere ned mot 4,4 MB kan `assets/objects`, `assets/scenes` og `assets/effects` fjernes, men da kan skillen dele ut effekter som mangler på teknologisider. Det er ikke gjort.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- `SKILL.md` er lest fullt. Skriptene (2,1 MB kode) er bare mønstersøkt: nettverksverter, underprosesser, miljøvariabler, hjemmemappe, `eval`, skjulte unicode-tegn. Koden er lesbar og ikke obfuskert. Eneste skjulte tegn er en BOM først i `scripts/start.mjs`.
- Frontmatter i `SKILL.md` registrerer en Stop-hook som kjører `scripts/gate.mjs` med Node når økten avsluttes. I Maideon er den uvirksom fordi fila bare leses som tekst. Installeres mappa som en ekte Claude Code-skill, blir hooken aktiv.
- Skriptene starter Chrome, Edge eller Chromium uten vindu og serverer siden på `127.0.0.1`. `photos.mjs` søker og laster ned bilder fra Wikimedia Commons, `icons.mjs` henter ikoner fra jsDelivr og GitHub, `start.mjs` lenker til Google Fonts, og `consistency.mjs` åpner lenkene på siden for å sjekke dem. Ingen telemetri eller nøkkelinnsamling funnet.
- Krever Node 22 eller nyere og en Chromium-nettleser. Uten dem virker reglene som tekst, men sjekkene kan ikke kjøres.

## Utelatt

- Alle rasterbilder (151 filer, 26 MB: `assets/photos/img`, `assets/layout/img`, demobilder og stillbilder for effekter). Bildebiblioteket har dessuten lisenser utenfor lista vår: 274 under Unsplash-lisensen og 59 under CC BY-SA. Følge: `photos.mjs` finner ikke bibliotekbildene lokalt (direktesøk på Wikimedia virker fortsatt), heltemalene peker på bilder som mangler, og WebGL-effekter mangler stillbildet de faller tilbake på.
- `assets/icons/demo` og `assets/icons/demo.html` (4,7 MB, rundt 930 filer med merkevareikoner til demosiden). `icons.mjs` henter ikoner ved behov.
- `install.sh`, `tests/`, plugin-manifester, README, CHANGELOG, sponsorlogoer, eksempelbilder.

## Under-skills

- `taste-skill` (`design-taste-frontend`): bygger og kontrollerer firmasider etter faste regler for tekst, layout, bilder og bevegelse, med en avsluttende kontroll i nettleser.

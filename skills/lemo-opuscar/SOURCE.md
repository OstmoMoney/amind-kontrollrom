# Kilde: lemo-opuscar

- **Kilde:** https://github.com/lemomo-ai/lemo-opuscar (galleri: https://lemomo-ai.github.io/lemo-opuscar/)
- **Commit:** 439b98af08b04400f8fd8a8dd19cd773c0c96532 (2026-11-26)
- **Hentet:** 2026-12-18
- **Lisens:** Sammensatt. Koden er MIT. All markdown (stilbeskrivelsene, guidene og selve skillet) er CC BY-NC 4.0. Demofilmene er CC BY 4.0. `LICENSE` sier uttrykkelig at det å legge tekstene i et produkt eller en tjeneste krever egen kommersiell lisens (lemomo.studio@gmail.com). Ingenting er kopiert.
- **Type:** bibliotek og Claude Code-plugin (ca. 146 MB). `SKILL.md` her er skrevet av Maideon med egne ord og er en veiviser til et bibliotek brukeren selv har installert.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- `SKILL.md` her er ren tekst og ber agenten stoppe hvis biblioteket ikke er installert.
- Lest i sin helhet oppstrøms: `LICENSE`, `plugin/skills/lemo-opuscar/SKILL.md` og første del av `README.md`. Ikke gjennomgått: `plugin/skills/lemo-opuscar/scripts/setup.sh`, `core/`, `tools/` og de rundt 100 stilmappene.
- Oppstrøms-skillet henter og oppdaterer biblioteket fra GitHub ved bruk og installerer Node- og Python-pakker. Det er altså kode som lastes ned og kjøres utenfor Maideons kontroll. Derfor er det ikke bygd inn, og Maideons veiviser ber agenten ikke installere selv.
- Brukeren kan lage kommersielle filmer med biblioteket uten kreditering. Begrensningen gjelder å distribuere tekstene, ikke filmene.

## Utelatt

- Alt. Ingen filer fra repoet ligger i Maideon.

## Under-skills

- Ingen. Bare `SKILL.md` i rota.

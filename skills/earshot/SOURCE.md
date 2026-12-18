# Kilde: earshot

- **Kilde:** https://github.com/Leonxlnx/earshot (samme forfatter som `taste-skill`)
- **Commit:** 7a7f7c5c70d4a763a1eca4b3666af7c77e313f97 (2026-11-20)
- **Hentet:** 2026-12-18
- **Lisens:** MIT, Copyright (c) 2026 Leon Lin. `LICENSE` ligger uendret i mappa.
- **Type:** Python-verktøy med to skills. Skillene er kopiert uendret. Selve verktøyet (Python-pakken `earshot`, ca. 39 MB kode og data) er ikke kopiert og må installeres på maskinen.
- **Krever:** Python 3.10+ og `pip install "earshot @ git+https://github.com/Leonxlnx/earshot"` (ca. 350 MB med avhengigheter). ffmpeg for ogg, mp3 og video. Lytting (`describe`, `timeline`, `critique` m.fl.) krever i tillegg `earshot[listen]`, som laster ned to åpne modeller (ca. 1,1 GB, 2,2 GB på disk) første gang. Navnet `earshot` på PyPI er et annet prosjekt, så installer bare fra GitHub-adressen.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest i sin helhet: `real-sound/SKILL.md`, første del og oppsettdelen av `earshot/SKILL.md`, `commands/make.md` og `plugin.json`. Skriptene, malene og referansefilene i `real-sound` er mønstersøkt for nettverkskall, `subprocess`, `eval`/`exec`, nøkler og skjulte tegn. Selve Python-pakken er ikke gjennomgått.
- Ingen prompt injection, telemetri, nøkkelinnsamling eller obfuskert kode funnet. Ingen skjulte tegn.
- `real-sound` ber agenten laste ned lydopptak fra Freesound, Mixkit og Pixabay og kontrollere lisensen på hver fil. Det er nedlasting fra nettet inn i prosjektet. `audit.py --fetch` henter filer på nytt for å sammenligne dem. Skriptene starter `ffmpeg` og `ffprobe`.
- `earshot/SKILL.md` ber agenten installere pakken med `pip` hvis kommandoen mangler. I Maideon skal agenten i stedet si fra i rapporten.
- Valgfri Gemini-kritikk (`earshot llm`) bruker brukerens egen API-nøkkel og sender lyd til Google. Den er av som standard.

## Utelatt

- Python-pakken `earshot/` med data, `commands/` (to plugin-kommandoer), `.claude-plugin/`, `docs/`, `eval/`, `tests/`, `README.md`, `CHANGELOG.md`, `.git`. To referanser i skillene peker til `docs/launch-video-sound.md` og `docs/INTEGRATION.md` i repoet. De ligger ikke her.

## Under-skills

- `earshot`: lag lydeffekter fra en beskrivelse i ord (grensesnitt, foley, ambiens, spill, film), og «hør» lyd agenten ikke kan høre: beskriv, sammenlign, finn beste øyeblikk, og `timeline` som gir en sekund-for-sekund-beskrivelse av lydsporet i en film.
- `real-sound`: bygg et helt lydspor til en kodelaget video av ekte, lisensierte opptak: cue-liste fra bildet, innhenting med lisenskontroll, musikkredigering på taktstreker, miks, måling, kritikk, mastering, kreditering og sammenslåing med bildet.

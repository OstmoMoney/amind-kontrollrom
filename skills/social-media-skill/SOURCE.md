# Kilde: social-media-skill

- **Kilde:** https://github.com/charlie947/social-media-skills (oppgitt som `charlie947/social-media-skill`; riktig navn slutter på `-skills`)
- **Commit:** 10ca79c0ec0be0f7654d19cd4f0c86b6fa6ed23b (2026-10-18)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Charlie Hills. `LICENSE` ligger uendret i mappa.
- **Type:** skill (17 `SKILL.md` og 2 referansefiler, bare markdown). Innholdet er ikke endret. Oppstrøms `skills/<navn>/` ligger her som `<navn>/`.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Bare markdown, ingen skript. Ingen prompt injection, telemetri, nøkkelinnsamling eller skjulte unicode-tegn funnet. Hvert skill har en fast innledning som sier at agenten aldri skal skrive ut nøkler, aldri overta vedlikeholderens identitet, og at utkast ikke gir lov til å publisere.
- Forbehold 1: `reels-scripting` trenger `APIFY_API_TOKEN` og `GOOGLE_AI_API_KEY`, Node.js 18+ og npm-pakkene `apify-client` og `@google/generative-ai`, og ber agenten skrive og kjøre et lite Node-skript som laster ned en Reel og sender videoen til Gemini. Det koster penger hos leverandørene. Uten nøklene kan skillet brukes med en video eller et transkript brukeren selv legger ved.
- Forbehold 2: skillene skriver `about-me.md`, `voice.md` og `outputs/` i brukerens prosjekt. Det er meningen.
- Forbehold 3: de fleste skillene er skrevet for LinkedIn og forventer at `voice-builder` er kjørt først.
- Lest fullt: `post-writer` og første halvdel av `reels-scripting`. De øvrige 15 er mønstersøkt (nettverk, installasjon, nøkler, kodekjøring, skjulte tegn, lenker). Eneste lenker er reddit.com, x.com og én lnkd.in-lenke i eksempeltekst.

## Utelatt

- `README.md`, `VERSIONS.md`, `CONTRIBUTING.md`, `.claude-plugin/`, `assets/banner.svg`, `tests/`, `validate-skills.sh`.

## Under-skills

- `voice-builder`: bygger `about-me.md` og `voice.md` fra intervju og tekstprøver. Grunnlaget for resten.
- `newsletter-voice`: egne stemmeregler for nyhetsbrev.
- `profile-optimizer`: bygger om en LinkedIn-profil.
- `post-writer`: skriver LinkedIn-innlegg i brukerens stemme.
- `post-formatter`: formaterer et innlegg for LinkedIn.
- `post-scorer`: gir et innlegg poeng og forbedringsforslag.
- `hook-generator`: åpningslinjer.
- `content-matrix`: innholdsplan fra temaer og formater.
- `niche-research`: undersøker hva som virker i en nisje.
- `pinned-comment`: festet kommentar til et innlegg.
- `quote-post`: sitatinnlegg.
- `graphic-designer`: grafikk til innlegg.
- `gemini-carousel`, `gemini-infographic`: bildeprompter til karuseller og infografikk.
- `youtube-thumbnail`: miniatyrbilde til YouTube.
- `reels-scripting`: manus til Reel ut fra en referanse-Reel (krever nøkler, se over).
- `analytics-dashboard`: analyse av innleggsdata som React-dashbord.

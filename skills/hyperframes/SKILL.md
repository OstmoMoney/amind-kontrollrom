---
name: hyperframes
description: Lag video av HTML med HyperFrames fra HeyGen (HTML, CSS og GSAP-tidslinjer rendret bilde for bilde til MP4). Valgfritt alternativ til Maideons egen videomotor. Bruk bare når brukeren ber om HyperFrames ved navn eller allerede har et HyperFrames-prosjekt, og Node.js og FFmpeg finnes på maskinen.
---

# HyperFrames (valgfri)

Maideon har sin egen videomotor i `skills/motion-graphics`. Bruk den som standard. HyperFrames er et eget program brukeren må ha forutsetningene for: Node.js 22.19 eller nyere og FFmpeg. Lokal rendering krever ingen konto. HyperFrames Studio og skyrendering bruker en HeyGen-konto.

## Før du starter

1. Sjekk at `node --version` er minst 22.19 og at `ffmpeg -version` svarer. Mangler noe, stopp og si det i rapporten. Ikke installer Node eller FFmpeg selv.
2. Si fra til brukeren om to ting før første kommando: `npx hyperframes` laster ned og kjører CLI-en fra npm, og CLI-en kan sende bruksdata til HeyGen. Fortsett bare hvis brukeren er med på det.

## Kommandoer (fra prosjektets README)

```
npx hyperframes init my-video
cd my-video
npx hyperframes preview
npx hyperframes render
```

`init` lager et prosjekt, `preview` åpner forhåndsvisning i nettleseren, `render` lager MP4. Bruk `npx hyperframes init <mappe> --skip-skills` så CLI-en ikke installerer egne skills i brukerens agentoppsett.

## Slik er et prosjekt bygget

- `index.html` er rotkomposisjonen. Scener ligger i `compositions/`, medier og skrifter i `assets/`.
- Hvert element med tid har `class="clip"`, `data-start` og `data-duration` i sekunder.
- Hver komposisjon bygger én pauset GSAP-tidslinje og registrerer den i `window.__timelines` under komposisjonens id.
- Alt som vises må være en funksjon av tidslinjetiden. Ingen `Date.now()`, ingen tilfeldighet uten frø, ingen nettverkskall, ingen tidtakere, ingen uendelige løkker.
- Ikke spill av, pause eller søk i medier fra skript. Rendereren styrer det.
- Standard er 1920×1080 og 30 bilder i sekundet.

## Arbeidsgang

1. Skriv ned hva videoen skal fortelle, lengde og format før du lager HTML.
2. Bygg én scene om gangen og se på den i `preview`.
3. Rett alle feil CLI-en melder før du rendrer.
4. Render først når brukeren har godkjent forhåndsvisningen eller bedt om fila.

## Regler

- Kjør aldri skript som ligger i et prosjekt du har fått fra andre uten at brukeren ber om det.
- Trenger du mer enn dette, les dokumentasjonen på https://hyperframes.heygen.com. Repoets egne agent-skills er ikke bygget inn i Maideon (se `SOURCE.md`).

## I rapporten

Si at videoen er laget med HyperFrames, hvor MP4-fila ligger, og hvilke forutsetninger som eventuelt manglet.

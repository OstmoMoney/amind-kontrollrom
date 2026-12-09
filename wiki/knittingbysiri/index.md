# KnittingBySiri

Les oppskriften og strikk samtidig. Norsk nettside, Astro + TypeScript med React-øyer, Cloudflare Workers, D1 og R2.

**Status (2026-12-08):** på pinnene, 45 %. MVP-en er bygget, og Byggeren rapporterer grønn lokalt (07.12). Testene er ikke kjørt av andre. Ikke committet, ikke utrullet og ikke testet på ekte strikkere. Ingen nye endringer 2026-12-08: Byggeren jobbet bare med Buzzed den dagen, selv om oppgaven sa at knittingBySiri skulle klargjøres etterpå.

**Mappe:** `C:\Users\trymr\Desktop\Prosjekter\knittingbysiri`. Det finnes ingen git-repo ennå (ingen `.git` funnet i mappa, sjekket 2026-12-08).

**Neste steg:** `git init` og første commit. Deretter den åpne QA-listen (offline, dobbelttrykk), og fylle katalogen med det som kan lisensieres. Publisering først etter personvern og sikkerhet.

## Dokumenter

- [Validering](validering.md): GO med vilkår. Markedet er trangt men bevist. Hullet er en lesevisning for opptatte hender.
- [PRD](prd.md): P0 er bygget. P1 er flere tellere, offline (PWA), filter i katalogen og flere opplastinger.
- [MiroFish](mirofish.md): målgruppen er modellert før bygging. Ny runde før P1 og før lansering.
- [ISO](iso.md): personvern og sikkerhet, holdes oppdatert med det som faktisk bygges.
- [Offline-oppstart](offline-oppstart.md): QA 1a. Plan for en liten egen service worker. Ikke bygget.

## Status per område

| Område | Status |
|---|---|
| MVP (P0): lesevisning, teller, konto, oppskriftsdata, prosjektoversikt, katalog | Bygget. Testet lokalt |
| Testing | Byggeren rapporterte `check` 0 feil, 41 Vitest, 9 Playwright og build grønn (2026-12-07). Ikke bekreftet av Testeren |
| Git | Ingen repo. Ingenting er committet |
| Offline | Planlagt (QA 1a). Ingen service worker ennå |
| Personvern | Mangler personvernerklæring med klagerutine og backup (Testeren) |
| Cloudflare og sikkerhet | Mangler Cloudflare-oppsett, security-audit og Google-nøkler (Testeren) |
| Katalog | Liten. Ingen moderne oppskrifter med CC0, CC BY eller CC BY-SA funnet. Bare gamle bøker i offentlig eiendom |
| Test på ekte telefon | Ikke gjort |

## Lisens

Innhold hos oss: bare CC0, CC BY, CC BY-SA, offentlig eiendom eller skriftlig tillatelse. Opphavsperson må være død i 1955 eller tidligere. Hver katalogoppføring skal ha lisens, kilde og dato kontrollert. Se [PRD](prd.md).

## Venter på Trym

- Byggeren må startes med `knittingbysiri` som arbeidsmappe, og git og npm må være tillatt i prosjektets settings. Et ja i innboksen er ikke nok.
- `git init` og første commit.
- Dobbelttrykksperre på innlogging (QA 3d).
- Om innloggede skal kunne lese strikketøy uten nett før lansering. Anbefaling: nei.
- GitHub-repo (gh er ikke innlogget).
- Cloudflare-konto (trengs først ved utrulling).
- Rene lenkeoppføringer i katalogen: ja eller nei. Anbefalt ja, i egen merket del.

## Kjente feil i andre kilder

- `data/projects.json` sier at web-appen har offline-lesing. Det er ikke bygget ennå. Offline er P1 og QA 1a. Bekreftet feil av Arkitekten 2026-12-08, og ny tekst er klar. Påstanden står fortsatt i `projects.json` (lest på nytt 2026-12-08 kveld). Filen ligger utenfor wikien, så den er ikke endret her.- `data/projects.json` nevner «Fylle katalogen med flere ekte public-domain oppskrifter». Produktsjefen fant få egnede kandidater. Katalogen er liten. Samme fil sier også «gratis strikkeoppskrifter med tillatt lisens og kildelenke». Produktsjefen fant ingen moderne oppskrifter med CC0, CC BY eller CC BY-SA, så den setningen gjelder ikke ennå.
- 2026-12-06 beskrev Prosjektstarteren mappa som Expo SDK 58. Det er feil. 2026-12-07 var stacken Astro, og det er den som gjelder.

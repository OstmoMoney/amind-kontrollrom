# KnittingBySiri

Les oppskriften og strikk samtidig. Norsk nettside, Astro + TypeScript med React-øyer, Cloudflare Workers, D1 og R2.

**Status (2026-12-13):** på pinnene, 45 %. MVP-en er bygget, og Byggeren rapporterte grønn lokalt (07.12). Testene er ikke kjørt av andre. Ikke utrullet og ikke testet på ekte strikkere. Ingen endringer 2026-12-12 eller 2026-12-13 er rapportert.

**Mappe:** `C:\Users\trymr\Desktop\Prosjekter\knittingbysiri`.

**Git (verifisert 13.12 i `.git/logs/HEAD` og `.git/config`):**
- Repoet er initialisert. Første commit `4d11611` («Første commit: KnittingBySiri», 08.12 kveld). Andre commit `1add01d` («Koble ekte D1-database (opprettet hos Cloudflare)»).
- `origin` er satt til `https://github.com/OstmoMoney/knittingbysiri.git`. Om repoet finnes på GitHub, og om `main` er pushet, er ikke verifisert.
- Det er ikke flere commits etter `1add01d`.

Tidligere sto det i denne siden at mappa ikke hadde git-repo. Det var utdatert fra 08.12, og er rettet.

**Neste steg:** den åpne QA-listen (offline, dobbelttrykk), og fylle katalogen med det som kan lisensieres. Publisering først etter personvern og sikkerhet. Trym bekrefter R2 og deploy (se «Avvik» under).

## Dokumenter

- [Validering](validering.md): GO med vilkår. Markedet er trangt men bevist. Hullet er en lesevisning for opptatte hender.
- [PRD](prd.md): P0 er bygget. P1 er flere tellere, offline (PWA), filter i katalogen og flere opplastinger.
- [MiroFish](mirofish.md): målgruppen er modellert før bygging. Ny runde før P1 og før lansering.
- [ISO](iso.md): personvern og sikkerhet, holdes oppdatert med det som faktisk bygges.
- [Offline-oppstart](offline-oppstart.md): QA 1a. Plan for en liten egen service worker. Ikke bygget.
- [Sosial-plan](sosial-plan.md): den sosiale funksjonen. Ikke koblet inn.

## Status per område

| Område | Status |
|---|---|
| MVP (P0): lesevisning, teller, konto, oppskriftsdata, prosjektoversikt, katalog | Bygget. Testet lokalt |
| Testing | Byggeren rapporterte `check` 0 feil, 41 Vitest, 9 Playwright og build grønn (2026-12-07). Ikke bekreftet av Testeren |
| Git | Repo initialisert (`4d11611`, `1add01d`). `origin` satt. Push ikke verifisert |
| Offline | Planlagt (QA 1a). Ingen service worker ennå |
| Personvern | Mangler personvernerklæring med klagerutine og backup (Testeren) |
| Cloudflare og sikkerhet | Mangler security-audit og Google-nøkler (Testeren). D1 er koblet (`1add01d`) |
| Katalog | Liten. Ingen moderne oppskrifter med CC0, CC BY eller CC BY-SA funnet. Bare gamle bøker i offentlig eiendom |
| Test på ekte telefon | Ikke gjort |

## Lisens

Innhold hos oss: bare CC0, CC BY, CC BY-SA, offentlig eiendom eller skriftlig tillatelse. Opphavsperson må være død i 1955 eller tidligere. Hver katalogoppføring skal ha lisens, kilde og dato kontrollert. Se [PRD](prd.md).

## Venter på Trym

- Byggeren må startes med `knittingbysiri` som arbeidsmappe, og git og npm må være tillatt i prosjektets settings. Et ja i innboksen er ikke nok.
- Dobbelttrykksperre på innlogging (QA 3d).
- Om innloggede skal kunne lese strikketøy uten nett før lansering. Anbefaling: nei.
- Cloudflare-konto: D1 er opprettet, så kontoen finnes. Bekreft, og si fra om R2 (se under).
- Rene lenkeoppføringer i katalogen: ja eller nei. Anbefalt ja, i egen merket del.

## Avvik (uavklart)

- **R2 og deploy:** `data/projects.json` sier at R2 (`knittingbysiri-filer`) og deploy (`knittingbysiri.knittingbysiri.workers.dev`, 200) er live, sist sjekket 08.12 kl. 18:12. Samme fil lister «R2 skrudd på i Cloudflare-dashbord» som mangler. Denne siden sa tidligere at R2 ikke var på. Ingen av kildene er sjekket av meg mot Cloudflare. Trym avgjør hva som stemmer.
- **Offline:** `data/projects.json` sier at web-appen har offline-lesing. Det er ikke bygget ennå. Offline er P1 og QA 1a. Bekreftet feil av Arkitekten 2026-12-08, og ny tekst er klar. Påstanden står fortsatt i `projects.json`.
- **Katalog:** `data/projects.json` nevner «Fylle katalogen med flere ekte public-domain oppskrifter» og «gratis strikkeoppskrifter med tillatt lisens og kildelenke». Produktsjefen fant ingen moderne oppskrifter med CC0, CC BY eller CC BY-SA, så den setningen gjelder ikke ennå.
- **Stack:** 06.12 beskrev Prosjektstarteren mappa som Expo SDK 58. Det er feil. 07.12 sa Prosjektstarteren Astro, og det er Astro som gjelder.

## Lærdom

Se [wiki/index.md](../index.md#lærdom).

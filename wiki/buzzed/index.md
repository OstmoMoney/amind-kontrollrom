# Buzzed

Drikkeleken for kvelden som allerede har begynt. React Native + Expo, tre språk i grensesnittet, fem moduser.

**Mappe:** `C:\Users\trymr\Desktop\Prosjekter\Party-Games-App` (repo `OstmoMoney/Party-Games-App`). Samme mappe og repo står også under en egen oppføring «Party-Games-App» i `projects.json`, se avsnittet om dobbeltoppføring under.

**Status (2026-12-13):** 88 % i `projects.json` (uendret). Arbeidsgrenen `apple-redesign` står på `e3f1425` (lockfile-oppdatering, 12.12). Ikke merget til `main`, ikke pushet og ikke testet på ekte telefon. Uten commit i mappa: `allowBackup` satt til `false` i `app.json`, og `expo-modules-core` fjernet fra `package.json` (Byggeren 12.12, verifisert på disk).

**Neste steg:**
1. Trym avgjør: pris og type for Party Pass, ansvarlig navn og kontakt i personvernerklæringen, og ja til publisering. Se [kjøpsdialogen](kjopsdialog.md) og [personvern](personvern.md).
2. Trym avgjør om `allowBackup` og fjerningen av `expo-modules-core` skal committes. Etter det: commit på `apple-redesign`, egen commit, ingen push.
3. Test `apple-redesign` på ekte iPhone og Android, og merge til `main`.
4. Trym avgjør hva som skjer med dobbeloppføringen i `projects.json`.

**Største risiko (Arkitekten, 2026-12-08, står fortsatt):** butikkavslag, mer enn teknikken. Innholdet (ZYN/snus, hardt drikkeinnhold, Blasted) er den største risikoen. Trym har valgt å beholde innholdet. Ingen eier har gjennomgått det mot Apple 1.4.3 ennå.

## Git og branches

- `main`: Expo 57 og SDK 58 er committet. Pekeren er `f0bcb4b`.
- `apple-redesign` (HEAD `e3f1425`, verifisert i `.git/logs/HEAD` 13.12): `8736519`, `b0a80eb`, `7240865`, `a8975f4` (RevenueCat i pro.js med tester), `df93631`, `468de01` (ngrok.exe ut av git), `7ccae87` (personvernside og lenke i appen), `ad5f29c` (18+-aldersport, felles Party Pass-modal med gjenoppretting, bakgrunnssynk), `c4e1555` (aldersgrense etter region), `358daca` (produksjonsbygg stoppes uten personvernadresse og RevenueCat-nøkkel), `e3f1425` (oppdatering av lockfilen: `shell-quote` og `ws`).
- `design/alternativ`: fast-forwardet til `e3f1425` (12.12).
- `pre-apple-redesign`: rollback-branch fra `main`. Taggen `v-pre-apple-redesign` finnes ikke.
- `fix/expo-sdk-58` finnes også. Ingenting er pushet.

## Produkt

- [Validering](validering.md) (GO med vilkår)
- [PRD](prd.md) (oppdatert 2026-12-18 med 1.1: navbar, ølkart, innsending av priser, svar om emojier og åpne valg)
- [MiroFish: ølkart og navbar](mirofish.md) (modellert, 2026-12-18)
- [Kjøpsdialogen: pris og personvern](kjopsdialog.md) (funn og plan, 2026-12-08. Delvis bygget i `ad5f29c`)
- [Personvernerklæring](personvern.md) (funn og plan) og [utkast på norsk og engelsk](personvern-utkast.md). Utkastet er i `site/personvern/index.html` med plassholdere, og lenken er i appen. Ikke publisert.

## Tillatelser

[Claude-tillatelser: funn og forslag](claude-settings.md). Byggeren får npm fra `data/agents.json`. Prosjektets `settings.local.json` har git-regler og `npx expo-doctor`, men fortsatt ingen npm-regel (sjekket 13.12). Vokteren har en lagret tillatelse som gir `bypassPermissions`, og anbefalingen er å trekke den.

## Publisering: det som gjenstår

1. Ekte kjøp mot butikkene. RevenueCat-koden er i `apple-redesign` med tester. Den er ikke testet mot App Store eller Google Play. Produksjonsbygg stoppes uten `EXPO_PUBLIC_PRIVACY_URL` og RevenueCat-nøkkel (`358daca`).
2. EAS projectId mangler i `app.json` (rapportert 2026-12-06). Byggeren har lagt inn EAS-miljøer i `ad5f29c`, men projectId er ikke bekreftet.
3. `expo-doctor` gir 19/20 (Testeren, 2026-12-12). Feilen er tre pakker med avvikende versjon. `expo-modules-core` er fjernet fra `package.json` (ikke committet). Byggeren rapporterte 12.12 at expo-doctor først også meldte seks pakker med avvik. Testeren fant tre. Tallene er ikke samkjørt.
4. Personvernerklæring: utkast og lenke finnes, men den er ikke publisert, og ansvarlig navn og Tryms ja mangler.
5. 18+-rating i begge butikker, og gjennomgang av Blasted mot Apple 1.4.3. Aldersporten er bygget i `ad5f29c`, og regionstyrt aldersgrense i `c4e1555` (ifølge commit-meldingene). Norge med 18 år er valget Arkitekten har tatt, og Trym skal bekrefte.
6. Butikkontoer for App Store og Google Play. Gate: betaling.
7. Butikktekster og skjermbilder. Testeren fant at Home-teksten lover for mye, og at «500+ spørsmål» er feil: det er 279 per språk. Spillinnholdet mangler japansk, selv om grensesnittet har tre språk (Testeren 12.12).
8. Test på ekte Android- og iOS-telefoner. Ikke gjort.
9. `npm audit`: kjørt 12.12. 27 moderate (8 uten dev), ingen høye eller kritiske. Se [npm-audit](npm-audit.md).
10. Kjøpsdialogen: pris (hentes fra RevenueCat, ikke testet), personvernlenke og «Gjenopprett kjøp» er bygget i `ad5f29c`. Dobbelttrykksperre og feilmeldingen «Ingenting er trukket» er ikke bekreftet.

## Tester

Jest med jest-expo i `apple-redesign`. `npm test` ga **107/107 grønne** på `e3f1425`. Byggeren kjørte den 12.12, og Testeren kjørte den også 12.12 med samme resultat. Tidligere rapporter som sa at prosjektet manglet tester, er utdatert.

**Uavklart:** hvordan Testeren fikk kjørt `npm test` 12.12, når `settings.local.json` fortsatt ikke har npm-regel (sjekket 13.12). Det er ikke et problem med resultatet, men med hvilken tillatelse som gjelder.

## Sikkerhet

- Sikkerhetsvakten på `e3f1425` (12.12): ingen kritiske, høye eller middels funn, fem lave. `npm audit` ga 27 moderate (8 uten dev) og ingen høye. Den faste sårbarhetslista er stort sett ikke aktuell, siden appen ikke har backend. ReDoS, prototype pollution og usikker randomness er sjekket uten treff.
- Lavrisikofunn som er rettet: `shell-quote` og `ws` (lockfilen, `e3f1425`). Android `allowBackup` er satt til `false` på disk, men ikke committet.
- Ikke rettet ennå: `.env` ikke i `.gitignore` (bare `.env*.local` står der), og Pro-flagg i lokal lagring.

## Lokal kjøring

Expo kjører på port 8081 (`npx expo start`). Porten var opptatt 2026-12-06, og prosessen ble ikke funnet. Expo viser redesignet først når `apple-redesign` er sjekket ut. Expo kjørte ikke 12.12, fordi `expo start` ikke kunne startes fra agentene. Tunnel og QR er ikke startet.

## Dobbeloppføring i projects.json

`data/projects.json` har to oppføringer for samme mappe og samme repo:
- «Buzzed» (id `buzzed`): 88 %, `Prosjekter\Party-Games-App`.
- «Party-Games-App» (id `party-games-app`): 14 %, «Ny verjson», opprettet 12.12, samme sti og repo. Se [party-games-app](../party-games-app/index.md).

Wikien behandler dem som ett prosjekt. Avgjørelsen ligger hos Trym. Jeg kan ikke endre `data/`.

## Avvik mellom rapporter

- **Vokteren:** 06.12 står det at den er skrivebeskyttet. 08.12 står det at den har en lagret `bypassPermissions`. Begge kan ikke være helt riktige. Uavklart til tillatelsen er sjekket i Maideon.
- **Personvern og kjøp:** Byggeren sier at lenke og dialog er committet. Testeren sier at innsending blokkeres av manglende RevenueCat-oppsett og personvernlenke. Lenken finnes i koden, men URL og nøkler er ikke satt. `358daca` gjør at produksjonsbygg stopper uten dem.
- **Aldersskjerm:** Arkitekten skrev 2026-12-08 før `ad5f29c` at den slipper inn alle. Commit-meldingen for `ad5f29c` sier «18+ age gate», og `c4e1555` legger til grense etter region. Ikke sjekket på telefon.
- **Japansk:** projects.json sier «tre språk (norsk, engelsk, japansk)». Testeren 12.12 sier at japansk mangler i spillinnholdet. Begge kan stemme: grensesnittet har språkene, innholdet ikke.
- **Regex i runner.mjs:284 (AgentRunner, ikke Buzzed):** Byggeren sa 2026-12-08 at regexen er endret, men ikke testet eller committet. Arkitekten sa samme dag at den ikke var rettet. Uavklart til filen er sjekket på disk.
- **Sikkerhetsvakten:** 08.12 sa både tre og fire lave funn samme dag. 12.12 sa fem lave. Ulike sett, samme prosjekt.
- **Standardvakten 12.12:** sa at `allowBackup` ikke var fikset. Byggeren fikset den samme dag, uten commit.

## Lærdom

Se [wiki/index.md](../index.md#lærdom).

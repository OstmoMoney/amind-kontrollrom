# Buzzed

Drikkeleken for kvelden som allerede har begynt. React Native + Expo, tre språk, fem moduser.

**Status (2026-12-08 kveld):** 88 % (uendret i `projects.json`). Apple-redesignet er committet på `apple-redesign`. Git-loggen (`.git/logs/HEAD` og `refs/heads/apple-redesign`, lest fra disk) viser at HEAD står på `358daca`, to commits etter `ad5f29c`. Det er ikke merget til `main`, ikke testet på telefon og ikke pushet.

**Neste steg:**
1. Trym avgjør pris og type for Party Pass, ansvarlig navn og kontaktadresse i personvernerklæringen (postadressen er lagt inn i utkastet 12-08), og gir ja til publisering. Se [kjøpsdialogen](kjopsdialog.md) og [personvern](personvern.md). Release-bygget krever nå `EXPO_PUBLIC_PRIVACY_URL` og RevenueCat-nøkkel (`358daca`), så det bygges ikke før de er satt.
2. Trym limer inn settings-forslaget i [claude-settings](claude-settings.md), så Testeren og Arkitekten kan kjøre `npm test` og `npm audit`. Byggeren har npm via `data/agents.json` og kan oppdatere lockfilen (`shell-quote`, `ws`) uten commit, se [npm-audit](npm-audit.md).
3. Test `apple-redesign` på ekte iPhone og Android, og merge til `main`.

**Største risiko (Arkitekten, 2026-12-08):** butikkavslag, mer enn teknikken. Innholdet (ZYN/snus, hardt drikkeinnhold, Blasted) er den største risikoen. Byggeren har laget en 18+-aldersport og en felles Party Pass-dialog med «Gjenopprett kjøp» i `ad5f29c`, ifølge commit-meldingen. Det er ikke testet på telefon. Innholdet er ikke gjennomgått mot Apple 1.4.3 (nevnt i [validering](validering.md) 2026-12-06).

## Git og branches

- `main`: Expo 57 og SDK 58 er committet (`0bcc329` og etterfølgere). Pekeren er `f0bcb4b`.
- `apple-redesign` (HEAD `358daca`): `8736519`, `b0a80eb`, `7240865`, `a8975f4` (RevenueCat i pro.js med tester), `df93631` (HomeScreen og ModeSelectScreen), `468de01` (ngrok.exe ut av git), `7ccae87` (personvernside og lenke i appen), `ad5f29c` (18+-aldersport, felles Party Pass-modal med gjenoppretting, bakgrunnssynk), `c4e1555` (aldersgrense etter region), `358daca` (produksjonsbygg stoppes uten personvernadresse og RevenueCat-nøkkel).
- `pre-apple-redesign`: rollback-branch fra `main`. Taggen `v-pre-apple-redesign` finnes ikke.
- `design/alternativ` og `fix/expo-sdk-58` finnes også.
- Ingenting er pushet.

## Produkt

- [Validering](validering.md) (GO med vilkår)
- [PRD](prd.md)
- [Kjøpsdialogen: pris og personvern](kjopsdialog.md) (funn og plan, 2026-12-08. Delvis bygget i `ad5f29c`)
- [Personvernerklæring](personvern.md) (funn og plan) og [utkast på norsk og engelsk](personvern-utkast.md). Utkastet er i `site/personvern/index.html` med plassholdere, og lenken er i appen. Ikke publisert.

## Tillatelser (2026-12-08)

[Claude-tillatelser: funn og forslag](claude-settings.md). Byggeren får npm fra `data/agents.json`, ikke fra prosjektets settings. Det forklarer hvorfor bare Byggeren fikk kjørt `npm test`. Prosjektets `settings.local.json` har git-regler og `npx expo-doctor`, men ingen npm-regel. Vokteren har en lagret tillatelse som gir `bypassPermissions`, og anbefalingen er å trekke den.

## Publisering: det som gjenstår

1. Ekte kjøp mot butikkene. RevenueCat-koden er i `apple-redesign` med tester. Den er ikke testet mot App Store eller Google Play. Arkitekten fant 2026-12-08 at release-bygget mangler oppsett for RevenueCat-nøkler og personvernadresse (`EXPO_PUBLIC_PRIVACY_URL`).
2. EAS projectId mangler i `app.json` (rapportert 2026-12-06). Byggeren har lagt inn EAS-miljøer i `ad5f29c`, men projectId er ikke bekreftet.
3. `expo-doctor` gir 19/20 (Testeren, 2026-12-08). Feilen er at `expo-modules-core` er installert direkte i `package.json`.
4. Personvernerklæring: utkast og lenke finnes, men den er ikke publisert, og ansvarlig navn og Tryms ja mangler.
5. 18+-rating i begge butikker, og gjennomgang av Blasted mot Apple 1.4.3. Aldersporten er bygget i `ad5f29c`, og regionstyrt aldersgrense i `c4e1555` (ifølge commit-meldingene). Norge med 18 år er valget Arkitekten har tatt, og Trym skal bekrefte.
6. Butikkontoer for App Store og Google Play.
7. Butikktekster og skjermbilder. Markedsføreren skriver utkast i `butikktekst.md`, men den finnes ikke ennå. Testeren fant at Home-teksten lover for mye, og at «500+ spørsmål» er feil: det er 279 per språk.
8. Test på ekte Android- og iOS-telefoner.
9. `npm audit`, og oppdatering av `shell-quote` og `ws` (se [npm-audit](npm-audit.md)).
10. Kjøpsdialogen: pris (hentes fra RevenueCat, ikke testet), personvernlenke og «Gjenopprett kjøp» er bygget i `ad5f29c`. Dobbelttrykksperre og feilmeldingen «Ingenting er trukket» er ikke bekreftet.

## Tester

Jest med jest-expo i `apple-redesign`. Byggeren rapporterte `npm test` grønn: 18/18 på `7ccae87`, 62/62 på `ad5f29c` og 107/107 etter `c4e1555` og `358daca` (alle 2026-12-08). Tidligere rapporter fra 2026-12-06 som sa at prosjektet manglet tester, er utdatert.

**Uavklart:** Testeren, Arkitekten og Sikkerhetsvakten fikk ikke kjørt `npm test` 2026-12-08, fordi npm ikke står i deres tillatelser (`data/agents.json`). Forklaringen er funnet, men ikke løst. `Party-Games-App/.claude` har ingen npm-regel, men har git-regler (sjekket 2026-12-08). Grønt er derfor rapportert av Byggeren, men ikke sjekket av andre.

## Sikkerhet (2026-12-08)

- Sikkerhetsvakten på `ad5f29c`: ingen kritiske, høye eller middels funn. Fire lave: `shell-quote` og `ws` i utviklingsverktøyet, `.env` ikke i `.gitignore` (bare `.env*.local` står der, bekreftet på disk), Pro-flagg i lokal lagring, og Android-sikkerhetskopi på.
- `shell-quote` 1.8.3 og `ws` 7.5.10 er sårbare. Mål: `shell-quote` minst 1.11.0 og `ws` minst 7.5.14. `npm audit` er ikke kjørt. Se [funn og plan](npm-audit.md).

## Lokal kjøring

Expo kjører på port 8081 (`npx expo start`). Porten var opptatt 2026-12-06, og prosessen ble ikke funnet. Expo viser redesignet først når `apple-redesign` er sjekket ut. Tunnel og QR er ikke startet.

## Avvik mellom rapporter (uavklart)

- **npm test:** Byggeren sier 62/62 grønn. Arkitekten, Testeren og Sikkerhetsvakten fikk ikke kjørt den. Verifiseres når settings-forslaget er limt inn.
- **Vokteren:** 06.12 står det at den er skrivebeskyttet, og at Trym sitt ja ikke ble utført for det. 08.12 står det at den har en lagret `bypassPermissions`. Begge kan ikke være helt riktige. Uavklart til tillatelsen er sjekket i Maideon.
- **Personvern og kjøp:** Byggeren sier at lenke og dialog er committet. Testeren sier at innsending blokkeres av manglende RevenueCat-oppsett og personvernlenke. Lenken finnes i koden, men URL og nøkler er ikke satt. `358daca` gjør at produksjonsbygg stopper uten dem, så Testeren kan ikke ha testet et ferdig bygg.
- **Aldersskjerm:** Arkitekten skrev 2026-12-08 før `ad5f29c` at den slipper inn alle. Commit-meldingen for `ad5f29c` sier «18+ age gate», og `c4e1555` legger til grense etter region. Ikke sjekket på telefon.
- **Regex i runner.mjs:284 (AgentRunner, ikke Buzzed):** Byggeren sa 2026-12-08 at regexen er endret, men ikke testet eller committet. Arkitekten sa samme dag at den ikke var rettet. Uavklart til filen er sjekket på disk.
- **Sikkerhetsvakten:** rapporterte både tre og fire lave funn samme dag. Siste rapport sier fire.

## Lærdom

Se [wiki/index.md](../index.md#lærdom).

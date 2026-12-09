# Buzzed: pris og personvernlenke i kjøpsdialogen

**Dato:** 2026-12-08 · **Status:** undersøkt og planlagt (planen under er status da den ble skrevet).
Byggeren har delvis utført den i `ad5f29c` på `apple-redesign`: felles Party Pass-dialog med butikkpris og «Gjenopprett kjøp», personvernlenke i regelmodalen og 18+-port, ifølge commit-meldingen. Ikke testet på telefon. Punkt 3 og 4 under står fortsatt åpne, og prisen er ikke bekreftet.
Lest på disk: branchen `apple-redesign`.

## Trenger Tryms avgjørelse

| # | Hva | Forslag | Blokkerer |
|---|-----|---------|-----------|
| 1 | Hvor skal personvernerklæringen ligge? Den må ha en offentlig adresse, og å publisere den krever ditt ja. | Én enkel statisk side, norsk og engelsk, japansk senere. Foreslått: Cloudflare Pages (Vercel Hobby passer ikke, se [personvern](personvern.md)) | Selve lenken |
| 2 | Navn på ansvarlig og kontaktadresse i erklæringen (blir offentlig). Postadressen er lagt inn i utkastet 12-08. | En egen kontaktadresse for Buzzed, ikke din private | Teksten |
| 3 | Pris og type for Party Pass | Engangskjøp (non-consumable). Beløpet bestemmer du | Butikkoppsettet |
| 4 | Dialogen lover «alle spill ... og alt som kommer» | Endre til det passet faktisk gir: modusene Date, Nasj og Blasted | Ingenting, men bør rettes |

**Oppdatert 2026-12-08:** forslaget om Vercel i punkt 1 gjelder ikke lenger, fordi gratisplanen bare er for ikke-kommersiell bruk. Se [personvern](personvern.md).

Prisen skal **ikke** skrives inn i koden. Byggeren kan lage alt det andre før punkt 1–3 er avklart.

## Funn i koden (før `ad5f29c`)

1. **Ingen pris vises.** `pro.js` henter pakken først inne i `purchasePartyPass()` (linje 84–87), og ingen skjerm får prisen.
2. **Ingen personvernlenke.** Søk etter `Linking`, `openURL`, `privacy` og `personvern` i appkoden ga ingen treff. Det finnes heller ingen erklæring i prosjektet.
3. **Gjenoppretting finnes bare i logikken.** `restorePurchases()` ligger i `pro.js` og har test, men ingen skjerm kaller den.
4. **Kjøpsdialogen er duplisert.** `HomeScreen.js` linje 230–306 og `ModeSelectScreen.js` linje 164–252. Fire innganger: banneret på begge skjermer, låst modus, og låst spill på Home. Den siste kan ikke nås nå, fordi ingen spill har `locked: true`.
5. **`MidnightModal` tar bare tekst og knapper.** Den har ingen plass til lenker.
6. **Dobbelttrykk er ikke sperret.** Kjøpsknappen står aktiv mens kjøpet pågår.
7. **Feilmeldingen kan være usann.** All `false` fra `purchasePartyPass()` gir «Ingenting er trukket», også hvis kjøpet venter på godkjenning (`PAYMENT_PENDING_ERROR`) eller betalingen gikk gjennom uten at `pro` ble aktiv. Avbrytes kjøpet av brukeren, vises også en feildialog.
8. **Nøkler mangler.** Ingen `.env`-fil i prosjektet og ingen nøkler i `eas.json`. Ligger de ikke som miljøvariabler hos EAS (ikke sjekket), kan verken pris eller kjøp virke.
9. **Pakken velges blindt:** `availablePackages[0]`. Går bra med én pakke i offeringen.

## Krav fra butikkene

- **Apple 5.1.1(i):** lenke til personvernerklæringen både i App Store Connect og inne i appen, lett tilgjengelig.
- **Apple 3.1.1:** gjenopprettingsmekanisme for kjøp som kan gjenopprettes.
- **Google Play:** lenke i Play Console og lenke eller tekst i appen, også for apper uten persondata. Offentlig URL uten geosperre, ikke PDF. Må navngi appen eller utvikleren, ha kontaktpunkt og beskrive lagring og sletting.
- **Pris i dialogen:** jeg fant ikke en uttrykkelig Apple-regel om at et engangskjøp må vise pris i appens egen dialog. Vi gjør det likevel, fordi brukeren bør se prisen før butikkarket åpnes.

Apple-siden ble kuttet ved henting, så 3.1.1 og 5.1.1(i) bygger på et sammendrag. Sjekk ordlyden før innsending.

Kilder: [Apple Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [Google Play User Data](https://support.google.com/googleplay/android-developer/answer/10144311), [RevenueCat: vise produkter](https://www.revenuecat.com/docs/getting-started/displaying-products).

## Plan for Byggeren (status 2026-12-08)

Én felles dialog, så pris, lenke og gjenoppretting bare finnes ett sted. Byggeren rapporterer at det meste er gjort i `ad5f29c`. Ikke bekreftet: pris fra RevenueCat, dobbelttrykksperre og feilmeldingen «Ingenting er trukket».

1. **`pro.js`**
   - Ny `getPartyPass()`: returnerer `{ pkg, priceString }` fra `offerings.current.availablePackages[0].product.priceString`, ellers `null`.
   - `purchasePartyPass(pkg)` kjøper samme pakke som prisen ble hentet fra.
   - Returner `"ok" | "cancelled" | "pending" | "failed"` (`error.userCancelled`, `PAYMENT_PENDING_ERROR`).
2. **Ny `legal.js`:** `PRIVACY_URL = process.env.EXPO_PUBLIC_PRIVACY_URL`. Ingen oppdiktet adresse.
3. **Ny `components/PartyPassModal.js`**, brukt fra begge skjermer:
   - Tittel og kort tekst om hva passet gir.
   - Knapp: `KJØP · {priceString}`. Mens prisen lastes, eller hvis den mangler, er knappen deaktivert, og teksten sier at butikken ikke er tilgjengelig.
   - Linje under: «Engangskjøp» (bare hvis punkt 3 bekreftes).
   - «Gjenopprett kjøp», «Personvern», «Ikke nå».
   - Knappene sperres mens kjøp eller gjenoppretting pågår.
4. **Skjermene:** fjern de dupliserte `buyPass` og `handleBuyPro`, og oppdater `proOwned` fra dialogen.
5. **Personvern også utenfor dialogen:** banneret skjules etter kjøp, så en betalende bruker mister ellers lenken. Legg den nederst i regelmodalen på Home.
6. **Manglende adresse:** skjul lenken i utvikling, og la en test eller byggesjekk stoppe produksjonsbygg uten `EXPO_PUBLIC_PRIVACY_URL`.
7. **Tester:** pris returneres, `null` uten nøkkel eller pakke, de fire utfallene, ett kjøpskall ved gjentatte trykk. Oppdater `__tests__/pro.test.js`, som forventer `true`/`false`.

**Design:** behold appens «Midnight Glass» fra `components/MidnightUI.js`: gull gradient bare på kjøpsknappen (ett fremhevet element), de andre valgene som rolige tekstlenker, pris og forklaring i sekundær tekstfarge. Alle tekster på norsk, engelsk og japansk via `t()`.

**Ferdig når:** alle innganger viser samme dialog med butikkens pris, lenken åpner erklæringen, gjenoppretting gir tydelig svar, testene er grønne, og det er prøvd i et development build på iPhone og Android. Expo Go holder ikke for ekte kjøp.

## Innhold erklæringen må dekke (utkast til disposisjon)

Gjennomgå mot koden før den skrives ferdig:
- Lagres på telefonen: navn, fødselsdato, statistikk, kjøpsstatus og vibrasjonsvalg.
- RevenueCat behandler kjøpsdata og en anonym bruker-ID. Apple og Google tar betalingen.
- Jeg fant ingen analyseverktøy i skjermene eller hjelpefilene jeg søkte i. Legges PostHog til, må teksten oppdateres.
- Lagringstid, hvordan data slettes, ansvarlig og kontaktadresse.

## Standarder

- **validate** og **prd:** gjort tidligere ([validering](validering.md), [PRD](prd.md)). Ikke gjort om.
- **MiroFish:** ikke kjørt for denne endringen, og det finnes ingen `mirofish.md` for Buzzed.
- **ui-ref:** bare eksisterende design er lest. `design-inspirasjon` er ikke kjørt, siden ingen UI ble bygget.
- **pre-launch-qa:** gjenstår etter bygging, særlig dobbelttrykk og offline.

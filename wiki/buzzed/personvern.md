# Buzzed: personvernerklæring med offentlig adresse

**Dato:** 2026-12-08 (natt-research) · **Status:** undersøkt, utkast skrevet, **ikke publisert**. Ingen kode endret, ingenting kjørt, committet eller opprettet.
Lest på disk: branchen `apple-redesign`. Utkast til teksten: [personvern-utkast.md](personvern-utkast.md).

## Bygget (Byggeren, 2026-12-08, commit `7ccae87`)

Steg 2 punkt 1 og 4 er gjort på `apple-redesign`: `site/personvern/index.html` (med plassholdere) og lenken i regelmodalen og kjøpsdialogene. `npm test`: 18 av 18 grønne. Ikke publisert eller pushet, ikke prøvd på telefon, og siden er ikke sett i nettleser. Punkt 2, 3, 5 og 6 er ikke gjort. Statuslinjen øverst gjelder natt-researchen.

## Svar fra Trym (2026-12-08)

Trym svarte: «Stavibakken, Lørenskig 1462». Jeg har brukt det som postadresse i utkastet, og lest «Lørenskig» som Lørenskog (skrivefeil). Postnummeret er ikke slått opp.

Fortsatt åpent før publisering:
- **Navnet** til den ansvarlige.
- **E-postadressen** brukerne skal skrive til. Forslag: en ny adresse bare for Buzzed. Den private brukes ikke uten ditt ja.
- **Ja til publisering** på Cloudflare Pages.
- **Husnummer**, hvis adressen har et. Adressen blir synlig for alle. Er det hjemmeadressen, kan en postboks eller foretaksadresse være bedre.

Siden og lenken i appen kan bygges nå med plassholdere. Punkt 4 og 5 under er ikke besvart, så fødselsdato og sikkerhetskopi endres ikke ennå.

## Trenger Tryms OK

| # | Spørsmål | Mitt forslag |
|---|----------|--------------|
| 1 | Hvem står som ansvarlig? Navnet blir offentlig. | Samme navn som på butikkontoen (privatperson eller foretak) |
| 2 | Hvilken kontaktadresse? Blir offentlig. | En ny adresse bare for Buzzed. Du må opprette den |
| 3 | Hvor skal siden ligge, og får vi publisere? | Cloudflare Pages, egen statisk side med `pages.dev`-adresse. Du må logge inn og si ja |
| 4 | Skal fødselsdatoen slutte å lagres? | Ja. Lagre bare «alder bekreftet» |
| 5 | Skal Android-sikkerhetskopi slås av? | Ja (`android.allowBackup: false`) |

Punkt 1–3 stopper publisering. Punkt 4–5 bør avgjøres **før** publisering, fordi teksten ellers må skrives om.

## Endring fra tidligere forslag: ikke Vercel gratis

I [kjøpsdialogen](kjopsdialog.md) foreslo jeg Vercel. Vercels Hobby-plan er bare for ikke-kommersiell bruk, og Buzzed selger Party Pass. Gratisplanen passer derfor trolig ikke.

| Alternativ | Vurdering |
|------------|-----------|
| **Cloudflare Pages** (forslag) | Gratisplan. Jeg fant ikke noe forbud mot kommersiell bruk, men har ikke lest hele vilkårsteksten. Plansiden omtaler gratisplanen som ment for hobbyprosjekter |
| GitHub Pages | Skal ikke brukes til å drive nettbutikk. En ren erklæringsside er trolig greit. Adressen viser brukernavnet ditt |
| Vercel Pro | Tillatt, men koster penger |

Et eget domene (f.eks. for Buzzed) koster penger og trengs ikke nå. Velg likevel en adresse som kan beholdes, for den bygges inn i appen.

`projects.json` har `cloudflare: "na"` for Buzzed. Det gjelder appen. Sier du ja til forslaget, brukes Cloudflare bare til denne siden.

## Funn: dataene i appen

| Data | Hvor | Sendes ut? | Kilde i koden |
|------|------|-----------|---------------|
| Eget navn (`playerName`) | Telefonen | Nei | `IntroScreen.js:142` |
| Fødselsdato (`playerBirthdate`) | Telefonen | Nei | `BirthdayScreen.js:124` |
| Andre spilleres navn | Bare i minnet | Nei | `session.js` |
| Runder og slurker (`lifetimeStats`) | Telefonen | Nei | `stats.js` |
| Kjøpsstatus (`hasPartyPass`) | Telefonen | Nei | `pro.js` |
| Vibrasjonsvalg (`riskItVibration`) | Telefonen | Nei | `RiskItScreen.js` |
| Telefonens språk | Leses, lagres ikke | Nei | `i18n.js` |
| Kjøpsdata, anonym ID, teknisk info | RevenueCat (USA) | **Ja** | `pro.js:36–59` |

- Jeg fant ingen `fetch`, nettadresser, analyse, reklame, kamera, posisjon eller varsler i appkoden. `package.json` har ingen analyse- eller reklamepakker.
- **RevenueCat kontaktes ved hver oppstart**, også for dem som aldri kjøper (`loadProStatus` → `getCustomerInfo`). Det gjelder når API-nøklene er satt. Uten nøkler sendes ingenting.
- **Det finnes ingen sletting i appen** (ingen `removeItem` eller `clear`). Navnet kan endres, fødselsdatoen ikke.
- **Android:** `allowBackup` er ikke satt i `app.json`, og Expo bruker da `true`. Lagrede data kan havne i Googles sikkerhetskopi, og komme tilbake etter ny installasjon.
- **iOS:** AsyncStorage holdes utenfor iCloud-kopien som standard (lest i `RNCAsyncStorage.mm`).
- Fødselsdatoen brukes bare til å vise alder og hoppe over skjermen neste gang. Å lagre den er mer enn nødvendig.

## Krav

**Google Play:** lenke i Play Console og i appen. Offentlig adresse uten geosperre, ikke PDF, ikke redigerbar for leseren. Må ha tittel som personvernerklæring, navngi appen eller utvikleren, ha kontaktpunkt og beskrive datatyper, deling, sikkerhet, lagring og sletting.

**Apple:** lenke i App Store Connect og lett tilgjengelig i appen (5.1.1(i)). Siden ble kuttet ved henting, så sjekk ordlyden før innsending.

**GDPR art. 13 (Datatilsynet):** ansvarlig og kontakt, formål, behandlingsgrunnlag, lagringstid, mottakere, overføring ut av EØS med garanti, rettigheter og klagerett til Datatilsynet, om det er frivillig å oppgi data, og om det skjer automatiske avgjørelser.

**RevenueCat:** databehandler for oss. Lagrer i USA (AWS), overfører med EUs standardkontrakter. Databehandleravtalen følger vilkårene når kontoen opprettes. Brukere som vil ha data slettet, skal kontakte oss.

## Svar til butikkskjemaene (fylles inn av deg)

| Skjema | Svar |
|--------|------|
| Apple App Privacy | «Purchases → Purchase History». Formål: App Functionality og Analytics. Ikke koblet til identitet (anonym ID). Ingen sporing |
| Google Data safety | Samler inn: ja. Kjøpshistorikk, formål appfunksjon og analyse, påkrevd, kryptert under overføring. Deling: nei (RevenueCat er tjenesteleverandør). Sletting: kan be om det |

Data som bare ligger på telefonen, regnes ikke som innsamlet hos Apple. Svarene bygger på RevenueCats veiledning. De må endres hvis PostHog eller annet legges til. Om den anonyme ID-en også må føres opp som identifikator, er ikke avklart i kildene.

## Plan

**Steg 1, du:** svar på de fem punktene over.

**Steg 2, Byggeren (ingen publisering):**
1. Lag siden som statisk HTML i en egen mappe, `site/personvern/index.html`: norsk og engelsk med språkankre. Ingen skript, informasjonskapsler, analyse eller eksterne fonter. Svart bakgrunn (`#000000`), hvit tekst, rosa `#ff375f` på lenker, hårstreker med alfa (fra `MidnightUI.js` og `design.json`).
2. `app.json`: `android.allowBackup: false` (hvis ja på 5). Prøv i et nytt bygg.
3. `BirthdayScreen.js` og `App.js`: lagre «alder bekreftet» i stedet for datoen, og slett gammel `playerBirthdate`. Gjøres sammen med 18-årssperren.
4. Lenke «Personvern» i regelmodalen på Home og i kjøpsdialogen, med `EXPO_PUBLIC_PRIVACY_URL` ([plan](kjopsdialog.md)).
5. «Slett mine data»-knapp som tømmer lagringen. Anbefalt, ikke et butikkrav så lenge appen ikke har kontoer.
6. Vis RevenueCats anonyme ID («støtte-ID») samme sted. Uten den kan vi ikke finne brukeren ved en sletteforespørsel.
7. Tester for punkt 3, 5 og lenken.

**Steg 3, bare etter ditt ja:** publiser siden, sjekk at adressen åpner uten innlogging på mobil, legg den inn i App Store Connect, Play Console og EAS-miljøvariabelen.

**Ferdig når:** adressen er offentlig, appen lenker til den, teksten stemmer med bygget som sendes inn, og begge butikkskjemaene er fylt ut.

## Pass også på

- **18 år holder ikke overalt.** Appen er på japansk, og alkoholgrensen i Japan er 20 (21 i USA). Utkastet sier «18 år, eller høyere der loven krever det». Aldersskjermen slipper i dag inn alle, så teksten påstår ikke at alder kontrolleres.
- **Apples «trader»-opplysninger i EU:** selger du noe, kan adresse, telefon og e-post bli vist offentlig i App Store. Fra bakgrunnskunnskap, ikke sjekket i natt. Avklar før kontoen settes opp.
- **Support-adresse:** App Store Connect krever også en. Samme side kan brukes.
- **Japansk tekst** mangler. Få den kontrollert av noen som kan språket før den publiseres.
- Dette er ikke juridisk rådgivning. Behandlingsgrunnlagene i utkastet er mitt forslag.

## Kilder

- [Apple Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Apple App Privacy](https://developer.apple.com/support/app-privacy-on-the-app-store/)
- [Google Play User Data](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Datatilsynet: hva skal virksomheten informere om](https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/informasjon-og-apenhet/hva-skal-virksomheten-gi-informasjon-om/)
- [RevenueCat: Apple App Privacy](https://www.revenuecat.com/docs/platform-resources/apple-platform-resources/apple-app-privacy), [Google Data safety](https://www.revenuecat.com/docs/platform-resources/google-platform-resources/google-plays-data-safety), [personvern](https://www.revenuecat.com/privacy-policy), [databehandleravtale](https://www.revenuecat.com/dpa)
- [Vercel Hobby](https://vercel.com/docs/plans/hobby), [GitHub Pages-grenser](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Cloudflare-planer](https://developers.cloudflare.com/plans/)

## Standarder

- **validate** og **prd:** gjort tidligere ([validering](validering.md), [PRD](prd.md)). Ikke gjort om.
- **MiroFish:** ikke kjørt. Det finnes fortsatt ingen `mirofish.md` for Buzzed.
- **security / iso:** datakartet over kan brukes som grunnlag. Ingen revisjon er gjort.

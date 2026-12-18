# Buzzed – PRD

Oppdatert 2026-12-18: lagt til navbar, ølkart og innsending av priser (versjon 1.1). Grunnlag: [validering](validering.md) og [MiroFish](mirofish.md).

## Problem
Folk som allerede er i gang med en fest vil ha noe å gjøre sammen. De fleste drikkeleker er enten enkle kortspill eller apper med billig uttrykk, ofte bare på engelsk. Det er vanskelig å tilpasse intensiteten til stemningen i rommet.

Nytt i 1.1: når vorset er over, skal gjengen videre. Da sjekker noen PilsPosten, noen Google Maps og noen spør i chatten. Ingen av dem viser pris per 0,4 og hvor det er folk på samme sted, i appen som allerede er oppe.

## Målgruppe
Voksne (18+) som drikker sammen i vennegjenger, på forfester og hjemmefester. Først norske, deretter engelsk- og japansktalende. Én telefon deles rundt. Kartet gjelder først bare Oslo.

## Løsning
En mobilapp med fem spillmoduser og en intensitetsskala fra Chill til Blasted. Rask å starte, ingen konto, mørkt glassdesign. Fra 1.1 også et kart over barer i nærheten med daterte ølpriser.

## Kjernefunksjoner (prioritert)
1. **Fem moduser:** Never Have I Ever, Imposter, Spin the Bottle, Risk It, ZYN Box. (Ferdig)
2. **Intensitetsnivåer** fra Chill til Blasted. (Ferdig)
3. **Språk:** norsk, engelsk, japansk via i18n.js. (Ferdig for grensesnitt, spillinnhold mangler japansk)
4. **Pro / Party Pass** via RevenueCat i pro.js. Ikke testet mot butikkene. (Delvis)
5. **18+-rating, personvernerklæring** og butikktekster. (Delvis)
6. **Navbar nederst** med Spill, Kart og Slett data. (1.1, ny)
7. **Ølkart** med posisjon, barer, pris per 0,4, adresse, åpningstider og «Åpne i kart». (1.1, ny)
8. **Innsending av pris** med godkjenning før den vises. (1.1, ny)
9. **Puls** som viser hvor mye folk det er. (1.1, bare med ekte data. Se åpent valg 2.)
10. **Analyse (PostHog).** (Valgfritt, mangler)

## 1.1 – spesifikasjon

### Navbar
- Tre faner nederst, alltid synlig etter aldersporten og spillervalget, skjult inne i et spill.
- **Spill** (hjem): åpner `ModeSelect`, altså spillvalget.
- **Kart**: åpner kartet.
- **Slett data**: åpner en bekreftelsesskjerm, ikke en direkte handling.
- Ikoner er egne SVG-er i appens farger, ikke emoji (se «Emojier» nederst).

### Slett data (Trym kalte det «slett konto»)
Buzzed har ingen konto. Apples krav om sletting i appen (5.1.1(v)) gjelder apper som lager kontoer, også automatisk lagde. Innsendingene i 1.1 knyttes til en anonym installasjons-ID, og den kan Apple tolke som en konto. Derfor skal sletting finnes og virke helt:
- Sletter alt lokalt: `playerName`, fødselsdato, spillere, statistikk, lagret Pro-status og installasjons-ID.
- Sender en slettemelding til serveren for alle innsendinger fra installasjons-ID-en, også de som er godkjent. Godkjente priser blir stående på kartet, men koblingen til brukeren fjernes.
- Kjøp ligger hos Apple og Google. Skjermen sier at Party Pass kan hentes tilbake med «Gjenopprett kjøp».
- Etterpå: appen starter på nytt fra intro, med aldersporten.
- Uten nett: lokal sletting skjer med en gang. Serverslettingen legges i kø og sendes neste gang appen har nett. Skjermen sier det.
- Bekreftelse: én skjerm med hva som slettes, og en knapp «Slett alt». Ingen e-post eller kundeservice.

### Kartet
- Bibliotek: `react-native-maps`. Den gir Apple Maps på iOS og Google Maps på Android, og tåler egne visninger som markør. `expo-maps` kan ikke vise React-komponenter som markør, så den pulserende sirkelen må ellers lages som bilde. Byggeren sjekker dette mot Expo 58-dokumentasjonen med context7 før valget låses.
- Android trenger en Google Maps-nøkkel (Maps SDK for Android) i EAS-hemmeligheter, ikke i koden.
- Hver bar: et ølikon (SVG) over en sirkel som pulserer. Farge fra gult (rolig) til rødt (fullt), bare når det finnes data. Ellers en stille grå prikk.
- Trykk på en bar åpner et ark nederst med:
  - pris per 0,4 og hvilken tid den gjelder (f.eks. «59 kr til kl. 21»)
  - adresse
  - åpningstider
  - «sjekket <dato>» og kilde (f.eks. «innsendt av bruker», «sjekket på stedet»)
  - knapp «Åpne i Apple Maps» på iOS og «Åpne i Google Maps» på Android, med adressen og koordinatene.
- Prisen vises alltid per 0,4. Er den innsendt per 0,5 eller 0,33, lagres målet og prisen som innsendt, og omregnet pris merkes «omregnet».
- Ingen sortering eller overskrift med «billigst». Kartet viser steder, ikke en toppliste (Apple 1.4.3, alkoholloven).

### Posisjon og personvern
- Spør om posisjon bare første gang kartet åpnes, «mens appen er i bruk». Aldri i bakgrunnen.
- Én setning før systemdialogen: «Vi bruker posisjonen til å vise barer nær deg. Den forlater ikke telefonen.»
- Posisjonen sendes ikke til vår server. Barlisten hentes for hele Oslo og filtreres på telefonen.
- Nei til posisjon: kartet åpner over Oslo sentrum og kan dras fritt.
- Personvernerklæringen og butikkskjemaene oppdateres (posisjon brukt på enheten, ikke samlet inn; innsendinger lagret på server).

### Innsending av pris
- Skjema: sted (velg på kart eller skriv navn), adresse, pris, mål (0,33 / 0,4 / 0,5), tidsrom (valgfritt, f.eks. «til kl. 21»), valgfri kommentar. Ingen e-post, navn eller konto.
- Serveren lagrer innsendingen med installasjons-ID, tid og status «venter». IP brukes bare til grense mot spam og lagres ikke.
- Grense: maks 5 innsendinger per installasjon per døgn. Dobbelttrykk gir én innsending.
- Trym får en e-post per innsending med alle feltene og to lenker: Godkjenn og Avvis. Lenkene har engangsnøkkel. E-postadressen ligger som hemmelighet på serveren, aldri i appen.
- Godkjent pris vises på kartet med dato. Avvist eller ubehandlet etter 30 dager slettes.
- Brukeren ser «Takk, prisen vises når den er sjekket». Ingen løfte om tid.

### Startdata
Ingen pris legges inn før den er bekreftet. Sjekket 2026-12-18 (detaljer i [validering](validering.md)):
- **Los Tacos Torggata:** 59 kr / 0,4 bekreftet hos PilsPosten. Grensen kl. 21 og adressen er ikke funnet. Legges inn når adresse og tidsrom er bekreftet.
- **Alchemist Bar & Bakgård, Pløens gate 4:** PilsPosten sier 63 kr / 0,4, ikke 59. Legges ikke inn.
- **Mastermind:** PilsPosten sier 68 kr / 0,4. Det finnes minst to avdelinger. Legges ikke inn.
- PilsPosten og Pilsguiden brukes bare til å sjekke tall, aldri som datakilde.
- Hver startpris lagres med kilde, dato og hvem som sjekket den.

### Server
Kartet og innsendingen trenger en liten server. Forslag: Cloudflare Worker med D1 (database) og e-postutsending, i tråd med Cloudflare-standarden. Endepunkter: `GET /bars`, `POST /submissions`, `POST /delete` (installasjons-ID), og godkjenningslenkene. Ingen innlogging for brukere.

## Hvordan det fungerer (brukerflyt)
Åpne appen → aldersport (første gang) → spillere → navbar vises.
- **Spill:** velg modus → velg intensitet → spill → tilbake til spillvalget.
- **Kart:** forklaring → posisjonsspørsmål → kart med barer → trykk bar → ark med pris, adresse, tider → «Åpne i kart». Knapp «Send inn pris» → skjema → takk.
- **Slett data:** liste over hva som slettes → «Slett alt» → appen starter på nytt.

## Suksesskriterier
- Publisert i App Store og Google Play med 18+-rating, uten avvisning.
- Ingen krasj ved test på minst én ekte iPhone og én Android.
- Pro-kjøp fungerer og kan gjenopprettes.
- 1.1: alle priser på kartet har kilde og dato. Ingen pris eldre enn 90 dager vises uten merket «gammel».
- 1.1: «Slett alt» fjerner lokale data og serverdata, sjekket med test mot serveren.
- 1.1: kartet virker med posisjon avslått.
- Forslag til mål etter 3 måneder (ikke belagt, Trym bestemmer): 5 000 nedlastinger, 2 % Pro-konvertering, og at 20 % av aktive brukere åpner kartet minst én gang.

## Ikke-mål
- Ingen kontoer eller nettspill.
- Ingen reklame, og ingen bar kan betale for plass eller fremheving.
- Ingen tilskyndelse til overdreven drikking, og ingen mindreårige brukere.
- Ingen salg av alkohol. Endret 1.1: kartet viser utesteder og priser som nøytral informasjon. Det er en endring fra forrige PRD, som sa «ingen henvisning til alkohol».
- Ingen posisjon i bakgrunnen, og ingen lagring av posisjon på server.
- Ingen byer utenfor Oslo i 1.1.

## Emojier: svar på Tryms spørsmål
**Ja, fjern dem fra grensesnittet.** Koden har 88 emojier i 14 filer (telt 2026-12-18), mest som ikoner: 🍻 🎭 📦 🍾 🤾 på spillkortene, 👑 på kjøpsknappen, 🔒, 📖 og 🚧. Grunner:
- De ser forskjellige ut på iPhone og Android, og brekker midnattsblå glass med rosa og lilla glød.
- 🍻 og 🍾 overalt gjør appen mer «drikk» i Apples øyne (1.4.3), samtidig som vi legger til et ølkart.
- Ølikonet på kartet skal være en SVG i appens farger av samme grunn.
Bytt til ett sett SVG-ikoner med samme strektykkelse og farge. Emojier i selve spørsmålene (spillinnhold) kan bli stående til senere.

## Åpne valg for Trym (prioritert)
1. **Startprisene stemmer ikke.** Bare Los Tacos Torggata er bekreftet til 59 kr / 0,4. Forslag: kartet lanseres med de prisene du eller en venn har sjekket på stedet (bilde av menyen med dato), og Alchemist og Mastermind legges inn med prisen fra menyen der.
2. **Hvor kommer pulsen fra?** Det finnes ingen åpen kilde for «hvor fullt er det nå». Google viser travelhet i sin egen app, men den er ikke tilgjengelig for oss på en lovlig måte. Forslag: en knapp «Hvor fullt er det?» (rolig / litt / fullt) for brukere som står ved baren. Svarene varer 60 minutter. Uten svar vises en grå prikk.
3. **Server og kostnad.** Forslag: Cloudflare Worker + D1 + e-post, innenfor gratisnivået. Google Maps-nøkkel for Android trengs også, og den bør ha et budsjettak i Google Cloud.
4. **Alkoholloven og Apple 1.4.3.** Forslag: ingen betalte plasseringer, ingen «billigst»-liste, og nøytral tekst. Vil du være helt sikker, still Helsedirektoratet spørsmålet før lansering.
5. **Navn på sletteknappen.** Forslag: «Slett data», siden det ikke finnes noen konto. Den sletter alt og oppfyller Apples krav.
6. **Emojier.** Forslag: fjern fra grensesnittet nå, behold i spillinnholdet.
7. **Rekkefølge.** Forslag: lanser 1.0 uten kart først (den er nær ferdig), og send 1.1 som oppdatering. Da kommer ikke kartet i veien for den første godkjenningen hos Apple.

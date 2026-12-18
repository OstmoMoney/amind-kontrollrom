# Buzzed – validering

**Dato:** 2026-12-06 · **Vurdering: GO (betinget)**. Publiser, men bare etter personvern, 18+-rating og ekte kjøp.

## Er problemet ekte?
Ja. Drikkespill-apper er en etablert nisje med bevist etterspørsel. Største kjente konkurrent, Picolo (Marmelapp), har ifølge tredjepartsestimater ca. 8M installasjoner på Android og 9,6M på iOS, 47,5K anmeldelser, 39,4K månedlige aktive og under 10K USD i estimert månedlig inntekt, alt fra kjøp i appen, uten reklame. Installasjonstrenden på iOS er fallende.
Kilder: [AppGoblin Android](https://appgoblin.info/apps/com.picolo.android), [AppGoblin iOS](https://appgoblin.info/apps/1001473964/trends). Dette er skrapte estimater, ikke tall fra utgiver.

## Hva vi vet og ikke vet
- Kjent: nisjen har mange millioner nedlastinger, men lav inntekt per bruker (under 10K USD/mnd for markedsleder, estimert).
- Ukjent: størrelsen på hele kategorien, Kings Cup-tall og Buzzeds forventede konvertering. Ingen Sensor Tower/App Magic-data hentet. Ikke gjettet.

## Konkurranse og hull
Konkurrenter: Picolo, Kings Cup-varianter, andre «party game»-apper. Mulige hull (fra koden, ikke bekreftet i markedet):
- Intensitetsskala fra Chill til Blasted, fem moduser i én app.
- Norsk og japansk i tillegg til engelsk.
- Mørkt glassdesign.

Svakhet: lav betalingsvilje i kategorien. Pro-lås er en bonus, ikke en forretningsplan. Realistisk mål er hobbyinntekt.

## Regler i butikkene
- Apple: aldersspørreskjema. 18+ dekker referanser til alkohol. Retningslinje 1.4.3 (gjengitt i forum, må sjekkes mot offisiell tekst) forbyr apper som oppfordrer til overdrevent alkoholforbruk eller til at mindreårige drikker. Formuler tekster som sosial lek, ikke «drikk mest mulig». Modusen «Blasted» og blackout-tekst er risikable og bør gjennomgås.
- Google Play: IARC-spørreskjema. Feilsvar kan gi avvisning. I EØS, UK m.fl. kan mindreårige blokkeres fra 18+-apper.

Kilder: [Apple age ratings](https://developer.apple.com/help/app-store-connect/reference/age-ratings), [Google Play content ratings](https://support.google.com/googleplay/answer/6209544?hl=en), [Apple-forum om 1.4.3](https://developer.apple.com/forums/thread/688592).

## Tillegg 2026-12-18: ølkart, navbar og innsending av priser

**Vurdering: GO (smal), bare Oslo først.** Problemet (finne en bar med grei ølpris i nærheten) er ekte, men det er allerede godt dekket. Buzzed vinner ikke på prisdata alene. Verdien er at kartet ligger i appen folk allerede har oppe på vorset, i øyeblikket gjengen skal videre.

### Konkurrenter (funnet 2026-12-18)
| Tjeneste | Hva den har | Kilde |
|---|---|---|
| PilsPosten | «402 steder» i Oslo, egen kartside, pris per 0,4 og 0,5, happy hour-pris. Tar imot rettelser fra brukere og barer. Ingen dato per pris. | [pilsposten.com/en/oslo](https://www.pilsposten.com/en/oslo) |
| Pilsguiden | Liste over Oslo, «basert på 592 priser», alt per halvliter. Median i Oslo 120 kr/0,5. Ingen dato. | [pilsguiden.no/liste/oslo](https://www.pilsguiden.no/liste/oslo) |
| Ølpriser og Happy Hour (iOS) | Kart, sortering på pris, happy hour, brukere kan oppdatere priser (fra søketreff, ikke åpnet) | [App Store](https://apps.apple.com/us/app/id1451884316) |
| CheapBeer (iOS) | Navnet tyder på samme formål. Ikke undersøkt. | [App Store](https://apps.apple.com/bb/app/cheapbeer/id6517353954) |

Ukjent: nedlastinger og inntekt for disse. Peekly, App Magic og Sensor Tower er ikke koblet til, så ingen tall er hentet.

### Hullet
- Ingen av dem ligger i en festapp. Buzzed har brukeren *på* vorset.
- Ingen viser hvor mye folk det er akkurat nå. Det er også det vanskeligste å få ærlige data på (se PRD, «Puls»).
- PilsPosten tar imot rettelser, så «brukere sender inn pris» er ikke nytt. Godkjenning før publisering er ryddigere, men ikke et salgsargument.

### Risiko som må ha eier før bygging
1. **Apple 1.4.3:** en drikkelek som i tillegg viser vei til billig øl, kan leses som oppfordring til mer drikking. Teksten må handle om å finne et sted, ikke «billigst fyll». Ingen rangering med «billigst» som overskrift.
2. **Alkoholloven § 9-2:** reklame er «enhver form for massekommunikasjon i markedsføringsøyemed», og det gjelder også mobiltjenester. Helsedirektoratet har gitt pålegg for omtale av øl på bryggeriers nettsider. Jeg fant ingen avgjørelse om uavhengige prisguider. Så lenge ingen bar betaler eller blir fremhevet, er risikoen trolig lav, men det er ikke avklart. Kilde: [Helsedirektoratet § 9-2](https://www.helsedirektoratet.no/rundskriv/alkoholloven/kapittel-9-reklameforbud/-9-2.reklame-for-alkoholholdig-drikk).
3. **Prisdata eldes.** Ingen av konkurrentene daterer prisene. Vi skal datere hver pris og vise datoen.
4. **Ikke kopier PilsPosten eller Pilsguiden.** De kan brukes til å sjekke et tall, ikke som datakilde.

### Startprisene Trym ga: sjekket 2026-12-18
Ingen av de tre er bekreftet slik Trym skrev dem. Ingen av dem legges inn før de er bekreftet.

| Sted | Trym | Funnet | Adresse | Status |
|---|---|---|---|---|
| Alchemist Bar & Bakgård | 59 kr / 0,4 | PilsPosten: 63 kr / 0,4 og 79 kr / 0,5. Pilsguiden: 73 kr / 0,5. | Pløens gate 4, 0181 Oslo ([InTravel](https://intravel.net/oslo/nightlife/alchemist-bar-and-bakgard)). PilsPosten plasserer den på St. Hanshaugen, som ikke passer med adressen. | **Avvik.** 59 er ikke funnet noe sted. |
| Mastermind | 59 kr / 0,4 | PilsPosten: 68 kr / 0,4 og 85 kr / 0,5 (Grønland). Pilsguiden: to avdelinger, Bjørvika 73 kr / 0,5 og Telegrafen 86 kr / 0,5. | Schweigaards gate 17, 0191 Oslo, bare fra en stillingsannonse på FINN. | **Avvik**, og uklart hvilken avdeling. |
| Los Tacos | 59 kr / 0,4 til kl. 21 | PilsPosten: Los Tacos Torggata 59 kr / 0,4, happy hour 55 kr. Pilsguiden: tolv avdelinger, alle 74 kr / 0,5. | Ikke funnet for Torggata. | **Prisen stemmer for Torggata.** Grensen kl. 21 og adressen er ikke funnet. Gjelder trolig ikke alle tolv. |

Åpningstider funnet: bare Alchemist (InTravel): søn–tor 15:00–02:30, fre 14:00–03:30, lør 15:00–03:30. Udatert.

Kilder: [PilsPosten Oslo](https://www.pilsposten.com/en/oslo), [Pilsguiden Oslo](https://www.pilsguiden.no/liste/oslo), [InTravel Alchemist](https://intravel.net/oslo/nightlife/alchemist-bar-and-bakgard), [FINN-annonse Mastermind](https://www.finn.no/434104795).

## Go/no-go
**GO.** Appen er 88 % ferdig og kostnaden ved å publisere er lav. Vilkår før utgivelse:
1. Personvernerklæring og aldersgrense 18+ i begge butikker.
2. Gjennomgang av innhold mot Apple 1.4.3 (spesielt Blasted).
3. Ekte kjøp mot butikkene. RevenueCat er koblet inn i pro.js (`a8975f4`, `apple-redesign`), men er ikke testet mot butikkene (oppdatert 2026-12-07).
4. Test på ekte iOS- og Android-telefoner.

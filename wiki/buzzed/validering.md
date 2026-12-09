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

## Go/no-go
**GO.** Appen er 88 % ferdig og kostnaden ved å publisere er lav. Vilkår før utgivelse:
1. Personvernerklæring og aldersgrense 18+ i begge butikker.
2. Gjennomgang av innhold mot Apple 1.4.3 (spesielt Blasted).
3. Ekte kjøp mot butikkene. RevenueCat er koblet inn i pro.js (`a8975f4`, `apple-redesign`), men er ikke testet mot butikkene (oppdatert 2026-12-07).
4. Test på ekte iOS- og Android-telefoner.

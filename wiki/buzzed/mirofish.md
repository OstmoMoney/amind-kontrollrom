# Buzzed – MiroFish: ølkart og navbar

**Dato:** 2026-12-18. **Modellert, ikke ekte brukere.** Personaene er laget ut fra målgruppen i PRD-en og det vi fant i valideringen. Ingen er spurt. Bruk funnene som hypoteser og sjekk dem med ekte folk før lansering.

Konseptet som ble testet: navbar nederst (Spill, Kart, Slett data), kart over barer i nærheten med ølikon og pulserende sirkel, pris per 0,4, «Åpne i kart», og innsending av pris.

## Personaene

**1. Sara, 23, student på Blindern.** Vors i kollektivet, går ut to ganger i uka, sjekker pris før hun velger sted.
- Liker: pris per 0,4 på samme mål overalt. Knappen som åpner veibeskrivelse.
- Liker ikke: en pris uten dato. «Har den stått der siden 2024?»
- Signal: **sterkt**, hvis prisene stemmer de første gangene. Én feil pris, og hun går tilbake til PilsPosten.

**2. Jonas, 27, jobber i Bjørvika.** Bruker Buzzed på vorset, men drar ofte til samme to steder.
- Liker: pulsen, hvis den faktisk viser at det er folk der.
- Liker ikke: puls som ser ut som den er gjettet. Gul overalt hele kvelden = han slutter å se på den.
- Signal: **middels**. Kartet er kjekt, men ikke grunnen til å åpne appen.

**3. Mei, 25, japansk utvekslingsstudent.** Bruker appen på engelsk og japansk.
- Liker: kartet hjelper henne å finne steder hun ikke kjenner.
- Liker ikke: om kartet bare er på norsk, eller om posisjonsspørsmålet kommer før hun forstår hvorfor.
- Signal: **sterkt**, gitt oversettelse og en tydelig grunn til posisjon.

**4. Henrik, 31, forsiktig med personvern.** Spiller på hjemmefest, deler ikke posisjon med apper uten grunn.
- Liker: at kartet virker uten posisjon (han kan dra kartet selv). At «Slett data» faktisk sletter.
- Liker ikke: en konto, en e-post eller sporing for å sende inn en pris.
- Signal: **svakt** for kartet, **positivt** for appen hvis den ikke maser.

## Adopsjonssignal samlet
Kartet øker trolig hvor ofte appen åpnes en utekveld, men det trekker ikke nye brukere alene. Prisene må stemme, ellers forsvinner tilliten raskt. Pulsen er det mest spennende og det mest skjøre punktet.

## Topp 3 å fikse FØR bygging
1. **Dato på hver pris** («sjekket 18. des.») og ingen pris uten kilde. Ingen tall fra oss selv.
2. **Ærlig puls:** vis puls bare når det finnes ferske data. Ellers en stille, grå prikk med «ingen data nå». Aldri gjettet farge.
3. **Kart uten tvang:** posisjon spørres først når kartet åpnes, med én setning om hvorfor. Sier brukeren nei, åpnes kartet over Oslo sentrum. Innsending krever ingen konto eller e-post.

## 2026-12-19: stemningssirkel, «Jeg er her» og pristips (`381a211`)

Samme personaer. **Modellert, ikke ekte brukere, og ikke sett på skjerm.**
- **Sara:** tipset sitt ser hun i baren med en gang, men ingen andre gjør det før det finnes en server.
- **Jonas:** puls fra egne innsjekkinger sier ingenting om hvor andre er. Signalet for pulsen er **svakt** til innsjekkinger deles.
- **Mei:** «ここにいます» og teksten for tom pris må sjekkes på telefon.
- **Henrik:** innsjekkingen lagres bare på telefonen og slettes med «Slett data».

**ISO (27001/27701), kort:** nye data er bar-ID og tidspunkt, og pristips (sted, adresse, pris, mål, kommentar). Lagret lokalt, maks 100 av hver, slettes med «Slett data», listet i personvernutkastet. Innsjekking sendes ikke ut av telefonen. **Før serveren kobles på:** personvernerklæringen må beskrive innsending og installasjons-ID.

## 2026-12-19: glassdesignet (`82f54df`)

Vurdert med de samme personaene. **Modellert, ikke ekte brukere, og ikke sett på skjerm.**
- **Sara og Jonas:** glass og rosa glød passer en utekveld. Risikoen er lesbarhet over et lyst kartfelt eller i sterkt lys utendørs.
- **Mei:** japanske kickers faller tilbake fra mono til systemfonten. Sjekk at «データ削除» får plass i navbaren.
- **Henrik:** ingen endring i tillit, siden flyt og tekst om posisjon er uendret.
- **Sjekk på telefon:** kontrast i navbar og kartkort, og Android, der glasset er tonet uten levende uskarphet.

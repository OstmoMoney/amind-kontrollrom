---
name: pre-launch-qa
description: Bruk før lansering eller innsending. Tester det som oftest ryker hos ekte brukere - uten nett, tilstand som forsvinner, dobbelttrykk, mørk modus, tomme tilstander, tillatelser og feilmeldinger.
---

# Pre-launch QA

Test som en utålmodig bruker på dårlig nett. Rapporter funn, ikke inntrykk.

## Sjekker

Gå gjennom alle. For hver: **ok**, **feil** (med fremgangsmåte for å gjenskape) eller **ikke testet** (med grunn).

1. **Uten nett.** Slå av nettet midt i en handling. Får brukeren en forståelig melding? Går det tapt noe? Henter appen seg inn når nettet kommer tilbake?
2. **Tregt nett.** Vises det at noe laster? Kan brukeren trykke to ganger og få to bestillinger?
3. **Tilstand.** Lukk og åpne appen, last siden på nytt, gå tilbake. Er skjema, handlekurv og innlogging der fortsatt?
4. **Dobbelttrykk.** Trykk raskt flere ganger på alle knapper som lagrer, betaler eller sender. Skal bare skje én gang.
5. **Tomme tilstander.** Ny bruker uten data: sier skjermen hva som skal stå der og hvordan man kommer i gang?
6. **Feil.** Ugyldig inndata, utløpt økt, 404 og 500. Meldingen skal si hva som gikk galt og hva brukeren kan gjøre.
7. **Mørk og lys modus.** All tekst lesbar, ingen hvite bokser i mørk modus, ikoner synlige.
8. **Skjermstørrelser.** Liten telefon (320 px bred), stor telefon, nettbrett, bred skjerm. Ingenting skal kuttes eller overlappe.
9. **Tastatur og skjermleser.** Alt kan nås med Tab, fokus er synlig, bilder og knapper har navn.
10. **Tillatelser.** Si nei til varsler, kamera og posisjon. Appen skal virke videre og forklare hva som mangler.
11. **Lange og rare verdier.** Veldig lange navn, emoji, æøå, tomme felt, store tall.
12. **Betaling.** Avbrutt kjøp, avvist kort (testkort), gjenoppretting av kjøp. Bare i testmodus.

## Slik tester du

- Har rollen din nettleserverktøy, klikk gjennom selv. Ellers les koden og finn stedene der sjekken ville feilet.
- Endre ikke filer hvis rollen din er lesetilgang.
- Kjør aldri ekte betalinger, og send aldri ekte e-post eller varsler.

## Lever

En tabell med sjekk, resultat og bevis (fil:linje eller trinnene du fulgte). Sorter feilene: blokkerer lansering, bør fikses, pirk.

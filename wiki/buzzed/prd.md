# Buzzed – PRD

## Problem
Folk som allerede er i gang med en fest vil ha noe å gjøre sammen. De fleste drikkeleker er enten enkle kortspill eller apper med billig uttrykk, ofte bare på engelsk. Det er vanskelig å tilpasse intensiteten til stemningen i rommet.

## Målgruppe
Voksne (18+) som drikker sammen i vennegjenger, på forfester og hjemmefester. Først norske, deretter engelsk- og japansktalende. Én telefon deles rundt.

## Løsning
En mobilapp med fem spillmoduser og en intensitetsskala fra Chill til Blasted. Rask å starte, ingen konto, mørkt glassdesign.

## Kjernefunksjoner (prioritert)
1. **Fem moduser:** Never Have I Ever, Imposter, Spin the Bottle, Risk It, ZYN Box. (Ferdig)
2. **Intensitetsnivåer** fra Chill til Blasted. (Ferdig)
3. **Språk:** norsk, engelsk, japansk via i18n.js. (Ferdig)
4. **Pro / Party Pass:** låser opp ekstra innhold. RevenueCat er koblet inn i pro.js med tester (`a8975f4`, branchen `apple-redesign`). Ekte kjøp mot App Store og Google Play er ikke testet. (Delvis)
5. **18+-rating, personvernerklæring** og butikktekster. (Mangler)
6. **Analyse (PostHog)** for å se hvilke moduser som brukes. (Valgfritt, mangler)

## Hvordan det fungerer (brukerflyt)
Åpne appen → språk velges fra telefonen → velg modus → velg intensitet → legg inn spillere (der modusen krever det) → spill mens telefonen deles rundt → avslutt eller bytt modus. Pro-innhold viser en kjøpsskjerm. Kjøp lagres lokalt og kan gjenopprettes.

## Suksesskriterier
- Publisert i App Store og Google Play med 18+-rating, uten avvisning.
- Ingen krasj ved test på minst én ekte iPhone og én Android.
- Pro-kjøp fungerer og kan gjenopprettes.
- Forslag til mål etter 3 måneder (ikke belagt, Trym bestemmer): 5 000 nedlastinger og 2 % Pro-konvertering.

## Ikke-mål
- Ingen kontoer eller nettspill.
- Ingen reklame.
- Ingen tilskyndelse til overdreven drikking, og ingen mindreårige brukere.
- Ingen salg av eller henvisning til alkohol.

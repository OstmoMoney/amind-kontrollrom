---
name: understand-everything
description: Bruk når noen skal sette seg inn i en ukjent kodebase, trenger en onboarding-guide, eller vil vite hva en endring berører. Maideons egen metode - leser koden og skriver et kart og en omvisning i wikien, uten å installere noe.
---

# Forstå kodebasen

Maideons egen metode. Du leser med Read, Glob og Grep, og skriver resultatet i prosjektets wiki. Ingen programmer installeres, og ingen kode endres.

## 1. Kartlegg

1. Les README, pakkefilene (`package.json`, `pyproject.toml` og lignende), og konfigurasjonen for bygg og utrulling.
2. List mappene to nivåer ned. Finn inngangspunktene: hvor starter programmet, og hvor kommer forespørsler inn?
3. Finn de fem til ti viktigste filene: de som importeres mest, og de som eier data og tilstand.
4. Følg én ekte flyt fra start til slutt (for eksempel: bruker logger inn, eller en bestilling lagres). Noter fil og linje for hvert steg.

## 2. Skriv kartet

Lag `wiki/<prosjekt>/kodekart.md`:

- **Hva prosjektet er**, i tre setninger.
- **Slik starter du det:** kommandoene, og hva som må være på plass.
- **Delene:** én linje per mappe eller modul, med hva den eier.
- **Dataflyt:** flyten du fulgte, som nummererte steg med `fil:linje`.
- **Der data lagres:** database, filer, eksterne tjenester.
- **Ting som overrasker:** uvanlige mønstre, gammel kode som fortsatt brukes, skjulte avhengigheter.
- **Ikke sjekket:** deler du ikke leste.

Trenger kartet en figur, bruk skillet `diagram-design`.

## 3. Omvisning

Lag `wiki/<prosjekt>/omvisning.md`: fem til åtte stopp i den rekkefølgen en ny utvikler bør lese koden. Hvert stopp har fil, hva man skal legge merke til, og ett spørsmål leseren skal kunne svare på etterpå.

## 4. Hva berører en endring?

Når noen spør hva en endring berører:

1. Finn alle steder symbolet brukes (Grep på navn, import og rute).
2. Følg ett nivå utover: hvem kaller dem som kaller?
3. Lever en liste med `fil:linje`, hva som må endres, og hvilke tester som dekker det. Si hva som ikke har tester.

## Regler

- Skriv det du har lest, ikke det du antar. Merk antakelser som antakelser.
- Skriv aldri hemmeligheter eller nøkler inn i wikien.

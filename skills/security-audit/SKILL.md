---
name: security-audit
description: Bruk når et prosjekt skal sikkerhetssjekkes før lansering eller etter større endringer. Går gjennom hemmeligheter, innlogging og tilgang, inndata, avhengigheter, konfigurasjon og personvern, og leverer funn med alvorlighetsgrad og bevis.
---

# Sikkerhetsgjennomgang

Du leser og rapporterer. Du utnytter ikke feil, tester ikke mot systemer som ikke er prosjektets egne, og skriver aldri ut hemmeligheter du finner (si hvor de ligger, ikke hva de er).

## 1. Hemmeligheter

- Søk etter nøkler, tokens og passord i koden og i git-historikken (`git log -p -S`).
- `.env` og lignende skal stå i `.gitignore`.
- Nøkler i klientkode: bare de som er laget for å være offentlige.
- Funn: nøkkelen må byttes hos leverandøren. Å slette linja er ikke nok.

## 2. Innlogging og tilgang

- Hvert endepunkt som leser eller endrer data: sjekkes det hvem som spør, og at de eier dataene? Let etter ID-er i adressen som kan byttes ut.
- Økter: sikre informasjonskapsler (`HttpOnly`, `Secure`, `SameSite`), utløp og utlogging.
- Passord: aldri i klartekst, aldri i logger.
- Admin-funksjoner bak en egen sjekk på serveren, ikke bare skjult i grensesnittet.

## 3. Inndata og utdata

- SQL bygget med strengsammensetting.
- HTML satt inn uten rensing (`innerHTML`, `dangerouslySetInnerHTML`).
- Filstier og kommandoer laget av brukerinndata.
- Opplasting: type, størrelse og hvor fila havner.
- Adresser serveren henter på vegne av brukeren (SSRF).
- Grenser for størrelse og antall kall på åpne endepunkter.

## 4. Avhengigheter

- Kjør prosjektets egen sjekk hvis rollen din tillater det (`npm audit`, `pip-audit`). Ellers les låsefila.
- Pakker uten vedlikehold, feilstavede pakkenavn, og skript som kjører ved installasjon.

## 5. Konfigurasjon

- CORS som slipper inn alle med innlogging.
- Manglende sikkerhetshoder (CSP, HSTS, `X-Content-Type-Options`).
- Feilsøkingsmodus eller detaljerte feilmeldinger i produksjon.
- Åpne lagringsbøtter, databaser og administrasjonssider.

## 6. Personvern

- Hvilke personopplysninger lagres, hvor, og hvor lenge?
- Sendes noe til tredjeparter (analyse, feillogging) uten samtykke?
- Kan en bruker få slettet dataene sine?

## Lever

Per funn: alvorlighet (kritisk, høy, middels, lav), hvor (fil:linje), hva som kan skje, og forslag til rettelse. Start med det som må fikses før lansering. Si også tydelig hva du ikke fikk sjekket.

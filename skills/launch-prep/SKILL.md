---
name: launch-prep
description: Bruk ved starten av hvert nye prosjekt. Sjekkliste for det som må være på plass før noe kan lanseres - landingsside, hosting, CI, analyse, betaling og butikkoppføring - tilpasset prosjekttypen.
---

# Launch-prep

Kjør denne tidlig, ikke uka før lansering. Målet er en liste over hva som mangler, i riktig rekkefølge.

## 1. Finn prosjekttypen

Les `package.json`, `app.json`/`eas.json`, `wrangler.toml`, `vercel.json` og README.

| Type | Kjennetegn |
| --- | --- |
| Nettside / webapp | Next, Vite, Astro, ren HTML |
| Mobilapp | Expo / React Native, `eas.json` |
| API / tjeneste | Workers, Node-server uten UI |

## 2. Gå gjennom lista

Marker hvert punkt som **ok**, **mangler** eller **gjelder ikke**, med fil eller lenke som bevis.

**Alle prosjekter**
- Git-repo med `.gitignore`, og ingen hemmeligheter i historikken.
- README som sier hvordan prosjektet startes.
- Miljøvariabler i `.env.example`. Ekte verdier bare i `.env` eller hos leverandøren.
- En kommando som bygger, og en som tester.
- Personvernerklæring og vilkår hvis prosjektet lagrer noe om brukere.

**Nettside / webapp**
- Landingsside som sier hva det er, for hvem, og én tydelig handling.
- Hosting med forhåndsvisning per endring (Vercel eller Cloudflare Pages).
- Eget domene og HTTPS.
- Tittel, beskrivelse, delingsbilde (Open Graph) og favicon.
- Analyse (PostHog eller lignende) med samtykke der det kreves.
- Betaling (Stripe) i testmodus først, hvis prosjektet tar betalt.

**Mobilapp**
- Bundle-ID, appnavn, ikon og splash.
- EAS-profil for test og produksjon.
- Kjøp i app via RevenueCat hvis appen tar betalt.
- Butikkoppføring: navn, undertittel, beskrivelse, søkeord, skjermbilder, aldersgrense, personvernetikett.
- Testgruppe (TestFlight / intern test) før innsending.

**API / tjeneste**
- Helsesjekk-endepunkt.
- Feillogging et sted noen ser.
- Grenser for antall kall og størrelse på forespørsler.

## 3. Lever

Skriv en kort liste, sortert etter hva som blokkerer lansering:

1. Må fikses før lansering.
2. Bør fikses.
3. Kan vente.

For hvert punkt som krever en konto (Vercel, Stripe, PostHog, RevenueCat, Apple, Google): si hvilken, så brukeren kan koble til i Maideon-panelet. Opprett aldri kontoer og legg aldri inn nøkler selv.

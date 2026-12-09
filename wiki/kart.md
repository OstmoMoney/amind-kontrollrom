# Kart — hvem gjør hva, a til å

Oversikt over agent-byen: kjeden, rutinene, hva som alltid gjelder, alternativer, og hva som ikke er aktivt.

## Byggekjeden (manuell, startes av deg)
1. **Resepsjonisten** (haiku) — tar imot alt, sender til rett agent.
2. **Prosjektstarteren** (sonnet) — nytt hus + mappe + stack + GitHub + kjører `launch-prep`.
3. **Produktsjefen** (sonnet) — validér + PRD + `MiroFish` (simuler målgruppe) før bygg.
4. **Byggeren** (sonnet) — koder etter `design.json` + `design-inspirasjon`. Commits, pusher aldri.
5. **Testeren** (sonnet) — expo-doctor + `pre-launch-qa`.
6. **Standardvakten** (sonnet) — sjekker at standardene er fulgt.

## Faste rutiner (går av seg selv)
- **Vokteren** — Buzzed hver morgen (daglig 08:00). Har en lagret `bypassPermissions` (se [buzzed/claude-settings](buzzed/claude-settings.md)), som motsier «skrivebeskyttet» i rapportene. Uavklart.
- **Standardvakten** — standard-sjekk (ons 09:00)
- **Postmannen** — ukesrapport på e-post (man 08:00)
- **Bibliotekaren** — oppdaterer wikien (søn 20:00)

## Alltid (uansett type — app/nettside/system/API)
design.json · launch-prep · pre-launch-qa · mirofish · testing · cloudflare · BLA · ISO. Tilpasses typen (se «Slik jobber vi» 3b), men hopp aldri over uten å si hvorfor.

## Flere alternativer (hva vi velger mellom)
- **UI-referanser:** design-inspirasjon (hovedkilde) · Mobbin (login) · WebSearch
- **QA:** Playwright (web) · mobile-agent-testers (emulator)
- **Paywall:** RevenueCat (app) · Stripe (web)
- **Salg/fundraising:** seed-* (investorer) · Sellbird (kjøpere) — før launch
- **Video:** Higgsfield (koblet) · LTX-2 (åpen, GPU)
- **Markedsdata:** Apify · Peekly · AppMagic · Sensor Tower

## Ikke aktivt — og hvorfor
- **Blender-smeden** — avslått; trenger Blender + CLI-Anything.
- **Composio** — krever din OAuth per app.
- **Apify-kjøring** — katalog gratis, kjøring krever din token.
- **Lemo/LemonSlice** — proprietær, ikke open source (bruk LTX-2).
- **Mobbin** — krever login, ikke auto-tilgjengelig.
- **seed-closer / Sellbird utsending** — installert, men e-post krever din Gmail/inbox + godkjenning.
- **Hosting/RevenueCat/PostHog-kontoer** — kode klar (RevenueCat er committet på `apple-redesign`, `a8975f4`). Produksjonsbygg stoppes til `EXPO_PUBLIC_PRIVACY_URL` og RevenueCat-nøkkel er satt (`358daca`). Du må opprette kontoene. For Buzzed-personvern foreslås Cloudflare Pages, ikke Vercel Hobby (kommersiell bruk, se [personvern](buzzed/personvern.md)).

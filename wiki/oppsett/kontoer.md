# Kontoer & innlogging — oversikt + trinnvis guide

Skrevet 2026-12-08. Dette er både **oversikten** over alt vi har/kan bruke, og **guiden** for det du må opprette.

**Tegn:** ✅ klart · 🔴 du må opprette/logge inn · ⚠️ jeg fikser (ikke din jobb) · ⬜ valgfritt/senere

---

## ✅ Hva vi allerede har
- **GitHub** — konto `OstmoMoney` (all kode + repoer)
- **Cloudflare** — konto koblet (hosting, database D1, bot-vern Turnstile)
- **Kreativ-MCP + Higgsfield** — video/bilde/lyd/3D (koblet)
- **Skills** — design-inspirasjon, launch-prep, pre-launch-qa, brag, alle seed-*, i-have-adhd
- **Maskinverktøy** — `gh`, `eas`, `node`, `python`, `ffmpeg`, `ollama`

---

## 🔴 Hva DU må opprette (i rekkefølge)

### Gjør nå — gratis, ~5 min hver
**1. Cloudflare R2 (fillagring)**
- Gå til dash.cloudflare.com → venstre meny **R2 Object Storage** → **Enable / Get started** → godta vilkårene.
- Ber om et kort på fil, men belaster ikke på gratisnivå (10 GB).
- Si «R2 på», så lager jeg bøtta og deployer knittingbysiri.

**2. PostHog (analyse — se hva brukere faktisk gjør)**
- posthog.com → **Get started free** → velg **EU**-region → lag et prosjekt.
- Kopier «Project API Key». Si fra, så kobler jeg den inn (nøkkelen er trygg å dele, den er offentlig).

### Når et prosjekt skal ta betalt
**3. Stripe (betaling på nettside)**
- stripe.com → **Start now** → lag konto. Start i **testmodus** (gratis, ingen bedriftsinfo nødvendig ennå).
- Jeg kobler testnøkler. Live-nøkler setter du på når du vil ta ekte betaling.

**4. RevenueCat (betaling i app — App Store + Google Play med én kobling)**
- revenuecat.com → **Sign up** (gratis opp til ca. $2,5k/mnd omsetning).
- Krever Apple/Google-kontoene under først.

### Når en APP skal i butikk
**5. Apple Developer ($99/år)**
- developer.apple.com/programs → **Enroll** med din Apple ID. Godkjenning tar 24–48 timer — start tidlig.

**6. Google Play Console ($25 engang)**
- play.google.com/console/signup → betal $25 → ID-verifisering (kan ta et par dager).

### E-post for rapporter
**7. Postmannen (ukesrapport på e-post)**
- Trenger en e-postkonto koblet til (Outlook/Gmail). Si fra, så viser jeg nøyaktig hvor i Maideon du kobler den — og vi sjekker at den ikke er utløpt (en agent hadde utløpt innlogging før).

---

## ⬜ Valgfritt / senere
- **Vercel** — IKKE nødvendig for oss. Vi hoster på Cloudflare, så nettsiden ER landingssiden. Hopp over.
- **Composio** — la en agent poste til Instagram/Slack/X osv. (konto + innlogging per app). Når vi vil automatisere sosiale poster.
- **Apify / Peekly / App Magic** — markedsdata i validér-fasen. Gratis-tier holder til å begynne.

---

## ⚠️ Hva JEG fikser (ikke din jobb)
- **humanizer** — installere skillen (agentene bruker den til å fjerne «KI-språk» i tekst)
- **MiroFish** — laste ned + sette opp Neo4j (test på liksom-brukere før lansering). `ollama` er alt på plass.
- Sjekke at **marketingskills** og **Playwright** faktisk er installert

---

## Hvor dette kobles inn i løypa
- R2 = steg 9 (web) · PostHog/Stripe = steg 10–11 · domene = steg 12–13 · Apple/Google/RevenueCat = app steg 11–13.
- Alt 🔴 ligger etter «klar til publisering» — bortsett fra R2 og e-post, som er små engangsting.

# KnittingBySiri: ISO 27001 / 27701 (sjekkliste)

Status: **MVP bygget og testet lokalt, ikke utrullet** (2026-12-07, Byggeren). Dette er ikke sertifisering. 42001 gjelder ikke: ingen KI-funksjoner.

## Dataflyt (slik det er bygget)

| Data | Hvor | Hvem har tilgang | Lagringstid |
|---|---|---|---|
| Navn, e-post | D1 `user` | Brukeren, drifteren | Til kontoen slettes |
| Økter, med IP-adresse og nettlesertype | D1 `session` | Drifteren | Til utlogging eller sletting; utløper (Better Auth-standard, 7 dager) |
| Google-tokens (når Google brukes) | D1 `account` | Drifteren | Til kontoen slettes. **Ikke kryptert i MVP** |
| Passnøkler (offentlig nøkkel) | D1 `passkey` | Drifteren | Til kontoen slettes |
| Tellere for rate limiting (nøkkel med IP) | D1 `rateLimit` | Drifteren | **Ingen opprydding ennå** |
| Opplastede PDF-er | R2, nøkkel `u/<bruker>/<id>.pdf` | Bare eieren, via Worker | Til filen eller kontoen slettes |
| Oppskriftsdata, strikketøy, notater, lesetilstand | D1 `patterns`, `projects` | Bare eieren | Til de slettes |
| Gjestens siste PDF og tellerstand | IndexedDB og localStorage | Bare brukeren (og andre på samme enhet) | Til «Fjern fra enheten» (filen) eller nettleserdata slettes |
| Kopi av tellerstand for innloggede | localStorage | Samme enhet | Fjernes ved utlogging og sletting av konto |
| Katalogen | Fil i koden | Alle | Til den fjernes |

Tredjeparter: Cloudflare (drift, Turnstile), Google (innlogging, hvis konfigurert). Ingen analyse eller sporing.

## Tiltak

- [x] Eierskapssjekk på hvert API-kall og hver filhenting. Andres id gir 404. Testet i Vitest og over HTTP i Playwright
- [x] Filtype (innhold) og størrelse kontrolleres på serveren; 20 MB per fil, 200 MB per bruker. To samtidige opplastinger kan gå litt over kvoten
- [x] Secrets utenfor koden og git. Uten hemmeligheter er innlogging avslått
- [x] Sikkerhetsheadere (`public/_headers`) og CSP (Astro, med hasher). `wasm-unsafe-eval` er tillatt for pdf.js
- [x] Turnstile på Google-innlogging, testinnlogging og opplasting. Bare testnøkler er prøvd
- [x] Rate limiting: Better Auth (60/min, D1) og Workers-binding for endringer (120/min per bruker). Lesekall har ingen egen grense
- [x] CSRF: endringer krever riktig `Origin`
- [x] Testinnlogging er ikke med i produksjonsbygget (testet, også med `DEV=1` i miljøet)
- [x] Egne logger har bare metode og feiltype. Better Auth sine egne varsler er ikke gjennomgått fullt ut
- [x] Slette konto (D1 og R2) og eksportere data. Testet
- [ ] Personvernerklæring (siden `/personvern/` er merket utkast; behandlingsansvarlig, grunnlag og kontakt mangler)
- [ ] Rutine og kontaktpunkt for å fjerne innhold etter klage om opphavsrett
- [ ] Backup av D1 avklart
- [ ] WAF og kostnadsvarsel ved utrulling
- [ ] `security-audit` før publisering

## Risiko

| Risiko | Tiltak | Gjenstår |
|---|---|---|
| En bruker får tak i andres filer | Eierskapssjekk og test | `security-audit` |
| Skadelig fil lastet opp | Bare PDF; pdf.js tegner til canvas uten skript, skjemaer eller lenker; `attachment` og `nosniff` ved nedlasting | Ingen virusskanning |
| Opphavsrettsbrudd i katalogen | Lisens, kilde og dato påkrevd, bygget stopper ellers | Klagerutine |
| Noen andre på samme enhet ser gjestens PDF | «Fjern fra enheten» | Beskrevet på `/personvern/` bare kort |
| Datatap | Brukeren kan laste ned PDF og eksportere | Backup av D1 |
| Uventet kostnad | Kvoter | Varsel ved utrulling |

## Lisenskontroll av katalogen (2026-12-07)

- *My Knitting Book*, Miss Lambert, London 1843 (Project Gutenberg 33502). Tittelblad lest. Dødsår ikke funnet; vernet regnes som klart utløpt.
- *The floral knitting book*, London 1847 (Wikimedia Commons). Siden oppgir ingen forfatter og merker verket «public domain».

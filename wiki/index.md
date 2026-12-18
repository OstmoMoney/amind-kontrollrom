# Maideon-wikien

Vedlikeholdes av Bibliotekaren (llm-wiki-mønsteret til Karpathy). Agentene skriver her; du kan også skrive selv.

---

## Slik jobber vi (LES DETTE FØRST — hver kjøring)

Trym er streng på at vi faktisk TAR I BRUK det han har gitt oss. Å bygge noe uten å bruke verktøyene, designet og standardene regnes som **ikke ferdig**. Før du begynner:

### 1. Design er aldri valgfritt
Lager eller endrer du UI (skjerm, komponent, farge, tema, animasjon): les `data/design.json` FØRST og følg språket.
- **Velg retning og hold den.** For koselige forbruker-apper (f.eks. strikk): **lys + luftig + varm** (krem, ikke svart/flat). For «tech/wow»: mørk + glød. Aldri default-scaffold-tema.
- Mono-uppercase kickers til metadata, statuspiller med ~10 % fargefyll, hårstreker = forgrunnsfarge med alfa (ikke egen grå), serif kan gi håndlaget preg, ett fremhevet element per skjerm.
- Er du i tvil om stil: kjør `Skill design-inspirasjon` (undersøker de 6 referansesidene live). Ikke gjett.

### 2. Bruk verktøyskapet — det som passer
`data/tools.json` er katalogen, og feltet `kind` sier hva hvert verktøy er: `innebygd` (følger med Maideon, i `skills/`), `konto` (brukeren kobler til i panelet) eller `valgfri` (eget program, trengs ikke). Ingen skal installere skills: les `SKILL.md` fra `skills/<navn>/` og følg den. Bruk det oppgaven trenger (ikke alt): `design-inspirasjon` og designbiblioteket i `wiki/_design/` til UI, `WebSearch`/`WebFetch` til research, humanizer/marketing til tekst. Installer/kjør aldri noe som koster penger uten Tryms ja (eller full Maideon-tillatelse).

### 3. Standardene gjelder alltid (se `data/standards.json`)
Byggefaser: validate → prd → **ui-ref** → mvp → launch.
Alltid: testing, cloudflare, bla, iso, **mirofish**, **launch-prep**, **pre-launch-qa**.
- **MiroFish** = simuler brukeradopsjon FØR lansering: bygg personaer av målgruppen og test om de faktisk ville likt/adoptert appen og designet. Gjelder alt brukere kan adoptere, ikke bare persona-prosjekter. Lån konseptet (Ollama+Neo4j, lokalt), ikke AGPL-koden.
- **launch-prep** (`Skill launch-prep`) = ALLTID ved start: vakker landingsside, hosting (Vercel), CI/CD, brukeranalyse (PostHog), paywall (RevenueCat/Stripe), App Store-sjekkliste. Sett opp fra dag én, ikke til slutt.
- **pre-launch-qa** (`Skill pre-launch-qa`) = ALLTID før launch: offline-oppstart, state-persistens (husker skjema ved lukking), debounce (5x trykk = 1 handling), dark mode-lesbarhet, tomme tilstander, avviste tillatelser.
- **Fundraising/salg** (valgfritt per prosjekt): `seed-*`-skillene (marked→investorer→pitch→outreach) og `Sellbird` (finn kjøpere + svar på replies) aktiveres FØR lansering. Utsending krever alltid Tryms Gmail/inbox + godkjenning.

### 3b. Tilpass til prosjekttype — men hopp aldri over
Standarden gjelder **uansett** hva det er (app, nettside, system, løsning, API), men tilpasses:
- **Mobilapp:** full stack — EAS + landing på Vercel, RevenueCat, begge butikker, pre-launch-qa på emulator + ekte enhet.
- **Nettside/webapp:** siden ER landingen, Vercel, Stripe, SEO i stedet for butikk.
- **System/intern løsning:** kort intern «hva/hvorfor»-side, host der det hører hjemme, paywall droppes (si fra).
- **API/backend:** docs-side + nøkkel-signup, metered Stripe.
Faller et punkt bort for typen: **si fra hvorfor**, aldri stille.
- Trym bestemmer hvilke standarder som gjelder per prosjekt (`projects.json`), ikke agenten.

### 4. Lær av forrige gang
Les prosjektets wiki-side (`wiki/<prosjekt>/`) og «Lærdom» nederst før du gjentar noe. Skriv ny lærdom tilbake hit.

---

- [Arkitektur: kontroll-plan](arkitektur/kontroll-plan.md) — parken som kontroll-plan: launch-løypa, playbooks, connections, betal-sperrer (spec)
- [Kontoer & innlogging](oppsett/kontoer.md) — oversikt over alt vi har + trinnvis guide for det Trym må opprette
- [Skills, kontoer og standarder](oppsett/skills-og-standarder.md) — katalogene, hva som er standard og tillegg, og hva som er dekket av hva
- [Logg](log.md) — hva som har skjedd, dato for dato
- [Buzzed](buzzed/index.md)
- [Porsjekthubben](porsjekthubben/index.md)
- [KnittingBySiri](knittingbysiri/index.md)
- [Party-Games-App](party-games-app/index.md) — egen oppføring i `projects.json`, men samme mappe og repo som Buzzed

## Lærdom

- **2026-12-07 — Design:** knittingbysiri ble først laget som Expo-standard i mørk+oransje, og Trym avviste det. Riktig retning for en strikkeapp var **lys, varm, håndlaget** (krem base, serif-brand, salvie/oker status). Lærdom: velg riktig *stemning* for målgruppen, ikke bare «et designsystem». Og kjør MiroFish-simulering for å sjekke målgruppen FØR, ikke etter.
- **2026-12-07 — Lisens:** «gratis oppskrift» betyr ikke at den kan publiseres. For strikking fant vi ingen moderne oppskrifter med CC0/BY/BY-SA, bare gamle bøker i offentlig eiendom. Tell opp lisensgrunnlaget før en katalog loves (se [validering](knittingbysiri/validering.md)).
- **2026-12-07 — Testinnlogging i bygg:** `import.meta.env.DEV` er ikke trygt som sperre. En løs `DEV`-variabel i miljøet (Vitest setter den) tok testinnloggingen med i et produksjonsbygg. Knytt flagget til byggekommandoen, og test det ferdige bygget.
- **2026-12-07 — Byggeren i feil mappe, og tillatelser (gjentatt):** Byggeren startet i feil prosjekt (Party-Games-App i stedet for knittingbysiri), og der var Bash, git og npm avslått. `npm --prefix` og skriving fungerte, men `git -C` ble avslått. Start Byggeren med riktig arbeidsmappe og tillatelser lagt inn i prosjektets settings, ikke bare i oppgaveteksten.
- **2026-12-07 — Etter en drept kjøring (gjentatt):** kjøringer har avsluttet med «kode null» flere ganger (Bibliotekaren, Postmannen, Vokteren, Byggeren). Sjekk disken og kjør testene før du bygger noe. knittingbysiri sin MVP var allerede skrevet, men wikien og `projects.json` sa fortsatt «skjelett».
- **2026-12-07 — Refleksjon: godkjenning som ikke lagres:** Byggeren ble avslått i don't-ask-modus gang på gang 2026-12-06 og 2026-12-07 (ngrok, port 8081, npm, expo install, cloudflared, tsc, Edit). Trym hadde sagt ja, men det lå ikke i prosjektets settings. Byggeren rapporterte flere ganger «ok» med «ingen endringer». Et ja i chat eller innboks er ikke en tillatelse. Maideon må sjekke at tillatelsen står i settings før start, og en blokkert kjøring skal rapporteres som `needs_human`, aldri som `ok`. Gjentatt 2026-12-08: npm ble avslått hos tre agenter samme dag, mens Byggeren kjørte `npm test`. `Party-Games-App/.claude` har ingen npm-regel, så tillatelsen finnes ikke der. Kilden er funnet 2026-12-08: `data/agents.json` gir bare Byggeren npm. Lærdom: når en tillatelse avslås, finn først hvilken kilde som gir den, og skriv rapporten etterpå. Gjentatt 2026-12-13: Vokteren skrev 12.12 at Trym hadde sagt ja til QR-test over cloudflared, men Byggeren kunne ikke starte Expo. Et ja i chat ble altså ikke en tillatelse, selv om rapporten sa det. Lærdom: et ja fra Trym gir ikke en tillatelse før den står i prosjektets settings, og en agent skal rapportere «ikke startet» i stedet for å kalle det gjort.
- **2026-12-07 — Refleksjon: hodeløse rutiner stopper stille:** Vokteren ble stående med utløpt OAuth, og hver daglige kjøring feilet med samme melding. Sjekk innlogging ukentlig, og la rutinen si det tydelig i Maideon-innboksen i stedet for å gjenta feilen.
- **2026-12-07 — Skjermbilder i Playwright:** uten `animations: 'disabled'` fanges inntoningen midtveis, og sidene ser utvasket ut.
- **2026-12-07 — Synk mellom enheter:** å sammenligne innsendt `savedAt` holder ikke, for et ferskt trykk på en gammel skjerm har nyeste tidsstempel. Send også versjonen endringen bygger på (`baseSavedAt`), og la serveren sjekke den i selve UPDATE.
- **2026-12-07 — Refleksjon: kvoten stopper hele kjeden:** Fable 5.2 krever usage credits, og 5-timers-grensen rammet Arkitekten, Produktsjefen, Bibliotekaren og Sikkerhetsvakten. Dette skjedde tre runder på rad, uten at noe ble levert. Lærdom: Maideon bør sjekke kvote og modell før en runde, og spre tunge kjøringer utover døgnet. Budsjettvokteren i `neste.md` er tenkt for dette, men er ikke aktiv ennå. Gjentatt 2026-12-08: Sikkerhetsvakten traff 5-timers-grensen igjen, med reset 11:50.
- **2026-12-08 — Refleksjon: butikkrisikoen ble nevnt flere ganger uten eier:** Alkohol og Apple 1.4.3 sto i validering 2026-12-06, og Standardvakten og Produktsjefen tok det opp samme dag. Først 2026-12-08 fant Arkitekten ZYN/snus, hardt drikkeinnhold og aldersskjermen. Lærdom: en risiko som står i valideringen må få en eier og en sjekk før bygging, ikke bare en punkt i publiseringslisten. Gjentatt 2026-12-12: ZYN/snus og Apple 1.4.3 står fortsatt som «akseptert risiko» i Testeren-rapporten, men det finnes ingen skriftlig avgjørelse fra Trym i wikien. Eieren er ikke satt. Oppdatert 2026-12-08 kveld: Testeren og Arkitekten fant samme blokkere på nytt (aldersport, gjenoppretting, ZYN/snus). Byggeren har bygget en 18+-port og Party Pass-dialog i `ad5f29c`. Ingen har gjennomgått innholdet mot Apple 1.4.3 ennå, så eieren mangler fortsatt.
- **2026-12-08 — Hosting:** Vercels gratisplan (Hobby) er bare for ikke-kommersiell bruk. Har prosjektet betaling, også bare et kjøp i appen, må launch-prep velge en annen vert eller Trym godkjenne kostnaden. Merk: «Slik jobber vi» over sier fortsatt Vercel for launch-prep. Den linjen er ikke endret her, fordi den er Tryms driftsmanual.
- **2026-12-08 — Refleksjon: gamle påstander lever videre i rapporter:** Standardvakten skrev «Buzzed har ingen tester» 2026-12-06, før Byggeren rapporterte Jest-tester grønne samme dag. «Offline-lesing» sto i knittingbysiri sin `projects.json` før det var bygget. Og Byggeren sa «grønne» 06.12 mens Arkitekten ikke fikk kjørt `npm test` 08.12. Lærdom: Bibliotekaren skal sjekke en påstand mot disk eller siste commit før den skrives inn, og datere den. Rapporter som motsier hverandre, skal ikke bare speiles i wikien, men merkes som uavklart. Oppdatert 2026-12-08 kveld: Byggeren rapporterte `npm test` 62/62 grønn på `ad5f29c`, og git bekrefter hashen. Samtidig fikk Arkitekten, Testeren og Sikkerhetsvakten ikke kjørt npm. Det er merket som uavklart i Buzzed-siden. Sikkerhetsvakten sa også både tre og fire lave funn samme dag. Gjentatt 2026-12-13: wikien sa «ingen `.git`» i knittingbysiri (08.12), men git-loggen på disk viser to commits. Npm-audit-planen sa «lockfilen ikke oppdatert», men `e3f1425` er committet 12.12. Lærdom: en påstand om filer, git eller versjoner skal sjekkes på disk før den står som fakta, også etter at den har stått en stund.
- **2026-12-08 — Refleksjon: åpne spørsmål dupliseres og eldes:** innboksen listet samme sak flere ganger 2026-12-06 til 2026-12-08. Eksempler: «Publisere i App Store og Google Play» (to ganger), «Git-init i knittingbysiri» (to ganger) og personvernside i tre formuleringer. Samme spørsmål ble gjentatt i loggen og i hver rapport. Lærdom: hold én liste per prosjekt, med dato sist sett, og fjern det som er svart på. Gjentatt 2026-12-08 kveld: innboksen sto fortsatt med «Går det gjennom, startes Testeren» etter at Testeren hadde kjørt. Det er fjernet fra loggen. Gjentatt 2026-12-13: innboksen listet fortsatt «Venter på din OK» to ganger for App Store- og Google Play-kontoer og publisering, og «Går det gjennom, startes Testeren» var med etter at Testeren hadde kjørt 12.12. Lærdom: én liste per prosjekt, og fjern punkter når de er gjort, ikke bare når de er nevnt på nytt.
- **2026-12-08 — Refleksjon: oppgaver splittes på feil sted:** `runner.mjs:284` deler oppgaveteksten på hvert punktum. Dermed ble `.claude/settings.local.json` til «claude/settings», «local» og «json», og hver bit kjørte som egen natt-oppgave. Lærdom: test splitteren på en tekst med filnavn og punktum før den settes på natt-modus. Og en oppgave skal ikke kunne splittes på et punkt inne i et filnavn.
- **2026-12-08 — Refleksjon: endringer utenfor repoet står uavklart:** `runner.mjs:284` i AgentRunner ble endret av Byggeren uten commit eller test. Arkitekten sa samme dag at den ikke var rettet. Lærdom: en endring i Maideon selv skal ha commit og test før den rapporteres som gjort, og rapporten skal si hvilken fil den gjelder.
- _Flere refleksjoner dukker opp her når samme ting går igjen i flere kjøringer._

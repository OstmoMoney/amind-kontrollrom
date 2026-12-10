# Neste — staget arbeid (venter på at agentene er ferdige)

Agentene jobbet da dette ble skrevet, så disse krever restart / `data/`-edits og ble IKKE gjort live. Gjør dem når serveren kan restartes trygt.

**Trym (startsignal):** start på ALT nedenfor — inkl. Vaktmesteren — så snart knittingbysiri-kjeden er ferdig.

## Gjort på disk (aktiveres ved restart)
- **Prosjekt-per-kjøring** (server.mjs + runner.mjs): `runAgent(id, {task, reason, project})`. Prosjektet bæres fra resepsjonen og nedover hele kjeden (`h.project || project?.id`). Fikser bugen der bygger var hardbundet til buzzed. Syntaks OK.
- **Sikkerhetsvakten + Reklamemakeren** (data/agents.json): begge lagt til, kjeden wiret tester→sikkerhetsvakt→standardvakt→reklamemaker. `security`-standard lagt til i data/standards.json. Aktiv ved neste kjøring (ingen restart nødvendig for data/).
- **Vaktmesteren** (data/agents.json, enabled:false): lagt til med harde grenser. Vises i byen ved restart.
- **Test-mappe** (server.mjs: makeTestPack + /testpack-rute, app.js: knapp «Lag test-mappe + start»): lager `_maideon-test/` i prosjektet med alle rapporter + start-kommando. Krever restart.
- **Progress-panel** (app.js/app.css): fase-stripe + «Klar for testing»-status ved siden av verden. Krever restart.
- **Token-vakt** (runner.mjs: frozenUntil + tokenFreezeStatus/clearTokenFreeze, server.mjs: snapshot.tokenFreeze + /api/tokenfreeze/clear): reaktiv v1 — oppdager usage-/rate-limit fra kjøringene og fryser nye starter i ~1 time (auto-gjenopptar). Krever restart. Tune-punkt: default 1 time; kan senere lese reset-tid fra CLI-svaret.
- **Budsjettvokter** (runner.mjs: budgetState/budgetStatus/setBudget/resetBudget, server.mjs: snapshot.budget + POST /api/budget): HARD sikkerhetsgrense. Summerer faktisk USD-forbruk (`total_cost_usd`) per døgn; ved dagsbudsjett (default **$10/døgn**) fryses nye kjøringer til nytt døgn eller til Trym hever/nullstiller. Stopper forbruk mens Trym er borte — IKKE en autonomi-mekanisme. Krever restart. Sett budsjett: `POST /api/budget {capUsd}`; nullstill: `{reset:true}`.

## Natt-modus (BYGGET — Trym ba eksplisitt om det)
- **Produktiv pause-autonomi:** når PÅ kjører research-rollene (arkitekt, produktsjef, bibliotekar, sikkerhetsvakt) ETT OG ETT på ikke-gated backlog (undersøke, planlegge, docs, lokale tester). `tickNight()` i runner, interval i server.
- **Fail-safe:** oppgaveteksten lages i koden og ber aldri om gated handling; `noHandoff:true` hindrer kaskade til bygger/commit; gated items (deploy/push/publiser/konto/cloudflare/betal/paywall/slett/git/domene/login) køes i innboksen som «venter på Trym».
- **Bremser:** budsjettvakt ($10/døgn) + maks 12 runder/natt (auto-av) + serielt (én om gangen).
- **Arm:** `$env:MAIDEON_NIGHT=1; node server.mjs`, eller POST /api/nightmode {on:true}. Kill-switch: {on:false} eller stopp server.
- **Grant:** for at nattagentene skal kunne SKRIVE (docs/kode) må Trym gi dem Maideon-tillatelse i UI (jeg kan ikke seede grants — klassifisererblokkert). Uten grant: de undersøker read-only og rapporterer funn.
- Matcher [[maideon-trygg-autonomi]]. Fortsatt bundet autonomi, ikke fri drift.
- **Scopede grants (senere):** menneske-gitt, scopet, tidsbegrenset, budsjett-kappet (budsjettvokteren = brems-byggeklossen), fullt logget, én-klikks kill-switch. Penger/uopprettelig/sikkerhet krever alltid ferskt ja. Aldri selv-gitt.
- **Sandboxing-trapp:** NÅ = git worktree per prosjekt + scopet cwd + allowlists + Windows Job Objects (CPU/minne/tid). MELLOM = Docker/WSL2. SENERE = Firecracker (kun ved sky/fler-bruker/utiltrodd kode). Firecracker er overkill for solo lokalt verktøy på Windows nå.
- **Ærlig flagg:** ekte ubetjent fler-dagers autonomi lar seg IKKE gjøre trygt — agenter som handler uten menneske krever grants, og selv-trigget grant-bærende autonomi er blokkert av oversikts-vernet med vilje. Bygg budsjettvokter + pipeline, men ingen stående handle-tillatelse for ubetjent drift.

## Gjenstår (i rekkefølge)

### 1. Agent-prompts: emit `project` i handoff (`data/agents.json`)
- Resepsjonisten må sette `handoff.project` = prosjektet oppgaven gjelder (ny eller eksisterende).
- Prosjektstarteren: etter at den lager nytt prosjekt, sett `handoff.project` = den nye id-en, så bygger/tester/standardvakt arver riktig mappe.
- Fjern statisk `project: buzzed` fra bygger/tester der det ikke lenger trengs (behold som fallback om ønskelig).

### 2. Egen sesjon per prosjekt — Trym: A1 NÅ, A2 på trappa ✅/🔜
- **A1 (BYGGET):** hvert prosjekt har en «prosjekt-tråd» — en navngitt, vedvarende samling av kjøringer+notater+fase-status per prosjekt. Endepunkt: `GET /api/projects/:id/thread`. Runs tagges nå med `project`. Gir «egen sesjon»-følelsen i dashbordet uten app-integrasjon. Krever restart.
- **A2 (DESIGN/RETNING — senere oppgradering):** ekte navngitt Claude Code-app-sesjon per prosjekt (som i sidepanelet). Krever at Maideon kaller appens sesjons-API (start_session e.l.) utenfra — finnes ikke i standalone-serveren i dag. Trapp-tankegang: ship A1 (billig, funker nå), oppgrader til A2 når vi har app-/SDK-integrasjon. Naturlig koblet til scopede grants + sandboxing (en ekte sesjon er stedet å håndheve «denne agenten kan kun røre X»).

### 3. Git «alt ett sted»
- Hvert prosjekt git-initialisert + koblet til GitHub fra start (prosjektstarteren gjør repo; sørg for at commits faktisk skjer nå som bygger er i riktig mappe).
- `data/` i eget privat repo (backup).

### 4. Fremstilling ved siden av verden (prosjekt-fremgang)
- Panel ved siden av «Verden»: hvert prosjekt vist med hvor det er i prosessen (validér→PRD→UI→MVP→launch) + standard-status (bruk `s.standards[project]` + `projectNotes`).
- «Klar for testing» = alle relevante standarder ok UTENOM paywall/launch-kontoer.

### 5. Test-mappe per ferdig prosjekt
- Når et prosjekt er «klar for testing»: lag en mappe som
  - starter opp prosjektet med én gang (dev-server) så Trym kan teste,
  - samler ALLE rapportene (runs, QA.md, MiroFish, PRD) ett sted for oversikt.

### 6. Ny agent: Vaktmesteren (Tryms idé — skal bygges)
Agent som jobber mot Maideon selv + agent-parken, ikke mot prosjektene. Maideons egne hender i byen. Egen stasjon (f.eks. «vakttårnet»).
- **Kjerneløkke:** overvåk alle agenter → oppdag feil/stopp → diagnostiser rotårsak → lagre `{feil, årsak, løsning}` i wiki/minne → trygg selv-fiks → eskaler/rapporter til Trym.
- **Proaktiv:** se hull, foreslå ny agent/stasjon/standard/verktøy, undersøk, oppdater hovedchat.
- **HARDE GRENSER (system-tilgang — farligste agenten):**
  1. Kan ALDRI gi seg selv/andre penge-/full-tillatelse (grant forblir Tryms).
  2. Kan ALDRI slå av sikkerhets-hooks eller klassifisereren.
  3. Uopprettelige/store endringer (slette state, endre server.mjs, legge til agenter) → forslag + logg + Tryms OK. Aldri stille.
  4. Alt logges i egen revisjonssti den selv ikke kan slette.
  5. Trygg selv-fiks = snevert hvitelistet (nullstille drept kjøring→idle, rydde spøkelses-prosess), ikke kodeendringer.

### 7. Token-vakt (Tryms idé — evne i Vaktmesteren)
Overvåk Claude-abonnementets forbruk → nær grensa (~95% av 5-timers-vindu) → frys alle agenter → vent til reset-timen → resume automatisk.
- **Frys/resume:** enkelt — Maideon styrer spawning. Slutt å starte nye kjøringer, planlegg resume til reset-tidspunktet.
- **Lese nøyaktig %:** hard del — abonnementet har ingen ren prosent-måler. Realistisk: oppdag usage-limit-signalet fra `claude`-CLI-ens svar + reset-tidspunktet den oppgir, og frys reaktivt. (Alternativ: logg token-tall per run fra `result.usage` og estimer mot vindu — grovere.)
- Bygg som evne i Vaktmesteren, ikke egen agent.

### 8. Ny agent: Sikkerhetsvakten (Tryms idé)
Husker ting + har sikkerhets-skillene (security-review/security-audit). Skal ALLTID sjekke prosjekter mot denne sårbarhetslista før lansering:
- HTTP/2 Rapid Reset (DoS, CVE-2023-44487)
- Lange brukernavn/passord (52+ tegn → bcrypt 72-byte-trunkering + long-password DoS)
- Forced SAML auth
- Spoofed Microsoft-e-post (e-post-spoofing / auth-bypass)
- Replay av 2FA-kode
- GraphQL alias-/batch-brute force
- ReDoS (regex som låser serveren)
- JWT alg-confusion / JWK-injection (angriper signerer med egen public key)
- Host/header-forging og -poisoning
- HTTP request smuggling
- Web cache poisoning
- Rate-limit-bypass (spoofet IP / X-Forwarded-For)
- Usikker randomness (Math.random() til tokens)
- Timing-angrep for å gjette token
- Padding oracle
- Prototype pollution
- SSTI (kjøre kode i template)
- XXE (lese filer via XML external entity)
- Cross-Site WebSocket Hijacking
- Unicode-normalisering / homoglyf i brukernavn

Bør bli standard «security»-sjekk i launch-fasen. Rapporterer funn + alvorlighet, foreslår fiks (endrer ikke selv uten OK).

### 9. Ny agent: Reklamemakeren (Tryms idé — kjører ALLTID en runde)
Kjører `brag`-skillen automatisk ETTER at: designvalg er tatt, bruksområde er klart, validering + segment er gjort, og vi vet hvem prosjektet er for + hvordan det funker. Lager reklame med en gang.
- **4 versjoner alltid:** (1) PC/TV-format engelsk, (2) PC/TV-format norsk, (3) TikTok/Instagram telefon-format engelsk, (4) telefon-format norsk.
- Skal alltid inngå som en fast runde i pipelinen.

### 10. Launch-rutine: koble på kontoer rett før publisering (Tryms idé 2026-12-09)
Fast, kjapt steg nær slutten av hvert prosjekt — rett før publisering: koble på kontoene som trengs for lansering, så alt er klart.
- **Markedsføring/social:** Instagram / TikTok / Meta (media-MCP: `tiktok_connect`, `meta_ads_connect`) + marketing-skills `social` / `influencer-marketing`.
- **Betaling:** Stripe / RevenueCat (allerede delvis koblet).
- **Analyse:** PostHog (allerede koblet).
- Hører til **launch-fasen**, IKKE seed (seed = investorer/penger, kobler Gmail + Calendar). Trym forvekslet dem — avklart.

## Allerede fikset av peer-økten
- Dobbel-server/spøkelses-planleggere (drepte agenter med «kode null»): `server.on('error')→exit` ved EADDRINUSE + alle setInterval flyttet inn i `startBackgroundJobs()` som kun kalles i listen-callbacken.

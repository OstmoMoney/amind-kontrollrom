# Maideon som kontroll-plan («parken»)

**Skrevet:** 2026-12-08. **Status:** spec låst (ingen kode skrevet ennå — bygges i faser, §9).
**Låste avgjørelser (2026-12-08):**
- Cloudflare som standard hus-stack.
- **Én driver (Vaktmesteren) + playbooks** — ikke 15 selvstendige agenter. Spesialistene er kallbare evner.
- **Launch-løypa (§2c) er ryggraden** alt bygges mot; web 1–15, app 1–14, med betal-sperrer på domene/DNS/paywall og Apple/Google/RevenueCat. Godkjent uendret.
- Ryggraden (`pipelines.json` + `connections.json` + manifest-felt) bygges *først*.

## 1. Hva Trym vil ha (med egne ord)

> «Lage mange prosjekter som bare skal ligge klare — for å f.eks. flytte databasen / serveren, og at de får domene med kjappe knapper. Sørge for at alle connections og lesinger er riktige, og arkitekturen på hvordan ting fungerer.»

Oversatt til arkitektur: Maideon skal være en **kontroll-plan** (control plane) over prosjektene. Hvert prosjekt *erklærer* hvilken infrastruktur det skal ha. Maideon *leser* hva som faktisk finnes hos GitHub/Cloudflare, viser gapet som grønt/rødt, og lukker gapet med **idempotente knapper**. Prosjekter kan ligge ferdig stemplet og «klare», og skrus på rad for rad når Trym vil.

## 2. Prinsipper (ufravikelige)

1. **Ingen hemmeligheter i Maideon.** Maideon lagrer aldri tokens/nøkler. Den *leser* status fra `gh` og `wrangler` (som har Tryms tokens i keyring). Manifestet holder bare *navn* på secrets, aldri verdier.
2. **Erklæring → virkelighet.** Manifestet er ønsket tilstand. Doctor leser faktisk tilstand. Knappene reconcilerer (desired → actual). Aldri omvendt.
3. **Idempotent.** Hver action kan kjøres på nytt uten skade. «Create» sjekker først om den finnes. Avbrutt halvveis = trygt å trykke igjen.
4. **Vokterskranken består.** Penger, domener, publisering og kontoer krever Tryms ferske ja — hver gang, aldri stående fullmakt. Agentene foreslår og klargjør; Trym trykker den siste knappen. Se §8.
5. **Lesinger er billige og ærlige.** Doctor viser det den faktisk så, med tidsstempel. Aldri gjetting. «Ukjent» er en lovlig tilstand (grå), ikke grønn.

## 2b. Hvem jobber: én driver + playbooks (arkitektur-avgjørelse)

Trym reiste valget: **én stor agent med mange playbooks**, eller **mange selvstendige agenter**? Anbefaling: **én driver + playbooks, med spesialistene som kallbare evner — ikke 15 autonome agenter som hver bestemmer selv.**

- **Løypa er ryggraden** (neste seksjon). Hvert steg = en *playbook*: konkret oppskrift med inngang, kommando(er), ferdig-kriterium, og om det er en betal-sperre.
- **Driveren (Vaktmesteren)** går løypa ovenfra og ned: for hvert steg som ikke er gjort og ikke er gatet, kjører den playbooken — enten selv, eller ved å kalle spesialisten/skillen som passer (Byggeren, Sikkerhetsvakten, markedsføreren…). Spesialistene blir *verktøy driveren bruker*, ikke løkker som selv finner på hva de skal gjøre.
- **Hvorfor:** i dag bestemmer 15 agenter hver for seg. Da gjentas ting, de kolliderer, og ingen eier «hvor er vi». Én driver som leser løypa gir akkurat det du vil: tydelig neste-steg-liste og en «du er her».
- **Betal-sperrene stopper driveren.** Når neste steg er betaling/konto/domene, stopper den, legger nøyaktig hva du må gjøre i innboksen, og *hopper videre til neste ugatede steg*. Alt annet blir ferdig. Prosjektet stanser presis der du må betale.

## 2c. Launch-løypa — ryggraden (les først)

Dette er tingen skills og agenter faktisk jobber mot. Én kanonisk, ordnet liste med steg per prosjekttype. Hvert prosjekt får sin kopi (`pipeline`), stegene merkes `done`/`pending`/`blocked`, og **«du er her» = første ikke-ferdige steg**. Malene bor i `data/pipelines.json` så alt leser samme fasit.

**Sperre-tegn:** 🟢 auto (agent gjør det) · 🟡 Trym-handling uten penger (godta vilkår, lim inn secret) · 🔴 betal-sperre (penger/konto — hit og ikke lenger uten ditt ja).

### Web (Cloudflare) — idé → publisert
| # | Steg | Hvem | Playbook |
|---|---|---|---|
| 1 | Stemple fra blueprint | 🟢 | `project.new` → `Prosjekter/<navn>` |
| 2 | PRD + validering (lisens, risiko) | 🟢 | skills: prd, validate |
| 3 | Design (design.json + MiroFish) | 🟢 | design-inspirasjon, mirofish |
| 4 | Bygg MVP | 🟢 | Byggeren |
| 5 | Tester grønne + pre-launch-qa | 🟢 | testing, pre-launch-qa |
| 6 | Sikkerhet + BLA/personvern | 🟢 | sikkerhetsvakt, bla |
| 7 | GitHub privat repo | 🟢 | `repo.create` |
| 8 | D1 + migrasjoner | 🟢 | `db.create`, `db.migrate` |
| 9 | Skru på R2 (vilkår/kort) | 🟡 | du i dashbord → så `r2.create` |
| 10 | Deploy til preview (gratis `workers.dev`) | 🟢 | `deploy` — ikke annonsert = **«klar»** |
| 11 | Analyse (PostHog) + paywall klar (Stripe testmodus) | 🟢 | launch-prep |
| 12 | **Kjøpe domene** | 🔴 | Cloudflare Registrar |
| 13 | **DNS + eget domene live** | 🔴 | `domain.assign` (etter kjøp) |
| 14 | **Paywall live (Stripe live-nøkler)** | 🔴 | du: slå på betaling |
| 15 | **Lansert** (annonsert på ekte domene) | 🔴 | ditt ja |

→ **«Klar til publisering» = steg 1–11 grønne.** Alt stopper ved første 🔴.

### App (Expo) — idé → i butikk
| # | Steg | Hvem | Playbook |
|---|---|---|---|
| 1 | Stemple app-blueprint | 🟢 | `project.new --app` |
| 2–6 | PRD / design / MVP / test+QA / sikkerhet | 🟢 | som web, + emulator & ekte enhet |
| 7 | GitHub repo | 🟢 | `repo.create` |
| 8 | EAS-bygg (gratis kø) | 🟢 | eas build |
| 9 | Butikktekster + skjermbilder + ikon | 🟢 | kan genereres (marketing/higgsfield) |
| 10 | Personvernside (kreves av butikk) | 🟢 | bla |
| 11 | **Apple Developer Program ($99/år)** | 🔴 | du |
| 12 | **Google Play Developer ($25 engang)** | 🔴 | du |
| 13 | **RevenueCat + produkter i butikkene** | 🔴 | du (kjøp på tvers) |
| 14 | **Send inn til review** | 🔴 | ditt ja |

→ **«Klar» = steg 1–10 grønne.**

## 3. Datamodell

### 3.1 Prosjekt-manifest
Utvider dagens `projects.json`-form (id, name, status, stack, standards, dev, missing…) med én ny blokk: `infra`. Ingen eksisterende felt fjernes. Per prosjekt kan dette senere flyttes til `data/projects/<id>.json` når det blir mange — samme skjema.

```jsonc
{
  "id": "knittingbysiri",
  "name": "KnittingBySiri",
  // ... alle dagens felt beholdes ...

  "repo": {
    "provider": "github",
    "owner": "OstmoMoney",
    "name": "knittingbysiri",
    "private": true,
    "url": "https://github.com/OstmoMoney/knittingbysiri",
    "state": "linked"            // none | linked | missing (erklært men ikke funnet)
  },

  "infra": {
    "target": "cloudflare",      // hus-standard. pluggbart senere (vercel, …)
    "db": {
      "kind": "d1",              // d1 | none
      "name": "knittingbysiri",
      "id": "8f6221b2-…",        // database_id
      "binding": "DB",
      "migrations": "applied",   // none | pending | applied
      "state": "live"
    },
    "storage": {
      "kind": "r2",              // r2 | none
      "bucket": "knittingbysiri-filer",
      "binding": "FILES",
      "state": "disabled"        // disabled (R2 ikke påskrudd) | missing | live
    },
    "deploy": {
      "kind": "cloudflare-workers",
      "url": null,               // settes ved første deploy
      "state": "none"            // none | deployed
    },
    "domain": {
      "name": null,              // f.eks. "knittingbysiri.no"
      "provider": null,
      "state": "none"            // none | pending | live
    }
  },

  "secrets": {
    "location": ".dev.vars (lokalt) / wrangler secret (sky)",
    "keys": ["BETTER_AUTH_SECRET", "TURNSTILE_SECRET"]   // KUN navn
  },

  "health": {
    "checkedAt": "2026-12-08T16:05:00Z",
    "ok": false,
    "checks": [
      { "id": "repo",    "ok": true,  "detail": "OstmoMoney/knittingbysiri (privat)" },
      { "id": "db",      "ok": true,  "detail": "D1 · migrasjoner oppdatert" },
      { "id": "storage", "ok": false, "detail": "R2 ikke påskrudd i dashbordet" },
      { "id": "deploy",  "ok": false, "detail": "Ikke deployet ennå" },
      { "id": "domain",  "ok": null,  "detail": "Ikke satt" }
    ]
  }
}
```

**Tilstand-ordbok (samme overalt):**
`none` = ikke erklært · `missing` = erklært, men ikke funnet i virkeligheten · `pending` = under arbeid · `live`/`applied`/`deployed`/`linked` = bekreftet på plass · `disabled` = leverandør-funksjon må skrus på manuelt (f.eks. R2). Farge: grønn = ok, rød = missing/feil, grå = none/ukjent, gul = pending/disabled.

### 3.1b Løypa i manifestet + malene (`data/pipelines.json`)
Malene (web-cloudflare, app-expo fra §2c) bor i `data/pipelines.json` — én fasit alle leser. Hvert prosjekt bærer sin kopi med status per steg:

```jsonc
"pipeline": {
  "template": "web-cloudflare",
  "youAreHere": 9,                 // første steg som ikke er done
  "readyAt": 11,                   // «klar til publisering» når 1..11 er done
  "steps": [
    { "n": 1, "id": "scaffold",  "state": "done" },
    { "n": 7, "id": "repo",      "state": "done" },
    { "n": 8, "id": "db",        "state": "done" },
    { "n": 9, "id": "r2-enable", "state": "blocked", "gate": "trym",
      "note": "Skru på R2 i dashbordet (vilkår)" },
    { "n": 12,"id": "domain-buy","state": "pending", "gate": "pay" }
    // …
  ]
}
```

Step-state: `pending` (ikke startet) · `doing` · `done` · `blocked` (venter på Trym — 🟡/🔴). Doctor (§5) setter `done` automatisk når den ser beviset (repo finnes, migrasjoner anvendt, deploy svarer). Driveren (§2b) leser `youAreHere` for å vite hva som er neste.

### 3.2 Connections-register (`data/connections.json`)
Hvilke leverandører er innlogget på denne maskinen. Maideon *leser* dette, lagrer ingen nøkler.

```jsonc
{
  "github":     { "state": "linked", "account": "OstmoMoney", "readBy": "gh auth status" },
  "cloudflare": { "state": "linked", "accountId": "ae6b…", "readBy": "wrangler whoami",
                  "features": { "r2": "disabled", "workers": "live" } },
  "vercel":     { "state": "none", "readBy": "vercel whoami" },
  "stripe":     { "state": "none" }
}
```

## 4. Action-katalog (knappene)

Hver knapp er en liten oppskrift som kaller CLI, er idempotent, og skriver resultatet tilbake i manifestet. Kolonnen **Guard** sier hvem som må si ja (§8).

| Action | Kjører (forenklet) | Idempotens-sjekk | Guard |
|---|---|---|---|
| `repo.create` | `gh repo create <navn> --private --source=. --push` | finnes repo? → hopp over push-create | Fri (privat repo) |
| `db.create` | `wrangler d1 create <navn>` → skriv `id` i manifest | `wrangler d1 list` inneholder navnet? | Fri |
| `db.migrate` | `wrangler d1 migrations apply <navn> --remote` | wrangler sporer anvendte migrasjoner selv | Fri |
| `storage.create` | `wrangler r2 bucket create <navn>` | `wrangler r2 bucket list`? Feiler hvis R2 av → sett `disabled` + be Trym skru på | Fri (men kan kreve manuelt dashbord-steg) |
| `deploy` | `npm run build && wrangler deploy` | — (publisering) | **Tryms ja** (publisering) |
| `domain.assign` | `wrangler … custom-domain add <domene>` + DNS | finnes domenet på workeren? | **Tryms ja** (domene/penger) |
| `db.move` | dump → create nytt mål → import → bytt binding | verifiser rad-tall før/etter | **Tryms ja** (flytter data) |
| `server.move` | bytt `target` + redeploy på nytt mål | gammel URL svarer fortsatt til ny er grønn | **Tryms ja** (publisering) |
| `secret.set` | `wrangler secret put <NAVN>` (Trym limer verdi i terminal) | Maideon ser bare navnet | **Trym skriver selv** (hemmelig) |

Hver action returnerer `{ ok, before, after, log }` og oppdaterer `health`. En feilet action fryser ikke resten — den markerer raden rød med årsak.

## 5. Doctor (lesingene)

Doctor er en reconcile-sløyfe som leser faktisk tilstand og fyller `health.checks`. Kjøres på forespørsel (knapp) + lett i bakgrunnen (f.eks. hvert 5. min for aktive prosjekter).

| Sjekk | Leser | Grønt når |
|---|---|---|
| repo | `gh repo view <owner>/<navn>` | repoet finnes og er privat |
| db | `wrangler d1 list` + `d1 migrations list` | databasen finnes og ingen ventende migrasjoner |
| storage | `wrangler r2 bucket list` | bøtta finnes |
| deploy | HTTP `GET <deploy.url>` → 200, eller `wrangler deployments list` | siste deploy svarer |
| domain | DNS/`wrangler` | domenet peker på workeren og svarer 200 |
| connections | `gh auth status`, `wrangler whoami` | begge innlogget |

Doctor skriver **aldri** til virkeligheten — bare leser. Alt som endrer noe er en action (§4).

## 6. Blueprint (prosjekter som «ligger klare»)

**Hus-stack (valgt):** Cloudflare — Astro + Workers + D1 + R2 + better-auth + Turnstile. Samme som knittingbysiri. Nettside OG app i samme kodebase (web-appen får wake-lock + offline, så den funker som app).

- **Mal-mappe:** `blueprint/web-app/` — en ferdig, tom-men-komplett Cloudflare-app (bygger, tester grønt, egen UI fra `design.json`, ikke scaffold-tema). Følger standardene fra `templates.json` (web) + alle Maideon-standarder.
- **`project.new <navn>`:** stempler ut malen til `Prosjekter/<navn>`, lager manifest med all `infra` = `none`, status `planlagt`. Prosjektet «ligger klart»: du ser panelet med alle rader grå og knappene venter.
- **Fra klar → live:** trykk radene i rekkefølge — Repo → DB → (R2) → Deploy → Domene. Doctor bekrefter hver.

Dette er kjernen i Tryms ønske: mange prosjekter forhåndsstemplet, så skrus de på med kjappe knapper når han vil.

## 7. UI-panel (per prosjekt)

En «infrastruktur»-seksjon i prosjektvisningen. Én rad per infra-del, farget etter tilstand, med én knapp:

```
knittingbysiri · infrastruktur                 [Kjør doctor]
  Repo       ● grønn   OstmoMoney/knittingbysiri
  Database   ● grønn   D1 · migrasjoner oppdatert
  Lager      ◑ gul     R2 ikke påskrudd       [Åpne dashbord]
  Deploy     ○ grå     —                      [Deploy nå ·ja]
  Domene     ○ grå     —                      [Tildel domene ·ja]
```

`·ja` = knapp som krever Tryms bekreftelse før den kjører. Design følger `design.json` + design-inspirasjon-skillen når vi bygger (rolige kort, statusprikker, mikrointeraksjon på trykk).

## 8. Sikkerhet / guard-tabell

| Handling | Hvem | Hvorfor |
|---|---|---|
| Lese status (doctor, whoami, list) | Agent fritt | Ingen bivirkning |
| Lage privat repo, D1, R2-bøtte, migrasjoner | Agent fritt | Reverserbart, ingen kostnad/eksponering |
| **Deploy / publisering** | **Tryms ferske ja** | Gjør noe offentlig |
| **Domene / kjøp / penger** | **Tryms ferske ja** | Koster / irreversibelt |
| **Flytte database (data)** | **Tryms ferske ja** | Rører ekte data |
| **Secrets (verdier)** | **Trym skriver selv** i terminal | Maideon ser aldri hemmeligheter |
| Endre `.claude`-settings, så-grants i state.json | **Blokkert** | Oversikts-/klassifiser-vern |

Agentene kan klargjøre alt (bygge, teste, skrive manifest, kjøre doctor) og *foreslå* de gatede stegene — men den siste knappen på penger/domene/publisering/dataflytt er alltid Tryms. Gatede steg som dukker opp uten at Trym er der, legges i innboksen og venter (produktiv pause-pivot: agenter jobber videre på det ugatede).

## 9. Faser (når vi bygger — ikke nå). Ryggraden først.

1. **Ryggraden: løype + playbooks + connections.** Skriv `data/pipelines.json` (web + app-malene fra §2c), `data/connections.json`, og utvid manifestet med `repo`/`infra`/`pipeline`. Fyll inn for de tre nåværende prosjektene fra *ekte* status (knittingbysiri er alt langt i løypa). **Dette er tingen skills/agenter jobber mot — alt annet hviler på den.**
2. **Doctor (lese).** De seks sjekkene i §5; setter step-state automatisk; snapshot + SSE til UI.
3. **Driveren (Vaktmesteren).** Går løypa, kjører ugatede playbooks, stopper ved 🔴/🟡 og legger det i innboksen med nøyaktig neste-handling.
4. **UI-panel (vise).** Løype med «du er her» + infrastruktur-rader (§7), grønt/rødt/grått.
5. **Actions (handle).** Knappene i §4 — frie først (repo/db/migrate/r2), så gatede (deploy/domene/flytt) med bekreftelse.
6. **Blueprint + `project.new`.** Malen og utstempling, så prosjekter kan «ligge klare».

## 10. Åpne valg (avklares før fase 1)

- **Én fil eller mange?** `infra` i dagens `projects.json` nå, eller `data/projects/<id>.json` per prosjekt med det samme? (Anbefaler: behold `projects.json` til det blir >~6 prosjekter, splitt da.)
- **Domeneleverandør:** Cloudflare Registrar (kjøp domene i samme konto), eller eksterne domener Trym allerede eier? (Påvirker `domain.assign`.)
- **Hvor langt skal `db.move`/`server.move` gå?** Full dump→import mellom to Cloudflare-konti, eller også Cloudflare→annet mål? (Starter enkelt: samme leverandør.)
- **App-siden:** web-app som «app» (PWA/wake-lock, som knittingbysiri) holder som standard, eller egen Expo-app ved siden av for enkelte prosjekter? (`templates.json` har begge.)

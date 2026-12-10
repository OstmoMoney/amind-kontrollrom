# Ærlig status — hva brukes FAKTISK, og hva er bare tekst/plan

Skrevet 2026-12-08, verifisert mot koden (`server.mjs`, `lib/runner.mjs`, `lib/store.mjs`, `~/.claude/skills`, maskinverktøy).

**Bunnlinje:** Jeg lyver ikke, men jeg har snakket om planen som om den var nærmere ferdig enn den er. Her er det ærlige skillet mellom hva som **kjører**, hva som er **gitt til agenten men valgfritt**, hva som er **referert men ikke virker**, og hva som er **bare spec**.

**Tegn:** 🟢 kjører faktisk · 🟡 agenten får det, men ingenting tvinger bruk · 🔴 referert men virker ikke · 📋 bare spec (ingen kode)

---

## 🟢 Kjører faktisk i dag
- **Maideon-serveren** (`server.mjs`) — tar imot, starter agenter som ekte `claude -p`-kjøringer, SSE til UI. Verifisert.
- **14 agenter** kjører. Faste: Vokteren (daglig 08:00), Standardvakt (ons 09:00), Postmann (man 08:00), Bibliotekar (søn 20:00). Resten startes manuelt. MEN: de har feilet mye (token-grense, feil mappe, avslåtte tillatelser) — se log.md.
- **Token-vakt + budsjettvokter + natt-modus** — kode finnes og kjører (`runner.mjs`).
- **Prompt-injisering** (verifisert `runner.mjs:124–136, 337–339): agentene FÅR `tools.json` + `standards.json` i prompten, og en peker til `design.json`. De *ser* alt dette.
- **knittingbysiri konkret:** GitHub-repo pushet (ekte), D1 opprettet + migrasjoner kjørt (ekte), koselig tema committet (ekte).
- **Skills installert + kan kalles:** design-inspirasjon, launch-prep, pre-launch-qa, brag, alle seed-*.
- **Kreativ-MCP / Higgsfield** — koblet.

## 🟡 Gitt til agenten, men INGENTING tvinger bruk
Dette er kjernen i spørsmålet ditt. Agentene *pekes på* dette, men det er skjønn per kjøring — ikke en port.
- **design.json + design-inspirasjon** — prompten sier «bruk det», men ingen sjekk håndhever det. **Bevis på at det svikter:** knittingbysiri ble FØRST bygget i mørkt Expo-tema (hoppet over design) — du avviste det. Nå er det en hard regel i teksten, men fortsatt bare tekst.
- **Standardene** (testing/cloudflare/bla/iso) — injisert; Standardvakten *vurderer* dem i ettertid, men de blokkerer ingenting automatisk.
- **tools.json** — en meny agenten KAN gripe til. De fleste verktøyene er aldri faktisk brukt.

## 🔴 Referert, men virker IKKE (reelle hull)
- **humanizer** — står i 5 agent-prompts («bruk humanizer»), men er IKKE installert i `~/.claude/skills`. Død referanse.
- **MiroFish** — standarden sier «alltid før lansering», Produktsjef-prompten sier skriv `mirofish.md`. Men verktøyet er ikke lastet ned, og Neo4j mangler (ollama finnes). → Agenten kan bare LATE SOM med LLM-en, ikke kjøre ekte MiroFish.
- **marketingskills / Playwright / mobile-agent-testers** — nevnt i oppsettet, ikke bekreftet installert.
- **Blender-smeden** — av (enabled:false).

## 📋 Bare SPEC — ingen kode leser det (det vi snakket om nå nylig)
- **Launch-løypa (`pipelines.json`) + `connections.json`** — filene finnes, men INGEN kode leser dem (verifisert med søk). Akkurat nå er de inert dokumentasjon.
- **Playbooks** — finnes ikke ennå (vi var i ferd med å skrive dem da du spurte).
- **Driveren som «går løypa»** — finnes IKKE. Vaktmesteren er i dag en lese-only overvåker, ikke en driver.
- **Doctor** (leser ekte status og setter steg automatisk) — ikke bygget.
- **Infrastruktur-panel / knapper i UI** — ikke bygget.
- **`project.new` / blueprint-mal** — ikke bygget.

## ⏸ Gated bak deg (venter på konto/innlogging)
R2, Stripe, RevenueCat, PostHog, Apple/Google, Postmann-epost, Composio/Apify. (Vercel: hopp over — vi hoster på Cloudflare.) Se [kontoer.md](kontoer.md).

---

## Når skjer hva (løypa, ærlig merket)
| Steg | Hva skal skje | Hva som faktisk finnes |
|---|---|---|
| 1 scaffold | stemple mal | 📋 ingen mal/kode |
| 2 prd/validér | Produktsjef skriver prd.md | 🟢 agenten kjører · 🟡 Peekly osv. krever konto |
| 3 design | design.json + design-inspirasjon + MiroFish | 🟡 design (ikke tvunget) · 🔴 MiroFish virker ikke |
| 4 mvp | Byggeren koder | 🟢 kjører (men hoppet design før) |
| 5 test | pre-launch-qa + Playwright | 🟡 skill finnes · 🔴 Playwright ubekreftet |
| 6 sikkerhet | security-review + BLA/ISO | 🟢 security-skill finnes · 🔴 BLA ubekreftet |
| 7–8 repo/db | gh + wrangler | 🟢 gjort for knittingbysiri |
| 9–11 r2/deploy/launch-prep | wrangler + PostHog/Stripe | ⏸ venter på deg |
| 12–15 domene/paywall/lansert | penger | ⏸ venter på deg |

**Oppsummert:** Grunnmuren (server + agenter + injisering) kjører. Men mye av «måten» (design, MiroFish, playbooks, driver, løype-motor) er enten valgfri tekst, ikke installert, eller bare spec. Det er her vi må bygge for at det ikke bare skal være ord.

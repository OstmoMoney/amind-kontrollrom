# Amind

**Ditt eget kontrollrom for AI-agenter.** Koble på agenten din, GitHub, Cloudflare og e-post — så bygger, tester og klargjør én driver, som følger playbooks, prosjektene dine for lansering. Alt kjører lokalt. Du eier alt. Går skytokenene tomme, faller Amind over på din egen modell.

```
npm start          → http://localhost:4310/landing.html
```

Ingen `npm install` trengs: serveren har null avhengigheter. 3D-grafikken henter Three.js fra nettet.

## Flyten

| Side | Hva |
|---|---|
| **landing.html** | Login først. Mørkt, 3D agent-nettverk, glass. Logg inn med Google/GitHub (ekte OAuth) eller «Gå inn og se deg rundt». |
| **connect.html** | Koble på verktøyene i rekkefølge: AI-agent → GitHub → Cloudflare → e-post → lokal modell (reserve) → kort omvisning. Nye brukere havner på en **venteliste** til slutt (appen er offentlig, men slipper inn folk fortløpende). |
| **app.html** | Kontrollrommet. **Én driver som går playbooken A→Å** for det valgte prosjektet: Prompt → Validér → PRD → Design → Bygg → Test → Sikkerhet → Repo → DB → Deploy → Launch-prep → betal-sperrer. Hvert steg viser status, hvem (auto/du/betal) og hvilke skills/standarder det kjører. Klikkbart prosjekttre (kode + Results-mappe), standarder du kan skru av/på, live hendelsesforløp, og Doctor/«neste steg» koblet til ekte status. |

«Results»-mappen i hvert prosjekt samler alt som skal være klart før publisering: brag-reklame, PRD, MiroFish-respons, sikkerhet & QA, og «dette må DU gjøre» (betale, RevenueCat, vilkår).

## Kjernebegreper

- **Launch-løypa (playbook)** er ryggraden. Malene ligger i `data/pipelines.json` (web-cloudflare, app-expo). Hvert prosjekt har sin egen tilstand per steg.
- **Standarder** (`data/standards.json`) går alltid gjennom: testing, sikkerhet, BLA/personvern, ISO, MiroFish m.fl. Kan skrus av/på per prosjekt.
- **Driveren** leser ekte status (Doctor), går neste arbeids-steg (Driver) og legger betal-/vilkårs-sperrer i innboksen din.
- **Lokal modell som reserve:** token-watcheren starter Ollama når skytokenene tømmes, og holder serveren våken.

## Filene

```
server.mjs            HTTP-server + sanntid (SSE) + planlegger. Lytter bare på 127.0.0.1.
lib/runner.mjs        Kjører en agent som `claude -p` med fast modell og faste verktøy.
lib/store.mjs         JSON-lagring, minnestrøm per agent.
lib/mail.mjs          E-post fra Outlook via Microsoft Graph.
lib/doctor.mjs        Leser ekte status (gh/wrangler/deploy) og krysser av løype-steg.
lib/driver.mjs        Går løypa for ett prosjekt — starter neste steg, legger sperrer i innboks.
lib/localmodel.mjs    Token-watcher: starter/varmer Ollama som reserve, keep-alive-ping.
hooks/amind-hook.mjs  Melder dine egne Claude Code-økter inn i oversikten.
data/*.json           Agenter, modeller, prosjekter, standarder, pipelines, design — rediger fritt.
public/               Grensesnittet: landing.html, connect.html, app.html.
wiki/                 Kunnskapen agentene samler.
```

Det appen skriver (`data/state.json`), hemmeligheter (`data/secrets/`, `.env`, `data/oauth.local.json`, `data/waitlist.json`) og nedlastede binærer (`external/`) er holdt utenfor git.

## OAuth (Google/GitHub-innlogging)

1. Opprett en OAuth-app hos [Google Cloud Console](https://console.cloud.google.com/apis/credentials) og/eller [GitHub Developer settings](https://github.com/settings/developers).
2. Sett callback-URL: `http://localhost:4310/auth/callback/google` og `/auth/callback/github`.
3. `copy data\oauth.local.example.json data\oauth.local.json` og fyll inn client-id/secret. Fila er gitignorert og forlater aldri maskinen.

## Agentene

Definert i `data/agents.json`. Hver har `model`, `schedule` (`daily 08:00`, `weekly mon 08:00` eller `manual`), `cwd` (`{project}`, `wiki` eller `.`), og `allowedTools`. De kjører med `--permission-mode dontAsk`: alt som ikke står i `allowedTools` blir nektet.

Hver agent avslutter med en `amind`-blokk (status, oppsummering, spørsmål, mangler, neste steg). `needs_human` legger spørsmålet i innboksen og sender e-post hvis det er satt opp. Planlagte agenter kjører bare mens serveren går.

## E-post fra Outlook

1. [entra.microsoft.com](https://entra.microsoft.com) → App registrations → New registration. Navn «Amind», kontotype **Personal Microsoft accounts only**.
2. Authentication → slå på **Allow public client flows**.
3. API permissions → Microsoft Graph → Delegated → **Mail.Send** (+ **Mail.Read** for svar).
4. `copy .env.example .env` og fyll inn `AMIND_MS_CLIENT_ID` og `AMIND_MAIL_TO`.
5. `npm run mail:login` — logg inn i nettleseren. Tokenet lagres i `data/secrets/` og forlater aldri maskinen.

## Dine egne økter i oversikten

`npm run hooks:install` legger en hook i `~/.claude/settings.json` (tar backup først). Da dukker hver Claude Code-økt opp i hendelsesforløpet. Fjern med `npm run hooks:install -- --remove`.

## 24/7

- **Enklest:** Claude Codes `/schedule` for de faste agentene.
- **Full kontroll:** kjør mappa på en VPS (Oracle Always Free eller Hetzner) med `npm start`, Claude Code innlogget. Ta snapshots ukentlig.

---

Lokalt-først. Null avhengigheter. Du eier alt.

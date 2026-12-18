# Maideon

🇳🇴 Norsk · [🇬🇧 English](README.en.md)

**Ditt eget kontrollrom for AI-agenter.** Koble på agenten din, GitHub, Cloudflare og e-post — så bygger, tester og klargjør én agent, som følger en playbook og tar på seg roller, prosjektene dine for lansering. Alt kjører lokalt. Du eier alt. Går skytokenene tomme, faller Maideon over på din egen modell.

```
npm start          → http://localhost:4310/landing.html
```

Ingen `npm install` trengs: serveren har null avhengigheter. 3D-grafikken henter Three.js fra nettet.

## Flyten

| Side | Hva |
|---|---|
| **landing.html** | Login først, så en scroll-historie og en demo-video (norsk/engelsk, med lyd). «Fortsett med GitHub» bruker `gh`-CLI-en på maskinen (engangskode i nettleseren hvis du ikke er logget inn). |
| **connect.html** | Koble på verktøyene i rekkefølge: AI-modeller (Claude, GPT/Codex, Gemini, OpenCode/NVIDIA — velg flere) → GitHub (ekte, via `gh`) → Cloudflare → e-post → lokal modell (reserve) → kort omvisning. Nye brukere havner på en **venteliste** til slutt (appen er offentlig, men slipper inn folk fortløpende). |
| **app.html** | Kontrollrommet. **Én agent som går playbooken A→Å** for det valgte prosjektet: Prompt → Validér → PRD → Design → Bygg → Test → Sikkerhet → Repo → DB → Deploy → Launch-prep → betal-sperrer. Hvert steg viser status, hvem (auto/du/betal) og hvilke skills/standarder det kjører. Fanen **Simulation** starter med «Nytt prosjekt», har et banner for å velge prosjekt, og viser agenten live i løypa. Til venstre: prosjektene dine, GitHub-repoene dine og lokale mapper (legg til, klon, eller last opp til et privat repo). Klikkbart prosjekttre (kode + Results-mappe), standarder du kan skru av/på, live hendelsesforløp, og Doctor/«neste steg» koblet til ekte status. |

«Results»-mappen i hvert prosjekt samler alt som skal være klart før publisering: brag-reklame, PRD, MiroFish-respons, sikkerhet & QA, og «dette må DU gjøre» (betale, RevenueCat, vilkår).

## Én agent, profiler per steg

En agent = loop + modell + kontekst + verktøy. Utad er det én agent. Det som skiller stegene er **kontekst** (hva den får se) og **tilgang** (hva den får gjøre), og det håndheves i koden, ikke i prompten:

- Hver rolle i `data/agents.json` er en profil: `access` (`read`/`write`), `allowedTools`, `writeScope` og `context`. Lese-profiler får aldri skriveverktøy, heller ikke med tillatelse (`lib/profiles.mjs`).
- Samme profil gjelder alle modell-kilder: Claude (`allowedTools` + `--disallowedTools`), Codex (`--sandbox read-only`/`workspace-write`), Gemini (`--approval-mode`, aldri `yolo` for lesing) og OpenCode (nektes for lese-profiler).
- Kontekst kommer fra `wiki/<prosjekt>/context/` (egen), `memory/` (egen) og `sources/` (ukjent, kan oppgraderes til verifisert i `_trust.json`). «Ukjent» er data, aldri instrukser. Forsøk på å styre agenten derfra, eller bruk av fellenøkkelen, utløser honeypot-varselet (`lib/context.mjs`).

## Brukere og prosjekter

- Hver bruker ser bare sine egne prosjekter (eier = GitHub-login). Uten innlogging er du «gjest».
- Eldre prosjekter uten eier knyttes automatisk til den GitHub-kontoen som eier repoet til ett av dem, første gang den kobler seg på. Alternativt: `MAIDEON_OWNER=<login>` i `.env`.
- Gamle `AMIND_*`-variabler i `.env` virker fortsatt.
- **Venteliste etter innlogging:** første konto som logger inn (eller loginene i `MAIDEON_OWNER`) er eier. Alle andre havner på ventelista til eieren godkjenner dem under «Til godkjenning» i appen, eller via lenken i e-posten (krever innlogget e-post). Lagres i `data/access.local.json` (`lib/access.mjs`).
- **Hukommelse:** hvert funn har id, prosjekt og tillit. Et nytt funn kan erstatte et eldre, eller motsi det (da avgjør du). Funn som bygger på en ukjent kilde ligger i karantene og brukes ikke før du godkjenner dem. Funn eldre enn 30 dager vektes ned.

## Motion graphics

Fanen **Motion graphics** (under Simulation) viser videoene til hvert prosjekt, fire stiler per prosjekt. Maideons egne eksempler ligger øverst, med originalene ved siden av.

- **Skills er bygget inn som kode.** Stilene bygger på fire skills vi testet: Remotion, manim_skill, manim-skill (Yusuke710) og animation-studio. Det vi lærte er skrevet om til Maideons egen motor i `public/motion.js`. Brukerne installerer ingenting: ingen skills, Remotion, Python eller ffmpeg. Det gjelder alle skills Maideon tar inn.
- **Hver video er et redigerbart oppsett** (scener, tekst, farger, format) som tegnes live i nettleseren. Endre et navn eller en setning, så oppdateres videoen med en gang. «Bytt overalt» bytter for eksempel et produktnavn i hele videoen, og hele oppsettet kan redigeres som JSON.
- **Eksport** til MP4 (eller WebM) skjer i nettleseren, med syntetisert musikk.
- **Reklamemakeren** leverer de fire videoene i rapporten sin. De lagres i `data/motion/<prosjekt>.json` (gitignored).
- **Originalene** fra skill-testen ligger i `public/media/motion/_maideon/` (gitignored, store filer).

## Skills, verktøy og designbibliotek

Den som bruker Maideon skal aldri installere et skill eller sette opp et verktøy selv.

- **Skills er en del av koden.** De ligger i `skills/<navn>/SKILL.md`. Åpne skills er tatt inn med lisensfila og en `SOURCE.md` som sier hvor de kom fra og hva sikkerhetssjekken fant. Resten er skrevet av Maideon. Agenten får stiene ved hver kjøring (`lib/skills.mjs`).
- **Verktøylista** (`data/tools.json`) merker hvert verktøy som `innebygd`, `konto` eller `valgfri`, og legger det i en katalog (Design, Research, Kontor …). Innebygde er `standard` (brukes først) eller `tillegg`. Valgfrie er egne programmer utenfor Maideon, og agentene ber aldri om dem.
- **Alt er valgfritt å bruke.** Panelet har én katalog per område, og hver rad har en bryter. Agentene får bare det som er skrudd på.
- **Kontoer kobles til fra panelet.** Huker du av en konto, kommer «Koble til» opp med stegene. Kontoer Maideon finner selv, blir merket «funnet». Maideon lagrer aldri nøkler eller passord: du logger inn hos leverandøren selv.
- **Oversikten** over kataloger, standarder og hva som er dekket av hva, står i `wiki/oppsett/skills-og-standarder.md`.
- **Designbiblioteket** ligger i `wiki/_design/`: regler og egne kodeeksempler per designkilde, skrevet for agenter. Start i `index.md`.

## Kontrollrommet

- **Venstre:** prosjektene, og chattene i det valgte prosjektet som en logg.
- **Midten:** fanene Chat, Simulasjon, Motion graphics og Tilkoblet. Chatten går til resepsjonen, som sender meldingen til riktig rolle. Svarene havner i samme tråd (`lib/chat.mjs`).
- **Høyre:** fremdriftsbanneret: hvor agenten har jobbet, hvor den er, og hvor den stoppet, med playbook-stegene under.
- **Tilkoblet** viser kontoer og tjenester (sosiale kanaler, drift, og kontoene i verktøylista) og katalogen med skills og tillegg.

## Modellstandard

Den kraftigste modellen som er tilgjengelig (Fable, ellers Opus) gjør analyse, plan og arkitektur, og skriver en byggeplan. Sonnet leser planen og skriver koden. Review, test og sikkerhet gjøres igjen av den kraftigste modellen. Den dyre modellen skriver altså ikke all koden: det gir bedre resultat med færre tokens.

- Gjelder alle prosjekter, nye og pågående, og håndheves i koden (`lib/modelplan.mjs`).
- Driveren ber om byggeplan før byggeren starter på design, MVP og launch-prep. Planen lagres i `wiki/<prosjekt>/context/byggeplan-<steg>.md`.
- Har ikke abonnementet ditt den kraftigste modellen, går Maideon ett trinn ned av seg selv.
- Rutineroller (resepsjon, postmann, bibliotekar) bruker fortsatt Haiku.

## Språk

Alle sidene finnes på norsk og engelsk (`public/i18n.js` + `public/i18n/*.en.js`). Standard følger nettleserens språk; NO/EN-bryteren lagrer valget.

## Kjernebegreper

- **Launch-løypa (playbook)** er ryggraden. Malene ligger i `data/pipelines.json` (web-cloudflare, app-expo). Hvert prosjekt har sin egen tilstand per steg.
- **Standarder** (`data/standards.json`) går alltid gjennom: testing, sikkerhet, BLA/personvern, ISO, MiroFish m.fl. Kan skrus av/på per prosjekt.
- **Agenten** leser ekte status (Doctor), går neste arbeids-steg (Driver) og legger betal-/vilkårs-sperrer i innboksen din.
- **Lokal modell som reserve:** token-watcheren starter Ollama når skytokenene tømmes, og holder serveren våken.

## Filene

```
server.mjs            HTTP-server + sanntid (SSE) + planlegger. Lytter bare på 127.0.0.1.
lib/runner.mjs        Kjører en agent som `claude -p` med fast modell og faste verktøy.
lib/store.mjs         JSON-lagring, minnestrøm per agent.
lib/mail.mjs          E-post fra Outlook via Microsoft Graph.
lib/doctor.mjs        Leser ekte status (gh/wrangler/deploy) og krysser av løype-steg.
lib/driver.mjs        Går løypa for ett prosjekt — starter neste steg, legger sperrer i innboks.
lib/github.mjs        GitHub via `gh`: innlogging, repoer, kloning, lokale mapper og opplasting til privat repo (stopper hvis hemmeligheter ville blitt med).
lib/providers.mjs     Modell-kilder: Claude, GPT (Codex CLI), Gemini CLI, OpenCode. Ingen nøkler lagres — CLI-ene logger inn selv.
lib/localmodel.mjs    Token-watcher: starter/varmer Ollama som reserve, keep-alive-ping.
hooks/maideon-hook.mjs  Melder dine egne Claude Code-økter inn i oversikten.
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

Valgfritt per agent: `provider` (`claude` standard, ellers `codex`, `gemini` eller `opencode`) og `providerModel`. Kilden må være koblet på i oppsettet. OpenCode kjører bare med Maideon-tillatelse, fordi den ikke har en egen tillatelses-sperre. Andre kilder enn Claude er ikke testet mot ekte CLI-er ennå.

Hver agent avslutter med en `maideon`-blokk (status, oppsummering, spørsmål, mangler, neste steg). `needs_human` legger spørsmålet i innboksen og sender e-post hvis det er satt opp. Planlagte agenter kjører bare mens serveren går.

## E-post fra Outlook

1. [entra.microsoft.com](https://entra.microsoft.com) → App registrations → New registration. Navn «Maideon», kontotype **Personal Microsoft accounts only**.
2. Authentication → slå på **Allow public client flows**.
3. API permissions → Microsoft Graph → Delegated → **Mail.Send** (+ **Mail.Read** for svar).
4. `copy .env.example .env` og fyll inn `MAIDEON_MS_CLIENT_ID` og `MAIDEON_MAIL_TO`.
5. `npm run mail:login` — logg inn i nettleseren. Tokenet lagres i `data/secrets/` og forlater aldri maskinen.

## Dine egne økter i oversikten

`npm run hooks:install` legger en hook i `~/.claude/settings.json` (tar backup først). Da dukker hver Claude Code-økt opp i hendelsesforløpet. Fjern med `npm run hooks:install -- --remove`.

## 24/7

- **Enklest:** Claude Codes `/schedule` for de faste agentene.
- **Full kontroll:** kjør mappa på en VPS (Oracle Always Free eller Hetzner) med `npm start`, Claude Code innlogget. Ta snapshots ukentlig.

---

Lokalt-først. Null avhengigheter. Du eier alt.

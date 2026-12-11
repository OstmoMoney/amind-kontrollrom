# Skills, kontoer og standarder

Denne sida viser hva Maideon har innebygd, hva som er standard i hver katalog, og hva som bare er tillegg. Den er laget fra `data/tools.json` og `data/standards.json` (sist oppdatert 2026-12-11).

## Slik virker det

1. **Ingenting installeres.** Skills ligger i `skills/` i koden. Agenten får stiene ved hver kjøring.
2. **Alt har en bryter.** Panelet «Skills, kontoer og tillegg» har én katalog per område. Skru av det du ikke vil at agentene skal bruke.
3. **Standard brukes først.** En *standard* er Maideons valg for katalogen sin. Et *tillegg* brukes når standarden ikke dekker oppgaven, eller når du ber om det. Sier to skills ulike ting, vinner standarden.
4. **Kontoer kobles til i panelet.** Huk av en konto, og «Koble til» viser stegene. Kontoer Maideon finner selv (Stripe, PostHog, Vercel og RevenueCat fra kontosjekken, og koblinger i Claude via «finn kontoer») blir merket *funnet*. Maideon lagrer aldri nøkler eller passord.
5. **Valgfrie er egne programmer.** De er av til du skrur dem på, og agentene ber aldri om dem. Står det *dekket*, har Maideon noe innebygd som gjør samme jobb.

## Katalogene

### Design

- **Standard:** Emil Kowalski: animasjon og design, design-inspirasjon, Designbiblioteket, UI/UX Pro Max, Impeccable (designkritiker)
- **Tillegg:** Hallmark, Astryx (Metas designsystem), Taste Skill (app-regissør), Diagram Design
- **Kontoer:** 21st.dev Magic MCP, Mobbin
- **Valgfrie (egne programmer):** Archify (arkitekt) (dekket av Diagram Design)

### Research

- **Standard:** Seed (idé til finansiert), Context7
- **Tillegg:** Siste 30 dager (trendsøk)
- **Kontoer:** Peekly, App Magic, Sensor Tower, Apify Store, Firecrawl
- **Valgfrie (egne programmer):** Agent Reach (dekket av Siste 30 dager (trendsøk))

### Kontor

- **Standard:** llm-wiki, Snapshots og backup, Superpowers, Maideons driver
- **Tillegg:** Ralph-løkka (jobb til ferdig), ECC (utvalg på 12 fagskills), Headroom, LifeOS (to tenkemetoder), Forstå kodebasen, Ponytail, Pathfinder (arkitekturkart)
- **Valgfrie (egne programmer):** herdr (dekket av Maideons driver), cognee (dekket av llm-wiki), Handy, claude-mem (dekket av llm-wiki)

### Test og sikkerhet

- **Standard:** Playwright (nettlesertest), pre-launch-qa, Sikkerhetsgjennomgang
- **Kontoer:** mobile-agent-testers

### Markedsføring

- **Standard:** humanizer, marketingskills
- **Tillegg:** unslop
- **Kontoer:** PostHog
- **Valgfrie (egne programmer):** Sellbird

### Annonser

- **Standard:** Claude Ads (med Ads Audit)
- **Kontoer:** Meta Ads, Google Analytics

### Sosiale medier

- **Standard:** Social Media Skills
- **Tillegg:** Content Skills
- **Kontoer:** Postiz

### Video og media

- **Standard:** Motion graphics
- **Kontoer:** Higgsfield (MCP)
- **Valgfrie (egne programmer):** Chatterbox (Resemble AI) (dekket av Higgsfield (MCP)), LTX-2 (åpen video) (dekket av Higgsfield (MCP)), Remotion (dekket av Motion graphics), HyperFrames (dekket av Motion graphics)

### Automatisering

- **Tillegg:** CLI-Anything, n8n-skills
- **Kontoer:** n8n, VPS for 24/7, Composio, n8n-mcp
- **Valgfrie (egne programmer):** browser-use (dekket av Playwright (nettlesertest))

### Lansering

- **Standard:** launch-prep
- **Kontoer:** RevenueCat, Vercel, Stripe

### Modeller

- **Valgfrie (egne programmer):** Nemotron 3 Ultra (NVIDIA), OpenCode

## Prosjektstandardene og skillene som dekker dem

| Standard | Innebygde skills |
|---|---|
| Validér | seed, last30days, marketingskills |
| PRD (prd.md) | superpowers |
| UI-referanser | design-inspirasjon, ui-ux-pro-max, impeccable, emil-skills |
| Bygg MVP | superpowers, ponytail, context7 |
| Lanseringsstack: Auth · RevenueCat · PostHog | launch-prep, claude-ads |
| Testing | pre-launch-qa, playwright |
| Cloudflare-sikkerhet | security-audit |
| BLA — vern mot AI-reversering | egen sjekk, ingen skill |
| ISO-krav | security-audit |
| MiroFish-simulering | egen sjekk, ingen skill |
| Launch-prep | launch-prep, marketingskills |
| Pre-launch QA | pre-launch-qa, impeccable |
| Sikkerhet | security-audit |

## Droppet

- **mcpfs (OpenAI):** Utviklerdemo som ikke er produksjonsklar, og bare for Linux.
- **OmniRoute:** Ruter abonnementer forbi leverandørenes klienter. Risiko for brudd på vilkår, og Maideon har egne modell-kilder.
- **Junie (JetBrains):** Enda en kodeagent. Overlapper med modell-kildene Maideon har.
- **Open Higgsfield:** Markedsføres uten innholdsfilter og krever betalt nøkkel hos tredjepart. Behovet dekkes av Higgsfield.
- **Project NOMAD:** Offline kunnskapsserver. Irrelevant for å bygge apper og nettsider.
- **Blender-agenter (EZBlender, LL3M, blender-mcp):** LL3M-serveren er lagt ned og lisensen forbyr kommersiell bruk. blender-mcp er GPL. Behovet dekkes av CLI-Anything.

## Ikke bygget inn, og hvorfor

- **Programmer med bakgrunnstjeneste, hooks eller egen installasjon** (claude-mem, HyperFrames, Remotion, browser-use, Archify) er ikke kode Maideon kan ta inn uten at brukeren installerer noe. Der har Maideon egne erstatninger.
- **AGPL og egne lisenser** (Sellbird, Postiz, Remotion) bygges ikke inn. De står som valgfri eller konto.
- **Skills som leser innlogginger fra nettleseren eller installerer programmer selv** (originalen til «Siste 30 dager») er erstattet med Maideons egen, trygge versjon.

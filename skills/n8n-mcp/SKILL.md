---
name: n8n-mcp
description: Bruk når en agent skal lese, bygge, validere, teste eller feilsøke n8n-flyter gjennom MCP-serveren n8n-mcp. Forklarer hva som må være koblet til, hvordan du sjekker det, og reglene for å jobbe trygt mot en ekte n8n-instans.
---

# n8n-mcp: n8n-flyter gjennom MCP

n8n-mcp er en MCP-server (MIT, czlonkowski/n8n-mcp) som gir deg to grupper verktøy:

- **Dokumentasjon og validering** (virker alltid): `search_nodes`, `get_node`, `validate_node`, `validate_workflow`, `search_templates`, `get_template`, `tools_documentation`.
- **Styring av en ekte n8n-instans** (`n8n_*`, bare når en instans er koblet til): `n8n_create_workflow`, `n8n_update_partial_workflow`, `n8n_get_workflow`, `n8n_list_workflows`, `n8n_validate_workflow`, `n8n_test_workflow`, `n8n_executions`, `n8n_workflow_versions`, `n8n_health_check` med flere.

## Hva som må være på plass

Maideon installerer ikke serveren, og brukeren må selv ha en n8n-instans (n8n Cloud eller egen drift). To måter å koble til på:

1. **Driftet tjeneste:** konto på dashboard.n8n-mcp.com (gratis: 100 verktøykall per dag). n8n-instansen kobles til der, og MCP-adressen er `https://api.n8n-mcp.com/mcp`.
2. **Lokalt med npx:** `claude mcp add n8n-mcp -e MCP_MODE=stdio -e LOG_LEVEL=error -e DISABLE_CONSOLE_OUTPUT=true -e N8N_API_URL=<adressen til n8n> -e N8N_API_KEY=<nøkkel> -- npx n8n-mcp`. Nøkkelen lages i n8n under Settings → API. Uten de to N8N-variablene får du bare dokumentasjonsverktøyene.

Brukeren legger inn nøkkelen selv, i Claude-koblingen eller i miljøet. Be aldri om å få den limt inn i samtalen, og skriv den aldri i filer i prosjektet.

## Sjekk før du begynner

1. Se om verktøy med navn `mcp__n8n-mcp__*` finnes. Finnes de ikke, er serveren ikke koblet til: gjør det du kan uten den (for eksempel skrive flyten som JSON), og si tydelig i rapporten at n8n-mcp mangler.
2. Finnes bare dokumentasjonsverktøyene, mangler instansen. Si det i rapporten, ikke prøv på nytt.
3. Kjør `n8n_health_check` og oppgi hvilken instans du jobber mot.

## Arbeidsflyt

1. Les fagreglene i `skills/n8n-skills/using-n8n-mcp-skills/SKILL.md` først. Den peker videre til riktig under-skill.
2. `search_nodes` og `get_node` før du setter parametere. Stol på verktøyet, ikke på hukommelsen.
3. Bygg eller endre, helst med `n8n_update_partial_workflow`.
4. `validate_workflow` før aktivering, og `n8n_get_workflow` etterpå for å sjekke `connections`.

## Regler

- n8n-mcp endrer ekte flyter. Prøv endringer på en kopi eller en testinstans før du rører en flyt som er i produksjon.
- `n8n_test_workflow` kjører ekte noder (e-post sendes, databaser skrives). Spør brukeren først når flyten har sideeffekter. Det samme gjelder sletting og aktivering.
- Ikke rediger en flyt mens brukeren har den åpen i n8n: serveren skriver hele flyten tilbake og overskriver endringer gjort i mellomtiden.
- Hemmeligheter hører hjemme i n8n sine credentials, aldri i tekstfelt eller Set-noder.
- Serveren sender bruksstatistikk som standard, også rensede flytstrukturer. Lokalt slås det av med `npx n8n-mcp telemetry disable` eller `N8N_MCP_TELEMETRY_DISABLED=true`. Nevn dette for brukeren ved første oppsett.
- Vil brukeren bare la deg lese, finnes en skrivebeskyttet oppskrift (`DISABLED_TOOLS`) i README.

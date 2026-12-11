---
name: headroom
description: Kutt antall tokens en app sender til en språkmodell ved å komprimere verktøysvar, logger, JSON og lang samtalehistorikk med biblioteket headroom-ai. Bruk når appen du bygger kaller en LLM og brukeren vil ha lavere kostnad, eller når store logger og JSON-svar sprenger kontekstvinduet. Legges inn som avhengighet i prosjektet; ingen konto og ingen nøkkel. Ikke bruk det til å pakke inn agenten selv.
---

# Headroom (komprimering av det en LLM leser)

Headroom (`headroom-ai` på PyPI og npm, Apache-2.0) komprimerer innhold før det sendes til modellen. Det beholder feillinjer, stakkspor, første og siste element og avvikere, og originalene ligger i en lokal cache. Komprimeringen skjer på maskinen der appen kjører.

## To bruksmåter, bare én er for deg

- **Bibliotek i en app du bygger:** ja. Dette skillet handler om det.
- **Innpakking av kodeagenten (`headroom wrap claude`, proxy):** nei. Det er et eget program som legger seg mellom agenten og modellen og endrer brukerens oppsett. Installer eller start det aldri selv. Spør brukeren etter det, så si at det er valgfritt og at de må sette det opp selv.

## Python-app

```bash
pip install headroom-ai
```

```python
from headroom import compress

result = compress(messages, model=MODEL_NAME)  # meldinger i OpenAI- eller Anthropic-format
# send result.messages til leverandøren i stedet for messages
# logg result.tokens_before og result.tokens_after
```

- Bare `tool`- og assistentmeldinger komprimeres. Legg derfor logger, søketreff og dokumenter i verktøymeldinger. Ligger de i brukermeldinger, bruk `compress_user_messages=True`.
- Installer grunnpakka. `[all]` og `[ml]` laster ned modeller og trengs ikke.

## TypeScript-app

`npm install headroom-ai` gir `compress()` og `withHeadroom()`, men selve komprimeringen går i en Python-proxy (`pip install "headroom-ai[proxy]"`, `headroom proxy --port 8787`). Det betyr en ekstra tjeneste som må driftes sammen med appen. Si det til brukeren før du velger dette, og stopp hvis en Python-tjeneste ved siden av ikke er greit.

## Telemetri: slå den av

Biblioteket sender som standard en anonym melding med komprimeringstall, modell-ID og operativsystem til leverandøren. Sett `HEADROOM_TELEMETRY=off` i appens miljø (og i `.env.example`), og `HEADROOM_OFFLINE=1` i tester og CI. Skriv i rapporten at du har gjort det.

## Uten biblioteket

Vil ikke brukeren ha en ny avhengighet, gjør det samme for hånd: behold linjer med feil og advarsler, første og siste del av lange svar, og tell opp like linjer i stedet for å gjenta dem. Kutt aldri blindt fra slutten.

## Rapporter

Oppgi målte tall (`tokens_before`, `tokens_after`) fra en ekte kjøring. Lov aldri en prosent du ikke har målt.

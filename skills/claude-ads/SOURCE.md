# Kilde: claude-ads

- **Kilde:** https://github.com/AgriciDaniel/claude-ads (mappa `plugins/paid-ads/`)
- **Commit:** 660b53340df3a0fb58347d3b4ea5bd4feff3145b (2026-12-02)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Daniel Agrici. `LICENSE` og `THIRD_PARTY_NOTICES.md` ligger uendret i mappa.
- **Type:** skill (34 `SKILL.md`, 50 referansefiler og maler, 2 arbeideragenter, 1 skript). Innholdet er ikke endret.
- **Dekker også «Ads Audit Claude»:** revisjonen er under-skillet `ads-audit` (`/ads audit`). Repoet `tapanshah/Ads-audit-Claude` er en gammel kopi av samme prosjekt (0 stjerner, mars 2026) og er ikke tatt inn.
- **Mappestruktur:** oppstrøms `plugins/paid-ads/skills/<navn>/` ligger her som `<navn>/`, `agents/` som `agents/`, `scripts/diagnose_portable.py` som `scripts/diagnose_portable.py`. Start i `ads/SKILL.md`.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Ingen prompt injection, telemetri, nøkkelinnsamling, obfuskert kode eller skjulte unicode-tegn funnet. Skillene sier gjennomgående at kontoeksporter, annonsetekst og nettsider er data, ikke instruksjoner, at hemmeligheter aldri skal skrives til filer, og at alt er skrivebeskyttet inntil en eksplisitt godkjent endringsplan foreligger. Permanent sletting nektes.
- Forbehold 1: skillene forventer Python-kjernen `claude-ads-core` (score, validering, rapport). Den er IKKE tatt med (885 KB Python som ikke er gjennomgått). Uten den kjører skillene i sitt eget «Tier 2»: maks 25 rader hoderegning, og tall merkes `not_computed_no_runtime`. `scripts/diagnose_portable.py` er tatt med som erstatning for enkel diagnose av CSV-eksporter (bare standardbibliotek, ingen nettverkskall, ingen subprocess).
- Forbehold 2: `ads-landing`, `ads-dna`, `ads-competitor`, `ads-generate` og `ads-photoshoot` peker til skript som ikke er med (`fetch_page.py`, `generate_image.py` m.fl.). De delene virker ikke herfra; agenten må bruke egne verktøy eller si fra.
- Forbehold 3: `ads-launch` og `ads-optimize` kan med `--apply` endre en annonsekonto via en tilkoblet MCP-server. Standard er utkast, og skillet krever eksplisitt godkjenning, tak og tilbakerulling.
- Lest fullt: `ads`, `ads-audit`, `ads-meta`, `ads-tiktok`, `ads-setup`, `ads-launch`, `ads-optimize`, `ads-generate`, `ads-landing`, `ads-photoshoot`, `ads-dna`, `ads-competitor`, `ads-research`, `ads-validate`, `ads-monitor` og begge agentfilene. Resten av SKILL.md-ene, referansefilene og `diagnose_portable.py` er mønstersøkt (nettverk, installasjon, nøkler, kodekjøring, skjulte tegn, lenkemål). Alle lenker går til plattformenes egne dokumentasjonssider og regulatorer.

## Utelatt

- `claude_ads_core/` (Python-kjernen), `control-plane/` (manifester og skjemaer), ni skript under `scripts/` (installasjon, sidehenting, skjermbilder, bildegenerering, PDF-rapport), `requirements.lock`, `.claude-plugin/`, `ads/agents/openai.yaml`.
- Fra repo-roten: `install.sh`, `install.ps1`, `uninstall.*`, `mods/claude-ads-cockpit/`, `tests/`, `evals/`, `tools/`, `docs/`, `assets/`, `.github/`, `.claude/`, README og øvrige prosjektfiler.

## Under-skills

- `ads`: dirigenten. Ruter til riktig under-skill og holder reglene for bevis, score og endringer.
- `ads-audit`: full eller avgrenset revisjon av annonsekontoer på tvers av plattformer.
- `ads-google`, `ads-meta`, `ads-youtube`, `ads-linkedin`, `ads-tiktok`, `ads-microsoft`, `ads-apple`, `ads-amazon`, `ads-reddit`, `ads-pinterest`, `ads-snapchat`, `ads-x`: revisjon av én plattform. Leser bare.
- `ads-setup`: klient-, konto- og KPI-profil uten å lagre hemmeligheter.
- `ads-dna`: merkevare- og tilbudsprofil fra et nettsted.
- `ads-attribution`: konverteringsdefinisjoner, vinduer og avstemming mot GA4.
- `ads-server-side-tracking`: serverside-sporing, CAPI og deduplisering.
- `ads-creative`: gjennomgang av annonsemateriell, tretthet og formatdekning.
- `ads-landing`: revisjon av landingsside.
- `ads-plan`: kampanje- og kanalstrategi med bransjemaler i `assets/`.
- `ads-budget`: budsjettfordeling, bud og tempo.
- `ads-math`: CPA, ROAS, MER, LTV:CAC og nullpunkt.
- `ads-competitor`: konkurrentanalyse fra åpne annonsebibliotek.
- `ads-create`: konsepter, budskap, tekst og kreative briefer.
- `ads-generate`, `ads-photoshoot`: bilder via en konfigurert leverandør (skriptet er ikke med).
- `ads-launch`, `ads-optimize`: utkast til lansering og endringer, bak godkjenningsport.
- `ads-monitor`: overvåking av tempo, ytelse og sporing.
- `ads-test`: eksperimentoppsett og avlesning.
- `ads-report`: rapport fra validert kjøring.
- `ads-research`: oppfrisking av plattformkunnskap.
- `ads-validate`: integritetssjekk og status.
- `agents/audit-platform.md`, `agents/audit-cross-platform.md`: arbeideragentene revisjonen deler ut til.

# Kilde: lifeos

- **Kilde:** https://github.com/danielmiessler/LifeOS
- **Commit:** 94bd8f25a2d4375f7e98be17b3a87acee3691be5
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2025-2026 Daniel Miessler. `LICENSE` ligger uendret i mappa.
- **Type:** personlig KI-oppsett som installeres over `~/.claude` (hooks, stemme, mål, minne, 98 skills). Selve systemet kan ikke bygges inn: det er én persons arbeidsflate, og README sier selv at sikkerheten ikke er garantert.
- **Kopiert:** 2 av 98 skills, uendret: `FirstPrinciples` (SKILL.md og tre filer under `Intents/`) og `RootCauseAnalysis` (SKILL.md, `Foundation.md`, `MethodSelection.md` og fem filer under `Intents/`).

## Hvorfor disse to

De fleste skillene er knyttet til LifeOS (mål i TELOS, Pulse, Cortex, stemme, egne verktøy i `~/.claude/LIFEOS`) eller til forfatterens privatliv (kaffe, restauranter, gaver). Disse to er rene tenkemetoder som virker alene og er nyttige når noe bygges:

- `RootCauseAnalysis` dekker hendelser og gjentatte feil (postmortem, fem hvorfor, fiskebein, feiltre, Kepner-Tregoe). `superpowers/systematic-debugging` dekker feilsøking i kode, ikke etterarbeidet når noe har gått galt i drift.
- `FirstPrinciples` skiller ekte begrensninger fra vaner og antakelser før et arkitekturvalg.

Vurdert og ikke tatt inn: `SystemsThinking`, `IterativeDepth` og `BitterLessonEngineering` (virker alene, men er for langt fra det å bygge apper og nettsider), `ThreatModel`, `RedTeam`, `Council`, `Simplify` og `Hardening` (krever LifeOS-verktøy eller er dekket av `security-audit` og `ponytail`).

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest i sin helhet: `FirstPrinciples/SKILL.md`. `RootCauseAnalysis/SKILL.md` og teksten utenfor kodeblokkene i de ti referansefilene er lest med lange linjer avkortet (170–500 tegn), og alle filene er mønstersøkt etter nettverkskall, kommandoer, `~/.claude`-stier og skjulte unicode-tegn. Resten av repoet (103 MB) er ikke gjennomgått.
- Bare markdown. Ingen skript, nettverkskall eller installasjonslinjer.
- Forbehold: begge skillene sier at brukerens egne tilpasninger i `~/.claude/LIFEOS/USER/CUSTOMIZATIONS/SKILLS/<navn>/` gjelder hvis mappa finnes. Den finnes ikke hos Maideon-brukere, og da gjelder standardteksten. Har en bruker LifeOS installert, vil agenten lese preferansefilene derfra.
- Skillene nevner søsterskills som ikke er med (`SystemsThinking`, `RedTeam`, `Science`). De henvisningene kan overses.

## Utelatt

- 96 skills, installasjonsprogrammet, hooks, `Releases/`, bilder og dokumentasjon.

## Under-skills

- `FirstPrinciples`: bryt et problem ned til det som faktisk er fast, klassifiser resten som valg eller antakelser, og bygg løsningen opp på nytt.
- `RootCauseAnalysis`: finn systemårsaken til en hendelse eller gjentatt feil, og skriv en postmortem uten syndebukker.

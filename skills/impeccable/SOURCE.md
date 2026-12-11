# Kilde: impeccable

- **Kilde:** https://github.com/pbakaus/impeccable
- **Commit:** bc91dceb9443dfa14e8c2f4b1e50cfeb30a8d382 (2026-12-10), skill versjon 4.13.8
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0. `LICENSE` og `NOTICE.md` ligger uendret i mappa. `reference/ios.md` og `reference/android.md` bygger på ehmo/platform-design-skills (MIT), se `NOTICE.md`.
- **Type:** skill (tekst) med et tilhørende program som IKKE er tatt med.
- **Kopiert:** `SKILL.md` og 48 filer i `reference/` (inkludert `reference/degraded/`), hentet fra `.claude/skills/impeccable/` oppstrøms. Innholdet er ikke endret. 0,4 MB, 52 filer med denne fila.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Bare markdown ligger her. Lest fullt: `SKILL.md`, starten av `reference/doctor.md` og `reference/new-work-comp.md`, `NOTICE.md`, hook-oppsettene oppstrøms. Resten av `reference/` er mønstersøkt (nettadresser, installasjonskommandoer, nøkler, skjulte unicode-tegn). Ingen prompt injection funnet.
- Oppstrøms `scripts/impeccable` er en startfil som laster ned en ferdigkompilert motor fra GitHub-utgivelsene til `~/.impeccable/` (med sjekksum) og kjører den. Motoren har telemetri som er på som standard og henter «visuelle retninger» fra `impeccable.style`. Den kan også legge inn hooks i agentens innstillinger. Derfor er hele `scripts/` utelatt.
- Følgen er at `SKILL.md` ber agenten kjøre `scripts/impeccable context`, og at det feiler her. `SKILL.md` har en egen regel for dette («Launcher unavailable»): ikke prøv igjen, les `PRODUCT.md` og `DESIGN.md` direkte og fortsett. Kritikk, revisjon og designregler virker som tekst. Kommandoene `live`, `generate`, `doctor`, `pin`, `detect`, `shot` og den målte «comp»-byggingen virker ikke uten motoren.
- Agenten må ikke følge teksten som sier `npx impeccable update` eller `npx impeccable install`. Det ville installert motoren.

## Utelatt

- `scripts/` (startfil, `live-browser.js` 0,6 MB, `font-index.json` 1,1 MB, sjekksummer), `reference/hooks.md` (oppskrift på å legge inn hooks), `.claude/settings.json` og `plugin/hooks/hooks.json` (hooks for SessionStart, PostToolUse og Stop), de fem underagentene i `.claude/agents/` (tekstversjonene i `reference/degraded/` er med).
- Resten av repoet: Rust-motoren (`crates/`), nettleserutvidelsen, tester, nettsted, kopiene for 20 andre agenter.

## Under-skills

- `impeccable`: én skill med 24 underkommandoer (blant annet `critique`, `audit`, `polish`, `shape`, `bolder`, `quieter`, `distill`, `typeset`, `layout`, `colorize`, `animate`, `harden`, `clarify`, `adapt`, `onboard`, `optimize`), hver med sin fil i `reference/`.

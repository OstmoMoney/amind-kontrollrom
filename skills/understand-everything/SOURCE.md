# Kilde: understand-everything

- **Kilde:** https://github.com/Egonex-AI/Understand-Anything
- **Om navnet:** `lum1104/understand-everything` finnes ikke. `Lum1104/Understand-Anything` finnes og videresender til `Egonex-AI/Understand-Anything` (ca. 96 000 stjerner, lisensfila sier Copyright (c) 2026 Yuxiang Lin). Mappenavnet her følger id-en som ble bestilt.
- **Commit:** 772c02e7e29f686adeb863a6424ad34d119bc8bc (2026-12-08), tillegg versjon 2.9.8
- **Hentet:** 2026-12-11
- **Lisens:** MIT
- **Type:** app (tillegg til kodeagenter med TypeScript-pakker, dashbord og hooks). Må bygges med `pnpm install`.
- **Kopiert:** ingenting. `SKILL.md` er skrevet selv, på norsk og i egne ord.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Ingen tredjepartstekst eller kode ligger i mappa, så det er ingen prompt injection å arve.
- Lest fullt: starten av `skills/understand/SKILL.md` (fase 0), `skills/understand-dashboard/SKILL.md` (første del), `hooks/hooks.json`, `package.json` og installasjonsdelen av README. Resten (9 SKILL.md, skript i `.mjs` og `.py`, pakkene under `packages/`) er bare mønstersøkt. Søket fant ingen nettverkskall i skill-skriptene.
- Oppstrøms kjører `pnpm install` ved første bruk (henter mange npm-pakker, blant annet tree-sitter med innebygde byggeskript) og registrerer hooks for `SessionStart` og `PostToolUse`. Derfor er det ikke bygd inn.
- README anbefaler `curl ... | bash` for andre agenter enn Claude Code. Den veien er ikke tatt med i `SKILL.md`.

## Verifisert mot README

- `/plugin marketplace add Egonex-AI/Understand-Anything` og `/plugin install understand-anything`.
- Kommandoene `/understand`, `/understand-dashboard`, `/understand-chat`, `/understand-diff`, `/understand-explain`, `/understand-onboard`, `/understand-domain`, `/understand-knowledge`, og flaggene `--full`, `--language`, `--auto-update`.
- Kravet om Node.js 22+ og pnpm 10+ står i `skills/understand/SKILL.md`, ikke i README.

## Under-skills

- `understand-everything`: når og hvordan Understand-Anything brukes, og hva agenten gjør når det mangler.

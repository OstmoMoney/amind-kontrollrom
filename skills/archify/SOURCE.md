# Kilde: archify

- **Kilde:** https://github.com/tt-a1i/archify
- **Commit:** 528adc47b50aae0bc4bf04fe1e6c1c3c465b6e45 (2026-12-10), skill versjon 3.3.5
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0 (Copyright (c) 2026 tt-a1i, 2025 Cocoon AI). Eldre bidrag er fortsatt MIT (`LICENSE-MIT`). Innebygde logoer har egne vilkår (`THIRD_PARTY_NOTICES.md` oppstrøms, blant annet CC-BY-SA og CC-BY-NC-SA for enkelte merker).
- **Type:** app. Skillen er et Node-program med egne tegnemotorer, validatorer og en innebygd TypeScript-kompilator.
- **Kopiert:** ingenting. `SKILL.md` er skrevet selv, på norsk og i egne ord.

## Hvorfor den ikke er bygd inn

- Skill-mappa oppstrøms (`archify/`) er 23,9 MB fordelt på 671 filer. Grensen her er ca. 3 MB.
- Det tunge er kode, ikke bilder: `modules/code-analysis` 17 MB (herav `vendor/typescript.cjs` 9,9 MB), `renderers` 4,3 MB, `assets/template.html` 0,9 MB. `finalize` importerer fra `modules/code-analysis`, så mappa kan ikke kuttes uten å teste, og ingenting er kjørt fra klonen.
- Lisensen tillater kopiering. Vil dere godta 24 MB i repoet, kan `archify/` kopieres inn som den er og typen endres til innebygd.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest fullt: `archify/SKILL.md`, `NOTICE`, `LICENSE-MIT`, `package.json`, `skill-release.json`, `references/update-awareness.md`, starten av `THIRD_PARTY_NOTICES.md` og installasjonsdelen av `README_EN.md`. Programkoden (`bin/`, `renderers/`, `explainer/`, `story/`, `pr/`, `modules/`) er bare mønstersøkt.
- `finalize` henter et versjonsmanifest fra `archify.si`. README sier at tjeneren ser IP og tidspunkt, men ikke versjon, prosjektdata eller prompter, og at ingenting lastes ned eller installeres. Kan slås av med `ARCHIFY_UPDATE_CHECK_DISABLED=1`.
- Oppstrøms `SKILL.md` lar agenten skrive en linje i global regelfil (`~/.claude/CLAUDE.md` og lignende) når brukeren ber om å bytte modus. Den egne `SKILL.md` forbyr dette.
- Programmet starter Chrome uten vindu og kjører underprosesser (`child_process`) for nettlesersjekk og eksport. Ingen telemetri eller nøkkelinnsamling funnet i mønstersøket.

## Verifisert mot README og oppstrøms SKILL.md

- `node bin/archify.mjs doctor`, `guide "<scenario>" --json`, `finalize <type> <candidate.json> <output.html> --quality showcase --json`, `--repo-root`, `code-analysis prepare <repo-root> --out <dir>`.
- Installasjon: `npx -y skills@latest add https://archify.si --skill archify ... --agent <agent> --global --copy --yes`. README viser `--agent cursor` og tar med `--skill archify-pr`; `claude-code` står i lista over gyldige agenter. Stien `~/.claude/skills/archify/` er antatt ut fra `--global` og er ikke bekreftet i README.
- Node 18 eller nyere (`package.json`).

## Under-skills

- `archify`: når og hvordan Archify brukes, og hva agenten gjør når det mangler. Oppstrøms har også `archify-pr` (diagram av en pull request); den er ikke tatt med.

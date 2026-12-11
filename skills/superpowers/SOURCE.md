# Kilde: superpowers

- **Kilde:** https://github.com/obra/superpowers
- **Commit:** 22f0b463e7a5e579904dd6211a520321035526f7 (2026-11-03)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2025 Jesse Vincent. `LICENSE` ligger uendret i mappa.
- **Type:** skill (arbeidsmetodikk for programvareutvikling).
- **Kopiert:** hele oppstrøms `skills/` uendret: 15 `SKILL.md`, 51 referanse-, prompt- og malfiler og 14 små skript (bash, Node), til sammen 80 filer og rundt 650 KB. Oppstrøms `skills/<navn>/` ligger her som `<navn>/`.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest i sin helhet: `using-superpowers/SKILL.md`, `diagnosing-superpowers/SKILL.md` og `references/github-issues.md`, skriptene `task-start` og `sdd-repo`, og nettverks- og merkevaredelen av `brainstorming/scripts/server.cjs`. Resten (13 `SKILL.md`, referansefilene og de øvrige skriptene) er mønstersøkt for nettverkskall, installasjon, nøkler, `eval`, sletting og skjulte tegn, og frontmatter er lest. Ingen prompt injection, nøkkelinnsamling eller obfuskert kode funnet.
- Forbehold 1: `brainstorming` kan starte en lokal nettside (`scripts/server.cjs`, bundet til 127.0.0.1 med øktnøkkel). Siden laster en logo fra `primeradiant.com` med versjonsnummer i adressen, som oppstrøms selv kaller telemetri. Den slås av med `SUPERPOWERS_DISABLE_TELEMETRY=1`. Serveren startes bare når brukeren har sagt ja til den visuelle følgesvennen.
- Forbehold 2: `diagnosing-superpowers` leser øktlogger og kan opprette en sak i `obra/superpowers` med `gh issue create`, men bare etter at brukeren har godkjent den nøyaktige teksten.
- Forbehold 3: `using-superpowers` er skrevet for å tvinge agenten til å bruke skills i enhver samtale («ABSOLUTELY MUST»). Den sier selv at brukerens instrukser går foran. `using-git-worktrees` kjører prosjektets egen `npm install` eller `pip install` i et nytt arbeidstre. Skillene viser til hverandre som `superpowers:<navn>`.

## Utelatt

- `hooks/` (SessionStart-hook som laster `using-superpowers` automatisk), `scripts/` (utgivelsesskript), `tests/`, `docs/`, `assets/`, `index.js`, `package.json`, `README.md`, `AGENTS.md`, `GEMINI.md`, plugin-manifester, `.git`.
- Uten hooken lastes ingenting automatisk. Maideon må selv peke agenten til riktig skill.

## Under-skills

- `using-superpowers`: inngangen; krever at relevante skills brukes før svar eller handling.
- `brainstorming`: gjør en idé om til et gjennomarbeidet design før noe bygges, med valgfri visuell følgesvenn i nettleseren.
- `writing-plans`: skriver en trinnvis gjennomføringsplan fra en spesifikasjon.
- `executing-plans`: gjennomfører en plan i samme økt, oppgave for oppgave.
- `subagent-driven-development`: gjennomfører en plan med én underagent per oppgave og gjennomgang etter hver.
- `dispatching-parallel-agents`: fordeler uavhengige oppgaver på parallelle agenter.
- `test-driven-development`: test først, se den feile, så minste kode som består.
- `systematic-debugging`: finn rotårsaken før du foreslår en rettelse.
- `verification-before-completion`: kjør kontrollen og vis resultatet før du sier at noe er ferdig.
- `requesting-code-review`: be om kodegjennomgang før sammenslåing.
- `receiving-code-review`: vurder tilbakemeldinger faglig før du følger dem.
- `using-git-worktrees`: isolert arbeidsområde for nytt arbeid.
- `finishing-a-development-branch`: avslutt en gren: slå sammen, lag PR, behold eller forkast.
- `writing-skills`: lag og test nye skills.
- `diagnosing-superpowers`: finn ut hvorfor en økt gikk galt, med bevis fra øktloggene.

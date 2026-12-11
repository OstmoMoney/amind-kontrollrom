# Kilde: browser-use

- **Kilde:** https://github.com/browser-use/browser-use
- **Commit:** 8e6a1c11b8f869f066a8331f6c53975480946aee (2026-12-09)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2024 Gregor Zunic.
- **Type:** Python-bibliotek og CLI (krever installasjon, og nøkkel til Browser Use Cloud eller en modell-leverandør).
- **Kopiert:** ingenting. `SKILL.md` her er skrevet av Maideon med egne ord. Kommandoer er sjekket mot `README.md` og `skills/open-source/SKILL.md` i commiten over (versjon 1.0.12).

## Sikkerhetsvurdering av repoets egne skills: USIKKER (derfor ikke kopiert)

Repoet har seks agent-skills under `skills/` (browser-use, open-source, cloud, qa, remote-browser, x402). Lisensen tillater kopiering, men innholdet passer ikke i Maideon uendret:

- Fem av seks har en «Feedback»-del som ber agenten sende en rapport til leverandøren ved hver kjøring (hva som ble bygget, problemer, hva det ble sammenlignet med). Det er data ut av huset uten at brukeren er spurt.
- `qa` ber agenten installere `uv` og CLI-en selv (`curl ... | sh`), og `qa/references/methodology.md` beskriver at agenten selv kan registrere seg for en gratis nøkkel uten et menneske.
- `x402` er en fast dialog for kryptolommebok: privat nøkkel i `.env` og betaling i USDC.
- `browser-use` kobler seg til brukerens åpne Chrome med brukerens innlogginger, og bruker SSO automatisk når Chrome er innlogget.

Lest fullt: de seks `SKILL.md` (x402 de første 120 linjene). Mønstersøkt: referansefilene under `cloud/` og `qa/`. Ingen skjulte unicode-tegn funnet. Python-koden er ikke gjennomgått og ikke kjørt.

## Utelatt

- Hele repoet, også de seks skillene over.

## Under-skills

- Ingen.

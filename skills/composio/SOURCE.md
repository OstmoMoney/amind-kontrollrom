# Kilde: composio

- **Kilde:** https://github.com/composio-community/skills (ComposioHQ/skills videresender hit; pakken heter `@composiohq/skills`, versjon 1.0.6)
- **Commit:** c4b270016aa8c832bb6d5824175da1bb94690b89 (2026-03-19)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Composio. `LICENSE` ligger uendret i mappa.
- **Type:** skill (tekst) for en tjeneste som krever konto. Composio selv er en betalt/delvis gratis tjeneste med egen CLI og SDK; ingen kode derfra er tatt inn.
- **Kopiert:** `SKILL.md` og 30 regelfiler under `rules/`. Innholdet er ikke endret. Oppstrøms `skills/composio/` ligger her som mapperoten.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Ingen prompt injection, telemetri-pålegg, nøkkelinnsamling, obfuskert kode eller skjulte unicode-tegn funnet. Eksempelkoden bruker miljøvariabler og plassholdere.
- `SKILL.md` ber agenten installere CLI-en hvis den mangler (`curl -fsSL https://composio.dev/install | bash`) og logge inn (`composio login`). I Maideon skal agenten ikke gjøre det på egen hånd: mangler CLI-en eller innloggingen, skal agenten si fra i rapporten. Regelfilene har også vanlige `npm install`/`pip install` for SDK-ene.
- Formålet er å handle i brukerens ekte apper (sende e-post, poste i Slack, opprette saker). Slike handlinger må godkjennes av brukeren.
- Repoet er flyttet fra ComposioHQ til organisasjonen composio-community (ikke verifisert på GitHub), og er ikke oppdatert siden mars 2026. De siste endringene er gjort av Composio-ansatte gjennom PR-er fra ComposioHQ. CLI-kommandoene kan ha endret seg siden; `composio --help` er fasit.

Lest fullt: `SKILL.md`, `rules/composio-cli.md` (det meste), starten og oversikten i `rules/building-with-composio.md`. Mønstersøkt: de øvrige 28 regelfilene.

## Utelatt

- `AGENTS.md` (automatisk sammenslått kopi av regelfilene, ingen skill peker til den), `rules/_template.md`, `scripts/` (byggeskript), `.agents/skills/skill-creator/` (hjelpeskill for repoets egne bidragsytere), `package.json`, `README.md`, `CONTRIBUTING.md`, `.git`.

## Under-skills

- `composio` (ett skill): bruk av eksterne apper gjennom Composio CLI, og bygging av agenter og apper med Composio SDK (Tool Router, autentisering, triggere).

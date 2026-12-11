# Kilde: ponytail

- **Kilde:** https://github.com/DietrichGebert/ponytail (brukeren oppga bare navnet; dette er det klart største treffet, rundt 209 000 stjerner, og de andre treffene er avleggere som viser til det)
- **Commit:** 14f133a35df6c6e629faaec19135c0aa79d05665 (2026-12-11)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 DietrichGebert. `LICENSE` ligger uendret i mappa.
- **Type:** skill («lat seniorutvikler»: minste endring som løser hele oppgaven).
- **Kopiert:** 6 `SKILL.md` fra oppstrøms `skills/`, uendret. Ingen referansefiler eller skript.

## Sikkerhetskonklusjon: TRYGG

- Alle seks filene er lest i sin helhet. Bare markdown, ingen skript, ingen nettverkskall, ingen skjulte tegn, ingen prompt injection.
- Skillene leser og rapporterer. `ponytail-review`, `ponytail-audit`, `ponytail-debt` og `ponytail-gain` endrer ingen kode.
- `ponytail-help` beskriver funksjoner som bare finnes i den fulle pluginen (statuslinje, `/ponytail band`, standardmodus fra `~/.config/ponytail/config.json`, automatisk oppdatering). De virker ikke her, siden hooks ikke er tatt med.
- `ponytail-gain` viser forfatterens egne referansetall. De er ikke etterprøvd.

## Utelatt

- `hooks/` (326 KB JavaScript som slår på modusen ved øktstart, statuslinje og «band»-tavle med import av øktlogger), `commands/`, `scripts/` (installasjon og publisering), `.openclaw/` (kopier av de samme skillene for OpenClaw), `benchmarks/`, `tests/`, `docs/`, `i18n/`, `assets/`, `skills/plugin.json`, `README.md`, `.git`.
- Uten hooken er modusen ikke på automatisk. Maideon må selv gi agenten `ponytail/SKILL.md`.

## Under-skills

- `ponytail`: selve modusen, med nivåene lite, full og ultra.
- `ponytail-review`: kvalitetsgjennomgang av en endring. Leser bare.
- `ponytail-audit`: det samme for et helt repo, rangert. Leser bare.
- `ponytail-debt`: samler `shortcut:`-kommentarer i en gjeldsliste.
- `ponytail-gain`: viser referansetallene for hva modusen sparer.
- `ponytail-help`: oversiktskort over nivåer og kommandoer.

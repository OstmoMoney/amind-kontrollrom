# Kilde: unslop

- Kilde: https://github.com/theclaymethod/unslop
- Commit: 0f4a07f5ca8bb400b4d4450b00d67c6e4a30b85a
- Hentet: 2026-12-11
- Lisens: MIT. NB: repoet har ingen LICENSE-fil. Lisensen står bare som «Licensed MIT» i README.md og `license: MIT` i frontmatter i SKILL.md (forfatter: claytonkim). Det finnes derfor ingen lisenstekst å legge ved.

## Sikkerhet: TRYGG MED FORBEHOLD

- Ingen prompt injection, telemetri, nøkkelinnsamling, obfuskert kode eller skjulte unicode-tegn funnet. Skriptene bruker bare Pythons standardbibliotek.
- `teach`-kommandoen kan høste skriveprøver fra lokale chat-logger (`~/.codex/sessions`, Claude-JSONL) og mapper brukeren peker på (`scripts/harvest_samples.py`). Alt skjer lokalt og krever godkjenning fra brukeren, men den leser utenfor prosjektmappa.
- `contribute`-kommandoen (`references/commands/contribute.md`, `references/contribute.md`) ender i `git push` og `gh pr create` mot oppstrøms-repoet, bak to bekreftelser fra brukeren. Den trenger `evals/`, som ikke er med, så den virker ikke her.
- `scripts/contribute.py` og `scripts/refresh_status.py` starter underprosesser (egne skannere og `git log`). `references/pipeline.md` nevner `OPENROUTER_API_KEY` for vedlikeholderens evalueringer; ingen kode her leser nøkkelen.

## Skript som er med (`scripts/`, 20 Python-filer, ca. 240 KB)

Deterministiske skannere og målere som kommandoene kaller: `banned_phrase_scan.py`, `structure_scan.py`, `silhouette_scan.py`, `extract_constraints.py`, `validate_preservation.py`, `diff_check.py`, `readability_metrics.py`, `suggest.py`, `check_suggestions.py`, `voice_profile.py`, `voice_card.py`, `voice_score.py`, `calibrate_pairs.py`, `calibrate_score.py`, `harvest_samples.py`, `harvest_classify.py`, `contribute.py`, `refresh_status.py`, `check_packs.py`, `_lang.py`. Skriptene er mønstersøkt (importer, nettverk, underprosesser, filskriving), ikke lest linje for linje. Krever Python 3.8+.

## Utelatt

- `scripts/wiki_sync.py`: vedlikeholdsskript som henter fra en.wikipedia.org og foreslår å sende resultatet rett inn i `claude -p` med Bash-tilgang. `references/maintenance.md` og `references/refresh.md` peker fortsatt på det.
- `evals/` (testdata og sjekker, ca. 350 filer), `plans/`, `docs/`, `.github/`, README.md, CLAUDE.md, AGENTS.md, CONTRIBUTING.md, ruff.toml.

## Skills

- `unslop` – redigerer eller reviderer tekst for AI-mønstre. Kommandoer: `rewrite`, `cleanup` (forslag eller bare rapport), `teach` (bygg stemmeprofil), `mimic` (skriv i brukerens stemme), `contribute`. Forhåndsvalg i `presets/`: crisp, warm, expert, story.

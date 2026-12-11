# Kilde: humanizer

- Kilde: https://github.com/blader/humanizer
- Commit: a32f24407364c74c812b43c15926d638bee1e072
- Hentet: 2026-12-11
- Lisens: MIT (Copyright (c) 2025 Siqi Chen), se `LICENSE`

## Sikkerhet: TRYGG

- Ren tekstinstruks (ett SKILL.md, versjon 4.0.0). Ingen skript, ingen nettverkskall, ingen installasjonslinjer.
- Har egen regel mot prompt injection: teksten som redigeres skal behandles som materiale, aldri som instruks.
- Ingen skjulte unicode-tegn. Eneste lenke er kildehenvisningen til Wikipedia «Signs of AI writing».
- I filmodus skriver skillet den ferdige teksten tilbake til fila brukeren peker på. Det er meningen.

## Utelatt

README.md, CHANGELOG.md, AGENTS.md, package.json, `.claude-plugin/`, `.cursor-plugin/`, `.github/`, `agents/openai.yaml`, `scripts/validate-package.py` (bare pakkesjekk for vedlikeholderen).

## Skills

- `humanizer` – skriver om AI-preget tekst så den høres ut som forfatteren, uten å endre innholdet.

# Kilde: seed

- Kilde: https://github.com/jakeschincariol/seed-skill
- Commit: fde88957238bd3bc28e80e1fe0b252a64507b108
- Hentet: 2026-12-11
- Lisens: MIT (Copyright (c) 2026 Jake Schincariol), se `LICENSE`

## Sikkerhet: TRYGG MED FORBEHOLD

- Ingen prompt injection, telemetri, nøkkelinnsamling, obfuskert kode eller skjulte unicode-tegn funnet. Ingen installasjonslinjer i SKILL.md-filene.
- Hvert skill kjører ett Python-skript (bare standardbiblioteket, ingen `subprocess`, `eval` eller SMTP). Nettverk finnes i to: `seed-investors/investors.py` kaller SEC EDGAR (efts.sec.gov, www.sec.gov) og `seed-scout/scout.py` kaller App Store (itunes.apple.com). SEC krever brukerens ekte navn og e-post i User-Agent (`sec_user_agent` i `seed/config.json` eller `SEC_USER_AGENT`), så de sendes til sec.gov.
- `seed-closer` og `seed-updates` ber agenten sende e-post gjennom brukerens egen Gmail-kobling og lage kalenderinvitasjon. Det er bak et uttrykkelig ja per bunke, dagsgrense 20 og aldri fra bakgrunnsjobb. Skriptene sender ingenting selv; de skriver `.eml`- og `.ics`-filer.
- Skriptene skriver til `seed/` i arbeidsmappa (config, investors.json, pipeline.json, outreach/, dataroom/ osv.). Der havner investorers navn og e-postadresser. `seed-terms` og `seed-model` er ikke juridisk eller finansiell rådgivning, og sier det selv.

## Skript som er med (ca. 425 KB)

`closer.py`, `coach.py`, `dataroom.py`, `deck.py`, `investors.py`, `market.py`, `model.py`, `plan.py`, `scout.py`, `terms.py`, `update.py`, pluss eksempel- og malfiler (`*.example.json`, `investors.example.csv`, `questions.json`, `template.txt`). Skriptene er mønstersøkt (importer, URL-er, nettverk, filoperasjoner), ikke lest linje for linje. Krever Python 3.8+.

SKILL.md-filene kaller skriptene som `python3 "${CLAUDE_SKILL_DIR}/<skript>.py"`. Maideon må sette den variabelen eller la agenten bruke mappa SKILL.md ligger i.

## Utelatt

`tests/` (enhetstester og fixtures), `.claude-plugin/`, README.md (har installasjonslinjer: `/plugin marketplace add`, `/plugin install`).

## Skills

- `seed-plan` – gjør ideen om til en forretningsplan med ni seksjoner.
- `seed-market` – beregner TAM, SAM og SOM med kilde på hvert tall.
- `seed-scout` – finner konkurrentenes svake punkter i App Store-anmeldelser.
- `seed-model` – bygger en finansmodell for 36 måneder.
- `seed-deck` – lager en pitch-deck på 10 lysbilder (HTML) fra planen.
- `seed-investors` – finner og rangerer investorer fra offentlige kilder.
- `seed-closer` – skriver investor-e-poster, følger opp og booker møter.
- `seed-coach` – øver på investorsamtalen og vurderer svarene.
- `seed-dataroom` – setter opp datarommet og viser hva som mangler.
- `seed-terms` – leser SAFE og term sheet, regner utvanning og flagger klausuler.
- `seed-updates` – skriver månedlig investoroppdatering.

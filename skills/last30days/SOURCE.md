# Kilde: last30days

- **Kilde:** https://github.com/mvanhorn/last30days-skill (brukeren skrev «mvanhorn/last30days»; det repoet finnes ikke)
- **Commit:** 46bf714b8518c62d0b34a63a703e332022dc89e2 (2026-12-10), versjon 4.10.0
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Matt Van Horn.
- **Type:** skill med en stor motor (165 Python-filer og en medfølgende X-klient i JavaScript, til sammen 5,5 MB kode). Ingenting er kopiert. `SKILL.md` er skrevet av Maideon med egne ord.

## Sikkerhetskonklusjon: USIKKER (derfor ikke kopiert)

- Lest: oppstrøms `SKILL.md` (260 linjer) og installasjonsdelen av `README.md`. Mønstersøkt: `scripts/` for nettverksverter, telemetri, `eval`/`exec`, skallkall og cookie-lesing. De 21 referansefilene og selve koden er ikke lest.
- Ingen tegn til ondsinnet kode, telemetri eller obfuskering i søket, og skillet sier selv at hentet innhold er data og at cookie-lesing krever samtykke. Men 5,5 MB kode kan ikke gjennomgås fullt, og mappa er over grensa på 3 MB.
- Motoren kan lese innloggings-cookies fra Chrome og Safari (`chrome_cookies.py`, `safari_cookies.py`, `cookie_extract.py`) og nøkler fra nøkkelring, lagrer oppsett i `~/.config/last30days/.env`, og førstegangsoppsettet installerer egne CLI-er.
- Den kaller mange tredjepartstjenester (ScrapeCreators, xAI, OpenRouter, Perplexity, Brave, Exa og flere) når nøkler er satt, og bruker en uoffisiell X-klient.

## Utelatt

- Alt: `skills/last30days/` (SKILL.md, 21 referansefiler, `scripts/`, `assets/` med 14 MB bilder og lyd), `mcp/`, `rust/`, `media/`, `docs/`, `tests/`, `.git`.

## Under-skills

- Ingen. Bare `SKILL.md` i rota.

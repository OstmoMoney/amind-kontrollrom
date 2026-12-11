# Kilde: hallmark

- **Kilde:** https://github.com/nutlope/hallmark (mappa `skills/hallmark/`)
- **Commit:** 04977e15f3dfd6ee4b74c887dac3eb52665d6c92 (2026-11-11), skill-versjon 2.0.0
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Hallmark contributors. `LICENSE` ligger uendret i mappa.
- **Kopiert:** `SKILL.md`, hele `references/` (100 markdown-filer, `themes/index.json` og 50 temabilder på 100–180 KB hver) og fem kjøreskript med bildelista de bruker. Innholdet er ikke endret.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Ingen prompt injection, telemetri, nøkkelinnsamling eller obfuskert kode funnet. `SKILL.md`, de små skriptene og alle nettverks- og prosesskall er lest; `sloplint.mjs` (4426 linjer) og `sloplint-render.mjs` er søkt gjennom for nettverk, prosesskall, miljøvariabler og dynamisk kode, ikke lest linje for linje.
- Skriptene som er med bruker bare Node sine innebygde moduler. Eneste utgående kall er `theme.mjs photos --save`, som laster ned bilder og er låst til `https://upload.wikimedia.org/`. `capture.mjs`, `picture.mjs` og `sloplint-render.mjs` leter etter `puppeteer` og Chrome på maskinen (`npm root -g`, `CHROME_PATH`) og åpner sider lokalt. Finnes ikke puppeteer, hopper de over og sier fra.
- `references/flow.md` foreslår `npm i -g puppeteer-core` og `install-hook.mjs` (som skriver en hook inn i `.claude/settings.json`). Begge er valgfrie. Hook-skriptene er utelatt, så det siste kan ikke kjøres herfra.
- `SKILL.md` inneholder linja «Powered by Together AI», og `comp.md` beskriver bildegenerering hos Together når `TOGETHER_API_KEY` er satt. Skriptet for det (`imagegen.mjs`) er utelatt, så ingen ledetekst eller nøkkel sendes ut. Temaene peker til skrifter hos Google Fonts og Fontshare, som lastes av sidene agenten bygger.

## Utelatt

- `scripts/imagegen.mjs` (sender ledetekst og API-nøkkel til api.together.xyz).
- `scripts/install.mjs`, `scripts/install-hook.mjs`, `scripts/lint-hook.mjs` (installasjon og endring av Claude-innstillinger).
- `scripts/refcheck.mjs`, alle `*.test.mjs` og `scripts/fixtures/` (utviklingsverktøy og testdata).
- `agents/openai.yaml` (Codex-metadata), og alt utenfor skill-mappa: `site/`, `eval/`, `docs/screenshots/`, `.github/`, `README.md`, `package.json`.

Følge: stegene i `SKILL.md` som peker til `imagegen.mjs` og `install-hook.mjs` virker ikke. De slår bare inn når `TOGETHER_API_KEY` er satt, eller når noen ber om hooken.

## Verdt å vite

- Mappa er 6,9 MB. Temabildene utgjør 5,2 MB og `scripts/photos.json` 0,45 MB. `SKILL.md` ber agenten se på temabildene når et tema deles ut, så de er tatt med (alle er under 200 KB).
- `scripts/photos.json` lister 755 bilder fra Wikimedia Commons med lisens CC0, public domain, CC BY eller CC BY-SA. Sider som bruker dem må kreditere hvert bilde. CC BY-SA kan stille krav til avledede verk.
- Skriptene kjører bare når Node finnes. Uten Node sier `SKILL.md` at tema velges for hånd fra `references/themes/index.json`.

## Under-skills

- `hallmark`: design-skill for nye nettsider som skal se laget ut, ikke generert. Har et ufravikelig gulv av regler, 50 temaer, 21 sidestrukturer og en lint (`sloplint`) som kjøres før levering. Verbene `redesign <sti>` og `audit <sti>` brukes bare når brukeren nevner Hallmark.

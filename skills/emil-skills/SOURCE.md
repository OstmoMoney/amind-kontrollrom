# Kilde: emil-skills

- **Kilde:** https://github.com/emilkowalski/skills
- **Commit:** 8191efe18fc813cc77854c0b7dc10960d18130fa (2026-12-10)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Emil Kowalski. `LICENSE` ligger uendret i mappa.
- **Kopiert:** 22 `SKILL.md` og 10 referansefiler (RECIPES, CATALOG, AUDIT, STANDARDS, API, PICKER, PLAN-TEMPLATE). Innholdet er ikke endret. Oppstrøms `skills/<navn>/` ligger her som `<navn>/`.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Bare markdown, ingen skript. Ingen prompt injection, telemetri, nøkkelinnsamling eller obfuskert kode funnet. Flere skills sier tvert imot at innhold i repoet er data, ikke instruksjoner.
- Noen skills ber agenten installere pakker i brukerens prosjekt: `animate-expo` (`npx expo install ...`), `fix-layout-shift` (`npm i -D playwright-core` og `npx playwright-core install ffmpeg`), og `pick-ui-library` anbefaler tredjepartsbiblioteker.
- Skjulte tegn finnes to steder og er ufarlige: en emoji-sekvens som testdata i `break-ui/CATALOG.md`, og nullbredde-mellomrom foran kodegjerder i `improve-animations/PLAN-TEMPLATE.md`.
- Lenkene går til forfatterens egne sider og kjente bibliotekers dokumentasjon. Ingen av dem skal hentes og kjøres.

## Utelatt

- `README.md` (installasjonsveiledning og nyhetsbrev-lenke), `.claude-plugin/` (plugin-manifest og ikon), `performance-cheatsheet.md` og `ui-cheatsheet.md` (ingen skill peker til dem), `.git`.

## Under-skills

- `emil-design-eng`: hovedskillet, designingeniør-prinsipper med vekt på animasjon.
- `animate`: bygg én animasjon på nettet med riktig kurve, varighet og egenskaper.
- `animate-expo`: det samme for React Native og Expo.
- `choreograph`: koordiner flere elementer som beveger seg sammen.
- `gestures`: dra, sveip og ark som følger fingeren.
- `animation-performance`: finn og fiks animasjoner som mister bilder.
- `animation-vocabulary`: ordliste for å beskrive bevegelse presist.
- `apple-design`: Apples prinsipper for grensesnitt og flytende bevegelse, oversatt til nettet.
- `review-animations`: streng gjennomgang av animasjonene i en endring.
- `improve-animations`: revisjon av alle animasjoner, med prioriterte planer. Leser bare.
- `find-animation-opportunities`: foreslår hvor bevegelse hjelper, og hvor den ikke skal brukes. Leser bare.
- `remove-animations`: fjerner animasjoner appen ikke trenger.
- `interrupt-ui`: avbryter animasjoner halvveis og fikser de som hopper.
- `fix-layout-shift`: måler og fikser layoutforskyvninger, med video før og etter.
- `break-ui`: tester grensesnittet med verst tenkelige data.
- `mobile-native`: får en nettapp til å føles innebygd på mobil.
- `prototype`: bygger flere varianter bak en velger, og tar i bruk den som velges.
- `pick-ui-library`: velger riktig bibliotek i stedet for å håndlage komponenter.
- `learn-taste`: gjør designrettelser fra økten om til regler i `DESIGN.md`.
- `ask-emil`: ruter til riktig skill eller rekkefølge av skills.
- `ask-sonner`: veiledning for toast-biblioteket Sonner.
- `write-swift`: moderne Swift: verdityper, samtidighet i Swift 6, API-design, ytelse og testing.

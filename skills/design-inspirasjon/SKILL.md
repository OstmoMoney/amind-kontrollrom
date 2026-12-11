---
name: design-inspirasjon
description: Bruk ALLTID når du bygger eller endrer brukergrensesnitt. Peker til Maideons designbibliotek (wiki/_design) med regler og ferdige eksempler fra Motion, Anime.js, daisyUI, coss ui, KokonutUI, Bklit, Manus, Casberry Particles og app-mønstre.
---

# Design-inspirasjon

Maideon har et designbibliotek i `wiki/_design/`. Det er skrevet for agenter: konkrete regler med tall, og kodeeksempler du kan tilpasse. Du trenger ikke besøke nettsidene.

## Slik bruker du det

1. Les `wiki/_design/index.md`. Den sier hvilken side som passer til hva.
2. Finn prosjektets egne farger, fonter og tone først (CSS-variabler, Tailwind-oppsett, logo). Designet skal se ut som prosjektet, ikke som Maideon.
3. Velg én til to kilder som passer oppgaven, og les de sidene helt:
   - Bevegelse og overganger: `motion.md`, `animejs.md`
   - Komponenter og skjema: `daisyui.md`, `coss-ui.md`, `kokonutui.md`
   - Detaljer som løfter: `bklit-ui.md` (kantlys), `casberry-particles.md` (partikler)
   - Ro og hierarki: `manus.md`
   - App-flyter (onboarding, paywall, tomme tilstander): `mobbin-monstre.md`
   - Retro/pikselert stil: `retro-3d.md`
4. Bruk eksemplene som utgangspunkt. Bytt farger, avstander og tekst til prosjektets egne.
5. Skriv i rapporten hvilke sider du brukte, og hva du tok fra hver.

## Regler

- Ikke bland mer enn to stiler i ett prosjekt.
- Ett fremhevet element per skjerm. Resten holder seg rolig.
- Bevegelse skal forklare noe (hvor noe kom fra, hva som endret seg). Pynt uten grunn fjernes.
- Respekter `prefers-reduced-motion`.
- Sjekk kontrast i både lys og mørk modus.
- Eksemplene i biblioteket er skrevet av Maideon. Ikke kopier kode eller bilder fra kildenes nettsider.

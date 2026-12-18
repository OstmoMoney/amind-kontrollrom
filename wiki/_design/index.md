---
name: Designbiblioteket (indeks)
link: wiki/_design/
lisens: Egen tekst og egne kodeeksempler. Lisensen til hver kilde står øverst på kildens side
hentet: 2026-12-11
---

# Designbiblioteket

Tolv sider som agentene leser før de designer et prosjekt. Hver side har prinsipper med tall og ferdige kodeeksempler, så ingen trenger å besøke kildene selv.

## Slik bruker du biblioteket

1. **Les denne indeksen først.** Finn sidene som passer prosjektet ut fra «Les når».
2. **Velg 1–2 kilder.** Én for komponenter og flater, og eventuelt én for bevegelse eller effekt.
3. **Bruk prosjektets egne farger.** Bytt fargevariablene i eksemplene til prosjektets farger. Eksemplene viser form og regler, ikke fargevalg.
4. **Ikke bland mer enn to stiler.** Tre eller flere kilder i samme prosjekt gir et uttrykk som spriker.
5. **Kopier eksemplene, ikke kildene.** Koden her er skrevet for biblioteket. Hent ikke komponentkode, bilder eller tekst direkte fra kildenes nettsider.

## Komponenter og flater

| Side | Les når |
|---|---|
| [daisyui.md](daisyui.md) | Prosjektet trenger ferdige knapper, kort, skjema, tabeller og dialoger raskt, med korte klassenavn i HTML (Tailwind 4 eller ren CSS). |
| [coss-ui.md](coss-ui.md) | Prosjektet er React og skal se stramt og «tegnet» ut: 1 px kanter i stedet for skygger, og blueprint-rutenett som bakgrunn. |
| [kokonutui.md](kokonutui.md) | Prosjektet er en chat- eller agent-app, eller du trenger hårstreker og fyll som virker på enhver bakgrunn (forgrunn med alfa). |
| [bklit-ui.md](bklit-ui.md) | Prosjektet skal ha diagrammer og nøkkeltall, eller ett kort med kantlys som følger markøren. |
| [arc-ui.md](arc-ui.md) | Prosjektet er React uten Tailwind-krav og skal ha runde, rolige flater, eller du trenger en ferdig tabell for varigheter, kurver og fjærer uten sprett. |
| [manus.md](manus.md) | Skjermen blir for urolig: du trenger regelen om ett fremhevet element per skjerm og hårstreker ellers. |

## Bevegelse og effekter

| Side | Les når |
|---|---|
| [motion.md](motion.md) | Du trenger overganger og animasjon i grensesnittet, eller mønstrene mono-kickers, skravering for låst innhold og statuspiller med 10 % fargefyll. |
| [animejs.md](animejs.md) | Prosjektet skal ha varm mørk base og én fargetone som styrer hele paletten (`--hue` og `--c1`–`--c8`), eller tidslinje-animasjon uten rammeverk. |
| [casberry-particles.md](casberry-particles.md) | Forsiden skal ha et partikkelfelt som bakgrunn (noen hundre punkter, ikke titusener). |
| [retro-3d.md](retro-3d.md) | Prosjektet skal ha en 3D-visning i lav oppløsning med flate farger og PS1-aktig stil (Verden-visningen i Maideon 2.0). |
| [skecher-ui.md](skecher-ui.md) | Én kontroll skal ha «gooey»-effekt der former smelter sammen, en knapp skal vokse til en meny, eller du trenger fjærtall for ting som dras. Bare teknikkene: kilden har ingen lisens. |

## Flyter og skjermer

| Side | Les når |
|---|---|
| [mobbin-monstre.md](mobbin-monstre.md) | Du bygger en app og skal lage onboarding, innlogging, paywall, tomme tilstander, innstillinger, søk, sjekkliste, varseltillatelse, vurderingsforespørsel eller feilmeldinger. |

## Vanlige kombinasjoner

- **Nettside eller landingsside:** `coss-ui` (kanter og rutenett) + `casberry-particles` eller `bklit-ui` (én effekt).
- **Intern app eller kontrollpanel:** `daisyui` (komponenter) + `manus` (ro).
- **Chat- eller agent-app:** `kokonutui` (felt og streker) + `motion` (overganger).
- **Mobilapp:** `mobbin-monstre` (flytene) + én komponentkilde for utseendet.
- **Dashbord med tall:** `bklit-ui` (diagrammer) + `coss-ui` eller `daisyui` (kort og tabeller).

`mobbin-monstre` og `manus` handler om oppbygging og prioritering, ikke om utseende. De teller ikke som en av de to stilene.

## Oppbygging av hver kildeside

1. Frontmatter med navn, lenke, lisens og dato.
2. «Hva det er» og «Hva Maideon tok herfra».
3. «Prinsipper»: 6–10 regler med tall.
4. «Eksempler»: 8–12 kjørbare kodeeksempler med én linje om bruk.
5. «Gjør / ikke gjør».
6. «Se mer»: lenker til de nyttigste undersidene.

`mobbin-monstre.md` følger et eget oppsett per mønster: når, oppbygging, tall/regler, eksempel og søkeord.

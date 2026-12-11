---
name: ralph
description: Jobb i runder til et målbart ferdig-kriterium faktisk er oppfylt, i stedet for å stoppe ved første utkast. Bruk når oppgaven har en automatisk sjekk (tester, bygg, lint, en sjekkliste) og brukeren sier «jobb til det er ferdig», «ikke stopp før testene er grønne», «kjør til det virker» eller ber om en Ralph-løkke. Ikke for oppgaver som krever smak eller en avgjørelse fra brukeren.
---

# Ralph: jobb til ferdig-kriteriet er oppfylt

Metoden kommer fra Geoffrey Huntleys «Ralph Wiggum»-teknikk: samme oppdrag gis om igjen og om igjen, og framdriften ligger i filene og git-historikken, ikke i samtalen. Her brukes metoden uten stop-hook og uten noe som installeres. Du holder løkka selv, og Maideon sender deg videre steg for steg.

## Før første runde

1. Skriv ferdig-kriteriet som en liste med punkter som kan sjekkes med en kommando eller ved å lese en fil. «Alle tester i `npm test` er grønne» er et kriterium. «Koden er god» er ikke det.
2. Mangler det en automatisk sjekk, lag den først (en test, et byggesteg, et lite sjekkskript). Kan ingen sjekk lages, passer ikke metoden: si fra og gjør oppgaven som vanlig.
3. Sett et tak på antall runder. Bruk 10 hvis brukeren ikke har sagt noe annet.
4. Del store oppdrag i faser med hvert sitt kriterium, og ta én fase om gangen.

## Hver runde

1. Les tilstanden på nytt fra filene: kjør sjekken, se på `git status` og `git log`, og les framdriftsnotatet. Stol ikke på det du husker fra forrige runde.
2. Velg det ene punktet som feiler og betyr mest. Rett det, og ikke noe annet.
3. Kjør sjekken igjen og les hele resultatet.
4. Skriv to–tre linjer i `ralph-logg.md` i prosjektmappa: runde, hva du prøvde, resultatet av sjekken. Lagre arbeidet slik prosjektet gjør det (commit hvis prosjektet bruker git og brukeren har bedt om commits).
5. Er alle punktene oppfylt, gå til «Ferdig». Hvis ikke, start neste runde.

## Ferdig

Si at du er ferdig bare når hvert punkt i kriteriet er sant, og du har kjørt sjekken i denne runden og sett resultatet selv. Si aldri «ferdig» for å komme ut av løkka. I rapporten: kriteriet, kommandoen du kjørte, resultatet og antall runder.

## Når du står fast

Stopp løkka og rapporter i stedet for å fortsette når noe av dette gjelder:

- Taket på antall runder er nådd.
- Samme sjekk har feilet på samme måte tre runder på rad. Da hjelper det ikke å prøve en fjerde variant av samme idé.
- Neste steg krever noe du ikke har: en nøkkel, en konto, en avgjørelse om design eller omfang.
- Eneste vei til grønt er å svekke sjekken (slette en test, skru av en regel, senke en terskel). Det gjør du aldri uten at brukeren har sagt ja.

Rapporten skal da si hva som er oppfylt, hva som gjenstår, hva du prøvde, og hva du foreslår som neste steg.

## Regler

- Ferdig-kriteriet endres ikke underveis. Mener du det er feil, stopp og spør.
- Én endring per runde gjør det mulig å se hva som virket.
- Løkka gir ikke utvidet tilgang. Sletting, utrulling, betaling og alt annet som trenger ja fra brukeren, trenger det fortsatt.
- Bruk `superpowers/systematic-debugging` når en feil ikke gir mening, og `superpowers/verification-before-completion` før du melder ferdig.

---
name: mobile-agent-testers
description: Test en iOS- eller Android-app med KI-testere, én per telefon-emulator, hver med sin persona, sitt språk og sin skjermstørrelse, kjørt i GitHub Actions. Bruk før lansering av en mobilapp (Flutter, React Native, Expo, Kotlin, Swift, Capacitor), når brukeren vil vite hva ekte brukere snubler i, eller vil gjenskape en feil på flere telefoner. Krever GitHub-konto og Claude-innlogging lagt inn som hemmelighet i brukerens eget repo.
---

# mobile-agent-testers (KI-testere på telefon-emulatorer)

Et GitHub-malrepo (`pierridotite/mobile-agent-testers`, MIT). Én arbeidsflyt bygger appen, starter én emulator eller simulator per persona, lar en Claude-agent bruke appen som en ny bruker, og leverer krypterte rapporter med skjermbilder. Ingenting installeres på brukerens maskin utover `gh`, og ingenting kjører hos Maideon.

Den fulle veiledningen fra oppstrøms ligger i `setup/SKILL.md`. Les den før du setter i gang.

## Sjekk først

1. Kjør `gh auth status`. Er ikke GitHub koblet til, stopp og si det i rapporten.
2. Spør om det finnes et testrepo fra før. Finnes det ikke, må brukeren lage det selv (se under).

## Brukeren setter opp, ikke du

Oppsettet lager et nøkkelpar og spør etter Claude-innlogging i terminalen. Det skal brukeren gjøre selv:

```bash
gh repo create my-testers --public --template pierridotite/mobile-agent-testers --clone
cd my-testers && ./setup.sh        # Windows: .\setup.ps1
```

Du leser, skriver ut eller ber aldri om nøkler eller innlogging, og du åpner aldri filer under `~/.mobile-agent-testers/`. Limer brukeren inn en nøkkel i samtalen, be dem trekke den tilbake og skrive en ny rett i terminalen.

## Si dette til brukeren før første kjøring

- GitHub-maskinene er gratis bare for offentlige repoer. I et privat repo teller macOS-minutter ti ganger.
- Du betaler for modellen: omtrent 0,15–0,55 dollar per telefon i oppstrøms egne kjøringer. Tjue agenter samtidig kan bruke opp et Claude-abonnements femtimersvindu på et kvarter. Kjør 6–10 om gangen.
- Logger i et offentlig repo er offentlige. Malen krypterer bygg, skjermbilder og rapporter. Legg aldri til et steg som skriver dem ut.

## Kjør og hent resultater

```bash
gh workflow run agent-testers.yml                      # demo: 2 Android + 2 iOS, ca. 20 min
gh workflow run agent-testers.yml -f source_repo=eier/app -f app_id=com.eksempel.app \
  -f android_personas=anna,malik -f ios_personas=clara,jonas
bash scripts/collect.sh <run id>                       # brukeren kjører denne: dekrypterer til runs/<id>/
```

Tilpass `personas.json` og `AGENT_BRIEF.md` til appen (språk, mål, testkontoer), og legg appens analyse- og annonseverter i `block_hosts`.

## Etter kjøringen

Les `runs/<id>/SUMMARY.md`, og åpne skjermbildene for hvert viktig funn før du stoler på det. Agentene leser av og til en skjerm feil. Rapporter bekreftede funn, alvorligste først, med hvilke personas som traff dem. For nettsider: bruk `playwright` og `pre-launch-qa` i stedet.

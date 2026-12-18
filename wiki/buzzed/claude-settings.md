# Buzzed: Claude-tillatelser (2026-12-08)

Natt-research. Ingen settings, kode eller git er endret. Ingenting er kjørt.

## Konklusjon

- **Gåten om npm er løst.** Byggeren får `Bash(npm:*)` og `Bash(npx:*)` fra `AgentRunner/data/agents.json`. Prosjektets settings har ingen npm-regel. Testeren, Arkitekten og Sikkerhetsvakten har ikke npm i sin liste, og ble derfor avslått.
- **Byggeren trenger ingen ny regel** for å teste og oppdatere lockfilen.
- **Vokteren har en lagret tillatelse** (`basic`, 2026-12-06, i `data/state.json`). Den starter derfor Vokteren med `bypassPermissions` (`lib/runner.mjs`, linje 348), selv om instruksen sier at den bare skal lese. Den kjører daglig 08:00.
- **Prosjektets settings er videre enn de ser ut.** De tillater `Edit`, `Write`, `git commit`, `git reset` og `git restore`. Reglene gjelder alle som starter i prosjektmappa, også agentene som bare skal lese.

## Hvor tillatelsene kommer fra

| Kilde | Gjelder | Innhold |
|---|---|---|
| `data/agents.json` → `allowedTools` | den ene agenten | Byggeren: git, `npm:*`, `npx:*`, Edit, Write |
| `Party-Games-App/.claude/settings.local.json` | økter med prosjektet som arbeidsmappe | git (også commit, reset, restore, stash), `npx expo-doctor`, Edit, Write |
| Lagret tillatelse i `data/state.json` | bare Vokteren | `bypassPermissions`, allow-reglene har da ingen virkning |

Produktsjefen og Markedsføreren starter i wikien. Prosjektets regler gjelder etter alt å dømme ikke for dem.

**Ikke testet:** Claude Code kan hoppe over allow-regler fra et prosjekt som ikke er merket som klarert, også i `claude -p`. Dokumentasjonen jeg fikk lest sier det om `settings.json`. Om det gjelder `settings.local.json` og denne mappa, vet jeg ikke. Det andre punktet om for vide regler forutsetter at reglene faktisk tas i bruk.

## Forslag til ny `settings.local.json` (Trym limer inn)

Erstatter hele innholdet i `Party-Games-App\.claude\settings.local.json`:

```json
{
  "permissions": {
    "allow": [
      "Bash(npm test)",
      "Bash(npm audit)",
      "Bash(npm view:*)",
      "Bash(npm ls:*)",
      "Bash(git status:*)",
      "Bash(git diff:*)",
      "Bash(git log:*)",
      "Bash(git show:*)",
      "Bash(npx expo-doctor:*)"
    ],
    "deny": [
      "Bash(git push:*)",
      "Bash(npm publish:*)",
      "Bash(npm audit fix:*)"
    ]
  }
}
```

Valgene:

- `npm audit` og `npm test` står uten `:*`. Da treffer regelen bare akkurat den kommandoen.
- `npm update` og `npm ci` er **utelatt**, selv om de sto i spørsmålet du svarte ja til. Byggeren har dem allerede, og her ville de også gitt dem til agentene som skal lese.
- `Edit`, `Write` og skrivende git er fjernet. Byggeren har dem fra `agents.json`. Bruker du Claude Code selv i mappa, får du spørsmål om disse igjen.
- `deny` gjelder også i `bypassPermissions`. Den er nytt i forhold til det du har sagt ja til. Reglene treffer kommandoteksten og er ingen full sperre.
- `npm test` kjører det som står i `package.json`. Det er enda en grunn til å ikke gi leseagentene `Edit`.

Hvorfor du må lime inn selv: skriving til `.claude/` avslås i `dontAsk`, og en agent bør ikke utvide sine egne rettigheter.

**Sjekk etterpå:** kjør Testeren og be den kjøre `npm test`. Blir den avslått, er mappa trolig ikke klarert. Åpne `claude` i mappa én gang og godta tillitsspørsmålet.

## Vokteren (krever Tryms valg)

Anbefaling: trekk tillatelsen. Endepunktet er `POST /api/agents/vokter/ungrant` i Maideon. Vokteren har allerede lesende git i `agents.json`.

## Lockfilen (godkjent av Trym)

Byggeren kan gjøre det etter [planen for shell-quote og ws](npm-audit.md), steg 1–7. Ingen commit, ingen push. `.gitignore` (steg 9) og start av Expo (steg 8) er ikke med.

## Ny sjekk 2026-12-08 (natt-research på «claude/settings»)

Sjekket på disk, ingenting kjørt:

- `settings.local.json` er uendret. Forslaget over er ikke limt inn.
- Vokterens tillatelse (`basic`) står fortsatt i `data/state.json`.
- `package-lock.json` har fortsatt `shell-quote` 1.8.3 og `ws` 7.5.10 på toppnivå.

**Hvorfor oppgaven kom igjen:** `lib/runner.mjs`, linje 284, deler punktene på hvert punktum. `.claude/settings.local.json` blir til «claude/settings», «local» og «json», og hver bit kan bli en egen natt-kjøring.

Forslag (krever Tryms OK, ikke gjort og ikke testet): del bare på punktum som avslutter en setning, altså bytt `/[;.]|…/` med `/;|\.(?=\s|$)|…/` og behold resten av uttrykket.

Rettelsen stopper oppstykkingen, men punktet om settings står i Buzzed sin `missing`-liste til forslaget er limt inn og punktet fjernet. Det kan derfor fortsatt bli plukket opp om natten.

## Sjekk 2026-12-13 (Bibliotekaren, lest fra disk)

- `Party-Games-App/.claude/settings.local.json` er uendret. Den har git-regler, `npx expo-doctor`, `Edit` og `Write`, men ingen npm-regel. Forslaget over er fortsatt ikke limt inn.
- Testeren rapporterte `npm test` 107/107 12.12, uten at denne filen har npm-regel. Det er uavklart hvilken tillatelse som ga det.
- `.git/config` i mappa har `origin` = `OstmoMoney/Party-Games-App`, og Byggeren har to aktive branches i loggen (`apple-redesign`, `design/alternativ`).
- Vokterens `bypassPermissions` er ikke rørt. Det er fortsatt et Tryms valg (se over).

## Kilder

- [Claude Code: permissions](https://code.claude.com/docs/en/permissions)
- [Claude Code: permission modes](https://code.claude.com/docs/en/permission-modes)

Begge sidene ble avkortet ved lesing. Punktene om klarering og beskyttede mapper bygger delvis på et sammendrag.

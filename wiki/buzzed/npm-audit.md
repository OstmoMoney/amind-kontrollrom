# Buzzed: shell-quote og ws (2026-12-08, oppdatert 2026-12-13)

**Status 2026-12-13: utført.** Lockfilen er oppdatert og committet som `e3f1425` på `apple-redesign` (12.12). Git-loggen på disk bekrefter hashen. `design/alternativ` er fast-forwardet til samme commit. `npm test` 107/107 og `npm audit` (27 moderate, ingen høye eller kritiske) er rapportert av Byggeren, Testeren og Sikkerhetsvakten 12.12. Planen under er stående som dokumentasjon, og den er utført.

Under: det som var status 08.12. Det er ikke lenger gjeldende.

**Status 2026-12-08 (utdatert):** `npm audit` var ikke kjørt. `npm` ble avslått hos Arkitekten, Testeren og Sikkerhetsvakten. `Party-Games-App/.claude` har ingen npm- eller git-regel (sjekket 2026-12-08). Byggeren rapporterte `npm test` grønn samme dag, så det er uklart hvilken tillatelse som gjelder.

## Konklusjon

- Begge pakkene er sårbare i versjonene som er installert på `apple-redesign`.
- Begge kan rettes i `package-lock.json` alene. Ingen endring i `package.json`, ingen `overrides`, ingen major-hopp.
- Etter en statisk sjekk ser ingen av dem ut til å følge med i butikkbygget. Risikoen gjelder utviklingsmaskinen. Den bør rettes før lansering, men er ingen grunn til hastverk i natt.

## Hva som ligger i prosjektet

Lest fra `package-lock.json` og `node_modules`.

| Pakke | Installert | Hentet inn av | Tillatt område | Mål |
|---|---|---|---|---|
| `shell-quote` | 1.8.3 | `react-devtools-core` | `^1.6.1` | 1.11.0 eller nyere (siste er 1.12.0) |
| `ws` (rot) | 7.5.10 | `react-native`, `@react-native/dev-middleware`, `metro`, `react-devtools-core` | `^7` / `^7.5.10` | 7.5.14 |
| `ws` (under `expo`) | 8.23.1 | Expo CLI | `^8.12.1` | allerede rettet |
| `ws` (under `jsdom`, bare test) | 8.23.1 | `jsdom` | `^8.18.0` | allerede rettet |

## Varslene

| Varsel | Pakke | Alvor | Rammer | Rettet i | Krever |
|---|---|---|---|---|---|
| [GHSA-w7jw-789q-3m8p](https://github.com/advisories/GHSA-w7jw-789q-3m8p) | shell-quote | Kritisk 9.2 | 1.1.0–1.8.3 | 1.8.4 | angriperstyrt `.op` inn i `quote()`, og resultatet kjøres i et skall |
| [GHSA-pqg4-j6r4-53mv](https://github.com/advisories/GHSA-pqg4-j6r4-53mv) | shell-quote | Kritisk 9.2 | 1.8.4 til før 1.11.0 | 1.11.0 | linjeskift etter et `{ comment }`-token i `quote()` |
| [GHSA-395f-4hp3-45gv](https://github.com/advisories/GHSA-395f-4hp3-45gv) | shell-quote | Høy 8.7 | til og med 1.8.4 | 1.9.0 | stor, fremmed tekst inn i `parse()` |
| [GHSA-96hv-2xvq-fx4p](https://github.com/advisories/GHSA-96hv-2xvq-fx4p) | ws | Høy 7.5 | 7.0.0 til før 7.5.11 | 7.5.11 | en motpart som kan sende rammer (minnet fylles) |
| [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) | ws | Høy 7.5 | 7.0.0 til før 7.5.14 | 7.5.14 | ondsinnet motpart som oversvømmer med ping |

**Ikke stopp på 1.8.4 eller 7.5.11.** Begge har fortsatt kjente hull.

`ws` har også [GHSA-58qx-3vcg-4xpx](https://github.com/websockets/ws/security/advisories) (moderat, minnelekkasje). Versjonsområdet er ikke sjekket. `npm audit` etter oppdateringen avgjør det.

## Hvor utsatt er Buzzed?

Statisk vurdering, ikke testet mot et ferdig bygg:

- Appens egen kode importerer ingen av pakkene.
- `react-native` laster `react-devtools-core` bare bak `__DEV__`. Jeg fant ingen `require('ws')` eller `shell-quote` i `react-native/Libraries`.
- Den reelle flaten er `npx expo start`: Metro og dev-middleware bruker `ws` 7.5.10. Unngå tunnel og åpne nett til det er oppdatert.

## Plan for Byggeren (krever Tryms OK)

Kjøres i `C:\Users\trymr\Desktop\Prosjekter\Party-Games-App` på `apple-redesign`.

1. `git status`. Stopp hvis `package.json` eller `package-lock.json` har ucommitede endringer.
2. `npm test`. Noter utgangspunktet. Er testene røde før oppdateringen, meld det og skill det fra resten.
3. `npm audit`. Lagre resultatet. Det kan vise flere funn enn de to pakkene her.
4. `npm view shell-quote time` og `npm view ws time`. Se at målversjonene ikke er helt ferske.
5. `npm update shell-quote ws`
6. `git diff --stat`. Forventet: bare `package-lock.json`, med `shell-quote` 1.8.3 → 1.12.0 (eller nyeste 1.x) og `ws` 7.5.10 → 7.5.14 (eller nyeste 7.x). Se over andre linjer før du går videre.
7. `npm ls shell-quote ws`, `npm test`, `npm audit`.
8. Start `npx expo start` og se at appen laster og at hot reload virker (det går over `ws`). Sjekk at port 8081 er ledig.
9. Legg `.env` og `.env.*` i `.gitignore`. I dag står bare `.env*.local` der.

**Ikke bruk `npm audit fix --force`.** Den kan bytte major-versjon på Expo eller React Native.

**Angre:** `git restore package-lock.json`, deretter `npm ci`.

Andre funn fra steg 3 rapporteres, men rettes ikke i samme omgang.

## Dette trenger Tryms OK

1. **Tillatelse til npm** i prosjektets settings (`npm test`, `npm audit`, `npm view`, `npm update`, `npm ls`, `npm ci`) og lesende git. Et ja i chat holder ikke, jf. lærdommen i [wiki/index.md](../index.md#lærdom). Jeg fant ingen npm- eller git-regel i prosjektets `.claude`-mappe.
2. **Oppdatering av lockfilen.** `npm update` laster ned pakker og endrer `node_modules`.
3. **Commit** etterpå. Egen commit, ingen push.

`npm audit` sender listen over avhengigheter til npm-registeret. Det er vanlig, men det går ut av maskinen.

## Kilder

- [shell-quote, sikkerhetsvarsler](https://github.com/ljharb/shell-quote/security/advisories)
- [ws, sikkerhetsvarsler](https://github.com/websockets/ws/security/advisories)
- [shell-quote siste versjon](https://registry.npmjs.org/shell-quote/latest)
- [ws 7.5.14](https://registry.npmjs.org/ws/7.5.14)

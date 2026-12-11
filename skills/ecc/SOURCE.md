# Kilde: ecc (Everything Claude Code)

- **Kilde:** https://github.com/affaan-m/ECC
- **Commit:** 4adeee6732a12d1540f49a4d50a38ce8c97f9a53 (2026-11-19)
- **Hentet:** 2026-12-11
- **Lisens:** MIT, Copyright (c) 2026 Affaan Mustafa. `LICENSE` ligger uendret i mappa.
- **Type:** skill-samling (328 skills, i tillegg agenter, kommandoer, hooks, regler og installasjonsskript).
- **Kopiert:** 12 av 328 skills, uendret: 12 `SKILL.md` og to SQL-eksempler under `database-migrations/examples/`. Oppstrøms `skills/<navn>/` ligger her som `<navn>/`.

## Hvorfor disse tolv

Maideon har arbeidsmetodikk (`superpowers`), minst mulig kode (`ponytail`), sikkerhet (`security-audit`), lanseringssjekk (`pre-launch-qa`), markedsføring og design. Det som manglet, var fagregler for selve byggingen. Utvalget fyller de hullene og ingenting annet:

- Bakside og data: `api-design`, `database-migrations`, `postgres-patterns`, `error-handling`.
- Drift: `deployment-patterns`.
- Nettside og app: `react-performance`, `accessibility`, `i18n-sync`.
- Mobil: `react-native-patterns`, `swiftui-patterns`.
- Test: `e2e-testing` (mønstre for Playwright-tester; `playwright`-skillet i Maideon dekker bare kjøringen), `click-path-audit` (finner knapper som «ikke gjør noe» fordi to tilstandsendringer opphever hverandre).

Ikke tatt inn: alt som overlapper med det Maideon har (`tdd-workflow`, `verification-loop`, `security-review`, `seo`, `brand-voice`, `frontend-design-direction`, `deep-research`, `codebase-onboarding` og lignende), alt som styrer ECC selv eller agentoppsettet (`configure-ecc`, `hookify-rules`, `continuous-learning`, `autonomous-loops`), og smale fagområder (helse, logistikk, nettverk, krypto, Java, Kotlin, Rust, Perl, Laravel, Django og flere).

## Sikkerhetskonklusjon: TRYGG

- Lest i sin helhet: `i18n-sync`. For de elleve andre er frontmatter, overskrifter og teksten utenfor kodeblokkene lest (lange linjer avkortet ved rundt 200 tegn). Kodeeksemplene er mønstersøkt etter nettverkskall, installasjonslinjer, nøkler, hooks, `eval` og base64, og sjekket for skjulte unicode-tegn. Ingen funn. Resten av repoet er ikke gjennomgått.
- Bare markdown og to SQL-filer. SQL-eksemplene bruker en midlertidig tabell og ruller tilbake. Ingen skript, ingen telemetri.
- Lenkene går til W3C, Apple, Android, PostgreSQL, Next.js, Vercel Labs og et commit-festet npm-prosjekt (`locakit`) som `i18n-sync` omtaler som valgfritt og ber agenten ikke installere.
- Flere skills viser til andre ECC-skills og agenter som ikke er med (`frontend-patterns`, `backend-patterns`, `database-reviewer`, `/react-review`). De henvisningene fører ingen steder i Maideon og kan overses.
- `postgres-patterns` og `react-performance` er oppstrøms tilpasset fra Supabase og Vercel Labs (begge MIT), og sier det selv.

## Utelatt

- 316 skills, `agents/`, `commands/`, `hooks/`, `rules/`, `scripts/`, `install.sh`, `install.ps1`, `mcp-configs/`, `plugins/`, `ecc2/`, `src/`, `tests/`, dokumentasjon og bilder.

## Under-skills

- `api-design`: REST-API-er med navngiving, statuskoder, paginering, feilformat, versjonering og rate limiting.
- `database-migrations`: trygge skjemaendringer uten nedetid, for PostgreSQL, Prisma, Drizzle, Kysely, Django og golang-migrate.
- `postgres-patterns`: indekser, datatyper, RLS og vanlige spørringsmønstre.
- `error-handling`: typede feil, retry, brytere og feilmeldinger til brukeren i TypeScript, Python og Go.
- `deployment-patterns`: utrullingsstrategier, Docker, CI/CD, helsesjekker og tilbakerulling.
- `react-performance`: over 70 ytelsesregler for React og Next.js, sortert etter effekt.
- `accessibility`: WCAG 2.2 AA på nett, iOS og Android.
- `i18n-sync`: oversett og hold JSON-språkfiler i takt med kildeteksten.
- `react-native-patterns`: React Native og Expo med navigasjon, tilstand, datahenting, lister og sikker lagring.
- `swiftui-patterns`: SwiftUI med `@Observable`, navigasjon og ytelse.
- `e2e-testing`: Playwright-tester med Page Object Model, oppsett, CI og ustabile tester.
- `click-path-audit`: følg hver knapp gjennom alle tilstandsendringer og finn feil som bare vises i sammenhengen.

# Kilde: marketingskills

- Kilde: https://github.com/coreyhaines31/marketingskills
- Commit: 0e8a5183e8c9837db26a5645cdb536912c548ceb
- Hentet: 2026-12-11
- Lisens: MIT (Copyright (c) 2025 Corey Haines), se `LICENSE`

Mappestruktur: oppstrøms `skills/<navn>/` ligger her som `skills/marketingskills/<navn>/`, uendret bortsett fra at `evals/` er fjernet.

## Sikkerhet: TRYGG MED FORBEHOLD

- Ingen prompt injection, telemetri, nøkkelinnsamling, obfuskert kode, skjulte unicode-tegn eller selvoppdatering funnet. Alle 53 SKILL.md og de fem skriptene er lest i sin helhet; `references/` og `assets/` er mønstersøkt. Flere skills har egne regler om at hentet innhold er data, ikke instruks.
- Sponsede verktøy: «◆» markerer betalende partnere (blant annet AXL, Ploy, Converly, Omnia), og vedlikeholderens egne produkter (Magister, Truelist) anbefales med opplysning om eierskapet. Agenten kan altså foreslå disse for Maideon-brukere.
- Nesten alle skills leser `.agents/product-marketing.md` (eller `.claude/product-marketing.md`) i brukerens prosjekt, og noen skriver dit (`product-marketing`, `marketing-council`, `marketing-loops`). `marketing-plan` leser og skriver `~/marketing-plans/`. `marketing-loops` setter opp gjentakende jobber (`/loop`, `CronCreate`).
- Noen skills ber agenten handle utad, alltid bak godkjenning fra brukeren: fylle ut skjemaer i nettleser (`directory-submissions`), planlegge innlegg (`social`), kjøpe eller prøve konkurrentens produkt (`reverse-engineer-marketing`), og kalle tredjeparts-API-er som trenger nøkler (Apollo, Clay, Firecrawl, DataForSEO, Ahrefs med flere).

## Linjer som ber agenten installere eller hente og kjøre noe (står urørt)

Ingen `npx skills add` som instruks til agenten. Disse kommandoene laster ned og kjører pakker:

- `video/SKILL.md:62-64` `npx hyperframes init|preview|render`, `:76` `npx create-video@latest`
- `video/references/product-demo-recording.md:51-52` `npx playwright install chromium --with-deps`, `brew install ffmpeg`
- `ad-creative/references/generative-tools.md:381` `git clone https://github.com/jamiepine/voicebox.git`, `:522-528` `npx create-video@latest`, `npx remotion render`
- `ai-seo/references/agent-readiness.md:9,12` `npx is-agentic`, `npx afdocs check`
- `seo-audit/references/technical-seo.md:79` `npx -y lighthouse`
- `marketing-plan/references/ops-stack-mapping.md:114` `npm install -g agent-browser`
- `social/references/listening.md:115` og `public-relations/references/newsjacking.md:147` `brew install jq`
- `directory-submissions/references/directory-list.md:189` `brew install mcp-publisher`; `references/agent-registry-files.md:14` nevner `npx skills add owner/repo` som forklaring, ikke som instruks

## Skript som er med

- `ai-seo/scripts/check-ai-crawlers.mjs` (20 KB): henter `robots.txt` og eventuelt én side fra domenet brukeren oppgir, med crawler-user-agenter. Ingen tredjepartsverter, ingen miljøvariabler, skriver ingenting.
- `conversion-tracking/scripts/build_recipe.py` (11 KB) og `check_recipes.py` (3 KB): ingen nettverk. Bygger en GTM-importfil fra `assets/gtm-recipes/`.
- `cro/scripts/screen-counts.mjs` (6 KB): leser tekstfilene den får som argument, skriver bare til stdout.
- `reverse-engineer-marketing/scripts/teardown.mjs` (109 KB): bare innebygde Node-moduler, ingen underprosesser. Kaller måldomenet, web.archive.org, crt.sh, api.scrapecreators.com, cdn.optimizely.com, cdn.growthbook.io, sec.gov, consumerfinance.gov, api.fdic.gov, Greenhouse/Lever/Ashby, itunes.apple.com, api.github.com, api.npmjs.org, pypistats.org. Leser `SCRAPECREATORS_API_KEY`, `GITHUB_TOKEN`/`GH_TOKEN` og `SEC_USER_AGENT` hvis de er satt, og sender dem bare til respektive tjeneste. Har SSRF-vern. Skriver til stien i `--out`.
- `conversion-tracking/assets/snippets/*.js` (26 filer) og `assets/gtm-recipes/*.json`: sporingskode som brukeren limer inn på egen nettside. Dytter hendelser til `window.dataLayer`; send-oppskriftene laster standardpikslene til Google, Meta, TikTok, LinkedIn og Microsoft.

## Utelatt

- `tools/` (2,2 MB): `tools/clis/` (72 JS-CLI-er som trenger API-nøkler), `tools/integrations/` (152 guider), `REGISTRY.md`, `PARTNERS.md`, `SETUP.md`. SKILL.md-filene lenker til disse på GitHub, så lenkene virker fortsatt. Noen få referansefiler bruker relative lenker (`../../../tools/integrations/...`) som nå er døde, og `ad-creative/SKILL.md:453` nevner `node tools/clis/google-ads.js`, som ikke finnes her.
- `skills/*/evals/` (testtilfeller), rot-`evals/`, `tests/`, `scripts/` i rota (pakke- og valideringsskript), `.github/`, `.claude-plugin/`, `.codex-plugin/`, `.agents/`, `docs/`, README.md, AGENTS.md, CLAUDE.md, CONTRIBUTING.md, VERSIONS.md (219 KB), `partners.json`, `validate-skills*.sh`.

## Skills (53)

- `ab-testing` – planlegger og tolker A/B-tester med statistisk disiplin.
- `ad-creative` – lager og vurderer annonsetekster og kreativer.
- `ads` – planlegger og feilsøker betalte annonser på Google, Meta og LinkedIn.
- `ai-seo` – gjør innhold synlig og sitert i AI-søk.
- `analytics` – setter opp og reviderer sporing, GA4, GTM og UTM.
- `aso` – reviderer oppføringer i App Store og Google Play.
- `attribution` – finner hvilke kanaler som faktisk driver inntekter.
- `churn-prevention` – reduserer frafall med oppsigelsesflyt og betalingsgjenoppretting.
- `co-marketing` – finner partnere og planlegger felles kampanjer.
- `cold-email` – skriver og drifter kald B2B-e-post og oppfølging.
- `community-marketing` – bygger og vokser nettsamfunn rundt et produkt.
- `competitor-profiling` – lager daterte konkurrentprofiler fra nettsider og SEO-data.
- `competitors` – lager sammenlignings- og alternativsider mot konkurrenter.
- `content-strategy` – planlegger innhold, temaklynger og redaksjonell kalender.
- `conversion-tracking` – setter opp og feilsøker konverteringssporing mot annonseplattformer.
- `copy-editing` – redigerer og strammer eksisterende tekst i sju gjennomganger.
- `copywriting` – skriver tekst til nettsider og landingssider.
- `cro` – analyserer sider og skjemaer for bedre konvertering.
- `customer-research` – syntetiserer kundeintervjuer, anmeldelser og personas.
- `directory-submissions` – planlegger og sender inn produktet til kataloger.
- `emails` – designer automatiske e-postsekvenser.
- `events` – planlegger webinarer, konferanser og oppfølging.
- `free-tools` – planlegger gratisverktøy som markedsføring.
- `image` – lager og optimaliserer markedsføringsbilder.
- `influencer-marketing` – velger, avtaler og måler influencer-samarbeid.
- `launch` – planlegger lanseringer og Product Hunt.
- `lead-magnets` – planlegger lead-magneter, gating og distribusjon.
- `link-building` – skaffer lenker og omtaler, og vurderer risiko.
- `marketing-council` – simulerer et panel av kjente markedsførere.
- `marketing-ideas` – foreslår taktikker fra et bibliotek med 139 ideer.
- `marketing-loops` – setter opp gjentakende, planlagte markedsføringsjobber.
- `marketing-plan` – lager tolvmåneders markedsplan etter AARRR.
- `marketing-psychology` – forklarer psykologiske modeller for markedsføring.
- `offers` – bygger tilbud med bonus, garanti og knapphet.
- `onboarding` – forbedrer onboarding og aktivering av nye brukere.
- `paywalls` – oppgraderingsskjermer og betalingsmurer i appen.
- `popups` – popups, bannere og exit-intent som konverterer.
- `pricing` – prissetting, pakker, prisøkning og gjennomgang av prisside.
- `product-marketing` – lager felles kontekstdokument for posisjonering og målgruppe.
- `programmatic-seo` – SEO-sider i stor skala fra maler og data.
- `prospecting` – finner, kvalifiserer og verifiserer leads for outbound.
- `public-relations` – pressepitcher, pressemeldinger, medielister og krisekommunikasjon.
- `referrals` – vervekampanjer, affiliate-programmer og anmeldelsesprogrammer.
- `reverse-engineer-marketing` – kartlegger hvordan en konkurrent vokste, og gir tiltak.
- `revops` – leadlivssyklus, scoring, ruting og pipeline i CRM.
- `sales-enablement` – salgsmateriell: decks, battle cards, innvendinger og tilbud.
- `schema` – strukturerte data (JSON-LD) og validering.
- `seo-audit` – teknisk og innholdsmessig SEO-revisjon.
- `signup` – optimaliserer registrerings- og prøveperiodeflyt.
- `site-architecture` – sidehierarki, navigasjon, URL-struktur og internlenking.
- `sms` – SMS- og WhatsApp-markedsføring med regelverk.
- `social` – organiske innlegg, kalender og kortvideo for sosiale medier.
- `video` – markedsføringsvideo med AI-verktøy eller kode.

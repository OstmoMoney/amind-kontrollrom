# Maideon — full oversikt (agenter, standarder, verktøy, skills, referanser)

_Snapshot 2026-12-12, hentet fra live data (data/agents.json, data/standards.json, data/tools.json, skills/, wiki/_design)._

## Statusord — hva betyr de

**Verdict i verktøykatalogen (data/tools.json):**
- **har** = bygget inn / aktiv del av Maideon nå
- **bruk** = tjeneste/konto vi bruker i stacken (ekstern)
- **prøv** = undersøkt, verdt å prøve
- **kanskje** = undersøkt, usikker — ikke bestemt
- **dropp** = undersøkt og forkastet

**Viktig nyanse:** en skill kan ligge som mappe på disk (`skills/…`) = «del av kode», men likevel ha verdict `prøv/kanskje/dropp` = ikke tatt i bruk. Mappe på disk ≠ i bruk.

---

## 1. Agenter (15) — byens roller

| # | Agent | Rolle (kort) | Modell | Tidsplan | På |
|---|---|---|---|---|---|
| 1 | Resepsjonisten | Ruter det du skriver til riktig rolle | Haiku | manuell | ✅ |
| 2 | Prosjektstarteren | Reiser nytt prosjekt fra bunn (stack, GitHub) | Sonnet | manuell | ✅ |
| 3 | Standardvakten | Sjekker at prosjekt følger standardene | Sonnet | ukentlig ons 09 | ✅ |
| 4 | Produktsjefen | Validerer idé + skriver PRD | Sonnet | manuell | ✅ |
| 5 | Vokteren | Morgensjekk: hvor står prosjektet, hvor slapp du | Sonnet | daglig 08 | ✅ |
| 6 | Byggeren | Gjør kodeendringene (commits, branches). Pusher aldri | Sonnet | manuell | ✅ |
| 7 | Testeren | expo-doctor + leter feil før publisering | Sonnet | manuell | ✅ |
| 8 | Markedsføreren | Utkast til butikktekster | Sonnet | manuell | ✅ |
| 9 | Arkitekten | Vanskelige valg, arkitektur, fastkjørt | Sonnet | manuell | ✅ |
| 10 | Postmannen | Ukesrapport på e-post (Outlook) | Haiku | ukentlig man 08 | ✅ |
| 11 | Bibliotekaren | Holder wikien oppdatert (llm-wiki) | Haiku | ukentlig søn 20 | ✅ |
| 12 | Blender-smeden | 3D i Blender via CLI-Anything | Fable | manuell | ⛔ av |
| 13 | Vaktmesteren | Overvåker Maideon selv + token-vakt | Sonnet | manuell | ✅ |
| 14 | Sikkerhetsvakten | Gransker mot fast sårbarhetsliste | Sonnet | manuell | ✅ |
| 15 | Reklamemakeren | 4 reklamevideoer i motion-motoren | Sonnet | manuell | ✅ |

Alle nye agenter står på `schedule: manual` → kan ikke kjøre av seg selv (trygt).

---

## 2. Standarder (14) — det agentene alltid passer på

**Byggefaser (rekkefølge):**
1. **validate** — finn ut om vi løser et ekte problem (marked/konkurrenter)
2. **prd** — skriv strukturert produktkravdokument før koding
3. **ui-ref** — hent ekte UI-referanser FØR design av skjermer
4. **mvp** — bygg minste versjon som løser kjerneproblemet
5. **launch** — innlogging, betaling, analyse på plass før lansering

**Alltid – sikkerhet & kvalitet:**
6. **testing** — ingenting publiseres utestet
7. **cloudflare** — sikkerhet gjøres av Cloudflare (WAF, rate-limit, bot) — _[[cloudflare-vars-rebuild]]_
8. **bla** — «Blind LLM Agents»: herder utsendt kode mot AI-reversering (`npx bla-agents harden`). Merket _usikker_ i katalogen — ekstra lag, ikke garanti
9. **iso** — ISO-rammeverk for prosjekter som håndterer brukerdata
10. **mirofish** — simulert brukeradopsjon før bygging _(satt opp lokalt)_

**Alltid:**
11. **launch-prep** — lanseringsstack fra dag én (skill)
12. **pre-launch-qa** — robusthetstester før launch (skill)
13. **security** — gransk mot fast sårbarhetsliste (Rapid Reset, JWT-confusion, ReDoS, SSTI, XXE …)
14. **honeypot** 🍯 — fake nøkler/passord som varsler ved misbruk _(bygget inn + testet live i dag)_

---

## 3. Verktøy & skills-katalog (76) — gruppert, med status

### Agenter & løkker (11)
| Status | Navn | Kort |
|---|---|---|
| bruk | cli-anything | CLI-grensesnitt av vanlige programmer (Blender, GIMP) |
| prøv | ralph | Agent jobber i runder til målbart ferdig-kriterium |
| kanskje | ecc | 12 fagskills for bygging: API, DB-migrering osv |
| prøv | herdr | Terminal-multiplekser: ser om hver agent jobber/står fast |
| dropp | mcpfs | MCP-servere som skrivebeskyttet mappe |
| dropp | blender-agents | Forskning/verktøy for KI-bygd 3D |
| har | superpowers | Arbeidsmetodikk i 15 skills (idé→plan→TDD) |
| har | claude-mem | Husker hva agenten gjorde i tidligere økter |
| har | ponytail | Løser oppgaven med minst mulig ny kode |
| har | driver | Går playbook-steg ett for ett, stopper ved sperrer |
| har | pathfinder | Kartlegger arkitektur + finner duplikater før refaktor |

### Modeller & ruting (3)
| kanskje | nemotron | Åpen modell 550B/55B aktive, ~70 % SWE-bench |
| kanskje | opencode | Åpen kodeagent, mange modeller |
| dropp | omniroute | Selvhostet gateway til 350+ leverandører |

### Design (13)
| bruk | emil-skills | Animasjon + Apple-prinsipper (fjærer, avbrytbare overganger) |
| prøv | hallmark | Unngår generisk KI-design, 57-punkts slop-test |
| kanskje | 21st | Genererer UI-komponenter via MCP |
| har | design-inspirasjon | Peker til designbiblioteket (regler + eksempler) |
| prøv | astryx | Åpent designsystem React 19, 150+ komponenter |
| kanskje | mobbin | Ekte app-skjermer/flyter (krever innlogging, utilgjengelig) |
| har | designbibliotek | Regler + eksempler fra designkildene (for agenter) |
| har | ui-ux-pro-max | Søkbar designkunnskap: stiler, paletter, skriftpar |
| har | impeccable | Designregler for å kritisere/stramme opp |
| har | understand-everything | Maideons metode for å sette seg inn i kodebase |
| har | taste-skill | Byggesett for sider som ikke ser KI-lagde ut |
| har | archify | Eget Node-program som tegner/kontrollerer arkitektur |
| har | diagram-design | 54 diagramtyper som HTML-filer med SVG |

### Testing (5)
| bruk | playwright | Nettlesertesting + klikk-gjennom |
| prøv | mobile-agent-testers | KI-testere på telefon-emulatorer i GitHub Actions |
| dropp | junie | Kodeagent i JetBrains |
| har | pre-launch-qa | Offline, state, debounce, dark mode før launch |
| har | security-audit | Hemmeligheter, innlogging, inndata, avhengigheter |

### Kontekst & minne (4)
| prøv | headroom | Komprimerer verktøysvar/logger før de fyller kontekst |
| har | llm-wiki | KI vedlikeholder markdown-wiki (index, logg, lint) |
| kanskje | cognee | Gjør dokumenter/samtaler til kunnskapsgraf |
| kanskje | lifeos | Rotårsaksanalyse + førsteprinsipp-metodeskills |

### Skrive & markedsføring (7)
| har | humanizer | Fjerner typisk KI-språk fra tekst |
| prøv | unslop | Finner/fjerner «slop» i tekst og kode |
| har | marketingskills | CRO, copywriting, SEO, analyse, vekst |
| prøv | sellbird | Åpen salgsagent (finner beslutningstakere) |
| har | claude-ads | Reviderer/planlegger betalt annonsering (12 plattformer) |
| har | meta-ads | Styrer Facebook/Instagram-annonser |
| har | google-analytics | Rapporter/sanntid fra GA4 |

### Media (11)
| prøv | chatterbox | Åpen TTS, multilingual støtter norsk |
| bruk | handy | Lokal tale-til-tekst (trykk, snakk, tekst ved markør) |
| dropp | open-higgsfield | Fellesskapsklone av Higgsfield |
| har | higgsfield | Bilde/video/lyd/3D, koblet til Claude |
| kanskje | ltx2 | Lightricks lyd/video-modell |
| har | motion-graphics | Maideons egen videomotor: 4 stiler, eksport MP4 |
| har | social-media-skill | 17 skills: stemmeprofil, LinkedIn, innhold |
| har | remotion | Video programmatisk med React (betalt lisens komm.) |
| har | content-skills | 7 skills: åpninger, manus, bildetekster (TikTok/Reel) |
| har | hyperframes | HTML/CSS/GSAP → MP4 (HeyGens åpne renderer) |
| har | postiz | Planlegger/publiserer til sosiale medier |

### Infrastruktur (7)
| kanskje | n8n | Visuelle automatiseringsflyter |
| prøv | vps | Alltid-på server så agentene slipper PC-en |
| bruk | backups | Git + auto-commit av data + VPS-snapshots |
| prøv | composio | Kobler 1700+ apper til AI via MCP |
| har | n8n-mcp | MCP-server for n8n-noder |
| har | n8n-skills | 15 fagregler-skills for n8n |
| har | browser-use | Python: AI-agent styrer nettleser selv |

### Validering & marked (9)
| prøv | peekly | App-markedsanalyse (nedlastinger, inntekter, paywalls) |
| prøv | appmagic | App-intelligens (topplister, inntekter) |
| kanskje | sensortower | Bransjestandard app-markedsdata |
| prøv | apify | 57 000+ ferdige web-scrapere |
| har | seed | 11 skills idé→finansiert (seed-market, seed-scout …) |
| har | agent-research | Les/søk på X, Reddit, YouTube fra CLI |
| har | last30days | Maideons trendsøk-metode (siste 30 dager) |
| har | firecrawl | Henter/crawler nettsider → ren markdown |
| har | context7 | Oppdatert dokumentasjon for biblioteker/rammeverk |

### Lansering (5)
| bruk | revenuecat | Abonnement/kjøp i app (App Store + Google Play) |
| bruk | posthog | Produktanalyse (funnels, retention, flags) |
| bruk | vercel | Hosting + preview-deploy per PR |
| bruk | stripe | Betaling/abonnement web (paywall) |
| har | launch-prep | Alltid ved nytt prosjekt: landingsside, CI/CD, paywall |

### Egne sideprosjekter (1)
| dropp | nomad | Offline kunnskapsserver (Wikipedia, Khan …) |

---

## 4. Skill-mapper på disk (46)

Alle 46 ligger fysisk i `skills/` = «del av kode». Status (brukes/undersøkt/droppet) styres av verdict over.

Katalogisert i tools.json (44): agent-research, archify, astryx, browser-use, claude-ads, claude-mem, cli-anything, cognee, composio, content-skills, context7, design-inspirasjon, diagram-design, ecc, emil-skills, firecrawl, google-analytics, hallmark, headroom, humanizer, hyperframes, impeccable, last30days, lifeos, llm-wiki, marketingskills, meta-ads, mobile-agent-testers, motion-graphics, n8n-mcp, n8n-skills, pathfinder, playwright, ponytail, postiz, ralph, security-audit, seed, social-media-skill, superpowers, taste-skill, ui-ux-pro-max, understand-everything, unslop

Ikke i tools.json, men brukt som standard (2): **launch-prep**, **pre-launch-qa** (ligger som egne standarder #11/#12).

---

## 5. Design-referanser (wiki/_design) — 10

index + animejs, bklit-ui, casberry-particles, coss-ui, daisyui, kokonutui, manus, mobbin-monstre, motion, retro-3d.

Dette er kildene `design-inspirasjon`-skillet peker til: stil, bevegelse, komponenter, partikler, diagrammer — referanse ved all UI.

---

## Oppsummert i tall
- **15 agenter** (14 på, 1 av: Blender-smeden)
- **14 standarder** (5 byggefaser + 9 alltid)
- **76 verktøy/skills i katalog**: ~41 `har` (bygget inn), 9 `bruk`, ~14 `prøv`, ~9 `kanskje`, 6 `dropp`
- **46 skill-mapper på disk**
- **10 design-referanser**

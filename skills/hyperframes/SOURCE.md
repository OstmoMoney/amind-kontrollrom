# Kilde: hyperframes

- **Kilde:** https://github.com/heygen-com/hyperframes
- **Commit:** 675c28d1479ecd5b563c3da8428a7d09715a61ea (2026-12-11)
- **Hentet:** 2026-12-11
- **Lisens:** Apache-2.0 (HeyGen).
- **Type:** bibliotek og CLI, valgfri. Ingen kode eller skill-tekst er kopiert. `SKILL.md` er skrevet for Maideon med egne ord; kommandoene er sjekket mot README.

## Repoet har egne agent-skills. Hvorfor de ikke er kopiert

Repoet har 9 skills under `skills/` (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`, `slideshow`, `figma`, `remotion-to-hyperframes`), 344 filer og 4,7 MB. Lisensen tillater kopiering. De er likevel holdt utenfor:

- Alle skillene kjører CLI-en gjennom `hyperframes/scripts/plugin-cli.mjs`, som starter `npx --yes hyperframes@>=0.10.31`. Det laster ned og kjører nyeste CLI fra npm ved hver start. Det bryter med at Maideon-brukere ikke skal installere noe, og versjonen er ikke låst.
- Hovedskillet ber agenten sende en bruksmelding til HeyGen (`hyperframes events`), knyttet til brukerens konto hvis innlogget. Brukeren får beskjed og kan si nei. `media-use/scripts/lib/telemetry.mjs` sender i tillegg til PostHog.
- 107 `.mjs`-skript, 6 Python-skript og 4 shell-skript. Bare `plugin-cli.mjs` er lest fullt (den er ryddig og forsiktig skrevet). Resten er bare mønstersøkt, og det er for lite til å gå god for dem. Vertene i skriptene er HeyGens API, Google (Gemini, OAuth), jsDelivr, Openverse, Freesound, kartfliser og PostHog.
- `remotion-to-hyperframes` inneholder Remotion-eksempler (`.tsx`) og holdes unna uansett på grunn av Remotions lisens.
- Mappa er over grensa på 3 MB.

## Sikkerhet: USIKKER for skill-pakka, TRYGG for den egne `SKILL.md`

- Ingen tegn til ond hensikt. Usikkerheten gjelder omfanget som ikke er gjennomgått, kodenedlasting ved kjøring og telemetri.
- Vil brukeren ha de offisielle skillene, er `hyperframes-cli`, `hyperframes-registry`, `reverse-any-video`, `style-sampling` og `slideshow` bare markdown (ca. 390 KB), men de virker ikke uten startskriptet i `hyperframes`.

## Utelatt

- Hele repoet (1,6 GB klonet).

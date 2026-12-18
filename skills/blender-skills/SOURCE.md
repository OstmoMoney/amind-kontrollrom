# Kilde: blender-skills

- **Kilde:** https://github.com/EL4CTEO/blender-skills
- **Commit:** 164b01d081a3a45920402b527c0dddb4b02a3b14 (2026-12-16)
- **Hentet:** 2026-12-18
- **Lisens:** MIT, Copyright (c) 2026 EL4CTEO. `LICENSE` ligger uendret i mappa.
- **Type:** skill-samling. 28 `SKILL.md`, 19 referansefiler og 78 Python-skript som kjøres i Blender uten vindu. Innholdet er ikke endret. Oppstrøms `skills/<navn>/` ligger her som `<navn>/`.
- **Krever:** Blender 5.2 LTS eller 5.3 og Python 3.9+ på maskinen. Blender er et eget program (GPL) som brukeren installerer selv. Ingen MCP-server og ingen konto.

## Sti-merknad

Eksemplene i skillene skriver `python skills/blender-core/scripts/run_in_blender.py`. I Maideon er stien `skills/blender-skills/blender-core/scripts/run_in_blender.py`. `BLENDER_EXE` velger hvilken Blender som brukes, og `--which` viser hvilken den fant.

## Sikkerhetskonklusjon: TRYGG MED FORBEHOLD

- Lest i sin helhet: `blender-core/SKILL.md` og `blender-core/scripts/run_in_blender.py`. Lest delvis: `check_addon.py` og `batch_process.py`. Resten (27 `SKILL.md`, ca. 75 skript) er mønstersøkt for nettverkskall, `subprocess`, `eval`/`exec`, base64, sletting av filer, miljøvariabler, installasjonskommandoer, skjulte unicode-tegn og instruksjoner utenfor formålet.
- Ingen nettverkskall, telemetri, nøkkelinnsamling, installasjon eller obfuskert kode funnet. Lenkene går til Blender-, Epic- og Roblox-dokumentasjon. Ingen skjulte tegn i de 155 filene oppstrøms (129 av dem ligger her).
- Skriptene starter Blender som egen prosess og kjører Python i den. `run_in_blender.py --expr` kjører vilkårlig Python, `batch_process --op script` kjører et skript per fil, og `check_addon` bygger og laster et tillegg. Det er formålet, men betyr at agenten kan lese og skrive filer med brukerens rettigheter gjennom Blender.
- Skriptene skriver bare der de får beskjed (`--save`, `--out`). Verktøyene jobber på en kopi når `--save` brukes. Uten det endres ingenting på disk.

## Utelatt

- `agents/openai.yaml` i hver skill (metadata for Codex), `cli/` (npm-installer), `install/` (installasjonsskript), `tools/` og `tests/` (vedlikehold), `docs/` (24 MB sammenligningsbilder og nettsted), `examples/`, `assets/`, `shared/_bpyx.py` (identisk kopi ligger allerede i hver skills `scripts/`), `README.md`, `AGENTS.md`, `CLAUDE.md`, `CHANGELOG.md`, `.git`.

## Under-skills

- `blender-core`: startpunktet. Finner Blender, kjører verktøy, ruter til riktig spesialist.
- `blender-scene-setup`: enheter, transformasjoner, samlinger og lenkede biblioteker.
- `blender-hardsurface-modeling`: bevel, boolske operasjoner og normaler for mekaniske former.
- `blender-sculpting`: organiske former og multiresolution.
- `blender-retopology-uv`: retopologi, UV-utbretting, pakking og tekseltetthet.
- `blender-pbr-materials`: Principled-materialer, slitasje og dekaler.
- `blender-texture-baking`: baking av normaler, AO, kurvatur og ID-kart.
- `blender-geometry-nodes`: prosedyrale nodetrær bygd fra JSON.
- `blender-gaussian-splats`: PLY- og SPZ-skann (krever 5.3).
- `blender-character-rigging`: Rigify-rigger, binding og test av ledd.
- `blender-facial-shapekeys`: ansiktsuttrykk og visemer.
- `blender-animation`: retargeting, baking av actions og looptest.
- `blender-clothing`: klær, vektoverføring og gjennomtrengning.
- `blender-hair-grooming`: hår, pels og hårkort.
- `blender-game-optimization`: polygonbudsjett og LOD-er.
- `blender-export-pipelines`: eksport til FBX, GLB og USD med kontroll av det importerte resultatet.
- `blender-camera-framing`: kamerautsnitt over flere bilder med trygge soner.
- `blender-lighting-lookdev`: produktlys, HDRI og turntable.
- `blender-rendering`: stillbilder og sekvenser med EEVEE, Cycles eller Workbench.
- `blender-compositing`: sammensetting, gradering og effekter.
- `blender-stylized-npr`: cel-skygge, konturer og Grease Pencil.
- `blender-environment-kits`: terreng, spredning og modulære sett.
- `blender-weather-fx`: himmel, tåke, nedbør og lyn.
- `blender-simulation`: stive legemer, tøy, væske og cache.
- `blender-video-editing`: klipping i sekvenseren og kamerasporing.
- `blender-addon-development`: bygg og test et Blender-tillegg.
- `blender-pipeline-automation`: konverter eller kontroller en hel mappe.
- `blender-asset-qa`: topologi, UV, vekter, manglende teksturer og forhåndsvisninger.

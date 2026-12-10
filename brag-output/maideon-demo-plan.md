# Maideon demo – brag-slim plan (v4: renamed Amind → Maideon, NO + EN, with sound)

Supersedes the old 15-agent story in brag-plan.md for this video.

- **What:** a local control room (Node on 127.0.0.1). One AI agent walks a project playbook step by step, takes on roles per step and stops at pay gates for "DU".
- **For:** builders who want an agent to take a project from idea to launch without losing control or ownership.
- **Angle:** follow the mint orb around the playbook ring, from wake-up to pay gate. Tone: polished, calm and confident.
- **Hook:** the big orb blinks awake and looks around. "Én agent. Hele løypa."
- **Format:** 1920x1080, 30 fps, 24.5 s (735 frames), synthesized soundtrack (landing autoplays muted, with a "Sound on" button). The end fades to the background so the loop is seamless.
- **Identity:** bg #121110 with a warm radial, mint #3ee0b5, yellow #f2c94c (pay), Geist / Geist Mono, hairline borders, glass cards. Ring, orb and eye geometry are copied from public/landing.html (#runSvg).
- **Placeholder data:** project "mitt-prosjekt", repo "deg/mitt-prosjekt". No real names or repos.

## Storyboard

| # | Time | Visual | Text |
|---|---|---|---|
| 1 | 0–3.2 | Big orb fades in with eyes closed, blinks open, looks left and right | "Én agent. Hele løypa." |
| 2 | 3.2–7.2 | Orb shrinks onto the 9-step ring (Prompt to Blueprint to PRD). A glass terminal card types `maideon project.new mitt-prosjekt` (EN: my-project) and a folder tree pops in | "Oppretter prosjektet" / role Produktsjefen |
| 3 | 7.2–11.6 | Ring moves to Design, then Bygg. The card types `git commit -m "feat: første versjon"`, then `gh repo create … --private`, then a "Privat repo" badge | "Committer til ditt GitHub-repo" / Byggeren |
| 4 | 11.6–16.4 | Ring moves to Test, and the role pill becomes Testeren: three green checks. Then Sikkerhet, and the pill becomes Sikkerhetsvakten: three checks | "Testene er grønne" then "Sikkerhet + personvern sjekket" |
| 5 | 16.4–20.6 | Ring moves to Deploy, then Lansering (yellow). The orb turns yellow and looks up at the "DU" chip. The card shows the pay gate with Godkjenn / Ikke nå | "Stopper før noe koster penger" |
| 6 | 20.6–24.5 | The ring dissolves and the orb returns to the centre in mint, then the wordmark appears | M mark + "Maideon" / "Kjører lokalt. Du eier alt." (EN: "Runs locally. You own everything.") then fade to bg |

## Languages
`maideon-demo.html?lang=no|en`: same timing; all strings in the `T` dictionary (EN: "One agent. The whole path.", YOU chip, Approve/Not now, role pills Product lead/Builder/Tester/Security guard).

## Sound (maideon-audio.js, OfflineAudioContext, deterministic, no samples)
- Music: 84 BPM; Am9 → Fmaj7 → Cmaj7 → Esus (pay gate tension) → Am(add9) resolve; detuned saw pad, sub kick + pumped triangle bass from 3.2 s, offbeat hats + 8th-note pluck arp 7.1–16.4 s, groove drops to a half-time pulse at the pay gate.
- SFX on the same timeline as the visuals (window.EVENTS): wake bloop + bell at 0.82 s, a noise click per typed character, an enter click, a two-note rising blip per green check, a three-note confirm on the private repo badge, a pluck on each role swap, soft whooshes on scene changes, a low two-note pause tone at the pay gate (17.2 s), a filtered swell + bell chord on the outro, fading to silence at 24.5 s for the loop.
- Mastered with two-pass ffmpeg loudnorm to about -16 LUFS, peaks about -1.3 dBFS, AAC 160 kb/s stereo 48 kHz.
- Voiceover skipped: only English SAPI voices are installed (no Norwegian).

---
name: motion-graphics
description: Bruk når et prosjekt skal ha en kort video (lansering, forklaring, reklame). Maideon har videomotoren innebygd - du leverer en beskrivelse av videoene i rapporten, og Maideon tegner, spiller av og eksporterer dem. Ingenting skal installeres.
---

# Motion graphics i Maideon

Maideon har sin egen videomotor (`public/motion.js`). Brukeren ser, redigerer og eksporterer videoene i fanen **Motion graphics**. Du lager ikke videofiler selv, og du installerer ikke Remotion, Manim, ffmpeg eller andre verktøy.

## Fire stiler

| Stil | Passer til |
| --- | --- |
| `produkt` | Lanseringsvideo med store ord og rene overganger |
| `diagram` | Forklaring med figurer, piler og steg |
| `forteller` | Fortelling med undertekster (feltet `say` per scene) |
| `tegnet` | Håndtegnet og leken, bra i stående format |

## Slik gjør du det

1. Les prosjektet: navn, slagord, hva det gjør, og fargene (CSS-variabler, Tailwind-oppsett, logo). Bruk prosjektets farger. Aldri Maideons egne.
2. Skriv 4–6 scener per video, 20–35 sekunder totalt. Én tanke per scene, korte setninger.
3. Lever videoene i rapporten under `motion.videos`, slik rolleteksten til Reklamemakeren beskriver. Maideon lagrer dem på prosjektet.

## Regler

- Teksten skal være sann. Ingen tall, kunder eller funksjoner som ikke finnes i prosjektet.
- Første scene sier hva det er. Siste scene sier hva seeren skal gjøre.
- Hold deg til scenetypene motoren kan: intro, problem, playbook, roles, connect, local, outro.

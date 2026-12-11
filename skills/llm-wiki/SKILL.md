---
name: llm-wiki
description: Bruk når du skriver eller rydder i prosjektets wiki. Mønster for en markdown-wiki som agenter vedlikeholder - indeks, logg, lenker mellom sider og sjekk mot motsigelser.
---

# Wiki som agenter vedlikeholder

Wikien er prosjektets hukommelse. Den skal være kort nok til å leses og nøyaktig nok til å stoles på.

## Oppbygging

- `index.md`: inngangen. Én linje per side, med når den bør leses.
- `log.md`: hva som ble endret, nyeste øverst, med dato. Én til tre linjer per oppføring.
- Én side per emne. Tittel som sier hva siden svarer på.

## Når du skriver

1. Les `index.md` og siden du skal endre først. Oppdater heller en side enn å lage en ny.
2. Skriv det som er sant nå. Flytt gammelt til loggen, ikke la det stå og motsi.
3. Skill mellom det du har sjekket og det du antar. Skriv «ikke sjekket» der det gjelder.
4. Lenk til andre sider med relative lenker. Legg nye sider inn i `index.md`.
5. Skriv aldri hemmeligheter, nøkler eller personopplysninger i wikien.

## Rydding

- Finn sider som sier ulike ting om det samme, og avklar mot koden.
- Finn lenker som peker til sider som ikke finnes.
- Slå sammen sider som overlapper.
- Sider ingen lenker til: lenk dem inn eller fjern dem.

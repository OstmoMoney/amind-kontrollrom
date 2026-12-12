# Prosjekt-previews — bilder av det som bygges

Opptil **4 bilder per prosjekt** av appen/nettsiden slik den ser ut nå, så kontrollrommet viser *litt av designet*, ikke bare tekststatus. Én mappe per prosjekt: `<pid>/` med `manifest.json` + bildefilene.

## Redesign beholder én referanse
Når designet byttes (`POST /previews/redesign`): de gamle bildene slettes, men **ett beholdes som referanse** — så du kan se og lære hva du gikk bort fra. (Trym sin idé.)

## Endepunkter (lib/previews.mjs)
- `GET  /api/projects/<id>/previews` — liste (current + reference, med bilde-URLer)
- `POST /api/projects/<id>/previews` `{dataUrl, label}` — legg til ett bilde (cap 4, eldste faller ut)
- `POST /api/projects/<id>/previews/redesign` `{images:[{dataUrl,label}]}` — nytt design, behold 1 referanse
- `POST /api/projects/<id>/previews/clear` — tøm alt
- `GET  /api/projects/<id>/previews/<imgId>` — selve bildet (rå bytes)

Bilder sendes inn som **data-URL** (base64), maks 4 MB, png/jpg/webp/gif/svg. I `/api/all` ligger et lett kart `previews[pid] = {current:[{id,url,label}], reference:{id,url,note}}` som frontend kan rendre direkte.

**Hvem fyller dem?** Foreløpig via API (agent eller Trym laster opp). Automatisk skjermbilde-fangst av den kjørende appen = naturlig neste steg (f.eks. Testeren/Reklamemakeren tar 4 skjermbilder og POSTer dem).

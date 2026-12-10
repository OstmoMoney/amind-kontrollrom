# KnittingBySiri — sosial funksjon (følg + post)

Trym vil ha det mer jente-koselig/fargerikt (gjort i tema) + mulighet til å **følge hverandre og poste**. Her er byggeplanen. IKKE bygget ennå — venter på Tryms go + noen valg.

## Konsept
En varm «venninne-feed»: hver bruker har en profil, kan følge andre, og poste ferdige (eller pågående) strikkeprosjekter med bilde, hvilken oppskrift + garn, og en liten tekst. Andre kan gi hjerte, kommentere og lagre.

## Hva det krever (D1 + API + UI)
### Database (nye D1-tabeller, migrations/)
- `profiles` (user_id, visningsnavn, bio, avatar_r2_key, offentlig jа/nei)
- `follows` (follower_id, followee_id, created_at) — unik på paret
- `posts` (id, user_id, prosjekt_id?, oppskrift_slug?, bilde_r2_key, tekst, synlighet [offentlig/følgere/privat], created_at)
- `likes` (post_id, user_id) — unik på paret
- `comments` (id, post_id, user_id, tekst, created_at)

### Bilder
- Opplasting til R2 (finnes alt i stacken). Valider: kun bilde, maks-størrelse, strip EXIF (personvern).

### API (src/server/api.ts)
- POST /api/follow /unfollow, GET /api/feed (innlegg fra de du følger, paginert), GET /api/profile/:navn
- POST /api/posts (lag innlegg), POST /api/posts/:id/like /unlike, POST /api/posts/:id/comments
- Alt bak innlogging (better-auth finnes alt). Rate-limit på posting/kommentar.

### UI (nye React-øyer + sider)
- /feed (venninne-feed), /profil/:navn, «Del prosjekt»-knapp fra et ferdig strikketøy
- Følg-knapp, hjerte, kommentarfelt — i det koselige temaet (rose/lilla, runde kort, mint for «ferdig»)

## Valg Trym må ta
1. **Synlighet:** er profiler/innlegg offentlige, eller kun for innloggede/følgere? (Personvern — anbefaler «følgere» som standard.)
2. **Moderering:** rapporter-knapp + blokkér? (Anbefales før offentlig lansering.)
3. **Hvem kan man følge:** søk på navn, eller kun via delt lenke?
4. **Bilder:** krever det samtykke/retningslinjer? (Barnebilder osv. — vurder.)

## Standarder som slår inn (fra Maideon)
- **Sikkerhetsvakten:** bildeopplasting (XXE/filtype), IDOR på posts/likes, rate-limit-bypass, SSRF ved bilde-URL.
- **pre-launch-qa:** offline, tom feed, dobbelttrykk på hjerte (debounce), dark mode.
- **BLA:** personvern for brukerinnhold + bilder.

## Status
- ✅ Tema: koselig/feminint/fargerikt (tokens.css + app.css) — ferdig, 48/48 tester grønt.
- 🔜 Sosial funksjon: venter på Tryms valg over, så bygges DB → API → UI.

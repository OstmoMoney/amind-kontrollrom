# Honeypot (honeytokens) — lokke-hemmeligheter

**Alt her er FALSKT og verdiløst.** Dette er canary-tokens: nøkler og passord som ser ekte ut, men ikke peker på noen konto. De ligger her for å bli «funnet» av en angriper eller en AI-agent som løper løpsk.

## Slik virker det
- `decoys.json` er registeret over canary-verdiene. `lib/honeypot.mjs` laster det ved oppstart.
- Dukker en av verdiene opp i en innkommende forespørsel til Amind (URL, `Authorization`-header, cookie eller body), ELLER noen treffer en lokke-sti (`/.env`, `/api/admin`, `/wp-login.php`, `/api/keys` …), utløses honeypot:
  - 🔴 rødt banner i Amind (`honeypot.tripped` i `/api/all`),
  - 📨 Postmannen mailer Trym (hvis e-post er satt opp),
  - hendelsen logges med `kind: "honeypot"`.
- Nullstill varselet: `POST /api/honeypot/ack` (eller «Avvis» i banneret).

## Regler
- **ALDRI** legg en ekte nøkkel i denne mappa.
- Ekte hemmeligheter settes som Cloudflare/wrangler secrets eller i `data/oauth.local.json` (gitignored) — aldri her, aldri i koden.

## For nettsider (del av security-playbooken)
Plant en honeytoken i genererte sider (f.eks. en fake admin-login eller en canary-API-nøkkel i en kommentar) som «ringer hjem» til et Amind-endepunkt ved bruk. Da fanger du at noen reverserer eller misbruker en utgitt side — ikke bare angrep mot Amind selv.

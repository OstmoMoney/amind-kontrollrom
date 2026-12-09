# KnittingBySiri: MiroFish-simulering (før bygging)

**Modellert, ikke ekte brukere.** Fire personaer skrevet og spilt av Produktsjefen, 2026-12-07. MiroFish-Offline (Ollama + Neo4j) er ikke kjørt; bare konseptet er lånt. Reaksjonene er hypoteser som skal testes på ekte strikkere.

Grunnlag: PRD-utkastet og designretningen (lys, krem, serif, salvie og oker, teglrød tellerknapp). Ingen skjermer er bygget, så designreaksjonene gjelder beskrivelsen.

| Persona | Liker | Liker ikke | Laster opp egne PDF-er? | Treffer designet? | Adopsjon |
|---|---|---|---|---|---|
| **Ida, 24, nybegynner.** Strikker sin andre genser, mobil | Stor tellerknapp, angre | Konto før noe virker. Katalog med engelske bøker fra 1847 | Har knapt noen | Ja, hvis det ikke ser gammelmodig ut | Lav til middels |
| **Berit, 58, erfaren.** Hundrevis av kjøpte PDF-er, nettbrett | Alt samlet, husker plassen, notater | Laste opp én og én. Kvote. Frykt for at filene forsvinner | Ja, etter å ha prøvd noen få. Vil kunne hente dem ut igjen | Ja. Krever god kontrast og stor skrift | Middels |
| **Marte, 36, strikker i sofaen.** Mobil, én hånd, dårlig lys | Skjermen holdes våken, markør på aktiv rad | Knipe og dra i en A4-side på liten skjerm. Utilsiktede trykk | Ja | Ja, men vil ha dempet visning om kvelden (senere) | Middels til høy hvis lesevisningen sitter |
| **Jon, 42, personvernbevisst** | Private filer, sletting og eksport | Bare Google-innlogging. Uklart hvor filene ligger | Bare med klar beskjed om lagring | Likegyldig | Lav til middels |

## Signal

Svakt til middels positivt. Verdien ligger i lesevisningen og telleren. Katalogen får ingen til å komme tilbake. Ingen av personaene ville betalt i første omgang.

## Fiks før bygging

1. **Prøv uten konto.** Åpne en PDF fra enheten og bruk lesevisning og teller. Ingenting lastes opp. Konto trengs først for å lagre.
2. **Lesevisning for mobil og én hånd:** teller fast nederst, stor trykkflate, angre, husket side og zoom, flyttbar radmarkør, og teller for mønsterrapport (rad 3 av 8) allerede i P0.
3. **Ikke la katalogen være forsiden.** Forsiden skal være «mine strikketøy» (innlogget) eller «åpne en oppskrift» (gjest). Katalogen merkes ærlig som historiske og åpent lisensierte oppskrifter.

## Test på ekte folk

Gi MVP-en til tre til fem strikkere. Spør: Fant du plassen igjen dagen etter? Trykket du feil på telleren? Ville du lagt inn flere oppskrifter? Kjør ny simulering før P1 og før lansering.

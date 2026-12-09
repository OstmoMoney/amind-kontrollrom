# KnittingBySiri: validering

Dato: 2026-12-07. Kilder: nettsøk og henting av sider. Peekly, App Magic og Sensor Tower er ikke brukt (ingen tilgang), så det finnes ingen inntektstall her.

## Konklusjon: GO med vilkår

- **GO** for lesevisning med rad-teller, egne PDF-er og prosjektoversikt.
- **NO-GO** for «mange gratis oppskrifter» som trekkplaster. Grunnlaget finnes ikke med lisens som tillater publisering.

Vilkår:
1. Bygg det som et godt verktøy for egne oppskrifter. Katalogen er et lite tillegg.
2. Ingen oppføring i katalogen uten kontrollert lisens.
3. Regn med et lite publikum og lav betalingsvilje. Ikke legg penger i markedsføring før noen faktisk bruker det.

## Hvor mange oppskrifter kan vi publisere?

| Kilde | Funn | Kan brukes? |
|---|---|---|
| Moderne enkeltoppskrifter med CC0, CC BY eller CC BY-SA | **0 funnet** | Nei, ingen å bruke |
| Norske oppskrifter med slik lisens | **0 funnet** | Nei |
| Wikimedia Commons | **129 PDF-filer** med «knitting» i tittelen. De 50 første er alle merket «Public domain», resten er ikke sjekket | Ja, etter kontroll per fil. Dette er hovedsakelig gamle bøker, ikke enkeltoppskrifter |
| Project Gutenberg | Minst én bok: [My Knitting Book, Miss Lambert](https://www.gutenberg.org/files/33502/33502-h/33502-h.htm). Totalantall ukjent (søket svarte ikke) | Ja, etter kontroll |
| [Antique Pattern Library](https://www.antiquepatternlibrary.org/) | Skanningene er CC BY-NC-SA 2.5 | Nei (NC) |
| Designere med CC på [Ravelry](https://www.ravelry.com/patterns/library/winter-is-coming-9) | Treffene var BY-NC-SA eller BY-NC-ND | Nei (NC/ND) |
| [DROPS/Garnstudio](https://www.garnstudio.com/pattern.php?id=9525&cid=19) | Gratis, men hele oppskriften kan ikke gjengis digitalt (lest via søketreff; siden selv avviste henting) | Bare lenke |
| Norske garnbutikker og blogger med gratisoppskrifter | Ingen oppga åpen lisens | Bare lenke, eller be om skriftlig tillatelse |

Søket er ikke uttømmende. Ravelry krever innlogging, så lisensene der er ikke talt opp.

Hva det betyr:
- Det som trygt kan publiseres, er i praksis engelske bøker fra 1800- og tidlig 1900-tall. Jeg regner med at de sjelden oppgir strikkefasthet og garnmengde slik dagens oppskrifter gjør (ikke kontrollert bok for bok), så funksjon 4 vil ofte stå tom i katalogen.
- Annichen Sibbern Bøhns *Norske strikkemønstre* (1929) er **ikke** fri: [Bøhn døde i 1978](https://snl.no/Annichen_Sibbern_Bøhn), og vernet varer 70 år etter dødsåret, altså ut 2048.
- To kandidater å starte med: My Knitting Book (lenken over) og [The floral knitting book, 1847](https://commons.wikimedia.org/wiki/File:The_floral_knitting_book_-_or_the_art_of_knitting_(IA_krl00402918).pdf).

## Er problemet ekte?

Det finnes flere apper som selger akkurat dette (lese, telle, holde orden), og noen har mange brukere. Det er et tegn på etterspørsel, ikke et bevis for at noen vil bytte til vår. Ingen strikkere er intervjuet.

Antall strikkere i Norge: **ukjent**. En [kalkulatorside](https://www.skriving.no/strikkekalkulator/) oppgir «over 1 million» uten kilde. Ikke bruk tallet.

## Konkurrenter

| Produkt | Det vi vet | Pris |
|---|---|---|
| [Knit&Note](https://knitandnote.com/) | Oppgir selv 300 000+ strikkere; 50K+ nedlastinger på [Google Play](https://play.google.com/store/apps/details?id=com.knitandnote.android) | Ikke oppgitt på siden |
| [Ribblr](https://play.google.com/store/apps/details?id=com.ribblr.app) | 500K+ nedlastinger, 4,6 stjerner | Abonnement for noe |
| [knitCompanion](https://play.google.com/store/apps/details?id=com.create2thrive.knitcompanion) | PDF og markører bak betaling | ca. 30 USD/år |
| [Strikkapp](https://apps.apple.com/no/app/strikkapp-teller-oppskrift/id6464153799) | Norsk. Teller over PDF (betalt), KI-analyse av diagram. Bare 2 vurderinger | 39 kr, eller 399 kr/år |
| [KnitAndCalc](https://apps.apple.com/no/app/knitandcalc/id6753216583) | Norsk. PDF, bilder, lenker, radtellere | Ikke sjekket |
| [Strikkeglede](https://github.com/siljenhagen-lab/Strikkeglede) | Norsk, åpen kildekode, PWA med PDF og radteller | Gratis |
| Ravelry | Den store databasen. Krever konto | Gratis |

## Hullet

Tidligere vurdering sa at hullet var en lesevisning for opptatte hender. Det holder bare delvis: flere har det allerede, også på norsk. Det vi kan gjøre bedre:

- Virker i nettleseren, uten installasjon, på norsk.
- Prøves uten konto: åpne en PDF og begynn å telle.
- Telleren og markøren er gratis, rolige og vanskelige å trykke feil på.
- Filene er private. Ingen deling, ingen reklame, ingen KI som leser oppskriften.

Dette er kvalitet og enkelhet, ikke et forsvarbart fortrinn. Som personlig prosjekt eller lite fellesskap er det godt nok. Som forretning er det svakt.

## Teknisk, sjekket

- Workers gratisplan har [10 ms CPU per forespørsel](https://developers.cloudflare.com/workers/platform/limits). At passordhashing sprenger den, er en slutning, ikke målt.
- R2 krever at man går gjennom [en kasse og legger til R2-abonnement](https://developers.cloudflare.com/r2/get-started/). Siden sier ikke uttrykkelig at kort kreves. Gratiskvoten er 10 GB.

## Åpent valg for Trym (blokkerer ikke MVP)

Skal katalogen også få **rene lenkeoppføringer** (tittel, designer, lenke, uten innhold) til gratisoppskrifter hos andre? Anbefaling: ja, i en egen, tydelig merket del. Til det er avgjort, bygges katalogen bare med lisensierte oppføringer, slik bestillingen sier.

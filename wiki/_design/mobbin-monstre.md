---
name: Mønstersamling for app-flyter (Mobbin som oppslagsverk)
link: https://mobbin.com
lisens: Egen tekst og egen kode. Mobbin er et betalt bibliotek, og ingen skjermbilder eller tekster derfra er lagret her
hentet: 2026-12-11
---

# Mønstre for app-flyter

## Hva det er

Mobbin er et søkbart bibliotek med skjermbilder og flyter fra ekte apper og nettsteder, sortert på apper, skjermer, UI-elementer og flyter for iOS, Android og web. Gratisnivået gir begrenset tilgang, og resten krever abonnement. Denne siden er derfor en egen mønstersamling bygget på allmenn UX-praksis og plattformreglene, med søkeord du kan bruke på Mobbin for å se ekte varianter.

## Hva Maideon tok herfra

Mobbin står i kildelista i `public/app.html` som en kilde som er slått av (`on:false`), og den ligger ikke i `data/design.json`. Maideon har altså ikke hentet utseende herfra. Det agentene trenger er flytene: hvilke skjermer en app må ha, i hvilken rekkefølge, og hvilke regler som gjelder.

Bruk mønstrene med prosjektets egne farger og komponentene fra én av de andre sidene i biblioteket.

## Prinsipper

1. **Én hovedhandling per skjerm.** Sekundære valg er tekstlenker eller dempede knapper.
2. **Treffflate minst 44 × 44 pt på iOS og 48 × 48 dp på Android.** Minst 8 px mellom to trykkbare elementer.
3. **Vis verdi før du ber om noe.** Konto, betaling, varsler og vurdering kommer etter at brukeren har fått noe ut av appen.
4. **3–5 steg er taket** for onboarding og sjekklister. Vis alltid hvor langt brukeren har kommet.
5. **Hver skjerm har fire tilstander:** laster, tom, feil og innhold. Design alle fire.
6. **Brødtekst minst 16 px i felt på mobil**, ellers zoomer iOS inn. Kontrast minst 4.5:1 for tekst.
7. **Systemdialoger er engangssjanser.** iOS viser varseldialogen én gang per installasjon. Spør først med egen skjerm.
8. **Feil forklarer hva som skjedde og hva brukeren kan gjøre.** Aldri bare «Noe gikk galt».
9. **Alt som kan angres, skal kunne angres.** Bekreftelsesdialog bare for det som ikke kan det.

## Eksempler

### 1. Onboarding

**Når:** første åpning, når appen trenger forklaring eller noen få valg før den gir mening.

**Oppbygging:**
1. Velkomst: én setning om hva appen gjør, og «Kom i gang».
2. 1–3 skjermer med ett poeng eller ett valg hver (mål, interesser, nivå).
3. Avslutning som leder rett inn i første ekte handling.

**Tall/regler:** maks 3–5 skjermer. Tittel under 6 ord, brødtekst under 20 ord. «Hopp over» synlig fra skjerm 1. Prikker eller «2 av 4» viser fremdrift. Spør bare om det appen faktisk bruker.

```tsx
// React Native
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

const steg = [
  { tittel: "Planlegg uka på ett minutt", tekst: "Velg tre ting som må gjøres. Resten venter." },
  { tittel: "Få en rolig påminnelse", tekst: "Én beskjed om morgenen, ingen mas." },
  { tittel: "Se at det virker", tekst: "Hver fredag får du en kort oppsummering." },
];

export function Onboarding({ onFerdig }: { onFerdig: () => void }) {
  const [i, setI] = useState(0);
  const siste = i === steg.length - 1;
  return (
    <View style={{ flex: 1, padding: 24, justifyContent: "space-between" }}>
      <Pressable onPress={onFerdig} hitSlop={12} style={{ alignSelf: "flex-end" }}>
        <Text style={{ opacity: 0.6 }}>Hopp over</Text>
      </Pressable>
      <View>
        <Text style={{ fontSize: 28, fontWeight: "700" }}>{steg[i].tittel}</Text>
        <Text style={{ fontSize: 16, marginTop: 12, opacity: 0.7 }}>{steg[i].tekst}</Text>
      </View>
      <View style={{ gap: 20 }}>
        <View style={{ flexDirection: "row", gap: 6, justifyContent: "center" }}>
          {steg.map((_, n) => (
            <View key={n} style={{ width: n === i ? 20 : 6, height: 6, borderRadius: 3, backgroundColor: "#111", opacity: n === i ? 1 : 0.2 }} />
          ))}
        </View>
        <Pressable onPress={() => (siste ? onFerdig() : setI(i + 1))} style={{ height: 52, borderRadius: 14, backgroundColor: "#111", alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>{siste ? "Kom i gang" : "Neste"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
```

**Søk på Mobbin:** «Onboarding» under Flows, «Welcome», «Walkthrough», «Personalization».

### 2. Innlogging og registrering

**Når:** appen trenger konto. Utsett det til brukeren skal lagre noe hvis det går.

**Oppbygging:**
1. Valgskjerm: knapper for ekstern innlogging øverst, «eller» som skillelinje, e-post under.
2. E-post først, så passord eller engangskode på neste skjerm.
3. Bekreftelse (kode på 6 siffer), og rett inn i appen.

**Tall/regler:** maks 2 felt per skjerm. Passord minst 8 tegn, med «vis»-knapp og ingen krav om spesialtegn. Riktige `autocomplete`- og `inputmode`-verdier. Lenke til den andre flyten nederst («Har du konto? Logg inn»). Feil vises under feltet, og innholdet i feltet beholdes.

```html
<style>
  .auth { --fg: 20 20 20; max-width:360px; margin:48px auto; padding:0 20px; font:16px/1.5 system-ui; color:rgb(var(--fg)); }
  .auth h1 { font-size:24px; margin:0 0 20px; }
  .auth button, .auth input { width:100%; height:48px; border-radius:12px; font:inherit; box-sizing:border-box; }
  .auth .sso { border:1px solid rgb(var(--fg) / .16); background:none; cursor:pointer; }
  .auth .eller { display:flex; align-items:center; gap:12px; margin:16px 0; font-size:12px; color:rgb(var(--fg) / .55); }
  .auth .eller::before, .auth .eller::after { content:""; flex:1; height:1px; background:rgb(var(--fg) / .12); }
  .auth label { display:block; font-size:14px; margin-bottom:6px; }
  .auth input { border:1px solid rgb(var(--fg) / .2); padding:0 14px; }
  .auth input:focus-visible { outline:2px solid rgb(var(--fg)); outline-offset:1px; }
  .auth .hoved { margin-top:12px; border:0; background:rgb(var(--fg)); color:#fff; font-weight:600; cursor:pointer; }
  .auth .bytt { margin-top:16px; text-align:center; font-size:14px; }
</style>

<form class="auth">
  <h1>Logg inn</h1>
  <button type="button" class="sso">Fortsett med ekstern konto</button>
  <div class="eller">eller</div>
  <label for="epost">E-post</label>
  <input id="epost" type="email" inputmode="email" autocomplete="email" required />
  <button class="hoved">Fortsett</button>
  <p class="bytt">Ny her? <a href="/registrer">Opprett konto</a></p>
</form>
```

**Søk på Mobbin:** «Login», «Signup», «Verification», «Forgot password», «Magic link».

### 3. Paywall

**Når:** brukeren treffer en betalt funksjon, eller etter onboarding når verdien er vist.

**Oppbygging:**
1. Overskrift med utbyttet, ikke med produktnavnet.
2. 3–4 punkter om hva som følger med.
3. Planvalg (år og måned), der ett er forhåndsvalgt.
4. Hovedknapp, og under den: vilkår, personvern og «Gjenopprett kjøp».

**Tall/regler:** maks 2–3 planer. Vis full pris og periode i klartekst, og månedspris som tillegg på årsplan. Skriv hva som skjer etter prøvetid («7 dager gratis, deretter 499 kr per år»). Lukkeknapp synlig med en gang. Apple og Google krever synlig pris, vilkårslenker og gjenoppretting.

```html
<style>
  .pay { --fg: 20 20 20; max-width:380px; margin:32px auto; padding:0 20px; font:16px/1.45 system-ui; color:rgb(var(--fg)); }
  .pay h1 { font-size:26px; line-height:1.15; margin:0 0 12px; }
  .pay ul { padding:0; margin:0 0 20px; list-style:none; display:grid; gap:8px; }
  .pay li::before { content:"✓  "; font-weight:700; }
  .pay label { display:flex; justify-content:space-between; align-items:center; padding:14px 16px; margin-bottom:10px;
               border:1px solid rgb(var(--fg) / .16); border-radius:14px; cursor:pointer; }
  .pay label:has(input:checked) { border:2px solid rgb(var(--fg)); padding:13px 15px; }
  .pay input { position:absolute; opacity:0; }
  .pay small { display:block; color:rgb(var(--fg) / .6); font-size:13px; }
  .pay .merke { font-size:11px; font-weight:600; padding:2px 8px; border-radius:20px; background:rgb(var(--fg) / .08); }
  .pay button { width:100%; height:52px; border:0; border-radius:14px; background:rgb(var(--fg)); color:#fff; font:600 16px system-ui; }
  .pay footer { margin-top:12px; display:flex; justify-content:center; gap:16px; font-size:12px; }
</style>

<section class="pay">
  <h1>Få hele uka planlagt for deg</h1>
  <ul><li>Ubegrenset antall planer</li><li>Påminnelser på alle enheter</li><li>Ukentlig oppsummering</li></ul>
  <label><input type="radio" name="plan" checked /><span>Årlig <small>499 kr per år (41,58 kr per måned)</small></span><span class="merke">Spar 30 %</span></label>
  <label><input type="radio" name="plan" /><span>Månedlig <small>59 kr per måned</small></span></label>
  <button>Start 7 dager gratis</button>
  <small style="text-align:center;margin-top:8px">Deretter 499 kr per år. Avslutt når som helst.</small>
  <footer><a href="/vilkar">Vilkår</a><a href="/personvern">Personvern</a><a href="#">Gjenopprett kjøp</a></footer>
</section>
```

**Søk på Mobbin:** «Paywall», «Subscription», «Upgrade», «Pricing», «Free trial».

### 4. Tomme tilstander

**Når:** en liste, et søk eller en side ikke har innhold. Tre typer: første gang, ingen treff og alt ferdig.

**Oppbygging:** ett ikon eller en liten illustrasjon, en tittel, én setning og én handling. Ved ingen treff: foreslå å fjerne filter.

**Tall/regler:** tittel under 6 ord. Brødtekst maks 2 linjer. Én knapp. Blokken sentreres og er maks 320 px bred. Ikon 40–56 px.

```html
<style>
  .tom { --fg: 20 20 20; max-width:320px; margin:64px auto; text-align:center; font:15px/1.5 system-ui; color:rgb(var(--fg)); }
  .tom .ikon { width:48px; height:48px; margin:0 auto 16px; border-radius:14px; display:grid; place-items:center;
               border:1px dashed rgb(var(--fg) / .3); font-size:22px; }
  .tom h2 { font-size:17px; margin:0 0 4px; }
  .tom p { margin:0 0 16px; color:rgb(var(--fg) / .6); }
  .tom button { height:44px; padding:0 18px; border-radius:12px; border:0; background:rgb(var(--fg)); color:#fff; font:600 15px system-ui; }
</style>

<div class="tom">
  <div class="ikon" aria-hidden="true">＋</div>
  <h2>Ingen planer ennå</h2>
  <p>Lag den første på under ett minutt.</p>
  <button>Ny plan</button>
</div>
```

**Søk på Mobbin:** «Empty state», «No results», «Zero state», «Inbox zero».

### 5. Innstillinger

**Når:** alltid. Konto, varsler, utseende, personvern, hjelp og utlogging.

**Oppbygging:**
1. Profilrad øverst (navn, e-post).
2. Grupper på 2–6 rader med liten gruppetittel.
3. Farlige valg nederst, alene: «Logg ut» og «Slett konto».

**Tall/regler:** radhøyde 44–56 px. Maks 7 rader per gruppe. Brytere for av/på, pil for underside, og gjeldende verdi til høyre («Norsk»). Sletting av konto må finnes i appen (krav i App Store) og bekreftes.

```html
<style>
  .inn { --fg: 20 20 20; max-width:420px; margin:24px auto; font:16px system-ui; color:rgb(var(--fg)); }
  .inn h3 { margin:24px 16px 6px; font-size:12px; text-transform:uppercase; letter-spacing:.08em; color:rgb(var(--fg) / .55); }
  .inn ul { list-style:none; margin:0; padding:0; border:1px solid rgb(var(--fg) / .12); border-radius:14px; overflow:hidden; }
  .inn li { display:flex; align-items:center; justify-content:space-between; min-height:52px; padding:0 16px; }
  .inn li + li { border-top:1px solid rgb(var(--fg) / .08); }
  .inn .verdi { color:rgb(var(--fg) / .55); }
  .inn .fare { color:#b42318; }
</style>

<div class="inn">
  <h3>Varsler</h3>
  <ul>
    <li><label for="morgen">Morgenpåminnelse</label><input id="morgen" type="checkbox" role="switch" checked /></li>
    <li><span>Tidspunkt</span><span class="verdi">07:30 ›</span></li>
  </ul>
  <h3>Konto</h3>
  <ul>
    <li><span>Språk</span><span class="verdi">Norsk ›</span></li>
    <li><span>Logg ut</span></li>
    <li><span class="fare">Slett konto</span></li>
  </ul>
</div>
```

**Søk på Mobbin:** «Settings», «Account», «Profile», «Preferences», «Delete account».

### 6. Søk

**Når:** appen har mer innhold enn det som får plass på to skjermer.

**Oppbygging:**
1. Søkefelt øverst, med fokus når siden åpnes fra søkeikonet.
2. Før det skrives: 3–5 siste søk og eventuelle forslag.
3. Under skriving: treff fortløpende, med treffet uthevet.
4. Ingen treff: tom tilstand med forslag.

**Tall/regler:** vent 200–300 ms etter siste tastetrykk før du søker. Start fra 2 tegn. Felthøyde minst 44 px. Tømmeknapp når feltet har innhold. Maks 8–10 treff før «Vis alle».

```html
<input id="sok" type="search" placeholder="Søk i planer" autocomplete="off"
       style="width:100%;max-width:420px;height:44px;padding:0 14px;border-radius:12px;border:1px solid #0003;font:16px system-ui" />
<ul id="treff" role="listbox" aria-live="polite" style="max-width:420px;padding:0;list-style:none;font:15px system-ui"></ul>

<script>
  const data = ["Ukeplan", "Handleliste", "Treningsplan", "Reiseplan", "Budsjett"];
  const felt = document.getElementById("sok"), liste = document.getElementById("treff");
  let ventetid;
  felt.addEventListener("input", () => {
    clearTimeout(ventetid);
    ventetid = setTimeout(() => {
      const q = felt.value.trim().toLowerCase();
      const treff = q.length < 2 ? [] : data.filter((d) => d.toLowerCase().includes(q));
      liste.replaceChildren(...(treff.length || q.length < 2 ? treff : ["Ingen treff. Prøv et kortere ord."]).map((t) => {
        const li = document.createElement("li");
        li.textContent = t; li.style.padding = "12px 4px"; li.style.borderBottom = "1px solid #0001";
        return li;
      }));
    }, 250);
  });
</script>
```

**Søk på Mobbin:** «Search», «Search results», «Recent searches», «Filter», «Autocomplete».

### 7. Sjekkliste for første gangs bruk

**Når:** produktet krever oppsett i flere steg før det gir verdi (koble konto, invitere, lage første element).

**Oppbygging:** kort på startskjermen med tittel, fremdriftslinje og 3–5 steg. Hvert steg åpner riktig sted i appen. Når alt er gjort, vises en kort bekreftelse og kortet forsvinner.

**Tall/regler:** 3–5 steg. Første steg er allerede huket av («Opprettet konto»), så brukeren starter på 20–25 %. Kortet kan lukkes og hentes fram igjen fra hjelp. Hvert steg tar under 2 minutter.

```html
<style>
  .sjekk { --fg: 20 20 20; max-width:380px; padding:20px; border:1px solid rgb(var(--fg) / .14); border-radius:16px; font:15px system-ui; color:rgb(var(--fg)); }
  .sjekk progress { width:100%; height:6px; margin:10px 0 14px; accent-color:rgb(var(--fg)); }
  .sjekk ol { list-style:none; margin:0; padding:0; display:grid; gap:4px; }
  .sjekk li { display:flex; align-items:center; gap:10px; min-height:44px; }
  .sjekk li::before { content:""; width:18px; height:18px; border-radius:50%; border:1.5px solid rgb(var(--fg) / .35); flex:none; }
  .sjekk li.ok { color:rgb(var(--fg) / .5); text-decoration:line-through; }
  .sjekk li.ok::before { background:rgb(var(--fg)); border-color:rgb(var(--fg)); }
</style>

<section class="sjekk" aria-label="Kom i gang">
  <strong>Kom i gang</strong> <span style="float:right;opacity:.6">1 av 4</span>
  <progress value="1" max="4">25 %</progress>
  <ol>
    <li class="ok">Opprett konto</li>
    <li><a href="/ny">Lag din første plan</a></li>
    <li><a href="/varsler">Slå på påminnelser</a></li>
    <li><a href="/inviter">Inviter én person</a></li>
  </ol>
</section>
```

**Søk på Mobbin:** «Checklist», «Getting started», «Setup guide», «Product tour», «Progress».

### 8. Varsler-tillatelse

**Når:** rett etter en handling der varsler gir mening (brukeren har satt en påminnelse), aldri ved første åpning.

**Oppbygging:**
1. Egen forklaringsskjerm: hva brukeren får, og hvor ofte.
2. «Slå på varsler» åpner systemdialogen. «Ikke nå» lukker uten å bruke opp sjansen.
3. Har brukeren avslått i systemet: vis en rad i innstillinger som åpner systemets innstillinger.

**Tall/regler:** iOS viser systemdialogen én gang per installasjon. Android 13 og nyere krever også tillatelse ved kjøring. Si konkret hva som sendes («én påminnelse hver morgen»). Spør på nytt tidligst etter 2–4 uker, og bare etter en relevant handling.

```tsx
// React Native med expo-notifications
import * as Notifications from "expo-notifications";
import { Linking, Pressable, Text, View } from "react-native";

export function VarselForklaring({ onLukk }: { onLukk: (fikk: boolean) => void }) {
  async function spor() {
    const naa = await Notifications.getPermissionsAsync();
    if (naa.granted) return onLukk(true);
    if (!naa.canAskAgain) { await Linking.openSettings(); return onLukk(false); }
    const svar = await Notifications.requestPermissionsAsync();
    onLukk(svar.granted);
  }
  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Vil du ha påminnelsen kl. 07:30?</Text>
      <Text style={{ fontSize: 16, opacity: 0.7 }}>Én beskjed hver morgen med dagens tre oppgaver. Ingenting annet.</Text>
      <Pressable onPress={spor} style={{ height: 52, borderRadius: 14, backgroundColor: "#111", alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>Slå på varsler</Text>
      </Pressable>
      <Pressable onPress={() => onLukk(false)} style={{ height: 44, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ opacity: 0.6 }}>Ikke nå</Text>
      </Pressable>
    </View>
  );
}
```

**Søk på Mobbin:** «Permission», «Notifications permission», «Enable notifications», «Pre-permission», «Location permission».

### 9. Forespørsel om vurdering

**Når:** rett etter et godt øyeblikk (fullført mål, tredje vellykkede økt). Aldri midt i en oppgave, etter en feil eller ved oppstart.

**Oppbygging:** kall systemets vurderingsdialog direkte. Ikke bygg egne stjerner som siler ut misfornøyde brukere før dialogen. Det bryter butikkreglene. Legg i tillegg en fast rad «Gi tilbakemelding» i innstillinger.

**Tall/regler:** iOS viser dialogen maks 3 ganger per 365 dager, og systemet avgjør om den vises. Vent til brukeren har minst 3 økter over minst 3 dager. Minst 90–120 dager mellom egne forsøk. Ikke knytt belønning til vurdering.

```tsx
// React Native med expo-store-review og AsyncStorage
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as StoreReview from "expo-store-review";

const DAG = 86_400_000;

export async function sporOmVurdering(antallFullforte: number) {
  if (antallFullforte < 3) return;
  const sist = Number(await AsyncStorage.getItem("vurdering:sist")) || 0;
  if (Date.now() - sist < 120 * DAG) return;
  if (!(await StoreReview.isAvailableAsync())) return;
  await AsyncStorage.setItem("vurdering:sist", String(Date.now()));
  await StoreReview.requestReview();
}
// Kall sporOmVurdering(n) etter at bekreftelsen på et fullført mål er vist.
```

**Søk på Mobbin:** «Rating», «Review prompt», «Feedback», «Rate app», «NPS».

### 10. Feilmeldinger

**Når:** validering i skjema, nettverksfeil, manglende tilgang og tomme svar fra tjeneren.

**Oppbygging:** tre nivåer.
1. Feltfeil: under feltet, vises når brukeren forlater feltet eller sender inn.
2. Handlingsfeil: linje eller toast med «Prøv igjen».
3. Sidefeil: hel skjerm med forklaring og vei videre.

**Tall/regler:** meldingen sier hva som skjedde og hva brukeren kan gjøre, på under 15 ord. Aldri bare farge: bruk ikon eller tekst i tillegg. Feltet beholder innholdet. `aria-invalid` og `aria-describedby` på feltet, `role="alert"` på meldingen. Toast står i 4–6 sekunder, og lenger hvis den har en handling.

```html
<style>
  .felt { --fg: 20 20 20; --feil: #b42318; max-width:340px; font:16px system-ui; color:rgb(var(--fg)); }
  .felt label { display:block; font-size:14px; margin-bottom:6px; }
  .felt input { width:100%; height:48px; padding:0 14px; border-radius:12px; border:1px solid rgb(var(--fg) / .2); font:inherit; box-sizing:border-box; }
  .felt input[aria-invalid="true"] { border-color:var(--feil); }
  .felt .melding { margin:6px 0 0; font-size:13px; color:var(--feil); }
  .linje { max-width:340px; margin-top:16px; padding:12px 14px; border-radius:12px; border:1px solid #b4231855; background:#b423180f;
           display:flex; justify-content:space-between; gap:12px; font:14px system-ui; }
  .linje button { border:0; background:none; font:600 14px system-ui; text-decoration:underline; cursor:pointer; }
</style>

<div class="felt">
  <label for="e">E-post</label>
  <input id="e" type="email" value="ola@firma" aria-invalid="true" aria-describedby="e-feil" />
  <p id="e-feil" class="melding" role="alert">⚠ Adressen mangler det som kommer etter punktum, for eksempel «.no».</p>
</div>

<div class="linje" role="alert">
  <span>Fikk ikke lagret. Sjekk nettet og prøv igjen.</span>
  <button type="button">Prøv igjen</button>
</div>
```

**Søk på Mobbin:** «Error», «Error state», «Validation», «No connection», «404».

## Gjør / ikke gjør

- **Gjør:** design laster, tom, feil og innhold for hver skjerm før du pusser på utseendet.
- **Gjør:** la brukeren prøve appen før konto, betaling og tillatelser.
- **Gjør:** forklar med egen skjerm før en systemdialog.
- **Gjør:** vis pris, periode og hva som skjer etter prøvetid i klartekst.
- **Gjør:** sammenlign minst tre ekte apper på Mobbin før du velger variant.
- **Ikke gjør:** lagre eller lim inn skjermbilder fra Mobbin i prosjektet.
- **Ikke gjør:** skjul lukkeknappen på paywall eller gjør «nei» vanskelig å finne.
- **Ikke gjør:** spør om vurdering med egne stjerner først for å sile bort de misfornøyde.

## Se mer

- https://mobbin.com/explore — offentlig inngang til biblioteket, med filter på iOS, Android og web.
- https://mobbin.com — oversikt over hva som finnes av apper, skjermer, UI-elementer og flyter.
- https://developer.apple.com/design/human-interface-guidelines/onboarding — Apples råd om første møte med appen.
- https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews — når og hvor ofte du kan be om vurdering.
- https://developer.apple.com/design/human-interface-guidelines/privacy — hvordan du ber om tillatelser.
- https://developer.apple.com/app-store/review/guidelines/ — butikkreglene for abonnement, kontosletting og vurdering.
- https://m3.material.io/foundations/designing/structure — Googles grunnregler for oppbygging og treffflater.
- https://developer.android.com/develop/ui/views/notifications/notification-permission — varseltillatelse på Android 13 og nyere.
- https://www.w3.org/WAI/tutorials/forms/notifications/ — tilgjengelige feilmeldinger i skjema.

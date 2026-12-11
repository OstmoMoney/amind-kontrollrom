---
name: coss ui (tidligere Origin UI)
link: https://coss.com/ui
lisens: Åpen kildekode. Repoets README oppgir AGPL-3.0 som standard og MIT for den gamle Origin UI-mappa (ikke bekreftet direkte, sjekk LICENSE før du installerer kildekoden i et lukket prosjekt)
hentet: 2026-12-11
---

# coss ui

## Hva det er

coss ui er et React-bibliotek fra folkene bak Cal.com. Komponentene bygger på Base UI (oppførsel og tilgjengelighet) og Tailwind CSS 4 (utseende), og installeres som kildekode i prosjektet via shadcn-CLI-en. Origin UI var forgjengeren, bygget på Radix. Den ligger igjen som et eldre arkiv, mens coss ui er det som vedlikeholdes.

## Hva Maideon tok herfra

Fra `data/design.json`: «Blueprint-rutenett og regelen "kanten gjør jobben, ikke skyggen".»

- **Blueprint-rutenettet** ligger i `public/landing.html` som `.grid-overlay`: 1 px linjer i hårstrekfargen, 48 × 48 px ruter, 35 % opasitet og en radial maske som toner rutenettet ut mot kantene.
- **Kanten gjør jobben** er skrevet inn i «Ro-laget» i `public/app.html`: valgt tilstand er en lysere kant (`--line-3`) og et svakt fyll, ikke farget glød. Kort har 1 px kant og en 1 px lys strek på innsiden øverst (`inset 0 1px 0` med 5–7 % hvitt).

Merk: rutenettet er Maideons tolkning av uttrykket på coss.com. Det er ikke en komponent du kan installere derfra.

## Prinsipper

1. **Kanten definerer flaten.** Alle flater har 1 px kant. Skyggen er nesten usynlig: minste skyggetrinn med ca. 5 % alfa på kort og outline-knapper.
2. **Innvendig lysstrek i stedet for skygge.** Kort har en 1 px strek på innsiden: svart med 4 % alfa nederst i lys modus, hvit med 6 % alfa øverst i mørk modus. Primærknappen har hvit strek med 16 % alfa øverst.
3. **Radius følger størrelsen.** Kort 16 px (`rounded-2xl`), knapper og felt 8 px (`rounded-lg`), minste knapp 6 px. Indre lag har ytre radius minus 1 px, så kantene ligger parallelt.
4. **Tette høyder på skjerm, større på berøring.** Standardknapp er 32 px på skrivebord og 36 px på mobil. Skalaen er 24 / 28 / 32 / 36 / 40 px (xs–xl) på skrivebord, og 4 px høyere per trinn på mobil. Treffflaten utvides til minst 44 × 44 px på berøringsskjerm.
5. **Tekst 14 px på skrivebord, 16 px på mobil.** 16 px hindrer at iOS zoomer inn på felt. Korttittel er 18 px halvfet, beskrivelse 14 px i dempet farge.
6. **Fokus er en ring, ikke en glød.** 2 px ring med 1 px avstand til elementet. Avstanden fylles med bakgrunnsfargen.
7. **Deaktivert er 64 % opasitet** og ingen pekerhendelser. Skyggen fjernes når knappen trykkes eller er deaktivert.
8. **Mørk modus bruker alfa på felt-fargen.** Outline-knapp: feltfargen med 32 % alfa i ro og 64 % ved hover. Ingen egne grå toner.
9. **Kort har ingen egen luft.** Delene (`CardHeader`, `CardPanel`, `CardFooter`) har 24 px, og 16 px der to deler møtes.
10. **`render` i stedet for `asChild`.** Skal en knapp være en lenke, sender du elementet inn: `render={<Link href="…" />}`.

## Eksempler

Eksemplene forutsetter React, Tailwind 4 og at komponentene er installert i `@/components/ui/`. Eksempel 11 og 12 er ren HTML/CSS og kjører overalt.

### 1. Oppsett
Brukes én gang. Første linje er for nytt prosjekt, andre for et som finnes fra før.

```bash
pnpm dlx shadcn@latest init @coss/style     # nytt prosjekt: komponenter, farger og fonter
pnpm dlx shadcn@latest add @coss/ui         # eksisterende prosjekt: alle komponentene
pnpm dlx shadcn@latest add @coss/button     # én komponent
```

Temaet bruker de samme variabelnavnene som shadcn/ui, pluss `--info`, `--success`, `--warning` og `--destructive-foreground` (hver med `-foreground`). Sett prosjektets farger der.

### 2. Knapper
Brukes for alle handlinger. `default` er skjermens ene hovedhandling, `outline` er standard for resten.

```tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Handlinger({ lagrer }: { lagrer: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button loading={lagrer}>Lagre</Button>
      <Button variant="outline">Avbryt</Button>
      <Button variant="ghost" size="sm">Hopp over</Button>
      <Button variant="destructive-outline" size="sm">Slett</Button>
      <Button variant="secondary" disabled>Låst</Button>
      <Button variant="link" render={<Link href="/hjelp" />}>Les mer</Button>
    </div>
  );
}
```

### 3. Kort
Brukes for én avgrenset ting. `CardAction` legger seg øverst til høyre av seg selv.

```tsx
import { Button } from "@/components/ui/button";
import {
  Card, CardAction, CardDescription, CardFooter, CardHeader, CardPanel, CardTitle,
} from "@/components/ui/card";

export function Byggekort() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Siste bygg</CardTitle>
        <CardDescription>Kjørt for fire minutter siden</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm">Logg</Button>
        </CardAction>
      </CardHeader>
      <CardPanel className="text-sm">42 sekunder, 18 tester, ingen feil.</CardPanel>
      <CardFooter>
        <Button className="w-full">Kjør igjen</Button>
      </CardFooter>
    </Card>
  );
}
```

### 4. Skjemafelt med feilmelding
Brukes for alle felt. `Field` kobler etikett, hjelpetekst og feil til feltet, så skjermlesere får det riktig.

```tsx
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export function Invitasjon() {
  return (
    <Form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const epost = new FormData(e.currentTarget).get("epost");
        console.log("Inviterer", epost);
      }}
    >
      <Field name="epost">
        <FieldLabel>E-post</FieldLabel>
        <Input type="email" placeholder="navn@firma.no" required />
        <FieldDescription>Vi sender én lenke, ingen nyhetsbrev.</FieldDescription>
        <FieldError>Skriv en gyldig e-postadresse.</FieldError>
      </Field>
      <Button type="submit">Send invitasjon</Button>
    </Form>
  );
}
```

### 5. Tabell i ramme
Brukes for lister med faste kolonner. `variant="card"` gir rader som ser ut som kortflater inne i rammen.

```tsx
import { Badge } from "@/components/ui/badge";
import { CardFrame, CardFrameHeader, CardFrameTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const rader = [
  { navn: "Nettbutikk", status: "Live", variant: "success" as const, endret: "i dag" },
  { navn: "Bookingapp", status: "Venter", variant: "warning" as const, endret: "i går" },
];

export function Prosjekttabell() {
  return (
    <CardFrame>
      <CardFrameHeader>
        <CardFrameTitle>Prosjekter</CardFrameTitle>
      </CardFrameHeader>
      <Table variant="card">
        <TableHeader>
          <TableRow>
            <TableHead>Navn</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Sist endret</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rader.map((r) => (
            <TableRow key={r.navn}>
              <TableCell className="font-medium">{r.navn}</TableCell>
              <TableCell><Badge variant={r.variant} size="sm">{r.status}</Badge></TableCell>
              <TableCell className="text-right text-muted-foreground">{r.endret}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CardFrame>
  );
}
```

### 6. Faner
Brukes for 2–5 visninger. `underline` er roligst og passer rett under en sideoverskrift.

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";

export function Prosjektfaner() {
  return (
    <Tabs defaultValue="plan">
      <TabsList variant="underline">
        <TabsTab value="plan">Plan</TabsTab>
        <TabsTab value="design">Design</TabsTab>
        <TabsTab value="kode">Kode</TabsTab>
      </TabsList>
      <TabsPanel value="plan" className="pt-4 text-sm">Planen har seks steg.</TabsPanel>
      <TabsPanel value="design" className="pt-4 text-sm">To kilder er valgt.</TabsPanel>
      <TabsPanel value="kode" className="pt-4 text-sm">Ingen filer ennå.</TabsPanel>
    </Tabs>
  );
}
```

### 7. Dialog
Brukes for bekreftelser og korte skjema. På mobil fester den seg nederst som standard.

```tsx
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader,
  DialogPanel, DialogPopup, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export function SlettDialog({ onSlett }: { onSlett: () => void }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive-outline" />}>Slett prosjekt</DialogTrigger>
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>Slette prosjektet?</DialogTitle>
          <DialogDescription>Filene ligger i papirkurven i 30 dager.</DialogDescription>
        </DialogHeader>
        <DialogPanel className="text-sm">Agentene stopper med en gang.</DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Avbryt</DialogClose>
          <Button variant="destructive" onClick={onSlett}>Slett</Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
```

### 8. Merker
Brukes for korte tilstander. Hold deg til én farge per betydning i hele appen.

```tsx
import { Badge } from "@/components/ui/badge";

export function Statusrad() {
  return (
    <div className="flex items-center gap-2">
      <Badge variant="success">Ferdig</Badge>
      <Badge variant="warning">Pågår</Badge>
      <Badge variant="error">Feilet</Badge>
      <Badge variant="info" size="sm">Ny</Badge>
      <Badge variant="outline" size="sm">Utkast</Badge>
    </div>
  );
}
```

### 9. Tom tilstand
Brukes når en liste eller side ikke har innhold ennå. Én tittel, én setning, én handling.

```tsx
import { Button } from "@/components/ui/button";
import {
  Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle,
} from "@/components/ui/empty";

export function IngenProsjekter() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </EmptyMedia>
        <EmptyTitle>Ingen prosjekter ennå</EmptyTitle>
        <EmptyDescription>Start med en idé på én setning.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">Nytt prosjekt</Button>
      </EmptyContent>
    </Empty>
  );
}
```

### 10. Lasteskjelett
Brukes mens data hentes. Gi skjelettet samme høyde og bredde som innholdet som kommer.

```tsx
import { Skeleton } from "@/components/ui/skeleton";

export function KortSkjelett() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-2xl border p-6" aria-busy="true">
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-20 w-full" />
    </div>
  );
}
```

### 11. Blueprint-rutenett (ren CSS, slik Maideon gjør det)
Brukes som bakgrunn på forside, innlogging og tomme arbeidsflater. Aldri bak tett tekst.

```html
<style>
  body { margin:0; min-height:100vh; background:#121110; color:#f6f4f2; font:14px/1.5 system-ui; }
  .blueprint {
    --line: rgb(246 244 242 / .09);
    position:fixed; inset:0; pointer-events:none; opacity:.35;
    background-image:
      linear-gradient(var(--line) 1px, transparent 1px),
      linear-gradient(90deg, var(--line) 1px, transparent 1px);
    background-size:48px 48px;
    -webkit-mask:radial-gradient(120% 90% at 50% 10%, #000 0%, transparent 70%);
            mask:radial-gradient(120% 90% at 50% 10%, #000 0%, transparent 70%);
  }
  main { position:relative; padding:96px 24px; text-align:center; }
</style>

<div class="blueprint" aria-hidden="true"></div>
<main><h1>Innholdet ligger over rutenettet</h1></main>
```

### 12. Kort der kanten gjør jobben (ren CSS)
Brukes når prosjektet ikke har React. Viser de tre lagene: kant, innvendig lysstrek og valgt tilstand uten glød.

```html
<style>
  .flate {
    --fg: 246 244 242;
    position:relative; width:320px; padding:24px; border-radius:16px;
    border:1px solid rgb(var(--fg) / .14); background:#1a1918; color:rgb(var(--fg));
    box-shadow:0 1px 2px rgb(0 0 0 / .05);
    font:14px/1.5 system-ui;
  }
  .flate::before {
    content:""; position:absolute; inset:0; border-radius:15px; pointer-events:none;
    box-shadow:inset 0 1px 0 rgb(255 255 255 / .06);
  }
  .flate[aria-selected="true"] { border-color:rgb(var(--fg) / .22); background:#211f1e; }
  .flate:focus-visible { outline:2px solid rgb(var(--fg) / .8); outline-offset:1px; }
  .flate h3 { margin:0 0 4px; font-size:18px; font-weight:600; line-height:1; }
  .flate p  { margin:0; color:rgb(var(--fg) / .6); }
</style>

<div class="flate" tabindex="0" aria-selected="true">
  <h3>Valgt prosjekt</h3>
  <p>Lysere kant og litt lysere flate. Ingen farget skygge.</p>
</div>
```

## Gjør / ikke gjør

- **Gjør:** gi alle flater 1 px kant, og la skyggen være så svak at den knapt synes.
- **Gjør:** vis «valgt» med lysere kant og svakt fyll.
- **Gjør:** bruk `render` når en knapp skal være lenke eller en utløser skal være en knapp.
- **Gjør:** pakk alle felt i `Field`, så etikett og feilmelding kobles riktig.
- **Gjør:** ton rutenettet ut med maske, og hold det på 30–40 % opasitet.
- **Ikke gjør:** legg store, myke skygger under kort for å skille dem fra bakgrunnen.
- **Ikke gjør:** bruk `asChild`. Det er Radix-mønsteret fra Origin UI og shadcn/ui, ikke coss ui.
- **Ikke gjør:** kopier komponentkilden inn i et lukket prosjekt uten å sjekke lisensen først.

## Se mer

- https://coss.com/ui/docs — oversikt og komponentliste.
- https://coss.com/ui/docs/get-started — installasjon, fonter og ekstra fargevariabler.
- https://coss.com/ui/docs/components/button — varianter, størrelser, `loading` og `render`.
- https://coss.com/ui/docs/components/card — kortdelene og `CardFrame`.
- https://coss.com/ui/docs/components/field — etikett, hjelpetekst og feilmelding rundt et felt.
- https://coss.com/ui/docs/components/dialog — dialogdelene og oppførsel på mobil.
- https://coss.com/ui/docs/components/table — vanlig tabell og kortvarianten.
- https://coss.com/ui/docs/components/empty — oppbygging av tomme tilstander.
- https://coss.com/ui/docs/roadmap — hva som er planlagt og hva som er nytt.

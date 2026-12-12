# Launch-gate — kvitteringer (bevis, ikke tillit)

Her lagres **kvitteringene** et prosjekt må ha før porten åpner for lansering. Én fil per prosjekt: `<prosjekt-id>.json`.

## Porten (lib/gate.mjs)
Koden krever tre kvitteringer, alle med status `pass`, før `POST /api/projects/<id>/launch-ready` godtar å merke prosjektet klart:

| Kvittering | Hvem legger den igjen | Hva den beviser |
|---|---|---|
| `test` | Testeren | Testene kjørte grønt |
| `security` | Sikkerhetsvakten | Sikkerhetsgjennomgang uten blokkerende funn |
| `blind` | En blind agent | Null kjennskap til koden, kom gjennom flyten, la igjen logg |

Mangler én, eller er en `fail` → porten **nekter** (HTTP 409). Dette er forskjellen fra en standard som bare står i en prompt: her sjekker koden beviset.

## Kvitteringsformat
```
{
  "pid": "buzzed",
  "receipts": {
    "test":     { "kind": "test",     "status": "pass", "at": "…", "detail": "…", "log": "sti eller tekst", "by": "Testeren" },
    "security": { "kind": "security", "status": "pass", "at": "…", "detail": "…", "log": "…", "by": "Sikkerhetsvakten" },
    "blind":    { "kind": "blind",    "status": "pass", "at": "…", "detail": "…", "log": "wiki/<prosjekt>/BLA.md", "by": "Blind agent" }
  }
}
```

## Endepunkter
- `GET  /api/projects/<id>/gate` — portstatus (ready + hver sjekk)
- `POST /api/projects/<id>/receipt` `{kind,status,detail,log}` — registrer en kvittering (agentene kaller denne når de er ferdige)
- `POST /api/projects/<id>/launch-ready` — prøv å merke klart. Nektes hvis porten ikke er åpen.

`log`-feltet bør peke på det faktiske beviset (en testlogg, en security-rapport, en BLA.md) — det er kvitteringen et menneske kan lese, ikke agentens ord.

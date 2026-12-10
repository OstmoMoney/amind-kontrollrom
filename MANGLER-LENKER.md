# Mangler lenke / usikkert

Ting fra lista di jeg ikke fant eller er usikker på. Send meg lenkene, så legger jeg dem inn i verktøykassa.
Samme liste ligger i appen under **Usikkert / lenker** (og i `data/uncertain.json`).

## Trenger lenke fra deg

| Hva | Det jeg fant | Trenger |
|---|---|---|
| **BLA — Blender language agent** | Ingenting med det navnet. Nærmest: [CLI-Anything](https://github.com/HKUDS/CLI-Anything) (brukes i Maideon 2.0), [LL3M](https://github.com/threedle/ll3m), [LLM-Blender-Agent](https://github.com/saofund/LLM-Blender-Agent) | Lenke til repo eller video |
| **Astrix plugins** | Ingen Claude-plugins med det navnet. Astrix Security lager sikkerhet for AI-agenter og nøkler — mente du det? | Lenke, eller hva de gjør |
| **Buzzy MCP** | Bare [buzz-mcp](https://glama.ai/mcp/servers/0xtsotsi/buzz-mcp), som er for Nostr — trolig feil | Lenke, eller hva den skal gjøre |
| **OpenMousebot** | Ingenting. Er det musestyring av PC-en, gjør native-devtools-mcp eller Claudes computer use det | Lenke |
| **Hairline-animasjoner** | Ikke et kjent bibliotek. Maideon har hårstreker og kantlys fra [Bklit](https://bklit.com) | Lenke til eksempelet |
| **n8n-node** | Usikker på hvilken node (Claude-node, MCP-node, community-node) | Navnet på noden |

## Usikkert — mitt råd

### Open Higgsfield → gratis alternativ til Higgsfield
Målet ditt er å slippe å betale mer til Higgsfield. **Open Higgsfield løser ikke det:** programmet er gratis, men selve genereringen går via Muapi.ai med betalt nøkkel. Du bytter bare hvem du betaler.

Ekte alternativer:
1. **Gratis, men tregt hos deg:** [ComfyUI](https://github.com/comfyanonymous/ComfyUI) med åpne modeller (Wan / LTX-Video for video, Flux / SDXL for bilder). PC-en din har ikke NVIDIA-GPU, så lokalt blir det tregt.
2. **Billigst i praksis:** lei GPU per time (RunPod / Vast.ai, ca. $0,30–0,70 per time) og kjør ComfyUI bare når du lager reklame. Ingen abonnement.
3. **Gratis kvoter:** Hugging Face Spaces og Google AI Studio har gratis demoer med kø.
4. **Kombinasjon:** behold Higgsfield bare til hovedvideoen, ta resten gratis.

### Chatterbox i stedet for ElevenLabs
Norsk er støttet (språkkode `no`), gratis og MIT. Men tregt på CPU. Test én norsk setning før du sier opp ElevenLabs. Er det for tregt: kjør på leid GPU, eller bruk DeepInfra/fal (billig per tegn).

## Trenger oppsett

### Outlook-kontoen (trymrich)
Agentene sender e-post via Microsoft Graph. Du må registrere en app i [Microsoft Entra](https://entra.microsoft.com) (5 min, gratis) og skrive full adresse i `.env`. Se README → «E-post fra Outlook».

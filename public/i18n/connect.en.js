// Engelsk for connect.html (oppsettsveiviseren). Nøkkel = norsk kildetekst.
I18N.add({
  'Maideon — koble på verktøyene dine': 'Maideon — connect your tools',
  'oppsett': 'setup',
  'Hopp over alt →': 'Skip all →',

  // Steg (STEPS)
  'AI-modeller': 'AI models',
  'Steg 1 · hjernen': 'Step 1 · the brain',
  'Koble til AI-modellene dine': 'Connect your AI models',
  'Hjernen bak agenten. Velg én eller flere — da kan agenten bruke ulike modeller til ulike roller. Hver kilde logger inn med sin egen CLI, så nøklene blir på maskinen din.':
    'The brain behind the agent. Pick one or more — the agent can then use different models for different roles. Each source signs in with its own CLI, so your keys stay on your machine.',

  'Steg 2 · koden': 'Step 2 · the code',
  'Koble til GitHub': 'Connect GitHub',
  'Her bor koden. Prosjektene dine er repoene dine — de dukker opp i Maideon så snart du er koblet til, og agenten committer og pusher dit.':
    'This is where your code lives. Your projects are your repos — they show up in Maideon as soon as you connect, and the agent commits and pushes there.',
  'Repoene dine blir prosjekter i Maideon': 'Your repos become projects in Maideon',
  'Commits og pull requests': 'Commits and pull requests',
  'Bare du ser prosjektene dine': 'Only you can see your projects',

  'Steg 3 · hosting': 'Step 3 · hosting',
  'Koble til Cloudflare': 'Connect Cloudflare',
  'Hosting, database, lagring og sikkerhet — hele gratis-laget på ett sted.': 'Hosting, database, storage and security — the whole free tier in one place.',
  'Deploy av nettsider (Workers/Pages)': 'Website deploys (Workers/Pages)',
  'Database (D1) og lagring (R2)': 'Database (D1) and storage (R2)',
  'WAF, Turnstile og rate limiting': 'WAF, Turnstile and rate limiting',
  'Kobles til når et prosjekt når deploy-steget. Krever Wrangler-CLI: <code>npm i -g wrangler</code> og <code>wrangler login</code>.':
    'Gets connected when a project reaches the deploy step. Requires the Wrangler CLI: <code>npm i -g wrangler</code> and <code>wrangler login</code>.',
  'Sett opp senere': 'Set up later',

  'Steg 4 · utsending': 'Step 4 · outreach',
  'Koble til e-post': 'Connect email',
  'Så agenten kan sende for deg — alltid med din godkjenning før noe forlater innboksen.': 'So the agent can send on your behalf — always with your approval before anything leaves the inbox.',
  'Utsending av e-post (outreach, varsler)': 'Sending email (outreach, notifications)',
  'Du godkjenner hver sending': 'You approve every send',
  'Ingen auto-utsending uten ja': 'Nothing goes out without a yes',
  'Settes opp i <code>.env</code> (MAIDEON_MAIL_TO + Outlook-app). Ikke nødvendig for å komme i gang.':
    'Configured in <code>.env</code> (MAIDEON_MAIL_TO + an Outlook app). Not needed to get started.',

  'Lokal modell': 'Local model',
  'Steg 5 · reserve': 'Step 5 · fallback',
  'Lokal modell som reserve': 'A local model as fallback',
  'Går skytokenene tomme, faller Maideon over på din egen maskin. Byen stopper aldri.': 'If your cloud tokens run out, Maideon falls back to your own machine. The city never stops.',

  'Slik fungerer det': 'How it works',
  'Steg 6 · omvisning': 'Step 6 · tour',
  'Slik fungerer Maideon': 'How Maideon works',
  'Tre ting å vite før du går inn.': 'Three things to know before you step in.',

  // Modell-kilder
  'standardmodell': 'default model',
  'NVIDIA-modeller m.fl.': 'NVIDIA models and more',
  'Lokal (Ollama)': 'Local (Ollama)',
  'Gratis · din maskin': 'Free · your machine',
  'ikke startet': 'not running',
  'kjører': 'running',
  'sjekker …': 'checking …',
  'installert': 'installed',
  'ikke installert': 'not installed',
  'modell: {m}': 'model: {m}',
  'Mangler på maskinen:': 'Missing on this machine:',
  '{name} → {install}, logg inn med {login}': '{name} → {install}, then sign in with {login}',
  'claude  (skriv /login)': 'claude  (type /login)',
  'gemini  (velg «Login with Google»)': 'gemini  (choose “Login with Google”)',
  'opencode auth login  (velg NVIDIA)': 'opencode auth login  (choose NVIDIA)',
  'Alt valgt er klart. Du bestemmer per agent hvilken modell den bruker.': 'Everything you picked is ready. You choose per agent which model it uses.',
  'Sjekker hvilke CLI-er som er installert …': 'Checking which CLIs are installed …',
  'Velg minst én modell-kilde.': 'Pick at least one model source.',

  // Lokal reserve
  'Start lokal modell når tokens er tomme': 'Start the local model when tokens run out',
  'Token-watcheren bytter automatisk til Ollama, og tilbake når påfyll kommer.': 'The token watcher switches to Ollama automatically, and back again once you’re topped up.',
  'Hold serveren våken (token-watcher pinger)': 'Keep the server awake (token watcher pings)',
  'En lett ping holder Maideon i gang så agenten ikke sovner midt i en jobb.': 'A light ping keeps Maideon running so the agent doesn’t doze off mid-job.',
  'Funnet lokalt': 'Found locally',
  'Sjekker Ollama …': 'Checking Ollama …',
  'Ollama kjører · {n} modeller': 'Ollama running · {n} models',
  'Ollama kjører · ingen modeller enda': 'Ollama running · no models yet',
  'Ollama ikke funnet — installer for lokal reserve': 'Ollama not found — install it for a local fallback',

  // Omvisning
  'Prosjekter til venstre': 'Projects on the left',
  'En mappe med alle prosjektene dine. Hvert prosjekt er sin egen mappe der all koden bor.': 'One folder with all your projects. Each project is its own folder where all the code lives.',
  'Results-mappen': 'The Results folder',
  'Alt klart før publisering: brag-reklame, PRD, MiroFish-respons, og hva DU må gjøre (betale, RevenueCat …).':
    'Everything ready before publishing: brag video, PRD, MiroFish feedback, and what YOU need to do (payments, RevenueCat …).',
  'Standarder alltid på': 'Standards always on',
  'Testing, sikkerhet og personvern går gjennom alt agenten lager — automatisk.': 'Testing, security and privacy run over everything the agent makes — automatically.',

  // Knapper og status
  'Gå til Maideon': 'Go to Maideon',
  'Koble til modellene': 'Connect models',
  'Lagre og fortsett': 'Save and continue',
  'Koble til': 'Connect',
  'Tilkoblet': 'Connected',
  'Neste': 'Next',
  'Sjekker GitHub …': 'Checking GitHub …',
  'GitHub-CLI-en er logget inn som {user}. Trykk for å bruke den kontoen.': 'The GitHub CLI is signed in as {user}. Click to use that account.',
  'Du logger inn hos GitHub i nettleseren. Maideon lagrer ingen nøkler — gh-CLI-en holder innloggingen.': 'You sign in to GitHub in your browser. Maideon stores no keys — the gh CLI holds the session.',
  'Fortsett som {user}': 'Continue as {user}',
  'Prøv igjen': 'Try again',
  'Kobler til …': 'Connecting …',

  // Venteliste
  'Siste steg · tilgang': 'Final step · access',
  'Bli med på ventelisten': 'Join the waitlist',
  'Maideon er åpen, men vi slipper inn folk fortløpende så alt holder seg stabilt. Legg igjen e-posten din, så gir vi deg beskjed når det er din tur.':
    'Maideon is open, but we’re letting people in gradually to keep everything stable. Leave your email and we’ll let you know when it’s your turn.',
  'Oppsettet ditt er lagret — du mister ingenting': 'Your setup is saved — you won’t lose anything',
  'Du får en e-post når tilgangen åpnes': 'You’ll get an email when access opens',
  'Ingen spam, bare din invitasjon': 'No spam, just your invite',
  'deg@eksempel.no': 'you@example.com',
  'Sett meg på ventelisten': 'Put me on the waitlist',
  'Skriv inn en gyldig e-post.': 'Enter a valid email address.',
  'Sender …': 'Sending …',
  'Du er på ventelisten': 'You’re on the waitlist',
  'Takk! Vi gir deg beskjed på {email} så snart tilgangen åpnes.': 'Thanks! We’ll email you at {email} as soon as access opens.'
});

// Modell-kilder (providers): hvilke agent-CLI-er Maideon kan kjøre agentene gjennom.
// Claude Code er standard. GPT (Codex CLI), Gemini CLI og OpenCode (f.eks. NVIDIA-modeller)
// kan kobles på i tillegg, så flere modeller kan jobbe samtidig.
//
// Maideon lagrer ALDRI API-nøkler for disse. Hver CLI logger inn selv (codex login,
// gemini, opencode auth login) og holder nøkkelen i sin egen konfig på maskinen.
import { execFile } from 'node:child_process';
import { getState, saveState } from './store.mjs';

export const PROVIDERS = [
  {
    id: 'claude', name: 'Claude', vendor: 'Anthropic', bin: 'claude', color: '#3ee0b5',
    install: 'https://docs.claude.com/claude-code', login: 'claude  (skriv /login)',
    models: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-fable-5-2'],
    note: 'Standard. Alle agentene kjører her i dag.'
  },
  {
    id: 'codex', name: 'GPT', vendor: 'OpenAI · Codex CLI', bin: 'codex', color: '#5aa9ff',
    install: 'npm i -g @openai/codex', login: 'codex login',
    models: [], note: 'Tom modell = Codex sin standardmodell.'
  },
  {
    id: 'gemini', name: 'Gemini', vendor: 'Google · Antigravity CLI (agy)', bin: 'agy', color: '#b07cff',
    install: 'https://antigravity.google', login: 'agy login',
    models: ['gemini-4-hydrogen-high', 'gemini-4-hydrogen-medium', 'gemini-4-hydrogen-low', 'gemini-helium-high', 'gemini-helium-medium', 'gemini-helium-low'],
    note: 'Kjører via Antigravity CLI (erstatter avviklet gemini-CLI). Tom modell = standardmodell.'
  },
  {
    id: 'opencode', name: 'OpenCode', vendor: 'OpenCode · NVIDIA m.fl.', bin: 'opencode', color: '#8ee34f',
    install: 'npm i -g opencode-ai', login: 'opencode auth login  (velg NVIDIA)',
    models: ['nvidia/nemotron-3-ultra'], note: 'Modell skrives som leverandør/modell, f.eks. nvidia/…'
  }
];

const cache = new Map(); // bin → { path, at }
function which(bin) {
  const hit = cache.get(bin);
  if (hit && Date.now() - hit.at < 60_000) return Promise.resolve(hit.path);
  const cmd = process.platform === 'win32' ? 'where' : 'which';
  return new Promise((resolve) => {
    execFile(cmd, [bin], { windowsHide: true, timeout: 4000 }, (err, out) => {
      const p = err ? null : String(out).split(/\r?\n/).map((s) => s.trim()).filter(Boolean)[0] || null;
      cache.set(bin, { path: p, at: Date.now() });
      resolve(p);
    });
  });
}

function cfg() {
  const s = getState();
  if (!s.providers) s.providers = { claude: { enabled: true } };
  return s.providers;
}

export function providerConfig(id) {
  return cfg()[id] || {};
}

export function activeDefaultProvider() {
  const c = cfg();
  const claudeOn = c.claude?.enabled !== false;
  const geminiOn = !!c.gemini?.enabled;
  if (!claudeOn && geminiOn) return 'gemini';
  return 'claude';
}

export async function providersStatus() {
  const c = cfg();
  return Promise.all(PROVIDERS.map(async (p) => {
    const bin = p.id === 'claude' ? (process.env.MAIDEON_CLAUDE_BIN || p.bin) : p.bin;
    const found = await which(bin);
    return { ...p, installed: !!found, enabled: p.id === 'claude' ? c.claude?.enabled !== false : !!c[p.id]?.enabled, model: c[p.id]?.model || '' };
  }));
}

export function setProvider(id, { enabled, model, exclusive } = {}) {
  if (!PROVIDERS.some((p) => p.id === id)) throw new Error('Ukjent modell-kilde: ' + id);
  const c = cfg();
  c[id] = { ...(c[id] || {}) };
  if (typeof enabled === 'boolean') c[id].enabled = enabled;
  if (typeof model === 'string') c[id].model = model.trim().slice(0, 120);
  // Gjensidig utelukkende switch mellom Claude og Gemini: slår av den andre
  // (og fallback), så bare én av dem jobber om gangen.
  if (exclusive && (id === 'claude' || id === 'gemini') && c[id].enabled) {
    const other = id === 'claude' ? 'gemini' : 'claude';
    c[other] = { ...(c[other] || {}), enabled: false };
    if (other === 'gemini') c.gemini.fallback = false;
  }
  saveState();
  return c[id];
}

// Byggeoppskrift for en ikke-Claude-kjøring. Prompten sendes på stdin (codex/gemini)
// eller som vedlagt fil (opencode), så lange prompter ikke sprenger kommandolinja.
// MERK: ikke testet mot ekte CLI-er ennå (ingen av dem var installert da dette ble skrevet).
export function buildCommand(providerId, { model, grant, promptFile, access = 'read', addDirs = [] }) {
  // Samme profil for alle kilder: «read» = kan ikke endre noe, uansett tillatelse.
  // «write» = kan redigere i arbeidsmappa; kommandoer/alt-godkjent bare med Maideon-tillatelse.
  const m = model || providerConfig(providerId).model || '';
  const write = access === 'write';
  const msg = 'Les hele oppgaven i den vedlagte/innsendte teksten og utfør den. Avslutt med maideon-blokken som beskrevet der.';
  switch (providerId) {
    case 'codex':
      // Codex har en ekte sandkasse: read-only for lese-profiler, workspace-write for skrive-profiler.
      return { bin: 'codex', stdin: true, args: ['exec', '--skip-git-repo-check', '--sandbox', write ? 'workspace-write' : 'read-only', ...(m ? ['-m', m] : []), '-'] };
    case 'gemini': {
      // Gemini via Antigravity CLI (agy): @google/gemini-cli er avviklet for privatkontoer.
      // agy -p leser ikke stdin, så oppgaven sendes som fil (promptFile) i --print=.
      // ASCII i --print= for å unngå Windows cmd.exe tegnsett-krøll; selve filen er UTF-8.
      const fileMsg = `Les hele oppgaven i filen ${promptFile} og utfor den. Avslutt med maideon-blokken som beskrevet der.`;
      const agyMode = write
        ? (grant ? ['--mode', 'auto', '--dangerously-skip-permissions'] : ['--mode', 'accept-edits', '--sandbox'])
        : ['--mode', 'plan', '--sandbox'];
      const dirs = addDirs.filter(Boolean).flatMap((d) => ['--add-dir', d]);
      return { bin: 'agy', stdin: false, args: [...(m ? ['--model', m] : []), ...agyMode, ...dirs, '--output-format', 'text', '--no-server', `--print=${fileMsg}`] };
    }
    case 'opencode':
      // OpenCode kan ikke begrenses til lesing og spør ikke om lov. Lese-profiler kjører derfor aldri
      // her, og skrive-profiler bare med Maideon-tillatelse.
      if (!write) throw new Error('OpenCode kan ikke begrenses til lesetilgang. Bruk Claude, GPT/Codex eller Gemini for lese-roller.');
      if (!grant) throw new Error('OpenCode kjører uten tillatelses-sperre. Gi rollen Maideon-tillatelse først, eller velg en annen modell-kilde.');
      return { bin: 'opencode', stdin: false, args: ['run', ...(m ? ['-m', m] : []), '-f', promptFile, msg] };
    default:
      throw new Error('Ukjent modell-kilde: ' + providerId);
  }
}

// npm-installerte CLI-er er .cmd-filer på Windows og må kjøres via skallet; da må vi sitere selv.
export function shellQuote(a) {
  const s = String(a);
  return /^[\w@%+=:,./\\-]+$/.test(s) ? s : '"' + s.replace(/"/g, '""') + '"';
}

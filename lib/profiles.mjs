// Én agent utad — hver ROLLE er en tilgangsprofil som håndheves i koden, ikke i prompten.
// En agent = loop + modell + kontekst + verktøy. Det som faktisk skiller rollene er
// kontekst (hva den får se) og verktøy/tilgang (hva den får gjøre). Derfor:
//   • access: "read" | "write"   — read-profiler får ALDRI skriveverktøy, uansett tillatelse.
//   • allowedTools                — finkornet liste (Claude). Read-profiler filtreres til en hviteliste.
//   • context: ["context","memory","sources"] — hvilke kontekstmapper rollen får (se lib/context.mjs).
//   • writeScope: "project" | "wiki" | "film" — hvor en write-profil jobber. «film» = bare filmens egen mappe.
// Samme profil oversettes til hver modell-kilde i lib/providers.mjs (Codex sandbox, Gemini approval-mode,
// OpenCode nektes for read).

// Verktøy en read-profil kan få. Alt annet strippes for read-profiler.
const READ_SAFE = [
  /^Read$/, /^Glob$/, /^Grep$/, /^Skill$/, /^WebSearch$/, /^WebFetch$/, /^TodoWrite$/,
  /^Bash\(git (log|status|diff|show|blame)[: ]/, /^Bash\(gh auth status[: ]/,
  /^Bash\(npx expo-doctor[: ]/, /^Bash\(npx expo config[: ]/
];
// Verktøy som aldri skal være tilgjengelige for en read-profil (dobbel sikring mot Claude).
export const READ_DENY = ['Edit', 'Write', 'NotebookEdit', 'MultiEdit'];

const isWriteTool = (t) => !READ_SAFE.some((r) => r.test(t));

export function profileOf(agent) {
  const tools = agent.allowedTools || [];
  const access = agent.access === 'write' ? 'write' : 'read'; // ukjent = read (trygt standardvalg)
  const allowed = access === 'read' ? tools.filter((t) => !isWriteTool(t)) : tools;
  const stripped = access === 'read' ? tools.filter(isWriteTool) : [];
  return {
    access,
    tools: allowed,
    stripped,
    writeScope: access === 'write' ? (agent.writeScope || 'project') : null,
    context: Array.isArray(agent.context) && agent.context.length ? agent.context : ['context', 'memory']
  };
}

// Foreslått tilgang ut fra verktøyene (brukes til å fylle inn access i data/agents.json).
export function inferAccess(agent) {
  return (agent.allowedTools || []).some(isWriteTool) ? 'write' : 'read';
}

// Claude Code-hook: sender hva økta di gjør til Amind 2.0, så den vises i verdenen.
// Feiler stille hvis Amind ikke kjører — den skal aldri stoppe Claude.
// Agentene Amind selv starter vises allerede som egne figurer — ikke meld dem dobbelt.
if (process.env.AMIND_AGENT) process.exit(0);
let raw = '';
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', async () => {
  try {
    const ev = JSON.parse(raw || '{}');
    const port = process.env.AMIND_PORT || 4310;
    const ctrl = new AbortController();
    setTimeout(() => ctrl.abort(), 800);
    await fetch(`http://127.0.0.1:${port}/api/hook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: ev.session_id,
        cwd: ev.cwd,
        hook_event_name: ev.hook_event_name,
        tool_name: ev.tool_name,
        tool_input: ev.tool_input ? { file_path: ev.tool_input.file_path } : undefined,
        message: ev.message
      }),
      signal: ctrl.signal
    });
  } catch { /* Amind er av — helt greit */ }
  process.exit(0);
});

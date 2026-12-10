// Legger Maideon-hooken inn i ~/.claude/settings.json, så alle Claude Code-øktene dine vises i verdenen.
// Tar backup først. Kjør: npm run hooks:install   ·   Fjern: npm run hooks:install -- --remove
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT } from '../lib/store.mjs';

const file = path.join(os.homedir(), '.claude', 'settings.json');
const remove = process.argv.includes('--remove');
const hookPath = path.join(ROOT, 'hooks', 'maideon-hook.mjs').replaceAll('\\', '/');
const command = `node "${hookPath}"`;
const EVENTS = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'Notification', 'Stop', 'SessionEnd'];

const settings = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
if (fs.existsSync(file)) fs.copyFileSync(file, file + '.maideon-backup');
settings.hooks ||= {};

for (const ev of EVENTS) {
  const list = (settings.hooks[ev] || []).filter((g) => !(g.hooks || []).some((h) => (h.command?.includes('maideon-hook.mjs') || h.command?.includes('amind-hook.mjs'))));
  if (!remove) list.push({ ...(ev === 'PreToolUse' ? { matcher: '*' } : {}), hooks: [{ type: 'command', command, timeout: 2 }] });
  if (list.length) settings.hooks[ev] = list; else delete settings.hooks[ev];
}
if (!Object.keys(settings.hooks).length) delete settings.hooks;

fs.writeFileSync(file, JSON.stringify(settings, null, 2));
console.log(remove ? 'Maideon-hooken er fjernet.' : 'Maideon-hooken er lagt inn for: ' + EVENTS.join(', '));
console.log('Backup: ' + file + '.maideon-backup');
console.log('Start Claude Code på nytt for at endringen skal gjelde.');

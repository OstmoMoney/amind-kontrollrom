// Amind 2.0 — klienten. Henter alt fra /api/all og lytter på /api/stream.
let D = null;            // siste snapshot
let world = null;        // 3D-verdenen (lastes bare når den trengs)
let selected = null;     // valgt agent i verdenen
const seenInbox = new Set();
const filters = { cat: 'alle', verdict: 'alle', cost: 'alle', q: '' };

const VIEWS = [
  ['verden', 'Verden'],
  ['loype', 'Løype'],
  ['innboks', 'Innboks'],
  ['prosjekter', 'Prosjekter'],
  ['standarder', 'Standarder'],
  ['agenter', 'Agenter'],
  ['verktoy', 'Verktøykasse'],
  ['modeller', 'Modeller'],
  ['design', 'Design'],
  ['usikkert', 'Usikkert / lenker'],
  ['wiki', 'Wiki'],
  ['oppsett', 'Oppsett']
];
const VERDICT = { bruk: 'Bruk', prøv: 'Prøv', kanskje: 'Kanskje', dropp: 'Dropp', har: 'Har', usikker: 'Usikker', 'finn-lenke': 'Finn lenke', oppsett: 'Oppsett' };
const STATUS = { idle: 'sover', working: 'jobber', needs_human: 'trenger deg', error: 'feil' };
const COST = { gratis: 'Gratis', delvis: 'Delvis', betalt: 'Betalt' };

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = (iso) => {
  if (!iso) return 'aldri';
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return 'nå';
  if (m < 60) return m + ' min siden';
  if (m < 1440) return Math.round(m / 60) + ' t siden';
  return Math.round(m / 1440) + ' d siden';
};
const usd = (n) => '$' + (n || 0).toFixed(2);
const schedule = (s) => !s || s === 'manual' ? 'Når du ber om det'
  : s.startsWith('daily') ? 'Hver dag ' + s.split(' ')[1]
  : 'Hver ' + ({ mon: 'mandag', tue: 'tirsdag', wed: 'onsdag', thu: 'torsdag', fri: 'fredag', sat: 'lørdag', sun: 'søndag' }[s.split(' ')[1]]) + ' ' + s.split(' ')[2];
const modelName = (id) => D?.models?.models?.find((m) => m.id === id)?.name || id;

function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, ms);
}

async function api(path, body) {
  const res = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Noe gikk galt');
  return data;
}

// ---------- Data ----------
async function refresh() {
  D = await api('/api/all');
  notifyNewQuestions();
  notifyFinishedRuns();
  renderNav();
  updateWorld();
  const typing = document.activeElement?.matches('textarea, input[type="text"], input[type="search"]');
  if (!typing) render();
}

let pending = null;
function connect() {
  const es = new EventSource('/api/stream');
  es.onmessage = () => { clearTimeout(pending); pending = setTimeout(refresh, 250); };
}

function notifyNewQuestions() {
  for (const q of D.inbox.filter((x) => x.status === 'open')) {
    if (seenInbox.has(q.id)) continue;
    const first = seenInbox.size === 0 && !notifyNewQuestions.ready;
    seenInbox.add(q.id);
    if (first) continue;
    const who = agentName(q.agentId);
    toast(who + ' trenger deg');
    if ('Notification' in window && Notification.permission === 'granted') new Notification(who + ' trenger deg', { body: q.question });
  }
  notifyNewQuestions.ready = true;
}

// Så du faktisk ser hva som skjedde når en agent blir ferdig (ikke bare «la seg og sov»).
const seenRuns = new Set();
function notifyFinishedRuns() {
  const RES = { ok: '✓ ferdig', error: '✕ feil', needs_human: '❔ trenger deg' };
  for (const r of (D.runs || [])) {
    if (seenRuns.has(r.id)) continue;
    const first = seenRuns.size === 0 && !notifyFinishedRuns.ready;
    seenRuns.add(r.id);
    if (first) continue;
    const who = agentName(r.agentId);
    const msg = `${who}: ${RES[r.status] || r.status} — ${r.summary || ''}`;
    toast(msg.slice(0, 180), r.status === 'ok' ? 6000 : 9000);
    if (r.status !== 'ok' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(`${who} — ${RES[r.status] || r.status}`, { body: (r.summary || '').slice(0, 180) });
    }
  }
  notifyFinishedRuns.ready = true;
}

function agentName(id) {
  return D.agents.find((a) => a.id === id)?.name || D.sessions.find((s) => s.id === id)?.name || id || 'Amind';
}

// ---------- Navigasjon ----------
function current() { return (location.hash.slice(1) || 'verden').split('/')[0]; }

function renderNav() {
  const open = D.inbox.filter((q) => q.status === 'open').length;
  const working = D.agents.filter((a) => a.state.status === 'working').length + D.sessions.filter((s) => s.status === 'working').length;
  const waiting = (D.projects || []).filter((p) => (p.pipeline?.steps || []).some((s) => s.state === 'blocked')).length;
  const counts = { loype: waiting, innboks: open, agenter: working, verktoy: D.tools.length, usikkert: D.uncertain.length };
  $('#nav').innerHTML = VIEWS.map(([id, label]) => {
    const c = counts[id];
    const hot = (id === 'innboks' && open > 0) || (id === 'loype' && waiting > 0);
    return `<a href="#${id}" class="${current() === id ? 'on' : ''}">${label}${c ? `<span class="count ${hot ? 'hot' : ''}">${c}</span>` : ''}</a>`;
  }).join('');
  const cost = D.agents.reduce((s, a) => s + (a.state.totalCost || 0), 0);
  $('#navFoot').innerHTML = `<div><b>${working}</b> jobber · <b>${open}</b> spørsmål</div><div>Anslått agentkost: <b>${usd(cost)}</b></div><div>E-post: <b>${D.mail.loggedIn ? 'koblet til' : 'ikke satt opp'}</b></div>`;
}

function render() {
  const v = current();
  $('#view-verden').hidden = v !== 'verden';
  $('#view-content').hidden = v === 'verden';
  if (v === 'verden') return renderWorld();
  const fn = { loype: vPipeline, innboks: vInbox, prosjekter: vProjects, standarder: vStandards, agenter: vAgents, verktoy: vTools, modeller: vModels, design: vDesign, usikkert: vUncertain, wiki: vWiki, oppsett: vSetup }[v] || vInbox;
  const out = fn();
  if (out instanceof Promise) out.then((html) => { $('#view-content').innerHTML = html; });
  else $('#view-content').innerHTML = out;
  drawQrs();
}

// ---------- Verden ----------
function worldEntities() {
  const agents = D.agents.filter((a) => a.enabled || a.state.status !== 'idle').map((a) => ({
    id: a.id, name: a.name, color: a.color, station: a.station, status: a.state.status, activity: a.state.activity, model: a.model
  }));
  const sessions = D.sessions.map((s) => ({ id: s.id, name: s.name, color: hashColor(s.id), station: 'terminal', status: s.status, activity: s.activity, model: s.model, guest: true }));
  return [...agents, ...sessions];
}

function hashColor(s) {
  let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h}, 70%, 62%)`; // komma-syntaks: Three.js forstår ikke den nye CSS-formen
}

// Lages bare én gang. Uten denne vakta kunne to oppdateringer som kom samtidig
// lage to verdener oppå hverandre: doble navneskilt og dobbelt så mye tegning.
let worldLoading = null;
async function renderWorld() {
  if (!world) {
    worldLoading ||= import('/world.js')
      .then((mod) => { world = mod.createWorld($('#world'), { onSelect: (id) => { selected = id; renderPanel(); } }); })
      .catch((e) => {
        $('#world').innerHTML = `<div class="empty" style="margin:120px auto;max-width:420px">3D-verdenen kunne ikke lastes (${esc(e.message)}). Den henter Three.js fra nettet — sjekk nettforbindelsen.</div>`;
      });
    await worldLoading;
  }
  updateWorld();
  renderPanel();
  renderStdPanel();
}

// Kamera-hjelp: skjul med × og husk valget.
(() => {
  const help = document.getElementById('camHelp');
  const x = document.getElementById('camHelpX');
  if (!help || !x) return;
  if (localStorage.getItem('camHelpHidden') === '1') help.classList.add('hidden');
  x.addEventListener('click', () => { help.classList.add('hidden'); localStorage.setItem('camHelpHidden', '1'); });
})();

function updateWorld() {
  if (!D) return;
  const ents = worldEntities();
  world?.update(ents);
  world?.setProjects((D.projects || []).map((p) => ({ id: p.id, name: p.name, color: p.color })));
  const working = ents.filter((e) => e.status === 'working');
  const human = ents.filter((e) => e.status === 'needs_human');
  $('#hudTitle').textContent = human.length ? `${human.length} trenger deg` : working.length ? `${working.length} jobber` : 'Alle sover';
  $('#hudAgents').innerHTML = ents.map((e) => `
    <div class="hud-agent" data-action="select" data-id="${esc(e.id)}">
      <i class="dot ${e.status}"></i><span>${esc(e.name)}</span>
      ${e.status === 'working' && e.model ? `<span class="mdl">${esc(modelName(e.model))}</span>` : ''}
      ${e.activity && e.status !== 'idle' ? `<span class="act">${esc(e.activity)}</span>` : ''}
    </div>`).join('');
  const last = D.events[0];
  $('#ticker').innerHTML = last ? `<b>${esc(ago(last.at))}</b> · ${esc(last.text)}` : 'Ingenting har skjedd ennå. Klikk en agent og trykk «Kjør».';
}

function renderPanel() {
  const p = $('#agentPanel');
  renderStdPanel();
  if (!selected || current() !== 'verden') { p.hidden = true; return; }
  const a = D.agents.find((x) => x.id === selected);
  const s = D.sessions.find((x) => x.id === selected);
  if (!a && !s) { p.hidden = true; return; }
  p.hidden = false;
  if (s) {
    p.innerHTML = `<button class="btn sm ghost close" data-action="close-panel">✕</button>
      <div class="kicker">Din Claude Code-økt</div><h3 style="margin:4px 0 8px">${esc(s.name)}</h3>
      <div class="row"><span class="pill ${s.status}">${STATUS[s.status] || s.status}</span>${s.model ? `<span class="pill">${esc(modelName(s.model))}</span>` : ''}</div>
      <p class="muted">${esc(s.activity || '')}</p><p class="muted" style="font:12px var(--mono)">${esc(s.cwd || '')}</p>`;
    return;
  }
  p.innerHTML = `<button class="btn sm ghost close" data-action="close-panel">✕</button>${agentCard(a, true)}`;
}

// ---------- Agenter ----------
function agentCard(a, inPanel = false) {
  const st = a.state;
  const g = D.grants?.[a.id];
  const runs = D.runs.filter((r) => r.agentId === a.id).slice(0, inPanel ? 4 : 3);
  return `
    <div class="row" style="gap:10px"><span class="swatch" style="background:${esc(a.color)}"></span><h3>${esc(a.name)}</h3>
      <span class="pill ${st.status}">${STATUS[st.status] || st.status}</span>${a.enabled ? '' : '<span class="pill">av</span>'}${g ? `<span class="pill grant" title="Amind har gitt ${esc(a.name)} lov til å handle uten å spørre${g.level === 'full' ? ' — også penger/uopprettelig' : ''}. Satt ${esc(ago(g.at))}.">🔓 Amind-tillatelse${g.level === 'full' ? ' (full)' : ''}</span>` : ''}</div>
    <p style="color:var(--fg-3);margin:8px 0">${esc(a.role)}</p>
    <div class="row" style="font:12px var(--mono);color:var(--fg-4);gap:14px">
      <span>${esc(modelName(a.model))}</span><span>${esc(schedule(a.schedule))}</span>
      <span>${st.runs || 0} kjøringer · ${usd(st.totalCost)}</span>
    </div>
    ${st.status === 'working' ? `<p style="color:var(--warn);font:12px var(--mono);margin:10px 0 0">▸ ${esc(st.activity || 'jobber …')}</p>` : ''}
    ${st.lastSummary ? `<p style="margin:10px 0 0"><span class="label">Sist (${esc(ago(st.lastRunAt))})</span><br>${esc(st.lastSummary)}</p>` : ''}
    <div style="margin-top:12px">
      <textarea id="task-${a.id}" placeholder="Valgfritt: gi en ekstra oppgave …" style="min-height:50px"></textarea>
      <div class="row" style="margin-top:8px">
        ${st.running ? `<button class="btn" data-action="stop" data-id="${a.id}">Stopp</button>`
          : `<button class="btn primary" data-action="run" data-id="${a.id}" ${a.enabled ? '' : 'disabled'}>Kjør nå</button>`}
        <button class="btn ghost" data-action="toggle" data-id="${a.id}">${a.enabled ? 'Slå av' : 'Slå på'}</button>
        ${g ? `<button class="btn ghost" data-action="ungrant" data-id="${a.id}">Trekk Amind-tillatelse</button>` : ''}
      </div>
      ${g ? `<p class="muted" style="font:12px var(--mono);margin:8px 0 0">🔓 Amind sa ja ${esc(ago(g.at))} — ${esc(a.name)} handler uten å spørre${g.level === 'full' ? ', også penger/uopprettelig' : ' (penger spør den fortsatt om)'}.</p>` : ''}
    </div>
    ${runs.length ? `<ul class="list-plain" style="margin-top:12px">${runs.map((r) => `<li><span class="pill ${r.status === 'ok' ? 'ok' : r.status}">${esc(r.status)}</span> <span class="muted" style="font:12px var(--mono)">${esc(ago(r.at))} · ${usd(r.cost)} · ${Math.round(r.durationMs / 1000)} s</span><br>${esc(r.summary)}</li>`).join('')}</ul>` : ''}`;
}

function vAgents() {
  return `<div class="kicker">Agenter</div><h1>Agentene dine</h1>
    <p class="lead">Hver agent er en hodeløs Claude Code-økt med fast modell, faste verktøy og egen minnestrøm. De lever bare mens de jobber. Planlagte agenter kjører når Amind er åpen — for 24/7, se Oppsett.</p>
    <div class="grid">${D.agents.map((a) => `<div class="card">${agentCard(a)}</div>`).join('')}</div>
    <h2>Siste hendelser</h2>
    ${D.events.length ? `<ul class="list-plain">${D.events.slice(0, 30).map((e) => `<li><span class="muted" style="font:12px var(--mono)">${esc(ago(e.at))}</span> · ${esc(e.text)}</li>`).join('')}</ul>` : '<div class="empty">Ingen hendelser ennå.</div>'}`;
}

// ---------- Innboks ----------
function vInbox() {
  const open = D.inbox.filter((q) => q.status === 'open');
  const done = D.inbox.filter((q) => q.status !== 'open').slice(0, 15);
  return `<div class="kicker">Human in the loop</div><h1>Innboks</h1>
    <p class="lead">Når en agent trenger en avgjørelse, havner spørsmålet her (og på e-post hvis det er satt opp). Svaret ditt følger med neste gang agenten kjører.</p>
    ${askBox('ask-inbox')}
    ${open.length ? open.map((q) => `
      <div class="card" style="margin-bottom:12px">
        <div class="row between"><span class="label">${esc(agentName(q.agentId))} · ${esc(ago(q.at))}</span><span class="pill needs_human">venter</span></div>
        <h3 style="margin:8px 0">${esc(q.question)}</h3>
        ${q.context ? `<p class="muted" style="margin:0 0 10px">${esc(q.context)}</p>` : ''}
        <textarea id="ans-${q.id}" placeholder="Svaret ditt …"></textarea>
        <div class="row" style="margin-top:8px">
          <button class="btn primary" data-action="answer" data-id="${q.id}" data-rerun="1">Svar og kjør agenten igjen</button>
          <button class="btn" data-action="answer" data-id="${q.id}">Bare svar</button>
          <button class="btn ghost" data-action="dismiss" data-id="${q.id}">Avvis</button>
        </div>
      </div>`).join('') : '<div class="empty">Ingen spørsmål venter. Agentene klarer seg.</div>'}
    ${done.length ? `<h2>Besvart</h2><ul class="list-plain">${done.map((q) => `<li><span class="label">${esc(agentName(q.agentId))}</span><br>${esc(q.question)}<br><span class="muted">→ ${esc(q.answer || '(avvist)')}</span></li>`).join('')}</ul>` : ''}`;
}

// ---------- Standarder ----------
// Ting agentene alltid passer på ved prosjektene: testing, Cloudflare, BLA, ISO, MiroFish.
const STD_STATUS = {
  ok: { label: 'På plass', cls: 'ok', dot: '●' },
  delvis: { label: 'Delvis', cls: 'delvis', dot: '◐' },
  mangler: { label: 'Mangler', cls: 'mangler', dot: '○' },
  na: { label: 'Ikke relevant', cls: 'na', dot: '–' },
  ukjent: { label: 'Ikke sjekket', cls: 'ukjent', dot: '·' }
};
// Status for én standard på ett prosjekt: prosjektet kan si «na», ellers teller siste sjekk.
function stdCell(project, std) {
  const applies = project.standards?.[std.id];
  if (applies === 'na') return { ...STD_STATUS.na, note: 'Gjelder ikke dette prosjektet' };
  const live = D.standardsState?.[project.id]?.[std.id];
  if (!live) return { ...STD_STATUS.ukjent, note: '' };
  return { ...(STD_STATUS[live.status] || STD_STATUS.ukjent), note: live.note, at: live.at, by: live.by };
}
const stdApplies = (p, std) => p.standards?.[std.id] !== 'na';

// Standardene sortert og gruppert (byggefaser først, så de faste).
function stdGroups() {
  const stds = [...(D.standards || [])].sort((a, b) => (a.order || 99) - (b.order || 99));
  const groups = [];
  for (const s of stds) {
    const g = s.group || 'Standarder';
    let grp = groups.find((x) => x.name === g);
    if (!grp) groups.push(grp = { name: g, items: [] });
    grp.items.push(s);
  }
  return groups;
}

function vStandards() {
  const groups = stdGroups();
  const projects = D.projects || [];
  const row = (s) => `<tr>
    <td class="std-name"><span class="std-ic" style="color:${esc(s.color)}">${esc(s.icon)}</span> ${esc(s.name)}</td>
    ${projects.map((p) => { const c = stdCell(p, s); return `<td><span class="std-badge ${c.cls}" title="${esc(c.note || '')}">${c.dot} ${c.label}</span></td>`; }).join('')}
  </tr>`;
  const card = (s) => `<div class="card" style="--c:${esc(s.color)};margin-top:14px">
    <div class="row"><span class="std-ic" style="color:${esc(s.color)};font-size:22px">${esc(s.icon)}</span><h3 style="font-size:19px;margin:0">${esc(s.name)}</h3>
      ${s.link ? `<a class="chip" href="${esc(s.link)}" target="_blank" rel="noopener">lenke ↗</a>` : ''}</div>
    <p style="color:var(--fg-2);margin:10px 0 4px"><b>${esc(s.short)}</b></p>
    <p style="margin:4px 0">${esc(s.what)}</p>
    <p class="muted" style="margin:4px 0"><b>Slik:</b> ${esc(s.how)}</p>
    ${s.note ? `<p class="warnline">⚠ ${esc(s.note)}</p>` : ''}
    <div class="row" style="margin-top:8px">${projects.filter((p) => stdApplies(p, s)).map((p) => { const c = stdCell(p, s); return `<span class="std-badge ${c.cls}">${esc(p.name)}: ${c.label}</span>`; }).join('') || '<span class="muted">Ingen prosjekter bruker denne ennå.</span>'}</div>
  </div>`;
  return `<div class="kicker">Alltid, ved hvert prosjekt</div><h1>Standarder</h1>
    <p class="lead">Byggefasene er rekkefølgen hvert prosjekt går gjennom (validér → PRD → UI → MVP → lansering). De faste gjelder alltid for sikkerhet og kvalitet. Standardvakten setter status. Rediger i <code>data/standards.json</code> og per prosjekt i <code>data/projects.json</code>.</p>
    ${groups.map((g) => `<h2 style="margin-top:22px">${esc(g.name)}</h2>
      <div class="card" style="overflow:auto;padding:0">
        <table class="std-table">
          <thead><tr><th>Standard</th>${projects.map((p) => `<th><span class="swatch" style="background:${esc(p.color)}"></span> ${esc(p.name)}</th>`).join('')}</tr></thead>
          <tbody>${g.items.map(row).join('')}</tbody>
        </table>
      </div>
      ${g.items.map(card).join('')}`).join('')}`;
}

// Oversikt til høyre i Verden — det Trym ba om: standard-malen + hva som mangler
// før prosjektet er klart for publisering, for ett valgt prosjekt (feks Buzzed).
let stdFocus = null; // prosjekt-id panelet viser; null = første aktive prosjekt
function stdFocusProject(projects) {
  if (stdFocus) { const p = projects.find((x) => x.id === stdFocus); if (p) return p; }
  return projects.find((p) => p.status !== 'planlagt' && p.path) || projects[0] || null;
}
function renderStdPanel() {
  const el = $('#stdPanel');
  if (!el) return;
  // Bare med prosjekter som faktisk har standarder satt opp.
  const projects = (D.projects || []).filter((p) => p.standards && Object.keys(p.standards).length);
  const p = stdFocusProject(projects);
  if (current() !== 'verden' || selected || !p) { el.hidden = true; return; }
  el.hidden = false;
  const groups = stdGroups();
  const note = D.projectNotes?.[p.id];
  const missing = (note?.missing?.length ? note.missing : p.missing) || [];
  const applicable = (D.standards || []).filter((s) => stdApplies(p, s));
  const remaining = applicable.filter((s) => stdCell(p, s).cls !== 'ok');
  const ready = !remaining.length && !missing.length;
  // «Klar for testing» = alt kjerne-klart, bare paywall/lansering (konto + betaling) gjenstår.
  const LAUNCHY = new Set(['launch', 'launch-prep']);
  const coreRemaining = applicable.filter((s) => !LAUNCHY.has(s.id) && stdCell(p, s).cls !== 'ok');
  const readyForTest = !coreRemaining.length && !ready;
  const phases = applicable.filter((s) => s.group === 'Byggefaser').sort((a, b) => (a.order || 99) - (b.order || 99));

  const stdRow = (s) => { const c = stdCell(p, s); return `<div class="std-item">
    <span class="std-ic" style="color:${esc(s.color)}">${esc(s.icon)}</span>
    <span class="std-item-nm" title="${esc(s.short)}">${esc(s.name)}</span>
    <span class="std-badge ${c.cls}" title="${esc(c.note || '')}">${c.dot}</span>
  </div>`; };
  const tabs = projects.length > 1
    ? `<div class="std-tabs">${projects.map((x) => `<button class="chip ${x.id === p.id ? 'on' : ''}" data-action="std-focus" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div>`
    : '';

  el.innerHTML = `<div class="label">Standarder <span class="muted">· ${esc(p.name)}</span></div>
    ${tabs}
    <div class="std-phases">${phases.map((s) => { const c = stdCell(p, s); return `<span class="std-phase ${c.cls}" title="${esc(s.name)}: ${esc(c.label)}">${esc(s.name)}</span>`; }).join('<i class="std-arrow">›</i>')}</div>
    <div class="std-ready ${ready ? 'ok' : readyForTest ? 'test' : 'wait'}">
      <div class="row between"><b>${ready ? 'Klar for publisering' : readyForTest ? 'Klar for testing' : 'Under arbeid'}</b><span class="pill ${ready || readyForTest ? 'ok' : 'warn'}">${p.progress} %</span></div>
      ${readyForTest ? '<p class="muted" style="margin:6px 0 0">Kjerna er klar — bare paywall/lansering (konto + betaling) gjenstår. Du kan teste nå.</p>' : ''}
      ${missing.length ? `<div class="label" style="margin-top:8px">Mangler</div><ul class="std-miss">${missing.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
      ${remaining.length ? `<div class="label" style="margin-top:8px">Standarder som gjenstår</div><ul class="std-miss">${remaining.map((s) => { const c = stdCell(p, s); return `<li><span class="std-ic" style="color:${esc(s.color)}">${esc(s.icon)}</span> ${esc(s.name)} <span class="muted">— ${esc(c.label.toLowerCase())}</span></li>`; }).join('')}</ul>` : ''}
      ${ready ? '<p class="muted" style="margin:8px 0 0">Alt på plass. Kjør en siste test før innsending.</p>' : ''}
      ${(readyForTest || ready) ? `<button class="btn primary sm" data-action="testpack" data-id="${esc(p.id)}" style="margin-top:10px">Lag test-mappe + start</button>` : ''}
    </div>
    <div class="std-list">
      ${groups.map((g) => { const items = g.items.filter((s) => stdApplies(p, s)); return items.length ? `<div class="std-mini-group">${esc(g.name)}</div>${items.map(stdRow).join('')}` : ''; }).join('')}
    </div>
    <a class="std-mini-link" href="#standarder">Full oversikt →</a>`;
}

// Ett sted å skrive når du ikke vet hvem som skal gjøre noe. Resepsjonisten fordeler.
function askBox(id) {
  return `<div class="card ask-box" style="margin-bottom:18px">
    <div class="label">Ny oppgave — vet ikke hvem?</div>
    <textarea id="${id}" rows="2" placeholder="Skriv hva som skal gjøres, eller lim inn en feilmelding …"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn primary" data-action="ask" data-id="${id}">Send til Resepsjonisten</button>
    <span class="muted" style="font-size:13px">Hun velger riktig agent og sender den videre.</span></div>
    <p class="muted" style="font-size:12px;margin:8px 0 0">Tips: skriv «du kan få tillatelse av amind» så slutter agenten å stoppe for å spørre om lov. «full tillatelse av amind» dekker også penger.</p>
  </div>`;
}

// ---------- Løype (kontroll-plan) ----------
// Det Trym ba om: for hvert prosjekt — hvor i løypa man er, hva som er neste steg,
// og hvem som må gjøre det (Amind / du / betal). Doctoren leser ekte status, Driveren
// tar neste trygge steg. Stopper alltid ved første betal-sperre. Spec: §2b/§2c/§7.
const PROVIDERS = {
  github: { name: 'GitHub', for: 'Kode + repo' },
  cloudflare: { name: 'Cloudflare', for: 'Server · database · lager' },
  posthog: { name: 'PostHog', for: 'Brukeranalyse' },
  expo: { name: 'Expo/EAS', for: 'App-bygg (gratis kø)' },
  stripe: { name: 'Stripe', for: 'Betaling (paywall)' },
  revenuecat: { name: 'RevenueCat', for: 'Kjøp i app' },
  'apple-developer': { name: 'Apple Developer', for: 'App Store · $99/år' },
  'google-play': { name: 'Google Play', for: 'Play Store · $25' },
  vercel: { name: 'Vercel', for: 'Alternativ hosting' }
};
// auto = Amind gjør det selv · trym = din tur (gratis: vilkår/innlogging) · pay = koster penger
const WHO = {
  auto: { t: 'Amind gjør det', cls: 'auto', verb: 'Amind kan ta dette' },
  trym: { t: 'Din tur', cls: 'trym', verb: 'Din tur — gratis, men du må gjøre det' },
  pay:  { t: 'Koster penger', cls: 'pay', verb: 'Her må du betale' }
};
const STEP_STATE = { done: 'ferdig', doing: 'pågår', blocked: 'venter på deg', pending: 'ikke begynt', missing: 'mangler' };

// Slå sammen malen (tittel + hvem) med prosjektets levende steg (tilstand + notat).
function mergedSteps(p) {
  const tpl = D.pipelines?.[p.pipeline?.template];
  const tsteps = tpl?.steps || [];
  return (p.pipeline?.steps || []).map((s) => {
    const t = tsteps.find((x) => x.id === s.id) || {};
    return { ...t, ...s, who: s.gate || t.gate || t.who || 'auto' };
  });
}
function stepClass(s) {
  if (s.state === 'done') return 'done';
  if (s.state === 'doing') return 'doing';
  const base = WHO[s.who]?.cls || 'auto';
  return s.state === 'blocked' ? base + ' blocked' : base;
}

function connStrip() {
  const provs = D.connections?.providers || {};
  const order = ['github', 'cloudflare', 'posthog', 'expo', 'stripe', 'revenuecat', 'apple-developer', 'google-play'];
  const chips = order.filter((k) => provs[k]).map((k) => {
    const c = provs[k]; const meta = PROVIDERS[k] || { name: k, for: '' };
    const linked = c.state === 'linked';
    const r2off = k === 'cloudflare' && c.features?.r2 === 'disabled';
    return `<span class="conn ${linked ? 'on' : 'off'}" title="${esc(meta.for)}${c.account ? ' · ' + esc(c.account) : ''}">
      <i class="conn-dot"></i>${esc(meta.name)}${r2off ? ' <b class="conn-warn">R2 av</b>' : ''}</span>`;
  }).join('');
  return `<div class="conn-strip">
    <span class="label">Kontoer</span>${chips}
    <button class="btn sm ghost conn-doc" data-action="doctor">↻ Sjekk ekte status</button>
    <span class="muted" style="font:11px var(--mono)">oppdatert ${esc(D.connections?.updatedAt || '–')}</span>
  </div>`;
}

function pipelineCard(p) {
  const steps = mergedSteps(p);
  if (!steps.length) return '';
  const here = p.pipeline.youAreHere;
  const readyAt = p.pipeline.readyAt;
  const next = steps.find((s) => s.state !== 'done');
  const blocked = steps.find((s) => s.state === 'blocked');
  const inInbox = next && (D.inbox || []).some((q) => q.status === 'open' && q.projectId === p.id && q.step === next.id);
  const readyDone = steps.filter((s) => s.n <= readyAt && s.state === 'done').length;
  const allReady = steps.filter((s) => s.n <= readyAt).every((s) => s.state === 'done');

  // Steg-rail: nummererte noder, hårstrek imellom, 🏁 ved readyAt.
  const rail = steps.map((s) => {
    const cls = stepClass(s);
    const tip = `${s.n}. ${esc(s.title || s.id)} — ${STEP_STATE[s.state] || s.state}${s.who !== 'auto' ? ' (' + WHO[s.who].t.toLowerCase() + ')' : ''}${s.note ? ' · ' + esc(s.note) : ''}`;
    const node = `<span class="lp-node ${cls} ${s.n === here ? 'here' : ''}" title="${tip}"><i>${s.state === 'done' ? '✓' : s.n}</i></span>`;
    return s.n === readyAt ? node + `<span class="lp-flag" title="Klar til publisering her. Alt etter dette koster penger.">🏁</span>` : node;
  }).join('');

  // Fremhevet: hva er neste, og hvem må gjøre det.
  let callout;
  if (!next) {
    callout = `<div class="lp-next done"><b>🎉 Lansert</b><p>Hele løypa er gått.</p></div>`;
  } else {
    const w = WHO[next.who];
    callout = `<div class="lp-next ${w.cls}">
      <div class="row between"><span class="label">Neste steg${inInbox ? ' · i innboksen' : ''}</span><span class="pill ${w.cls === 'auto' ? 'ok' : w.cls === 'trym' ? 'warn' : 'bad'}">${esc(w.t)}</span></div>
      <h4>${next.n}. ${esc(next.title || next.id)}</h4>
      <p class="muted">${esc(w.verb)}.${next.note ? ' ' + esc(next.note) : ''}</p>
    </div>`;
  }

  return `<div class="card lp-card" style="--c:${esc(p.color)}">
    <div class="row between">
      <div class="row"><span class="swatch" style="background:${esc(p.color)}"></span><h3 style="font-size:19px">${esc(p.name)}</h3><span class="pill">${esc(p.kind)}</span></div>
      <span class="pill ${allReady ? 'ok' : 'warn'}">${allReady ? 'Klar til publisering' : `${readyDone}/${readyAt} til klar`}</span>
    </div>
    <p class="muted" style="margin:6px 0 12px">${esc(D.pipelines?.[p.pipeline.template]?.label || p.pipeline.template)}</p>
    <div class="lp-rail">${rail}</div>
    ${callout}
    <div class="row" style="margin-top:12px">
      <button class="btn primary sm" data-action="driver" data-id="${esc(p.id)}">▶ Kjør driveren</button>
      <button class="btn sm" data-action="doctor-one" data-id="${esc(p.id)}">↻ Doctor (sjekk dette)</button>
      <a class="btn ghost sm" href="#prosjekter">Detaljer →</a>
    </div>
    ${next && next.state === 'blocked' ? `<p class="lp-wait">⏸ Står stille til du gjør «${esc(next.title || next.id)}».</p>` : blocked ? `<p class="lp-wait">⏸ Lenger fram venter «${esc(blocked.title || blocked.id)}» på deg.</p>` : ''}
  </div>`;
}

function vPipeline() {
  const projects = (D.projects || []).filter((p) => p.pipeline);
  return `<div class="kicker">Kontroll-plan</div><h1>Løypa</h1>
    <p class="lead">Hvert prosjekt går samme løype fra idé til lansering. Fargene sier hvem: <span class="lp-key auto">grønt = Amind</span> <span class="lp-key trym">gult = din tur</span> <span class="lp-key pay">rødt = koster penger</span>. Alt stopper ved 🏁 — der er alt klart, og bare betaling gjenstår. Doctoren leser ekte status; Driveren tar neste trygge steg.</p>
    ${connStrip()}
    ${projects.length ? `<div class="grid lp-grid">${projects.map(pipelineCard).join('')}</div>` : '<div class="empty">Ingen prosjekter med løype ennå.</div>'}`;
}

// ---------- Prosjekter ----------
function vProjects() {
  return `<div class="kicker">Prosjekter</div><h1>Hvor slapp jeg?</h1>
    <p class="lead">Ett kort per prosjekt: status, hva som mangler og hva agentene sist fant. Flere prosjekter legges til i <code>data/projects.json</code>.</p>
    ${D.projects.map((p) => {
      const note = D.projectNotes[p.id];
      const missing = note?.missing?.length ? note.missing : p.missing;
      const tools = p.tools.map((id) => D.tools.find((t) => t.id === id)).filter(Boolean);
      const agents = D.agents.filter((a) => a.project === p.id);
      return `<div class="card" style="--c:${esc(p.color)}">
        <div class="row between"><div class="row"><span class="swatch" style="background:${esc(p.color)}"></span><h3 style="font-size:20px">${esc(p.name)}</h3><span class="pill">${esc(p.kind)}</span></div>
          <span class="pill ok">${esc(p.status)} · ${p.progress} %</span></div>
        <p style="color:var(--fg-3)">${esc(p.tagline)}</p>
        <div class="bar"><i style="width:${p.progress}%"></i></div>
        <p>${esc(p.summary)}</p>
        <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:14px">
          <div><div class="label">Neste steg</div><p style="margin:6px 0">${esc(note?.next || p.next)}</p>
            ${note ? `<p class="muted" style="font:12px var(--mono)">Oppdatert av ${esc(note.by)} ${esc(ago(note.at))}</p>` : '<p class="muted" style="font:12px var(--mono)">Kjør Vokteren for å finne ut hvor du slapp.</p>'}</div>
          <div><div class="label">Mangler</div><ul style="margin:6px 0;padding-left:18px">${missing.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>
        </div>
        ${p.dev ? devBox(p) : ''}
        <div class="label" style="margin-top:14px">Standarder</div>
        <div class="row" style="margin-top:6px">${(D.standards || []).map((s) => { const c = stdCell(p, s); return `<a class="std-badge ${c.cls}" href="#standarder" title="${esc(s.short)}${c.note ? ' — ' + esc(c.note) : ''}"><span class="std-ic" style="color:${esc(s.color)}">${esc(s.icon)}</span> ${esc(s.name.split(' ')[0].replace('—',''))}: ${c.label}</a>`; }).join('')}</div>
        <div class="label" style="margin-top:14px">Agenter</div>
        <div class="row" style="margin-top:6px">${agents.map((a) => `<span class="pill ${a.state.status}">${esc(a.name)} · ${STATUS[a.state.status]}</span>`).join('')}</div>
        <div class="label" style="margin-top:14px">Verktøy for prosjektet</div>
        <div class="row" style="margin-top:6px">${tools.map((t) => `<a class="chip" href="#verktoy" data-action="find-tool" data-q="${esc(t.name)}">${esc(t.name)}</a>`).join('')}</div>
        <p class="muted" style="font:12px var(--mono);margin-top:14px">${esc(p.path)} · ${esc(p.stack.join(' · '))}</p>
      </div>`;
    }).join('')}`;
}

// Test på mobilen: Expo bak en Cloudflare-tunnel, med QR-kode for Expo Go.
const DEV_TEXT = { off: 'Av', tunnel: 'Åpner tunnel …', starting: 'Starter Expo …', ready: 'Klar — skann koden', error: 'Feil' };
function devBox(p) {
  const d = D.dev?.[p.id] || { status: 'off' };
  const on = d.status !== 'off';
  return `<div class="dev-box">
    <div class="row between">
      <div><div class="label">Test på mobilen</div>
        <p style="margin:6px 0">${esc(DEV_TEXT[d.status] || d.status)}${d.error ? ` — ${esc(d.error)}` : ''}</p></div>
      ${on && d.status !== 'error'
        ? `<button class="btn" data-action="dev-stop" data-id="${p.id}">Stopp Expo</button>`
        : `<button class="btn primary" data-action="dev-start" data-id="${p.id}">Start Expo</button>`}
    </div>
    ${d.status === 'ready' ? `<div class="dev-qr"><div class="qr" data-qr="${esc(d.url)}"></div>
      <div class="stack"><p style="margin:0">Åpne kameraet (iPhone) eller Expo Go (Android) og skann.</p>
      <code>${esc(d.url)}</code>
      <p class="muted" style="margin:0;font-size:12px">Fungerer fra hvor som helst, også mobildata. Første lasting tar litt tid.</p></div></div>` : ''}
    ${on && d.log?.length ? `<details style="margin-top:8px" ${devLogOpen ? 'open' : ''} ontoggle="devLogOpen = this.open"><summary class="muted" style="font:12px var(--mono);cursor:pointer">Logg</summary><pre class="dev-log">${esc(d.log.join('\n'))}</pre></details>` : ''}
  </div>`;
}

let qrLib = null;
window.devLogOpen = false; // husker om loggen er åpen mellom oppdateringer
async function drawQrs() {
  const els = [...document.querySelectorAll('[data-qr]')].filter((el) => el.dataset.drawn !== el.dataset.qr);
  if (!els.length) return;
  try {
    qrLib ||= (await import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm')).default;
    for (const el of els) {
      const qr = qrLib(0, 'M'); qr.addData(el.dataset.qr); qr.make();
      el.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 3, scalable: true });
      el.dataset.drawn = el.dataset.qr;
    }
  } catch { for (const el of els) el.textContent = 'QR-koden kunne ikke lages (ingen nett?). Bruk adressen ved siden av.'; }
}

// ---------- Verktøykasse ----------
function vTools() {
  const cats = ['alle', ...new Set(D.tools.map((t) => t.cat))];
  const q = filters.q.toLowerCase();
  const list = D.tools.filter((t) =>
    (filters.cat === 'alle' || t.cat === filters.cat) &&
    (filters.verdict === 'alle' || t.verdict === filters.verdict) &&
    (filters.cost === 'alle' || t.cost === filters.cost) &&
    (!q || (t.name + t.what + t.when + t.note).toLowerCase().includes(q)));
  const chips = (key, values, labels = {}) => values.map((v) => `<button class="chip ${filters[key] === v ? 'on' : ''}" data-action="filter" data-key="${key}" data-val="${esc(v)}">${esc(labels[v] || v)}</button>`).join('');
  return `<div class="kicker">Verktøykasse</div><h1>Alle skills og verktøy</h1>
    <p class="lead">Hva det er, når du bruker det, hvordan du installerer det, og om det koster ekstra. Rediger i <code>data/tools.json</code>.</p>
    <input type="search" id="toolSearch" placeholder="Søk …" value="${esc(filters.q)}">
    <div class="row" style="margin-top:12px">${chips('cat', cats)}</div>
    <div class="row" style="margin-top:8px">${chips('verdict', ['alle', 'bruk', 'prøv', 'kanskje', 'har', 'dropp', 'usikker'], VERDICT)}<span style="width:12px"></span>${chips('cost', ['alle', 'gratis', 'delvis', 'betalt'], COST)}</div>
    <p class="muted" style="font:12px var(--mono)">${list.length} av ${D.tools.length}</p>
    <div class="grid">${list.map((t) => `
      <div class="card tool">
        <div class="row between"><h3>${esc(t.name)}</h3><div class="row"><span class="pill ${esc(t.verdict)}">${esc(VERDICT[t.verdict] || t.verdict)}</span><span class="pill ${esc(t.cost)}">${esc(COST[t.cost] || t.cost)}</span></div></div>
        <div class="label" style="margin-top:2px">${esc(t.cat)}</div>
        <p>${esc(t.what)}</p>
        <p class="when"><b>Når:</b> ${esc(t.when)}</p>
        ${t.costNote ? `<p><b>Kost:</b> ${esc(t.costNote)}</p>` : ''}
        ${t.note ? `<p class="note">⚠ ${esc(t.note)}</p>` : ''}
        <div class="install"><span>${esc(t.install)}</span><button data-action="copy" data-text="${esc(t.install)}">kopier</button></div>
        ${t.link ? `<p><a href="${esc(t.link)}" target="_blank" rel="noopener">${esc(t.link.replace(/^https?:\/\//, ''))} ↗</a></p>` : ''}
      </div>`).join('') || '<div class="empty">Ingen treff.</div>'}</div>`;
}

// ---------- Modeller ----------
function vModels() {
  const m = D.models;
  return `<div class="kicker">Modellvalg</div><h1>Hvilken modell til hva</h1>
    <p class="lead">${esc(m.note)}</p>
    <div class="card"><b>Regelen:</b> ${esc(m.rule)}</div>
    <table style="margin-top:18px"><thead><tr><th>Modell</th><th>Pris</th><th>Bruk til</th><th>Unngå</th><th>Agenter</th></tr></thead><tbody>
    ${m.models.map((x) => `<tr><td><b>${esc(x.name)}</b><br><span class="muted" style="font:11px var(--mono)">${esc(x.tier)}</span></td><td style="font-family:var(--mono)">${esc(x.price)}</td>
      <td><ul>${x.use.map((u) => `<li>${esc(u)}</li>`).join('')}</ul></td><td class="muted">${esc(x.avoid)}</td>
      <td>${D.agents.filter((a) => a.model === x.id).map((a) => esc(a.name)).join('<br>') || '<span class="muted">–</span>'}</td></tr>`).join('')}
    </tbody></table>`;
}

// ---------- Design ----------
function vDesign() {
  return `<div class="kicker">Design</div><h1>Designkildene</h1>
    <p class="lead">Arvet fra Amind (DESIGNKILDER.md). Verden-visningen er det eneste nye: retro 3D i lav oppløsning. Resten holder roen.</p>
    <div class="grid">${D.design.map((d) => `<div class="card"><h3>${esc(d.name)}</h3><p style="color:var(--fg-3)">${esc(d.took)}</p>${d.link ? `<a href="${esc(d.link)}" target="_blank" rel="noopener">${esc(d.link.replace(/^https?:\/\//, ''))} ↗</a>` : ''}</div>`).join('')}</div>`;
}

// ---------- Usikkert ----------
function vUncertain() {
  const groups = [['finn-lenke', 'Trenger lenke fra deg'], ['usikker', 'Usikkert — mitt råd'], ['oppsett', 'Trenger oppsett']];
  return `<div class="kicker">Usikkert / mangler lenke</div><h1>Det jeg ikke fant</h1>
    <p class="lead">Send meg lenkene, så legger jeg dem inn i verktøykassa. Lista ligger i <code>data/uncertain.json</code> og i <code>MANGLER-LENKER.md</code>.</p>
    ${groups.map(([type, title]) => {
      const items = D.uncertain.filter((u) => u.type === type);
      if (!items.length) return '';
      return `<h2>${title}</h2><div class="grid">${items.map((u) => `<div class="card">
        <div class="row between"><h3>${esc(u.name)}</h3><span class="pill ${type}">${esc(VERDICT[type])}</span></div>
        <p style="color:var(--fg-3)">${esc(u.found)}</p>
        <p><b>Trenger:</b> ${esc(u.need)}</p>
        ${u.advice ? `<ul style="padding-left:18px;color:var(--fg-2)">${u.advice.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
        ${u.candidates.length ? `<div class="label">Kandidater</div>${u.candidates.map((c) => `<div><a href="${esc(c)}" target="_blank" rel="noopener">${esc(c.replace(/^https?:\/\//, ''))} ↗</a></div>`).join('')}` : ''}
      </div>`).join('')}</div>`;
    }).join('')}`;
}

// ---------- Wiki ----------
async function vWiki() {
  const pages = await api('/api/wiki');
  return `<div class="kicker">Wiki</div><h1>Det agentene har lært</h1>
    <p class="lead">Karpathys llm-wiki-mønster: Bibliotekaren samler minnene til agentene til sider og refleksjoner. Filene ligger i <code>wiki/</code> — åpne dem gjerne i Obsidian.</p>
    ${pages.map((p) => `<div class="card" style="margin-bottom:12px"><div class="label">${esc(p.path)}</div><pre style="white-space:pre-wrap;font:13px/1.6 var(--sans);margin:8px 0 0">${esc(p.text)}</pre></div>`).join('') || '<div class="empty">Wikien er tom.</div>'}`;
}

// ---------- Oppsett ----------
function vSetup() {
  const m = D.mail;
  return `<div class="kicker">Oppsett</div><h1>Koble til</h1>
    <h2>1 · E-post fra Outlook</h2>
    <div class="card stack">
      <div class="row"><span class="pill ${m.loggedIn ? 'ok' : m.configured ? 'warn' : 'bad'}">${m.loggedIn ? 'Koblet til' : m.configured ? 'Mangler innlogging' : 'Ikke satt opp'}</span>${m.to ? `<span class="muted">til ${esc(m.to)}</span>` : ''}</div>
      <ol style="padding-left:18px;margin:0;color:var(--fg-2)">
        <li>Gå til <a href="https://entra.microsoft.com" target="_blank" rel="noopener">entra.microsoft.com</a> → App registrations → New registration. Navn: «Amind». Kontotype: <i>Personal Microsoft accounts only</i>.</li>
        <li>Under Authentication: slå på <i>Allow public client flows</i>.</li>
        <li>Under API permissions: legg til Microsoft Graph → Delegated → <code>Mail.Send</code>.</li>
        <li>Kopier <code>.env.example</code> til <code>.env</code>, fyll inn Application (client) ID og full Outlook-adresse.</li>
        <li>Kjør <code>npm run mail:login</code> og logg inn i nettleseren. Du får en test-e-post.</li>
      </ol>
      <div><button class="btn" data-action="mail-test" ${m.loggedIn ? '' : 'disabled'}>Send test-e-post</button></div>
    </div>
    <h2>2 · Se dine egne Claude-økter i verdenen</h2>
    <div class="card stack">
      <p style="margin:0">Hooken melder fra når en økt jobber, er ferdig eller venter på deg. Den legges i <code>~/.claude/settings.json</code> (med backup).</p>
      <div class="install"><span>npm run hooks:install</span><button data-action="copy" data-text="npm run hooks:install">kopier</button></div>
      <p class="muted" style="margin:0">Fjern igjen: <code>npm run hooks:install -- --remove</code></p>
    </div>
    <h2>3 · Varsler i nettleseren</h2>
    <div class="card"><button class="btn" data-action="notify">Slå på varsler</button> <span class="muted">— når en agent trenger deg.</span></div>
    <h2>4 · 24/7 uten PC-en</h2>
    <div class="card stack">
      <p style="margin:0">Planlagte agenter kjører bare mens Amind er åpen. For å ha dem gående hele tiden:</p>
      <ul style="padding-left:18px;margin:0;color:var(--fg-2)">
        <li><b>Enklest:</b> Claude Codes egne skyplanlagte oppgaver (<code>/schedule</code>) for Vokteren og Postmannen.</li>
        <li><b>Full kontroll:</b> kjør denne mappa på en VPS (Oracle Always Free eller Hetzner ~€5/mnd) med <code>npm start</code>, Claude Code innlogget og herdr for terminalene. Ta snapshots ukentlig.</li>
      </ul>
    </div>
    <h2>5 · Styr Amind med e-post</h2>
    <div class="card stack">
      <div class="row"><span class="pill ${D.inbound?.armed ? 'ok' : ''}">${D.inbound?.armed ? 'Armert — e-post styrer Amind' : 'Av (trygt)'}</span>${D.mail?.loggedIn ? '' : '<span class="pill warn">e-post ikke satt opp</span>'}</div>
      <p style="margin:0">Send en e-post til deg selv (fra ${esc(D.mail?.to || 'adressen din')}), så fanger Amind den og setter riktig agent i gang. Skriver du «jeg ønsker et nytt prosjekt …» reiser <b>Prosjektstarteren</b> hus i parken, mappe med Expo-stacken, PRD og GitHub, og starter byggingen.</p>
      <ul style="padding-left:18px;margin:0;color:var(--fg-2)">
        <li><b>Armér kanalen:</b> sett <code>AMIND_INBOUND=1</code> i <code>.env</code> og start Amind på nytt. Av som standard, så en tilfeldig e-post ikke setter i gang noe.</li>
        <li><b>Penger/GitHub automatisk:</b> gi Prosjektstarteren <b>full tillatelse av amind</b> én gang (skriv det i en e-post eller oppgave). Da kjører hele pipelinen og oppretter repo selv. Uten den gjør den trygg lokal scaffold og spør først.</li>
        <li><b>GitHub krever innlogging:</b> kjør <code>gh auth login</code> i en terminal én gang.</li>
        <li>Bare e-post fra din egen adresse teller, og bare nye (ikke svar på [#id]-spørsmål).</li>
      </ul>
    </div>`;
}

// ---------- Handlinger ----------
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action, id } = el.dataset;
  try {
    if (action === 'run') {
      const task = document.getElementById('task-' + id)?.value.trim();
      await api(`/api/agents/${id}/run`, { task });
      toast(agentName(id) + ' er i gang');
    } else if (action === 'stop') {
      await api(`/api/agents/${id}/stop`, {});
    } else if (action === 'toggle') {
      await api(`/api/agents/${id}/toggle`, {});
    } else if (action === 'ungrant') {
      await api(`/api/agents/${id}/ungrant`, {});
      toast('Amind-tillatelsen trukket tilbake');
    } else if (action === 'answer') {
      const answer = document.getElementById('ans-' + id)?.value.trim();
      if (!answer) return toast('Skriv et svar først');
      await api(`/api/inbox/${id}/answer`, { answer, rerun: el.dataset.rerun === '1' });
      toast('Svaret er lagret');
    } else if (action === 'dismiss') {
      await api(`/api/inbox/${id}/dismiss`, {});
    } else if (action === 'copy') {
      await navigator.clipboard.writeText(el.dataset.text);
      toast('Kopiert');
    } else if (action === 'filter') {
      filters[el.dataset.key] = el.dataset.val;
      render();
    } else if (action === 'find-tool') {
      filters.q = el.dataset.q; filters.cat = 'alle'; filters.verdict = 'alle'; filters.cost = 'alle';
    } else if (action === 'std-focus') {
      stdFocus = id; renderStdPanel(); return;
    } else if (action === 'testpack') {
      toast('Lager test-mappe …');
      const r = await api(`/api/projects/${id}/testpack`, {});
      toast(`Test-mappe klar: ${r.files?.length || 0} filer i _amind-test/${r.port ? ` · starter dev på :${r.port}` : ''}`, 7000);
    } else if (action === 'select') {
      selected = id; world?.focus(id); renderPanel();
    } else if (action === 'close-panel') {
      selected = null; renderPanel();
    } else if (action === 'ask') {
      const box = document.getElementById(id);
      const task = box?.value.trim();
      if (!task) return toast('Skriv hva som skal gjøres først');
      await api('/api/agents/resepsjon/run', { task });
      box.value = '';
      toast('Resepsjonisten finner riktig agent');
    } else if (action === 'dev-start') {
      await api(`/api/dev/${id}/start`, {});
      toast('Starter Expo — tar 20–60 sek');
    } else if (action === 'dev-stop') {
      await api(`/api/dev/${id}/stop`, {});
    } else if (action === 'mail-test') {
      await api('/api/mail/test', {});
      toast('Test-e-post sendt');
    } else if (action === 'notify') {
      const p = await Notification.requestPermission();
      toast(p === 'granted' ? 'Varsler er på' : 'Varsler ble ikke tillatt');
    } else if (action === 'doctor') {
      toast('Doctor leser ekte status (GitHub/Cloudflare) …', 6000);
      await api('/api/doctor', {});
      toast('Doctor ferdig — status oppdatert', 3500);
    } else if (action === 'doctor-one') {
      toast('Doctor sjekker ' + (D.projects.find((p) => p.id === id)?.name || id) + ' …', 6000);
      await api(`/api/projects/${id}/doctor`, {});
      toast('Sjekk ferdig', 3000);
    } else if (action === 'driver') {
      toast('Driveren går løypa …', 6000);
      const r = await api(`/api/projects/${id}/driver`, {});
      const d = r.dispatched;
      const g = { pay: 'koster penger', trym: 'din handling', grant: 'trenger din tillatelse', manual: 'ikke automatisert ennå' };
      const msg = d?.agent ? `Startet ${agentName(d.agent)} på «${d.id}»`
        : d?.infra ? (d.detail || `Kjørte «${d.infra}»`)
        : r.queued ? `${r.queued.gate === 'grant' ? 'Trenger din tillatelse' : r.queued.gate === 'pay' ? 'Venter (koster penger)' : 'Venter på deg'}: «${r.queued.id}»`
        : 'Ingenting å gjøre akkurat nå';
      toast(msg, 7000);
    }
    if (!['filter', 'copy', 'select', 'close-panel', 'find-tool', 'notify'].includes(action)) {
      document.activeElement?.blur();
      await refresh();
    }
  } catch (err) {
    toast(err.message);
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'toolSearch') {
    filters.q = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const s = $('#toolSearch'); s.focus(); s.setSelectionRange(pos, pos);
  }
});

window.addEventListener('hashchange', () => { renderNav(); render(); });

refresh().then(connect).catch((e) => {
  $('#view-content').hidden = false;
  $('#view-content').innerHTML = `<div class="empty">Får ikke kontakt med serveren: ${esc(e.message)}. Kjør <code>npm start</code>.</div>`;
});

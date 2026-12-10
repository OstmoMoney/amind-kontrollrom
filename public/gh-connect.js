// Koble til GitHub via gh-CLI-en på maskinen (ingen token lagres i Maideon).
// Er gh allerede logget inn, får du en økt med en gang. Hvis ikke starter serveren
// «gh auth login --web»: du får en engangskode, GitHub åpnes i nettleseren, og du godkjenner selv.
// Tekster går gjennom T() (i18n.js) når den finnes; engelsk ligger i /i18n/common.en.js.
(function () {
  const tr = (s, v) => (window.T ? window.T(s, v) : String(s).replace(/\{(\w+)\}/g, (m, k) => (v && k in v ? v[k] : m)));
  window.maideonGh = {
    async connect({ onCode = () => {}, onError = () => {}, timeoutMs = 10 * 60000 } = {}) {
      const post = async () => { const r = await fetch('/api/github/connect', { method: 'POST' }); return r.json(); };
      const fail = (e) => { const m = tr(e); onError(m); throw new Error(m); };
      let r = await post();
      if (r.loggedIn) return r.user;
      if (r.error) fail(r.error);
      onCode(r.code, r.url);
      const until = Date.now() + timeoutMs;
      while (Date.now() < until) {
        await new Promise((res) => setTimeout(res, 2000));
        const s = await (await fetch('/api/github')).json();
        if (s.code && s.code !== r.code) { r.code = s.code; onCode(s.code, s.url); }
        if (s.loggedIn) { const done = await post(); if (done.loggedIn) return done.user; }
        if (s.error && !s.pending) fail(s.error);
      }
      onError(tr('Tidsavbrudd — prøv igjen.')); throw new Error('timeout');
    },
    codeBox(code, url) {
      const link = `<a href="${url || 'https://github.com/login/device'}" target="_blank" rel="noopener" style="color:#3ee0b5">github.com/login/device</a>`;
      const codeEl = `<b style="font:600 15px 'Geist Mono',monospace;color:#3ee0b5;letter-spacing:.08em">${code}</b>`;
      return `<div style="margin-top:12px;padding:12px 14px;border:1px solid rgba(62,224,181,.35);border-radius:12px;background:rgba(62,224,181,.06);font-size:13px;line-height:1.55;color:#d9d6d3">
      ${code ? tr('Skriv inn koden {code} på {link}.', { code: codeEl, link }) : tr('Starter GitHub-innlogging …')}
      <div style="color:#8f8b88;font-size:12px;margin-top:4px">${tr('GitHub åpnes i nettleseren. Godkjenn der, så går du videre automatisk.')}</div></div>`;
    }
  };
})();

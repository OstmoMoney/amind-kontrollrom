// Maideon i18n — norsk er kildespråket, engelsk ligger i ordbøker per side (public/i18n/<side>.en.js).
// Bruk:
//   • Statisk HTML:  <h2 data-t>Norsk tekst</h2>       (innerHTML er nøkkelen; byttes ved lasting)
//                    <input data-t-placeholder placeholder="Norsk …">   (også data-t-title, data-t-aria-label)
//   • I JavaScript:  T('Norsk tekst')  eller  T('{n} jobber', { n: 3 })
//   • Språkvelger:   I18N.switcher()  gir HTML for NO/EN-bryteren (klikk lagrer valget og laster siden på nytt).
(function () {
  const KEY = 'maideon_lang';
  const nav = (navigator.language || 'en').toLowerCase();
  const saved = localStorage.getItem(KEY);
  const lang = saved === 'no' || saved === 'en' ? saved : (/^(nb|nn|no)\b/.test(nav) ? 'no' : 'en');
  const dict = {};
  const fill = (s, vars) => (vars ? String(s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : String(s));

  const I18N = {
    lang,
    add(d) { Object.assign(dict, d); },
    t(s, vars) { return fill(lang === 'en' && dict[s] != null ? dict[s] : s, vars); },
    set(l) { localStorage.setItem(KEY, l); location.reload(); },
    apply(root = document) {
      if (lang !== 'en') return;
      root.querySelectorAll('[data-t]').forEach((el) => {
        const k = el.getAttribute('data-t') || el.innerHTML.trim();
        if (dict[k] != null) el.innerHTML = dict[k];
      });
      for (const a of ['placeholder', 'title', 'aria-label', 'content']) {
        root.querySelectorAll(`[data-t-${a}]`).forEach((el) => {
          const k = el.getAttribute(`data-t-${a}`) || el.getAttribute(a);
          if (dict[k] != null) el.setAttribute(a, dict[k]);
        });
      }
      const tt = document.querySelector('title[data-t]');
      if (tt && dict[tt.getAttribute('data-t') || tt.textContent.trim()]) document.title = dict[tt.getAttribute('data-t') || tt.textContent.trim()];
    },
    switcher() {
      return `<span class="langsw" role="group" aria-label="Language">` +
        `<button type="button" data-lang-set="no" class="${lang === 'no' ? 'on' : ''}">NO</button>` +
        `<button type="button" data-lang-set="en" class="${lang === 'en' ? 'on' : ''}">EN</button></span>`;
    }
  };

  document.documentElement.lang = lang === 'en' ? 'en' : 'no';
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-lang-set]');
    if (b && b.dataset.langSet !== lang) I18N.set(b.dataset.langSet);
  });
  // Felles stil for språkvelgeren (passer på alle sidene).
  const st = document.createElement('style');
  st.textContent = `.langsw{display:inline-flex;border:1px solid rgba(246,244,242,.14);border-radius:20px;overflow:hidden;background:rgba(255,255,255,.02)}
    .langsw button{all:unset;cursor:pointer;font:500 10.5px 'Geist Mono',ui-monospace,monospace;letter-spacing:.08em;padding:5px 10px;color:#8f8b88}
    .langsw button.on{color:#0f0e0d;background:#3ee0b5}
    .langsw button:not(.on):hover{color:#f6f4f2}`;
  document.head.appendChild(st);
  window.I18N = I18N;
  window.T = I18N.t;
  document.addEventListener('DOMContentLoaded', () => I18N.apply());
})();

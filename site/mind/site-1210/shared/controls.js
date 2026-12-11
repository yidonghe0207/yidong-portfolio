/* MIND · controls shared by the pieces of the site.
   A piece declares its switches once; the site draws them in its single top bar, so a piece never needs a header of its own.
   Opened on its own (not inside the site), the piece draws the same switches as a small floating pill, top right.

     MindControls.define([
       { id: 'theme', options: [['paper', 'White'], ['cobalt', 'Blue']], value: 'paper' },
       { id: 'ripple', options: [['visible', 'Ripples'], ['hidden', 'Invisible']], value: 'visible' },
     ], (id, value) => { ... apply ... });

   Every value is also read from the address (?theme=cobalt&ripple=hidden) before the first call to onChange.
   MindControls.applyTheme(value) sets <html data-theme="…">: pieces style [data-theme="cobalt"] themselves.

   Messages (same origin):  piece → site  { mind: 'controls', groups }      site → piece  { mind: 'set', id, value } */
(function () {
  const inFrame = window.parent && window.parent !== window;
  const QS = new URLSearchParams(location.search);
  let groups = [], handler = () => {}, pill = null;

  function set(id, value, from) {
    const g = groups.find(x => x.id === id);
    if (!g || !g.options.some(o => o[0] === value) || g.value === value && from !== 'init') return;
    g.value = value;
    if (id === 'theme') applyTheme(value);
    handler(id, value);
    if (inFrame) { if (from !== 'site') post(); } else draw();
  }
  function post() { try { window.parent.postMessage({ mind: 'controls', groups: groups.map(g => ({ id: g.id, options: g.options, value: g.value })) }, '*'); } catch (e) {} }
  function applyTheme(v) { document.documentElement.dataset.theme = v; }

  /* the floating pill, for a piece opened on its own */
  function draw() {
    if (!pill) {
      pill = document.createElement('div');
      pill.setAttribute('role', 'toolbar'); pill.setAttribute('aria-label', 'View');
      pill.style.cssText = (innerWidth < 600 ? 'bottom:14px;right:50%;transform:translateX(50%);' : 'top:14px;right:14px;') + 'position:fixed;z-index:9998;display:flex;gap:6px;padding:4px;border-radius:999px;' +
        'background:rgba(251,251,253,.86);box-shadow:0 0 0 1px rgba(30,75,226,.14), 0 6px 18px rgba(17,19,26,.06);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)';
      pill.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.id, b.dataset.v); });
      document.body.appendChild(pill);
    }
    pill.innerHTML = groups.map((g, i) => (i ? '<span style="width:1px;margin:6px 2px;background:rgba(30,75,226,.14)"></span>' : '') + g.options.map(([v, label]) =>
      `<button data-id="${g.id}" data-v="${v}" aria-pressed="${g.value === v}" style="height:26px;padding:0 11px;border:0;border-radius:999px;cursor:pointer;font:400 11.5px/26px 'Geist Mono',ui-monospace,monospace;letter-spacing:.01em;` +
      (g.value === v ? 'background:#1E4BE2;color:#fff' : 'background:transparent;color:rgba(30,75,226,.6)') + '">' + label + '</button>').join('')).join('');
  }

  addEventListener('message', e => {
    const d = e.data;
    if (!d || d.mind !== 'set' || e.source !== window.parent) return;
    set(d.id, d.value, 'site');
  });

  window.MindControls = {
    define(list, onChange) {
      groups = list.map(g => ({ id: g.id, options: g.options, value: g.value }));
      handler = onChange || (() => {});
      for (const g of groups) { const q = QS.get(g.id); if (q && g.options.some(o => o[0] === q)) g.value = q; }
      for (const g of groups) { if (g.id === 'theme') applyTheme(g.value); handler(g.id, g.value); }
      if (inFrame) post(); else if (document.body) draw(); else addEventListener('DOMContentLoaded', draw);
    },
    set: (id, value) => set(id, value, 'piece'),
    get: id => (groups.find(g => g.id === id) || {}).value,
    applyTheme,
    inFrame,
  };
})();

/* MIND · controls shared by the pieces of the site.
   A piece declares its switches once; the site draws them in its single top bar, so a piece never needs a header of its own.
   Opened on its own (not inside the site), the piece draws the same switches as a small floating pill, top right.

     MindControls.define([
       { id: 'theme', options: [['paper', 'White'], ['cobalt', 'Blue']], value: 'paper' },
       { id: 'ripple', options: [['visible', 'Ripples'], ['hidden', 'Invisible']], value: 'visible' },
     ], (id, value) => { ... apply ... });

   Every value is also read from the address (?theme=cobalt&ripple=hidden) before the first call to onChange.
   The theme is kept across pages (12/10): White by default; once the reader picks one it is remembered for the visit
   (sessionStorage 'mind-theme'), so every prototype opens in it. The address still wins (?theme=paper|cobalt).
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
    if (id === 'theme') { applyTheme(value); if (from !== 'init') try { sessionStorage.setItem('mind-theme', value); } catch (e) {} }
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
      pill.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.ink) { applyInk(b.dataset.ink === 'hue' ? (typeof ink === 'number' ? ink : Math.round(COBALT_LCH[2])) : b.dataset.ink, true); draw(); }
        else set(b.dataset.id, b.dataset.v);
      });
      // dragging the spectrum recolours the page live; the pill is not redrawn, so the drag is not lost
      pill.addEventListener('input', e => { if (e.target.dataset.hue != null) applyInk(+e.target.value, true); });
      document.body.appendChild(pill);
    }
    const sep = '<span style="width:1px;margin:6px 2px;background:rgba(var(--blue-rgb),.14)"></span>';
    const btn = (attrs, on, label) => `<button ${attrs} aria-pressed="${on}" style="height:26px;padding:0 11px;border:0;border-radius:999px;cursor:pointer;font:400 11.5px/26px 'Geist Mono',ui-monospace,monospace;letter-spacing:.01em;` +
      (on ? 'background:var(--blue);color:#fff' : 'background:transparent;color:rgba(var(--blue-rgb),.6)') + '">' + label + '</button>';
    const filled = ink === 'blue' ? null : 'Ink';   // the 'Blue' page is the ink's page: name it so when the ink is not blue
    pill.innerHTML = groups.map((g, i) => (i ? sep : '') + g.options.map(([v, label]) =>
      btn(`data-id="${g.id}" data-v="${v}"`, g.value === v, g.id === 'theme' && v === 'cobalt' && filled ? filled : label)).join('')).join('') +
      (!INK_TEST ? '' : sep + [['blue', 'Cobalt'], ['mono', 'B/W'], ['hue', 'Spectrum']].map(([v, label]) =>
        btn(`data-ink="${v}"`, v === 'hue' ? typeof ink === 'number' : ink === v, label)).join('')) +
      (INK_TEST && typeof ink === 'number' ? `<input type="range" data-hue min="0" max="359" step="1" value="${ink}" aria-label="Ink hue" style="-webkit-appearance:none;appearance:none;width:150px;height:14px;margin:6px 8px 6px 4px;border-radius:999px;cursor:pointer;background:linear-gradient(to right, ${spectrum()})">` : '');
  }
  // the spectrum's thumb: a white ring, like the cursor
  if (!inFrame) {
    const css = document.createElement('style');
    css.textContent = 'input[data-hue]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:transparent;border:2.5px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)}' +
      'input[data-hue]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:transparent;border:2.5px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)}';
    document.head.appendChild(css);
  }

  /* ---------- the ink (12/10 test, not used: cobalt was kept): cobalt, black and white, or any hue on a spectrum ----------
     Only with ?ink=blue | mono | 0–360 (a hue) in the address; then the pill also shows the ink switch and the spectrum.
     Without ?ink the page is cobalt and the pill is as it was. (Nothing is remembered between pages any more.)
     Sets the variables of shared/blue.css on <html>, exposes MindInk.rgb, and fires 'mindink' for pieces that draw
     with the ink themselves (Friction's rings). A hue keeps cobalt's own OKLCH lightness and chroma, so every hue
     carries the same weight as cobalt does; hues sRGB cannot show at that chroma are reduced until they fit. */
  const INK_KEY = 'mind-ink';
  const toLin = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const toSrgb = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  function rgbToOklch([r, g, b]) {
    [r, g, b] = [r, g, b].map(v => toLin(v / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
  }
  function oklchLin(L, C, h) {
    const A = C * Math.cos(h * Math.PI / 180), B = C * Math.sin(h * Math.PI / 180);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  function oklchRgb(L, C, h) {   // reduce chroma until the colour fits in sRGB
    let lo = 0, hi = C, c = oklchLin(L, C, h);
    if (c.some(v => v < -1e-4 || v > 1 + 1e-4)) {
      for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; const t = oklchLin(L, mid, h); if (t.some(v => v < -1e-4 || v > 1 + 1e-4)) hi = mid; else { lo = mid; c = t; } }
      c = oklchLin(L, lo, h);
    }
    return c.map(v => Math.round(255 * toSrgb(Math.max(0, Math.min(1, v)))));
  }
  const COBALT = [30, 75, 226], COBALT_LCH = rgbToOklch(COBALT);
  const hexOf = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  const csv = c => c.join(',');
  const parseInk = v => (v === 'blue' || v === 'mono' ? v : (v != null && v !== '' && isFinite(+v) ? ((+v % 360) + 360) % 360 : null));
  const INK_TEST = QS.has('ink');
  try { localStorage.removeItem(INK_KEY); } catch (e) {}   // forget anything left by the test
  let ink = parseInk(QS.get('ink'));
  if (ink == null) ink = 'blue';
  function inkVars(mode) {
    if (mode === 'blue') return { rgb: COBALT, vars: {} };   // blue.css as written
    if (mode === 'mono') {
      const k = [20, 20, 20];
      return { rgb: k, vars: { '--blue': hexOf(k), '--blue-surface': '#1E1E1E', '--blue-deep': '#0A0A0A', '--blue-ink': '#000000',
        '--blue-rgb': csv(k), '--tip-rgb': '0,0,0', '--shade-rgb': '0,0,0', '--night-rgb': '0,0,0', '--white': '#F5F5F5', '--white-rgb': '245,245,245' } };
    }
    const [L, C] = COBALT_LCH, h = mode;
    const k = oklchRgb(L, C, h), w = oklchRgb(0.975, 0.012, h);
    return { rgb: k, vars: { '--blue': hexOf(k), '--blue-surface': hexOf(oklchRgb(L - 0.02, C, h)), '--blue-deep': hexOf(oklchRgb(L - 0.07, C, h)),
      '--blue-ink': hexOf(oklchRgb(L - 0.17, C * 0.8, h)), '--blue-rgb': csv(k), '--tip-rgb': csv(oklchRgb(L - 0.17, C * 0.8, h)),
      '--shade-rgb': csv(oklchRgb(L - 0.2, C * 0.6, h)), '--night-rgb': csv(oklchRgb(L - 0.3, C * 0.5, h)), '--white': hexOf(w), '--white-rgb': csv(w) } };
  }
  const INK_VARS = ['--blue', '--blue-surface', '--blue-deep', '--blue-ink', '--blue-rgb', '--tip-rgb', '--shade-rgb', '--night-rgb', '--white', '--white-rgb'];
  function applyInk(mode, remember) {
    ink = mode;
    const { rgb, vars } = inkVars(mode), st = document.documentElement.style;
    for (const n of INK_VARS) { if (vars[n] != null) st.setProperty(n, vars[n]); else st.removeProperty(n); }
    window.MindInk.rgb = rgb.slice(); window.MindInk.mode = mode;
    dispatchEvent(new CustomEvent('mindink', { detail: { mode, rgb: rgb.slice() } }));
  }
  window.MindInk = { rgb: COBALT.slice(), mode: 'blue', set: m => applyInk(m, true), hueOf: () => Math.round(COBALT_LCH[2]) };
  applyInk(ink, false);
  const spectrum = () => Array.from({ length: 13 }, (_, i) => hexOf(oklchRgb(COBALT_LCH[0], COBALT_LCH[1], i * 30)) + ' ' + (i / 12 * 100).toFixed(1) + '%').join(',');

  addEventListener('message', e => {
    const d = e.data;
    if (!d || d.mind !== 'set' || e.source !== window.parent) return;
    set(d.id, d.value, 'site');
  });

  window.MindControls = {
    define(list, onChange) {
      groups = list.map(g => ({ id: g.id, options: g.options, value: g.value }));
      handler = onChange || (() => {});
      for (const g of groups) {
        let q = QS.get(g.id);
        if (!q && g.id === 'theme') try { q = sessionStorage.getItem('mind-theme'); } catch (e) {}   // the reader's choice, from another page
        if (q && g.options.some(o => o[0] === q)) g.value = q;
      }
      for (const g of groups) { if (g.id === 'theme') applyTheme(g.value); handler(g.id, g.value); }
      if (inFrame) post(); else if (document.body) draw(); else addEventListener('DOMContentLoaded', draw);
    },
    set: (id, value) => set(id, value, 'piece'),
    get: id => (groups.find(g => g.id === id) || {}).value,
    applyTheme,
    inFrame,
  };
})();

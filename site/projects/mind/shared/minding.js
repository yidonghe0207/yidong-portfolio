/* The minding algorithm, shared by the v2 prototypes.

     weight = stake × (1 − minded)

   stake   what an action costs, from three questions scored 0–2: undo (can it be taken back?),
           reach (who does it touch?), time (how long does it last?). stake = (u + r + t) / 6.
   minded  how much the person has already attended to it, 0–1. Only ever rises.
   weight  what the interface gives back. Three bands: Light (≤ 1/3), Careful (≤ 2/3), Heavy (> 2/3).

   Each prototype is its own system. It only compares its own instances (its posts, its controls,
   its clauses) with each other, never with another prototype's.

   Rules: 1. Most actions stay light: below 1/3 the interface does nothing.
          2. Weight falls as attention rises.
          3. Show why, not only that.

   Press W on any v2 page to show each item's weight (for presenting the logic; hidden by default). */
(function () {
  const clamp = v => Math.max(0, Math.min(1, v));
  const LIGHT = 1 / 3, HEAVY = 2 / 3;

  /* stake from {u, r, t}, from "u r t" (e.g. data-stake="2 2 2"), or a number already in 0–1 */
  function stake(s) {
    if (typeof s === 'number') return clamp(s);
    if (typeof s === 'string') s = parse(s);
    return clamp((s.u + s.r + s.t) / 6);
  }
  function parse(str) { const [u, r, t] = String(str).trim().split(/\s+/).map(Number); return { u: u || 0, r: r || 0, t: t || 0 }; }
  const weight = (s, minded) => stake(s) * (1 - clamp(minded || 0));
  const band = w => (w <= LIGHT + 1e-6 ? 0 : w <= HEAVY + 1e-6 ? 1 : 2);
  const BANDS = ['Light', 'Careful', 'Heavy'];
  /* how hard a form should act: 0 anywhere in Light (rule 1), then rising from 0 at 1/3 to 1 at 1 */
  const force = w => (w <= LIGHT ? 0 : clamp((w - LIGHT) / (1 - LIGHT)));
  /* seconds a person needs to read a text, at about 4 words a second */
  const readTime = text => Math.max(0.8, String(text).trim().split(/\s+/).length / 4);

  /* attention for one item: signals add to minded and nothing takes it away */
  function attention(need) {
    return {
      m: 0, need: need || 2,
      add(seconds, rate = 1) { this.m = clamp(this.m + (seconds * rate) / this.need); return this.m; },
      set(v) { this.m = Math.max(this.m, clamp(v)); return this.m; },
    };
  }

  /* ---------- the W overlay: small tags beside registered items ---------- */
  const items = [];
  let layer = null, on = false;
  function tag(el, get) { items.push({ el, get, node: null }); }
  function draw() {
    if (!on) return;
    for (const it of items) {
      if (!it.node) {
        it.node = document.createElement('div');
        it.node.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;font:500 10.5px/1.3 "Geist Mono",ui-monospace,monospace;' +
          'padding:3px 6px;border-radius:6px;background:rgba(17,19,26,.86);color:#F5F7FF;white-space:nowrap;letter-spacing:.01em';
        layer.appendChild(it.node);
      }
      const r = it.el.getBoundingClientRect();
      const vis = r.width > 0 && r.bottom > 0 && r.top < innerHeight;
      it.node.style.display = vis ? 'block' : 'none';
      if (!vis) continue;
      const { s, m } = it.get(), w = weight(s, m);
      it.node.textContent = `${stake(s).toFixed(2)} × (1 − ${clamp(m).toFixed(2)}) = ${w.toFixed(2)} · ${BANDS[band(w)]}`;
      it.node.style.left = Math.min(innerWidth - it.node.offsetWidth - 6, Math.max(6, r.right + 8)) + 'px';
      it.node.style.top = Math.max(6, r.top) + 'px';
    }
    requestAnimationFrame(draw);
  }
  addEventListener('keydown', e => {
    if ((e.key === 'w' || e.key === 'W') && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea/i.test(e.target.tagName)) {
      on = !on;
      if (!layer) { layer = document.createElement('div'); layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
      layer.style.display = on ? 'block' : 'none';
      if (on) requestAnimationFrame(draw);
    }
  });

  window.Minding = { stake, parse, weight, band, force, readTime, attention, tag, BANDS, LIGHT, HEAVY };
})();

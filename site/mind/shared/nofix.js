/* The terms' words invert where the line's band lies behind them: each is filled with a gradient that changes colour between
   --rt and --rb (the band's top and bottom in the window), clipped to its text and fixed to the window
   (background-attachment: fixed).
   iPhone (12/11): Safari (on iOS, and on a Mac) has no fixed backgrounds here, so there the gradient sat on each word's own box and the words in
   the gap took the band's colour ("they look as if they are behind the gap"). On Safari and on a phone, each inverting element's fill is
   therefore placed against its own box: every frame, the band's top and bottom are rewritten relative to where the element
   is. The band itself is still set by the page (on the root, or on the gap's words while the gap closes).
   ?fixbg=0 forces this anywhere (for tests), ?fixbg=1 keeps the fixed fill. */
(() => {
  const ua = navigator.userAgent, q = new URLSearchParams(location.search).get('fixbg');
  // Safari on a Mac draws the fixed fill wrongly too (tested in WebKit: the words on the band take its colour)
  const SAFARI = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua);
  if (q === '1' || (q !== '0' && !SAFARI && !matchMedia('(pointer:coarse)').matches)) return;
  const root = document.documentElement;
  root.classList.add('nofix');
  const WORDS = '.sec h4 span, .sec p, .k, .stakes .by, .stakes button span';
  const st = document.createElement('style');
  st.textContent = `html.nofix :is(${WORDS}), html.nofix .stakes button::after{background-attachment:scroll}`;
  document.head.appendChild(st);
  const stakes = document.getElementById('stakes');
  const px = v => parseFloat(v);
  const set = (el, k, v) => { const s = v.toFixed(1) + 'px'; if (el.style.getPropertyValue(k) !== s) el.style.setProperty(k, s); };
  function tick() {
    const rt0 = px(root.style.getPropertyValue('--rt') || '-2'), rb0 = px(root.style.getPropertyValue('--rb') || '-1');
    const srt = stakes && stakes.style.getPropertyValue('--rt'), srb = stakes && stakes.style.getPropertyValue('--rb');
    const H = innerHeight;
    // each word, and each of the gap's hairlines (drawn by the button's ::after, 1 px high, 1 px above its foot)
    const els = [...document.querySelectorAll(WORDS)].map(el => [el, 0]).concat([...document.querySelectorAll('.stakes button')].map(el => [el, 1]));
    for (const [el, line] of els) {
      const r = el.getBoundingClientRect();
      if (!r.height || r.bottom < -40 || r.top > H + 40) continue;
      const inGap = stakes && srt && stakes.contains(el);
      const rt = inGap ? px(srt) : rt0, rb = inGap ? px(srb) : rb0;
      const k = el.offsetHeight ? el.offsetHeight / r.height : 1;            // a scaled box (the opening's clause flying home)
      const top = line ? r.bottom - 2 / k : r.top;
      set(el, '--rt', (rt - top) * k); set(el, '--rb', (rb - top) * k);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

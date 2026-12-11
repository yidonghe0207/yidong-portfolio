/* Halftone photos, baked (12/11, iPhone Safari: the story avatars and photos looked wrong there).
   halftone.css makes the dots live: a contrast filter over a blurred photo and a dot pattern, blended twice. On Safari and on
   phones that chain is drawn by the compositor, which does not always clip it to a round avatar or blend it as Chrome does.
   There, each photo is drawn once instead, as an image: the same chain worked out per dot (story/ does the same), set as the
   .ht's background, and the live layers are hidden. It reads the page's own CSS for each photo (the dot spacing of its
   ::after pattern, the img's and .th's filters), so a theme (White / Blue) or a smaller dot is baked as drawn; it bakes again
   when a photo changes size, when the theme changes, and when new photos are added. A photo whose .th has no filter
   (the feed's "photos" mode) is left as it is.
   ?ht=bake forces it anywhere (for tests), ?ht=css keeps the live layers. */
(() => {
  const ua = navigator.userAgent, q = new URLSearchParams(location.search).get('ht');
  const SAFARI = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua);
  if (q === 'css' || (q !== 'bake' && !SAFARI && !matchMedia('(pointer:coarse)').matches)) return;
  const st = document.createElement('style');
  st.textContent = '.ht.baked > .th{visibility:hidden}.ht.baked{background-size:100% 100%;background-repeat:no-repeat;background-origin:padding-box}';
  document.head.appendChild(st);
  const clamp = v => Math.max(0, Math.min(1, v));
  // a CSS filter list, worked out on a grey value (blur is left to the averaging over each dot)
  function chain(f) {
    const ops = [];
    if (!f || f === 'none') return ops;
    for (const m of f.matchAll(/(grayscale|invert|brightness|contrast)\(([\d.]+)(%?)\)/g)) ops.push([m[1], +m[2] / (m[3] ? 100 : 1)]);
    return ops;
  }
  const run = (ops, v) => {
    for (const [o, a] of ops) {
      if (o === 'invert') v = v * (1 - a) + (1 - v) * a;
      else if (o === 'brightness') v = v * a;
      else if (o === 'contrast') v = (v - 0.5) * a + 0.5;
      v = clamp(v);
    }
    return v;
  };
  const urls = new WeakMap();
  function bake(ht) {
    const th = ht.querySelector(':scope > .th'), img = th && th.querySelector('img');
    if (!img) return;
    const thF = getComputedStyle(th).filter;
    if (!thF || thF === 'none') { unbake(ht); return; }       // live photos (not halftone)
    if (!img.complete || !img.naturalWidth) { img.addEventListener('load', () => bake(ht), { once: true }); return; }
    const w = ht.clientWidth, h = ht.clientHeight;
    if (!w || !h) return;
    const ac = getComputedStyle(th, '::after');
    const C = parseFloat(ac.backgroundSize) || 5;
    const rm = /([\d.]+)px\)\s*$/.exec(ac.backgroundImage), R = rm ? +rm[1] : C * 1.08;   // where the dot's gradient turns white
    const ops = chain(getComputedStyle(img).filter), inv = /invert\(\s*(1|100%)\s*\)/.test(thF);
    const ink = getComputedStyle(ht).backgroundColor || '#1E4BE2';
    // the photo as the CSS lays it: 6 px larger on every side, cover, centred; averaged over each dot's cell
    const cols = Math.ceil(w / C), rows = Math.ceil(h / C);
    const sm = document.createElement('canvas'); sm.width = cols; sm.height = rows;
    const sg = sm.getContext('2d', { willReadFrequently: true }); sg.imageSmoothingQuality = 'high';
    const bw = w + 12, bh = h + 12, ir = img.naturalWidth / img.naturalHeight, br = bw / bh;
    let sw, sh, sx, sy;
    if (ir > br) { sh = img.naturalHeight; sw = sh * br; sx = (img.naturalWidth - sw) / 2; sy = 0; }
    else { sw = img.naturalWidth; sh = sw / br; sx = 0; sy = (img.naturalHeight - sh) / 2; }
    sg.drawImage(img, sx, sy, sw, sh, -6 / C, -6 / C, bw / C, bh / C);
    let px; try { px = sg.getImageData(0, 0, cols, rows).data; } catch (e) { return; }
    const d = Math.min(3, devicePixelRatio || 1);
    const cv = document.createElement('canvas'); cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    // White: blue dots on white, as large as the photo is dark. Blue (the .th inverted): white dots on blue
    g.fillStyle = inv ? ink : '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = inv ? '#fff' : ink;
    g.beginPath();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4, lum = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
      const a = run(ops, lum);
      if (a >= 0.49) continue;
      // screened with the dot (0 at its centre, 1 at R), thresholded at half: ink where (1 - a)(1 - r / R) > 1/2
      const r = R * (1 - 0.5 / (1 - a)), cx = x * C + C / 2, cy = y * C + C / 2;
      g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, 6.2832);
    }
    g.fill();
    cv.toBlob(b => {
      if (!b) return;
      const u = URL.createObjectURL(b), old = urls.get(ht);
      ht.style.backgroundImage = `url("${u}")`; ht.classList.add('baked'); urls.set(ht, u);
      if (old) setTimeout(() => URL.revokeObjectURL(old), 1000);
      cv.width = cv.height = 0;
    });
  }
  function unbake(ht) {
    if (!ht.classList.contains('baked')) return;
    ht.classList.remove('baked'); ht.style.backgroundImage = '';
  }
  // each photo once, then again when it changes size (in a frame, after layout)
  const seen = new WeakSet(), sizes = new WeakMap();
  const ro = new ResizeObserver(es => es.forEach(e => {
    const k = Math.round(e.contentRect.width) + 'x' + Math.round(e.contentRect.height);
    if (sizes.get(e.target) === k) return; sizes.set(e.target, k); bake(e.target);
  }));
  const scan = () => document.querySelectorAll('.ht').forEach(ht => { if (!seen.has(ht)) { seen.add(ht); ro.observe(ht); } });
  // the theme or the feed's mode changes how every photo is drawn: bake them all again once the colours have eased (0.65 s)
  const root = document.documentElement, sig = () => (root.dataset.theme || '') + root.classList.contains('photos');
  let was = sig(), again = 0;
  new MutationObserver(() => {
    if (sig() === was) return; was = sig();
    clearTimeout(again); again = setTimeout(() => document.querySelectorAll('.ht').forEach(bake), 700);
  }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();

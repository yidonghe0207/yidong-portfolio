/* A tap you can feel. window.mindHaptic(w), w the control's weight, 0 … 1.
   Android: navigator.vibrate, 8 + 22 × w ms, during a tap; mindHaptic.later(w) waits for the next release if there is none now.
   iPhone Safari (12/11, second version): a web page cannot vibrate the phone. The one tick it can give is the system's own,
   when a switch (<input type="checkbox" switch>) is toggled by the finger. Toggling one from code worked until iOS 26.4;
   iOS 26.5 closed it (only a real tap on the switch ticks). So when a tap is going to be felt, an invisible switch is put
   under the finger as the finger lifts: the tap's click lands on it, it toggles and ticks, and the click is passed on to
   what was tapped. Whether a tap is going to be felt is asked before it lands: window.mindPredict(el) (set by the page:
   a Careful or Heavy control's first tap), or a hold that has crossed (mindHaptic.later). One tick, whatever the weight.
   Sources: github.com/howdoiusekeyboard/haptics (packages/core/src/engine.ts), github.com/flarum/framework/issues/4694 */
(() => {
  const VIB = typeof navigator.vibrate === 'function';
  const IOS = !VIB && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  const active = () => !navigator.userActivation || navigator.userActivation.isActive;
  let owed = 0;

  function mindHaptic(w = 0.3) {
    if (!VIB || !active()) return false;                  // on iPhone the tick is given by the switch below, not from here
    navigator.vibrate(Math.round(8 + 22 * w));
    return true;
  }
  mindHaptic.later = w => { if (!mindHaptic(w)) owed = Math.max(owed, w || 0.3); };
  mindHaptic.predict = null;
  /* a press and hold has crossed (12/11): felt on Android now; on iPhone only if the phone gives a click on letting go, which
     after a long press it mostly does not (WebKit bugs 202143, 220642), so it is also seen: the control gives one pop and a
     dotted ring runs out from it and fades, larger the more is at stake */
  mindHaptic.done = (el, w = 0.6) => {
    mindHaptic.later(w);
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const ink = cs.getPropertyValue('--accent').trim() || cs.color, d = Math.max(r.width, r.height);
    el.animate([{ scale: '1' }, { scale: (1.12 + 0.1 * w).toFixed(2), offset: 0.3 }, { scale: '1' }], { duration: 440, easing: 'cubic-bezier(.2,.8,.3,1)' });
    const o = document.createElement('i'); o.setAttribute('aria-hidden', 'true');
    o.style.cssText = `position:fixed;z-index:2147483646;pointer-events:none;box-sizing:border-box;border-radius:50%;border:2.5px dotted ${ink};` +
      `left:${r.left + r.width / 2 - d / 2}px;top:${r.top + r.height / 2 - d / 2}px;width:${d}px;height:${d}px`;
    document.body.appendChild(o);
    o.animate([{ transform: 'scale(.75)', opacity: 1 }, { transform: `scale(${(1.9 + 0.8 * w).toFixed(2)})`, opacity: 0 }],
      { duration: 560, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => o.remove();
  };
  window.mindHaptic = mindHaptic;

  if (VIB) {
    addEventListener('pointerup', () => { if (owed) { const w = owed; owed = 0; setTimeout(() => mindHaptic(w), 0); } }, true);
    return;
  }
  if (!IOS && !new URLSearchParams(location.search).has('tick')) return;   // ?tick shows the switch elsewhere, to test

  const SHOW = new URLSearchParams(location.search).has('tick');
  let sw = null, host = null, sx = 0, sy = 0, gone = 0;
  const drop = () => { clearTimeout(gone); if (sw && sw.isConnected) sw.remove(); };
  const make = () => {
    sw = document.createElement('input'); sw.type = 'checkbox'; sw.setAttribute('switch', '');
    sw.setAttribute('aria-hidden', 'true'); sw.tabIndex = -1; sw.className = 'mind-tick';
    sw.style.cssText = 'position:fixed;z-index:2147483647;width:64px;height:64px;margin:0;padding:0;border:0;' +
      '-webkit-appearance:switch;appearance:auto;cursor:inherit;touch-action:manipulation;' +
      (SHOW ? 'opacity:.35;outline:1px dashed red' : 'opacity:0');
  };
  addEventListener('touchstart', e => {
    drop();
    host = e.touches.length === 1 ? e.target : null;
    if (host) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
  }, { capture: true, passive: true });
  addEventListener('touchend', e => {
    if (!host || e.touches.length) return;
    const t = e.changedTouches[0];
    if (Math.hypot(t.clientX - sx, t.clientY - sy) > (owed ? 40 : 14)) { owed = 0; return; }   // a swipe, not a tap: no click comes
    const pr = mindHaptic.predict || window.mindPredict, w = owed || (pr ? pr(host) : 0);
    if (!w) return;
    if (!sw) make();
    sw.checked = false;
    sw.style.left = (t.clientX - 32) + 'px'; sw.style.top = (t.clientY - 32) + 'px';
    document.body.appendChild(sw);
    gone = setTimeout(() => { drop(); owed = 0; }, 900);   // no click came (iOS gives none after some long presses)
  }, { capture: true, passive: true });
  // the click lands on the switch: it toggles (the tick), and the click goes on to what was tapped
  addEventListener('click', e => {
    if (!sw || e.target !== sw) return;
    e.stopImmediatePropagation();                         // the page sees only the click passed on, not this one
    owed = 0;
    const to = host && host.isConnected ? host : null, x = e.clientX, y = e.clientY;
    setTimeout(drop, 60);
    if (to) to.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: x, clientY: y, screenX: e.screenX, screenY: e.screenY }));
  }, true);
})();

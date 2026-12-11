/* A tap you can feel (12/11). window.mindHaptic(w), w the control's weight, 0 … 1.
   Android: navigator.vibrate, 8 + 22 × w ms. iPhone Safari has no vibration for web pages, but since iOS 18 a switch
   (<input type="checkbox" switch>) gives the system's light tick when it is toggled, and clicking its label toggles it:
   so a hidden switch is toggled, once for a Light or Careful weight, twice from 0.5, three times from 0.85, 90 ms apart.
   The phone allows it only during a tap (a user activation); outside one it does nothing. mindHaptic.later(w) waits for the
   next one if there is none now (a hold completes while the finger is still down, with no activation: it ticks on release). */
(() => {
  let lab = null, owed = 0;
  const tick = () => {
    if (!lab) {
      lab = document.createElement('label'); lab.setAttribute('aria-hidden', 'true');
      lab.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1;
      lab.appendChild(i); document.body.appendChild(lab);
    }
    lab.click();
  };
  const active = () => !navigator.userActivation || navigator.userActivation.isActive;
  function mindHaptic(w = 0.3) {
    if (!active()) return false;
    if (navigator.vibrate) { navigator.vibrate(Math.round(8 + 22 * w)); return true; }
    const n = w < 0.5 ? 1 : w < 0.85 ? 2 : 3;
    for (let k = 0; k < n; k++) k ? setTimeout(tick, k * 90) : tick();
    return true;
  }
  mindHaptic.later = w => { if (!mindHaptic(w)) owed = Math.max(owed, w || 0.3); };
  addEventListener('pointerup', () => { if (owed) { const w = owed; owed = 0; setTimeout(() => mindHaptic(w), 0); } }, true);
  window.mindHaptic = mindHaptic;
})();

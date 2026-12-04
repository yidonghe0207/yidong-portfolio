/* Art direction uses the original project outputs. Cropping stays in CSS,
   leaving every source image and live experiment intact. */
window.projectCover=function(p,asset){
  if(p.id==='tuneful')return window.TunefulVisuals.cover(window.PortfolioLocale?window.PortfolioLocale.asset('assets/tuneful/'):(document.body.classList.contains('project-page')?'../':'')+'assets/tuneful/');
  if(p.id==='tasteful'){const alt='The Tasteful home screen up close, in front of a softly blurred restaurant: recent meals, grouped by restaurant, ready to post.',t=window.PortfolioLocale?window.PortfolioLocale.t(alt):alt;return `<div class="cover cover-tasteful"><img src="${window.PortfolioLocale?window.PortfolioLocale.asset('assets/tasteful/cover.webp'):(document.body.classList.contains('project-page')?'../':'')+'assets/tasteful/cover.webp'}" alt="${t}" loading="lazy"></div>`;}
  // A still image of the work itself (works that link straight to the piece).
  // An optional looping video plays only while visible (app.js); the still is its poster.
  if(p.coverImage){const t=window.PortfolioLocale?window.PortfolioLocale.t(p.coverAlt):p.coverAlt,url=u=>window.PortfolioLocale?window.PortfolioLocale.asset(u):(document.body.classList.contains('project-page')?'../':'')+u;
    return p.coverVideo?`<div class="cover cover-still cover-${p.id}"><video muted loop playsinline preload="none" poster="${url(p.coverImage)}" data-src="${url(p.coverVideo)}" aria-label="${t}"></video></div>`:`<div class="cover cover-still cover-${p.id}"><img src="${url(p.coverImage)}" alt="${t}" loading="lazy"></div>`;}
  if(p.id==='bytedance')return '<div class="cover cover-bytedance bytedance-stage"></div>';
  if(p.id==='51world')return '<div class="cover cover-51world world-stage" data-active="false"></div>';
  if(p.cover)return `<div class="cover cover-bytedance"><img src="${document.body.classList.contains('project-page')?'../':''}${p.cover}" alt="ByteDance logo in softly glowing blue, lavender and teal on black" loading="lazy"></div>`;
  if(p.id==='fog')return `<div class="cover cover-fog-reel"><video muted loop playsinline preload="none" poster="${asset('fog-gravity/highlight.jpg')}" data-src="${asset('fog-gravity/cover.mp4')}" aria-label="The Fog and The Gravity highlight reel"></video></div>`;
  if(p.id==='ferry')return `<div class="cover cover-ferry"><video muted loop playsinline preload="none" poster="${asset('ferry/highlight.jpg')}" data-src="${asset('ferry/cover.mp4')}" aria-label="The Ferry highlight reel"></video><div class="film-shade"></div></div>`;
  if(p.id==='verbs')return `<div class="cover cover-verbs-reel"><video muted loop playsinline preload="none" poster="${asset('verb-studies/final-cover.jpg')}" data-src="${asset('verb-studies/final-cover.mp4')}" aria-label="Verb Studies final reel"></video></div>`;
  return null;
};

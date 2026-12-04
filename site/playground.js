/* Playground as a sideways photo album (user request, 2026-12-04): the card in the middle
   faces the viewer flat, the others turn away in perspective. Drag, swipe, scroll sideways
   on a trackpad, use the arrow keys or the buttons. A side card is brought to the middle
   first; the middle card opens the piece (new tab). Coming soon cards never open. */
(()=>{
 'use strict';
 const root=document.querySelector('.play-album');if(!root)return;
 const projects=window.PORTFOLIO.works.filter(p=>p.collection==='playground');if(!projects.length)return;
 const t=s=>window.PortfolioLocale?window.PortfolioLocale.t(s):s;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Hosted pieces use site-relative paths; external ones keep their full URL.
 const link=u=>/^[a-z]+:/i.test(u)?u:window.PortfolioLocale?window.PortfolioLocale.asset(u):u;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const visual=p=>p.previewTiles
  ?`<div class="play-art-grid" role="img" aria-label="${escape(p.previewAlt)}">${p.previewTiles.map(a=>`<img src="${escape(a.src)}" alt="" title="${escape(a.alt)}" loading="lazy" draggable="false" style="object-position:${escape(a.position||'50% 50%')}">`).join('')}</div>`
  :`<img src="${escape(p.preview)}" alt="${escape(p.previewAlt)}" loading="lazy" draggable="false">`;
 // A sleeve has thickness: the side cards show a spine with the title, like records on a shelf.
 const spines=p=>['left','right'].map(s=>`<span class="album-spine album-spine-${s}" aria-hidden="true"><span>${escape(p.title)}</span></span>`).join('');
 const card=(p,i)=>p.url
  ?`<a class="album-card" data-index="${i}" data-id="${p.id}" href="${escape(link(p.url))}" target="_blank" rel="noopener noreferrer" draggable="false" aria-label="${escape(t(`Play ${p.title} (opens in a new tab)`))}"><span class="album-face">${visual(p)}</span>${spines(p)}</a>`
  :`<div class="album-card album-soon" data-index="${i}" data-id="${p.id}" tabindex="0" aria-label="${escape(t(`${p.title}, coming soon`))}"><span class="album-face">${visual(p)}</span>${spines(p)}</div>`;
 root.innerHTML=`<div class="album-stage">${projects.map(card).join('')}</div>
 <div class="album-caption" aria-live="polite"></div>
 <div class="album-controls"><button type="button" class="album-step" data-step="-1" aria-label="${escape(t('Previous project'))}">←</button><span class="album-count" aria-hidden="true"></span><button type="button" class="album-step" data-step="1" aria-label="${escape(t('Next project'))}">→</button></div>`;
 const stage=root.querySelector('.album-stage'),cards=[...stage.querySelectorAll('.album-card')],caption=root.querySelector('.album-caption'),count=root.querySelector('.album-count'),steps=[...root.querySelectorAll('.album-step')];
 const last=cards.length-1;
 let pos=Math.min(1,last),target=pos,raf=0,prev=0,active=-1;

 function captionFor(p){
  const links=[];
  if(p.url)links.push(`<a href="${escape(link(p.url))}" target="_blank" rel="noopener noreferrer" aria-label="${escape(t(`Play ${p.title} (opens in a new tab)`))}">${t('Play ↗')}</a>`);
  if(p.repository)links.push(`<a href="${escape(p.repository)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(t(`${p.title} source on GitHub (opens in a new tab)`))}">GitHub ↗</a>`);
  if(p.imageCredit)links.push(`<a href="${escape(p.imageCredit)}" target="_blank" rel="noopener noreferrer">${t('Art: Harvard Art Museums ↗')}</a>`);
  if(!p.url)links.push(`<span class="album-soon-label">${t('Coming soon')}</span>`);
  return `<h3>${escape(p.title)}</h3>${p.description?`<p>${escape(p.description)}</p>`:''}<div class="album-links">${links.join('')}</div>`;
 }
 function setActive(i){
  if(i===active)return;active=i;
  caption.innerHTML=captionFor(projects[i]);count.textContent=(i+1)+' / '+cards.length;
  cards.forEach((c,k)=>c.classList.toggle('is-center',k===i));
  steps[0].disabled=i===0;steps[1].disabled=i===last;
 }
 // Geometry is in card widths; the middle card is flat, neighbours turn away and stack like spines.
 function layout(){
  const w=cards[0].offsetWidth;
  for(const [i,c] of cards.entries()){
   const d=i-pos,a=Math.abs(d),s=Math.sign(d),near=Math.min(a,1),far=Math.max(a-1,0);
   const x=s*(near*.76+far*.2)*w,z=-(near*.34+far*.05)*w,turn=-s*near*62;
   c.style.transform=`translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`;
   c.style.zIndex=String(100-Math.round(a*10));
   c.style.setProperty('--shade',(Math.min(a,2.5)*.16).toFixed(3));
   c.style.visibility=a>3.6?'hidden':'visible';
  }
  setActive(Math.round(Math.max(0,Math.min(last,pos))));
 }
 function tick(now){
  const dt=Math.min(.05,(now-(prev||now))/1000);prev=now;
  pos+=(target-pos)*(1-Math.exp(-dt*9));
  if(Math.abs(target-pos)<.001)pos=target;
  layout();raf=pos===target?0:requestAnimationFrame(tick);if(!raf)prev=0;
 }
 function go(i,{focus=false}={}){
  target=Math.max(0,Math.min(last,i));
  if(focus)cards[target].focus({preventScroll:true});
  if(reduced.matches){pos=target;layout();return;}
  if(!raf){prev=0;raf=requestAnimationFrame(tick);}
 }

 // Drag and swipe (vertical page scrolling stays native: touch-action pan-y).
 let drag=null,moved=false;
 stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,start:pos,id:e.pointerId,last:e.clientX,time:performance.now(),v:0,on:false};moved=false;});
 stage.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x;
  if(!drag.on){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;drag.on=true;moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');cancelAnimationFrame(raf);raf=0;}
  const now=performance.now(),w=cards[0].offsetWidth*.76;
  drag.v=(e.clientX-drag.last)/Math.max(1,now-drag.time);drag.last=e.clientX;drag.time=now;
  let p=drag.start-dx/w;if(p<0)p*=.35;if(p>last)p=last+(p-last)*.35; // resist past the ends
  pos=target=p;layout();
 });
 const end=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(drag.on){const w=cards[0].offsetWidth*.76;stage.classList.remove('is-dragging');go(Math.round(pos-drag.v*140/w));}
  drag=null;
 };
 stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
 stage.addEventListener('dragstart',e=>e.preventDefault());
 // A drag is not a click; a side card comes to the middle instead of opening.
 stage.addEventListener('click',e=>{
  const c=e.target.closest('.album-card');if(!c)return;
  if(moved){e.preventDefault();moved=false;return;}
  const i=+c.dataset.index;if(i!==active||c.classList.contains('album-soon')){e.preventDefault();if(i!==active)go(i);}
 });
 // Trackpads: sideways scrolling turns the pages; vertical scrolling is left to the page.
 let wheelTimer=0;
 stage.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
  e.preventDefault();cancelAnimationFrame(raf);raf=0;
  const w=cards[0].offsetWidth*.76;pos=target=Math.max(-.3,Math.min(last+.3,pos+e.deltaX/w));layout();
  clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>go(Math.round(pos)),120);
 },{passive:false});
 root.addEventListener('keydown',e=>{
  if(e.target.closest('.album-caption'))return;
  const k={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(k){e.preventDefault();go(target+k,{focus:stage.contains(document.activeElement)});}
  else if(e.key==='Home'||e.key==='End'){if(!stage.contains(e.target))return;e.preventDefault();go(e.key==='Home'?0:last,{focus:true});}
 });
 for(const b of steps)b.addEventListener('click',()=>go(target+ +b.dataset.step));
 for(const c of cards)c.addEventListener('focus',()=>{if(+c.dataset.index!==Math.round(target))go(+c.dataset.index);});
 new ResizeObserver(layout).observe(stage);
 reduced.addEventListener?.('change',layout);
 layout();

 // Coming soon: a small bubble follows the pointer over the card (unchanged from the grid).
 const bubble=document.createElement('span');bubble.className='coming-soon-bubble';bubble.textContent=t('Coming soon');bubble.setAttribute('aria-hidden','true');document.body.append(bubble);
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const hide=()=>bubble.classList.remove('is-visible');
 const place=(x,y)=>{bubble.style.left=Math.max(8,Math.min(x+18,innerWidth-bubble.offsetWidth-12))+'px';bubble.style.top=Math.max(8,Math.min(y+18,innerHeight-bubble.offsetHeight-12))+'px';};
 for(const c of stage.querySelectorAll('.album-soon')){
  c.addEventListener('pointermove',e=>{if(!fine.matches||e.pointerType==='touch'||drag?.on)return;place(e.clientX,e.clientY);bubble.classList.add('is-visible');});
  c.addEventListener('pointerleave',hide);
  c.addEventListener('focus',()=>{if(!c.matches(':focus-visible'))return;const r=c.getBoundingClientRect();place(r.left+16,r.top+16);bubble.classList.add('is-visible');});
  c.addEventListener('blur',hide);
 }
 window.addEventListener('scroll',hide,{passive:true});
 window.addEventListener('resize',hide);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
})();

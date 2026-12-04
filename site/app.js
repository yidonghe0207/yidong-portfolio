(()=>{
'use strict';
const cfg=window.PORTFOLIO,$=s=>document.querySelector(s),reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
const detail=document.body.classList.contains('project-page'),base=window.PortfolioLocale?window.PortfolioLocale.asset('prototypes/'):(detail?'../../prototypes/':'../prototypes/'),asset=n=>base+'assets/'+n,href=id=>window.PortfolioLocale?window.PortfolioLocale.prefix+'work/'+id+'.html':(detail?'':'work/')+id+'.html',link=u=>/^[a-z]+:/i.test(u)?u:window.PortfolioLocale?window.PortfolioLocale.asset(u):(detail?'../':'')+u;
const hero=$('.hero'),dialog=$('.info-dialog'),grids=document.querySelectorAll('.work-grid');let paused=reduced.matches||!!navigator.connection?.saveData,heroVisible=!!hero,hoverWork=false,mouseActive=false,raf=0,last=0,colour=0,opacity=0;
const pointer={x:innerWidth/2,y:innerHeight/2,tx:innerWidth/2,ty:innerHeight/2};
function media(p,extra=''){const cover=window.projectCover?.(p,asset);if(cover)return cover;return p.video?`<video muted loop playsinline preload="metadata" poster="${asset(p.image)}" ${extra}><source src="${asset(p.video)}" type="video/webm"></video>`:`<img src="${asset(p.image)}" alt="${p.title}" ${extra}>`;}
// Selected work and Experience share one tile design; each grid lists its own collection.
grids.forEach(grid=>{const collection=grid.dataset.collection||'work';grid.innerHTML=cfg.works.filter(p=>!p.study&&!p.draft&&(p.collection||'work')===collection).map(p=>{
  const tag=p.previewOnly?'article':'a';
  // Works with a url open the finished piece itself in a new tab; the rest open their project page.
  const attributes=p.previewOnly?`aria-label="${p.title}"`:p.url?`href="${link(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="Explore ${p.title} (opens in a new tab)"`:`href="${href(p.id)}" aria-label="Explore ${p.title}"`;
  return `<${tag} class="work-tile${p.previewOnly?' work-preview':''}" data-id="${p.id}" ${attributes}><div class="tile-visual">${media(p,'loading="lazy"')}${p.previewOnly?'':'<span class="tile-open" aria-hidden="true">↗</span>'}</div><div class="tile-meta"><h3>${p.title}</h3></div><p class="tile-description">${p.description}</p></${tag}>`;
}).join('');});
const floats=[];
// Floating works (user request, 2026-12-04: the newer work floats too). Works ride in lanes: a lane's works share its
// speed and follow one another along a track a little longer than the hero, so they never run into each other and four
// or five show at once; a work that leaves the top rejoins its lane below the fold. Per work: lane, x and width as
// fractions of the window, then where it starts along the lane as a fraction of the hero height (pushed further down
// only if it would come closer than the lane's gap to the work before it).
const floatPlans={
 wide:{lanes:{left:{speed:7,gap:.12,tail:.30},right:{speed:8.5,gap:.12,tail:.12}},works:[['tasteful','right',.62,.28,.06],['verbs','right',.67,.24,.60],['beachcombing','right',.63,.26,.95],['ferry','right',.60,.30,1.30],['fog','left',.03,.24,.30],['mind','left',.05,.22,.80],['grief-is-gone','left',.02,.23,1.30]]},
 phone:{lanes:{all:{speed:8,gap:.08,tail:.08}},works:[['tasteful','all',.30,.66,.10],['mind','all',.04,.50,.60],['beachcombing','all',.46,.50,.80],['fog','all',.04,.50,1.00],['ferry','all',.30,.64,1.20],['verbs','all',.46,.50,1.45],['grief-is-gone','all',.04,.50,1.65]]}
},floatRatio={fog:1.90476,ferry:1.7};
let floatMode='',lanes={};
// Elements follow the Selected work order, which is also the keyboard order.
if(hero){for(const p of cfg.works){if(!floatPlans.wide.works.some(w=>w[0]===p.id))continue;const el=document.createElement('a');el.className='float-work';el.dataset.id=p.id;
 if(p.url){el.href=link(p.url);el.target='_blank';el.rel='noopener noreferrer';el.setAttribute('aria-label','Explore '+p.title+' (opens in a new tab)');}else{el.href=href(p.id);el.setAttribute('aria-label','Explore '+p.title);}
 const ratio=floatRatio[p.id]||16/9;el.style.setProperty('--ratio',String(ratio));el.innerHTML=`<div class="float-media">${media(p)}</div>`;$('.floating-works').append(el);floats.push({el,id:p.id,ratio,lane:null,base:0,y:0,height:0,left:0});}
new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting},{threshold:0}).observe(hero);
}
let layoutHeight=hero?.clientHeight||innerHeight;
// Size the works, stack each lane from its start, and make the lane's track long enough that a work leaving the top
// always rejoins below the fold. Switching between the phone and wide plans starts the lanes from the beginning.
function layout(){
 const H=hero?.clientHeight||innerHeight,W=innerWidth,mode=W<580?'phone':'wide',plan=floatPlans[mode],stats={};
 if(mode!==floatMode){floatMode=mode;lanes={};for(const [name,l] of Object.entries(plan.lanes))lanes[name]={...l,offset:0,velocity:1,hold:false,track:1};}
 else if(H!==layoutHeight)for(const l of Object.values(lanes))l.offset*=H/layoutHeight;
 for(const [id,lane,x,w,start] of plan.works){const f=floats.find(f=>f.id===id);if(!f)continue;
  const width=mode==='phone'?W*w:Math.min(W*w,id==='ferry'?640:490);f.el.style.setProperty('--w',width+'px');f.height=width/f.ratio;f.left=mode==='phone'?W*x:Math.min(W-width-24,W*x);f.lane=lanes[lane];
  const s=stats[lane];f.base=s?Math.max(start*H,s.end+f.lane.gap*H):start*H;if(s){s.end=f.base+f.height;s.max=Math.max(s.max,f.height);}else stats[lane]={start:f.base,end:f.base+f.height,max:f.height};}
 for(const [name,s] of Object.entries(stats)){const l=lanes[name];l.track=Math.max(s.end-s.start+l.tail*H,s.end+80,H+s.max+150);if(reduced.matches)l.offset=0;l.offset%=l.track;}
 placeFloats();layoutHeight=H;}
function placeFloats(){for(const f of floats){const l=f.lane;if(!l)continue;const top=-f.height-75;f.y=top+((f.base-l.offset-top)%l.track+l.track)%l.track;f.el.style.transform=`translate3d(${f.left}px,${f.y}px,0)`;}}
let phraseIndex=0,travel=0,phraseTime=0,phraseTimer=0,contextTimer=0,previousPointer=null,hoveredWork=null,focusedWork=null,activeWork=null;
const phraseEl=$('#phrase'),tileStates=[];
function changePhrase(text,immediate=false){if(!phraseEl)return;clearTimeout(phraseTimer);travel=0;phraseTime=performance.now();if(phraseEl.textContent===text){phraseEl.classList.remove('changing');return;}if(reduced.matches||immediate){phraseEl.textContent=text;phraseEl.classList.remove('changing');return;}phraseEl.classList.add('changing');phraseTimer=setTimeout(()=>{phraseEl.textContent=text;phraseEl.classList.remove('changing')},125);}
function nextPhrase(){if(!phraseEl||activeWork||window.PortfolioNav?.busy)return;phraseIndex=(phraseIndex+1)%cfg.phrases.length;changePhrase(cfg.phrases[phraseIndex]);}
function updateContext(){
  activeWork=hoveredWork||focusedWork;hoverWork=!!activeWork;travel=0;clearTimeout(contextTimer);document.body.classList.toggle('work-attention',!!activeWork);document.body.dataset.activeWork=activeWork?.dataset.id||'';floats.forEach(f=>f.el.classList.toggle('is-current',f.el===activeWork));
  // Hovering or focusing a work stops its whole lane, so the works behind it cannot catch up.
  for(const l of Object.values(lanes))l.hold=floats.some(f=>f.lane===l&&(f.el===hoveredWork||f.el===focusedWork));
  const work=activeWork;
  if(work){contextTimer=setTimeout(()=>{if(activeWork===work)changePhrase(cfg.projectPhrases[work.dataset.id]||cfg.phrases[phraseIndex]);},110);}
  else contextTimer=setTimeout(()=>{if(!activeWork)changePhrase(cfg.phrases[phraseIndex]);},500);
}
document.querySelectorAll('.float-work,.work-tile').forEach(el=>{
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;hoveredWork=el;updateContext();});
  el.addEventListener('pointerleave',()=>{if(hoveredWork===el)hoveredWork=null;updateContext();});
  el.addEventListener('focus',()=>{if(el.matches(':focus-visible')){focusedWork=el;updateContext();}});
  el.addEventListener('blur',()=>{if(focusedWork===el)focusedWork=null;updateContext();});
  el.addEventListener('pointerdown',()=>el.classList.add('is-pressed'));
  if(el.classList.contains('work-tile')){
    const visual=el.querySelector('.tile-visual'),s={el,visual,x:0,y:0,tx:0,ty:0,active:false};tileStates.push(s);
    function target(e){const r=visual.getBoundingClientRect(),x=Math.max(0,Math.min(r.width,e.clientX-r.left)),y=Math.max(0,Math.min(r.height,e.clientY-r.top));const d=[x,r.width-x,y,r.height-y],edge=d.indexOf(Math.min(...d));s.tx=edge===0?0:edge===1?r.width:x;s.ty=edge===2?0:edge===3?r.height:y;el.style.setProperty('--visual-height',r.height+'px');}
    el.addEventListener('pointerenter',e=>{s.active=true;target(e);s.x=s.tx;s.y=s.ty;});el.addEventListener('pointermove',target);el.addEventListener('pointerleave',()=>s.active=false);
    el.addEventListener('focus',()=>{const r=visual.getBoundingClientRect();s.tx=r.width/2;s.ty=r.height;s.active=true;el.style.setProperty('--visual-height',r.height+'px');});el.addEventListener('blur',()=>s.active=false);
  }
});
['pointerup','pointercancel','dragstart'].forEach(event=>document.addEventListener(event,()=>document.querySelectorAll('.is-pressed').forEach(el=>el.classList.remove('is-pressed'))));
// Measure the longest phrase once per viewport/font change. Only the words change;
// the lead-in and brackets keep their positions, including on small screens.
function measurePhraseSlot(){
  if(!phraseEl)return;
  const line=$('.second-line'),wrap=$('.phrase-wrap'),lead=$('.phrase-lead'),font=getComputedStyle(line);
  const probe=document.createElement('em');Object.assign(probe.style,{position:'fixed',visibility:'hidden',whiteSpace:'nowrap',fontFamily:font.fontFamily,fontSize:font.fontSize,fontWeight:font.fontWeight,fontVariationSettings:font.fontVariationSettings,fontStyle:'italic',letterSpacing:getComputedStyle(phraseEl).letterSpacing});document.body.append(probe);
  let longest=0;for(const text of [...cfg.phrases,...Object.values(cfg.projectPhrases)]){probe.textContent=text;longest=Math.max(longest,probe.getBoundingClientRect().width);}probe.remove();
  const mobile=innerWidth<=580,available=$('.introduction').clientWidth-40,brackets=parseFloat(font.fontSize)*.76;
  const maxSlot=Math.max(100,available-(mobile?0:lead.getBoundingClientRect().width+parseFloat(font.fontSize)*.22)-brackets),slot=Math.min(longest+6,maxSlot),size=parseFloat(font.fontSize)*Math.min(1,(slot-6)/longest);
  wrap.style.setProperty('--phrase-width',slot+'px');wrap.style.setProperty('--phrase-size',size+'px');
}
document.fonts?.ready.then(measurePhraseSlot);
$('.phrase-next')?.addEventListener('click',nextPhrase);
function showInfo(type){const content=$('#info-content');if(type==='about'){content.innerHTML='<h2>Yidong He <span lang="zh-CN">何宜东</span></h2><p>I work across AI, interaction, and spatial design — exploring how ideas become things we can see, use, and feel.</p><p>My experience also includes AI product work at 51WORLD and model evaluation at ByteDance.</p><p><a href="'+cfg.links.linkedin+'" target="_blank" rel="noopener noreferrer">Find me on LinkedIn ↗</a></p>';}else{content.innerHTML='<h2>Résumé</h2><p>The résumé will be added here soon.</p><p><a href="'+cfg.links.linkedin+'" target="_blank" rel="noopener noreferrer">View LinkedIn ↗</a></p>';}
content.querySelector('h2').id='info-title';dialog.showModal();mouseActive=false;document.body.classList.remove('fog-ready');syncVideos();}
document.querySelectorAll('[data-about]').forEach(b=>b.addEventListener('click',()=>showInfo('about')));
document.querySelectorAll('[data-link]').forEach(b=>b.addEventListener('click',()=>{const link=cfg.links[b.dataset.link];if(link)location.href=link;else showInfo(b.dataset.link)}));
$('.close-dialog')?.addEventListener('click',()=>dialog.close());dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog?.addEventListener('close',syncVideos);
const vids=[...document.querySelectorAll('video')],visibleVideos=new WeakSet();
function syncVideos(){for(const v of vids){if(v.controls)continue;if(visibleVideos.has(v)&&!paused&&!document.hidden&&!dialog?.open){window.PortfolioMedia?.load(v);v.play().catch(()=>{});}else v.pause();}}
const mediaObserver=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visibleVideos.add(e.target);else visibleVideos.delete(e.target);}syncVideos();},{threshold:.04});vids.forEach(v=>mediaObserver.observe(v));
function setMotion(value){paused=value;document.body.classList.toggle('motion-paused',value);const b=$('.motion-toggle');if(b){b.setAttribute('aria-pressed',String(value));b.innerHTML=value?'Resume motion <span aria-hidden="true">▷</span>':'Pause motion <span aria-hidden="true">Ⅱ</span>';}syncVideos();}
$('.motion-toggle')?.addEventListener('click',()=>setMotion(!paused));setMotion(paused);
function resize(){layout();measurePhraseSlot();}
window.addEventListener('resize',resize);resize();
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;pointer.tx=e.clientX;pointer.ty=e.clientY;mouseActive=true;hoverWork=!!e.target.closest('.float-work,.work-tile,.project-studies a');if(previousPointer&&heroVisible&&!paused&&!dialog?.open&&!activeWork&&!window.PortfolioNav?.busy&&!e.target.closest('a,button')){const distance=Math.hypot(e.clientX-previousPointer.x,e.clientY-previousPointer.y);if(distance>2)travel+=distance;if(travel>180&&performance.now()-phraseTime>1400)nextPhrase();}previousPointer={x:e.clientX,y:e.clientY};});
document.documentElement.addEventListener('pointerleave',()=>{mouseActive=false;document.body.classList.remove('fog-ready')});document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){mouseActive=false;document.body.classList.remove('fog-ready')}});
document.addEventListener('focusin',()=>{if(!mouseActive)document.body.classList.remove('fog-ready')});
function frame(time){const dt=Math.min((time-last)/1000||0,.045);last=time;
if(hero){const progress=Math.max(0,Math.min(1,scrollY/(hero.clientHeight*.72)));hero.style.setProperty('--scroll-progress',progress);}
if(heroVisible&&!paused&&!dialog?.open&&!window.PortfolioNav?.busy){const drift=dt*(1-Math.min(.7,scrollY/hero.clientHeight));for(const l of Object.values(lanes)){const target=l.hold?0:1;l.velocity+=(target-l.velocity)*(1-Math.exp(-dt/(l.hold?.1:.4)));if(Math.abs(l.velocity-target)<.006)l.velocity=target;l.offset=(l.offset+l.speed*l.velocity*drift)%l.track;}placeFloats();}
for(const s of tileStates){if(!s.active)continue;const ease=reduced.matches?1:1-Math.exp(-dt/.085);s.x+=(s.tx-s.x)*ease;s.y+=(s.ty-s.y)*ease;s.el.style.setProperty('--glow-x',s.x+'px');s.el.style.setProperty('--glow-y',s.y+'px');}
raf=requestAnimationFrame(frame);}
function start(){cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else start();syncVideos()});reduced.addEventListener('change',()=>{setMotion(reduced.matches);if(reduced.matches){document.body.classList.remove('fog-ready');}layout()});start();
// Real, existing studies are loaded on demand so the portfolio does not run several WebGL scenes at once.
const launch=$('.launch-study');launch?.addEventListener('click',()=>{const stage=$('.study-stage');if(stage.classList.contains('open'))return;const id=launch.dataset.study;stage.innerHTML=`<iframe title="${id} interactive study" src="${base}studies/${id}/index.html" allow="autoplay"></iframe><button class="close-study">Close experiment ↑</button>`;stage.classList.add('open');launch.hidden=true;stage.querySelector('.close-study').onclick=closeStudy;stage.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});});
function closeStudy(){const stage=$('.study-stage');stage?.replaceChildren();stage?.classList.remove('open');if(launch){launch.hidden=false;launch.focus();}}
window.addEventListener('message',e=>{const f=$('.study-stage iframe');if(f&&e.source===f.contentWindow&&e.data==='portfolio:close-study')closeStudy()});

let returnFocus=null;
function saveHome(link){if(!hero)return;if(link?.dataset.id)returnFocus={kind:link.classList.contains('float-work')?'float-work':'work-tile',id:link.dataset.id};const snapshot={url:location.href,scroll:scrollY,height:hero.clientHeight,paused,phraseIndex,phrase:phraseEl.textContent,focus:returnFocus,floats:{mode:floatMode,lanes:Object.fromEntries(Object.entries(lanes).map(([name,l])=>[name,l.offset]))}};window.PortfolioNav?.store.set(':home',snapshot);try{history.replaceState({...history.state,portfolioHome:snapshot},'');}catch{}}
function restoreHome(){
  if(!hero)return;
  const s=history.state?.portfolioHome||window.PortfolioNav?.store.get(':home');if(!s||!Number.isFinite(s.scroll))return;
  hoveredWork=focusedWork=activeWork=null;hoverWork=false;document.body.classList.remove('work-attention');document.body.dataset.activeWork='';floats.forEach(f=>f.el.classList.remove('is-current'));clearTimeout(contextTimer);clearTimeout(phraseTimer);travel=0;previousPointer=null;
  phraseIndex=Number.isInteger(s.phraseIndex)?Math.max(0,Math.min(cfg.phrases.length-1,s.phraseIndex)):0;
  const valid=[...cfg.phrases,...Object.values(cfg.projectPhrases)];changePhrase(valid.includes(s.phrase)?s.phrase:cfg.phrases[phraseIndex],true);setMotion(reduced.matches||!!s.paused);
  if(s.floats?.mode===floatMode&&s.floats.lanes&&s.height>0)for(const [name,l] of Object.entries(lanes)){const offset=s.floats.lanes[name];if(Number.isFinite(offset))l.offset=(offset*hero.clientHeight/s.height)%l.track;}
  for(const l of Object.values(lanes)){l.hold=false;l.velocity=1;}placeFloats();
  returnFocus=s.focus;window.scrollTo({top:s.scroll,behavior:'instant'});
  if(returnFocus&&cfg.works.some(p=>p.id===returnFocus.id)&&['float-work','work-tile'].includes(returnFocus.kind))document.querySelector('.'+returnFocus.kind+'[data-id="'+returnFocus.id+'"]')?.focus({preventScroll:true});
}
window.addEventListener('portfolio:depart',e=>saveHome(e.detail.link));
window.addEventListener('pagehide',()=>{saveHome();cancelAnimationFrame(raf);});
window.addEventListener('pageshow',e=>{if(e.persisted){restoreHome();start();syncVideos();}});
if(window.PortfolioNav?.returning)restoreHome();
window.PortfolioNav?.ready();
})();

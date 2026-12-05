(()=>{
 const bar=document.querySelector('.site-header');if(!bar)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const items=[...bar.querySelectorAll('nav a,nav button')],work=items[0],play=items.find(item=>item.getAttribute('href')?.endsWith('#playground')),playSection=document.getElementById('playground'),dialog=document.querySelector('.info-dialog');let dialogButton=null;
 const about=items.find(item=>item.hasAttribute('data-about-page'));
 const experience=items.find(item=>item.getAttribute('href')?.endsWith('#experience')),experienceSection=document.getElementById('experience');
 const reached=section=>section&&section.getBoundingClientRect().top<=innerHeight*.55;
 function currentSection(){const collection=document.body.dataset.collection;if(about&&collection==='about')return about;if(play&&(collection==='playground'||reached(playSection)))return play;if(experience&&(collection==='experience'||reached(experienceSection)))return experience;return work;}
 function selection(){const selected=dialog?.open&&dialogButton?dialogButton:currentSection();items.forEach(item=>{item.classList.toggle('is-active',item===selected);if(item===work||item===experience||item===play||item===about){if(item===selected)item.setAttribute('aria-current',playSection?'location':'page');else item.removeAttribute('aria-current');}if(item.matches('button'))item.setAttribute('aria-expanded',String(item===selected&&!!dialog?.open));});}
 bar.addEventListener('click',e=>{const button=e.target.closest('nav button[data-about]');if(button){dialogButton=button;selection();}});
 if(dialog)new MutationObserver(selection).observe(dialog,{attributes:true,attributeFilter:['open']});selection();
 // Each separate glass surface gets a map sized to its own rounded rectangle.
 function attachLens(bar,index){
 bar.classList.add('glass-surface');
 const filterId='liquid-lens-'+index;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.cssText='position:fixed;pointer-events:none';
 svg.innerHTML='<defs><filter id="liquid-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage result="lens-map" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="lens-map" scale="18" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
 svg.innerHTML=svg.innerHTML.replace('id="liquid-lens"','id="'+filterId+'"');
 document.body.append(svg);
 const lens=document.createElement('span');lens.className='glass-lens';lens.setAttribute('aria-hidden','true');bar.prepend(lens);
 if(/Chrome|Chromium|Edg\//.test(navigator.userAgent)&&CSS.supports('backdrop-filter','url("#'+filterId+'")')){bar.classList.add('refractive');lens.style.backdropFilter='url("#'+filterId+'") blur(.65px) saturate(135%)';}
 const map=svg.querySelector('feImage'),displacement=svg.querySelector('feDisplacementMap');
 function makeLens(){
  const box=bar.getBoundingClientRect(),w=Math.round(box.width),h=Math.round(box.height),radius=Math.min(parseFloat(getComputedStyle(bar).borderRadius)||18,w/2,h/2);
  if(!w||!h)return;const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h);
  const sdf=(x,y)=>{const qx=Math.abs(x-w/2)-(w/2-radius),qy=Math.abs(y-h/2)-(h/2-radius);return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-radius;};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const depth=-sdf(x+.5,y+.5),bend=depth>0&&depth<15?Math.sin(depth/15*Math.PI)**2:0;
   const dx=sdf(x+1,y)-sdf(x-1,y),dy=sdf(x,y+1)-sdf(x,y-1),length=Math.hypot(dx,dy)||1,i=(y*w+x)*4;
   pixels.data[i]=128+dx/length*bend*105;pixels.data[i+1]=128+dy/length*bend*105;pixels.data[i+2]=128;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);map.setAttribute('href',canvas.toDataURL());
 }
 new ResizeObserver(makeLens).observe(bar);makeLens();
 let x=30,y=0,tx=30,ty=0,power=18,targetPower=18,raf=0,last=0;
 function paint(now){
  const ease=reduced.matches?1:1-Math.exp(-Math.min((now-last)||16,50)/95);last=now;
  x+=(tx-x)*ease;y+=(ty-y)*ease;power+=(targetPower-power)*ease;
  bar.style.setProperty('--glass-x',x+'%');bar.style.setProperty('--glass-y',y+'%');
  bar.style.setProperty('--glass-angle',(100+(x-50)*.35)+'deg');displacement.setAttribute('scale',power.toFixed(2));
  if(Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(targetPower-power)>.08)raf=requestAnimationFrame(paint);else raf=0;
 }
 function start(){if(!raf){last=performance.now();raf=requestAnimationFrame(paint);}}
 bar.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=bar.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*100;ty=(e.clientY-r.top)/r.height*100;targetPower=reduced.matches?18:24;start();});
 bar.addEventListener('pointerleave',()=>{tx=30;ty=0;targetPower=18;start();});
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);raf=0;});
 }
 const name=bar.querySelector('.wordmark'),label=document.createElement('span');
 const projectTitle=document.body.classList.contains('project-page')?document.querySelector('.case-title h1,.project-header h1'):null;
 const title=projectTitle?.textContent.trim().replace(/\s+/g,' '),chinese=document.documentElement.lang.startsWith('zh');
 label.className='glass-label';
 if(title){
  name.classList.add('project-home');
  const arrow=document.createElement('span'),text=document.createElement('span');
  arrow.className='home-arrow';arrow.textContent='←';arrow.setAttribute('aria-hidden','true');
  text.className='home-project-name';text.textContent=title;label.append(arrow,text);
  name.setAttribute('aria-label',chinese?`${title} — 返回首页`:`${title} — Back to home`);
  name.title=chinese?`${title} · 返回首页`:`${title} · Back to home`;
 }else{
  const text=document.createElement('span'),ball=homeBall();
  text.className='home-name';text.textContent=name.textContent.trim();
  if(ball)label.append(ball);label.append(text);
 }
 name.replaceChildren(label);
 // Identity mark (user choice, 2026-12-04): the favicon's halftone ball before the name. Its light
 // turns toward a nearby pointer; hover or focus rolls it a quarter turn (the 45° screen lands back
 // on itself) and fills the dots out a little. Project pages keep their back arrow instead.
 function homeBall(){
  const holder=document.createElement('span'),canvas=document.createElement('canvas'),ctx=canvas.getContext?.('2d');
  if(!ctx)return null;
  holder.className='home-ball';holder.setAttribute('aria-hidden','true');holder.append(canvas);
  const S=24,R=11.5,P=2.6,TAU=Math.PI*2,st={lx:0,ly:0,ink:.92,angle:Math.PI/4,target:Math.PI/4};
  let on=false,px=-1e4,py=-1e4,raf=0,last=0,dpr=0;
  function draw(){
   const ratio=Math.min(3,window.devicePixelRatio||1);
   if(ratio!==dpr){dpr=ratio;canvas.width=canvas.height=Math.round(S*ratio);}
   ctx.setTransform(dpr,0,0,dpr,S/2*dpr,S/2*dpr);ctx.clearRect(-S/2,-S/2,S,S);ctx.fillStyle=getComputedStyle(holder).color;
   const n=Math.ceil(R/P*1.42)+1,ca=Math.cos(st.angle),sa=Math.sin(st.angle),ln=Math.hypot(st.lx,st.ly,1);ctx.beginPath();
   for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    const x=(i*ca-j*sa)*P,y=(i*sa+j*ca)*P,q=(x*x+y*y)/(R*R);if(q>=1)continue;
    const r=P*.5*st.ink*Math.max(0,(x/R*st.lx+y/R*st.ly+Math.sqrt(1-q))/ln);if(r<.18)continue;
    ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU);
   }
   ctx.fill();
  }
  function frame(now){
   const dt=Math.min(.05,(now-last)/1000||0),still=reduced.matches;last=now;
   const box=holder.getBoundingClientRect(),dx=px-(box.left+box.width/2),dy=py-(box.top+box.height/2),d=Math.hypot(dx,dy)||1,near=still?0:Math.max(0,1-d/520);
   const lx=dx/d*.8*near,ly=dy/d*.8*near,ink=on?1.08:.92,e=still?1:1-Math.exp(-dt/.12),ea=still?1:1-Math.exp(-dt/.16);
   st.lx+=(lx-st.lx)*e;st.ly+=(ly-st.ly)*e;st.ink+=(ink-st.ink)*e;st.angle+=(st.target-st.angle)*ea;draw();
   raf=Math.abs(lx-st.lx)+Math.abs(ly-st.ly)+Math.abs(ink-st.ink)<.004&&Math.abs(st.target-st.angle)<.002?0:requestAnimationFrame(frame);
  }
  function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame);}}
  const hover=value=>{if(value&&!on&&!reduced.matches)st.target+=Math.PI/2;on=value;kick();};
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=e.clientX;py=e.clientY;kick();},{passive:true});
  document.documentElement.addEventListener('mouseleave',()=>{px=py=-1e4;kick();});
  name.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hover(true);});
  name.addEventListener('pointerleave',()=>hover(false));
  name.addEventListener('focus',()=>{if(name.matches(':focus-visible'))hover(true);});
  name.addEventListener('blur',()=>hover(false));
  name.addEventListener('transitionend',kick);
  // Redraw in the new ink when the theme flips.
  new MutationObserver(kick).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
  requestAnimationFrame(draw);
  return holder;
 }
 [name,bar.querySelector('nav')].forEach(attachLens);
 // Carry only capsule width across full-page navigation; the destination keeps
 // its own localized title, link and responsive layout.
 const islandKey='yidong-glass-home-journey';let incoming;
 try{incoming=JSON.parse(sessionStorage.getItem(islandKey));sessionStorage.removeItem(islandKey);}catch{}
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin||url.pathname===location.pathname)return;
  try{sessionStorage.setItem(islandKey,JSON.stringify({path:url.pathname,width:name.getBoundingClientRect().width,time:Date.now()}));}catch{}
 },true);
 let morph;
 function arrive(){
  if(projectTitle)window.PortfolioNav?.ready();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(reduced.matches||!incoming||incoming.path!==location.pathname||Date.now()-incoming.time>10000)return;
  const width=name.getBoundingClientRect().width,from=Math.min(incoming.width,parseFloat(getComputedStyle(name).maxWidth)||incoming.width);
  if(!Number.isFinite(from)||Math.abs(from-width)<2)return;
  morph=name.animate([{width:from+'px'},{width:width+'px'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'});
  label.animate([{opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:360,delay:70,fill:'backwards',easing:'ease-out'});
 }));}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrive,{once:true});else arrive();
 window.addEventListener('pagehide',()=>morph?.cancel());
 const update=()=>{bar.classList.toggle('is-scrolled',scrollY>40);selection();};
 window.addEventListener('scroll',update,{passive:true});update();

})();

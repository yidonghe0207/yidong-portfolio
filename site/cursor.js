/* Halftone cursor (user request, 2026-12-04). A small dot-screen sphere on the favicon's 45° screen, drawn on a
   canvas and blended with `difference`, so it reads white on dark and black on light without knowing the theme.
   Mouse and pen only: touch keeps the system behaviour, and until the script knows where the pointer is the
   native cursor stays. States:
     rest   a soft, grainy dot;
     link   anything clickable: the ball opens into a ring of dots (the label stays readable inside it), larger
            and slowly turning;
     open   the centre album card: as link, with ‹ › for dragging;
     dragx  the rest of the album: arrows ‹ ›;   dragy  the case-study scroll rail: arrows ˄ ˅;
     zoom   images that open larger: the ring with a plus of dots inside;
     text   text fields: hidden, the native I-beam shows;   away  iframes: hidden, the frame draws its own.
   Pressing squeezes it back into a small dense ball; releasing springs it out again and sends out a ring of dots.
   Dragging a link or image natively hands the cursor to the system until the mouse moves again.
   Moving fast lets the dense centre trail a little behind. Reduced motion: no spin, trail, ripple or easing.
   The element is a manual popover so it stays above modal dialogs (it is re-raised whenever one opens); without
   popover support (Safari before 17) the system cursor takes over while a modal is open, and in fullscreen. */
(()=>{
 'use strict';
 const root=document.documentElement;
 if(!window.CanvasRenderingContext2D||!window.matchMedia)return;
 const fine=matchMedia('(hover:hover) and (pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const KEY='yidong-cursor',BOX=136,TAU=Math.PI*2,BASE_ANGLE=Math.PI/4;
 const ZOOM='.ferry-image,.language-hero-image,.language-image,.evidence-crop,.ground-image,.research-image,[data-cursor=zoom]';
 const TEXT='input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit],[type=reset],[type=color],[type=file],[type=image]),textarea,[contenteditable]:not([contenteditable=false])';
 const LINK='a[href],button,select,summary,label[for],input,[role=button],[role=link],[role=tab],[role=switch],[role=menuitem],[role=option],[data-cursor=link]';
 // r radius (px), pitch dot spacing, ink dot size (1 = neighbours touch at the centre), hollow (0 ball, 1 ring),
 // spin turns/s, arrows, plus.
 const SHAPES={
  rest:{r:9,pitch:3.1,ink:.92,hollow:0,spin:0,ax:0,ay:0,plus:0},
  link:{r:17,pitch:3,ink:.9,hollow:1,spin:.06,ax:0,ay:0,plus:0},
  open:{r:19,pitch:3.1,ink:.9,hollow:1,spin:.06,ax:1,ay:0,plus:0},
  dragx:{r:14,pitch:3.4,ink:.92,hollow:0,spin:0,ax:1,ay:0,plus:0},
  dragy:{r:12,pitch:3.3,ink:.92,hollow:0,spin:0,ax:0,ay:1,plus:0},
  zoom:{r:18,pitch:3.1,ink:.9,hollow:1,spin:0,ax:0,ay:0,plus:1}
 };
 SHAPES.text=SHAPES.away=SHAPES.rest;

 let wrap,canvas,ctx,dpr=1,enabled=false,blocked=false,known=false,inside=true,pressed=false,mode='rest',raf=0,last=0;
 let x=-200,y=-200,lastMoveTime=0,lastEventTime=0,rawVx=0,rawVy=0,vx=0,vy=0;
 const s={...SHAPES.rest,rv:0,angle:BASE_ANGLE},ripples=[];

 function modeFor(t){
  if(!t||t.nodeType!==1)return 'rest';
  if(t.tagName==='IFRAME')return 'away';
  if(t.closest(TEXT))return 'text';
  if(t.closest('.case-scroll-rail'))return 'dragy';
  if(t.closest(ZOOM))return 'zoom';
  if(t.closest('.album-card.is-center'))return 'open';
  if(t.closest('.album-stage,[data-cursor=drag]'))return 'dragx';
  const hit=t.closest(LINK);
  if(hit&&!hit.matches(':disabled,[aria-disabled=true]'))return 'link';
  return 'rest';
 }
 const modeAt=()=>modeFor(document.elementFromPoint(x,y));

 function build(){
  if(wrap)return;
  wrap=document.createElement('div');wrap.className='halftone-cursor';wrap.setAttribute('aria-hidden','true');
  canvas=document.createElement('canvas');ctx=canvas.getContext('2d');wrap.append(canvas);
  if(typeof wrap.showPopover==='function')wrap.popover='manual';
  document.body.append(wrap);raise();
  // A modal dialog opens in the top layer; lift the cursor back above it.
  new MutationObserver(()=>raise(true)).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 }
 function native(){root.classList.toggle('has-cursor',enabled&&!blocked&&!document.fullscreenElement);}
 function raise(again){
  if(!wrap)return;
  if(typeof wrap.showPopover!=='function'){blocked=[...document.querySelectorAll('dialog[open]')].some(d=>{try{return d.matches(':modal');}catch{return true;}});native();show();return;}
  try{if(again&&wrap.matches(':popover-open'))wrap.hidePopover();if(!wrap.matches(':popover-open'))wrap.showPopover();}catch{}
 }
 function place(){if(wrap)wrap.style.transform=`translate3d(${x-BOX/2}px,${y-BOX/2}px,0)`;}
 function show(){
  if(!wrap)return;
  const visible=enabled&&known&&inside&&!blocked&&mode!=='text'&&mode!=='away'&&!document.fullscreenElement;
  wrap.classList.toggle('is-visible',visible);wrap.dataset.state=pressed?mode+' pressed':mode;
 }
 function setMode(next){if(next===mode)return;mode=next;show();kick();}
 function enable(){
  if(enabled)return;
  enabled=true;build();native();show();kick();
 }
 function disable(){enabled=false;pressed=false;native();show();}

 function target(){
  const t=SHAPES[mode]||SHAPES.rest;
  return pressed?{...t,r:Math.max(7,t.r*.6),ink:Math.min(1.15,t.ink*1.25),hollow:0,spin:0}:t;
 }
 function settle(dt){
  const t=target();
  if(reduced.matches){Object.assign(s,{r:t.r,pitch:t.pitch,ink:t.ink,hollow:t.hollow,ax:t.ax,ay:t.ay,plus:t.plus,rv:0});vx=vy=0;ripples.length=0;return true;}
  // The radius rides a slightly bouncy spring (it overshoots a touch on release); the rest ease straight in.
  const k=520,c=2*Math.sqrt(k)*.6;s.rv+=((t.r-s.r)*k-s.rv*c)*dt;s.r+=s.rv*dt;
  const e=1-Math.exp(-dt/.085);for(const n of ['pitch','ink','hollow','ax','ay','plus'])s[n]+=(t[n]-s[n])*e;
  s.angle=(s.angle+t.spin*TAU*dt)%TAU;
  if(performance.now()-lastMoveTime>60){rawVx=0;rawVy=0;}
  const ev=1-Math.exp(-dt/.07);vx+=(rawVx-vx)*ev;vy+=(rawVy-vy)*ev;
  for(const r of ripples)r.t+=dt/.52;while(ripples[0]?.t>=1)ripples.shift();
  const still=Math.abs(t.r-s.r)<.02&&Math.abs(s.rv)<.05&&['pitch','ink','hollow','ax','ay','plus'].every(n=>Math.abs(t[n]-s[n])<.004)&&Math.hypot(vx,vy)<4&&!ripples.length&&!t.spin;
  return still;
 }

 function draw(){
  const ratio=Math.min(3,window.devicePixelRatio||1);
  if(ratio!==dpr||canvas.width!==Math.round(BOX*ratio)){dpr=ratio;canvas.width=canvas.height=Math.round(BOX*ratio);}
  ctx.setTransform(dpr,0,0,dpr,BOX/2*dpr,BOX/2*dpr);ctx.clearRect(-BOX/2,-BOX/2,BOX,BOX);ctx.fillStyle='#fff';
  const R=Math.max(1.5,s.r),p=s.pitch,speed=Math.hypot(vx,vy),m=reduced.matches?0:Math.min(1,speed/2400);
  // Moving: the dense centre trails behind the motion and the sphere stretches a little along it.
  const lx=m?-vx/speed*m*.62:0,ly=m?-vy/speed*m*.62:0,ln=Math.hypot(lx,ly,1);
  ctx.save();
  if(m>.01){const a=Math.atan2(vy,vx);ctx.rotate(a);ctx.scale(1+.18*m,1-.09*m);ctx.rotate(-a);}
  const n=Math.ceil(R/p*1.42)+1,ca=Math.cos(s.angle),sa=Math.sin(s.angle),arm=R*.42,bar=p*.6;
  ctx.beginPath();
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   const px=(i*ca-j*sa)*p,py=(i*sa+j*ca)*p,q=(px*px+py*py)/(R*R);if(q>=1)continue;
   // Ball: lit from the front (the favicon's falloff). Ring: dots gathered just inside the rim, clear in the middle.
   const ball=Math.max(0,(px/R*lx+py/R*ly+Math.sqrt(1-q))/ln),ring=Math.exp(-Math.pow((Math.sqrt(q)-.8)/.15,2));
   let shade=ball*(1-s.hollow)+ring*s.hollow;
   if(s.plus>.01&&((Math.abs(px)<bar&&Math.abs(py)<arm)||(Math.abs(py)<bar&&Math.abs(px)<arm)))shade=Math.max(shade,.8*s.plus);
   if(shade<=0)continue;
   const dot=p*.5*s.ink*shade;if(dot<.2)continue;
   ctx.moveTo(px+dot,py);ctx.arc(px,py,dot,0,TAU);
  }
  ctx.fill();ctx.restore();
  // Drag hints: small solid chevrons just outside the sphere.
  const arrow=(a,alpha)=>{if(alpha<.02)return;const d=R+6+3*(1-alpha);ctx.save();ctx.globalAlpha=alpha;ctx.rotate(a);ctx.beginPath();ctx.moveTo(d+4.5,0);ctx.lineTo(d,-4);ctx.lineTo(d,4);ctx.closePath();ctx.fill();ctx.restore();};
  arrow(0,s.ax);arrow(Math.PI,s.ax);arrow(-Math.PI/2,s.ay);arrow(Math.PI/2,s.ay);
  // Click ring: dots on a circle that grows out and thins away.
  for(const r of ripples){
   const e=1-Math.pow(1-r.t,3),rr=r.from+(r.from*.7+16)*e,count=Math.max(10,Math.round(TAU*rr/(p*1.55))),size=p*.36*(1-r.t);
   if(size<.15)continue;ctx.beginPath();
   for(let k=0;k<count;k++){const a=k/count*TAU+s.angle;const cx=Math.cos(a)*rr,cy=Math.sin(a)*rr;ctx.moveTo(cx+size,cy);ctx.arc(cx,cy,size,0,TAU);}
   ctx.globalAlpha=1-r.t;ctx.fill();ctx.globalAlpha=1;
  }
 }
 function frame(time){
  const dt=Math.min(.05,Math.max(0,(time-last)/1000));last=time;
  const still=settle(dt);draw();
  raf=still?0:requestAnimationFrame(frame);
 }
 function kick(){if(!wrap||raf)return;last=performance.now();raf=requestAnimationFrame(frame);}

 function move(e){
  if(e.pointerType==='touch')return;
  if(e.pointerType==='pen'&&!fine.matches)return;
  const t=e.timeStamp||performance.now(),gap=Math.max(8,t-lastEventTime);
  if(known&&gap<120){rawVx=(e.clientX-x)/gap*1000;rawVy=(e.clientY-y)/gap*1000;}
  lastEventTime=t;lastMoveTime=performance.now();
  x=e.clientX;y=e.clientY;known=true;
  // Over the page's own scrollbar the system arrow shows; step aside.
  inside=x<root.clientWidth&&y<root.clientHeight;
  enable();place();setMode(modeFor(e.target));show();kick();
 }
 addEventListener('pointermove',move,{passive:true});
 addEventListener('pointerover',move,{passive:true});
 addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'){disable();return;}
  if(!enabled)return;pressed=true;show();kick();
 },{passive:true});
 const release=e=>{
  if(!pressed)return;pressed=false;
  if(!reduced.matches&&e.type==='pointerup')ripples.push({t:0,from:Math.max(6,s.r)});
  show();kick();requestAnimationFrame(()=>{if(known)setMode(modeAt());});
 };
 addEventListener('pointerup',release,{passive:true});addEventListener('pointercancel',release,{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget&&e.pointerType!=='touch'){inside=false;show();}});
 root.addEventListener('pointerleave',()=>{inside=false;show();});
 addEventListener('blur',()=>{pressed=false;show();});
 // A native drag (a link or image) shows the system's drag cursor and stops pointer events until it ends.
 addEventListener('dragstart',()=>{pressed=false;inside=false;show();});
 // Scrolling moves the page under a still pointer.
 let queued=false;
 addEventListener('scroll',()=>{if(!known||queued)return;queued=true;requestAnimationFrame(()=>{queued=false;setMode(modeAt());});},{passive:true,capture:true});
 document.addEventListener('fullscreenchange',()=>{native();raise();show();});
 reduced.addEventListener?.('change',kick);

 // Carry the position across page loads, so the cursor is there before the mouse moves again.
 const save=()=>{if(known)try{sessionStorage.setItem(KEY,JSON.stringify({x,y,time:Date.now()}));}catch{}};
 addEventListener('pagehide',save);addEventListener('portfolio:depart',save);
 if(fine.matches){
  let saved;try{saved=JSON.parse(sessionStorage.getItem(KEY));}catch{}
  if(saved&&Date.now()-saved.time<10000&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&saved.x<innerWidth&&saved.y<innerHeight){
   x=saved.x;y=saved.y;known=true;enable();place();setMode(modeAt());
  }
 }
 addEventListener('pageshow',e=>{if(e.persisted&&known){raise();setMode(modeAt());show();}});
})();

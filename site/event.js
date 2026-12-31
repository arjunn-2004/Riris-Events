let publishedRevision=0;
const preview=parent!==window&&location.search==='?preview';
let tick,previewTheme=null,renderVersion=0;
const systemTheme=matchMedia('(prefers-color-scheme: dark)');
const validTheme=t=>['System','Light','Dark'].includes(t);
function preference(c){
 if(preview&&validTheme(previewTheme))return previewTheme;
 if(!preview&&c.allowThemeSwitch){try{const saved=localStorage.getItem('riri-theme');if(validTheme(saved))return saved}catch{}}
 return validTheme(c.defaultTheme)?c.defaultTheme:'System';
}
let skyTimers=[],themeBusy=false;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const randomBetween=(a,b)=>a+Math.random()*(b-a);
function updateSky(dark,c){
 const sky=document.getElementById('night-sky');if(!sky)return;
 if(!themeBusy)sky.hidden=!dark;
 if(!sky.children.length){
  const fragment=document.createDocumentFragment();
  const count=Math.max(170,Math.min(360,Math.round(innerWidth*innerHeight/2500)));
  const colors=['#f5f7ff','#d5e5ff','#fce8cf','#c8d5ff'];
  for(let i=0;i<count;i++){
   const star=document.createElement('i');const depth=Math.random(),edge=i<20,bright=edge?i%3===0:depth>.94,sparkle=bright||Math.random()<.055;
   star.className='sky-star'+(bright?' bright-star':'')+(sparkle?' sparkling':'');
   const x=edge?(i%2===0?randomBetween(.7,5):randomBetween(95,99.3)):randomBetween(.3,99.7),band=36+x*.2;
   const y=Math.random()<.26?Math.max(.5,Math.min(99.5,band+(Math.random()+Math.random()-1)*34)):randomBetween(.2,99.8);
   star.style.setProperty('--x',x+'%');star.style.setProperty('--y',y+'%');
   star.style.setProperty('--sz',(bright?randomBetween(1.8,2.8):depth>.78?randomBetween(1,1.7):randomBetween(.55,1.15))+'px');
   star.style.setProperty('--alpha',bright?randomBetween(.5,.85):depth>.78?randomBetween(.4,.72):randomBetween(.13,.4));
   star.style.setProperty('--star-color',colors[Math.floor(Math.random()*colors.length)]);
   star.style.setProperty('--twinkle-duration',randomBetween(3.6,7.2)+'s');star.style.setProperty('--twinkle-delay',-randomBetween(0,7.2)+'s');
   fragment.append(star);
  }
  sky.append(fragment);
 }
 if(!dark){skyTimers.forEach(clearTimeout);skyTimers=[];sky.querySelectorAll('.meteor').forEach(n=>n.remove());sky.querySelectorAll('.twinkle').forEach(n=>n.classList.remove('twinkle'));return}
 if(!c.animate||preview||motionPreference.matches){skyTimers.forEach(clearTimeout);skyTimers=[];sky.querySelectorAll('.meteor').forEach(n=>n.remove());sky.querySelectorAll('.twinkle').forEach(n=>n.classList.remove('twinkle'));return}
 if(skyTimers.length)return;
 const schedule=(index,fn,min,max)=>{skyTimers[index]=setTimeout(fn,randomBetween(min,max))};
 const twinkle=()=>{
  if(sky.hidden)return;
  if(!document.hidden&&!themeBusy){
   const stars=sky.querySelectorAll('.sky-star:not(.twinkle):not(.sparkling)');
   if(stars.length){const star=stars[Math.floor(Math.random()*stars.length)];star.classList.add('twinkle');star.addEventListener('animationend',()=>star.classList.remove('twinkle'),{once:true})}
  }
  schedule(0,twinkle,1100,2800);
 };
 const meteor=()=>{
  if(sky.hidden)return;
  if(!document.hidden&&!themeBusy&&!sky.querySelector('.meteor')){
   const star=document.createElement('i');star.className='meteor';
   const tilt=randomBetween(26,42),distance=randomBetween(190,300);
   star.style.left=randomBetween(4,68)+'%';star.style.top=randomBetween(3,38)+'%';
   star.style.setProperty('--meteor-angle',tilt+'deg');star.style.setProperty('--meteor-x',Math.cos(tilt*Math.PI/180)*distance+'px');star.style.setProperty('--meteor-y',Math.sin(tilt*Math.PI/180)*distance+'px');
   star.style.setProperty('--meteor-time',randomBetween(1.15,1.6)+'s');star.style.setProperty('--meteor-length',randomBetween(70,120)+'px');sky.append(star);
   star.addEventListener('animationend',()=>star.remove(),{once:true});
  }
  schedule(1,meteor,16000,31000);
 };
 schedule(0,twinkle,800,2200);schedule(1,meteor,8500,15000);
}
function applyTheme(c,mode){
 const dark=mode==='Dark'||mode==='System'&&systemTheme.matches;
 const body=document.body;body.dataset.theme=dark?'dark':'light';body.style.colorScheme=dark?'dark':'light';
 const palette=dark?{bg:c.darkBackground,ink2:c.darkInk,stub:c.darkStub,paperText:c.darkStubText,accent:c.darkAccent,btn:c.darkButtonText,headline:c.darkTitleColor}:{bg:c.background,ink2:c.ink,stub:c.stub,paperText:c.stubText,accent:c.accent,btn:c.buttonText,headline:c.titleColor};
 for(const [key,val] of Object.entries(palette))body.style.setProperty('--'+key,val);
 const button=document.querySelector('.theme-switch');if(button){button.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');button.title=dark?'Light mode':'Dark mode'}
 const day=document.getElementById('day-layer'),night=document.getElementById('night-layer');
 day.firstElementChild.style.backgroundColor=c.background;day.style.setProperty('--ink2',c.ink);night.firstElementChild.style.backgroundColor=c.darkBackground;
 if(!themeBusy){day.hidden=dark;night.hidden=!dark;updateSky(dark,c)}
}
// Shared perimeter for the ticket and the first frame of the theme reveal.

function ticketOutline(box,vertical,seam,radii,notch){
 const {left:l,top:t,right:r,bottom:b}=box, w=r-l,h=b-t;
 const [tl,tr,br,bl]=radii.map(v=>Math.min(v,w/2,h/2));
 const n=notch,split=vertical?t+h*seam:l+w*seam,points=[];
 function arc(x,y,r,start,stop,count=12){
  for(let i=0;i<=count;i++){
   const theta=(start+(stop-start)*i/count)*Math.PI/180;
   points.push([x+r*Math.cos(theta),y+r*Math.sin(theta)]);
  }
 }
 arc(l+tl,t+tl,tl,180,270);
 if(!vertical&&n)arc(split,t,n,180,0,24);
 arc(r-tr,t+tr,tr,270,360);
 if(vertical&&n)arc(r,split,n,270,90,24);
 arc(r-br,b-br,br,0,90);
 if(!vertical&&n)arc(split,b,n,0,-180,24);
 arc(l+bl,b-bl,bl,90,180);
 if(vertical&&n)arc(l,split,n,90,-90,24);
 return points;
}
function clipPoints(points){
 return 'polygon('+points.map(([x,y])=>x.toFixed(2)+'px '+y.toFixed(2)+'px').join(',')+')';
}
function ticketWaveGeometry(){
 const ticket=document.querySelector('.ticket'),poster=document.querySelector('.poster'),stub=document.querySelector('.stub');
 const rect=ticket?.getBoundingClientRect(),p=poster?.getBoundingClientRect(),q=stub?.getBoundingClientRect();
 const valid=rect&&rect.width>0&&rect.height>0;
 const start=valid?{left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom}:{left:innerWidth*.12,top:innerHeight*.32,right:innerWidth*.88,bottom:innerHeight*.68};
 const vertical=!!(p&&q&&q.top>=p.bottom-8);
 const flat=document.body.classList.contains('flat');
 const join=p&&q?(vertical?(p.bottom+q.top)/2:(p.right+q.left)/2):(vertical?(start.top+start.bottom)/2:(start.left+start.right)/2);
 const seam=Math.max(.08,Math.min(.92,vertical?(join-start.top)/(start.bottom-start.top):(join-start.left)/(start.right-start.left)));
 const style=(el)=>el?getComputedStyle(el):{};
 const pp=style(poster),qq=style(stub),tt=style(ticket);
 const radius=(obj,key,fallback=0)=>Number.isFinite(parseFloat(obj[key]))?parseFloat(obj[key]):fallback;
 const keys=['borderTopLeftRadius','borderTopRightRadius','borderBottomRightRadius','borderBottomLeftRadius'];
 const radii=flat?keys.map(k=>radius(tt,k,20)):[radius(pp,keys[0],14),radius(vertical?pp:qq,keys[1],14),radius(qq,keys[2],14),radius(vertical?qq:pp,keys[3],14)];
 const notch=flat?0:(vertical?13.5:18.5);
 const cx=(start.left+start.right)/2,cy=(start.top+start.bottom)/2;
 const hw=(start.right-start.left)/2,hh=(start.bottom-start.top)/2,inset=Math.max(20,...radii,notch)+2;
 const local=ticketOutline({left:0,top:0,right:hw*2,bottom:hh*2},vertical,seam,radii,notch);
 const viewportW=document.documentElement.clientWidth||innerWidth;
 const viewportH=Math.max(document.documentElement.clientHeight,innerHeight);
 const scale=Math.max(1.04,(Math.max(Math.abs(cx),Math.abs(viewportW-cx))+3)/Math.max(1,hw-inset),(Math.max(Math.abs(cy),Math.abs(viewportH-cy))+3)/Math.max(1,hh-inset));
 // Compute both keyframes once, with the same origin and scale as Glide.
 const outline=clipPoints(local.map(([u,v])=>[start.left+u,start.top+v]));
 return {local:clipPoints(local),start,scale,outline,origin:cx+'px '+cy+'px'};
}
let ticketObserver,activeWave;
function alignEdge(){
 const ticket=document.querySelector('.ticket');
 if(!ticket||!ticket.offsetWidth)return;
 const shape=ticketWaveGeometry();
 if(ticket.dataset.outline!==shape.local){ticket.style.clipPath=shape.local;ticket.dataset.outline=shape.local}
 return shape;
}
function monitorEdge(){
 ticketObserver?.disconnect();
 alignEdge();
 if(window.ResizeObserver){
  ticketObserver=new ResizeObserver(alignEdge);
  document.querySelectorAll('.ticket,.poster,.stub').forEach(node=>ticketObserver.observe(node));
 }
}
// Match text colour timing to Glide's unchanged 1-second scale animation.
function inkSweep(shape,nextInk){
 const box=shape.start,cx=(box.left+box.right)/2,cy=(box.top+box.bottom)/2;
 const points=Array.from(shape.local.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g),m=>[Number(m[1])+box.left-cx,Number(m[2])+box.top-cy]);
 function crossing(x,y){
  const dx=x-cx,dy=y-cy;
  let ratio=0;
  // Intersect the ray from the centre with the same perimeter used by the backdrop.
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [ax,ay]=points[j],[bx,by]=points[i],vx=bx-ax,vy=by-ay;
   const det=dx*vy-dy*vx;
   if(!det)continue;
   const t=(ax*vy-ay*vx)/det,u=(ax*dy-ay*dx)/det;
   if(t>0&&u>=-1e-7&&u<=1.0000001)ratio=Math.max(ratio,1/t);
  }
  return Math.max(0,Math.min(1,(ratio-1)/(shape.scale-1)));
 }
 const entries=[];
 const selector='header .brand,header .brand svg,header nav a,.clock>.micro,.clock strong,section h2,section p,section article,section time,section summary,footer';
 for(const node of document.querySelectorAll(selector)){
  const r=node.getBoundingClientRect();
  if(!r.width||!r.height||r.bottom<0||r.top>innerHeight)continue;
  const x=(r.left+r.right)/2;
  const a=crossing(x,r.top),b=crossing(x,r.bottom);
  const lo=Math.min(a,b),hi=Math.min(1,Math.max(a,b,lo+.005));
  const original=getComputedStyle(node).color;
  const wipe=node.matches('header nav a,.clock>.micro,section p,section h2')&&!node.children.length&&CSS.supports('background-clip','text');
  entries.push({node,original,lo,hi,wipe,up:a>b});
 }
 const running=[];
 for(const {node,original} of entries){
  node.classList.add('wave-ink');
  node.style.setProperty('--held-ink',original);
 }
 return {
  play(wave){
   for(const {node,original,lo,hi,wipe,up} of entries){
    let frames=[{color:original,offset:0},{color:original,offset:lo},{color:nextInk,offset:hi},{color:nextInk,offset:1}];
    if(wipe){
     node.style.setProperty('--sweep-gradient','linear-gradient('+(up?'to top':'to bottom')+','+nextInk+' 50%,'+original+' 50%)');
     node.classList.add('word-wipe');
     const from=up?'0% 0%':'0% 100%',to=up?'0% 100%':'0% 0%';
     frames=[{backgroundPosition:from,offset:0},{backgroundPosition:from,offset:lo},{backgroundPosition:to,offset:hi},{backgroundPosition:to,offset:1}];
    }
    const animation=node.animate(frames,{duration:1000,easing:'cubic-bezier(.32,0,.27,1)',fill:'both'});
    if(wave.startTime!=null)animation.startTime=wave.startTime;
    running.push(animation);
   }
  },
  clear(){
   for(const {node} of entries)node.style.removeProperty('--held-ink');
   running.forEach(animation=>animation.cancel());
   for(const {node} of entries){node.classList.remove('wave-ink','word-wipe');node.style.removeProperty('--sweep-gradient')}
  }
 };
}
function transitionTheme(c,mode){
 if(themeBusy)return;
 const dark=mode==='Dark'||mode==='System'&&systemTheme.matches;
 if(document.body.dataset.theme===(dark?'dark':'light'))return;
 const shape=alignEdge();
 if(!shape||c.themeMotion===false){applyTheme(c,mode);return}
 const incoming=document.getElementById(dark?'night-layer':'day-layer');
 const outgoing=document.getElementById(dark?'day-layer':'night-layer');
 const fade=motionPreference.matches||!window.CSS||!CSS.supports('clip-path',shape.local);
 const timing={duration:1000,easing:'cubic-bezier(.32,0,.27,1)',fill:'both'};
 const ink=fade?null:inkSweep(shape,dark?c.darkInk:c.ink);
 const plane=incoming.firstElementChild;
 themeBusy=true;
 const animations=[];
 const finish=()=>{
  if(activeWave!==finish)return;
  activeWave=null;
  outgoing.hidden=true;
  incoming.style.clipPath='none';incoming.style.opacity='1';incoming.style.zIndex='0';
  animations.forEach(a=>a.cancel());
  incoming.style.transformOrigin='';plane.style.transformOrigin='';
  incoming.classList.remove('moving');
  ink?.clear();themeBusy=false;updateSky(dark,c);
 };
 activeWave=finish;
 incoming.style.zIndex='1';outgoing.style.zIndex='0';
 incoming.style.opacity=fade?'0':'1';
 incoming.style.clipPath=fade?'none':shape.outline;
 incoming.style.transformOrigin=plane.style.transformOrigin=shape.origin;
 incoming.classList.add('moving');
 incoming.hidden=false;
 if(dark)document.getElementById('night-sky').hidden=false;
 applyTheme(c,mode);
 // A static mask scales on the outer surface. The reciprocal inner transform
 // keeps the actual paper and stars anchored at their viewport coordinates.
 const inverse=[];
 if(!fade){
  const count=Math.min(512,Math.max(96,Math.ceil((shape.scale-1)*120)));
  for(let i=0;i<=count;i++){
   const t=i/count,k=1/(1+(shape.scale-1)*t);
   inverse.push({offset:t,transform:'scale('+k+')'});
  }
 }
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(activeWave!==finish)return;
  try{
   const reveal=fade?incoming.animate([{opacity:0},{opacity:1}],{duration:200,fill:'both'}):
    incoming.animate([{transform:'scale(1)'},{transform:'scale('+shape.scale+')'}],timing);
   animations.push(reveal);
   if(!fade){
    const counter=plane.animate(inverse,timing);
    animations.push(counter);
    if(reveal.startTime!=null)counter.startTime=reveal.startTime;
    ink.play(reveal);
   }
   reveal.finished.then(finish,finish);
  }catch(error){
   animations.forEach(a=>a.cancel());
   incoming.style.clipPath='none';incoming.style.opacity='0';
   const start=performance.now();
   function step(now){
    if(activeWave!==finish)return;
    const t=Math.max(0,Math.min(1,(now-start)/250));
    incoming.style.opacity=String(t*t*(3-2*t));
    if(t<1)requestAnimationFrame(step);else finish();
   }
   requestAnimationFrame(step);
  }
 }));
}
window.addEventListener('orientationchange',()=>activeWave?.());
systemTheme.addEventListener('change',()=>{if(window.current)transitionTheme(window.current,preference(window.current))});
motionPreference.addEventListener('change',()=>{if(window.current)updateSky(document.body.dataset.theme==='dark',window.current)});
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
function placeSticker(holder,c){
 Object.assign(holder.style,{width:c.width+'%',left:c.x+'%',top:c.y+'%',fontSize:c.width*.87+'cqw',rotate:'none',transform:'translate(-50%, -50%) rotate('+c.angle+'deg)',transformOrigin:'center'});
}
function editSticker(holder,poster,c,stickerId=null){
 holder.classList.add('editable-sticker');holder.removeAttribute('aria-hidden');holder.setAttribute('aria-label','Move '+(c.label||'sticker'));holder.tabIndex=0;
 const resize=document.createElement('button'),rotate=document.createElement('button');
 resize.type=rotate.type='button';resize.className='sticker-handle resize-handle';rotate.className='sticker-handle rotate-handle';
 resize.textContent='↔';rotate.textContent='↻';resize.setAttribute('aria-label','Resize sticker');rotate.setAttribute('aria-label','Rotate sticker');
 holder.append(resize,rotate);
 holder.querySelectorAll('img').forEach(img=>img.draggable=false);
 let gesture=null;
 const save=()=>parent.postMessage({kind:'sticker-change',stickerId,values:{x:Math.round(c.x),y:Math.round(c.y),width:Math.round(c.width),angle:Math.round(c.angle)}},location.origin);
 holder.addEventListener('pointerdown',e=>{
  if(gesture||e.button!==0)return;e.preventDefault();e.stopPropagation();
  const bounds=poster.getBoundingClientRect(),cx=bounds.left+c.x*bounds.width/100,cy=bounds.top+c.y*bounds.height/100;
  if(!bounds.width||!bounds.height)return;
  gesture={id:e.pointerId,mode:e.target===resize?'size':e.target===rotate?'rotate':'move',bounds,x:e.clientX,y:e.clientY,cx,cy,oldX:c.x,oldY:c.y,oldW:c.width,oldA:c.angle,dist:Math.max(1,Math.hypot(e.clientX-cx,e.clientY-cy)),angle:Math.atan2(e.clientY-cy,e.clientX-cx)};
  holder.setPointerCapture(e.pointerId);
 });
 holder.addEventListener('pointermove',e=>{
  const g=gesture;if(!g||e.pointerId!==g.id)return;e.preventDefault();
  if(g.mode==='move'){c.x=limit(g.oldX+(e.clientX-g.x)*100/g.bounds.width,0,100);c.y=limit(g.oldY+(e.clientY-g.y)*100/g.bounds.height,0,100)}
  if(g.mode==='size')c.width=limit(g.oldW*Math.hypot(e.clientX-g.cx,e.clientY-g.cy)/g.dist,6,75);
  if(g.mode==='rotate'){const a=g.oldA+(Math.atan2(e.clientY-g.cy,e.clientX-g.cx)-g.angle)*180/Math.PI;c.angle=((a+180)%360+360)%360-180}
  placeSticker(holder,c);
 });
 const end=e=>{
  if(!gesture||e.pointerId!==gesture.id)return;gesture=null;
  for(const k of ['x','y','width','angle'])c[k]=Math.round(c[k]);
  placeSticker(holder,c);save();
 };
 holder.addEventListener('pointerup',end);holder.addEventListener('pointercancel',end);holder.addEventListener('lostpointercapture',end);
 holder.addEventListener('keydown',e=>{
  const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(!moves[e.key])return;e.preventDefault();const [x,y]=moves[e.key];const step=e.shiftKey?5:1;
  if(e.target===resize)c.width=limit(c.width+(x-y)*step,6,75);
  else if(e.target===rotate)c.angle=((c.angle+(x-y)*step+180)%360+360)%360-180;
  else{c.x=limit(c.x+x*step,0,100);c.y=limit(c.y+y*step,0,100)}
  placeSticker(holder,c);save();
 });
}

function linkSticker(holder,link,label){
 const url=safeStickerLink(link);
 if(preview||!url)return;
 const a=document.createElement('a');
 a.className='sticker-link';a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label||'Open sticker link');a.title=label||'Open link';
 a.append(...holder.childNodes);holder.append(a);holder.removeAttribute('aria-hidden');
}
function renderExtraStickers(app,c){
 for(const s of c.stickers){
  if(!s.enabled||s.type==='Upload'&&!s.image)continue;
  const region=app.querySelector(stickerRegions[s.region]);if(!region)continue;
  region.classList.add('sticker-region');
  const holder=document.createElement('div');holder.className='page-sticker'+(s.region==='Poster'?' poster-extra':'');holder.dataset.stickerId=s.id;
  holder.setAttribute('aria-hidden','true');
  if(s.type==='Instagram'){
   const graphic=document.createElement('span');graphic.className='instagram-sticker';graphic.setAttribute('aria-hidden','true');
   const camera=document.createElement('span');camera.className='instagram-camera';graphic.append(camera);holder.append(graphic);
  }else{
   const image=new Image();image.src=s.image;image.alt='';image.draggable=false;holder.append(image);
  }
  region.append(holder);placeSticker(holder,s);
  if(preview)editSticker(holder,region,s,s.id);
  else linkSticker(holder,s.link,s.label);
 }
}

function displayWhatsAppNumber(value){
 const digits=String(value||'').replace(/\D/g,'');
 return /^91\d{10}$/.test(digits)?'+91 '+digits.slice(2,7)+' '+digits.slice(7):digits?'+'+digits:'';
}
function personalizedCheckoutNote(c,name,total,quantity,reference,slot){
 const fallback='Hey [Name]! We’ve received your registration ✨\n\nTo complete your booking, pay ₹[Amount] using the UPI details below. When paying, please write "[Payment Note]" in the payment note/message.';
 const template=!c.checkoutShowWhatsApp&&c.whatsAppPaymentNote===defaults.whatsAppPaymentNote?fallback:c.whatsAppPaymentNote;
 return formatCheckoutText(template,c,{name,amount:total,quantity,reference,slot});
}
function upiRequest(c,n,demo,guestName,slot){
 const ref='RE'+Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
 const total=(c.price*n).toFixed(2);
 const params={pa:c.upiId.trim(),pn:c.upiName.trim(),tr:ref,tn:String(c.paymentMemo||'Tickets '+ref).trim().slice(0,80),am:total,cu:'INR'};
 if(c.upiMcc)params.mc=c.upiMcc;
 const uri=demo?'DEMO ONLY - No payment - INR '+total+' - '+ref:'upi://pay?'+Object.entries(params).map(([key,value])=>key+'='+encodeURIComponent(value)).join('&');
 let note=formatCheckoutText(c.whatsAppDraft,c,{name:guestName,amount:c.price*n,quantity:n,reference:ref,slot});
 if(slot&&!String(c.whatsAppDraft).includes('[Slot]'))note+='\n\nSession: '+formatEventSlot(slot);
 return {ref,uri,contact:demo?'':'https://wa.me/'+c.upiPhone.replace(/\D/g,'')+'?text='+encodeURIComponent(note)};
}
function paymentAppLink(uri,provider,android){
 if(!uri.startsWith('upi://pay?'))return '';
 if(provider==='generic')return uri;
 const apps={gpay:['com.google.android.apps.nbu.paisa.user','gpay://upi/pay'],phonepe:['com.phonepe.app','phonepe://pay'],paytm:['net.one97.paytm','paytmmp://pay']};
 if(!Object.hasOwn(apps,provider))return '';
 const [pkg,scheme]=apps[provider],query=uri.slice('upi://pay'.length);
 return android?'intent://pay'+query+'#Intent;scheme=upi;package='+pkg+';end':scheme+query;
}
function render(data,cardView=""){
 activeWave?.();
 const c=window.current=checkoutSettings(data),app=document.querySelector('#app');
 if(preview&&cardView)Object.assign(c,{closed:false,upiEnabled:true,upiName:c.upiName||'Demo',upiId:'sample@invalid',upiPhone:'+919999999999',upiMcc:'',price:c.price||799});
 const version=++renderVersion,scroll=preview?app.scrollTop:0;
 app.replaceChildren(document.querySelector('#base').content.cloneNode(true));
 const $=s=>app.querySelector(s),all=s=>[...app.querySelectorAll(s)],put=(s,v)=>$(s).textContent=v,el=(name,v)=>{let a=document.createElement(name);a.textContent=v;return a};
 document.title=c.page;
 const body=document.body;body.className=[preview?'preview':'',c.animate?'':'noanim',c.layout==='Ticket'?'':'flat',c.layout==='Vertical'?'stack':''].join(' ');
 body.dataset.pattern=c.pattern;
 for(const [key,val] of Object.entries({body:c.bodyFont,head:c.headFont,poster:c.posterFont,size:c.size+'%',hs:c.headingSize/100}))body.style.setProperty('--'+key,val);
 const switcher=$('.theme-switch');switcher.hidden=!c.allowThemeSwitch&&!preview;applyTheme(c,preference(c));
 switcher.onclick=()=>{
  if(themeBusy)return;
  const mode=document.body.dataset.theme==='dark'?'Light':'Dark';
  if(preview)previewTheme=mode;else{try{localStorage.setItem('riri-theme',mode)}catch{}}
  transitionTheme(c,mode);
 };
 function photo(src){return /^data:image\/(png|jpeg|webp);base64,/.test(src)?src:''}
 const customArt=photo(c.art),art=customArt||'/art-full-v2.webp',poster=$('.poster'),picture=$('.poster-art');
 if(customArt)poster.style.setProperty('--poster-preview','url("'+customArt+'")');
 body.style.setProperty('--photo',getComputedStyle(poster).getPropertyValue('--poster-preview'));
 const revealArt=()=>{if(!picture.isConnected||!picture.naturalWidth)return;picture.classList.add('ready');body.style.setProperty('--photo','url("'+art+'")')};
 picture.alt=c.alt;picture.addEventListener('load',revealArt,{once:true});picture.src=art;if(picture.complete)revealArt();
 if(photo(c.logo)){const logo=new Image();logo.src=c.logo;logo.alt='';$('.brand svg').replaceWith(logo)}
 $('.brand').onclick=e=>{e.preventDefault();app.scrollTo({top:0,behavior:motionPreference.matches?'instant':'smooth'})};
 $('.brand').lastChild.textContent=c.brand;$('.share').lastChild.textContent=c.share;$('.share').setAttribute('aria-label',c.share);
 put('.poster text',c.title.toUpperCase());$('.poster h1').ariaLabel=c.title;
 if(c.posterFont!=='Display'){$('.poster text').setAttribute('y','125');$('.poster text').style.fontSize='145px'}
 put('.tag',c.tag);
 const stamp=$('.stamp'),holder=el('div','');holder.className='decal';stamp.replaceWith(holder);
 placeSticker(holder,c);
 holder.setAttribute('aria-hidden','true');
 if(c.sticker==='Headphones')holder.append(stamp);
 if(c.sticker==='Emoji')holder.textContent=c.emoji;
 if(c.sticker==='Upload'&&photo(c.custom)){let im=new Image();im.src=c.custom;holder.append(im)}
 if(preview&&holder.hasChildNodes())editSticker(holder,poster,c);
 else if(holder.hasChildNodes())linkSticker(holder,c.stickerLink,'Open sticker link');
 const day=new Date(c.date+'T12:00:00Z'),date=day.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}),weekday=day.toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'});
 function hour(s){let [h,m]=s.split(':');return (+h%12||12)+(m==='00'?'':':'+m)+(+h>=12?' PM':' AM')}
 const configuredSlots=c.eventSlots.filter(validEventSlot),hasSlots=c.eventSlots.length>0;
 const displaySlots=configuredSlots.filter(s=>s.enabled).sort((a,b)=>eventSlotStart(a)-eventSlotStart(b)),availableSlots=preview?configuredSlots.slice().sort((a,b)=>eventSlotStart(a)-eventSlotStart(b)):activeEventSlots(c);
 const shownDates=displaySlots.length?displaySlots:configuredSlots;
 const dateLabel=c.dateDisplay.trim()||(hasSlots?slotDateSummary(shownDates)||date:date);
 const oneDate=!hasSlots||new Set(shownDates.map(s=>s.date)).size===1;
 const dateSub=hasSlots&&shownDates.length?(oneDate?new Date(shownDates[0].date+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'}):''):weekday;
 const times=[...new Set(shownDates.map(s=>s.start+'|'+s.end))];
 const timeLabel=c.timeDisplay.trim()||(hasSlots?(times.length===1?hour(shownDates[0].start)+' – '+hour(shownDates[0].end)+(shownDates[0].end<shownDates[0].start?' (+1 day)':''):'Choose a time slot'):hour(c.start)+' – '+hour(c.end));
 const noSlots=hasSlots&&!availableSlots.length;
 put('.bottom span',c.city);put('.bottom span:last-child',dateLabel);
 if(hasSlots||c.dateDisplay.trim())poster.classList.add('custom-dates');
 const live=/^https:\/\//i.test(c.link);
 const upi=c.upiEnabled===true&&validUpi(c)&&!c.closed;
 const sample=preview||window.upiSample===true;
 $('.stub>.micro').firstChild.textContent=c.pass+(live||upi||c.closed?'':' · Demo');
 const facts=[[dateLabel,c.dateDisplay.trim()&&!hasSlots?'':dateSub],[timeLabel,c.doors],[c.venue,c.area]];
 all('.fact div').forEach((a,i)=>a.replaceChildren(facts[i][0],el('span',facts[i][1])));
 const money=n=>'₹'+Number(n).toLocaleString('en-IN');
 $('.price>div').replaceChildren(money(c.price),el('small',c.unit));
 const slogan=String(c.serial??'').trim();put('.serial',slogan);$('.serial').hidden=!slogan;$('.barcode').hidden=!c.barcode;$('.barcode').parentElement.hidden=!c.barcode&&!slogan;
 $('footer').firstChild.textContent=c.footer+(live||upi||c.closed?'':' · Demo event');
 put('.clock span',c.countText);$('.clock').hidden=!c.count;
 clearInterval(tick);
 const legacyTarget=Date.parse(c.date+'T'+c.start+':00+05:30');
 const groups=all('.clock b'),timer=$('.clock strong'),reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const widths=[2,2,2,2];
 function face(char,mode=''){const node=el('span',char);node.className='digit-face'+(mode?' '+mode:'');return node}
 function setDigits(group,str,roll){
  if(group.children.length!==str.length){
   group.replaceChildren(...Array.from(str,char=>{const slot=el('span','');slot.className='digit-slot';slot.dataset.digit=char;slot.append(face(char));return slot}));
   return;
  }
  Array.from(str).forEach((char,i)=>{
   const slot=group.children[i],old=slot.dataset.digit;
   if(old===char)return;
   slot.dataset.digit=char;
   if(!roll){slot.replaceChildren(face(char));return}
   const incoming=face(char,'incoming'),outgoing=face(old,'outgoing');
   slot.replaceChildren(outgoing,incoming);
   incoming.addEventListener('animationend',()=>{if(slot.contains(incoming)){outgoing.remove();incoming.classList.remove('incoming')}},{once:true});
  });
 }
 function clock(){
  const target=hasSlots?displaySlots.map(eventSlotStart).find(t=>t>Date.now()):legacyTarget;
  const t=Math.max(0,Math.floor((target-Date.now())/1000));
  if(!Number.isFinite(t)||!t||!c.count){$('.clock').hidden=true;return} $('.clock').hidden=false;
  const values=[Math.floor(t/86400)%10000,Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60];
  timer.setAttribute('aria-label',values.map((v,i)=>v+' '+['days','hours','minutes','seconds'][i]).join(', '));
  values.forEach((value,i)=>{
   widths[i]=Math.max(widths[i],String(value).length);
   setDigits(groups[i],String(value).padStart(widths[i],'0'),c.animate&&!preview&&!reduceMotion.matches&&!document.hidden);
  });
 }
 clock();tick=setInterval(clock,1000);
 const sections={About:'about',Schedule:'schedule',FAQs:'faq'};
 for(let name of c.order.split(' • ')){let key=sections[name],field=key[0].toUpperCase()+key.slice(1),sec=$('#'+key),a=$('a[href="#'+key+'"]');a.textContent=c['nav'+field];sec.hidden=!c['show'+field];a.hidden=sec.hidden||!c['navShow'+field];sec.querySelector('h2').textContent=c[key];$('main').append(sec);$('nav').append(a)}
 $('nav').hidden=all('nav a').every(a=>a.hidden);
 put('#about p',c.intro);put('#about p:last-child',c.story);
 for(const [id,key,wrapper,first] of [['schedule','agenda','article','time'],['faq','faqs','details','summary']]){
 const box=$('#'+id+' div');box.replaceChildren();
 for(const [a,b] of c[key]){const w=el(wrapper,'');w.append(el(first,a),el(id==='faq'?'p':'span',b));box.append(w)}}
 renderExtraStickers(app,c);
 put('#booking h2',c.bookingTitle||c.title);put('#booking .micro',c.bookingPass||c.pass);put('#booking p',c.bookingInfo||dateLabel+' · '+c.venue+', '+c.area);
 const counter=$('.counter');counter.hidden=live&&!upi;counter.parentElement.firstChild.textContent=money(c.price)+' '+c.unit;$('.total').hidden=live&&!upi;
 $('#upiPanel').hidden=!upi;
 const booking=$('#booking'),ticket=$('#payTicket'),form=$('#guestForm');
 // A desktop user agent does not tell us whether the OS can handle UPI.
 const email=$('#guestEmail');
 email.required=c.emailMode==='Required';email.disabled=c.emailMode==='Hidden';
 $('#emailWrap').hidden=email.disabled;$('#emailWrap').firstChild.textContent=(c.emailLabel||'Email')+(email.required?'':' (optional)');
 email.placeholder=c.emailHint;
 const slotField=$('#guestSlot');
 $('#slotWrap').hidden=!hasSlots;
 slotField.disabled=!hasSlots;slotField.required=hasSlots;
 if(hasSlots){
  slotField.append(new Option('Choose a date and time','',true,true));slotField.options[0].disabled=true;
  for(const s of availableSlots)slotField.append(new Option(formatEventSlot(s),s.id));
  if(!availableSlots.length)slotField.options[0].textContent='No sessions available';
 }
 $('#guestPhone').parentNode.firstChild.textContent=c.phoneLabel||'Phone';
 $('#guestPhone').placeholder=c.phoneHint;
 $('#booking p').hidden=!c.showVenue;
 put('.total b',c.totalLabel||'Total');
 booking.classList.toggle('rounded',c.bookStyle==='Rounded');
 for(const [node,prefix] of [[booking,'booking'],[ticket,'payment']]){
  const style=node.style;
  style.borderRadius=c[prefix+'Radius']+'px';
  if(c[prefix+'Font']!=='Inherit')style.setProperty('--head',c[prefix+'Font']);
  if(c[prefix+'Body']!=='Inherit')style.setProperty('--body',c[prefix+'Body']);
  node.querySelector('h2').style.fontSize=c[prefix+'Size']+'px';
  if(c[prefix+'Colors']){
   style.setProperty('--paper',c[prefix+'Bg']);style.setProperty('--ink2',c[prefix+'Ink']);
   style.color=c[prefix+'Ink'];
   if(node===booking){
    $('.payTop').style.background=c.bookingTop;$('.payTop').style.color=c.bookingTopText;
    $('#upiOpen').style.background=c.bookButton;$('#upiOpen').style.color=c.bookButtonInk;
   }else{
    $('#payAmount').style.color=c.paymentAmount;
    for(const a of all('#appChoices a')){a.style.color=c.appInk;a.style.background=c.appBg}
   }
  }
 }
 put('#payTitle',c.checkoutTitle||'Pay by UPI');put('#payBack',c.backLabel||'← Back');
 const showApps=c.checkoutShowUpiApps===true,showQr=c.checkoutShowQr===true;
 $('#upiAppOptions').hidden=!showApps;
 const showWhatsApp=c.checkoutShowWhatsApp===true,showRef=c.showPaymentConfirmation===true;
 $('#paymentConfirmation').hidden=!(showRef||showWhatsApp);
 $('#appRef').hidden=!showRef;
 $('#waHint').hidden=true;
 $('#waContact').hidden=!showWhatsApp;
 $('#waTrust').hidden=!showWhatsApp||!String(c.whatsAppTrustText||'').trim();
 put('#waOrganiser',formatCheckoutText(c.whatsAppContactLabel,c));
 put('#waNumber',displayWhatsAppNumber(preview?(data?.upiPhone||c.upiPhone):c.upiPhone));
 put('#waTrust',c.whatsAppTrustText||'');
 $('#payConfirm').hidden=!showWhatsApp;
 if(showWhatsApp)$('#payConfirm').setAttribute('aria-describedby','waContact waTrust');
 put('#appsTitle',c.appsTitle);put('#androidPicker',c.pickerLabel||'Open UPI picker');
 put('#payConfirm',c.whatsAppPayLabel||'Continue on WhatsApp');
 $('[data-provider=generic]').lastChild.textContent=c.otherLabel||'Other UPI app';
 for(const key of ['Gpay','Phonepe','Paytm'])$('[data-provider='+key.toLowerCase()+']').hidden=!c['app'+key];
 $('#paymentQr').style.width=c.qrSize+'px';
 const apple=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/Android/i.test(navigator.userAgent)||navigator.userAgentData?.platform==='Android'||(!apple&&/Linux/i.test(navigator.userAgent)&&navigator.maxTouchPoints>0);
 const appLinks=all('#appChoices a');
 const picker=$('#androidPicker');
 let request=null,previousScroll=0,lastPayload='',saved=false,busy=false;
 function fallbackCopy(value){
  const field=document.createElement('textarea');
  field.value=value;field.readOnly=true;
  field.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';
  ticket.append(field);
  try{field.focus({preventScroll:true});field.select();field.setSelectionRange(0,value.length);return document.execCommand('copy')}
  finally{field.remove();$('#copyAddress').focus({preventScroll:true})}
 }
 $('#copyAddress').onclick=async()=>{
  const value=c.upiId.trim();
  let ok=false;
  try{await navigator.clipboard.writeText(value);ok=true}
  catch{try{ok=fallbackCopy(value)}catch{}}
  put('#addressFeedback',ok?(c.copiedLabel||'UPI ID copied'):'Clipboard blocked. Allow copying and retry.');
 };
 put('#dataNote',sample?'Demo only. '+c.dataNote:c.dataNote);
 function fields(){
  const rows=$('#guestRows');
  while(rows.children.length<n){
   const i=rows.children.length+1,row=document.createElement('div');
   row.className='guestRow';
   row.innerHTML='<label><input type=text required maxlength=80></label><label><input required type=number inputmode=numeric min=1 max=120 step=1></label>';
   const [person,age]=row.querySelectorAll('input');
   person.parentNode.prepend(i===1?(c.buyerLabel||'Your name'):(c.guestLabel||'Guest #').replaceAll('#',String(i)));
   person.autocomplete=i===1?'name':'off';person.placeholder=c.nameHint;
   age.parentNode.prepend(c.ageLabel||'Age');age.placeholder=c.ageLabel;
   rows.append(row);
  }
  [...rows.children].forEach((row,i)=>{row.hidden=i>=n;for(const f of row.querySelectorAll('input'))f.disabled=i>=n});
  put('#upiOpen',(c.checkoutLabel||'Checkout')+' · '+money(n*c.price)+' →');
 }
 function backToDetails(){
  ticket.close();booking.showModal();$('#upiOpen').focus({preventScroll:true});booking.scrollTop=previousScroll;
 }
 $('#payBack').onclick=backToDetails;
 ticket.oncancel=e=>{e.preventDefault();backToDetails()};
 $('#payClose').onclick=()=>{ticket.close();$('.book').focus({preventScroll:true})};
 form.oninput=e=>{e.target.setCustomValidity('');put('#guestError','')};
 form.onsubmit=async e=>{
  e.preventDefault();
  if(!upi||busy||c.closed)return;
  const guests=[];
  for(const row of all('.guestRow').slice(0,n)){
   const [name,age]=row.querySelectorAll('input');
   if(!name.value.trim()){name.setCustomValidity('Enter a name.');name.reportValidity();return}
   guests.push({name:name.value.trim(),age:Number(age.value)});
  }
  const field=$('#guestPhone'),phone=field.value.replace(/[\s()-]/g,'');
  if(!/^(?:\d{10}|\+[1-9]\d{9,14})$/.test(phone)){field.setCustomValidity('Enter 10 digits or include + and your country code.');field.reportValidity();return}
  if(!email.disabled&&email.value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){email.setCustomValidity('Enter a complete email address.');email.reportValidity();return}
  const slot=hasSlots?availableSlots.find(s=>s.id===slotField.value):null;
  if(hasSlots&&(!slot||(!sample&&eventSlotStart(slot)<=Date.now()))){put('#guestError','Choose an available session. Refresh if your session has already started.');return}
  const payload=JSON.stringify({phone,email:email.disabled?"":email.value.trim(),guests,revision:publishedRevision,...(hasSlots?{slotId:slot.id}:{})});
  if(lastPayload!==payload){lastPayload=payload;request=upiRequest(c,n,sample,guests[0].name,slot);saved=false}
  if(!sample&&!saved){
   busy=true;put('#guestError','');put('#upiOpen','Saving…');
   const controls=all('#booking button,#booking input,#booking select').filter(x=>!x.disabled);
   controls.forEach(x=>x.disabled=true);
   try{
    const r=await fetch('/api/guests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...JSON.parse(payload),ref:request.ref}),signal:AbortSignal.timeout(15000)});
    const result=await r.json();
    if(!r.ok||result.ref!==request.ref)throw Error(result.error||'Please try again.');
    saved=true;
   }catch(err){put('#guestError','Could not save. '+err.message);return}
   finally{busy=false;controls.forEach(x=>x.disabled=false);fields()}
  }
  if(!booking.open)return;
  previousScroll=booking.scrollTop;
  put('#addressFeedback','');put('#scanHint',showQr?(sample?'Demo · '+c.qrCaption:c.qrCaption):(c.upiIdLabel||'UPI ID'));
  const canvas=$('#paymentQr');
  try{if(showQr)drawPaymentQR(canvas,request.uri);canvas.hidden=!showQr;$('#scanHint').hidden=false}catch{canvas.hidden=true;$('#scanHint').hidden=false;put('#scanHint','QR unavailable. Use the UPI ID shown.')}
  put('#payBrand',c.checkoutBrand||c.brand);
  put('#payOrder',formatCheckoutText(c.checkoutSummary,c,{name:guests[0].name,quantity:n,amount:n*c.price,reference:request.ref,slot}));
  put('#paySlot',slot?formatEventSlot(slot):'');$('#paySlot').hidden=!slot||String(c.checkoutSummary).includes('[Slot]');
  put('#payAmount',money(n*c.price));put('#payName',c.upiName.trim());put('#payAddress',c.upiId.trim());
  const checkoutDetails={name:guests[0].name,amount:n*c.price,quantity:n,reference:request.ref,slot};
  const note=personalizedCheckoutNote(c,guests[0].name,n*c.price,n,request.ref,slot);
  put('#checkoutNote',note);$('#checkoutNote').hidden=!note.trim();
  put('#waOrganiser',formatCheckoutText(c.whatsAppContactLabel,c,checkoutDetails));
  const trust=formatCheckoutText(c.whatsAppTrustText,c,checkoutDetails);
  put('#waTrust',trust);$('#waTrust').hidden=!showWhatsApp||!trust.trim();
  put('#appRef',c.refLabel+' '+request.ref);
  for(const link of appLinks){
   if(showApps&&!sample&&!link.hidden)link.href=paymentAppLink(request.uri,link.dataset.provider,!apple);
   else if(showApps&&sample&&!link.hidden)link.href='#';
   else link.removeAttribute('href');
  }
  $('#upiHelp').hidden=true;
  picker.removeAttribute('href');
  if(showApps&&!sample&&!apple)picker.href='intent://pay?'+request.uri.split('?')[1]+'#Intent;scheme=upi;action=android.intent.action.VIEW;end';
  put('#appFeedback',sample?'Preview only. Open the published site to launch apps.':android||apple?c.mobileHint:showQr?c.desktopHint:'Use your phone to open a UPI app or copy the UPI ID.');
  const wa=$('#payConfirm');
  wa.hidden=!showWhatsApp||sample&&!cardView;
  if(!sample&&showWhatsApp){wa.href=request.contact;wa.removeAttribute('aria-disabled');wa.removeAttribute('tabindex')}
  else{wa.removeAttribute('href');wa.setAttribute('aria-disabled','true');wa.tabIndex=-1}
  booking.close();ticket.showModal();ticket.scrollTop=0;
 };
 for(const link of [...appLinks,picker]){
  link.onclick=e=>{
   if(!showApps||!request||!upi||c.closed||sample){
    e.preventDefault();
    if(sample)put('#appFeedback','Demo only. Use the published site to open a payment app.');
    return;
   }
   // Follow the original tap directly. Never retry a payment automatically.
   const generic=link.dataset.provider==='generic';
   $('#upiHelp').hidden=apple||!generic&&link!==picker;
   const hint=link===picker||apple&&generic?'Use the QR or copy the UPI ID.':generic?'Try the Android picker above or scan the QR.':'Tap Other UPI app or scan the QR.';
   put('#appFeedback','No app opened? '+(showQr?hint:'Copy the UPI ID and use your payment app.')+' If you already approved payment, check your bank before retrying.');
  };
 }
 if(upi){$('#pay').hidden=true;$('#notice').hidden=true}
 let n=1;function update(){put('#sum',money(n*c.price));put('#qty',n);$('#minus').disabled=n===1;$('#plus').disabled=n>=c.limitPasses;put('#pay',live?c.pay:'Preview checkout');put('#notice',live?c.paymentText:'Demo only. No bookings or payments will be made.');if(upi)fields()}
 $('#minus').onclick=()=>{n--;update()};$('#plus').onclick=()=>{n++;update()};
 all('.book').forEach(b=>{b.lastChild.textContent=c.closed||noSlots?c.closedText:c.book;b.disabled=c.closed||noSlots||(!upi&&hasSlots);b.onclick=()=>{update();$('#booking').showModal()}});
 $('#pay').onclick=()=>{if(live){if(preview)return put('#notice','External checkout is disabled in this preview.');location.assign(c.link);return}if($('#pay').textContent==='Done')return $('#booking').close();put('#notice','Demo · '+n+' × '+c.pass+' · '+money(n*c.price)+'. Nothing reserved.');put('#pay','Done')};
 all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 put('#sharing h2',c.share);put('#sharing p',c.shareNote);$('.share').onclick=()=>{$('input').value=location.origin+'/';put('#copy',c.copy);$('#sharing').showModal()};
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('input').value);put('#copy','Copied')}catch{$('input').select();put('#copy','Select and copy')}};
 monitorEdge();
 if(!preview&&c.animate)effects();
 if(preview&&cardView){
  for(const dialog of [ticket,booking])dialog.addEventListener('close',()=>{if(!ticket.open&&!booking.open&&version===renderVersion)parent.postMessage({kind:'end-card'},location.origin)});
  $('.book').click();
  if(cardView==='Checkout card'){
   const inputs=all('.guestRow input');inputs[0].value='Demo';inputs[1].value='21';
   if(hasSlots&&availableSlots.length)slotField.value=availableSlots[0].id;
   $('#guestPhone').value='9999999999';if($('#guestEmail').required)$('#guestEmail').value='preview@example.com';
   form.requestSubmit();
  }
 }
 if(preview){app.style.scrollBehavior='auto';app.scrollTop=scroll;requestAnimationFrame(()=>{if(version===renderVersion)app.scrollTop=scroll})}
}
if(preview){
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent)return;if(e.data?.kind==='preview')render(e.data.data,e.data.cardView);if(e.data?.kind==='focus-sticker'){const sticker=[...document.querySelectorAll('[data-sticker-id]')].find(el=>el.dataset.stickerId===e.data.stickerId);if(sticker){sticker.scrollIntoView({block:'center',behavior:'instant'});sticker.focus({preventScroll:true})}}});
 parent.postMessage({kind:'ready'},location.origin)
}else (window.eventRequest||fetch('/api/event',{cache:'no-store'})).then(async r=>{if(!r||!r.ok)throw Error();const current=await r.json();publishedRevision=current.revision;render(current.data)}).catch(()=>{render(defaults);document.querySelectorAll('.book').forEach(b=>{b.disabled=true;b.textContent='Demo only'})})

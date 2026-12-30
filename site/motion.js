function effects(){const $=s=>document.querySelector(s);
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
document.querySelectorAll('article').forEach((a,i)=>a.style.setProperty('--i',i));
let observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('hidden');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('section p,article,details,footer').forEach(el=>{el.classList.add('reveal','hidden');observer.observe(el)});const revealVisible=()=>{document.querySelectorAll('.hidden').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight-6){el.classList.remove('hidden');observer.unobserve(el)}})};revealVisible();addEventListener('resize',revealVisible);$('#app').addEventListener('scroll',revealVisible,{passive:true})}
const titles=[...document.querySelectorAll('section h2')];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function rollTitle(title){
 if(!window.current.roll || motion.matches || title.dataset.rolling) return;
 const label=title.textContent;
 title.setAttribute('aria-label',label);
 title.dataset.rolling='true';
 const row=document.createElement('span');
 row.setAttribute('aria-hidden','true');
 const animations=[];
 let index=0;
 for(const ch of label){
   if(ch===' '){row.append(' ');continue}
   const i=index++, steps=1, slot=document.createElement('span');
   slot.className='slot';
   const track=document.createElement('span');
   track.className='track';
   for(let j=0;j<=steps;j++){
     const glyph=document.createElement('span');
     glyph.textContent=ch;
     track.append(glyph);
   }
   slot.append(track);
   row.append(slot);
   animations.push(()=>track.animate([
     {transform:'translateY(0)',easing:'cubic-bezier(.22,.06,.48,1)'},
     {transform:'translateY(-'+(steps+.045)+'em)',offset:.93,easing:'ease-out'},
     {transform:'translateY(-'+steps+'em)'}
   ],{duration:470,delay:i*86,iterations:1,fill:'both'}));
 }
 title.replaceChildren(row);
 const running=animations.map(start=>start());
 const stop=()=>running.forEach(a=>a.finish());
 motion.addEventListener('change',stop);
 Promise.allSettled(running.map(a=>a.finished)).then(()=>{
   title.textContent=label;
   delete title.dataset.rolling;
   motion.removeEventListener('change',stop);
 });
}
document.fonts.ready.then(()=>{
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(entry.intersectionRatio<.65)continue;
     observer.unobserve(entry.target);
     rollTitle(entry.target);
   }
 },{threshold:.65});
 titles.forEach(title=>observer.observe(title));
});

}
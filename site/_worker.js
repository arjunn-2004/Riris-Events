const enc=new TextEncoder();
const base={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'SAMEORIGIN'};
function reply(data,status=200,extra={}){return Response.json(data,{status,headers:{...base,...extra}})}
const fail=(error,status=400)=>reply({error},status);
async function mac(secret,value){
 const k=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(value)))));
}
function equal(x,y){let diff=x.length^y.length;for(let i=0;i<x.length;i++)diff|=x.charCodeAt(i)^y.charCodeAt(i);return !diff}
const validSlotDate=value=>{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const date=new Date(value+'T12:00:00Z');
 return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value;
};
const validSlot=s=>!!s&&typeof s.id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(s.id)&&validSlotDate(s.date)&&typeof s.start==='string'&&typeof s.end==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s.start)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s.end)&&s.start!==s.end&&typeof s.enabled==='boolean';
const slotLabel=s=>s.date+' · '+s.start+'–'+s.end+(s.end<s.start?' (+1 day)':'')+' IST';
const cookie=(value,age)=>({'Set-Cookie':'__Host-event='+value+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age='+age});
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname,db=env.DB,secret=env.ADMIN_PASSWORD;
 if(!p.startsWith('/api/')){
  const res=await env.ASSETS.fetch(req);
  const h=new Headers(res.headers);
  for(const [k,v] of Object.entries(base))h.set(k,v);
  // Cache only public, successful static assets. Always fetch live event and admin data.
  if(res.ok&&p==='/art-full-v2.webp')h.set('Cache-Control','public, max-age=31536000, immutable');
  else if(res.ok&&/\.ttf$/i.test(p))h.set('Cache-Control','public, max-age=86400');
  h.set('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; object-src 'none'; form-action 'self'");
  return new Response(res.body,{status:res.status,headers:h});
 }
 try{
 if(req.method==='POST'&&(req.headers.get('Origin')!==u.origin||req.headers.get('Content-Type')!=='application/json'))return fail('Invalid request.',403);
 if(!db)return fail('Connect the DB database and redeploy.',503);
 if(p==='/api/event'&&req.method==='GET'){
  let row;
  try{row=await db.prepare("SELECT content,revision FROM settings WHERE slot='live'").first()}catch(e){if(!String(e).includes('no such table'))throw e}
  return reply(row?{data:JSON.parse(row.content),revision:row.revision}:{data:null,revision:0})
 }
 if(!secret||secret.length<16)return fail('Set ADMIN_PASSWORD to at least 16 characters and redeploy.',503);
 const createGuests=async()=>{await db.prepare('CREATE TABLE IF NOT EXISTS guests (id INTEGER PRIMARY KEY AUTOINCREMENT,ref TEXT UNIQUE NOT NULL,event TEXT NOT NULL,phone TEXT NOT NULL,people TEXT NOT NULL,total INTEGER NOT NULL,created INTEGER NOT NULL, email TEXT, paidAt INTEGER, slotId TEXT, slotDate TEXT, slotStart TEXT, slotEnd TEXT)').run();
  const cols=(await db.prepare('PRAGMA table_info(guests)').all()).results;
  for(const [name,type] of [['email','TEXT'],['paidAt','INTEGER'],['slotId','TEXT'],['slotDate','TEXT'],['slotStart','TEXT'],['slotEnd','TEXT']]){
   if(!cols.some(x=>x.name===name)){
    try{await db.prepare('ALTER TABLE guests ADD COLUMN '+name+' '+type).run()}
    catch(e){if(!String(e).includes('duplicate column'))throw e}
   }
  }
 };
 if(p==='/api/guests'&&req.method==='POST'){
  if(Number(req.headers.get('content-length'))>4096)return fail('Request too large.',413);
  const raw=await req.text();
  if(enc.encode(raw).length>4096)return fail('Request too large.',413);
  const {ref,revision,phone,guests,email="",slotId=null}=JSON.parse(raw)||{};
  if(typeof ref!=='string'||!/^RE[A-F0-9]{16}$/.test(ref)||typeof phone!=='string'||! /^(?:\d{10}|\+[1-9]\d{9,14})$/.test(phone)||!Array.isArray(guests)||!guests.length||guests.length>6||guests.some(g=>typeof g?.name!=='string'||!g.name.trim()||g.name.length>80||!Number.isInteger(g.age)||g.age<1||g.age>120))return fail('Check the phone, guest names and ages.');
  const row=await db.prepare("SELECT content,revision FROM settings WHERE slot='live'").first();
  if(!row||row.revision!==revision)return fail('Event details changed. Refresh the page.',409);
  const c=JSON.parse(row.content);
  if(c.closed||c.upiEnabled!==true||!(c.price>0))return fail('Bookings are closed.',409);
  if(guests.length>(c.limitPasses||6)||typeof email!=='string'||email.length>254||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||(!email&&c.emailMode==='Required'))return fail('Check your email or ticket quantity.');
  const slots=Array.isArray(c.eventSlots)?c.eventSlots:[];
  let selected=null;
  if(slots.length){
   selected=slots.find(s=>validSlot(s)&&s.id===slotId&&s.enabled&&Date.parse(s.date+'T'+s.start+':00+05:30')>Date.now());
   if(!selected)return fail('Choose an available date and time slot. Refresh the page if it has changed.',409);
  }else if(slotId!==null)return fail('Event slots changed. Refresh the page.',409);
  await createGuests();
  const people=JSON.stringify(guests.map(g=>({name:g.name.trim(),age:g.age}))),event=c.title+' · '+(selected?slotLabel(selected):c.date),total=c.price*guests.length;
  const session=selected?[selected.id,selected.date,selected.start,selected.end]:[null,null,null,null];
  const res=await db.prepare('INSERT OR IGNORE INTO guests (ref,event,phone,people,total,created,email,slotId,slotDate,slotStart,slotEnd) VALUES (?,?,?,?,?,?,?,?,?,?,?)').bind(ref,event,phone,people,total,Date.now(),email,...session).run();
  if(!res.meta.changes&&!await db.prepare('SELECT id FROM guests WHERE ref=? AND event=? AND phone=? AND people=? AND total=? AND email=? AND slotId IS ? AND slotDate IS ? AND slotStart IS ? AND slotEnd IS ?').bind(ref,event,phone,people,total,email,...session).first())return fail('Please reopen checkout.',409);
  return reply({ref})
 }
 if(p==='/api/logout'&&req.method==='POST')return reply({},200,cookie('',0));
 if(p==='/api/login'&&req.method==='POST'){
  const {password}=await req.json();
  if(typeof password!=='string'||password.length>512||!equal(await mac(secret,password),await mac(secret,secret)))return fail('Incorrect password.',401);
  const exp=Date.now()+4*3600000;
  return reply({},200,cookie(exp+'.'+await mac(secret,'event:'+u.host+':'+exp),14400));
 }
 const token=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-event=([^;]+)/)?.[1]||'';
 const [exp,sig]=token.split('.');
 if(!(Number(exp)>Date.now())||!sig||!equal(await mac(secret,'event:'+u.host+':'+exp),sig))return fail('Sign in again.',401);
 if(p==='/api/guests'&&req.method==='GET'){
  await createGuests();
  const cursor=Number(u.searchParams.get('before'))||Number.MAX_SAFE_INTEGER;
  const paid=u.searchParams.get('status')==='paid';
  const {results}=await db.prepare('SELECT * FROM guests WHERE paidAt IS '+(paid?'NOT ':'')+'NULL AND id<? ORDER BY id DESC LIMIT 51').bind(cursor).all();
  const counts=await db.prepare('SELECT COUNT(*) AS total, COUNT(paidAt) AS paid FROM guests').first();
  return reply({items:results.slice(0,50),more:results.length>50,counts});
 }
 if(p==='/api/payment-status'&&req.method==='POST'){
  const {ref,paid}=await req.json();
  if(typeof paid!=='boolean'||typeof ref!=='string')return fail('Invalid status.');
  const r=await db.prepare('UPDATE guests SET paidAt=? WHERE ref=? AND paidAt IS '+(paid?'':'NOT ')+'NULL').bind(paid?Date.now():null,ref).run();
  return r.meta.changes?reply({}):fail('Entry changed. Reopen the guest list.',409);
 }
 if(p==='/api/remove-guest'&&req.method==='POST'){
  const {ref}=await req.json();
  await db.prepare('DELETE FROM guests WHERE ref=?').bind(ref).run();
  return reply({});
 }
 if(p==='/api/studio'&&req.method==='GET'){
  await db.prepare('CREATE TABLE IF NOT EXISTS settings (slot TEXT PRIMARY KEY,content TEXT NOT NULL,revision INTEGER NOT NULL)').run();
  const {results}=await db.prepare('SELECT * FROM settings').all();
  return reply(Object.fromEntries(results.map(r=>[r.slot,{data:JSON.parse(r.content),revision:r.revision}])))
 }
 if(req.method!=='POST'||!['/api/live','/api/draft'].includes(p))return fail('Unknown action.',404);
 const raw=await req.text();
 if(enc.encode(raw).length>1500000)return fail('Images too large. Use smaller files.',413);
 const {data,revision}=JSON.parse(raw);
 if(!data||!Number.isInteger(revision)||!data.title?.trim()||!data.date||!data.start||!Number.isInteger(data.price)||data.price<0||data.price>1000000||!Array.isArray(data.agenda)||!Array.isArray(data.faqs))return fail('Check title, date, time and price.');
 for(const v of Object.values(data))if(typeof v==='string'&&v.length>6000&&!/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(v))return fail('Text or image is invalid.');
 if(data.dateDisplay!==undefined&&(typeof data.dateDisplay!=='string'||data.dateDisplay.length>120))return fail('Date display must be no longer than 120 characters.');
 if(data.timeDisplay!==undefined&&(typeof data.timeDisplay!=='string'||data.timeDisplay.length>100))return fail('Time display must be no longer than 100 characters.');
 if(data.eventSlots!==undefined){
  const s=data.eventSlots;
  if(!Array.isArray(s)||s.length>100||!s.every(validSlot)||new Set(s.map(x=>x.id)).size!==s.length||new Set(s.map(x=>x.date+'|'+x.start+'|'+x.end)).size!==s.length)return fail('Check date and time slots. Duplicate sessions are not allowed.');
  if(p==='/api/live'&&s.length&&!data.closed&&!data.upiEnabled)return fail('Enable the existing UPI booking form before publishing slots.');
 }
 if(data.link&&(!/^https:\/\//i.test(data.link)||!URL.canParse(data.link)))return fail('Use a full HTTPS checkout link.');
 const validStickerLink=v=>typeof v==='string'&&v.length<=2048&&(!v.trim()||(/^https:\/\//i.test(v.trim())&&URL.canParse(v.trim())&&!new URL(v.trim()).username&&!new URL(v.trim()).password));
 if(data.stickerLink!==undefined&&!validStickerLink(data.stickerLink))return fail('Use an HTTPS link for the original sticker.');
 if(data.stickers!==undefined){
  const validSticker=s=>s&&typeof s.id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(s.id)&&['Instagram','Upload'].includes(s.type)&&typeof s.label==='string'&&s.label.length<=100&&validStickerLink(s.link)&&typeof s.enabled==='boolean'&&['Poster','Header','Ticket details','Countdown','About','Schedule','FAQs','Footer'].includes(s.region)&&typeof s.image==='string'&&s.image.length<=150000&&(!s.image||/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(s.image))&&[['x',0,100],['y',0,100],['width',6,75],['angle',-180,180]].every(([k,min,max])=>Number.isInteger(s[k])&&s[k]>=min&&s[k]<=max);
  if(!Array.isArray(data.stickers)||data.stickers.length>8||!data.stickers.every(validSticker)||new Set(data.stickers.map(s=>s.id)).size!==data.stickers.length)return fail('Check sticker images, HTTPS links and positions.');
 }
 const slot=p.slice(5),content=JSON.stringify(data);
 const result=revision===0?await db.prepare('INSERT OR IGNORE INTO settings VALUES (?, ?, 1)').bind(slot,content).run():await db.prepare('UPDATE settings SET content=?,revision=revision+1 WHERE slot=? AND revision=?').bind(content,slot,revision).run();
 return result.meta.changes?reply({revision:revision+1}):fail('Someone else saved changes. Reload before editing.',409);
 }catch(e){return fail('Could not complete this request. Check the database binding and try again.',500)}
}};

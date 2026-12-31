const get=id=>document.getElementById(id),make=(t,v)=>{let e=document.createElement(t);if(v!=null)e.textContent=v;return e};
const fonts=['Display','DM','Grotesk','Editorial','Hand','Georgia','Arial'];
const groups=[
 ['Event details',['brand','Brand'],['logo','Logo','file'],['page','Browser tab title'],['title','Event name'],['tag','Tagline'],['date','Event date','date'],['start','Start time · India','time'],['end','End time · India','time'],['dateDisplay','Date displayed on ticket (optional)'],['timeDisplay','Time displayed on ticket (optional)'],['doors','Doors open message'],['city','Poster location'],['venue','Venue'],['area','City and state'],['count','Show countdown'],['countText','Countdown label']],
 ['Design & fonts',['layout','Layout',['Ticket','Card','Vertical']],['pattern','Background pattern',['Paper','Grid','Dots','Plain']],['background','Page background'],['ink','Page text'],['stub','Details background'],['stubText','Details text'],['accent','Buttons and icons'],['buttonText','Button text'],['titleColor','Poster text'],['posterFont','Poster font',fonts],['headFont','Section font',fonts],['bodyFont','Body font',fonts],['size','Poster title width %',[45,100]],['headingSize','Heading size %',[65,115]],['animate','Enable animation'],['roll','Roll headings once']],
 ['Artwork & sticker',['art','Poster artwork','file'],['alt','Image description'],['sticker','Sticker style',['Headphones','Emoji','Upload','None']],['emoji','Emoji or symbol'],['custom','Your sticker','file'],['width','Sticker size %',[6,75]],['x','Left to right %',[0,100]],['y','Top to bottom %',[0,100]],['angle','Rotation in degrees',[-180,180]],['stickerLink','Optional HTTPS link','url']],
 ['Stickers & links'],
 ['Booking & price',['pass','Pass name'],['price','Price in rupees','number'],['unit','Price label'],['book','Booking button'],['closed','Close bookings'],['closedText','Closed button'],['link','Hosted booking or payment URL','url'],['pay','Checkout button'],['paymentText','Checkout instructions','long']],
 ['UPI & QR',['upiEnabled','Accept UPI payments'],['upiId','Merchant UPI ID'],['upiName','Registered payee name'],['upiPhone','WhatsApp number with country code (e.g. +91…)'],['upiMcc','Merchant category code (optional, 4 digits)']],
 ["Booking card", ["bookingTitle", "Title override \u00b7 blank uses event name"], ["bookingPass", "Pass label override"], ["bookingInfo", "Date and venue override"], ["showVenue", "Show date and venue"], ["totalLabel", "Total label"], ["limitPasses", "Maximum tickets per booking", [1, 6]], ["buyerLabel", "First name field label"], ["guestLabel", "Extra guest label \u00b7 # is the guest number"], ["nameHint", "Name placeholder"], ["ageLabel", "Age label"], ["phoneLabel", "Phone label"], ["phoneHint", "Phone placeholder"], ["emailMode", "Email collection", ["Optional", "Required", "Hidden"]], ["emailLabel", "Email label"], ["emailHint", "Email placeholder"], ["dataNote", "Guest information notice", "long"], ["checkoutLabel", "Checkout button"], ["bookStyle", "Shape", ["Ticket", "Rounded"]], ["bookingFont", "Heading font", ['Inherit',...fonts]], ["bookingSize", "Title size", [22, 56]], ["bookingRadius", "Corner radius", [0, 32]], ["bookingColors", "Override theme colours"], ["bookingTop", "Header"], ["bookingTopText", "Header text"], ["bookingBg", "Card background"], ["bookingInk", "Card text"], ["bookButton", "Button"], ["bookButtonInk", "Button text"], ["bookingBody", "Body font", ['Inherit',...fonts]]],
 ["Checkout card",
  ["checkoutTitle","Checkout heading"],["checkoutBrand","Brand name override"],["backLabel","Back button text"],
  ["checkoutSummary","Order summary · [Event], [Quantity], [Ticket Label]"],["upiIdLabel","UPI ID label"],["copiedLabel","UPI copied message"],
  ["whatsAppPaymentNote","Personalised payment note","long"],["paymentMemo","Payment note/message in UPI"],
  ["checkoutShowWhatsApp","Show WhatsApp button"],["whatsAppPayLabel","WhatsApp button text"],["whatsAppContactLabel","Contact label · [Brand]"],["whatsAppTrustText","Trust / payment instructions","long"],["whatsAppDraft","WhatsApp drafted message","long"],
  ["checkoutShowQr","Show QR code"],["qrCaption","QR caption"],["qrSize","QR width",[144,220]],
  ["checkoutShowUpiApps","Show direct UPI app buttons"],["appsTitle","UPI apps heading"],["appGpay","Show Google Pay"],["appPhonepe","Show PhonePe"],["appPaytm","Show Paytm"],["otherLabel","Other UPI app text"],["pickerLabel","Android picker text"],["mobileHint","Mobile payment instructions","long"],["desktopHint","Desktop payment instructions","long"],
  ["showPaymentConfirmation","Show booking reference"],["refLabel","Booking reference label"],
  ["paymentFont","Heading font",["Inherit",...fonts]],["paymentSize","Heading size",[22,56]],["paymentRadius","Corner radius",[0,32]],["paymentColors","Override theme colours"],["paymentBg","Card background"],["paymentInk","Card text"],["paymentAmount","Amount colour"],["appBg","App rows"],["appInk","App text"],["paymentBody","Body font",["Inherit",...fonts]]],
 ['Ticket slogan',['serial','Welcome message or slogan'],['barcode','Show decorative barcode']],
 ['About',['showAbout','Show section on page'],['navShowAbout','Show in header'],['navAbout','Navigation'],['about','Heading'],['intro','Introduction','long'],['story','Description','long']],
 ['Schedule',['showSchedule','Show section on page'],['navShowSchedule','Show in header'],['navSchedule','Navigation'],['schedule','Heading'],['agenda','Schedule','list']],
 ['FAQs',['showFaq','Show section on page'],['navShowFaq','Show in header'],['navFaq','Navigation'],['faq','Heading'],['faqs','Questions','list']],
 ['Light & dark mode',['defaultTheme','Default visitor theme',['System','Light','Dark']],['allowThemeSwitch','Let visitors switch theme'],['themeMotion','Animate theme changes from the ticket'],['darkBackground','Dark page background'],['darkInk','Dark page text'],['darkStub','Dark ticket details'],['darkStubText','Dark ticket text'],['darkAccent','Dark buttons and icons'],['darkButtonText','Dark button text'],['darkTitleColor','Dark mode poster text']],
 ['Event slots'],
 ['Page order & sharing',['order','Section order',['About • Schedule • FAQs','About • FAQs • Schedule','Schedule • About • FAQs','Schedule • FAQs • About','FAQs • Schedule • About','FAQs • About • Schedule']],['footer','Footer'],['share','Share button'],['shareNote','Sharing message'],['copy','Copy button']]
];
let data,records={},dirty=false,delay,busy=false,editCount=0;
function message(s,bad=false){get('state').textContent=s;get('state').classList.toggle('bad',bad)}
async function api(route,body){
 const res=await fetch('/api/'+route,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 const j=await res.json().catch(()=>({error:'Use the Cloudflare Pages ZIP and check your deployment.'}));
 if(!res.ok||j.error){if(res.status===401){get('login').hidden=false;get('studio').hidden=true}throw Error(j.error||'Connection error')}
 return j
}
let cardView="";
function preview(){get('frame').contentWindow.postMessage({kind:'preview',data,cardView},location.origin)}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==get('frame').contentWindow)return;
 if(e.data?.kind==='end-card'){cardView='';preview();return}
 if(e.data?.kind==='ready'){if(data)preview();return}
 if(e.data?.kind!=='sticker-change'||!data)return;
 const id=e.data.stickerId,target=id?data.stickers.find(s=>s.id===id):data;
 if(!target)return;
 const limits={x:[0,100],y:[0,100],width:[6,75],angle:[-180,180]};
 for(const [key,[min,max]] of Object.entries(limits)){
  const v=e.data.values?.[key];if(typeof v!=='number'||!Number.isFinite(v))continue;
  target[key]=Math.round(Math.max(min,Math.min(max,v)));
  const input=get(id?'sticker-'+id+'-'+key:'f-'+key);if(input){input.value=target[key];input.parentElement.firstChild.textContent=input.dataset.label+' · '+target[key]}
 }
 change(false);
});

function change(refresh=true){dirty=true;editCount++;message('Unsaved changes');if(refresh){clearTimeout(delay);delay=setTimeout(preview,120)}}
async function upload(file,k){
 if(!file)return;
 if(file.size>12000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP under 12 MB.');
 const img=await createImageBitmap(file),canvas=make('canvas'),s=Math.min(1,(k==='art'?1500:440)/Math.max(img.width,img.height));
 canvas.width=Math.max(1,Math.round(img.width*s));canvas.height=Math.max(1,Math.round(img.height*s));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close();
 const url=canvas.toDataURL('image/webp',.84);
 if(url.length>(k==='art'?950000:235000))throw Error('Choose a smaller image.');
 data[k]=url;if(k==='custom')data.sticker='Upload';change();draw(k==='logo'?0:2)
}
let editingStickerId='instagram-offday';
async function uploadSticker(file,s){
 if(!file)return;
 if(file.size>12000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP under 12 MB.');
 const img=await createImageBitmap(file),canvas=make('canvas');
 let size=440,url='';
 try{
  for(let i=0;i<4;i++){
   const scale=Math.min(1,size/Math.max(img.width,img.height));
   canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   url=canvas.toDataURL('image/webp',.83-i*.09);
   if(stickerImage(url))break;
   size=Math.round(size*.75);
  }
 }finally{img.close()}
 if(!stickerImage(url))throw Error('Choose a smaller sticker image.');
 if(!data.stickers.includes(s))return;
 s.image=url;s.type='Upload';change();
}
function drawStickerManager(group){
 const body=make('div');body.className='sticker-manager';group.append(body);
 const render=()=>{
  body.replaceChildren();
  body.append(make('small','Add your own transparent PNG, JPG or WebP, or use the Instagram logo. Choose a page section, then drag, resize or rotate the sticker in the preview. Links open only on the published page.'));
  const add=make('button','+ Add sticker');add.type='button';add.className='primary';add.disabled=data.stickers.length>=8;
  add.onclick=()=>{
   const n=data.stickers.length;
   const s={id:crypto.randomUUID(),type:'Upload',label:'Custom sticker '+(n+1),link:'',image:'',enabled:true,region:'Poster',x:20+(n%3)*24,y:65,width:15,angle:0};
   data.stickers.push(s);editingStickerId=s.id;change();render();
  };
  body.append(add);
  for(const s of data.stickers){
   const panel=make('details');panel.className='sticker-settings';panel.open=s.id===editingStickerId;
   const title=make('summary',s.label||'Sticker');panel.append(title);body.append(panel);
   panel.addEventListener('toggle',()=>{if(panel.open)editingStickerId=s.id});
   const field=(name,control)=>{const l=make('label',name);control.id=control.id||'sticker-'+s.id+'-'+name.replace(/[^a-zA-Z0-9]/g,'');l.htmlFor=control.id;l.append(control);panel.append(l);return l};
   const enable=make('input');enable.type='checkbox';enable.checked=s.enabled;const enabledLabel=field('Show on page',enable);enabledLabel.prepend(enable);
   enable.onchange=()=>{s.enabled=enable.checked;change()};
   const name=make('input');name.value=s.label;name.maxLength=100;field('Sticker name / link label',name);name.oninput=()=>{s.label=name.value;title.textContent=s.label||'Sticker';change()};
   const type=make('select');for(const v of ['Instagram','Upload'])type.append(new Option(v==='Upload'?'Upload own sticker':v,v));
   type.value=s.type;field('Sticker image',type);type.onchange=()=>{s.type=type.value;change();render()};
   if(s.type==='Upload'){
    const file=make('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';field('Upload or replace image',file);
    file.onchange=async()=>{try{await uploadSticker(file.files[0],s);render()}catch(e){message(e.message,true)}};
    if(s.image){const im=make('img');im.src=s.image;im.alt='Sticker preview';im.className='sticker-thumb';panel.append(im)}
   }
   const link=make('input');link.type='url';link.maxLength=2048;link.value=s.link;link.placeholder='https://…';field('Clickable link (optional)',link);link.oninput=()=>{s.link=link.value;change()};
   const region=make('select');for(const v of Object.keys(stickerRegions))region.append(new Option(v,v));
   region.value=s.region;field('Page section',region);region.onchange=()=>{s.region=region.value;change()};
   for(const [key,label,min,max] of [['width','Size %',6,75],['x','Left to right %',0,100],['y','Top to bottom %',0,100],['angle','Rotation °',-180,180]]){
    const range=make('input');range.type='range';range.id='sticker-'+s.id+'-'+key;range.min=min;range.max=max;range.value=s[key];range.dataset.label=label;
    const l=field(label+' · '+s[key],range);range.oninput=()=>{s[key]=range.valueAsNumber;l.firstChild.textContent=label+' · '+s[key];change()};
   }
   const view=make('button','Position in preview');view.type='button';view.onclick=()=>{
    cardView='';clearTimeout(delay);preview();
    if(matchMedia('(max-width:840px)').matches&&!document.body.classList.contains('view'))get('toggle').click();
    setTimeout(()=>get('frame').contentWindow.postMessage({kind:'focus-sticker',stickerId:s.id},location.origin),250);
   };
   const remove=make('button','Remove sticker');remove.type='button';remove.className='sticker-remove';
   remove.onclick=()=>{if(!confirm('Remove '+(s.label||'this sticker')+'?'))return;data.stickers=data.stickers.filter(v=>v.id!==s.id);change();render()};
   panel.append(view,remove);
  }
 };
 render();
}
const checkoutDependencies={
 whatsAppPayLabel:'checkoutShowWhatsApp',whatsAppContactLabel:'checkoutShowWhatsApp',whatsAppTrustText:'checkoutShowWhatsApp',whatsAppDraft:'checkoutShowWhatsApp',
 qrCaption:'checkoutShowQr',qrSize:'checkoutShowQr',
 appsTitle:'checkoutShowUpiApps',appGpay:'checkoutShowUpiApps',appPhonepe:'checkoutShowUpiApps',appPaytm:'checkoutShowUpiApps',otherLabel:'checkoutShowUpiApps',pickerLabel:'checkoutShowUpiApps',mobileHint:'checkoutShowUpiApps',desktopHint:'checkoutShowUpiApps',appBg:'checkoutShowUpiApps',appInk:'checkoutShowUpiApps',refLabel:'showPaymentConfirmation'
};
const checkoutAppearance=new Set(['paymentFont','paymentSize','paymentRadius','paymentColors','paymentBg','paymentInk','paymentAmount','appBg','appInk','paymentBody']);
function syncCheckoutControls(){
 for(const l of get('fields').querySelectorAll('[data-checkout-dep]'))l.hidden=data[l.dataset.checkoutDep]!==true;
 const previewBox=get('waDraftPreview');if(previewBox){previewBox.parentElement.hidden=data.checkoutShowWhatsApp!==true;previewBox.textContent=formatCheckoutText(data.whatsAppDraft,data,{name:'Demo Guest',quantity:1,reference:'RE0000000000000000'})}
}
function draw(open=0){
 const root=get('fields'),aside=get('editor');const position=aside.scrollTop;root.replaceChildren();
 groups.forEach(([name,...spec],idx)=>{
 const d=make('details');d.dataset.group=name;d.open=idx===open;d.append(make('summary',name));root.append(d);
 if(name==='Stickers & links'){drawStickerManager(d);return}
 if(name==='Event slots'){drawEventSlots(d);return}
 if(name==='Booking card'||name==='Checkout card'){
  const b=make('button','Preview this card'),end=make('button','View event');
  b.onclick=()=>{cardView=name;preview();if(matchMedia('(max-width:840px)').matches&&!document.body.classList.contains('view'))get('toggle').click()};
  end.onclick=()=>{cardView='';preview()};
  d.append(b,end,make('small',name==='Checkout card'?'Edit the card and WhatsApp message here. Preview uses sample details and cannot take payments.':'Previews use sample details only. Custom colours apply to both themes. Leave colour overrides off to follow the site theme.'));
 }
 if(name==='Booking & price')d.append(make('small','Leave the URL blank and disable UPI for demo mode. A hosted link handles quantities, bookings, payment and confirmation outside this site. Use a public checkout URL only. Check its price and event before publishing.'));
 if(name==='Artwork & sticker')d.append(make('small','Upload JPG, PNG or WebP. Drag your sticker directly on the live preview, use the corner handle to resize, and the round handle to rotate.'));
 if(name==='Light & dark mode')d.append(make('small','System follows the visitor’s device. The light palette is in Design & fonts; edit the dark palette here.'));
 if(name==='UPI & QR')d.append(make('small','Use your provider-approved merchant UPI ID. The payee details and WhatsApp number are public. A QR is generated for the ticket total. Verify each credit in your bank before confirming tickets. Preview codes cannot make payments.'));
 if(name==='Ticket slogan')d.append(make('small','This text appears beneath the ticket barcode. Type your own, choose an idea below, or leave it blank to hide the message.'));
 let appearance=null;
 if(name==='Checkout card'){
  d.append(make('small','Available placeholders: [Name], [Amount] (number only), [Event], [Quantity], [Reference], [Payment Note], [Brand], [Ticket Label], [Slot]. Payment methods below are independent.'));
  appearance=make('details');appearance.className='checkout-appearance';appearance.append(make('summary','Appearance'));
 }
 for(const [k,label,kind] of spec){
 const v=data[k],l=make(kind==='list'?'div':'label',label);
 if(name==='Checkout card'&&checkoutDependencies[k])l.dataset.checkoutDep=checkoutDependencies[k];
 (name==='Checkout card'&&checkoutAppearance.has(k)?appearance:d).append(l);
 if(kind==='list'){
  const renderList=()=>{l.replaceChildren();v.forEach((pair,i)=>{
   const item=make('div');item.className='item';l.append(item);
   pair.forEach((s,j)=>{let a=make(j?'textarea':'input');a.value=s;a.placeholder=(k==='faqs'?['Question','Answer']:['Time','Activity'])[j];a.ariaLabel=a.placeholder+' '+(i+1);a.oninput=()=>{pair[j]=a.value;change()};item.append(a)});
   for(const [title,offset] of [['Move up',-1],['Move down',1],['Remove',0]]){let b=make('button',title);b.disabled=i+offset<0||i+offset>=v.length;b.onclick=e=>{e.preventDefault();if(offset)[v[i],v[i+offset]]=[v[i+offset],v[i]];else v.splice(i,1);renderList();change()};item.append(b)}
  });const add=make('button',k==='faqs'?'+ Add question':'+ Add time');add.onclick=e=>{e.preventDefault();v.push(['','']);renderList();change()};l.append(add)};renderList();continue
 }
 const options=Array.isArray(kind),slider=options&&typeof kind[0]==='number';
 const input=make(options&&!slider?'select':kind==='long'?'textarea':'input');input.id='f-'+k;l.htmlFor=input.id;
 if(slider){input.type='range';[input.min,input.max]=kind}
 else if(options)kind.forEach(s=>input.append(new Option(s,s)));
 else if(kind==='long')input.rows=4;
 else if(typeof v==='boolean')input.type='checkbox';
 else if(kind==='file'){input.type='file';input.accept='image/jpeg,image/png,image/webp';input.onchange=()=>upload(input.files[0],k).catch(e=>message(e.message,true));l.append(input);if(v){const im=make('img');im.src=v;let b=make('button','Remove image');b.onclick=e=>{e.preventDefault();data[k]='';if(k==='custom')data.sticker='None';change();draw(idx)};l.append(im,b)}continue}
 else input.type=kind||(/^#[0-9a-f]{6}$/i.test(defaults[k])?'color':'text');
 if(input.type==='color'){
  const pair=make('div');pair.className='colour-control';
  const hex=make('input');hex.className='hex';hex.type='text';hex.maxLength=7;hex.spellcheck=false;hex.autocapitalize='characters';hex.setAttribute('aria-label',label+' HEX code');
  input.value=v;hex.value=v.toUpperCase();pair.append(input,hex);l.append(pair);
  input.oninput=()=>{data[k]=input.value;hex.value=input.value.toUpperCase();hex.removeAttribute('aria-invalid');change()};
  hex.oninput=()=>{const raw=hex.value.trim().replace(/^#/,'');if(!/^[0-9a-f]{6}$/i.test(raw)){hex.setAttribute('aria-invalid','true');return}hex.removeAttribute('aria-invalid');data[k]='#'+raw.toLowerCase();input.value=data[k];change()};
  hex.onblur=()=>{hex.value=data[k].toUpperCase();hex.removeAttribute('aria-invalid')};
  continue;
 }
 if(input.type==='checkbox'){input.checked=v;l.prepend(input)}else{input.value=v;l.append(input)}
 if(kind==='number'){input.min=0;input.max=1000000}
 if(k==='paymentMemo')input.maxLength=80;
 if(k==='dateDisplay'){input.maxLength=120;input.placeholder='e.g. 2nd & 3rd Jan 2027'}
 if(k==='timeDisplay'){input.maxLength=100;input.placeholder='Leave blank for automatic time'}
 if(k==='serial'){
  input.placeholder='Type your own welcome message';
  const ideas=make('div');ideas.className='slogan-options';
  for(const slogan of ['ADMIT ONE • UNLIMITED MEMORIES','GOOD VIBES ONLY','YOU BELONG HERE','LET THE GOOD TIMES ROLL','WITH LOVE, RIRI ♡']){
   const b=make('button',slogan);b.type='button';
   b.onclick=()=>{input.value=slogan;data[k]=slogan;change()};ideas.append(b);
  }
  d.append(ideas);
 }
 if(slider){input.dataset.label=label;l.firstChild.textContent=label+' · '+v;}
 input.oninput=()=>{data[k]=input.type==='checkbox'?input.checked:typeof v==='number'?input.valueAsNumber:input.value;if(slider)l.firstChild.textContent=label+' · '+input.value;syncCheckoutControls();change()};
 if(k==='whatsAppDraft'){const draftPreview=make('details');draftPreview.className='wa-draft-preview';const sample=make('pre');sample.id='waDraftPreview';draftPreview.append(make('summary','Preview drafted message'),sample);d.append(draftPreview)}
 }
 if(appearance)d.append(appearance);
 });
 syncCheckoutControls();
 requestAnimationFrame(()=>{aside.scrollTop=position});
 filterSections();
}
function load(key){if(dirty&&!confirm('Replace unsaved edits?'))return;data=structuredClone(checkoutSettings(records[key]?.data));dirty=false;draw();preview();message(key==='live'?'Editing published version':key==='draft'?'Editing saved draft':'Sample loaded in editor');if(key==='reset')change()}
async function enter(){
 const latest=await api('studio');if(!data)records=latest;get('studio').hidden=false;get('login').hidden=true;get('password').value='';
 if(!data){get('frame').src='/?preview';load('live')}else message('Signed in. Check edits before saving.');
 get('draft').disabled=!records.draft;
}
get('login').onsubmit=async e=>{e.preventDefault();try{await api('login',{password:get('password').value});await enter()}catch(e){get('err').textContent=e.message}};
async function save(slot){
 if(busy)return;
 if(!data.title.trim()||!data.start||!data.end||!data.date||!Number.isInteger(data.price)||data.price<0||data.price>1000000)return message('Check event name, date, time and price.',true);
 if(!Array.isArray(data.eventSlots)||data.eventSlots.length>100||!data.eventSlots.every(validEventSlot)||new Set(data.eventSlots.map(s=>s.id)).size!==data.eventSlots.length||new Set(data.eventSlots.map(s=>s.date+'|'+s.start+'|'+s.end)).size!==data.eventSlots.length)return message('Check each session date and its start/end time. Duplicate slots are not allowed.',true);
 if(data.eventSlots.length&&(!data.upiEnabled||!validUpi(data))&&!data.closed&&slot==='live')return message('Enable your existing UPI booking form before publishing slots. Hosted links cannot record the selected slot.',true);
 if(data.stickerLink.trim()&&!safeStickerLink(data.stickerLink))return message('Use a full HTTPS link for the original sticker.',true);
 for(const s of data.stickers)if(s.link.trim()&&!safeStickerLink(s.link))return message('Use a full HTTPS link for '+s.label+'.',true);
 if(new TextEncoder().encode(JSON.stringify({data,revision:0})).length>1499000)return message('Images are too large in total. Remove or replace some images before saving.',true);
 if(data.link&&(!/^https:\/\//i.test(data.link)||!URL.canParse(data.link)))return message('Use an HTTPS link for checkout.',true);
 if(slot==='live'&&data.upiEnabled&&!validUpi(data))return message('Check UPI ID, payee name, WhatsApp number with country code, optional 4-digit code and ticket price above zero.',true);
 if(slot==='live'&&data.upiEnabled&&!confirm('Publish UPI payments to '+data.upiName.trim()+' ('+data.upiId.trim()+')? Confirm this merchant account and public WhatsApp number are correct.'))return;
 if(slot==='live'&&!data.upiEnabled&&!confirm('Publish these changes for all visitors?'))return;
 busy=true;const snapshot=structuredClone(data),count=editCount;message('Saving…');
 try{const r=await api(slot,{data:snapshot,revision:records[slot]?.revision||0});records[slot]={data:snapshot,revision:r.revision};get('draft').disabled=!records.draft;dirty=count!==editCount;message((slot==='live'?'Published. Refresh the public page to see changes.':'Draft saved privately.')+(dirty?' New edits are unsaved.':''))}
 catch(e){message(e.message,true);get('err').textContent=e.message}finally{busy=false}
}
get('save').onclick=()=>save('draft');get('publish').onclick=()=>save('live');
for(const k of ['draft','live','reset'])get(k).onclick=()=>load(k);
get('exit').onclick=async()=>{if(dirty&&!confirm('Discard unsaved changes and sign out?'))return;try{await api('logout',{});dirty=false;location.reload()}catch(e){message(e.message,true)}};
get('wide').onclick=()=>get('frame').style.maxWidth='100%';get('phone').onclick=()=>get('frame').style.maxWidth='390px';
let editScroll=0;
get('toggle').onclick=()=>{
 const aside=get('editor'),show=!document.body.classList.contains('view');
 if(show){editScroll=aside.scrollTop;clearTimeout(delay);if(data)preview()}
 document.body.classList.toggle('view',show);
 get('toggle').textContent=show?'Back to editor':'Preview';
 if(!show)requestAnimationFrame(()=>{aside.scrollTop=editScroll});
};
function filterSections(){
 const search=get('find-section').value.trim().toLowerCase();
 get('fields').querySelectorAll(':scope > details').forEach(d=>{
  const hit=!search||d.textContent.toLowerCase().includes(search);
  d.hidden=!hit;
  if(search&&hit)d.open=true;
 });
}
get('find-section').oninput=filterSections;
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
enter().catch(e=>{if(!e.message.includes('Sign in again'))get('err').textContent=e.message});
let before=0,paidView=true,listVersion=0;
const dateIST=t=>new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST';
function switchList(paid){
 paidView=paid;before=0;listVersion++;
 get('paidTab').setAttribute('aria-pressed',String(paid));
 get('pendingTab').setAttribute('aria-pressed',String(!paid));
 get('guestHelp').textContent=paid?'Manually verified payments. Tap a name for booking details.':'Includes unfinished checkouts. Verify the credit in your bank before marking a booking paid.';
 get('guestItems').replaceChildren();guestPage();
}
async function guestPage(){
 const version=listVersion,list=get('guestItems'),more=get('moreGuests'),msg=get('guestMsg'),paid=paidView;
 more.hidden=true;msg.textContent='Loading…';
 try{
  const page=await api('guests?status='+(paid?'paid':'pending')+'&before='+before);
  if(version!==listVersion)return;
  get('paidTab').textContent='Paid ('+page.counts.paid+')';
  get('pendingTab').textContent='Pending ('+(page.counts.total-page.counts.paid)+')';
  for(const r of page.items){
   const people=JSON.parse(r.people),amount='₹'+r.total.toLocaleString('en-IN');
   const item=make('details'),head=make('summary'),body=make('article'),del=make('button','Delete entry'),toggle=make('button',paid?'Move to pending':'Mark as paid');
   head.append(make('b',people[0].name),make('span',amount));
   body.append(make('b',r.event),make('div','Booking '+r.ref),make('div','Submitted '+dateIST(r.created)),make('div',paid?'Marked paid '+dateIST(r.paidAt):'Payment pending verification'),make('div','Phone '+r.phone),make('div','Email '+(r.email||'—')));
   if(r.slotDate&&r.slotStart&&r.slotEnd)body.append(make('div','Session: '+formatEventSlot({date:r.slotDate,start:r.slotStart,end:r.slotEnd})));
   people.forEach((g,i)=>body.append(make('div',(i+1)+'. '+g.name+' · Age '+g.age)));
   toggle.className='primary';
   for(const action of [toggle,del])action.onclick=async()=>{
    const remove=action===del;
    if(!confirm(remove?'Permanently delete '+r.ref+' and all guest details?':paid?'Return '+r.ref+' to Pending? This does not refund any money.':'Have you verified the '+amount+' bank credit for '+people[0].name+' and matched it to '+r.ref+'?'))return;
    toggle.disabled=del.disabled=true;
    try{
     await api(remove?'remove-guest':'payment-status',{ref:r.ref,paid:!paid});
     if(version===listVersion)switchList(paid);
    }catch(e){toggle.disabled=del.disabled=false;alert(e.message)}
   };
   body.append(toggle,del);item.append(head,body);list.append(item);before=r.id;
  }
  more.hidden=!page.more;msg.textContent=list.children.length?'':paid?'No verified payments yet.':'No pending checkouts.';
 }catch(e){if(version===listVersion)msg.textContent=e.message}
}
get('guestList').onclick=()=>{get('guestDialog').showModal();switchList(true)};
get('paidTab').onclick=()=>switchList(true);
get('pendingTab').onclick=()=>switchList(false);
get('moreGuests').onclick=guestPage;
get('doneGuests').onclick=()=>get('guestDialog').close();
get('guestDialog').onclose=()=>{listVersion++;get('guestItems').replaceChildren()};

function drawEventSlots(group){
 const box=make('div');group.append(box);
 const render=()=>{
  box.replaceChildren();
  box.append(make('small','Add individual dates and time slots. Blank list keeps your current single-date booking. The ticket date text in Event details may be customized independently. The countdown follows the next open session. Each booking selects one slot for all guests.'));
  const add=make('button','+ Add date / time slot');add.type='button';add.className='primary';add.disabled=data.eventSlots.length>=100;
  add.onclick=()=>{
   const prev=data.eventSlots.at(-1),nextDate=prev&&validEventDate(prev.date)?new Date(Date.parse(prev.date+'T12:00:00Z')+86400000).toISOString().slice(0,10):data.date;
   data.eventSlots.push({id:crypto.randomUUID(),date:nextDate,start:prev?.start||data.start,end:prev?.end||data.end,enabled:true});change();render();
  };
  box.append(add);
  for(const [i,s] of data.eventSlots.entries()){
   const item=make('div');item.className='item slot-editor';
   const title=make('b','Slot '+(i+1));item.append(title);
   for(const [k,label,type] of [['date','Date','date'],['start','Starts (India time)','time'],['end','Ends (India time)','time'],['enabled','Open for booking','checkbox']]){
    const l=make('label',label),f=make('input');f.type=type;f.id='session-'+s.id+'-'+k;l.htmlFor=f.id;
    if(type==='checkbox'){f.checked=s.enabled;l.prepend(f)}else{f.value=s[k];l.append(f)}
    f.oninput=()=>{s[k]=type==='checkbox'?f.checked:f.value;change()};
    item.append(l);
   }
   const remove=make('button','Remove slot');remove.type='button';remove.onclick=()=>{if(confirm('Remove this slot from future bookings? Existing bookings will keep their original session.')){data.eventSlots.splice(i,1);change();render()}};
   item.append(remove);box.append(item);
  }
 };
 render();
}

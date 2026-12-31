window.defaults={
upiEnabled:false,upiId:'',upiName:'',upiPhone:'',upiMcc:'',
brand:'Pulse',page:'Riri’s Event | Afterglow',title:'Afterglow',tag:'OPEN AIR MUSIC FESTIVAL',city:'Ahmedabad, IN',venue:'Riverfront Lawns',area:'Ahmedabad, Gujarat',date:'2027-02-06',start:'17:00',end:'22:00',doors:'Doors open at 4 PM',serial:'ADMIT ONE • UNLIMITED MEMORIES',pass:'General entry',price:799,unit:'Per person',book:'Book tickets',link:'',pay:'Continue to booking',paymentText:'Choose your quantity and complete payment on the booking page.',closed:false,closedText:'Bookings closed',count:true,countText:'See you in',footer:'Pulse',share:'Share event',copy:'Copy link',shareNote:'Anyone with this link can view the event.',navAbout:'About',navSchedule:'Schedule',navFaq:'FAQs',
about:'The festival',intro:'Five hours of live music on the banks of the Sabarmati, from the last light of day to the first stars.',story:'Bring a picnic blanket for the opening acoustic set, grab a bite from local food stalls, then head to the stage for a live electronic set and a closing DJ session.',
schedule:'Schedule',agenda:[['4:00 PM','Gates & food stalls open'],['5:00 PM','Acoustic session'],['6:30 PM','Live electronic set'],['8:00 PM','Closing DJ set'],['10:00 PM','Festival ends']],
faq:'FAQs',faqs:[['What does my ticket include?','One general entry pass covers every set. Food and drinks are sold separately.'],['Is there reserved seating?','The lawn is open seating. Bring a blanket and choose a spot when you arrive.'],['Can I book for friends?','Check the available quantity when booking.']],
order:'About • Schedule • FAQs',showAbout:true,showSchedule:true,showFaq:true,navShowAbout:true,navShowSchedule:true,navShowFaq:true,defaultTheme:'System',allowThemeSwitch:true,themeMotion:true,darkBackground:'#121526',darkInk:'#dbe5ff',darkStub:'#202f66',darkStubText:'#f5f7ff',darkAccent:'#ffe757',darkButtonText:'#082d99',darkTitleColor:'#102c88',background:'#fcedf2',ink:'#103fc4',stub:'#103fc4',stubText:'#ffffff',accent:'#ffe757',buttonText:'#082d99',titleColor:'#102c88',pattern:'Paper',layout:'Ticket',headFont:'Display',bodyFont:'DM',posterFont:'Display',size:100,headingSize:100,art:'',alt:'Sunset over violet mountains and a winding river',logo:'',sticker:'Headphones',custom:'',emoji:'🌻',width:16,x:87,y:77,angle:14,roll:true,animate:true,barcode:true
};

window.validUpi=c=>/^[A-Za-z0-9._-]{2,128}@[A-Za-z0-9.-]{2,64}$/.test(c.upiId.trim())&&c.upiName.trim().length>0&&c.upiName.length<=80&&/^\+?[1-9]\d{9,14}$/.test(c.upiPhone.trim())&&(!c.upiMcc||/^\d{4}$/.test(c.upiMcc))&&Number.isInteger(c.price)&&c.price>0;

Object.assign(window.defaults,{"bookingTitle": "", "bookingPass": "", "bookingInfo": "", "showVenue": true, "totalLabel": "Total", "limitPasses": 6, "buyerLabel": "Your name", "guestLabel": "Guest # name", "nameHint": "Full name", "ageLabel": "Age", "phoneLabel": "Contact phone", "phoneHint": "10 digits or +91", "emailMode": "Optional", "emailLabel": "Email", "emailHint": "you@example.com", "dataNote": "At checkout, the organiser saves these details for entry and booking updates. Please get each guest\u2019s permission.", "checkoutLabel": "Checkout", "bookStyle": "Ticket", "bookingFont": "Inherit", "bookingSize": 38, "bookingRadius": 20, "bookingColors": false, "bookingTop": "#1544bd", "bookingTopText": "#ffffff", "bookingBg": "#fff5f8", "bookingInk": "#153eb0", "bookButton": "#ffe85c", "bookButtonInk": "#112e78", "bookingBody": "Inherit", "checkoutTitle": "Pay by UPI", "checkoutBrand": "", "backLabel": "\u2190 Back", "qrVisible": true, "qrCaption": "Scan to pay", "qrSize": 174, "appsTitle": "Choose a UPI app", "appGpay": true, "appPhonepe": true, "appPaytm": true, "otherLabel": "Other UPI app", "pickerLabel": "Try Android\u2019s UPI app picker \u2197", "copiedLabel": "UPI ID copied", "refLabel": "Ref.", "mobileHint": "Check the payee and amount in your app. Return here to send the payment reference.", "desktopHint": "On a phone, tap an installed app. On a computer, scan the QR with your phone.", "whatsLabel": "Confirm on WhatsApp", "paymentFont": "Inherit", "paymentSize": 36, "paymentRadius": 18, "paymentColors": false, "paymentBg": "#fff5f8", "paymentInk": "#153eb0", "paymentAmount": "#153eb0", "appBg": "#f4eff6", "appInk": "#153eb0", "paymentBody": "Inherit"});

// Manual QR-only checkout stays available without deleting any UPI app options.
Object.assign(window.defaults,{showUpiApps:false,showPaymentConfirmation:false,showWhatsAppCTA:true,paymentMemo:"Vision Board Workshop",checkoutNote:'Hey [Name]! Got your registration ✨\n\nPlease scan this QR code to pay ₹[Amount] on GPay and just write "[Payment Note]" in the payment note/message so I know it\'s you!'});

// Request the payment QR from the organiser instead of displaying it on the website.
Object.assign(window.defaults,{whatsAppQrRequest:true,whatsAppPayLabel:"Pay on WhatsApp",whatsAppPaymentNote:'Hey [Name]! Got your registration ✨\n\nPlease pay ₹[Amount] on GPay and write "[Payment Note]" in the payment note/message. Tap Pay on WhatsApp to receive the QR code.'});

// Upgrade only the previous shipped copy; preserve any wording the organiser customised.
const oldWhatsAppNote=window.defaults.whatsAppPaymentNote;
const oldWhatsAppLabel=window.defaults.whatsAppPayLabel;
Object.assign(window.defaults,{whatsAppPayLabel:"Continue on WhatsApp",whatsAppPaymentNote:'Hey [Name]! We’ve received your registration ✨\n\nTo complete your booking, pay ₹[Amount]. We’ll share the payment QR in our WhatsApp chat. When paying, please write "[Payment Note]" in the payment note/message.'});
Object.assign(window.defaults,{
 checkoutShowQr:false,checkoutShowUpiApps:false,checkoutShowWhatsApp:true,
 checkoutSummary:'[Event] · [Quantity] [Ticket Label]',upiIdLabel:'UPI ID',
 whatsAppContactLabel:'Chat with [Brand]',
 whatsAppTrustText:'Opens WhatsApp. No payment is deducted by tapping this button. Your booking is confirmed after payment verification.',
 whatsAppDraft:'Hi! I’ve registered for [Event].\n\nName: [Name]\nTickets: [Quantity]\nAmount: ₹[Amount]\nBooking reference: [Reference]\n\nPlease send me the QR code so I can complete my payment.'
});
window.checkoutSettings=data=>{
 const c={...window.defaults,...data};
 if(c.whatsAppPaymentNote===oldWhatsAppNote)c.whatsAppPaymentNote=window.defaults.whatsAppPaymentNote;
 if(c.whatsAppPayLabel===oldWhatsAppLabel)c.whatsAppPayLabel=window.defaults.whatsAppPayLabel;
 // Respect old published configurations while keeping the current WhatsApp-only checkout by default.
 const legacyDirect=data?.whatsAppQrRequest===false;
 if(!Object.hasOwn(data||{},'checkoutShowQr'))c.checkoutShowQr=legacyDirect&&(!c.showUpiApps||c.qrVisible===true);
 if(!Object.hasOwn(data||{},'checkoutShowUpiApps'))c.checkoutShowUpiApps=legacyDirect&&c.showUpiApps===true;
 if(!Object.hasOwn(data||{},'checkoutShowWhatsApp'))c.checkoutShowWhatsApp=!legacyDirect||c.showWhatsAppCTA===true;
 return c;
};
window.formatCheckoutText=(template,c,details={})=>{
 const qty=details.quantity??1,amount=details.amount??(c.price*qty);
 const values={Name:details.name??'Demo',Amount:Number(amount).toLocaleString('en-IN'),Event:c.title,Quantity:String(qty),Reference:details.reference??'RE0000000000000000','Payment Note':String(c.paymentMemo||'').trim().slice(0,80),Brand:c.checkoutBrand||c.brand||'the organiser','Ticket Label':qty===1?'ticket':'tickets',Slot:details.slot?formatEventSlot(details.slot):''};
 return String(template??'').replace(/\[(Name|Amount|Event|Quantity|Reference|Payment Note|Brand|Ticket Label|Slot)\]/g,(_,key)=>String(values[key]??''));
};

// Additional stickers are independent of the original poster sticker.
window.stickerRegions={Poster:'.poster',Header:'header','Ticket details':'.stub',Countdown:'.clock',About:'#about',Schedule:'#schedule',FAQs:'#faq',Footer:'footer'};
window.safeStickerLink=value=>{
 const raw=String(value??'').trim();
 if(!/^https:\/\//i.test(raw)||raw.length>2048)return '';
 try{const url=new URL(raw);return url.protocol==='https:'&&!url.username&&!url.password?url.href:''}catch{return ''}
};
window.stickerImage=value=>typeof value==='string'&&value.length<=150000&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(value)?value:'';
Object.assign(window.defaults,{stickerLink:'',stickers:[{id:'instagram-offday',type:'Instagram',label:'Instagram · @offday.mumbai',link:'https://www.instagram.com/offday.mumbai/',image:'',enabled:true,region:'Poster',x:13,y:75,width:13,angle:-10}]});
window.normalizeStickers=items=>{
 const seen=new Set(),num=(v,d,min,max)=>Number.isFinite(v)?Math.round(Math.max(min,Math.min(max,v))):d;
 return (Array.isArray(items)?items:window.defaults.stickers).slice(0,8).flatMap(s=>{
  if(!s||typeof s.id!=='string'||! /^[a-zA-Z0-9_-]{1,64}$/.test(s.id)||seen.has(s.id))return [];
  seen.add(s.id);
  return [{id:s.id,type:s.type==='Instagram'?'Instagram':'Upload',label:String(s.label||'Sticker').slice(0,100),link:String(s.link||'').slice(0,2048),image:stickerImage(s.image),enabled:s.enabled!==false,region:Object.hasOwn(stickerRegions,s.region)?s.region:'Poster',x:num(s.x,15,0,100),y:num(s.y,60,0,100),width:num(s.width,13,6,75),angle:num(s.angle,0,-180,180)}];
 });
};
const previousSettings=window.checkoutSettings;
window.checkoutSettings=data=>{
 const c=previousSettings(data);
 c.stickers=normalizeStickers(c.stickers);
 return c;
};

// Optional event slots. Old configurations keep exactly the existing single-date flow.
Object.assign(window.defaults,{dateDisplay:'',timeDisplay:'',eventSlots:[]});
window.validEventDate=value=>{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+'T12:00:00Z');
 return Number.isFinite(+d)&&d.toISOString().slice(0,10)===value;
};
window.validEventSlot=s=>!!s&&typeof s.id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(s.id)&&validEventDate(s.date)&&typeof s.start==='string'&&typeof s.end==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s.start)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s.end)&&s.start!==s.end&&typeof s.enabled==='boolean';
window.slotDateText=date=>new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
window.slotTimeText=value=>{const [h,m]=value.split(':');return (+h%12||12)+(m==='00'?'':':'+m)+(+h>=12?' PM':' AM')};
window.formatEventSlot=s=>slotDateText(s.date)+' · '+slotTimeText(s.start)+' – '+slotTimeText(s.end)+(s.end<s.start?' (+1 day)':'')+' IST';
window.eventSlotStart=s=>Date.parse(s.date+'T'+s.start+':00+05:30');
window.activeEventSlots=c=>(Array.isArray(c.eventSlots)?c.eventSlots:[]).filter(s=>validEventSlot(s)&&s.enabled&&eventSlotStart(s)>Date.now()).sort((a,b)=>eventSlotStart(a)-eventSlotStart(b));
window.slotDateSummary=slots=>{
 const days=[...new Set(slots.map(s=>s.date))].sort();
 if(!days.length)return '';
 if(days.length===1)return slotDateText(days[0]);
 // Compact consecutive ranges; retain full date when crossing month/year.
 const grouped=[];
 for(const date of days){const key=date.slice(0,7);let group=grouped.at(-1);if(!group||group.key!==key){group={key,dates:[]};grouped.push(group)}group.dates.push(date)}
 const ordinal=n=>n+(([11,12,13].includes(n%100))?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'));
 return grouped.map(g=>{
  const nums=g.dates.map(s=>Number(s.slice(8))),ranges=[];
  for(let i=0;i<nums.length;){const first=nums[i];let j=i;while(j+1<nums.length&&nums[j+1]===nums[j]+1)j++;const last=nums[j];ranges.push(last-first>=2?ordinal(first)+' to '+ordinal(last):last===first?ordinal(first):ordinal(first)+' & '+ordinal(last));i=j+1}
  const suffix=slotDateText(g.dates[0]).replace(/^\d{2} /,'');
  return ranges.join(' & ')+' '+suffix;
 }).join(' · ');
};
const settingsWithStickers=window.checkoutSettings;
window.checkoutSettings=data=>{
 const c=settingsWithStickers(data);
 c.dateDisplay=typeof c.dateDisplay==='string'?c.dateDisplay.slice(0,120):'';
 c.timeDisplay=typeof c.timeDisplay==='string'?c.timeDisplay.slice(0,100):'';
 c.eventSlots=Array.isArray(c.eventSlots)?c.eventSlots.slice(0,100):[];
 return c;
};

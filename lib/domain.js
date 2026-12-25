const items=[
{id:'cold',name:'Ember Iced Latte',price:219,cat:'Coffee',img:'iced',desc:'Double espresso, chilled milk, house vanilla.',allergens:'Milk',jain:true,swami:true,mood:'Refresh',cold:true},
{id:'latte',name:'Juniper Flat White',price:189,cat:'Coffee',img:'latte',desc:'A velvety double shot with textured milk.',allergens:'Milk',jain:true,swami:true,mood:'Focus'},
{id:'pizza',name:'Garden Margherita',price:369,cat:'Kitchen',img:'pizza',desc:'Hand-stretched sourdough, basil, tomato and mozzarella.',allergens:'Wheat, milk',jain:false,swami:false,mood:'Comfort'},
{id:'pasta',name:'Basil Pesto Pasta',price:329,cat:'Kitchen',img:'pasta',desc:'Silky pasta, fresh basil, Parmesan-style cheese.',allergens:'Wheat, milk, nuts',jain:false,swami:false,mood:'Comfort'},
{id:'salad',name:'Greenhouse Bowl',price:249,cat:'Kitchen',img:'salad',desc:'Seasonal leaves, grains, seeds and citrus dressing.',allergens:'Seeds',jain:true,swami:true,mood:'Refresh'},
{id:'dessert',name:'Vanilla Bean Sundae',price:229,cat:'Desserts',img:'dessert',desc:'Slow-churned ice cream, chocolate and crisp crumble.',allergens:'Milk, wheat',jain:true,swami:true,mood:'Indulge'},
{id:'jainpizza',name:'Jain Garden Pizza',price:389,cat:'Kitchen',img:'pizza',desc:'Tomato, capsicum, basil and cheese; no onion, garlic or root veg.',allergens:'Wheat, milk',jain:true,swami:true,mood:'Comfort'},
{id:'lemon',name:'Citrus Cold Brew',price:199,cat:'Coffee',img:'iced',desc:'Cold brew over ice with a bright citrus note.',allergens:'None declared',jain:true,swami:true,mood:'Refresh',cold:true},
{id:'nav',name:'Garba Night Pizza Box',price:449,cat:'Seasonal',img:'pizza',desc:'Jain-friendly pizza and a cold brew for late-night pickup.',allergens:'Wheat, milk',jain:true,swami:true,mood:'Comfort'}
];
const tables=[['T1',2,'Window'],['T2',2,'Window'],['T3',4,'Window'],['T4',4,'Garden'],['T5',4,'Garden'],['T6',6,'Adda'],['T7',6,'Adda'],['T8',8,'Adda'],['T9',2,'Bar']];
const options={coffee:{base:169,name:'Your Coffee',img:'latte',groups:[['Style',['Hot espresso','Iced espresso']],['Milk',['Regular milk','Oat milk +₹35']],['Extras',['Vanilla +₹20','Caramel +₹20','Extra shot +₹40']]]},pizza:{base:289,name:'Your Pizza',img:'pizza',groups:[['Crust',['Classic sourdough','Thin crust']],['Sauce',['Tomato basil','Jain tomato basil']],['Toppings',['Mozzarella +₹40','Capsicum +₹25','Corn +₹25','Olives +₹35']]]}};
function customPrice(type, choices){const o=options[type];if(!o||!Array.isArray(choices)||choices.length!==3||!Array.isArray(choices[2])||!o.groups[0][1].includes(choices[0])||!o.groups[1][1].includes(choices[1])||choices[2].some(x=>!o.groups[2][1].includes(x))||new Set(choices[2]).size!==choices[2].length)return null;return o.base+[choices[0],choices[1],...choices[2]].reduce((n,x)=>n+Number(x.match(/₹(\d+)/)?.[1]||0),0)}


const slots=['09:00','11:00','13:00','15:00','17:00','19:00','21:00'];
const pickSlots=[...slots,'23:30','00:30','01:30'];
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(error,status=400)=>json({error},status);
const string=(v,max,min=0)=>typeof v==='string'&&v.trim().length>=min&&v.length<=max;
const email=v=>string(v,120,3)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const phone=v=>string(v,16,8)&&/^[+0-9 ()-]+$/.test(v)&&v.replace(/\D/g,'').length>=8;
function dateOk(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(v||''))return false;let now=new Date(),today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);let d=new Date(v+'T00:00:00Z');return !isNaN(+d)&&d.toISOString().slice(0,10)===v&&v>=today&&(+d-Date.parse(today))<=90*86400000}
function ref(prefix){return prefix+'-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase()}
function validContact(d){return string(d.name,80,1)&&phone(d.phone)}
async function handleApi(req,store){
 const url=new URL(req.url),path=url.pathname;
 if(path==='/api/health'&&req.method==='GET')return json({status:'ok',mode:'demo',storage:store.name});
 if(path==='/api/availability'&&req.method==='GET'){
  let date=url.searchParams.get('date'),time=url.searchParams.get('time');if(!dateOk(date)||!slots.includes(time))return fail('Choose a valid date within 90 days and a listed time');
  try{return json({occupied:await store.available(date,time)})}catch{return fail('Availability is temporarily unavailable',503)}
 }
 if(req.method!=='POST')return fail('Not found',404);
 const origin=req.headers.get('Origin');if(origin&&origin!==url.origin)return fail('Cross-origin request rejected',403);
 if(!req.headers.get('Content-Type')?.includes('application/json'))return fail('Use JSON',415);
 if(Number(req.headers.get('Content-Length')||0)>16000)return fail('Request too large',413);
 let d;try{const raw=await req.text();if(raw.length>16000)return fail('Request too large',413);d=JSON.parse(raw);if(!d||Array.isArray(d)||typeof d!=='object')return fail('Invalid request')}catch{return fail('Invalid JSON')}
 try{
  const ip=req.headers.get('CF-Connecting-IP')||req.headers.get('X-Local-Client')||'local';
  const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+'|'+Math.floor(Date.now()/600000))))).map(x=>x.toString(16).padStart(2,'0')).join('');
  if(!(await store.rate(key)))return fail('Too many requests. Try again later.',429);
  const created=new Date().toISOString();
  if(path==='/api/book'){
   let table=tables.find(t=>t[0]===d.table);if(!table||!dateOk(d.date)||!slots.includes(d.time)||!Number.isInteger(d.guests)||d.guests<2||d.guests>table[1]||!validContact(d)||!string(d.email||'',120)||d.email&&!email(d.email)||!string(d.occasion||'',40)||!string(d.notes||'',300))return fail('Check date, table, guest count and contact information');
   let id=ref('JE-B');let result=await store.book({id,table:d.table,date:d.date,time:d.time,guests:d.guests,details:JSON.stringify({name:d.name,phone:d.phone,email:d.email||'',occasion:d.occasion||'',notes:d.notes||''}),created});if(!result)return fail('That table has just been booked. Choose another table.',409);return json({id,status:'demo_reserved'},201)
  }
  if(path==='/api/order'){
   if(!validContact(d)||!dateOk(d.date)||!pickSlots.includes(d.time)||!['pickup','upi','card'].includes(d.payment)||!Array.isArray(d.items)||!d.items.length||d.items.length>30)return fail('Check your pickup details and bag');
   let total=0,lines=[];
   for(const x of d.items){if(!x||!Number.isInteger(x.qty)||x.qty<1||x.qty>20)return fail('Invalid quantity');let price,name,choices;if(x.id==='custom'){price=customPrice(x.type,x.choices);if(price===null)return fail('Invalid custom options');name=options[x.type].name;choices=x.choices}else{let item=items.find(i=>i.id===x.id);if(!item)return fail('Unknown menu item');price=item.price;name=item.name}total+=price*x.qty;lines.push({id:x.id,name,choices,qty:x.qty,price})}
   if(total>25000)return fail('Order exceeds demo limit');
   if(['23:30','00:30','01:30'].includes(d.time)&&!lines.some(x=>x.id==='nav'))return fail('Late-night pickup is reserved for the Navratri box');
   let id=ref('JE-O');await store.order({id,total,details:JSON.stringify({name:d.name,phone:d.phone,date:d.date,time:d.time,payment:d.payment,paymentStatus:'unpaid_demo',lines}),created});return json({id,total,status:'demo_unpaid'},201)
  }
  let kind=path.split('/')[2];let details;
  if(kind==='loyalty'){if(!email(d.email)||d.consent!==true)return fail('Enter a valid email and consent');details={email:d.email,consent:true}}
  else if(kind==='gift'){if(!email(d.email)||![500,1000,2000].includes(d.amount))return fail('Choose a valid gift request');details={email:d.email,amount:d.amount,status:'requested_demo'}}
  else if(kind==='review'){if(!string(d.name,70,1)||!string(d.review,600,3)||!Number.isInteger(d.rating)||d.rating<1||d.rating>5)return fail('Enter a valid review');details={name:d.name,review:d.review,rating:d.rating,status:'pending_moderation'}}
  else return fail('Not found',404);
  let id=ref('JE-R');await store.request({id,kind,details:JSON.stringify(details),created});return json({id,status:'saved_demo'},201)
 }catch(e){console.error('Database operation failed',e?.name);return fail('Service temporarily unavailable. Please try again.',503)}
}


export {handleApi};

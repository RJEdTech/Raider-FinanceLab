/* Raider FinanceLab story: "Can you feed 10 friends for $50?"  Percent change, unit price, budgeting with trade-offs, and
   what a price index measures, told through holiday grocery prices in November 2026. Written Nov 29, 2026.
   Uses the shared Raider Labs story kit (story-kit.js), the same one as the ChemLab story pages.
   True to the real thing: the American Farm Bureau Federation's 41st Thanksgiving dinner survey (Nov 2026) found the classic
   dinner for 10 at $58.63, up 6% from $55.18 in 2025 and below the 2022 record of $64.05; a 16 lb turkey averaged $23.68
   ($1.48/lb), up from $21.50; the West averaged $58.74. AFBF uses hundreds of volunteer shoppers in all 50 states and Puerto Rico.
   BLS: the food-at-home index rose 0.4% in October 2026; for September it was up 1.8% over 12 months; BLS could not publish
   most 12-month changes for October 2026 because no October 2025 prices were collected during the 2025 government shutdown.
   Simplified: the store prices in steps 3 and 4 (brand vs. store brand, package sizes) are my example prices, not survey data. */
(function(){
'use strict';
const {clamp,lerp,ease,rr,txt,pill,arrow}=Story.h;
const W=1200,H=600;
const C={ink:'#26262b',soft:'#62626a',rj:'#C11430',green:'#1f7a45',old:'#9aa1ab',now:'#C11430',paper:'#fffdf6',shelf:'#c9a47a'};
const bg=(ctx,c)=>{ctx.fillStyle=c||'#f4f6f8';ctx.fillRect(0,0,W,H);};
const $=v=>'$'+v.toFixed(2);
const PCT=(a,b)=>(b-a)/a*100;
/* AFBF survey figures */
const AF={y25:55.18,y26:58.63,rec22:64.05,t25:21.50,t26:23.68};

/* ---------- drawings ---------- */
function turkey(ctx,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const g=ctx.createRadialGradient(-10,-14,6,0,0,60);g.addColorStop(0,'#f2c27a');g.addColorStop(1,'#b8652a');ctx.fillStyle=g;
  ctx.beginPath();ctx.ellipse(0,0,58,38,0,0,7);ctx.fill();ctx.fillStyle='#c97a3a';[[-52,-20],[52,-20]].forEach(([a,b])=>{ctx.beginPath();ctx.ellipse(a,b,16,10,a<0?-.6:.6,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(a*1.25,b*1.4,5,0,7);ctx.fill();ctx.fillStyle='#c97a3a';});
  ctx.fillStyle='#e8e2d6';ctx.beginPath();ctx.ellipse(0,28,72,12,0,0,7);ctx.fill();ctx.restore();}
function tag(ctx,x,y,w,h,top,big,small,hi){ctx.save();ctx.fillStyle=hi?'#fff3c4':'#fff';rr(ctx,x,y,w,h,6);ctx.fill();ctx.strokeStyle=hi?'#c79a00':'#bcbcbc';ctx.lineWidth=hi?2.5:1.2;ctx.stroke();
  txt(ctx,top,x+8,y+18,{s:12,w:600,c:C.soft});txt(ctx,big,x+8,y+44,{s:22,w:800,c:C.ink});if(small)txt(ctx,small,x+8,y+64,{s:12,w:700,c:C.green});ctx.restore();}
function box(ctx,x,y,w,h,col,label,brand){ctx.fillStyle=col;rr(ctx,x,y,w,h,4);ctx.fill();ctx.fillStyle='rgba(255,255,255,.85)';rr(ctx,x+6,y+h*.3,w-12,h*.34,3);ctx.fill();
  txt(ctx,label,x+w/2,y+h*.3+h*.2,{s:Math.min(13,w/7),w:800,c:'#3a2a10',a:'center'});if(brand)txt(ctx,brand,x+w/2,y+h*.18,{s:10,w:700,c:'#fff',a:'center'});}

/* ---------- step 2: percent change bars ---------- */
const ITEMS2={turkey:{l:'16 lb turkey',a:AF.t25,b:AF.t26},dinner:{l:'dinner for 10',a:AF.y25,b:AF.y26},record:{l:'dinner: 2022 record → 2026',a:AF.rec22,b:AF.y26,ya:'2022'}};
function bars(ctx,S){const it=ITEMS2[S.v.it],mx=70,base=470,sc=4.6;const a=it.a,b=it.b,p=PCT(a,b);
  ctx.fillStyle='#fff';rr(ctx,40,40,820,520,12);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.stroke();txt(ctx,it.l,450,90,{s:22,w:800,c:C.ink,a:'center'});
  const grow=ease(Math.min(1,S.tau/1.2));[[a,it.ya||'2025',C.old,240],[b,'2026',C.now,520]].forEach(([v,y,col,x])=>{const h=v*sc*grow;ctx.fillStyle=col;rr(ctx,x,base-h,140,h,8);ctx.fill();txt(ctx,$(v),x+70,base-h-12,{s:20,w:800,c:col,a:'center'});txt(ctx,y,x+70,base+26,{s:16,w:700,c:C.ink,a:'center'});});
  // the change, drawn as its own block on top of the old bar's height
  if(grow>=1){const ya=base-a*sc,yb=base-b*sc;ctx.setLineDash([6,4]);ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(240,ya);ctx.lineTo(660,ya);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=p>=0?'rgba(193,20,48,.25)':'rgba(31,122,69,.25)';ctx.fillRect(520,Math.min(ya,yb),140,Math.abs(ya-yb));
    arrow(ctx,700,ya,700,yb,{c:p>=0?C.rj:C.green,lw:3});txt(ctx,(p>=0?'+':'−')+$(Math.abs(b-a)),712,(ya+yb)/2+6,{s:18,w:800,c:p>=0?C.rj:C.green});}}

/* ---------- step 3: the stuffing shelf ---------- */
const SHELF=[{k:'a',l:'Name brand',sz:6,p:2.19,col:'#b5412f'},{k:'b',l:'Name brand',sz:12,p:3.29,col:'#b5412f'},{k:'c',l:'Family size',sz:24,p:6.99,col:'#b5412f'},{k:'d',l:'Store brand',sz:14,p:2.49,col:'#2f6db5'}];
const SX=k=>70+k*200;
function drawShelf(ctx,S){bg(ctx,'#f6f1e8');ctx.fillStyle=C.shelf;ctx.fillRect(40,330,820,22);ctx.fillRect(40,520,820,22);
  txt(ctx,'Stuffing mix: which is the best deal?',450,60,{s:20,w:800,c:C.ink,a:'center'});
  SHELF.forEach((o,k)=>{const x=SX(k),hh=60+o.sz*6,w=60+o.sz*2.2;box(ctx,x+80-w/2,330-hh,w,hh,o.col,'STUFFING',o.l.toUpperCase());
    const seen=S.v.seen[o.k];tag(ctx,x,360,160,seen?76:54,o.sz+' oz · '+o.l,$(o.p),seen?'$'+(o.p/o.sz).toFixed(3)+' per oz':null,S.v.pick===o.k);});
  if(S.v.pick){const best=SHELF.reduce((m,o)=>o.p/o.sz<m.p/m.sz?o:m);const o=SHELF.find(q=>q.k===S.v.pick);pill(ctx,o===best?'✓ lowest price per ounce':'not the lowest per ounce',SX(SHELF.indexOf(o))+80,470,{s:14,bg:o===best?'#e3f4e6':'#fde8ea',bd:o===best?C.green:C.rj,c:o===best?C.green:C.rj});}}

/* ---------- step 4: the cart ---------- */
const CART=[{k:'turkey',l:'Turkey, 16 lb',n:23.68,s:15.84,sn:'store special $0.99/lb'},{k:'stuff',l:'Stuffing',n:4.29,s:2.49},{k:'sweet',l:'Sweet potatoes, 3 lb',n:4.47,s:3.27},{k:'rolls',l:'Dinner rolls, 12',n:4.29,s:2.79},
  {k:'cran',l:'Cranberries, 12 oz',n:2.99,s:2.49},{k:'beans',l:'Green beans, 1 lb',n:2.29,s:1.49},{k:'pie',l:'Pumpkin pie fixings',n:7.98,s:5.48},{k:'cream',l:'Whipped cream',n:3.49,s:2.29},{k:'milk',l:'Milk, 1 gallon',n:4.19,s:3.69}];
const BUDGET=50;
const cartTotal=S=>CART.reduce((a,c)=>a+(S.v.cart[c.k]==='s'?c.s:c.n),0);
function drawCart(ctx,S){bg(ctx,C.paper);const tot=cartTotal(S);
  txt(ctx,'Friendsgiving for 10 · budget $50 · tap an item to switch brands',40,46,{s:17,w:800,c:C.ink});
  CART.forEach((c,i)=>{const y=70+i*48,st=S.v.cart[c.k]==='s';ctx.fillStyle=i%2?'#fff':'#faf6ea';ctx.fillRect(40,y,560,44);
    txt(ctx,c.l,56,y+28,{s:16,w:600,c:C.ink});pill(ctx,st?'store brand':'name brand',400,y+22,{s:12,bg:st?'#e3eefa':'#fbe7e3',bd:st?'#2f6db5':'#b5412f',c:st?'#2f6db5':'#b5412f'});
    txt(ctx,$(st?c.s:c.n),584,y+28,{s:17,w:800,c:C.ink,a:'right'});});
  // the budget meter
  const x=640,y=80,h=420,fill=Math.min(1.25,tot/BUDGET);ctx.fillStyle='#e7e9ec';rr(ctx,x,y,80,h,12);ctx.fill();
  const hh=h*Math.min(1,fill/1.25);ctx.fillStyle=tot>BUDGET?C.rj:C.green;rr(ctx,x,y+h-hh,80,hh,12);ctx.fill();
  const by=y+h-h/1.25;ctx.setLineDash([6,4]);ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-10,by);ctx.lineTo(x+90,by);ctx.stroke();ctx.setLineDash([]);txt(ctx,'$50',x+96,by+5,{s:14,w:800,c:C.ink});
  txt(ctx,$(tot),x+40,y+h+30,{s:22,w:800,c:tot>BUDGET?C.rj:C.green,a:'center'});txt(ctx,$(tot/10)+' per person',x+40,y+h+54,{s:14,c:C.soft,a:'center'});}

/* ---------- step 5: what a price index is ---------- */
function drawIndex(ctx,S){bg(ctx);const sh=S.v.shop||0;
  ctx.fillStyle='#fff';rr(ctx,40,40,820,520,12);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.stroke();
  txt(ctx,'How do we know prices went up? Somebody checks, the same way, every time.',450,80,{s:17,w:800,c:C.ink,a:'center'});
  // volunteer shoppers' receipts
  const R=[57.1,61.4,55.9,59.8,58.3,60.2,56.7,59.6];for(let i=0;i<Math.min(sh,R.length);i++){const x=80+i*96,y=120;ctx.fillStyle='#fffdf6';ctx.fillRect(x,y,80,110);ctx.strokeStyle='#ccc';ctx.strokeRect(x,y,80,110);
    for(let k=0;k<6;k++){ctx.fillStyle='#ddd';ctx.fillRect(x+8,y+12+k*12,64-(k%3)*10,4);}txt(ctx,$(R[i]),x+40,y+100,{s:14,w:800,c:C.ink,a:'center'});}
  if(sh>0){const n=Math.min(sh,R.length),avg=R.slice(0,n).reduce((a,b)=>a+b,0)/n;txt(ctx,'average of '+n+' receipt'+(n>1?'s':'')+': '+$(avg),450,270,{s:20,w:800,c:C.rj,a:'center'});}
  // the BLS months
  const M=[['Jun','2.7%'],['Jul','2.6%'],['Aug','2.1%'],['Sep','1.8%'],['Oct','?']];txt(ctx,'Grocery prices vs. one year earlier (BLS, food at home)',450,330,{s:16,w:700,c:C.ink,a:'center'});
  M.forEach(([m,v],i)=>{const x=140+i*150,hv=v==='?'?0:parseFloat(v)*40;ctx.fillStyle=v==='?'?'#e7e9ec':'#2f6db5';rr(ctx,x,500-hv-(v==='?'?60:0),90,v==='?'?60:hv,8);ctx.fill();
    txt(ctx,v,x+45,v==='?'?470:500-hv-10,{s:16,w:800,c:v==='?'?C.rj:'#2f6db5',a:'center'});txt(ctx,m+' 2026',x+45,524,{s:13,w:700,c:C.ink,a:'center'});});
  if(S.v.oct){pill(ctx,'No October 2025 prices were collected (shutdown), so there is nothing to compare to',450,560,{s:13,bg:'#fde8ea',bd:C.rj,c:C.rj});}}

/* ---------- tell-it pictures ---------- */
const fr=fn=>ctx=>{ctx.save();ctx.beginPath();ctx.rect(0,0,300,193.3);ctx.clip();ctx.fillStyle='#f4f6f8';ctx.fillRect(0,0,300,194);fn(ctx);ctx.restore();};
const FRAMES=[
 {label:'Holiday dinner for 10 costs more this year: $58.63',draw:fr(ctx=>{turkey(ctx,150,100,1.3);})},
 {label:'Percent change: (new − old) ÷ old. Turkey +10%, dinner +6%',draw:fr(ctx=>{ctx.fillStyle=C.old;ctx.fillRect(80,60,60,110);ctx.fillStyle=C.now;ctx.fillRect(160,48,60,122);})},
 {label:'Compare price per ounce, not price per box',draw:fr(ctx=>{tag(ctx,20,60,120,76,'14 oz store','$2.49','$0.178 per oz',true);tag(ctx,160,60,120,76,'24 oz family','$6.99','$0.291 per oz');})},
 {label:'Swap a few items to fit the $50 budget',draw:fr(ctx=>{ctx.fillStyle='#e7e9ec';rr(ctx,120,20,60,160,8);ctx.fill();ctx.fillStyle=C.green;rr(ctx,120,46,60,134,8);ctx.fill();})},
 {label:'Price surveys average many receipts, checked the same way each year',draw:fr(ctx=>{for(let i=0;i<4;i++){ctx.fillStyle='#fffdf6';ctx.fillRect(20+i*70,40,56,90);ctx.strokeStyle='#ccc';ctx.strokeRect(20+i*70,40,56,90);}})},
 {label:'With last year’s prices missing, a 12-month change can’t be computed',draw:fr(ctx=>{ctx.fillStyle='#e7e9ec';rr(ctx,120,60,60,80,8);ctx.fill();txt(ctx,'?',150,112,{s:36,w:800,c:C.rj,a:'center'});})}];

/* ---------- chapters ---------- */
const PICK=['The turkey went up by a bigger percent','The whole dinner went up by a bigger percent','They went up by the same percent','You can’t compare a turkey to a whole dinner'];
Story.start({
  id:'holiday',title:'Can you feed 10 friends for $50?',W,H,labHref:'../index.html#inflation',
  about:'<p><b>What is real.</b> American Farm Bureau Federation, 41st Thanksgiving dinner survey (Nov 2026): classic dinner for 10 = $58.63, up 6% from $55.18 in 2025, below the 2022 record of $64.05; 16 lb turkey $23.68, up from $21.50; West $58.74. BLS food-at-home index: +0.4% in October 2026; 12-month changes of 2.7% (June), 2.6% (July), 2.1% (August), 1.8% (September); no 12-month change for October 2026 because October 2025 prices were not collected during the shutdown.</p><p><b>What is simplified.</b> Store prices in steps 3 and 4 (name brand vs. store brand, package sizes, the turkey special) are example prices I made up to be realistic, not survey data. The 8 receipts in step 5 are made-up examples of what volunteer shoppers send in.</p>',
  tell:{frames:FRAMES,terms:['percent|%','old|new','per ounce|unit price|per oz','budget','store brand|brand','average|survey','index|CPI'],
    nudge:'For each picture ask: what had to happen just before this could happen?',
    done:'<b>That is the story.</b> Now tell it in your own words.',
    prompt:'You are buying a holiday dinner for 10 with $50 and prices went up this year. What math do you use, and how do you make it fit? Use “because” and “so”.',placeholder:'Prices went up about 6% because… so I compared price per ounce… then…'},
  chapters:[
  {rail:'The question',title:'Holiday dinner costs more this year',
   predict:{key:'pct',q:'A 16 lb turkey went from $21.50 to $23.68. The whole dinner for 10 went from $55.18 to $58.63. Which went up by the bigger percent?',opts:PICK,right:0,after:'<b>Locked in.</b> Step 2 shows you.'},
   text:'<p class="why">The dinner went up more <i>dollars</i> ($3.45 vs. $2.18). Does that mean it went up more?</p>',
   alt:'A $2 raise on a $10 lunch is a big deal. A $2 raise on a $100 bill is barely noticeable. Percent change compares the change with where you started.',
   draw(ctx,S){bg(ctx,C.paper);ctx.fillStyle='#e9e2cf';ctx.beginPath();ctx.ellipse(440,330,330,170,0,0,7);ctx.fill();turkey(ctx,440,300,2.2);
     [[200,250,'#e07b2a'],[680,250,'#8e1f3a'],[230,430,'#4b7a2c'],[650,430,'#d9a441']].forEach(([x,y,c])=>{ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,y,70,40,0,0,7);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,50,26,0,0,7);ctx.fill();});
     pill(ctx,'2025: $55.18  →  2026: $58.63 for 10 people',440,70,{s:18,bg:'#fff',bd:C.ink});
     Who.panel(ctx,'In the news',[['🦃','AFBF survey, Nov 2026'],['🍽️','dinner for 10: $58.63'],['⬆️','first rise since 2022'],['🦃','turkey: $23.68'],['🏔️','West: $58.74']],['Source: American Farm Bureau','Federation, 41st annual survey.']);}},

  {rail:'Percent change',title:'Percent change: compare with where you started',live:true,
   text(S){const it=ITEMS2[S.v.it],p=PCT(it.a,it.b);return it.l+': ('+$(it.b)+' − '+$(it.a)+') ÷ '+$(it.a)+' = '+(it.b-it.a>=0?'':'−')+$(Math.abs(it.b-it.a))+' ÷ '+$(it.a)+' = <b>'+(p>=0?'+':'')+p.toFixed(1)+'%</b>. '+
     (S.v.it==='turkey'?'The turkey rose about 10%: a bigger <i>percent</i> than the whole dinner, even though fewer dollars.':S.v.it==='dinner'?'The dinner rose about 6%. Now try the 2022 record.':'Compared with the 2022 record, this year’s dinner is <b>cheaper</b>: percent change can be negative.');},
   alt:'The shaded block on the 2026 bar is the change. Percent change asks: how big is that block compared with the whole old bar?',
   ui:[{type:'seg',key:'it',val:'turkey',label:'Compare',opts:[{v:'turkey',l:'🦃 Turkey'},{v:'dinner',l:'🍽️ Dinner for 10'},{v:'record',l:'📉 vs. 2022 record'}],on(S,v){S.tau=0;S.v.seenIt[v]=1;}}],
   todo:[{t:'Tap each part of the formula',ok:S=>S.v.termsHit&&S.v.termsHit.d&&S.v.termsHit.o},{t:'Compare all three',ok:S=>S.v.seenIt.dinner&&S.v.seenIt.record}],
   strip:{terms:[{k:'d',html:'(new − old)',note:'The change in dollars: the shaded block on the 2026 bar.'},{k:'o',html:'old',note:'Where you started. Dividing by it turns the change into a share of the starting price.'},{k:'p',html:'× 100 = percent',note:'0.10 × 100 = 10%. A negative answer means the price went down.'}],ops:['÷',''],hint:'percent change = (new − old) ÷ old × 100'},
   enter(S){S.v.it='turkey';S.v.seenIt={turkey:1};},
   draw(ctx,S){bars(ctx,S);const it=ITEMS2[S.v.it];
     Who.panel(ctx,'The math',[['🔢','old: '+$(it.a)],['🔢','new: '+$(it.b)],['➖','change: '+(it.b>=it.a?'+':'−')+$(Math.abs(it.b-it.a))],['➗','÷ old: '+((it.b-it.a)/it.a).toFixed(3)],['💯','= '+PCT(it.a,it.b).toFixed(1)+'%']],['Prices: AFBF Thanksgiving','survey, 2022–2026.']);}},

  {rail:'Unit price',title:'Bigger isn’t always cheaper',live:true,
   text(S){const p=S.v.pick;if(!p)return 'Four stuffing mixes. <b>Tap the one that is the best deal.</b> Hint: the shelf tag’s big number is not the whole story.';
     const o=SHELF.find(q=>q.k===p),best=SHELF.reduce((m,q)=>q.p/q.sz<m.p/m.sz?q:m);
     return o===best?'Yes: '+$(o.p)+' ÷ '+o.sz+' oz = <b>$'+(o.p/o.sz).toFixed(3)+' per ounce</b>, the lowest. And notice the family size costs <b>more</b> per ounce than the 12 oz box. Always divide.':
       $(o.p)+' ÷ '+o.sz+' oz = $'+(o.p/o.sz).toFixed(3)+' per ounce. That is not the lowest. <b>Tap the others</b> to see their unit prices.';},
   alt:'Unit price = price ÷ amount. It answers “what does one ounce cost?”, so boxes of different sizes can be compared fairly.',
   ui:[],
   todo:[{t:'Check the unit price of every box',ok:S=>Object.keys(S.v.seen).length>=4},{t:'Pick the best deal',ok:S=>S.v.pick==='d'}],
   enter(S){S.v.pick=null;S.v.seen={};},
   click(S,x,y){SHELF.forEach((o,k)=>{if(x>SX(k)&&x<SX(k)+160&&y>120&&y<450){S.v.pick=o.k;S.v.seen[o.k]=1;}});},
   draw(ctx,S){drawShelf(ctx,S);
     Who.panel(ctx,'Unit price',[['🧮','price ÷ ounces'],['📦','6 oz: $'+(2.19/6).toFixed(3)],['📦','12 oz: $'+(3.29/12).toFixed(3)],['📦','24 oz: $'+(6.99/24).toFixed(3)],['🏷️','store 14 oz: $'+(2.49/14).toFixed(3)]],['Example prices (made up).','Check the shelf tag’s “per oz”.']);}},

  {rail:'Fit the budget',title:'Make it fit: $50 for 10',live:true,
   text(S){const t=cartTotal(S),n=CART.filter(c=>S.v.cart[c.k]==='s').length;return t>BUDGET?'Every dish, all name brand: <b>'+$(t)+'</b>, that is '+$(t-BUDGET)+' over. <b>Tap items to switch to store brand</b> and get under $50 without dropping a dish.':
     'Under budget at <b>'+$(t)+'</b> ('+$(t/10)+' a person) with '+n+' swap'+(n===1?'':'s')+'. '+(n<=3?'Nice: you found the swaps that save the most.':'Could you do it with fewer swaps? The biggest savings come from the biggest-price items.');},
   alt:'Sort by savings: switching the turkey saves $7.84; switching whipped cream saves $1.20. Start with the biggest saving.',
   ui:[{type:'button',label:'Reset to all name brand',ghost:true,act(S){CART.forEach(c=>S.v.cart[c.k]='n');}}],
   todo:[{t:'Get under $50 with every dish',ok:S=>cartTotal(S)<=BUDGET},{t:'Do it with 3 swaps or fewer',ok:S=>cartTotal(S)<=BUDGET&&CART.filter(c=>S.v.cart[c.k]==='s').length<=3}],
   enter(S){S.v.cart={};CART.forEach(c=>S.v.cart[c.k]='n');},
   click(S,x,y){CART.forEach((c,i)=>{const yy=70+i*48;if(x>40&&x<600&&y>yy&&y<yy+44)S.v.cart[c.k]=S.v.cart[c.k]==='s'?'n':'s';});},
   draw(ctx,S){drawCart(ctx,S);const t=cartTotal(S);
     Who.panel(ctx,'Your cart',[['🛒','total: '+$(t)],['🎯','budget: $50.00'],['👥','per person: '+$(t/10)],['🔁','swaps: '+CART.filter(c=>S.v.cart[c.k]==='s').length],['💡','biggest saving: turkey']],['Example prices (made up). AFBF’s','average dinner: $58.63.']);}},

  {rail:'Who checks',title:'Who measures prices, and how',live:true,
   links:[{t:'AFBF: 2026 Thanksgiving dinner cost survey',u:'https://www.fb.org/intel/markets/thanksgiving-dinner-cost-ticks-upward-in-2026',d:'the full survey and how it is done'},{t:'BLS: Consumer Price Index news release',u:'https://www.bls.gov/news.release/cpi.htm',d:'the official monthly price numbers'}],
   text(S){const sh=S.v.shop||0;if(sh<8)return 'Hundreds of <b>volunteer shoppers</b> in all 50 states price the same list for the Farm Bureau each November, and the government’s <b>Bureau of Labor Statistics</b> prices thousands of items every month. <b>Add receipts</b> and watch the average settle.';
     if(!S.v.oct)return 'With 8 receipts the average is about $58.63; more receipts make it steadier. Now look at October: <b>tap the ? bar</b>.';
     return 'BLS couldn’t give a 12-month number for October 2026 because no prices were collected in October 2025, during the government shutdown. A percent change needs an <b>old</b> number. The monthly change still works: groceries rose 0.4% from September to October.';},
   alt:'An average smooths out one store’s sale or another’s high prices. And percent change always needs a starting number; with no starting number, there is nothing to compare.',
   ui:[{type:'button',label:'🧾 Add a receipt',pulse:true,act(S){S.v.shop=Math.min(8,(S.v.shop||0)+1);},show:S=>(S.v.shop||0)<8},{type:'button',label:'Show all receipts',ghost:true,act(S){S.v.shop=8;},show:S=>(S.v.shop||0)>=2&&(S.v.shop||0)<8}],
   todo:[{t:'Add all 8 receipts',ok:S=>(S.v.shop||0)>=8},{t:'Tap the October bar',ok:S=>S.v.oct}],
   enter(S){S.v.shop=0;S.v.oct=false;},
   click(S,x,y){if(x>740&&x<830&&y>400&&y<510)S.v.oct=true;},
   draw(ctx,S){drawIndex(ctx,S);
     Who.panel(ctx,'Who measures prices',[['🧑‍🌾','Farm Bureau volunteers'],['🗺️','all 50 states + PR'],['🏛️','BLS: thousands of items'],['📅','every month'],['❓','Oct 2025: not collected'],['📈','Oct 2026: +0.4% in a month']],['Sources: AFBF (Nov 2026);','BLS CPI releases (2026).']);}},

  {rail:'Tell it',title:'Now you tell the story',tell:true}
  ]});
})();

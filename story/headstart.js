/* Raider FinanceLab story: "Who gets a head start?"  Written Dec 1, 2026. Needs story-kit.js, market-data.js, hist.js.
   Trump Accounts, a Roth IRA from a teen's paycheck, and starting at 22 vs 32, all run through every real stretch of
   market history from 1934 to 2025 (S&P 500 with dividends, Shiller data), in today's dollars.
   Rules as of Dec 1, 2026 (sources in the About text):
     Trump Accounts: Treasury deposits $1,000 for each enrolled U.S. child born Jan 1, 2025 to Dec 31, 2028 (a parent makes the
     election, IRS Form 4547); contributions began July 4, 2026, up to $5,000 a year (inflation-adjusted; the $1,000 does not count);
     an employer may give up to $2,500 of that; invested only in low-cost U.S. stock index funds; at 18 it is treated like a
     traditional IRA. Michael and Susan Dell pledged $250 for up to 25 million children age 10 and under, born before 2025, in ZIP
     codes with a median income below $150,000 (details still pending). Children born before 2025 can have an account but get no $1,000.
     Roth IRA 2026: up to $7,500 or the person's earned income, whichever is less. A parent may supply the money, but the cap is
     still the teen's own earnings.
   Results recomputed from market-data.js (Dec 1, 2026), medians in today's dollars:
     $1,000 at birth: 18 yr $3,566 (75 stretches); 65 yr $78,358 (28 stretches, starts 1934-1961).
     $1,000 + $50/mo to 18: at 18 $26,276; held to 65 $476,934. $50/mo to 18 alone (step 1's Person A, $10,800): $392,892.  $1,000 + $5,000/yr to 18: at 18 $193,936; held to 65 $3,356,189.
     $200/mo 22->65: $568,263 (50).  $200/mo 32->65: $296,470 (60).  $3,000 at 16, 17 and 18, held to 65: $190,728 (44). */
(function(){
'use strict';
const {clamp,lerp,ease,rr,txt,pill,arrow,ring}=Story.h;
const W=1200,H=560,Hd=window.Hist;
const C={ink:'#26262b',soft:'#5d5d66',rj:'#C11430',green:'#1f7a45',blue:'#2f6db5',gold:'#b26a00',gray:'#6b7280',purple:'#6d3fa8',paper:'#fbfaf7'};
const $=Hd.money,$0=Hd.money0;
const cache={};const D=(key,years,plan,init)=>cache[key]||(cache[key]=Hd.dist(years,plan,init));
const bg=ctx=>{ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);};

/* ---------- step 1: two ways to get money in ---------- */
function deposits(ctx,y,a0,a1,per,col,label,sub,S,show){const x0=150,x1=1130,X=a=>x0+(a/65)*(x1-x0);
  txt(ctx,label,40,y-8,{s:17,w:800,c:col});txt(ctx,sub,40,y+14,{s:13.5,c:C.soft});
  ctx.fillStyle='#eef0f3';rr(ctx,x0,y+30,x1-x0,26,6);ctx.fill();
  const n=Math.floor(clamp(S.tau*30,0,(a1-a0)*12));for(let i=0;i<n;i++){const a=a0+i/12;ctx.fillStyle=col;ctx.globalAlpha=.75;ctx.fillRect(X(a),y+56-Math.min(26,per/8),Math.max(1.2,(x1-x0)/65/12-0.4),Math.min(26,per/8));}ctx.globalAlpha=1;
  if(show){txt(ctx,'put in: '+$0(per*12*(a1-a0)),X(a0),y+76,{s:14,w:800,c:col});}}
function opener(ctx,S){bg(ctx);const x0=150,x1=1130,X=a=>x0+(a/65)*(x1-x0);
  txt(ctx,'Two ways money goes in. Which is worth more at 65?',600,40,{s:20,w:800,c:C.ink,a:'center'});
  deposits(ctx,110,0,18,50,C.purple,'A · Your family','$50 a month, birth to 18, then nothing',S,true);
  deposits(ctx,250,32,65,200,C.blue,'B · You','$200 a month of your own, age 32 to 65',S,true);
  ctx.strokeStyle='#b9bec6';ctx.beginPath();ctx.moveTo(x0,350);ctx.lineTo(x1,350);ctx.stroke();
  [0,10,18,22,32,40,50,65].forEach(a=>{ctx.beginPath();ctx.moveTo(X(a),344);ctx.lineTo(X(a),356);ctx.stroke();txt(ctx,a===0?'birth':'age '+a,X(a),376,{s:13,w:600,c:C.ink,a:'center'});});
  ctx.fillStyle='#fff';rr(ctx,150,410,980,110,12);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.lineWidth=1.2;ctx.stroke();
  txt(ctx,'Both are invested the same way: an S&P 500 index fund.',640,446,{s:16,w:700,c:C.ink,a:'center'});
  txt(ctx,'We will run each one through every real stretch of market history since 1934, in today’s dollars.',640,474,{s:15,c:C.soft,a:'center'});
  txt(ctx,'A puts in $10,800. B puts in $79,200.',640,502,{s:15,w:700,c:C.ink,a:'center'});}

/* ---------- step 2: the $1,000 account ---------- */
const FAM=[0,10,25,50,100,200,5000/12];
function famPlan(m){return t=>t<216?m:0;}
function trumpDraw(ctx,S){bg(ctx);const m=FAM[S.v.fi],at=S.v.at;const yrs=at==='18'?18:65;
  const a=D('t0-'+yrs,yrs,null,1000),b=D('t'+S.v.fi+'-'+yrs,yrs,famPlan(m),1000);
  const max=at==='18'?(m>200?450000:m>=100?120000:m>=50?70000:30000):(m>200?4e6:m>=100?2.5e6:m>=50?1.4e6:m>=25?700000:400000);
  txt(ctx,'A Trump Account, at age '+yrs+' (today’s dollars)',60,40,{s:20,w:800,c:C.ink});
  Hd.axis(ctx,330,440,760,max,4);
  Hd.lane(ctx,{x:330,y:170,w:760,max,d:a,col:C.gray,label:'$1,000 only',sub:'the Treasury deposit',dots:true});
  Hd.lane(ctx,{x:330,y:300,w:760,max,d:b,col:C.purple,label:m?'+ '+$0(m)+' a month':'+ nothing',sub:m?'from family, birth to 18':'nobody adds a dollar',dots:true});
  txt(ctx,'Each dot is one real stretch of '+yrs+' years since 1934 ('+a.n+' stretches). Big dot = the middle one (median).',60,500,{s:13.5,c:C.soft});
  txt(ctx,'Family put in: '+$0(m*216)+(m>=5000/12-1?' (the $5,000-a-year limit)':''),1140,40,{s:15,w:700,c:C.purple,a:'right'});}
function trumpText(S){const m=FAM[S.v.fi],yrs=S.v.at==='18'?18:65,a=D('t0-'+yrs,yrs,null,1000),b=D('t'+S.v.fi+'-'+yrs,yrs,famPlan(m),1000);
  let s='<p>For a baby born <b>2025 through 2028</b>, the U.S. Treasury puts <b>$1,000</b> into a Trump Account if a parent signs up. Family, employers and others can add up to <b>$5,000 a year</b>. The money must sit in a U.S. stock index fund.</p>';
  s+='<p>At '+yrs+', the middle stretch turns the $1,000 alone into <b>'+$(a.med)+'</b>'+(m?'; with '+$0(m)+' a month from family, <b>'+$(b.med)+'</b>.':'.')+'</p>';
  if(S.v.at==='18')s+='<p class="why">You were probably born before 2025: you can have an account, but no $1,000. A younger brother or sister might qualify.</p>';
  else s+='<p class="why">At 18 the account turns into something like a traditional IRA: money taken out is taxed, and taking it before 59½ usually costs a 10% penalty. Here it is left alone until 65.</p>';
  return s;}

/* ---------- step 3: your first paycheck ---------- */
const WHO={save20:{l:'I save 20% of my pay',f:e=>0.2*e},save100:{l:'I save it all (family covers my costs)',f:e=>e},match:{l:'I save 20%, a parent matches it',f:e=>Math.min(e,0.4*e)}};
function rothAmt(S){const e=S.v.earn;return Math.min(7500,e,WHO[S.v.who].f(e));}
function rothDraw(ctx,S){bg(ctx);const e=S.v.earn,amt=rothAmt(S);
  txt(ctx,'A Roth IRA from three summers of work (ages 16, 17, 18)',60,40,{s:20,w:800,c:C.ink});
  // the paycheck, split
  const x=60,y=90,w=520;ctx.fillStyle='#fff';rr(ctx,x,y,w,170,12);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.lineWidth=1.2;ctx.stroke();
  txt(ctx,'One summer’s pay',x+20,y+32,{s:15,w:700,c:C.soft});txt(ctx,$0(e),x+20,y+70,{s:34,w:800,c:C.ink});
  const bw=w-40,frac=e?amt/e:0;ctx.fillStyle='#eef0f3';rr(ctx,x+20,y+96,bw,34,8);ctx.fill();ctx.fillStyle=C.green;rr(ctx,x+20,y+96,Math.max(0.01,bw*frac),34,8);ctx.fill();
  if(S.v.who==='match'&&e){ctx.fillStyle=C.purple;rr(ctx,x+20+bw*frac/2,y+96,Math.max(0.01,bw*frac/2),34,8);ctx.fill();}
  txt(ctx,'into the Roth IRA each summer: '+$0(amt)+(S.v.who==='match'&&e?' (half from a parent)':''),x+20,y+154,{s:14.5,w:700,c:C.green});
  if(!e){ctx.fillStyle='rgba(255,255,255,.92)';rr(ctx,x+10,y+80,w-20,80,10);ctx.fill();txt(ctx,'No earned income = no Roth IRA',x+w/2,y+118,{s:18,w:800,c:C.rj,a:'center'});txt(ctx,'Pay you can show on a tax form is what counts.',x+w/2,y+142,{s:14,c:C.soft,a:'center'});}
  // the result at 65
  const d=D('roth-'+amt,49,t=>(t===0||t===12||t===24)?amt:0,0);
  ctx.fillStyle='#fff';rr(ctx,620,90,520,170,12);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.stroke();
  txt(ctx,'Left alone until 65 (49 years)',640,122,{s:15,w:700,c:C.soft});txt(ctx,amt?$(d.med):'$0',640,166,{s:34,w:800,c:C.green});
  if(amt)txt(ctx,'middle of '+d.n+' real stretches · worst '+$(d.lo)+' · best '+$(d.hi),640,196,{s:13.5,c:C.soft});
  txt(ctx,'You put in '+$0(amt*3)+' in total. No more after 18.',640,226,{s:14.5,w:700,c:C.ink});
  // the rules
  ctx.fillStyle='#fff';rr(ctx,60,290,1080,220,12);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.stroke();
  txt(ctx,'The rules (2026)',80,322,{s:16,w:800,c:C.ink});
  [['💵','You need earned income: a paycheck, or self-employment income reported on a tax return.'],['🧢','The limit is $7,500 a year, or what you earned, whichever is less.'],
   ['👪','A parent can hand you the money to put in, but only up to what you earned yourself.'],['🌱','“Roth” means you pay tax now, and the growth comes out tax-free in retirement.'],
   ['🤝','Many teens’ paychecks go to rent, groceries or family bills. Saving 20% is not possible for everyone, and that is not a failure.']]
   .forEach(([i,t],k)=>{txt(ctx,i,84,356+k*32,{s:16});txt(ctx,t,114,356+k*32,{s:15,c:C.ink});});}
function rothText(S){const e=S.v.earn,amt=rothAmt(S),d=D('roth-'+amt,49,t=>(t===0||t===12||t===24)?amt:0,0);
  if(!e)return '<p>With no paycheck, there is nothing to put in a Roth IRA, no matter how much anyone wants to help.</p><p><b>Slide the summer pay up.</b></p>';
  return '<p>Three summers of '+$0(amt)+' (that’s '+$0(amt*3)+') become about <b>'+$(d.med)+'</b> at 65 in the middle stretch, in today’s dollars.</p><p>'+(S.v.who==='save100'?'Saving every dollar works only if someone else pays your costs. That is a layer some families can give and others can’t.':S.v.who==='match'?'A parent’s match doubles it, if a parent has the money.':'Now try who puts it in.')+'</p>';}

/* ---------- step 4: 22 or 32, and the answer to step 1 ---------- */
function startDraw(ctx,S){bg(ctx);const max=1.0e6;
  const fam=D('fam50-65',65,famPlan(50),0),s22=D('s22',43,()=>200,0),s32=D('s32',33,()=>200,0);
  txt(ctx,'At 65, in today’s dollars: every real stretch since 1934',60,40,{s:20,w:800,c:C.ink});
  Hd.axis(ctx,360,470,720,max,4);
  Hd.lane(ctx,{x:360,y:130,w:720,max,d:s22,col:C.green,label:'You, from 22',sub:'$200 a month · put in $103,200',dots:true});
  Hd.lane(ctx,{x:360,y:250,w:720,max,d:s32,col:C.blue,label:'B · You, from 32',sub:'$200 a month · put in $79,200',dots:true});
  if(S.v.showA)Hd.lane(ctx,{x:360,y:370,w:720,max,d:fam,col:C.purple,label:'A · Family, birth to 18',sub:'$50 a month · put in $10,800',dots:true});
  else{ctx.fillStyle='#fff';rr(ctx,360,350,720,40,10);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.stroke();txt(ctx,'Tap “Show Person A” to see the answer to step 1',720,376,{s:15,w:700,c:C.soft,a:'center'});}
  txt(ctx,'Stretches: from 22: '+s22.n+' · from 32: '+s32.n+' · from birth: '+fam.n+' (65 years needs a start between 1934 and 1961).',60,520,{s:13,c:C.soft});}
function startText(S){const fam=D('fam50-65',65,famPlan(50),0),s22=D('s22',43,()=>200,0),s32=D('s32',33,()=>200,0);
  let s='<p>Starting at 22 instead of 32 adds ten years of $200 deposits ($24,000) and ends about <b>'+$(s22.med-s32.med)+'</b> ahead in the middle stretch.</p>';
  if(S.v.showA){s+='<p><b>Person A’s $10,800 beats Person B’s $79,200:</b> '+$(fam.med)+' against '+$(s32.med)+'. A’s dollars sat in the market for up to 65 years; B’s for 33 at most.</p>';
    const pk=S.picks.who;if(pk!=null)s+='<p class="why">You predicted: '+PICK1[pk]+(pk===0?' ✓':'')+'</p>';}
  return s;}

/* ---------- step 5: who can afford a head start ---------- */
function affordDraw(ctx,S){bg(ctx);const max=1.2e6;
  const L=[['$1,000 only','Treasury deposit, born 2025–2028',D('t0-65',65,null,1000),C.gray],
    ['+ $50 a month','family, birth to 18 ($10,800)',D('t3-65',65,famPlan(50),1000),C.purple],
    ['+ $5,000 a year','family, the limit ($90,000)',D('t6-65',65,famPlan(5000/12),1000),C.rj],
    ['No family money','you, $200 a month from 22',D('s22',43,()=>200,0),C.green]];
  txt(ctx,'Four starts, at 65 (today’s dollars)',60,40,{s:20,w:800,c:C.ink});Hd.axis(ctx,360,490,720,max,4);
  L.forEach(([l,s,d,c],i)=>{const k=clamp((S.tau-i*0.4)/0.6,0,1);ctx.save();ctx.globalAlpha=k;Hd.lane(ctx,{x:360,y:110+i*100,w:720,max,d,col:c,label:l,sub:s,dots:true});ctx.restore();});
}
function affordText(S){const a=D('t0-65',65,null,1000),c=D('t6-65',65,famPlan(5000/12),1000);
  return '<p>The family that can put in the full $5,000 a year ends near <b>'+$(c.med)+'</b>. The baby with only the $1,000 ends near <b>'+$(a.med)+'</b>. Same fund, same years.</p><p>None of these lanes is about trying harder. The biggest difference is <b>what someone could put in before you could work</b>. Next: what if nobody can put in anything?</p>';}

/* ---------- tell it ---------- */
const fr=fn=>ctx=>{ctx.save();ctx.beginPath();ctx.rect(0,0,300,193.3);ctx.clip();ctx.fillStyle='#f4f6f8';ctx.fillRect(0,0,300,194);fn(ctx);ctx.restore();};
const FRAMES=[
 {label:'A baby born 2025–2028 can get $1,000 from the Treasury in a Trump Account',draw:fr(ctx=>{ctx.fillStyle=C.gray;ctx.fillRect(60,70,40,60);txt(ctx,'$1,000',80,150,{s:14,w:800,a:'center'});})},
 {label:'Family deposits before 18 have the most years to grow',draw:fr(ctx=>{for(let i=0;i<18;i++){ctx.fillStyle=C.purple;ctx.fillRect(20+i*6,110,4,20);}ctx.strokeStyle=C.purple;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(20,130);ctx.quadraticCurveTo(200,125,280,30);ctx.stroke();})},
 {label:'A Roth IRA needs earned income: up to $7,500 or what you earned',draw:fr(ctx=>{ctx.fillStyle=C.green;ctx.fillRect(40,80,90,40);ctx.fillStyle='#ddd';ctx.fillRect(130,80,130,40);})},
 {label:'$1 that sits 65 years grows far more than $1 that sits 33 years',draw:fr(ctx=>{ctx.fillStyle=C.purple;ctx.fillRect(60,40,50,110);ctx.fillStyle=C.blue;ctx.fillRect(170,128,50,22);})},
 {label:'The biggest head starts come from family money, not effort',draw:fr(ctx=>{[[C.gray,20],[C.purple,70],[C.rj,280],[C.green,90]].forEach(([c,w],i)=>{ctx.fillStyle=c;ctx.fillRect(10,30+i*36,w,22);});})}];

const PICK1=['A: family, $50 a month from birth to 18','B: you, $200 a month from 32 to 65','About the same'];
Story.start({
  id:'headstart',title:'Who gets a head start?',W,H,labHref:'market.html',endLabel:'Next: What if there’s nothing to invest?',
  about:'<p><b>Rules (as of Dec 1, 2026).</b> Trump Accounts: IRS and Treasury proposed regulations (Federal Register, Mar 9 and Sep 30, 2026); Treasury statement on the July 4, 2026 launch; White House release on the Dell pledge (Dec 2025; details still pending). Roth IRA limit: IRS, “401(k) limit increases to $24,500 for 2026, IRA limit increases to $7,500” (Nov 13, 2025). Rules can change; check IRS.gov.</p><p><b>Market history.</b> S&P 500 with dividends reinvested (Robert Shiller’s monthly data), January 1934 to December 2025, prices from the CPI. Every result is in today’s dollars: deposits keep the same buying power each year, and the balance is divided by how much prices rose. 65-year results use only the 28 stretches that start between 1934 and 1961.</p><p><b>What is left out.</b> Taxes, fund fees, and withdrawals. The U.S. market in these years was one of the strongest in the world; the past does not promise the future. A model for learning, not financial advice.</p>',
  tell:{frames:FRAMES,terms:['Trump Account|$1,000','family|parent','Roth|earned income','years|time|grow','head start|afford'],
    nudge:'For each picture ask: what had to happen first?',done:'<b>That is the story.</b> Now tell it in your own words.',
    prompt:'Why can $10,800 from a family before age 18 end up worth more than $79,200 saved from age 32? And who gets that kind of head start? Use “because” and “so”.',placeholder:'The family’s money grew for more years because… so…'},
  chapters:[
  {rail:'The question',title:'Which is worth more at 65?',
   predict:{key:'who',q:'A family puts $50 a month into an account from birth to 18 ($10,800). Someone else puts in $200 a month of their own from 32 to 65 ($79,200). Same fund, same history. Which is worth more at 65?',opts:PICK1,right:0,after:'<b>Locked in.</b> You will see the answer in step 4.'},
   text:'<p class="why">More money in usually means more money out. Does it here?</p>',
   alt:'Think of planting trees. A few saplings planted when you were born have 65 years to grow. A whole orchard planted at 32 has only 33. Which forest is bigger?',
   draw:opener},
  {rail:'The $1,000 account',sources:[{"t": "IRS: the $1,000 Treasury deposit", "u": "https://www.irs.gov/newsroom/treasury-irs-issue-proposed-regulations-for-trump-accounts-contribution-pilot-program-treasury-department-to-deposit-1000-into-the-account-of-each-eligible-child", "d": ""}, {"t": "Federal Register: Trump Accounts rules", "u": "https://www.federalregister.gov/documents/2026/03/09/2026-04533/trump-accounts", "d": "$5,000 a year; employers up to $2,500"}, {"t": "Treasury statement on the July 4 launch (WJLA)", "u": "https://wjla.com/news/nation-world/trump-accounts-launch-july-4-what-families-need-to-know-financial-start-one-big-beautiful-bill-act-treasury-department-funds-stocks-us-equity-index-funds-irs-form-4547-under-18-contributions", "d": "U.S. stock index funds only"}, {"t": "ABC News: children born before 2025", "u": "https://abc7.com/story/trump-accounts-start-july-4-what-parents-need-know/19440606/", "d": "account yes, $1,000 no"}, {"t": "White House: the Dell pledge", "u": "https://www.whitehouse.gov/articles/2025/12/landmark-dell-gift-supercharges-trump-accounts-for-americas-kids", "d": "traditional-IRA rules at 18"}],title:'The $1,000 Trump Account',live:true,
   text:trumpText,
   alt:'The $1,000 is a starting point the government gives to babies born 2025 through 2028. What it grows into depends mostly on how many years it sits, and on whether anyone can add to it.',
   links:[{t:'IRS: Trump Accounts',u:'https://www.irs.gov/newsroom/treasury-irs-issue-proposed-regulations-for-trump-accounts-contribution-pilot-program-treasury-department-to-deposit-1000-into-the-account-of-each-eligible-child',d:'the $1,000 and how to sign up'}],
   ui:[{type:'range',key:'fi',min:0,max:6,step:1,val:0,label:'Family adds each month',fmt:v=>v===6?'$417 (the limit)':'$'+[0,10,25,50,100,200][v],stops:[{v:0,l:'$0'},{v:3,l:'$50'},{v:6,l:'Limit'}],on(S,v){S.v.seenF[v]=1;}},
     {type:'seg',key:'at',val:'18',label:'Show the account at',opts:[{v:'18',l:'Age 18'},{v:'65',l:'Age 65 (left alone)'}],on(S){S.v.seen65=1;}}],
   todo:[{t:'Try three different family amounts',ok:S=>Object.keys(S.v.seenF).length>=3},{t:'Look at age 65',ok:S=>!!S.v.seen65}],
   enter(S){S.v.seenF={};S.v.seenF[S.v.fi||0]=1;},
   draw:trumpDraw},
  {rail:'Your paycheck',sources:[{"t": "IRS: 2026 IRA limit is $7,500", "u": "https://www.irs.gov/node/152316", "d": ""}, {"t": "Kiplinger: you need earned income", "u": "https://www.kiplinger.com/retirement/roth-ira-limits", "d": "up to $7,500 or your earnings"}],title:'Your first paycheck and a Roth IRA',live:true,
   text:rothText,
   alt:'A Roth IRA is an account for your own work money. You can only put in as much as you earned, up to $7,500 a year. Money put in at 16 has almost 50 years to grow before 65.',
   ui:[{type:'range',key:'earn',min:0,max:7500,step:250,val:3000,label:'One summer’s pay',fmt:v=>'$'+v.toLocaleString('en-US'),stops:[{v:0,l:'$0'},{v:3000,l:'$3,000'},{v:7500,l:'$7,500'}],on(S,v){S.v.seenE[v>0?'pay':'none']=1;}},
     {type:'seg',key:'who',val:'save20',label:'Who puts it in',opts:Object.keys(WHO).map(k=>({v:k,l:WHO[k].l})),on(S,v){S.v.seenW[v]=1;}}],
   todo:[{t:'Try $0 pay',ok:S=>!!S.v.seenE.none},{t:'Try two ways of putting it in',ok:S=>Object.keys(S.v.seenW).length>=2}],
   enter(S){S.v.seenE={};S.v.seenW={};S.v.seenW[S.v.who||'save20']=1;},
   draw:rothDraw},
  {rail:'22 or 32',sources:[{"t": "Robert Shiller’s market data", "u": "https://shillerdata.com/", "d": "the returns used here"}],title:'Start at 22 or 32, and the answer',live:true,
   text:startText,
   links:[{t:'Start saving at 22 or 32?',u:'../startearly-story.html',d:'the same idea, one picture at a time'}],
   alt:'Each dollar grows for the years it sits. A dollar put in at birth sits 65 years; a dollar put in at 32 sits 33 years at most. Over 65 years the middle stretch multiplied each dollar by about 78; over 33 years, by much less.',
   ui:[{type:'button',label:'👶 Show Person A',pulse:true,act(S){S.v.showA=1;},show:S=>!S.v.showA}],
   todo:[{t:'Show Person A',ok:S=>!!S.v.showA},{t:'Tap each part of the formula',ok:S=>S.v.termsHit&&S.v.termsHit.d&&S.v.termsHit.y}],
   strip:{terms:[{k:'d',html:'each dollar',note:'One dollar put in, at the age it went in.'},{k:'g',html:'× (1 + r)',note:'r is the yearly growth after prices. About 7% (0.07) in the middle 65-year stretch, so 1 + r ≈ 1.07.'},{k:'y',html:'^ years it sits',note:'1.07^65 ≈ 81, but 1.07^33 ≈ 9.3. Same dollar, about 9 times more, just from sitting 32 more years.'}],ops:['',''],hint:'what a dollar becomes = 1 × (1 + r)^(years it sits)'},
   enter(S){S.v.showA=S.v.showA||0;},
   draw:startDraw},
  {rail:'Who can afford it',sources:[{"t": "Robert Shiller’s market data", "u": "https://shillerdata.com/", "d": "the returns used here"}],title:'Who can afford a head start?',live:true,
   text:affordText,
   links:[{t:'What if there’s nothing to invest?',u:'nothing.html',d:'the next story'}],
   alt:'Everything on this page needs money that is not needed today for rent, food or bills. Families with that extra money can give their children decades of growth. Families without it can’t, no matter how hard anyone works.',
   todo:[],
   draw:affordDraw},
  {rail:'Tell it',title:'Now you tell the story',tell:true}
  ]});
})();

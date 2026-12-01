/* Raider FinanceLab story: "What if there's nothing to invest?"  Written Dec 1, 2026. Needs story-kit.js, market-data.js, hist.js.
   Who owns stocks, what the same market does to families with $0, $50 and $500 a month, Social Security as the backup plan,
   layers of insulation (many RJ families have several; families met on immersion often have almost none), and what helps.
   Sourced facts used (checked Dec 1, 2026; full list in the About text):
     Fed Distributional Financial Accounts, Q1 2026, corporate equities and mutual fund shares (outside retirement plans):
       top 1% 50.2% (top 0.1% 24.2, next 0.9% 26.0), next 9% 37.2%, next 40% 11.6%, bottom 50% about 1%.
     Fed Survey of Consumer Finances 2022: own any stock (directly or in retirement accounts): bottom half of incomes 34%, top tenth 95%;
       in any retirement plan: bottom half 41%, top tenth 96%.
     Retirement plan offered at work (BLS data, 2025, via CRS): lowest-paid quarter of jobs 49%, highest-paid quarter 91%.
     Social Security 2026: PIA = 90% of AIME up to $1,286 + 32% up to $7,749 + 15% above (SSA). Average retired-worker benefit
       $2,084 a month (June 30, 2026). About 88% of people 65+ receive benefits; about 94% of workers are covered (SSA fact sheet).
       2026 Trustees: combined funds pay full benefits until Q3 2034, then about 83% unless Congress acts.
       Lowest income fifth of older Americans: Social Security is 83% of their income (CRR, 2019 data).
       Social Security lifts 16.9 million older adults above the poverty line (CBPP, 2024 survey data).
     Informal work: about 70% of jobs in Peru and Ecuador (ILO Labour Overview 2025); informal work lacks legal protection and social
       security benefits (ILO definition). Latin America and the Caribbean: 34.5% of people over 65 have no labor income or pension (ILO, 2021).
     Saver's Match (from 2027): 50% of up to $2,000 a year, up to $1,000, deposited in the saver's retirement account; full match for
       single filers with income up to $20,500 (IRS). Colorado SecureSavings: employers with 5+ workers and no plan enroll workers in a
       payroll Roth IRA; workers can opt out; employers cannot match; 100,000+ savers (Colorado Treasury, 2026). */
(function(){
'use strict';
const {clamp,lerp,ease,rr,txt,pill,arrow,ring,boxring}=Story.h;
const W=1200,H=560,Hd=window.Hist;
const C={ink:'#26262b',soft:'#5d5d66',rj:'#C11430',green:'#1f7a45',blue:'#2f6db5',gold:'#b26a00',gray:'#9aa1ab',purple:'#6d3fa8',paper:'#fbfaf7'};
const $=Hd.money,$0=Hd.money0;
const bg=ctx=>{ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);};

/* ---------- step 1: who owns the stock ---------- */
const OWN=[['Top 1%',50,'#8e1022'],['Next 9%',37,'#C11430'],['Next 40%',12,'#e58a99'],['Bottom 50%',1,'#2f6db5']];
function ownDraw(ctx,S){bg(ctx);const picked=S.picks.share!=null,k=picked?ease(clamp((S.tau-(S.v.pT||0))/1.5,0,1)):0;
  txt(ctx,'All the stock U.S. households own outside retirement accounts: about $55 trillion',60,40,{s:18,w:800,c:C.ink});
  txt(ctx,'Each square = 1% (about $550 billion)',60,64,{s:14,c:C.soft});
  const x0=80,y0=90,sz=38,gap=4;let idx=0;const shown=Math.floor(k*100);
  OWN.forEach(([l,n,c])=>{for(let i=0;i<n;i++,idx++){const r=Math.floor(idx/10),cc=idx%10;ctx.fillStyle=idx<shown?c:'#e3e6ea';rr(ctx,x0+cc*(sz+gap),y0+r*(sz+gap),sz,sz,5);ctx.fill();}});
  if(picked&&k>0.98){const ys=[120,250,350,440];OWN.forEach(([l,n,c],i)=>{txt(ctx,l+' of households',560,ys[i],{s:17,w:800,c});txt(ctx,'own about '+n+'%',560,ys[i]+24,{s:16,c:C.ink});});
    const last=y0+9*(sz+gap)+sz/2,lx=x0+9*(sz+gap)+sz/2;ring(ctx,lx,last,26,S.t,C.blue);
    txt(ctx,'Half of all households share this one square.',560,500,{s:16,w:800,c:C.blue});}
  else if(!picked){txt(ctx,'Pick an answer to fill in the squares.',560,250,{s:18,w:700,c:C.soft});}
  txt(ctx,'Federal Reserve, Distributional Financial Accounts, Q1 2026. Households ranked by wealth.',60,540,{s:12.5,c:C.soft});}

/* ---------- step 2: who owns any at all ---------- */
const GRP={stock:{l:'own any stock',a:34,b:95,note:'directly or in a retirement account (Fed SCF, 2022)'},plan:{l:'have any retirement plan',a:41,b:96,note:'401(k), IRA or pension (Fed SCF, 2022)'},
  work:{l:'are offered a plan at work',a:49,b:91,note:'lowest-paid vs highest-paid quarter of jobs (BLS data, 2025)'}};
function dots(ctx,x,y,n,col,label,sub,k){txt(ctx,label,x,y-34,{s:17,w:800,c:C.ink});txt(ctx,sub,x,y-14,{s:13.5,c:C.soft});
  const on=Math.round(n*k);for(let i=0;i<100;i++){const r=Math.floor(i/10),c=i%10;ctx.fillStyle=i<on?col:'#e3e6ea';ctx.beginPath();ctx.arc(x+12+c*30,y+12+r*30,11,0,7);ctx.fill();}
  txt(ctx,Math.round(n*k)+' of 100',x+150,y+322,{s:22,w:800,c:col,a:'center'});}
function whoDraw(ctx,S){bg(ctx);const g=GRP[S.v.g],k=ease(clamp((S.t-(S.v.gT||0))/0.8,0,1));
  txt(ctx,'Out of 100 '+(S.v.g==='work'?'workers':'families')+', how many '+g.l+'?',600,40,{s:20,w:800,c:C.ink,a:'center'});
  const bLab=S.v.g==='work'?'Lowest-paid quarter of jobs':'Bottom half of incomes',tLab=S.v.g==='work'?'Highest-paid quarter of jobs':'Top tenth of incomes';
  dots(ctx,150,120,g.a,C.blue,bLab,'',k);dots(ctx,750,120,g.b,C.rj,tLab,'',k);
  txt(ctx,g.note,600,520,{s:13.5,c:C.soft,a:'center'});}

/* ---------- step 3: same market, different starting line ---------- */
const ST=1990-1934,YRS=30,AMT=[0,50,500],COL=[C.gray,C.blue,C.rj];
function paths(){if(paths.c)return paths.c;const a=ST*12,out=AMT.map(()=>[0]),mk=[1];const v=AMT.map(()=>0);
  for(let t=0;t<YRS*12;t++){const k=a+t;AMT.forEach((m,i)=>{v[i]+=m*Hd.cpi(k)/Hd.cpi(a);v[i]*=1+Hd.sr(k);});mk.push(mk[t]*(1+Hd.sr(k)));
    if((t+1)%12===0)AMT.forEach((m,i)=>out[i].push(v[i]/(Hd.cpi(k+1)/Hd.cpi(a))));}
  const yr=[];for(let y=0;y<YRS;y++)yr.push(mk[(y+1)*12]/mk[y*12]-1);return paths.c={out,yr};}
function sameDraw(ctx,S){bg(ctx);const P=paths(),y=S.v.yr,x=110,top=70,w=700,h=400,mx=7e5,X=t=>x+t/YRS*w,Y=v=>top+h-v/mx*h;
  txt(ctx,'Same market, 1990 to 2019, three families (today’s dollars)',60,40,{s:20,w:800,c:C.ink});
  ctx.fillStyle='#fff';ctx.fillRect(x,top,w,h);for(let k=0;k<=7;k++){const v=k*100000;ctx.strokeStyle='#e6e8ec';ctx.beginPath();ctx.moveTo(x,Y(v));ctx.lineTo(x+w,Y(v));ctx.stroke();txt(ctx,k?'$'+(v/1000)+'k':'$0',x-8,Y(v)+5,{s:12.5,c:C.soft,a:'right'});}
  for(let yy=0;yy<=YRS;yy+=5)txt(ctx,String(1990+yy),X(yy),top+h+20,{s:13,w:600,c:C.ink,a:'center'});
  // the chosen year
  ctx.fillStyle=P.yr[y]<0?'rgba(193,20,48,.10)':'rgba(31,122,69,.10)';ctx.fillRect(X(y),top,X(y+1)-X(y),h);
  P.out.forEach((p,i)=>{ctx.strokeStyle=COL[i];ctx.lineWidth=i?3.5:3;ctx.beginPath();p.forEach((v,t)=>t?ctx.lineTo(X(t),Y(v)):ctx.moveTo(X(t),Y(v)));ctx.stroke();});
  // the year's changes
  const rx=850;ctx.fillStyle='#fff';rr(ctx,rx,70,320,400,14);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.lineWidth=1.2;ctx.stroke();
  txt(ctx,'In '+(1990+y)+' the market '+(P.yr[y]<0?'fell ':'rose ')+Math.abs(P.yr[y]*100).toFixed(0)+'%',rx+20,104,{s:17,w:800,c:P.yr[y]<0?C.rj:C.green});
  ['Puts in $0 a month','Puts in $50 a month','Puts in $500 a month'].forEach((l,i)=>{const a=P.out[i][y],b=P.out[i][y+1],d=b-a,yy=150+i*100;
    ctx.fillStyle=COL[i];rr(ctx,rx+20,yy-14,10,60,4);ctx.fill();txt(ctx,l,rx+42,yy,{s:15,w:700,c:C.ink});
    txt(ctx,'has '+$0(b),rx+42,yy+24,{s:15,c:C.ink});txt(ctx,(i===0?'gained or lost $0':(d>=0?'+':'−')+$0(Math.abs(d))+' that year'),rx+42,yy+46,{s:15,w:800,c:i===0?C.soft:d>=0?C.green:C.rj});});
  txt(ctx,'Deposits count as gains here too.',rx+20,456,{s:12.5,c:C.soft});}
function sameText(S){const P=paths(),n=YRS;const a=P.out[1][n],b=P.out[2][n];
  return '<p>Same market, same years. After 30 years the $50 family has <b>'+$(a)+'</b> and the $500 family <b>'+$(b)+'</b>. The family with $0 to spare has $0 from the market, in good years and bad.</p><p>Every rise adds dollars in proportion to what you already have, so <b>the dollar gap grows</b>. Not owning stocks also means losing nothing in a crash, but crashes often come with layoffs, and a family with nothing saved has no cushion for those.</p><p class="why">Slide through the years. Find a crash year.</p>';}

/* ---------- step 4: Social Security ---------- */
const B1=1286,B2=7749;
function pia(a){return 0.9*Math.min(a,B1)+0.32*clamp(a-B1,0,B2-B1)+0.15*Math.max(0,a-B2);}
function ssDraw(ctx,S){bg(ctx);const a=S.v.aime,cut=S.v.cut==='cut',p=pia(a)*(cut?0.83:1);
  txt(ctx,'Social Security: what a lifetime of paychecks pays back each month (2026 rules)',60,40,{s:18,w:800,c:C.ink});
  const x=110,y=440,w=760,mx=12000,X=v=>x+v/mx*w,Hh=300;
  // rooms: 90¢, 32¢, 15¢ of each dollar of average monthly earnings
  [[0,B1,0.9],[B1,B2,0.32],[B2,mx,0.15]].forEach(([u,v,r],i)=>{ctx.strokeStyle='#b9bec6';ctx.lineWidth=1.5;ctx.strokeRect(X(u),y-Hh*r,X(v)-X(u),Hh*r);
    const fill=clamp(a,u,v)-u;if(fill>0){ctx.fillStyle=['#1f7a45','#3d8f62','#8cbf9f'][i];ctx.globalAlpha=cut?0.55:1;ctx.fillRect(X(u),y-Hh*r,X(u+fill)-X(u),Hh*r);ctx.globalAlpha=1;}
    txt(ctx,Math.round(r*100)+'¢ of each dollar',(X(u)+X(Math.min(v,u+4000)))/2,y-Hh*r-10,{s:14,w:800,c:C.ink,a:'center'});});
  ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.stroke();
  for(let v=0;v<=12000;v+=2000)txt(ctx,'$'+v.toLocaleString('en-US'),X(v),y+20,{s:12.5,c:C.soft,a:'center'});
  txt(ctx,'Average monthly pay over your best 35 years (adjusted for wage growth)',x+w/2,y+44,{s:13.5,c:C.soft,a:'center'});
  ctx.strokeStyle=C.rj;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X(a),y-Hh*0.95);ctx.lineTo(X(a),y+6);ctx.stroke();
  // result
  const rx=900;ctx.fillStyle='#fff';rr(ctx,rx,70,270,330,14);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.lineWidth=1.2;ctx.stroke();
  txt(ctx,'Your average pay',rx+20,102,{s:14,c:C.soft});txt(ctx,$0(a)+' a month',rx+20,128,{s:20,w:800,c:C.ink});
  txt(ctx,'Benefit at 67',rx+20,170,{s:14,c:C.soft});txt(ctx,$0(p)+' a month',rx+20,200,{s:26,w:800,c:C.green});
  txt(ctx,'= '+Math.round(p/a*100)+'% of your pay replaced',rx+20,228,{s:15,w:700,c:C.ink});
  if(cut)txt(ctx,'(83%: no fix by 2034)',rx+20,252,{s:13,c:C.rj});
  txt(ctx,'Average retired worker now:',rx+20,300,{s:14,c:C.soft});txt(ctx,'$2,084 a month',rx+20,324,{s:18,w:800,c:C.ink});
  txt(ctx,'Paid for by 6.2% of each paycheck,',rx+20,360,{s:13,c:C.soft});txt(ctx,'plus 6.2% from the employer.',rx+20,378,{s:13,c:C.soft});}
function ssText(S){const a=S.v.aime,p=pia(a)*(S.v.cut==='cut'?0.83:1);
  return '<p>Social Security is the backup plan most Americans actually have. About <b>88%</b> of people 65 and older get it. For the poorest fifth of older Americans, it is <b>83%</b> of their income.</p>'+
    '<p>The formula keeps <b>90¢</b> of the first dollars of average pay, then 32¢, then 15¢. So it replaces a bigger share of a smaller paycheck: at '+$0(a)+' a month, '+Math.round(p/a*100)+'%.</p>'+
    (S.v.cut==='cut'?'<p class="why">The 2026 Trustees report: full benefits until 2034, then about 83% unless Congress changes taxes, benefits or both. People disagree about which.</p>':'<p class="why">It is a backup plan most of us can count on. In Peru and Ecuador, about 7 in 10 jobs are informal, with no social security attached.</p>');}

/* ---------- step 5: layers of insulation ---------- */
const LAYERS=[{k:'save',l:'Savings for emergencies',fact:'Money set aside is the first thing that catches a surprise bill. Many RJ families have it; many families anywhere do not.'},
  {k:'fam',l:'Family who can lend or give',fact:'Relatives with money to spare are a layer you are born into, not one you earn.'},
  {k:'health',l:'Health insurance',fact:'Insurance turns a huge medical bill into a smaller, known one.'},
  {k:'job',l:'Retirement plan at work',fact:'Offered to 91% of the highest-paid quarter of U.S. jobs, but only 49% of the lowest-paid quarter (BLS data, 2025).'},
  {k:'ui',l:'Unemployment insurance',fact:'Pays part of lost pay after a layoff, only for reported wages. In Colorado it pays roughly half to 60% of past pay, capped near $884 a week, for up to 26 weeks. Many jobless workers never get it: in 2024, fewer than 9% in Kentucky and nearly 59% in Minnesota (U.S. Labor Department data). And half of a small paycheck may not cover rent: half of $3,000 is $1,500; half of $9,000 is $4,500. Informal work comes with none.'},
  {k:'ss',l:'Social Security or a public pension',fact:'Covers about 94% of U.S. workers. In Peru and Ecuador about 70% of jobs are informal, with no social security attached (ILO, 2025). In Latin America and the Caribbean, 34.5% of people over 65 have no work income and no pension (ILO, 2021).'},
  {k:'comm',l:'Neighbors and community',fact:'Families who share food, work and childcare by necessity carry each other through a lot. It is real and strong, and it cannot carry a big shock alone.'}];
const HOUSE=[{l:'Many layers',sub:'like many RJ families',v:{save:'y',fam:'y',health:'y',job:'y',ui:'y',ss:'y',comm:'y'}},
  {l:'Hourly pay, no plan at work',sub:'a U.S. family',v:{save:'p',fam:'p',health:'p',job:'n',ui:'p',ss:'y',comm:'y'}},
  {l:'Informal work',sub:'like many families met on immersion',v:{save:'n',fam:'p',health:'p',job:'n',ui:'n',ss:'n',comm:'y'}}];
const SHOCK={car:{l:'Car repair: $1,200',by:['save','fam','comm']},layoff:{l:'Out of work for 3 months',by:['save','ui','fam','comm']},
  er:{l:'An emergency room visit',by:['health','save','fam','comm']},old:{l:'Too old to work',by:['job','ss','fam','comm']}};
/* walk a shock down one household's layers. Share of what is left that each layer can take (teaching values, not data):
   a full layer takes all of it, a partial layer half; unemployment insurance replaces only part of lost pay (half),
   family who can partly help takes 40%, and neighbors can carry about 30% of any shock. */
const TAKE={y:1,p:0.5},SPECIAL={ui:{y:0.5,p:0.25},comm:{y:0.3,p:0.15},fam:{y:1,p:0.4}};
function fall(h,sh){let left=1;const steps=[];LAYERS.forEach((L,i)=>{if(left<=0.001)return;const st=h.v[L.k],can=SHOCK[sh].by.includes(L.k);let took=0;
  if(can&&st!=='n'){const r=(SPECIAL[L.k]||TAKE)[st];took=left*r;}left-=took;steps.push({i,took,left});});return {steps,left};}
function layersDraw(ctx,S){bg(ctx);const sh=S.v.shock,cols=S.v.mine?4:3,cw=Math.min(280,1120/cols),x0=(W-cw*cols)/2;
  const houses=HOUSE.concat(S.v.mine?[{l:'Your family',sub:'only you see this',v:S.v.myv}]:[]);
  txt(ctx,sh?'The shock: '+SHOCK[sh].l:'Pick a shock, then watch where it is caught',600,34,{s:19,w:800,c:C.ink,a:'center'});
  houses.forEach((h,j)=>{const x=x0+j*cw+10,w=cw-20;txt(ctx,h.l,x+w/2,64,{s:15.5,w:800,c:j===3?C.purple:C.ink,a:'center'});txt(ctx,h.sub,x+w/2,82,{s:12.5,c:C.soft,a:'center'});
    LAYERS.forEach((L,i)=>{const y=100+i*52,st=h.v[L.k];ctx.save();
      if(st==='y'){ctx.fillStyle='#2f6db5';rr(ctx,x,y,w,40,8);ctx.fill();}
      else if(st==='p'){ctx.fillStyle='rgba(47,109,181,.30)';rr(ctx,x,y,w,40,8);ctx.fill();ctx.setLineDash([6,5]);ctx.strokeStyle='#2f6db5';ctx.lineWidth=2;ctx.stroke();}
      else{ctx.setLineDash([3,6]);ctx.strokeStyle='#b9bec6';ctx.lineWidth=1.5;rr(ctx,x,y,w,40,8);ctx.stroke();}
      ctx.restore();txt(ctx,L.l,x+w/2,y+25,{s:w<230?11.5:13,w:700,c:st==='y'?'#fff':st==='p'?'#1d3f6b':'#9aa1ab',a:'center'});
      if(S.v.sel===i)boxringSafe(ctx,x,y,w,40,S.t);});
    const groundY=100+LAYERS.length*52+6;ctx.fillStyle='#5b4636';ctx.fillRect(x,groundY,w,10);
    if(sh){const f=fall(h,sh),tt=clamp((S.t-S.v.shT)/2.2,0,1);let yb=60,size=1;const total=LAYERS.length;
      // the ball travels down; at each layer that takes some, it shrinks
      const pos=tt*(total+0.6);for(const s of f.steps){if(pos>s.i+0.5){size=s.left;}}
      const stop=f.left<=0.001?f.steps[f.steps.length-1].i:total;const p=Math.min(pos,stop+0.5);yb=100+p*52-6;
      if(size>0.001||pos<stop+0.5){const r=6+16*Math.max(size,0.15);ctx.fillStyle=C.rj;ctx.beginPath();ctx.arc(x+w/2,yb,r,0,7);ctx.fill();}
      if(tt>=1){const msg=f.left<=0.001?'Caught':Math.round(f.left*100)+'% hits the family';pill(ctx,msg,x+w/2,groundY+32,{s:13.5,bg:f.left<=0.001?'#e3f4e6':'#fde8ea',bd:f.left<=0.001?C.green:C.rj,c:f.left<=0.001?C.green:C.rj});}}});}
function boxringSafe(ctx,x,y,w,h,t){const k=0.5+0.5*Math.sin(t*4.2);ctx.save();ctx.strokeStyle=C.rj;ctx.lineWidth=3;ctx.globalAlpha=0.5+0.5*k;rr(ctx,x-3,y-3,w+6,h+6,10);ctx.stroke();ctx.restore();}
function layersText(S){let s='';if(S.v.sel!=null)s+='<p><b>'+LAYERS[S.v.sel].l+':</b> '+LAYERS[S.v.sel].fact+'</p>';
  if(!S.v.shock)return s+'<p>Each band is a <b>layer of insulation</b>: something that catches a family when trouble comes. Solid = they have it. Dashed = only partly. Empty = missing.</p><p><b>Pick a shock.</b> Tap any layer to learn about it.</p>';
  const f=HOUSE.map(h=>fall(h,S.v.shock).left);
  s+='<p>'+SHOCK[S.v.shock].l+': the many-layers family: '+(f[0]<=0.001?'caught':Math.round(f[0]*100)+'% hits them')+'. Hourly family: '+(f[1]<=0.001?'caught':Math.round(f[1]*100)+'% hits them')+'. Informal work: '+(f[2]<=0.001?'caught':'<b>'+Math.round(f[2]*100)+'% hits them</b>')+'.</p>';
  s+='<p>When a shock reaches the family, they work more hours, borrow at high interest, or go without. That is what <b>precarity</b> means: one bad week can’t be absorbed. Many of us at RJ were born on top of several layers we did not build.</p>';
  return s;}

/* ---------- step 6: what helps ---------- */
function helpDraw(ctx,S){bg(ctx);const m=S.v.mo,match=S.v.match==='on',yearIn=m*12,mt=match?Math.min(yearIn,2000)*0.5:0;
  const d=Hd.dist(40,()=>m+mt/12,0),d0=Hd.dist(40,()=>m,0);
  txt(ctx,'Small amounts, every month, for 40 years (today’s dollars)',60,40,{s:20,w:800,c:C.ink});
  ctx.fillStyle='#fff';rr(ctx,60,70,520,190,14);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.lineWidth=1.2;ctx.stroke();
  txt(ctx,'You put in '+$0(m)+' a month = '+$0(yearIn)+' a year',80,104,{s:16,w:700,c:C.ink});
  txt(ctx,match?'Saver’s Match adds '+$0(mt)+' a year (50% of up to $2,000)':'No match',80,134,{s:16,w:700,c:match?C.green:C.soft});
  txt(ctx,'After 40 years, middle stretch:',80,180,{s:14,c:C.soft});txt(ctx,m?$(match?d.med:d0.med):'$0',80,222,{s:34,w:800,c:C.green});
  if(m)txt(ctx,'worst '+$(match?d.lo:d0.lo)+' · best '+$(match?d.hi:d0.hi)+' · '+d.n+' stretches',80,248,{s:13,c:C.soft});
  const cards=[['Saver’s Match (starts 2027)','The government adds 50% of what you save, up to $1,000 a year, into your account. Full match for single filers earning up to $20,500.'],
    ['Colorado SecureSavings','If a Colorado employer with 5+ workers has no plan, workers are signed up for a payroll Roth IRA. You can opt out; employers can’t match.'],
    ['A match at work','If a job offers a 401(k) match, the match is extra pay you only get by saving.'],
    ['A baby in the family?','A child born 2025–2028 can get the Treasury’s $1,000, but only if a parent signs up.'],
    ['First: a cushion, and no 20%+ debt','A credit card at 24% grows faster against you than the market grows for you.']];
  cards.forEach(([t,b],i)=>{const x=i<2?620:60+(i-2)*375,y=i<2?70+i*100:290,w=i<2?520:355,h=i<2?90:150;ctx.fillStyle='#fff';rr(ctx,x,y,w,h,12);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.stroke();
    txt(ctx,t,x+16,y+28,{s:15,w:800,c:C.ink});wrap(ctx,b,x+16,y+52,w-32,19,{s:13.5,c:C.soft});});
  txt(ctx,'Beyond the U.S.: many countries pay a basic pension from taxes to people who never had a formal job; that is how pension coverage has grown (ILO).',60,476,{s:13.5,w:700,c:C.ink});}
function wrap(ctx,s,x,y,w,lh,o){ctx.font=(o.w||500)+' '+(o.s||14)+'px "Segoe UI",system-ui,sans-serif';const words=s.split(' ');let line='',yy=y;
  words.forEach(wd=>{const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>w&&line){txt(ctx,line,x,yy,o);line=wd;yy+=lh;}else line=t;});if(line)txt(ctx,line,x,yy,o);}
function helpText(S){const m=S.v.mo;return (S.v.match==='on'?'<p>$'+m+' a month with the <b>Saver’s Match</b> means $'+(m*12)+' of your money plus $'+Math.round(Math.min(m*12,2000)/2)+' from the government each year.</p>':'<p>$'+m+' a month with no match is $'+(m*12)+' a year. Switch the match on to see what it adds.</p>')+'<p>None of this fixes the gaps in steps 1 and 2. It does mean a small, steady amount can still grow, and that some help is aimed at people with less.</p>';}

/* ---------- tell it ---------- */
const fr=fn=>ctx=>{ctx.save();ctx.beginPath();ctx.rect(0,0,300,193.3);ctx.clip();ctx.fillStyle='#f4f6f8';ctx.fillRect(0,0,300,194);fn(ctx);ctx.restore();};
const FRAMES=[
 {label:'The bottom half of households owns about 1% of stocks outside retirement accounts',draw:fr(ctx=>{for(let i=0;i<100;i++){ctx.fillStyle=i===99?C.blue:i<50?'#8e1022':i<87?C.rj:'#e58a99';ctx.fillRect(40+(i%10)*22,10+Math.floor(i/10)*17,18,14);}})},
 {label:'A rising market adds dollars in proportion to what you already have',draw:fr(ctx=>{[[C.gray,0],[C.blue,30],[C.rj,140]].forEach(([c,hh],i)=>{ctx.fillStyle=c;ctx.fillRect(50+i*80,160-hh,50,Math.max(3,hh));});})},
 {label:'Social Security replaces a bigger share of a smaller paycheck',draw:fr(ctx=>{ctx.fillStyle=C.green;ctx.fillRect(20,60,60,100);ctx.fillRect(80,125,120,35);ctx.fillRect(200,145,80,15);})},
 {label:'Layers of insulation catch a shock; with few layers it hits the family',draw:fr(ctx=>{for(let i=0;i<5;i++){ctx.fillStyle=i<2?C.blue:'#ddd';ctx.fillRect(60,20+i*32,180,22);}ctx.fillStyle=C.rj;ctx.beginPath();ctx.arc(150,180,10,0,7);ctx.fill();})},
 {label:'Small steady saving plus a match still grows',draw:fr(ctx=>{for(let i=0;i<20;i++){ctx.fillStyle=C.green;ctx.fillRect(20+i*13,150-i*5,9,i*5+6);}})}];

const PICK1=['About 1%','About 10%','About 25%','About half'];
Story.start({
  id:'nothing',title:'What if there’s nothing to invest?',W,H,labHref:'headstart.html',endLabel:'Back: Who gets a head start?',
  about:'<p><b>Sources (checked Dec 1, 2026).</b> Who owns stock: Federal Reserve, Distributional Financial Accounts, Q1 2026 (corporate equities and mutual fund shares, which leave out retirement plans), via FRED. Stock ownership and retirement plans by income: Federal Reserve, “Changes in U.S. Family Finances from 2019 to 2022” (Survey of Consumer Finances). Plans offered at work: BLS National Compensation Survey, March 2025, as reported by the Congressional Research Service. Social Security: SSA PIA formula and bend points for 2026; SSA fact sheet (June 30, 2026: average retired-worker benefit $2,084; about 88% of people 65+ receive benefits; about 94% of workers covered); 2026 Trustees Report summary; Center for Retirement Research (income by quintile, 2019 data); Center on Budget and Policy Priorities (2024 survey data). Informal work and pensions: ILO Labour Overview 2025 (as reported by MercoPress) and ILO Social Protection Overview (2022 release). Saver’s Match: IRS.gov. Colorado SecureSavings: Colorado Department of the Treasury.</p><p><b>What is simplified.</b> The three households in step 5 are composites, not real families, and the layers are yes / partly / no, and how much each layer catches is a teaching value, not data. The 1990–2019 families in step 3 use real S&P 500 returns (Shiller data) in today’s dollars, with no taxes or fees. The Social Security picture uses 2026 bend points for a worker claiming at 67; your own bend points will rise with wages. A model for learning, not financial or tax advice.</p>',
  tell:{frames:FRAMES,terms:['own|stock|1%','gap|grows|proportion','Social Security|backup','layer|insulation|precarity','match|Saver'],
    nudge:'For each picture ask: what had to be true first?',done:'<b>That is the story.</b> Now tell it in your own words.',
    prompt:'Many of us at RJ have layers of insulation. A family you might meet on immersion may have almost none. Explain what a stock market rise does for each, and what catches each one when trouble comes. Use “because” and “so”.',placeholder:'A rising market helps families who already own stock because… so…'},
  chapters:[
  {rail:'The question',sources:[{"t": "Federal Reserve: Distributional Financial Accounts", "u": "https://www.federalreserve.gov/releases/z1/dataviz/dfa", "d": ""}, {"t": "FRED: share held by the 50th–90th percentiles", "u": "https://fred.stlouisfed.org/series/WFRBSN40176", "d": ""}, {"t": "PennyCalc: the Fed numbers as a table", "u": "https://pennycalc.com/stock-market-ownership/history/", "d": "top 1% 50.2%, bottom half 1.1%"}],title:'Who owns the stock market?',live:true,
   predict:{key:'share',q:'Line up every U.S. household from least to most wealth. The bottom half owns what share of all the stock households hold outside retirement accounts?',opts:PICK1,right:0,grade:true,after:i=>i===0?'Right. Watch the squares fill in.':'Watch the squares fill in.'},
   text(S){return S.picks.share==null?'<p class="why">When the news says “the market is up,” whose money went up?</p>':'<p>The top 1% own about half. The bottom half of all households, together, own about <b>1%</b>. When the market rises, almost all of those gains go to people who already have money.</p><p class="why">This count leaves out 401(k)s and IRAs; the next step includes them.</p>';},
   alt:'Imagine the whole stock market as a pizza cut into 100 slices. Half of all U.S. households share one slice.',
   enter(S){S.v.pT=S.t;},tick(S){if(S.picks.share!=null&&S.v.pDone==null){S.v.pDone=1;S.v.pT=S.t;}},
   draw:ownDraw},
  {rail:'Who owns any',sources:[{"t": "Federal Reserve: Changes in U.S. Family Finances, 2019–2022", "u": "https://www.federalreserve.gov/publications/october-2023-changes-in-us-family-finances-from-2019-to-2022-accessible-version.htm", "d": "retirement plans 41% vs 96%"}, {"t": "24/7 Wall St: who owns stock, by income (Fed SCF)", "u": "https://247wallst.com/personal-finance/2026/05/01/58-of-americans-own-stocks-but-the-median-bottom-half-holds-just-12600/", "d": "34% vs 95%"}, {"t": "CRS: plans offered at work, by pay (BLS data)", "u": "https://www.everycrsreport.com/files/2026-03-18_IF13185_da9327dc99d3cb83e7c6eefa3ea9e15a6a7eef50.html", "d": "49% vs 91%"}],title:'Who owns any stock at all?',live:true,
   text(S){const g=GRP[S.v.g];return '<p>Out of 100 '+(S.v.g==='work'?'workers':'families')+' in the '+(S.v.g==='work'?'lowest-paid quarter of jobs':'bottom half of incomes')+', <b>'+g.a+'</b> '+g.l+'. In the '+(S.v.g==='work'?'highest-paid quarter':'top tenth')+', <b>'+g.b+'</b>.</p><p>You can’t get stock-market growth without money in the market, and the easiest way in, a plan at work, is offered least to the people paid least.</p>';},
   alt:'Most families who own stock own it through a retirement plan at work. If your job doesn’t offer one, the most common door in is closed.',
   ui:[{type:'seg',key:'g',val:'stock',label:'Show families who',opts:[{v:'stock',l:'Own any stock'},{v:'plan',l:'Have a retirement plan'},{v:'work',l:'Are offered one at work'}],on(S,v){S.v.gT=S.t;S.v.seenG[v]=1;}}],
   todo:[{t:'Look at all three',ok:S=>Object.keys(S.v.seenG).length>=3}],
   enter(S){S.v.gT=S.t;S.v.seenG={};S.v.seenG[S.v.g||'stock']=1;},
   draw:whoDraw},
  {rail:'Same market',sources:[{"t": "Robert Shiller’s market data", "u": "https://shillerdata.com/", "d": "the returns used here"}],title:'Same market, different starting line',live:true,
   text:sameText,
   alt:'If the market rises 10%, $100,000 grows by $10,000, $10,000 grows by $1,000, and $0 grows by $0. Same percent, very different dollars.',
   ui:[{type:'range',key:'yr',min:0,max:29,step:1,val:0,label:'Year',fmt:v=>String(1990+v),stops:[{v:0,l:'1990'},{v:18,l:'2008'},{v:29,l:'2019'}],on(S,v){if(paths().yr[v]<0)S.v.seenCrash=1;S.v.moved=1;}}],
   todo:[{t:'Slide to a year when the market fell',ok:S=>!!S.v.seenCrash},{t:'Tap each part of the formula',ok:S=>S.v.termsHit&&S.v.termsHit.a&&S.v.termsHit.r}],
   strip:{terms:[{k:'a',html:'dollars you have in',note:'$0, a few thousand, or hundreds of thousands. This is what a family could afford to put in, and it is set long before the market moves.'},{k:'r',html:'market change',note:'The same for everyone: +20% is +20% for every family that owns stock.'}],ops:['×'],hint:'dollars gained = dollars you have in × market change'},
   draw:sameDraw},
  {rail:'The backup plan',sources:[{"t": "SSA: the benefit formula and 2026 bend points", "u": "https://www.ssa.gov/oact/COLA/piaformula.html", "d": ""}, {"t": "SSA: program fact sheet", "u": "https://www.ssa.gov/OACT/FACTS/", "d": "$2,084 average; 88% of people 65+"}, {"t": "SSA: 2026 Trustees Report summary", "u": "https://www.ssa.gov/OACT/TRSUM/", "d": "2034 and 83%"}, {"t": "Center for Retirement Research: reliance by income", "u": "https://crr.bc.edu/heres-how-much-americans-rely-on-social-security-at-all-income-levels/", "d": "83% for the lowest fifth"}, {"t": "MercoPress: ILO on informal work in Peru and Ecuador", "u": "https://en.mercopress.com/2025/12/12/nearly-half-of-latin-america-hit-by-informality-ilo-warns", "d": "about 70%"}],title:'The backup plan: Social Security',live:true,
   text:ssText,
   links:[{t:'SSA: how your benefit is figured',u:'https://www.ssa.gov/oact/COLA/piaformula.html',d:'the 90%, 32%, 15% formula'},{t:'SSA: 2026 Trustees Report summary',u:'https://www.ssa.gov/OACT/TRSUM/',d:'the 2034 date'}],
   alt:'Every paycheck sends 6.2% to Social Security, and the employer adds 6.2%. In retirement it pays you back each month for life. The formula is tilted on purpose: it gives back a bigger share to people who earned less.',
   ui:[{type:'range',key:'aime',min:500,max:12000,step:100,val:2500,label:'Average monthly pay over a career',fmt:v=>'$'+v.toLocaleString('en-US'),stops:[{v:1200,l:'$1,200'},{v:5000,l:'$5,000'},{v:10000,l:'$10,000'}],on(S,v){S.v.seenA[v<2000?'lo':v>6000?'hi':'mid']=1;}},
     {type:'seg',key:'cut',val:'full',label:'In 2034',opts:[{v:'full',l:'Full benefits'},{v:'cut',l:'If Congress does nothing'}],on(S){S.v.seenCut=1;}}],
   todo:[{t:'Try a low and a high paycheck',ok:S=>S.v.seenA.lo&&S.v.seenA.hi},{t:'See what happens in 2034',ok:S=>!!S.v.seenCut},{t:'Tap each part of the formula',ok:S=>S.v.termsHit&&S.v.termsHit.a&&S.v.termsHit.b&&S.v.termsHit.c}],
   strip:{terms:[{k:'a',html:'90% × first $1,286',note:'The first $1,286 of average monthly pay is replaced at 90¢ per dollar.'},{k:'b',html:'32% × next $6,463',note:'Pay from $1,286 to $7,749 is replaced at 32¢ per dollar.'},{k:'c',html:'15% × the rest',note:'Pay above $7,749 is replaced at 15¢ per dollar. That is why higher earners get more dollars but a smaller share.'}],ops:['+','+'],hint:'monthly benefit at 67 = 90% × first $1,286 + 32% × next $6,463 + 15% × the rest (2026)'},
   enter(S){S.v.seenA={};},
   draw:ssDraw},
  {rail:'Layers',sources:[{"t": "CRS: plans offered at work, by pay", "u": "https://www.everycrsreport.com/files/2026-03-18_IF13185_da9327dc99d3cb83e7c6eefa3ea9e15a6a7eef50.html", "d": ""}, {"t": "NELP: who gets unemployment insurance, by state", "u": "https://www.nelp.org/insights-research/boosting-economic-resilience-seven-ways-states-can-support-more-workers-with-unemployment-insurance/", "d": "Kentucky under 9%, Minnesota near 59%"}, {"t": "RecordingLaw: Colorado unemployment amounts", "u": "https://www.recordinglaw.com/us-laws/unemployment-benefits/colorado-unemployment-benefits/", "d": "read with care; CDLE is the official source"}, {"t": "SSA: program fact sheet", "u": "https://www.ssa.gov/OACT/FACTS/", "d": "94% of workers covered"}, {"t": "ILO: 34.5% of over-65s with no income or pension", "u": "https://www.ilo.org/resource/news/ilo-345-cent-over-65s-have-no-income-latin-america-and-caribbean", "d": "Latin America and the Caribbean"}],title:'Layers of insulation',live:true,patience:60,
   text:layersText,
   alt:'Think of a trapeze with nets underneath. Some performers have several nets; some have one; some have none. A slip means something very different for each. The slip is the same. The nets are not.',
   ui:[{type:'seg',key:'shock',val:null,label:'The shock',opts:Object.keys(SHOCK).map(k=>({v:k,l:SHOCK[k].l})),on(S,v){S.v.shT=S.t;S.v.seenS[v]=1;}},
     {type:'button',label:'＋ Compare with my family (only you see it)',ghost:true,act(S){S.v.mine=1;},show:S=>!S.v.mine}],
   todo:[{t:'Try two different shocks',ok:S=>Object.keys(S.v.seenS).length>=2},{t:'Tap a layer to learn about it',ok:S=>S.v.sel!=null}],
   enter(S){S.v.seenS={};S.v.sel=null;S.v.myv=S.v.myv||{save:'n',fam:'n',health:'n',job:'n',ui:'n',ss:'n',comm:'n'};},
   click(S,x,y){const cols=S.v.mine?4:3,cw=Math.min(280,1120/cols),x0=(W-cw*cols)/2;const j=Math.floor((x-x0)/cw),i=Math.floor((y-100)/52);
     if(i<0||i>=LAYERS.length||j<0||j>=cols)return;S.v.sel=i;if(j===3){const k=LAYERS[i].k,o={n:'p',p:'y',y:'n'};S.v.myv[k]=o[S.v.myv[k]];}},
   draw:layersDraw},
  {rail:'What helps',sources:[{"t": "IRS: Saver’s Match", "u": "https://www.irs.gov/retirement-plans/savers-match", "d": ""}, {"t": "Colorado Treasury: SecureSavings", "u": "https://treasury.colorado.gov/colorado-securesavings-program", "d": ""}, {"t": "ILO: tax-financed pensions extend coverage", "u": "https://www.ilo.org/global/about-the-ilo/newsroom/news/WCMS_310210/lang--en/index.htm", "d": ""}],title:'What helps when money is tight',live:true,
   text:helpText,
   links:[{t:'IRS: Saver’s Match',u:'https://www.irs.gov/retirement-plans/savers-match',d:'who qualifies, starting 2027'},{t:'Colorado SecureSavings',u:'https://treasury.colorado.gov/colorado-securesavings-program',d:'the state’s payroll Roth IRA'},{t:'Where does a credit card payment go?',u:'../creditcard-story.html',d:'why 24% debt comes first'}],
   alt:'Programs like the Saver’s Match add money for people with lower incomes who save even a little. They don’t erase the gaps, but they make a small amount grow faster.',
   ui:[{type:'range',key:'mo',min:10,max:170,step:10,val:20,label:'You save each month',fmt:v=>'$'+v,stops:[{v:20,l:'$20'},{v:50,l:'$50'},{v:170,l:'$170'}],on(S){S.v.movedM=1;}},
     {type:'seg',key:'match',val:'on',label:'Saver’s Match',opts:[{v:'on',l:'With the match'},{v:'off',l:'Without'}],on(S){S.v.seenMatch=1;}}],
   todo:[{t:'Change the monthly amount',ok:S=>!!S.v.movedM},{t:'Compare with and without the match',ok:S=>!!S.v.seenMatch}],
   draw:helpDraw},
  {rail:'Tell it',title:'Now you tell the story',tell:true}
  ]});
})();

/* Raider FinanceLab story: "Does it trickle down? Think again."  Written Dec 1, 2026. Needs story-kit.js.
   A critical-thinking page on tax cuts at the top: which claims hold up, which don't, and which are hard to measure.
   Precise terms: "trickle-down" is mostly what critics call these policies; supporters say "supply-side." The page uses both
   and says whose word each is. No party labels: claims are labeled by what supporters or critics of the policy say.
   Sources (checked Dec 1, 2026) are listed in each step's "Check it yourself" list and in the About text.
   Step 7's economy is a model, labeled as one; every other number comes from a source. */
(function(){
'use strict';
const {clamp,lerp,ease,rr,txt,pill,arrow,ring}=Story.h;
const W=1200,H=560;
const C={ink:'#26262b',soft:'#5d5d66',rj:'#C11430',green:'#1f7a45',blue:'#2f6db5',gold:'#b26a00',gray:'#9aa1ab',purple:'#6d3fa8',paper:'#fbfaf7',water:'#2a6f97'};
const bg=ctx=>{ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);};
function wrap(ctx,s,x,y,w,lh,o){ctx.font=(o.w||500)+' '+(o.s||14)+'px "Segoe UI",system-ui,sans-serif';let line='',yy=y;
  s.split(' ').forEach(wd=>{const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>w&&line){txt(ctx,line,x,yy,o);line=wd;yy+=lh;}else line=t;});if(line)txt(ctx,line,x,yy,o);return yy;}
function card(ctx,x,y,w,h,col){ctx.fillStyle='#fff';rr(ctx,x,y,w,h,12);ctx.fill();ctx.strokeStyle=col||'#d5d9de';ctx.lineWidth=col?2:1.2;ctx.stroke();}
function stamp(ctx,s,x,y,col){ctx.save();ctx.font='800 15px "Segoe UI",system-ui,sans-serif';const w=ctx.measureText(s).width+22;
  ctx.strokeStyle=col;ctx.lineWidth=2.5;rr(ctx,x,y-17,w,26,6);ctx.stroke();txt(ctx,s,x+11,y+1,{s:15,w:800,c:col});ctx.restore();return w;}

/* ---------- the claims, checked one by one ---------- */
const TRUE=C.green,FALSE=C.rj,MIXED=C.gold;
const CL=[
 {k:'pay',who:'Supporters often say',t:'Tax cuts pay for themselves.',v:'False today',c:FALSE,m:'Known',sub:'True in theory only when rates are very high. The 2017 cuts added about $1.9 trillion to deficits, even after counting growth, and tax receipts came in close to CBO’s forecast.'},
 {k:'grow',who:'Supporters often say',t:'Cutting taxes at the top grows the whole economy.',v:'Weak evidence',c:MIXED,m:'Hard to pin down',sub:'Cuts aimed at the top show the smallest effects on jobs; cuts for most people show bigger ones.'},
 {k:'never',who:'Critics often say',t:'Tax cuts never help the economy.',v:'False',c:FALSE,m:'Well studied',sub:'Decades of studies find tax cuts raise output, at least for a while.'},
 {k:'raise',who:'Supporters said in 2017',t:'The corporate tax cut will give households a $4,000 raise.',v:'Doubtful',c:MIXED,m:'Well studied',sub:'Studies comparing firms that got bigger and smaller cuts find under $1,000 per worker, mostly at the top.'},
 {k:'noinv',who:'Critics often say',t:'The 2017 corporate cut did nothing for investment.',v:'False',c:FALSE,m:'Well studied',sub:'Firm comparisons find investment rose about 11%. A Congressional Research Service review argues even that may be too high.'},
 {k:'kansas',who:'Supporters said in 2012',t:'Kansas’s tax cuts will spark a boom.',v:'False',c:FALSE,m:'Hard to pin down',sub:'Kansas grew more slowly than the U.S. and its neighbors (known); how much the tax cuts caused that is still argued.'},
 {k:'who',who:'Critics often say',t:'The biggest dollar gains go to the top.',v:'True',c:TRUE,m:'Known',sub:'Who pays what is written into the law and tax returns.'}];
const CK=k=>CL.find(c=>c.k===k);
const MC={'Known':C.green,'Well studied':C.blue,'Hard to pin down':C.gold};
function claimBox(ctx,S,keys,x,y,w){keys.forEach((k,i)=>{const c=CK(k),seen=S.v.vd&&S.v.vd[k];const yy=y+i*84;
  card(ctx,x,yy,w,76,seen?c.c:null);txt(ctx,c.who,x+14,yy+20,{s:12,w:700,c:C.soft});wrap(ctx,'“'+c.t+'”',x+14,yy+44,w-28,19,{s:14.5,w:700,c:C.ink});
  if(seen){ctx.save();ctx.font='800 15px "Segoe UI",system-ui,sans-serif';const sw=ctx.measureText(c.v).width+22;ctx.restore();stamp(ctx,c.v,x+w-sw-12,yy+22,c.c);}});}

/* ---------- step 1: two names for one idea ---------- */
function namesDraw(ctx,S){bg(ctx);
  card(ctx,40,30,540,200,C.blue);txt(ctx,'What supporters call it: “supply-side”',62,64,{s:18,w:800,c:C.blue});
  let yy=wrap(ctx,'Lower tax rates on working, saving and investing mean people do more of each. More investment means more businesses, more jobs and higher pay for everyone. Supporters say no economist argues “give to the rich and it trickles down”; they say the point is rates, not people.',62,96,500,21,{s:15,c:C.ink});
  card(ctx,620,30,540,200,C.rj);txt(ctx,'What critics call it: “trickle-down”',642,64,{s:18,w:800,c:C.rj});
  wrap(ctx,'Cut taxes most for people at the top and wait for the benefits to drip down to everyone else. The humorist Will Rogers mocked the idea by that name in 1932. Critics say the drips are small and the top keeps most of the gain.',642,96,500,21,{s:15,c:C.ink});
  arrow(ctx,585,120,615,120,{c:C.soft,w:2});arrow(ctx,615,140,585,140,{c:C.soft,w:2});
  txt(ctx,'Same tax cuts. Two names. Which claims hold up?',600,276,{s:19,w:800,c:C.ink,a:'center'});
  // the claim board, verdicts hidden until each step
  const keys=CL.map(c=>c.k);keys.forEach((k,i)=>{const c=CK(k),seen=S.v.vd&&S.v.vd[k],x=40+(i%4)*285,y=310+Math.floor(i/4)*100;
    card(ctx,x,y,270,80,seen?c.c:null);txt(ctx,c.who,x+12,y+20,{s:11.5,w:700,c:C.soft});wrap(ctx,'“'+c.t+'”',x+12,y+40,246,17,{s:13.5,w:700,c:C.ink});
    if(seen)stamp(ctx,c.v,x+12,y+72-4,c.c);else txt(ctx,'?',x+250,y+24,{s:18,w:800,c:C.gray,a:'center'});});}

/* ---------- step 2: do tax cuts pay for themselves? ---------- */
// Revenue from a top tax rate t when top earners' reported income responds with elasticity e: R = t·(1−t)^(a·e), a = 1.5.
// Its peak is exactly the Diamond–Saez rate 1/(1 + a·e). Normalized so each curve's peak is 100.
const A=1.5,NOW=42.5;
const Rv=(t,e)=>t*Math.pow(1-t,A*e);
const peak=e=>1/(1+A*e);
function lafferDraw(ctx,S){bg(ctx);const e=S.v.e,t=S.v.rate/100,pk=peak(e),Rmax=Rv(pk,e);
  const X0=80,X1=690,Y0=470,Y1=90,X=v=>X0+v*(X1-X0),Y=r=>Y0-(r/Rmax)*(Y0-Y1);
  txt(ctx,'Revenue from the top tax rate (a model)',X0,50,{s:19,w:800,c:C.ink});
  ctx.strokeStyle='#c9ced4';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X0,Y1-10);ctx.lineTo(X0,Y0);ctx.lineTo(X1+10,Y0);ctx.stroke();
  for(let v=0;v<=100;v+=20){txt(ctx,v+'%',X(v/100),Y0+22,{s:12,c:C.soft,a:'center'});}
  txt(ctx,'Top tax rate →',X1,Y0+42,{s:13,w:700,c:C.soft,a:'right'});txt(ctx,'Revenue ↑',X0-8,Y1-18,{s:13,w:700,c:C.soft});
  ctx.strokeStyle=C.blue;ctx.lineWidth=3.5;ctx.beginPath();for(let v=0;v<=1.0001;v+=0.005){const px=X(v),py=Y(Rv(Math.min(v,0.999),e));v===0?ctx.moveTo(px,py):ctx.lineTo(px,py);}ctx.stroke();
  // today's rate and the peak
  ctx.setLineDash([5,5]);ctx.strokeStyle=C.soft;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(NOW/100),Y0);ctx.lineTo(X(NOW/100),Y1);ctx.stroke();ctx.setLineDash([]);
  txt(ctx,'42.5%: combined top rate in 2011',X(NOW/100)+6,Y1+4,{s:12,w:700,c:C.soft});
  ctx.fillStyle=C.green;ctx.beginPath();ctx.arc(X(pk),Y(Rmax),8,0,7);ctx.fill();txt(ctx,'Peak: '+(pk*100).toFixed(0)+'%',X(pk),Y(Rmax)-16,{s:15,w:800,c:C.green,a:'center'});
  ctx.fillStyle=C.rj;ctx.beginPath();ctx.arc(X(t),Y(Rv(t,e)),9,0,7);ctx.fill();ring(ctx,X(t),Y(Rv(t,e)),12,S.t);
  // right panel
  card(ctx,740,70,420,200);const below=NOW/100<pk;
  txt(ctx,'If the top rate is cut from 42.5%…',760,102,{s:16,w:800,c:C.ink});
  wrap(ctx,below?'…we are on the left side of the hill, so revenue falls. The cut does not pay for itself.':'…we are past the peak, so revenue could rise. The cut could pay for itself.',760,132,385,21,{s:15,w:700,c:below?C.rj:C.green});
  wrap(ctx,'Where the peak sits depends on how strongly top earners respond (the slider). Economists measure that differently, so they draw different hills.',760,196,385,20,{s:14,c:C.ink});
  card(ctx,740,290,420,200,C.gold);txt(ctx,'The 2017 tax law, 2018 to 2028 (CBO)',760,322,{s:16,w:800,c:C.gold});
  const bars=[['Cost as written',1.8,C.rj],['Paid back by growth',-0.6,C.green],['Extra interest',0.6,C.rj]];
  bars.forEach(([l,v,col],i)=>{const by=348+i*36;txt(ctx,l,760,by+16,{s:13.5,c:C.ink});ctx.fillStyle=col;const w=Math.abs(v)*90;ctx.fillRect(930,by,w,22);txt(ctx,(v<0?'−':'+')+'$'+Math.abs(v)+'T',936+w,by+16,{s:13,w:800,c:col});});
  txt(ctx,'Added to deficits: about $1.9 trillion',760,470,{s:15,w:800,c:C.ink});}

/* ---------- step 3: does it grow the whole economy? ---------- */
// x: where the finding sits from "no clear effect" (0) to "big boost" (1). kinds: which tax cuts it speaks to.
const STUDIES=[
 {n:'Romer & Romer (2010)',f:'All kinds of tax cuts, 1945–2007: a cut of 1% of GDP raised output about 3%. Other studies find 0.5% to 1%.',x:0.86,k:['all']},
 {n:'Mertens & Montiel Olea (2018)',f:'Cuts in tax rates raised GDP and lowered unemployment. Cuts for the top 1% helped in the short run and widened inequality.',x:0.66,k:['all','top']},
 {n:'Zidar (2019)',f:'U.S. states, 1980–2007: job growth came mostly from cuts for the bottom 90%. Cuts for the top 10% had small effects.',x:0.5,k:['top','most']},
 {n:'Hope & Limberg (2022)',f:'18 rich countries over 50 years: big cuts at the top showed no significant effect on growth or jobs. The top 1%’s share of income rose 0.8 points.',x:0.08,k:['top']},
 {n:'Economists poll (IGM, 2017)',f:'Asked if the 2017 law would make GDP substantially higher in 10 years: 1 of 42 agreed, about a third were unsure, over half disagreed.',x:0.2,k:['all','top']}];
function studiesDraw(ctx,S){bg(ctx);const kind=S.v.kind||'all';
  txt(ctx,'What did the studies find?',60,44,{s:19,w:800,c:C.ink});
  const X0=90,X1=1110,LY=92;ctx.strokeStyle='#c9ced4';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X0,LY);ctx.lineTo(X1,LY);ctx.stroke();
  txt(ctx,'No clear effect',X0,LY+30,{s:13,w:700,c:C.soft});txt(ctx,'Big boost',X1,LY+30,{s:13,w:700,c:C.soft,a:'right'});
  STUDIES.forEach((s,i)=>{const on=s.k.indexOf(kind)>=0,px=X0+s.x*(X1-X0);ctx.fillStyle=on?C.blue:'#d5d9de';ctx.beginPath();ctx.arc(px,LY,13,0,7);ctx.fill();txt(ctx,String(i+1),px,LY+5,{s:13,w:800,c:'#fff',a:'center'});
    const cx=40+(i%3)*380,cy=140+Math.floor(i/3)*200;card(ctx,cx,cy,360,182,on?C.blue:null);ctx.globalAlpha=on?1:0.4;
    txt(ctx,(i+1)+'  '+s.n,cx+16,cy+30,{s:15.5,w:800,c:C.blue});wrap(ctx,s.f,cx+16,cy+58,330,20,{s:14,c:C.ink});ctx.globalAlpha=1;
  });
  claimBox(ctx,S,['grow','never'],800,340,360);}

/* ---------- step 4: follow a corporate tax-cut dollar ---------- */
function dollarDraw(ctx,S){bg(ctx);const shown=S.picks.drop!=null,k=shown?ease(clamp((S.t-(S.v.dT||0))/2,0,1)):0;
  txt(ctx,'Follow $1 of income gains from the 2017 corporate tax cut',40,40,{s:19,w:800,c:C.ink});
  // the coin pours into two glasses
  ctx.fillStyle=C.gold;ctx.beginPath();ctx.arc(300,96,26,0,7);ctx.fill();txt(ctx,'$1',300,103,{s:18,w:800,c:'#fff',a:'center'});
  const glass=(x,w,frac,lab,n,col)=>{const gy=170,gh=200;ctx.strokeStyle=C.soft;ctx.lineWidth=2.5;ctx.strokeRect(x,gy,w,gh);ctx.fillStyle=C.water;ctx.globalAlpha=.85;ctx.fillRect(x+2,gy+gh-gh*frac*k,w-4,gh*frac*k);ctx.globalAlpha=1;
    txt(ctx,lab,x+w/2,gy+gh+26,{s:15,w:800,c:col,a:'center'});
    for(let i=0;i<n;i++){const px=x+6+(i%15)*((w-12)/15),py=gy+gh+40+Math.floor(i/15)*11;ctx.fillStyle=col;ctx.beginPath();ctx.arc(px+3,py,3.2,0,7);ctx.fill();}
    if(shown)txt(ctx,Math.round(frac*100*k)+'¢',x+w/2,gy+gh-gh*frac*k-10,{s:20,w:800,c:C.ink,a:'center'});};
  ctx.strokeStyle=C.water;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(300,122);ctx.lineTo(300,150);ctx.lineTo(150,165);ctx.moveTo(300,150);ctx.lineTo(430,165);ctx.stroke();
  glass(90,120,0.87,'Top 10% of earners',10,C.rj);glass(270,330,0.13,'Bottom 90% of earners',90,C.blue);
  if(shown&&k>0.95){txt(ctx,'Per person, the top 10% got about 60 times as much.',345,520,{s:15,w:800,c:C.ink,a:'center'});}
  // promised vs measured
  card(ctx,650,70,510,250,C.gold);txt(ctx,'Promised in 2017 vs. what studies found',672,102,{s:16,w:800,c:C.gold});
  const bx=672,max=9000,BW=250;[['Promised (White House, 2017)',4000,9000,C.gray],['Found (Chodorow-Reich, Zidar, Zwick, 2024)',750,750,C.blue]].forEach(([l,lo,hi,col],i)=>{const y=130+i*78;
    txt(ctx,l,bx,y+14,{s:13.5,w:700,c:C.ink});ctx.fillStyle=col;ctx.fillRect(bx,y+24,BW*lo/max,24);if(hi>lo){ctx.globalAlpha=.35;ctx.fillRect(bx+BW*lo/max,y+24,BW*(hi-lo)/max,24);ctx.globalAlpha=1;}
    txt(ctx,hi>lo?'$4,000–$9,000 per household':'under $1,000 per worker (about $750)',hi>lo?bx+BW+10:bx+BW*hi/max+8,y+42,{s:13.5,w:800,c:hi>lo?C.soft:col});});
  wrap(ctx,'The same study: investment rose about 11%, long-run GDP under 1% higher, corporate tax revenue fell 40%.',672,292-14,470,19,{s:13.5,c:C.ink});
  claimBox(ctx,S,['raise','noinv'],650,340,510);}

/* ---------- step 5: the Kansas experiment ---------- */
const KCARDS=[['What was promised','The governor called the 2012–13 cuts a shot of adrenaline for the state economy. Top income tax rate cut by almost 30%; many business owners’ profits taxed at zero.',C.blue],
 ['What defenders say','Oil, gas and farm prices fell at the same time, hurting Kansas for reasons that had nothing to do with taxes. And lawmakers did not cut spending enough to match.',C.gold],
 ['What one study found','Many owners relabeled pay as business profit to get the zero rate. The researchers found little sign of new real business activity.',C.purple],
 ['How it ended','In 2017 the legislature reversed most of the cuts, overriding the governor’s veto, after budget shortfalls and cuts to roads and schools.',C.rj]];
function kansasDraw(ctx,S){bg(ctx);txt(ctx,'Kansas, 2012 to 2017: a real experiment',40,40,{s:19,w:800,c:C.ink});
  const grp=[['Private-sector jobs, Dec 2012 – May 2017',4.2,9.4],['Economy (GDP), end of 2012 – early 2016',4.8,11.9]];
  grp.forEach(([l,ks,us],i)=>{const y=80+i*130;txt(ctx,l,40,y+14,{s:14,w:700,c:C.ink});
    [['Kansas',ks,C.rj],['United States',us,C.blue]].forEach(([n,v,col],j)=>{const by=y+28+j*40;txt(ctx,n,40,by+18,{s:13.5,c:C.soft});ctx.fillStyle=col;ctx.fillRect(160,by,v*30,28);txt(ctx,'+'+v+'%',168+v*30,by+20,{s:15,w:800,c:col});});});
  txt(ctx,'Numbers from CBPP, a think tank that opposed the cuts. Check them.',40,360,{s:12.5,c:C.soft});
  KCARDS.forEach(([t,b,col],i)=>{const x=620,y=70+i*112,on=S.v.kc[i];card(ctx,x,y,540,100,on?col:null);txt(ctx,t,x+18,y+28,{s:16,w:800,c:col});
    if(on)wrap(ctx,b,x+18,y+52,505,19,{s:14,c:C.ink});else txt(ctx,'Tap to open',x+18,y+60,{s:14,c:C.soft});});
  claimBox(ctx,S,['kansas'],40,390,540);}

/* ---------- step 6: who gets the dollars? ---------- */
function whoDraw(ctx,S){bg(ctx);const pct=S.v.unit==='pct';
  txt(ctx,'The 2025 tax-and-spending law: change each year, 2026–2034 (CBO)',40,40,{s:18,w:800,c:C.ink});
  const rows=[['Poorest 10% of households',-1200,-3.1],['Richest 10% of households',13600,2.7]],mid=240;
  ctx.strokeStyle=C.soft;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(mid,74);ctx.lineTo(mid,250);ctx.stroke();
  rows.forEach(([l,d,p],i)=>{const y=80+i*86,v=pct?p:d,sc=pct?60:0.02,w=Math.abs(v)*sc,col=v<0?C.rj:C.green;
    txt(ctx,l+': '+(pct?(v>0?'+':'−')+Math.abs(v)+'% of income':(v>0?'+':'−')+'$'+Math.abs(v).toLocaleString('en-US')+' a year'),40,y+16,{s:15,w:800,c:col});
    ctx.fillStyle=col;ctx.fillRect(v<0?mid-w:mid,y+28,w,30);});
  wrap(ctx,'The middle gains a little, about 1% of income. The poorest lose mostly because of cuts to Medicaid and food aid; the richest gain mostly from tax cuts.',40,286,560,20,{s:14,c:C.ink});
  wrap(ctx,'Supporters (White House, 2025) say extending the 2017 cuts will raise long-run GDP 2.6–3.2% and pay $2,100–$3,300 a year per worker.',40,352,560,20,{s:14,c:C.blue});
  claimBox(ctx,S,['who'],40,410,560);
  card(ctx,640,70,520,440,C.purple);txt(ctx,'Judge it by whom it reaches',660,102,{s:17,w:800,c:C.purple});
  let yy=136;['Pope Francis (2013) criticized “trickle-down theories” that assume a free market’s growth will by itself bring justice for the poor (Evangelii Gaudium 54).',
   'Pope Leo XIV (2025) warned against waiting for a free market to solve poverty on its own, where the poor get only what drips down (Dilexi Te).',
   'St. John Paul II (1991) affirmed a market economy, business and profit, when they work inside strong laws that serve the whole person (Centesimus Annus 42).',
   'Catholic free-market thinkers answer that markets have lifted hundreds of millions out of poverty. The Church gives principles, not a tax rate.']
   .forEach(n=>{yy=wrap(ctx,n,660,yy,480,19,{s:14,c:C.ink})+30;});}

/* ---------- step 7: is it hard to measure? ---------- */
// A model economy, not data: 12 years, the tax cut starts after year 6. The twin is the same economy without the cut.
function series(S){const E=S.v.eff/100,rec=S.v.rec==='on',boom=S.v.boom==='on';const g=[],gt=[];
  for(let y=1;y<=12;y++){let base=0.02;if(rec&&(y===7||y===8))base-=0.04;if(boom&&y>=9&&y<=11)base+=0.025;gt.push(base);g.push(base+(y>6?E:0));}
  const lv=a=>{let v=100;return [100].concat(a.map(x=>v*=1+x));};return {g,gt,L:lv(g),Lt:lv(gt)};}
function measureDraw(ctx,S){bg(ctx);const s=series(S),twin=S.v.twin==='on';
  const X0=70,X1=680,Y0=440,Y1=90,all=s.L.concat(s.Lt),mn=Math.min(...all)-2,mx=Math.max(...all)+2,X=i=>X0+i*(X1-X0)/12,Y=v=>Y0-(v-mn)/(mx-mn)*(Y0-Y1);
  txt(ctx,'A model economy (not real data)',X0,48,{s:19,w:800,c:C.ink});
  ctx.fillStyle='#eef1f4';ctx.fillRect(X(6),Y1-10,X(12)-X(6),Y0-Y1+10);txt(ctx,'Tax cut in effect',X(9),Y1+8,{s:13,w:700,c:C.soft,a:'center'});
  ctx.strokeStyle='#c9ced4';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X0,Y1-10);ctx.lineTo(X0,Y0);ctx.lineTo(X1,Y0);ctx.stroke();
  for(let i=0;i<=12;i+=2)txt(ctx,'yr '+i,X(i),Y0+20,{s:12,c:C.soft,a:'center'});
  if(twin){ctx.setLineDash([7,6]);ctx.strokeStyle=C.gray;ctx.lineWidth=3;ctx.beginPath();s.Lt.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));ctx.stroke();ctx.setLineDash([]);
}
  ctx.strokeStyle=C.rj;ctx.lineWidth=4;ctx.beginPath();s.L.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));ctx.stroke();
  ctx.fillStyle=C.rj;ctx.fillRect(X0+14,Y1+2,26,4);txt(ctx,'What you see',X0+48,Y1+8,{s:13,w:700,c:C.rj});
  if(twin){ctx.setLineDash([7,6]);ctx.strokeStyle=C.gray;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X0+14,Y1+26);ctx.lineTo(X0+40,Y1+26);ctx.stroke();ctx.setLineDash([]);txt(ctx,'Twin with no tax cut',X0+48,Y1+30,{s:13,w:700,c:C.soft});}
  const avg=a=>a.reduce((p,q)=>p+q,0)/a.length,ba=(avg(s.g.slice(6))-avg(s.g.slice(0,6)))*100,tw=avg(s.g.slice(6).map((x,i)=>x-s.gt[6+i]))*100;
  const f=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(2)+' pts a year';
  card(ctx,720,70,440,190);txt(ctx,'What was the tax cut’s effect on growth?',740,100,{s:16,w:800,c:C.ink});
  txt(ctx,'Before vs. after:',740,138,{s:15,w:700,c:C.ink});txt(ctx,f(ba),1140,138,{s:15,w:800,c:Math.abs(ba-S.v.eff)<0.01?C.green:C.rj,a:'right'});
  txt(ctx,'Compared with the twin:',740,170,{s:15,w:700,c:C.ink});txt(ctx,twin?f(tw):'hidden',1140,170,{s:15,w:800,c:twin?C.green:C.gray,a:'right'});
  txt(ctx,'True effect (you set it):',740,202,{s:15,w:700,c:C.soft});txt(ctx,f(S.v.eff),1140,202,{s:15,w:800,c:C.soft,a:'right'});
  wrap(ctx,'In real life no one sees the twin or the true effect.',740,236,400,19,{s:13.5,w:700,c:C.rj});
  card(ctx,720,280,440,230,C.blue);txt(ctx,'How economists find a twin',740,310,{s:16,w:800,c:C.blue});
  let yy=340;['Neighbor states (Kansas vs. its neighbors)','Similar firms that got bigger or smaller cuts (2017)','Similar countries that did or didn’t cut (Hope & Limberg)','Reading why each law passed, to skip cuts made because a slump was coming (Romer & Romer)']
   .forEach(n=>{ctx.fillStyle=C.blue;ctx.beginPath();ctx.arc(746,yy-5,3.5,0,7);ctx.fill();yy=wrap(ctx,n,758,yy,385,19,{s:14,c:C.ink})+26;});}

/* ---------- step 8: the scorecard ---------- */
function boardDraw(ctx,S){bg(ctx);txt(ctx,'What is true, what is false, and what is hard to know',40,40,{s:19,w:800,c:C.ink});
  CL.forEach((c,i)=>{const y=62+i*68;card(ctx,40,y,1120,60,c.c);txt(ctx,c.who,58,y+20,{s:12,w:700,c:C.soft});txt(ctx,'“'+c.t+'”',58,y+43,{s:15,w:700,c:C.ink});
    stamp(ctx,c.v,600,y+32,c.c);const mc=MC[c.m];pill(ctx,c.m,1090,y+30,{s:12,bg:'#fff',bd:mc,c:mc});
    if(S.v.open8===i)wrap(ctx,c.sub,760,y+24,250,16,{s:12.5,c:C.ink});});
  txt(ctx,'Tap a claim to see why.',40,548,{s:13,c:C.soft});
  [['Known','counted directly',420],['Well studied','a fair twin was found',610],['Hard to pin down','no good twin',870]].forEach(([k,d,lx])=>{ctx.fillStyle=MC[k];ctx.beginPath();ctx.arc(lx,544,5,0,7);ctx.fill();txt(ctx,k+': '+d,lx+10,548,{s:12.5,c:C.soft});});}

/* ---------- tell it ---------- */
const fr=fn=>ctx=>{ctx.save();ctx.beginPath();ctx.rect(0,0,300,193.3);ctx.clip();ctx.fillStyle='#f4f6f8';ctx.fillRect(0,0,300,194);fn(ctx);ctx.restore();};
const FRAMES=[
 {label:'Supporters say “supply-side”; critics say “trickle-down”',draw:fr(ctx=>{ctx.fillStyle=C.blue;ctx.fillRect(20,40,120,110);ctx.fillStyle=C.rj;ctx.fillRect(160,40,120,110);})},
 {label:'Cuts pay for themselves only past the top of the hill',draw:fr(ctx=>{ctx.strokeStyle=C.blue;ctx.lineWidth=4;ctx.beginPath();for(let v=0;v<=1;v+=0.02){const x=20+v*260,y=170-140*Rv(Math.min(v,.99),.25)/Rv(peak(.25),.25);v?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();})},
 {label:'Cuts aimed at the top show the smallest effects on jobs',draw:fr(ctx=>{[[40,.1],[110,.5],[180,.66],[250,.86]].forEach(([x,v])=>{ctx.fillStyle=C.blue;ctx.fillRect(x-14,170-140*v,28,140*v);});})},
 {label:'Of $1 of gains, about 13¢ reached the bottom 90%',draw:fr(ctx=>{ctx.fillStyle=C.water;ctx.fillRect(40,40,60,130);ctx.fillRect(140,150,140,20);})},
 {label:'Kansas lagged its neighbors and reversed the cuts',draw:fr(ctx=>{ctx.fillStyle=C.rj;ctx.fillRect(30,60,4.2*20,40);ctx.fillStyle=C.blue;ctx.fillRect(30,120,9.4*20,40);})},
 {label:'Without a twin, before-and-after can fool you',draw:fr(ctx=>{ctx.strokeStyle=C.rj;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(20,150);ctx.lineTo(150,110);ctx.lineTo(280,60);ctx.stroke();ctx.setLineDash([6,5]);ctx.strokeStyle=C.gray;ctx.beginPath();ctx.moveTo(150,110);ctx.lineTo(280,75);ctx.stroke();ctx.setLineDash([]);})}];

const SRC={
 sowell:{t:'Thomas Sowell (Hoover Institution): “Trickle Down” Theory and “Tax Cuts for the Rich”',u:'https://www.hoover.org/sites/default/files/uploads/documents/Sowell_TrickleDown_FINAL.pdf',d:'the supporters’ objection to the name'},
 wiki:{t:'Wikipedia: Trickle-down economics',u:'https://en.wikipedia.org/wiki/Trickle-down_economics',d:'history of the phrase, Will Rogers 1932; read with care and follow its footnotes'},
 tfgrowth:{t:'Tax Foundation: What is the evidence on taxes and growth?',u:'https://taxfoundation.org/research/all/federal/what-evidence-taxes-and-growth/',d:'the supply-side case'},
 tflaffer:{t:'Tax Foundation: estimates of the Laffer curve’s peak',u:'https://taxfoundation.org/blog/laffer-curve-revenue-maximizing-tax-rate/',d:'peaks from 48% to 73%; Diamond & Saez 73%'},
 stlfed:{t:'St. Louis Fed: Higher taxes for top earners: can they increase revenue?',u:'https://www.stlouisfed.org/publications/regional-economist/october-2013/higher-taxes-for-top-earners-can-they-really-increase-revenue',d:'the Laffer curve, explained'},
 mertens:{t:'NBER: Mertens & Montiel Olea, Marginal Tax Rates and Income',u:'https://nber.org/papers/w19171',d:'short-run response about 1.2; rate cuts raise GDP'},
 catom:{t:'Cato research brief by Mertens: short-run vs. other estimates',u:'https://www.cato.org/publications/research-briefs-economic-policy/marginal-tax-rates-income-new-time-series-evidence',d:'tax-return studies find modest responses'},
 tpc:{t:'Tax Policy Center: how the 2017 law affected output',u:'https://www.taxpolicycenter.org/briefing-book/how-might-tax-cuts-and-jobs-act-affect-economic-output',d:'COVID means long-run effects may never be disentangled'},
 gale:{t:'Brookings: Searching for supply-side effects of the 2017 law',u:'https://www.brookings.edu/articles/searching-for-supply-side-effects-of-the-tax-cuts-and-jobs-act',d:'tariffs, oil and interest rates moved at the same time'},
 crs:{t:'Congressional Research Service: Economic Effects of the Tax Cuts and Jobs Act (2025)',u:'https://www.everycrsreport.com/reports/R48485.html',d:'a skeptical review of the firm studies'},
 cbo17:{t:'CBO: effects of the 2017 tax law on revenues',u:'https://www.cbo.gov/publication/55743',d:'$1.9 trillion, including growth and interest'},
 cbo17b:{t:'House Budget Committee minority staff: CBO’s April 2018 table',u:'https://democrats-budget.house.gov/publications/report/us-fiscal-outlook-much-worse-after-republican-tax-scam',d:'the $1.8T / −$0.6T / +$0.6T breakdown; partisan headline, CBO numbers'},
 romer:{t:'NBER Digest: Romer & Romer, tax changes and GDP',u:'https://www.nber.org/digest/mar08/tax-increases-reduce-gdp',d:'about 2–3% of GDP per 1% of GDP in taxes'},
 cborange:{t:'CBO working paper: estimates range from 0.5% to 3%',u:'https://www.cbo.gov/sites/default/files/114th-congress-2015-2016/workingpaper/51824-Working_Paper_2016_03.pdf',d:'page 1'},
 zidar:{t:'NBER: Zidar, Tax Cuts for Whom?',u:'https://www.nber.org/papers/w21035',d:'Journal of Political Economy, 2019'},
 hope:{t:'LSE: Hope & Limberg, major tax cuts for the rich',u:'https://www.lse.ac.uk/News/Latest-news-from-LSE/2020/L-December/Tax-cuts-for-the-rich',d:'18 countries, 50 years; +0.8 points for the top 1%'},
 igm:{t:'The Fiscal Times: IGM economists poll on the 2017 law',u:'https://cdn.thefiscaltimes.com/node/211829',d:'1 of 42 agreed'},
 ccz:{t:'NBER: Chodorow-Reich, Zidar & Zwick, Lessons from the Biggest Business Tax Cut',u:'https://www.nber.org/papers/w32672',d:'investment +11%, pay under $1,000, revenue −40%'},
 kdlm:{t:'Kennedy, Dobridge, Landefeld & Mortenson (2026): Corporate Tax Cuts, Firm Growth, and Workers’ Earnings',u:'https://patrick-kennedy.github.io/files/KDLM_TCJA_2026.pdf',d:'87% to the top 10%; bottom 90% of workers in a firm saw no change'},
 aea:{t:'American Economic Association: chart of the same study',u:'https://www.aeaweb.org/research/chart/corporate-tax-growth-earnings',d:''},
 cea17:{t:'White House CEA (2017): Tax Reform and Wages',u:'https://trumpwhitehouse.archives.gov/sites/whitehouse.gov/files/documents/Tax%20Reform%20and%20Wages.pdf',d:'the $4,000–$9,000 estimate'},
 tfwages:{t:'Tax Foundation: Do corporate tax cuts boost workers’ wages?',u:'https://taxfoundation.org/blog/corporate-tax-cuts-worker-wages/',d:'the other side: long-run gains'},
 cea25:{t:'White House CEA (2025): extending the 2017 tax cuts',u:'https://www.whitehouse.gov/research/2025/04/the-economic-impact-of-extending-expiring-provisions-of-the-tax-cuts-and-jobs-act/',d:'supporters’ estimates and their reading of 2018–19'},
 cbpp:{t:'CBPP: Kansas and supply-side tax cuts',u:'https://www.cbpp.org/research/state-budget-and-tax/kansas-provides-compelling-evidence-of-failure-of-supply-side-tax-cuts',d:'job numbers; CBPP opposed the cuts'},
 cbppgdp:{t:'CBPP: Kansas GDP vs. the U.S.',u:'https://www.cbpp.org/research/federal-tax/kansas-tax-cut-experience-refutes-economic-growth-predictions-of-trump-tax-advisors',d:'4.8% vs. 11.9%'},
 cato:{t:'Cato Institute: The real lessons of the Kansas experiment',u:'https://cato.org/commentary/real-lessons-kansas-experiment',d:'defenders: farm and energy slump'},
 debacker:{t:'Journal of Public Economics: DeBacker et al. (2019), Kansas pass-through study',u:'https://econpapers.repec.org/RePEc:eee:pubeco:v:174:y:2019:i:c:p:53-75',d:'relabeling, little new activity'},
 brook:{t:'Brookings: The Kansas tax cut experiment',u:'https://www.brookings.edu/articles/the-kansas-tax-cut-experiment',d:''},
 ey:{t:'EY: Kansas repeals the pass-through exemption over the veto (2017)',u:'https://taxnews.ey.com/news/2017-0927',d:''},
 cbo25:{t:'CBO: how the 2025 law affects households (interactive)',u:'https://www.cbo.gov/interactive/2025-reconciliation-act',d:''},
 nbc25:{t:'NBC News (via Yahoo): CBO, −$1,200 for the poorest 10%, +$13,600 for the richest 10%',u:'https://www.yahoo.com/news/articles/trumps-tax-law-mostly-benefit-195538952.html',d:''},
 tr25:{t:'Thomson Reuters: CBO, −3.1% of income for the lowest 10%',u:'https://tax.thomsonreuters.com/news/cbo-analyzes-distributional-effects-of-budget-act/',d:''},
 eg:{t:'Vatican: Pope Francis, Evangelii Gaudium (2013)',u:'https://www.vatican.va/content/francesco/en/apost_exhortations/documents/papa-francesco_esortazione-ap_20131124_evangelii-gaudium.html',d:'paragraph 54'},
 dt:{t:'Vatican: Pope Leo XIV, Dilexi Te (2025)',u:'https://www.vatican.va/content/leo-xiv/en/apost_exhortations/documents/20251004-dilexi-te.html',d:'on love for the poor'},
 ca:{t:'Vatican: St. John Paul II, Centesimus Annus (1991)',u:'https://www.vatican.va/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_01051991_centesimus-annus.html',d:'paragraph 42'},
 acton:{t:'Acton Institute: a free-market Catholic response to Evangelii Gaudium',u:'https://blog.acton.org/archives/63151-economic-moralism-clases-reality.html',d:'the other side'}};
const src=(...k)=>k.map(x=>SRC[x]);
const mark=(...k)=>S=>{S.v.vd=S.v.vd||{};k.forEach(x=>S.v.vd[x]=1);};

Story.start({
  id:'trickle',title:'Does it trickle down? Think again',W,H,labHref:'../index.html',endLabel:'Back to FinanceLab',
  about:'<p><b>What this page does.</b> It takes seven claims people make about tax cuts at the top, from supporters and from critics, and checks each one against the evidence. Some hold up and some don’t. Each is also tagged known, well studied or hard to pin down; step 7 shows why.</p><p><b>Sources (checked Dec 1, 2026).</b> Every number has a “Check it yourself” link under its step. Main sources: CBO (2017 and 2025 laws); Chodorow-Reich, Zidar and Zwick (Journal of Economic Perspectives, 2024); Kennedy, Dobridge, Landefeld and Mortenson (2026); Romer and Romer (American Economic Review, 2010); Mertens and Montiel Olea (Quarterly Journal of Economics, 2018); Zidar (Journal of Political Economy, 2019); Hope and Limberg (Socio-Economic Review, 2022); DeBacker and others (Journal of Public Economics, 2019); the IGM Forum poll (2017); the White House Council of Economic Advisers (2017, 2025); CBPP, Cato, Brookings and the Tax Foundation for the arguments on each side; the Vatican for Church documents.</p><p><b>What is simplified.</b> Step 2 uses the simplest Laffer curve with the Diamond–Saez peak formula, 1 ÷ (1 + 1.5 × response). The 42.5% combined top rate is Diamond and Saez’s 2011 figure. Step 4’s 60× is our arithmetic: 87¢ shared by 10% of people vs. 13¢ shared by 90%. Step 7’s economy is invented to show a method; it is not data. Think tanks on both sides are named so you can weigh who is speaking.</p>',
  tell:{frames:FRAMES,terms:['supply-side|trickle-down|name','Laffer|peak|pay for','study|jobs|top','corporate|13¢|investment','Kansas|neighbors|reversed','twin|measure|before'],
    nudge:'For each picture ask: which claim is this, and what does the evidence say?',done:'<b>That is the story.</b> Now tell it in your own words.',
    prompt:'A friend says, “Tax cuts for the rich trickle down to everyone.” Another says, “Tax cuts never help anybody but the rich.” Answer both with what you saw: which parts are true, which are false, and which are hard to know, with at least two numbers. Use “because” and “so”.',placeholder:'Part of that is true because… but… so… It is hard to measure because…'},
  chapters:[
  {rail:'Two names',sources:src('sowell','wiki','tfgrowth'),title:'One idea, two names',live:true,
   predict:{key:'start',q:'Economists have studied tax cuts for top earners for more than 50 years. What do you think they found?',opts:['They clearly grow the economy for everyone','They clearly do nothing for the economy','Some claims hold up, some don’t, and some are hard to measure','They always pay for themselves'],right:2,grade:true,after:i=>i===2?'Right. Now check the claims one at a time.':'Let’s check the claims one at a time.'},
   text(S){return S.picks.start==null?'<p class="why">You’ll hear both of these names. Before you pick a side, look at what each side actually claims.</p>':'<p>Supporters call these policies <b>supply-side</b>: lower rates on work and investment mean more of both. Critics call them <b>trickle-down</b>: help the top and wait for drips. The name you use already takes a side.</p><p>Below are <b>seven claims</b>, four you’ll hear from supporters and three from critics. Each step checks one or two. The stamps fill in as you go.</p>';},
   alt:'Think of two fans describing the same referee call. One says “great defense,” the other says “a foul.” Same play, different words. So skip the labels and watch the replay: what happened, and how do we know?',
   draw:namesDraw},
  {rail:'Pays for itself?',sources:src('tflaffer','stlfed','mertens','catom','cbo17','cbo17b'),title:'“Tax cuts pay for themselves.”',live:true,
   text(S){const pk=peak(S.v.e)*100;return '<p>At a 0% tax rate the government collects nothing. At 100% nobody bothers to earn, so it collects nothing again. Somewhere in between, revenue peaks. That hill is the <b>Laffer curve</b>, and the idea is sound.</p><p>The fight is about <b>where the peak is</b>. If top earners barely change what they report when rates change (low response), the peak is high: '+(peak(0.25)*100).toFixed(0)+'% at 0.25. If they respond strongly, it is low. Right now the slider puts it at <b>'+pk.toFixed(0)+'%</b>.</p>'+(S.v.e>=0.8?'<p class="why">Careful: 1.2 is a short-run number. Much of a quick response is people shifting <i>when</i> they report income. Studies of tax returns over longer periods usually find smaller responses.</p>':'')+'<p>What happened in 2017: CBO found growth paid back about a third of the cost. The rest, about <b>$1.9 trillion</b>, was added to deficits.</p>';},
   alt:'Picture a pizza shop. Charge $0 and you earn nothing; charge $500 and no one buys. The best price is somewhere in between. Supporters and critics agree on that. They disagree about whether today’s tax rate is past the best price or below it.',
   ui:[{type:'range',key:'e',min:0.1,max:1.5,step:0.05,val:0.25,label:'How strongly top earners respond',fmt:v=>v.toFixed(2),stops:[{v:0.25,l:'0.25 (Diamond & Saez)'},{v:1.2,l:'1.2 (Mertens, short run)'}],on(S,v){if(Math.abs(v-0.25)<0.01)S.v.lo=1;if(v>=1.15)S.v.hi=1;}},
     {type:'range',key:'rate',min:0,max:95,step:0.5,val:42.5,label:'Top tax rate',fmt:v=>v+'%'}],
   todo:[{t:'Try a response of 0.25',ok:S=>!!S.v.lo},{t:'Try a response of 1.2',ok:S=>!!S.v.hi}],
   strip:{terms:[{k:'p',html:'peak rate = 1 ÷ (1 + 1.5 × response)',note:'Response 0.25: 1 ÷ 1.375 ≈ 73%. Response 1.2: 1 ÷ 2.8 ≈ 36%. The 1.5 describes how incomes are spread at the very top.'}],ops:[],hint:'Bigger response → lower peak'},
   enter:mark('pay'),draw:lafferDraw},
  {rail:'Grows it all?',sources:src('romer','cborange','mertens','zidar','hope','igm'),title:'“It grows the whole economy.” “It never helps.”',live:true,
   predict:{key:'zid',q:'One study compared tax cuts of the same size: one for the top 10% of earners, one for the bottom 90%. Which added more jobs?',opts:['The cut for the top 10%','The cut for the bottom 90%','About the same'],right:1,grade:true,after:i=>i===1?'Right.':'Look at the Zidar card.'},
   text(S){return S.picks.zid==null?'<p class="why">Two opposite claims. Both can’t be fully right.</p>':'<p>Switch between the kinds of tax cut. Studies of <b>tax cuts in general</b> often find they raise output, at least for a while. That knocks out “tax cuts never help.”</p><p>But studies of <b>cuts aimed at the top</b> find small effects on jobs and growth, and a bigger share of income for the top. Cuts for <b>most people</b> show bigger job effects, likely because people with less money spend more of each new dollar.</p>';},
   alt:'Imagine giving $1,000 to one family that already has plenty, or $100 each to ten families who are stretched. The ten families are more likely to spend it right away at local stores, which keeps people working. That is one reason cuts for most people may add more jobs.',
   ui:[{type:'seg',key:'kind',val:'all',label:'Which tax cuts?',opts:[{v:'all',l:'In general'},{v:'top',l:'At the top'},{v:'most',l:'For most people'}],on(S,v){S.v.seenK[v]=1;}}],
   todo:[{t:'Look at all three kinds',ok:S=>S.v.seenK.all&&S.v.seenK.top&&S.v.seenK.most}],
   enter(S){S.v.seenK=S.v.seenK||{};S.v.seenK[S.v.kind||'all']=1;},tick(S){if(S.picks.zid!=null)mark('grow','never')(S);},draw:studiesDraw},
  {rail:'A raise?',sources:src('ccz','kdlm','aea','cea17','tfwages','cea25'),title:'“A $4,000 raise.” “It did nothing.”',live:true,
   predict:{key:'drop',q:'For each $1 of income gains from the 2017 corporate tax cut, how much reached the bottom 90% of earners?',opts:['About 87¢','About 50¢','About 13¢','Nothing'],right:2,grade:true,after:i=>i===2?'Right. Watch it pour.':'Watch it pour.'},
   text(S){return S.picks.drop==null?'<p class="why">In 2017 the corporate tax rate fell from 35% to 21%. Where did the money go?</p>':'<p>Investment did rise, about <b>11%</b>, so “it did nothing” is false. Pay rose too, but by <b>under $1,000</b> per worker in the long run, far from the promised $4,000 to $9,000.</p><p>Inside firms, pay for the bottom 90% of workers didn’t change; gains went to the top 10%, executives and owners. About <b>87¢</b> of each dollar reached the top 10% of earners and <b>13¢</b> the other 90%.</p><p class="why">Supporters (White House, 2025) read 2018–19 differently: real GDP 2.5% above CBO’s earlier forecast by 2019 and real wages up $4,992. Studies that compare similar firms find much less. Ask which method has a fair twin (step 7).</p>';},
   alt:'Split a pizza so that one person gets 87% of it and nine people share the other 13%. Each of the nine gets about 1.4%; the one person gets 87%. That is roughly 60 times as much each.',
   tick(S){if(S.picks.drop!=null&&!S.v.dD){S.v.dD=1;S.v.dT=S.t;mark('raise','noinv')(S);}},
   draw:dollarDraw},
  {rail:'Kansas',sources:src('cbpp','cbppgdp','cato','debacker','brook','ey'),title:'“Kansas will boom.”',live:true,
   text(S){return '<p>In 2012 Kansas cut income taxes deeply. Its governor called it a “real live experiment.” Few tax experiments are this clean: one state, big cuts, neighbors to compare.</p><p>Kansas grew <b>more slowly</b> than the U.S. and most of its neighbors, revenue fell, and in 2017 lawmakers reversed most of it. Tap each card. Defenders point to an oil and farm slump; one study found owners mostly <b>relabeled</b> pay as profit rather than building more.</p>';},
   alt:'If a team changes coaches and has a losing season, was it the coach? Maybe the star player got hurt the same year. That’s what defenders say about Kansas: oil and farm prices fell too. Critics answer that neighbors with the same slump did better.',
   todo:[{t:'Open all four cards',ok:S=>Object.keys(S.v.kc).length>=4}],
   enter(S){S.v.kc=S.v.kc||{};mark('kansas')(S);},
   click(S,x,y){if(x>620&&x<1160){const i=Math.floor((y-70)/112);if(i>=0&&i<4&&(y-70)%112<100)S.v.kc[i]=1;}},
   draw:kansasDraw},
  {rail:'Who gets it',sources:src('cbo25','nbc25','tr25','cea25','eg','dt','ca','acton'),title:'“The biggest gains go to the top.”',live:true,
   text(S){return '<p>This one is <b>easy to measure</b>: the law says who pays what. CBO found the 2025 tax-and-spending law gives the richest tenth about <b>$13,600 a year</b>, while the poorest tenth lose about <b>$1,200</b>, mostly from cuts to Medicaid and food aid.</p><p>Switch to percent. Dollars and percents tell different stories: $1,200 is 3.1% of a poor household’s income; $13,600 is 2.7% of a rich one’s.</p><p class="why">Catholic teaching asks a different question from “does the economy grow?”: whom does it reach? Read the voices on the right, from both directions.</p>';},
   alt:'Losing $1,200 out of about $39,000 is like losing a month of groceries. Gaining $13,600 out of about $500,000 is a nice vacation. Percent tells you how much each family feels it.',
   ui:[{type:'seg',key:'unit',val:'usd',label:'Show',opts:[{v:'usd',l:'Dollars'},{v:'pct',l:'Percent of income'}],on(S,v){S.v.seenU[v]=1;}}],
   todo:[{t:'Look at both dollars and percent',ok:S=>S.v.seenU.usd&&S.v.seenU.pct}],
   enter(S){S.v.seenU=S.v.seenU||{};S.v.seenU[S.v.unit||'usd']=1;mark('who')(S);},draw:whoDraw},
  {rail:'Hard to measure?',sources:src('tpc','gale','crs','ccz','romer','debacker'),title:'Is it hard to measure? Yes, and here is why',live:true,
   text(S){return '<p>Some things are <b>known</b>: who got the cut, and how much tax came in. Those are counted on tax returns.</p><p>The hard part is the <b>twin</b>: the same country in the same years without the tax cut. It never exists. Turn on a recession that hits the year after the cut: “before vs. after” blames the tax cut for the slump. Turn on an oil boom: it credits the tax cut. The twin comparison stays right every time.</p><p>When researchers find a fair twin, a result is <b>well studied</b>. After 2017, firms that got bigger cuts invested more than similar firms that got smaller ones. For the <b>whole economy</b> there is no twin, and 2018–19 also brought tariffs, interest-rate hikes and oil-price swings. Then COVID hit in 2020, so there are only two clean years. The long-run effect on growth will probably never be pinned down.</p><p>Other traps: lawmakers often cut taxes <i>because</i> a slump is coming; effects take years; and people can relabel income without doing more work (Kansas).</p>';},
   alt:'Did the new coach help? You can’t replay the season without him. So you compare with teams that were similar last year but didn’t change coaches. Economists do the same with states, firms and countries.',
   ui:[{type:'range',key:'eff',min:-0.5,max:1.5,step:0.05,val:0.3,label:'True effect of the cut (only the model knows)',fmt:v=>(v>=0?'+':'')+v.toFixed(2)+' pts'},
     {type:'seg',key:'rec',val:'off',label:'Recession the year after',opts:[{v:'off',l:'No'},{v:'on',l:'Yes'}],on(S,v){if(v==='on')S.v.tr=1;}},
     {type:'seg',key:'boom',val:'off',label:'Oil boom later',opts:[{v:'off',l:'No'},{v:'on',l:'Yes'}],on(S,v){if(v==='on')S.v.tb=1;}},
     {type:'seg',key:'twin',val:'off',label:'Show the twin',opts:[{v:'off',l:'Hide'},{v:'on',l:'Show'}],on(S,v){if(v==='on')S.v.tt=1;}}],
   todo:[{t:'Add a recession',ok:S=>!!S.v.tr},{t:'Add an oil boom',ok:S=>!!S.v.tb},{t:'Show the twin',ok:S=>!!S.v.tt}],
   draw:measureDraw},
  {rail:'Scorecard',sources:src('cbo17','zidar','romer','ccz','cbpp','cbo25'),title:'What is true? What is false?',live:true,
   text(S){return '<p>Here are all seven claims. Notice that <b>both sides</b> have a false one. Tax cuts can help an economy; cuts aimed at the top help it least, cost the most, and go mostly to the top.</p><p>Notice the second tag. Some answers are <b>known</b>, counted straight from tax returns. Some are <b>well studied</b>, because researchers found a fair twin. Others are <b>hard to pin down</b>, and that is where honest people still argue. Ask anyone who makes a claim: <i>compared with what twin?</i></p>';},
   alt:'A scorecard isn’t a team you join. It’s a list of what the evidence shows. You can still disagree about what a country should do, because that also depends on what you value: growth, fairness, debt, the poor.',
   todo:[{t:'Tap three claims to see why',ok:S=>Object.keys(S.v.op8||{}).length>=3}],
   enter(S){S.v.op8=S.v.op8||{};},
   click(S,x,y){const i=Math.floor((y-62)/68);if(i>=0&&i<CL.length&&(y-62)%68<60){S.v.open8=i;S.v.op8[i]=1;}},
   draw:boardDraw},
  {rail:'Tell it',title:'Now you tell the story',tell:true}
  ]});
})();

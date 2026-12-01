/* Raider FinanceLab story + game: "Could you stay calm in a crash?"  Written Dec 1, 2026.
   The student puts $1,000 in an S&P 500 index fund and lives 20 real years of market history, month by month, without
   knowing which years they are. They can move money between the market and cash at any time; the game stops them when the
   market drops hard or rallies after they sold. Then the years are revealed, with a twin who never touched it and a twin who
   sold after a 20% drop and waited for the old high to buy back. Last: every stretch since 1934 at once (the funnel).
   Skills: weighted average (your change = share in market × market change + share in cash × cash change), percent loss and
   the gain needed to recover, annualized growth rate (end ÷ start)^(1/n) − 1.
   Data (market-data.js): S&P 500 total return from Robert Shiller's monthly file (monthly average prices, dividends reinvested);
   cash = 3-month Treasury bills (FRED TB3MS); prices = CPI from the Shiller file. Jan 1934 to Dec 2025.
   Facts in the text were recomputed from market-data.js itself (Dec 1, 2026):
     20-year stretches starting Jan 1934 … Jan 2006 (73): never touching it beat the panic seller in 71, tied in 2 (no 20% drop
     happened, so the seller never sold); median panic seller ended with 70% of the never-touched money.
     Losing stretches, stocks, before / after inflation: 1 yr 23/92, 25/92; 5 yr 8/88, 17/88; 10 yr 2/83, 13/83; 15 yr 0/78, 4/78;
     20 yr 0/73, 0/73; 30 yr 0/63, 0/63. Cash (T-bills) lost buying power over 23 of 73 twenty-year stretches.
     1934–2025 a year: stocks 11.1%, T-bills 3.5%, prices 3.5%.  These are computed live on the page too. */
(function(){
'use strict';
const {clamp,lerp,ease,rr,txt,pill,arrow,ring}=Story.h;
const W=1200,H=560;
const M=window.MKT,Y0=M.y0,NM=M.s.length,NY=NM/12,GY=20;
const sr=k=>M.s[k]/1e5, br=k=>M.b[k]/120000, cpi=k=>M.c[k]/100, rate=k=>M.b[k]/100;
const C={ink:'#26262b',soft:'#5d5d66',rj:'#C11430',mk:'#b3283f',mkA:'rgba(193,20,48,.18)',green:'#1f7a45',cash:'#2f6db5',cashA:'rgba(47,109,181,.22)',
  grid:'#e6e8ec',twin:'#4b5563',panic:'#b26a00',paper:'#fbfaf7'};
const $=v=>'$'+Math.round(v).toLocaleString('en-US');
const pc=(v,d)=>(v>=0?'+':'−')+Math.abs(v*100).toFixed(d==null?0:d)+'%';
const pa=(v,d)=>Math.abs(v*100).toFixed(d==null?0:d)+'%';

/* ---------- the model (plain functions, also used by the test file) ---------- */
function grow(f,a,b){let g=1;for(let k=a;k<b;k++)g*=1+f(k);return g;}
function holdPath(st,yrs){let v=1000;const p=[v];for(let k=st*12;k<(st+yrs)*12;k++){v*=1+sr(k);p.push(v);}return p;}
function cashPath(st,yrs){let v=1000;const p=[v];for(let k=st*12;k<(st+yrs)*12;k++){v*=1+br(k);p.push(v);}return p;}
/* The panic seller: sells everything after a 20% drop from the market's high, buys back once the market is back at that high. */
function panicPath(st,yrs,drop){drop=drop||0.2;let inv=1000,cash=0,mk=1,peak=1,out=false;const p=[1000],outs=[];
  for(let k=st*12;k<(st+yrs)*12;k++){inv*=1+sr(k);cash*=1+br(k);mk*=1+sr(k);
    if(!out){peak=Math.max(peak,mk);if(mk/peak-1<=-drop){cash+=inv;inv=0;out=true;}}
    else if(mk>=peak){inv+=cash;cash=0;out=false;}
    p.push(inv+cash);outs.push(out);}
  return {p,outs};}
function annual(st,L,asset,real){const a=st*12,b=(st+L)*12;let g=grow(asset==='cash'?br:sr,a,b);if(real)g/=cpi(b)/cpi(a);return Math.pow(g,1/L)-1;}
function funnel(L,asset,real){const v=[];for(let st=0;st+L<=NY;st++)v.push(annual(st,L,asset,real));return v;}
/* deepest drop of the market inside a stretch: from a high to the lowest point after it, and when it got back */
function deepest(st,yrs){let mk=1,peak=1,pk=0,best={dd:0,a:0,b:0,back:null};const p=[1];
  for(let t=0;t<yrs*12;t++){mk*=1+sr(st*12+t);p.push(mk);if(mk>peak){peak=mk;pk=t+1;}const dd=mk/peak-1;if(dd<best.dd)best={dd,a:pk,b:t+1,back:null};}
  for(let t=best.b;t<=yrs*12;t++)if(p[t]>=p[best.a]){best.back=t;break;}
  return best;}
window.MarketModel={grow,holdPath,cashPath,panicPath,annual,funnel,deepest,sr,br,cpi,NY,Y0,GY};

/* Events shown when the years are revealed. Labels only; every number on the page comes from the data. */
const EVENTS=[[1937,8,'1937–38 recession'],[1941,12,'U.S. enters World War II'],[1950,6,'Korean War begins'],[1962,5,'1962 market slide'],
  [1973,10,'Oil crisis, high inflation'],[1980,1,'Inflation over 13%'],[1987,10,'Black Monday crash'],[1990,8,'Gulf War recession'],
  [2000,3,'Dot-com bubble bursts'],[2001,9,'9/11 attacks'],[2008,9,'Financial crisis'],[2020,3,'COVID-19 crash'],[2022,1,'Inflation, rising rates']];

/* ---------- the game ---------- */
const LV=[.15,.25,.35,.45],RL=[.15,.30,.50];
function pickStart(){const q=parseInt(new URLSearchParams(location.search).get('start'),10);
  if(q>=Y0&&q<=Y0+NY-GY)return q-Y0;return Math.floor(Math.random()*(NY-GY+1));}
function newGame(S,st){S.v.g={start:st==null?pickStart():st,t:0,acc:0,inv:1000,cash:0,mk:1,peak:1,peakVal:1000,lv:0,sold:null,soldVal:0,rlv:0,
  hist:[{inv:1000,cash:0}],moves:[],running:false,alarm:null,done:false,flash:null,fast:false,auto:false};S.v.mix=100;S.v.rv=0;S.v.tw=0;}
const tot=g=>g.inv+g.cash, share=g=>tot(g)>0?g.inv/tot(g):0;
function setMix(S,m,why){const g=S.v.g;if(!g||g.done)return;const T=tot(g),before=share(g);g.inv=T*m;g.cash=T-g.inv;
  if(m<0.5&&g.sold==null){g.sold=g.mk;g.soldVal=T;g.rlv=0;}if(m>=0.5)g.sold=null;
  if(Math.abs(m-before)>0.004)g.moves.push({t:g.t,from:before,to:m,why:why||''});S.v.mix=Math.round(m*10)*10;}
function step(S){const g=S.v.g,k=g.start*12+g.t,r=sr(k),c=br(k),i0=g.inv,c0=g.cash;
  g.inv*=1+r;g.cash*=1+c;g.mk*=1+r;g.t++;g.hist.push({inv:g.inv,cash:g.cash});
  g.flash={r,d:g.inv-i0,dc:g.cash-c0,at:S.t};S.v.mix=Math.round(share(g)*10)*10;
  if(g.mk>g.peak){g.peak=g.mk;g.lv=0;g.peakVal=tot(g);}
  const dd=g.mk/g.peak-1;
  if(share(g)>0.05&&g.lv<LV.length&&dd<=-LV[g.lv]){while(g.lv<LV.length&&dd<=-LV[g.lv])g.lv++;g.alarm={kind:'drop',dd,was:g.peakVal};}
  if(g.sold!=null){const up=g.mk/g.sold-1;if(g.rlv<RL.length&&up>=RL[g.rlv]){while(g.rlv<RL.length&&up>=RL[g.rlv])g.rlv++;g.alarm={kind:'rally',up};}}
  if(g.t>=GY*12){g.done=true;g.running=false;g.alarm=null;}
}
function finishFor(S){const g=S.v.g;if(!g)newGame(S);const h=S.v.g;h.auto=!h.done;while(!h.done){h.alarm=null;step(S);}h.alarm=null;}
const yearOf=g=>Math.min(GY,Math.floor(g.t/12)+1);

/* ---------- shared drawing ---------- */
function niceMax(v){const e=Math.pow(10,Math.floor(Math.log10(v))),f=v/e;return (f<=1.2?1.2:f<=1.5?1.5:f<=2?2:f<=2.5?2.5:f<=3?3:f<=4?4:f<=5?5:f<=6?6:f<=8?8:10)*e;}
function moneyChart(ctx,S,o){/* o: {x,y,w,h,hist,n (months on axis),lines:[{p,c,dash,lw,label}],years:bool,start} */
  const {x,y,w,h}=o,n=o.n,hist=o.hist;let mx=1200;hist.forEach(p=>mx=Math.max(mx,p.inv+p.cash));(o.lines||[]).forEach(L=>L.p.forEach(v=>mx=Math.max(mx,v)));
  mx=o.mx||niceMax(mx*1.05);const X=t=>x+t/n*w,Y=v=>y+h-v/mx*h;
  ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);
  for(let k=0;k<=5;k++){const v=mx*k/5,yy=Y(v);ctx.strokeStyle=C.grid;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x+w,yy);ctx.stroke();txt(ctx,$(v),x-8,yy+5,{s:13,c:C.soft,a:'right'});}
  for(let yr=0;yr<=n/12;yr+=o.years?1:5){const xx=X(yr*12);ctx.strokeStyle=C.grid;ctx.beginPath();ctx.moveTo(xx,y);ctx.lineTo(xx,y+h);ctx.stroke();
    if(o.years){if(yr%2===0||yr===n/12)txt(ctx,String(Y0+o.start+yr),xx,y+h+20,{s:13,w:600,c:C.ink,a:'center'});}else txt(ctx,yr===0?'Start':'Year '+yr,xx,y+h+20,{s:13,w:600,c:C.ink,a:'center'});}
  // stacked area: cash on the bottom, money in the market on top
  if(hist.length>1){ctx.beginPath();ctx.moveTo(X(0),Y(0));hist.forEach((p,t)=>ctx.lineTo(X(t),Y(p.cash)));ctx.lineTo(X(hist.length-1),Y(0));ctx.closePath();ctx.fillStyle=C.cashA;ctx.fill();
    ctx.beginPath();hist.forEach((p,t)=>t?ctx.lineTo(X(t),Y(p.inv+p.cash)):ctx.moveTo(X(t),Y(p.inv+p.cash)));for(let t=hist.length-1;t>=0;t--)ctx.lineTo(X(t),Y(hist[t].cash));ctx.closePath();ctx.fillStyle=C.mkA;ctx.fill();}
  (o.lines||[]).forEach(L=>{const m=Math.min(L.p.length,L.upto==null?L.p.length:L.upto);if(m<2)return;ctx.save();ctx.strokeStyle=L.c;ctx.lineWidth=L.lw||2.5;if(L.dash)ctx.setLineDash(L.dash);ctx.beginPath();
    for(let t=0;t<m;t++){t?ctx.lineTo(X(t),Y(L.p[t])):ctx.moveTo(X(t),Y(L.p[t]));}ctx.stroke();ctx.restore();});
  if(hist.length>1){ctx.save();ctx.strokeStyle=C.rj;ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.beginPath();hist.forEach((p,t)=>t?ctx.lineTo(X(t),Y(p.inv+p.cash)):ctx.moveTo(X(t),Y(p.inv+p.cash)));ctx.stroke();ctx.restore();}
  ctx.strokeStyle='#b9bec6';ctx.lineWidth=1.2;ctx.strokeRect(x,y,w,h);
  return {X,Y,mx};}
function jars(ctx,S,x,y,h,inv,cash,scaleMax,fl,labels){/* two bars: in the market, in cash */
  const bw=92,gap=56,sc=h/scaleMax;
  [[inv,C.rj,labels?labels[0]:'In the market','S&P 500 index fund'],[cash,C.cash,labels?labels[1]:'In cash','Treasury bills']].forEach(([v,col,l1,l2],i)=>{const bx=x+i*(bw+gap),hh=Math.max(0,v*sc);
    ctx.fillStyle='#eef0f3';rr(ctx,bx,y,bw,h,10);ctx.fill();ctx.fillStyle=col;rr(ctx,bx,y+h-hh,bw,Math.max(hh,0.01),10);ctx.fill();
    txt(ctx,$(v),bx+bw/2,y+h-hh-10,{s:19,w:800,c:col,a:'center',halo:4});txt(ctx,l1,bx+bw/2,y+h+22,{s:15,w:800,c:C.ink,a:'center'});txt(ctx,l2,bx+bw/2,y+h+40,{s:12.5,c:C.soft,a:'center'});
    // last month's change, drawn as a block that leaves or joins the top of the bar, so the cause stays visible
    if(fl&&i===0&&Math.abs(fl.d)>0.5){const age=(S.t-fl.at),k=1-clamp(age/0.9,0,1);if(k>0){const dh=Math.abs(fl.d)*sc,top=y+h-hh;ctx.save();ctx.globalAlpha=k;
      if(fl.d<0){ctx.fillStyle='rgba(193,20,48,.35)';ctx.setLineDash([5,4]);ctx.strokeStyle=C.rj;ctx.lineWidth=2;rr(ctx,bx,top-dh-(1-k)*30,bw,dh,6);ctx.fill();ctx.stroke();}
      else{ctx.fillStyle='rgba(31,122,69,.45)';rr(ctx,bx,top,bw,Math.min(dh,hh),6);ctx.fill();}ctx.restore();}}});}

/* ---------- step 1: the question ---------- */
function opener(ctx,S){ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);
  // a real crash and climb back (Shiller data, Jan 2007 to Dec 2013), shown without its years
  const st=(2007-Y0)*12,n=84,p=[1000];for(let t=0;t<n;t++)p.push(p[t]*(1+sr(st+t)));
  const x=80,y=70,w=740,h=400,mx=1800,X=t=>x+t/n*w,Y=v=>y+h-v/mx*h,show=Math.min(n,Math.floor(S.tau*22));
  ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);for(let k=0;k<=6;k++){const v=k*300;ctx.strokeStyle=C.grid;ctx.beginPath();ctx.moveTo(x,Y(v));ctx.lineTo(x+w,Y(v));ctx.stroke();txt(ctx,$(v),x-8,Y(v)+5,{s:13,c:C.soft,a:'right'});}
  let low=0;for(let t=1;t<=n;t++)if(p[t]<p[low])low=t;const cut=Math.min(show,low+2);
  ctx.strokeStyle=C.rj;ctx.lineWidth=3.5;ctx.beginPath();for(let t=0;t<=cut;t++)t?ctx.lineTo(X(t),Y(p[t])):ctx.moveTo(X(t),Y(p[t]));ctx.stroke();
  txt(ctx,'A real crash: $1,000 in the index fund',x+10,y-16,{s:17,w:800,c:C.ink});
  if(show>=low){const dd=p[low]/1000-1;ctx.fillStyle=C.rj;ctx.beginPath();ctx.arc(X(low),Y(p[low]),7,0,7);ctx.fill();ring(ctx,X(low),Y(p[low]),12,S.t);
    pill(ctx,'Now '+$(p[low])+' ('+pc(dd)+')',X(low),Y(p[low])+34,{s:15,bg:'#fde8ea',bd:C.rj,c:C.rj});
    ctx.fillStyle='rgba(38,38,43,.05)';ctx.fillRect(X(low+2),y,x+w-X(low+2),h);txt(ctx,'?',(X(low+2)+x+w)/2,y+h/2+30,{s:96,w:800,c:'rgba(38,38,43,.25)',a:'center'});
    txt(ctx,'What happens next?',(X(low+2)+x+w)/2,y+h/2+70,{s:16,w:700,c:C.soft,a:'center'});}
  // the two people
  const bx=860;[['Person A','Never touches it.','Stays in the whole time.',C.twin],['Person B','Sells after a 20% drop.','Buys back once the market is back to its old high.',C.panic]].forEach(([a,b,c,col],i)=>{const yy=110+i*170;
    ctx.fillStyle='#fff';rr(ctx,bx,yy,300,140,12);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.stroke();ctx.fillStyle=col;rr(ctx,bx,yy,10,140,5);ctx.fill();
    txt(ctx,a,bx+26,yy+34,{s:20,w:800,c:col});txt(ctx,b,bx+26,yy+66,{s:16,w:700,c:C.ink});txt(ctx,c.length>34?c.slice(0,c.indexOf(' ',26)):c,bx+26,yy+92,{s:14,c:C.soft});
    if(c.length>34)txt(ctx,c.slice(c.indexOf(' ',26)+1),bx+26,yy+112,{s:14,c:C.soft});});
  txt(ctx,'Same $1,000, same fund, same 20 years.',bx+150,470,{s:15,w:700,c:C.ink,a:'center'});}

/* ---------- step 2: what your mix does ---------- */
const DEMO={bad:-0.10,good:0.08,cash:0.003};
function demoDraw(ctx,S){ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);const d=S.v.demo,m=S.v.mix/100;
  // left: the jars
  const T=d.inv+d.cash;jars(ctx,S,90,90,330,d.inv,d.cash,1300,d.fl);
  txt(ctx,'Your money: '+$(T),210,60,{s:22,w:800,c:C.ink,a:'center'});
  // right: the month card and the math
  const x=520;ctx.fillStyle='#fff';rr(ctx,x,60,620,400,14);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.lineWidth=1.2;ctx.stroke();
  if(!d.last){txt(ctx,'Set your mix with the slider,',x+310,200,{s:22,w:700,c:C.soft,a:'center'});txt(ctx,'then try a bad month and a good month.',x+310,236,{s:22,w:700,c:C.soft,a:'center'});
    txt(ctx,'Right now: '+S.v.mix+'% in the market, '+(100-S.v.mix)+'% in cash',x+310,300,{s:17,w:700,c:C.ink,a:'center'});return;}
  const L=d.last,mr=L.r,yourR=L.m*mr+(1-L.m)*DEMO.cash,k=ease(clamp((S.t-L.at)/0.8,0,1));
  pill(ctx,(mr<0?'A bad month: ':'A good month: ')+'the market '+pc(mr),x+310,100,{s:18,bg:mr<0?'#fde8ea':'#e3f4e6',bd:mr<0?C.rj:C.green,c:mr<0?C.rj:C.green});
  txt(ctx,'Cash earns about '+pc(DEMO.cash,1)+' this month',x+310,140,{s:15,c:C.soft,a:'center'});
  // weighted average, drawn: two bars whose widths are the shares
  const bx=x+60,bw=500,by=180;ctx.fillStyle=C.rj;ctx.fillRect(bx,by,bw*L.m,46);ctx.fillStyle=C.cash;ctx.fillRect(bx+bw*L.m,by,bw*(1-L.m),46);
  if(L.m>0.08)txt(ctx,Math.round(L.m*100)+'% × '+pc(mr),bx+bw*L.m/2,by+29,{s:16,w:800,c:'#fff',a:'center'});
  if(L.m<0.92)txt(ctx,Math.round((1-L.m)*100)+'% × '+pc(DEMO.cash,1),bx+bw*L.m+bw*(1-L.m)/2,by+29,{s:16,w:800,c:'#fff',a:'center'});
  txt(ctx,'share in the market',bx,by-10,{s:13,w:700,c:C.rj});txt(ctx,'share in cash',bx+bw,by-10,{s:13,w:700,c:C.cash,a:'right'});
  txt(ctx,'Your change = '+(L.m*100).toFixed(0)+'% × ('+pc(mr)+') + '+((1-L.m)*100).toFixed(0)+'% × ('+pc(DEMO.cash,1)+')',x+310,280,{s:18,w:700,c:C.ink,a:'center'});
  txt(ctx,'= '+pc(yourR,2)+' of '+$(L.T0)+' = '+(yourR<0?'−':'+')+'$'+Math.abs(L.T0*yourR).toFixed(2),x+310,318,{s:24,w:800,c:yourR<0?C.rj:C.green,a:'center'});
  // tried mixes so far
  const tr=Object.keys(d.tried).map(Number).sort((a,b)=>a-b);if(tr.length){txt(ctx,'Bad months you tried (market −10%):',x+40,380,{s:14,w:700,c:C.soft});
    tr.forEach((mm,i)=>{const yr=mm/100*DEMO.bad+(1-mm/100)*DEMO.cash;pill(ctx,mm+'% in → '+pc(yr,1),x+40+i*150,412,{s:14,a:'left',bg:'#fff',bd:yr<0?C.rj:C.green,c:C.ink});});}
  if(k<1){ctx.globalAlpha=1;}}
function demoMonth(S,r){const d=S.v.demo,m=S.v.mix/100,T0=d.inv+d.cash;d.inv=T0*m;d.cash=T0-d.inv;const i0=d.inv;d.inv*=1+r;d.cash*=1+DEMO.cash;
  d.fl={d:d.inv-i0,at:S.t};d.last={r,m,T0,at:S.t};if(r<0)d.tried[S.v.mix]=1;else d.good=1;}

/* ---------- step 3: play ---------- */
function playDraw(ctx,S){ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);const g=S.v.g;
  const n=GY*12,cx=moneyChart(ctx,S,{x:100,y:62,w:640,h:410,hist:g.hist,n});
  txt(ctx,'Year '+yearOf(g)+' of '+GY,100,40,{s:22,w:800,c:C.ink});
  ctx.fillStyle='#e7e9ec';rr(ctx,260,26,480,14,7);ctx.fill();ctx.fillStyle=C.ink;rr(ctx,260,26,480*g.t/n,14,7);ctx.fill();
  const T=tot(g);
  if(g.alarm){const a=g.alarm,xx=cx.X(g.t),yy=cx.Y(T);ring(ctx,xx,yy,12,S.t);
    if(a.kind==='drop'){const yp=cx.Y(a.was);ctx.setLineDash([6,5]);ctx.strokeStyle=C.ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(100,yp);ctx.lineTo(740,yp);ctx.stroke();ctx.setLineDash([]);
      arrow(ctx,Math.min(xx+26,720),yp,Math.min(xx+26,720),yy,{c:C.rj,lw:3});
      pill(ctx,'Market down '+pa(a.dd)+' from its high',420,98,{s:18,bg:'#fde8ea',bd:C.rj,c:C.rj});}
    else pill(ctx,'Market up '+pa(a.up)+' since you moved out',420,98,{s:18,bg:'#e3f4e6',bd:C.green,c:C.green});}
  else if(!g.running&&g.t===0){pill(ctx,'Press ▶ Start',420,260,{s:20,bg:'#fff',bd:C.rj,c:C.rj});}
  else if(g.done){pill(ctx,'20 years done: '+$(T),420,98,{s:20,bg:'#fff',bd:C.ink});}
  // right side: the jars and this month
  txt(ctx,'Your money',968,40,{s:15,w:700,c:C.soft,a:'center'});txt(ctx,$(T),968,74,{s:34,w:800,c:C.ink,a:'center'});
  let sm=1300;g.hist.forEach(p=>sm=Math.max(sm,p.inv,p.cash));jars(ctx,S,850,104,300,g.inv,g.cash,niceMax(sm*1.05),g.flash);
  if(g.flash&&g.t>0){const r=g.flash.r;txt(ctx,'Market last month: '+pc(r,1),968,476,{s:15,w:700,c:r<0?C.rj:C.green,a:'center'});}
  const k=Math.min(NM-1,g.start*12+Math.max(0,g.t-1));txt(ctx,'Cash pays about '+rate(k).toFixed(1)+'% a year right now',968,498,{s:13.5,c:C.soft,a:'center'});
  txt(ctx,Math.round(share(g)*100)+'% in the market · '+(100-Math.round(share(g)*100))+'% in cash',968,520,{s:14,w:700,c:C.ink,a:'center'});
  txt(ctx,'You will see which years these were at the end.',420,540,{s:13,c:C.soft,a:'center',i:true});}
function playTick(S,dt){const g=S.v.g;if(!g||!g.running||g.alarm||g.done)return;g.acc+=dt*(g.fast?16:6);
  while(g.acc>=1&&!g.alarm&&!g.done){g.acc-=1;step(S);}if(g.alarm)g.acc=0;}
function playText(S){const g=S.v.g,T=tot(g),y=yearOf(g);
  if(g.done)return '<p><b>20 years done.</b> Your $1,000 is now <b>'+$(T)+'</b>. You changed your mix '+g.moves.length+' time'+(g.moves.length===1?'':'s')+'.</p><p>Next: find out which 20 years you just lived, and how you did against Person A and Person B.</p>';
  if(g.alarm&&g.alarm.kind==='drop')return '<p><b>Year '+y+': the market is down '+pa(g.alarm.dd)+' from its high.</b> Your money is '+$(T)+'; at the market’s high it was '+$(g.alarm.was)+'.</p><p>Nobody knows if it will fall more or turn around. <b>What do you do?</b></p>';
  if(g.alarm&&g.alarm.kind==='rally')return '<p><b>Year '+y+': the market is up '+pa(g.alarm.up)+' since you moved money out.</b> You have '+$(g.cash)+' in cash.</p><p>Get back in, or wait?</p>';
  if(g.t===0)return '<p>Your $1,000 is in an index fund that owns a small slice of 500 big U.S. companies. Press <b>▶ Start</b> and 20 real years roll by, a month at a time.</p><p>Move the slider any time to shift money between the market and cash. The game stops you when something big happens.</p>';
  return '<p><b>Year '+y+' of 20.</b> You have <b>'+$(T)+'</b>, '+Math.round(share(g)*100)+'% in the market.</p><p>'+(g.running?'Move the slider any time, or wait for the next big moment.':'Paused. Change your mix if you want, then keep going.')+'</p>';}

/* ---------- step 4: the reveal ---------- */
function revealData(S){const g=S.v.g;if(g._rv&&g._rv.n===g.t)return g._rv;const st=g.start;
  const hp=holdPath(st,GY),pp=panicPath(st,GY),cp=cashPath(st,GY),dp=deepest(st,GY);
  // the 10 best market months in your 20 years, and how many you were mostly out for
  const ms=[...Array(GY*12).keys()].map(t=>({t,r:sr(st*12+t)})).sort((a,b)=>b.r-a.r).slice(0,10);
  const missed=ms.filter(o=>{const p=g.hist[o.t];return p&&(p.inv/(p.inv+p.cash))<0.5;}).length;
  const infl=cpi((st+GY)*12)/cpi(st*12);
  return g._rv={n:g.t,hp,pp,cp,dp,ms,missed,infl,you:tot(g)};}
function revealDraw(ctx,S){ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);const g=S.v.g,R=revealData(S),st=g.start,n=GY*12,show=S.v.rv;
  const tw=S.v.tw?clamp((S.t-S.v.twT)/2.2,0,1):0,up=Math.floor(tw*n)+1;
  const lines=[];if(S.v.tw){lines.push({p:R.cp,c:C.cash,lw:2,dash:[2,4],upto:up},{p:R.pp.p,c:C.panic,lw:2.5,dash:[8,5],upto:up},{p:R.hp,c:C.twin,lw:2.5,dash:[3,3],upto:up});}
  const cx=moneyChart(ctx,S,{x:100,y:62,w:640,h:410,hist:g.hist,n,lines,years:!!show,start:st});
  txt(ctx,show?('You lived '+(Y0+st)+' through '+(Y0+st+GY-1)):'Which 20 years were these?',100,40,{s:22,w:800,c:C.ink});
  if(show){const k=clamp((S.t-S.v.rvT)/1.2,0,1);ctx.save();ctx.globalAlpha=k;let lane=0;
    EVENTS.forEach(([yy,mm,l])=>{const t=(yy-Y0-st)*12+(mm-1);if(t<0||t>n)return;const xx=cx.X(t),ly=82+(lane++%3)*22;
      ctx.strokeStyle='rgba(38,38,43,.35)';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(xx,ly+4);ctx.lineTo(xx,472);ctx.stroke();ctx.setLineDash([]);
      ctx.font='700 12.5px "Segoe UI",system-ui,sans-serif';const tw2=ctx.measureText(l).width;const lx=clamp(xx-tw2/2,104,736-tw2);
      ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(lx-3,ly-12,tw2+6,17);txt(ctx,l,lx,ly,{s:12.5,w:700,c:C.ink});});
    // the deepest drop in these years
    const d=R.dp;if(d.dd<-0.05){const xa=cx.X(d.a),xb=cx.X(d.b),ya=cx.Y(R.hp[d.a]),yb=cx.Y(R.hp[d.b]);ctx.strokeStyle=C.rj;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xa,ya);ctx.lineTo(xb,ya);ctx.stroke();
      arrow(ctx,xb,ya,xb,yb,{c:C.rj,lw:3});const need=1/(1+d.dd)-1;pill(ctx,'Deepest drop: '+pc(d.dd)+' · needed '+pc(need)+' to get back',clamp(xb,260,600),Math.min(462,yb+30),{s:14,bg:'#fde8ea',bd:C.rj,c:C.rj});}
    ctx.restore();}
  // legend and results
  const rx=800;ctx.fillStyle='#fff';rr(ctx,rx,62,370,410,14);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.lineWidth=1.2;ctx.stroke();
  txt(ctx,'After 20 years, from $1,000',rx+20,94,{s:16,w:800,c:C.ink});
  const rows=[['You',R.you,C.rj,null]];if(S.v.tw)rows.push(['A: never touched it',R.hp[n],C.twin,[3,3]],['B: sold after a 20% drop',R.pp.p[n],C.panic,[8,5]],['All cash (T-bills)',R.cp[n],C.cash,[2,4]]);
  rows.forEach(([l,v,c,dash],i)=>{const yy=134+i*54;ctx.save();ctx.strokeStyle=c;ctx.lineWidth=3.5;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(rx+20,yy-6);ctx.lineTo(rx+56,yy-6);ctx.stroke();ctx.restore();
    txt(ctx,l,rx+68,yy,{s:15,w:700,c:C.ink});txt(ctx,$(v),rx+350,yy,{s:19,w:800,c,a:'right'});
    if(show)txt(ctx,'buys what '+$(v/R.infl)+' bought in '+(Y0+st),rx+68,yy+19,{s:12.5,c:C.soft});});
  if(!S.v.tw)txt(ctx,'Tap “Bring in Person A and B”',rx+185,300,{s:15,w:700,c:C.soft,a:'center'});
  else if(show){txt(ctx,'Prices rose '+pa(R.infl-1)+' over these 20 years.',rx+20,370,{s:13.5,c:C.soft});
    txt(ctx,'Best 10 market months: you were mostly',rx+20,400,{s:13.5,w:700,c:C.ink});txt(ctx,'out for '+R.missed+' of them.',rx+20,420,{s:13.5,w:700,c:C.ink});}}
function revealText(S){const g=S.v.g,R=revealData(S),st=g.start,n=GY*12,A=R.hp[n],B=R.pp.p[n];
  if(!S.v.rv)return '<p>Your 20 years came from real market history. <b>Tap “Show the years”</b> to find out which ones.</p>'+(g.auto?'<p><i>You skipped ahead, so the rest was played at your last mix.</i></p>':'');
  const evs=EVENTS.filter(([y])=>y>=Y0+st&&y<Y0+st+GY).map(e=>e[2]);
  let s='<p>You lived <b>'+(Y0+st)+' through '+(Y0+st+GY-1)+'</b>'+(evs.length?': '+evs.slice(0,3).join(', ')+(evs.length>3?' and more':'')+'.':'.')+'</p>';
  if(!S.v.tw)return s+'<p>Now <b>bring in Person A and Person B</b> from step 1.</p>';
  const youVsA=R.you>=A-0.5?'You matched or beat Person A.':'Person A, who never touched it, ended '+$(A-R.you)+' ahead of you.';
  s+='<p>'+youVsA+' Person B '+(B<A-0.5?'ended with '+pa(B/A)+' of Person A’s money.':'never sold here: the market never fell 20%.')+'</p>';
  const pk=S.picks.who;if(pk!=null)s+='<p class="why">You predicted: '+PICK[pk]+'. '+(pk===0?'✓':'')+' Step 5 checks every 20 years since 1934.</p>';
  return s;}

/* ---------- step 5: every stretch since 1934 ---------- */
function funDraw(ctx,S){ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);const L=S.v.L,asset=S.v.asset,real=S.v.real==='real',v=funnel(L,asset,real);
  const x=110,y=50,w=780,h=420,lo=-0.40,hi=0.60,X=s=>x+(s+0.5)/(NY)*w,Y=r=>y+h-(r-lo)/(hi-lo)*h;
  ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);
  for(let r=-0.4;r<=0.6001;r+=0.1){ctx.strokeStyle=Math.abs(r)<1e-6?C.ink:C.grid;ctx.lineWidth=Math.abs(r)<1e-6?2:1;ctx.beginPath();ctx.moveTo(x,Y(r));ctx.lineTo(x+w,Y(r));ctx.stroke();txt(ctx,(r>0?'+':r<0?'−':'')+Math.abs(Math.round(r*100))+'%',x-8,Y(r)+5,{s:13,c:C.soft,a:'right'});}
  ctx.fillStyle='rgba(193,20,48,.05)';ctx.fillRect(x,Y(0),w,Y(lo)-Y(0));txt(ctx,'lost money',x+w-8,Y(lo)-10,{s:13,w:700,c:C.rj,a:'right'});
  for(let yr=1940;yr<=2020;yr+=10){const xx=X(yr-Y0);txt(ctx,String(yr),xx,y+h+20,{s:13,w:600,c:C.ink,a:'center'});}
  txt(ctx,'Start year of the stretch',x+w/2,y+h+42,{s:13,c:C.soft,a:'center'});
  txt(ctx,'Growth per year over '+L+' year'+(L>1?'s':'')+(real?', after inflation':'')+(asset==='cash'?' · cash (T-bills)':' · stocks (S&P 500)'),x,y-14,{s:16,w:800,c:C.ink});
  // dots slide from where they were, so the squeeze is visible as it happens
  const P=S.v.fprev||{},k=ease(clamp((S.t-(S.v.fT||0))/0.6,0,1));const nowP={};
  v.forEach((r,s)=>{const r0=P[s]!=null?P[s]:r,rr2=lerp(r0,r,k);nowP[s]=rr2;const xx=X(s),yy=Y(clamp(rr2,lo,hi));ctx.fillStyle=r<0?C.rj:(asset==='cash'?C.cash:C.ink);ctx.beginPath();ctx.arc(xx,yy,L>1?4.5:4,0,7);ctx.fill();});
  S.v.fnow=nowP;
  const g=S.v.g;if(g&&g.start+L<=NY){const r=v[g.start];if(r!=null){const xx=X(g.start),yy=Y(clamp(r,lo,hi));ring(ctx,xx,yy,9,S.t);if(L===GY&&asset==='stocks')pill(ctx,'your 20 years',xx,yy-26,{s:12.5,bg:'#fff',bd:C.rj,c:C.rj});}}
  if(S.v.sel!=null&&v[S.v.sel]!=null){const s=S.v.sel,r=v[s],xx=X(s),yy=Y(clamp(r,lo,hi));ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.beginPath();ctx.arc(xx,yy,8,0,7);ctx.stroke();
    const end=1000*Math.pow(1+r,L);pill(ctx,(L>1?(Y0+s)+'–'+(Y0+s+L-1):String(Y0+s))+': '+pc(r,1)+' a year · $1,000 → '+$(end),clamp(xx,300,700),yy<120?yy+30:yy-28,{s:13.5,bg:'#fff',bd:C.ink});}
  // the range: a band across the chart from the worst stretch to the best, and the counts in a panel on the right
  const mn=Math.min(...v),mxv=Math.max(...v),neg=v.filter(r=>r<0).length,bx=930;
  ctx.save();ctx.fillStyle=asset==='cash'?'rgba(47,109,181,.12)':'rgba(38,38,43,.08)';
  ctx.fillRect(x,Y(clamp(mxv,lo,hi)),w,Math.max(2,Y(clamp(mn,lo,hi))-Y(clamp(mxv,lo,hi))));ctx.restore();
  ctx.fillStyle='#fff';rr(ctx,bx,50,240,420,14);ctx.fill();ctx.strokeStyle='#d5d9de';ctx.lineWidth=1.2;ctx.stroke();
  txt(ctx,'Every '+L+'-year stretch',bx+120,82,{s:15,w:800,c:C.ink,a:'center'});
  txt(ctx,neg+' of '+v.length,bx+120,150,{s:40,w:800,c:neg?C.rj:C.green,a:'center'});
  txt(ctx,real?'lost buying power':'lost money',bx+120,178,{s:15,w:700,c:C.ink,a:'center'});
  ctx.strokeStyle=C.grid;ctx.beginPath();ctx.moveTo(bx+24,210);ctx.lineTo(bx+216,210);ctx.stroke();
  txt(ctx,'Best',bx+24,244,{s:14,c:C.soft});txt(ctx,pc(mxv,1)+' a year',bx+216,244,{s:16,w:800,c:C.green,a:'right'});
  txt(ctx,'Worst',bx+24,276,{s:14,c:C.soft});txt(ctx,pc(mn,1)+' a year',bx+216,276,{s:16,w:800,c:mn<0?C.rj:C.ink,a:'right'});
  txt(ctx,'Gap',bx+24,308,{s:14,c:C.soft});txt(ctx,((mxv-mn)*100).toFixed(1)+' points',bx+216,308,{s:16,w:800,c:C.ink,a:'right'});
  ['The shaded band on the chart','runs from the worst stretch','to the best. Watch it squeeze','as the stretches get longer.'].forEach((l,i)=>txt(ctx,l,bx+120,372+i*19,{s:13.5,c:C.soft,a:'center'}));}
function funText(S){const L=S.v.L,asset=S.v.asset,real=S.v.real==='real',v=funnel(L,asset,real),neg=v.filter(r=>r<0).length;
  const what=asset==='cash'?'cash in Treasury bills':'stocks';
  let s='<p>Each dot is one stretch of <b>'+L+' year'+(L>1?'s':'')+'</b>, starting in a different January since 1934. Height = growth per year'+(real?' after inflation':'')+'.</p>';
  s+='<p>For '+what+', <b>'+neg+' of '+v.length+'</b> stretches lost '+(real?'buying power':'money')+'.';
  if(asset==='stocks'&&L>=15&&!real)s+=' Over long stretches the dots squeeze together above zero: time does not remove the drops, it outlasts them.';
  if(asset==='stocks'&&L===1)s+=' One year at a time, almost anything can happen.';
  if(asset==='cash'&&real&&L>=10)s+=' “Safe” cash rarely drops, but it can fall behind prices for decades.';
  return s+'</p><p class="why">Tap any dot to see its years and dollars.</p>';}

/* ---------- tell it ---------- */
const fr=fn=>ctx=>{ctx.save();ctx.beginPath();ctx.rect(0,0,300,193.3);ctx.clip();ctx.fillStyle='#f4f6f8';ctx.fillRect(0,0,300,194);fn(ctx);ctx.restore();};
const FRAMES=[
 {label:'$1,000 goes into an index fund: a small slice of 500 companies',draw:fr(ctx=>{for(let i=0;i<20;i++)for(let j=0;j<10;j++){ctx.fillStyle=(i+j)%3?'#d9a3ad':C.rj;ctx.fillRect(40+i*11,40+j*11,9,9);}})},
 {label:'Your change = share in the market × market change + share in cash × cash change',draw:fr(ctx=>{ctx.fillStyle=C.rj;ctx.fillRect(30,80,170,40);ctx.fillStyle=C.cash;ctx.fillRect(200,80,70,40);})},
 {label:'A crash: the market falls 30% or more from its high',draw:fr(ctx=>{ctx.strokeStyle=C.rj;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(20,60);ctx.lineTo(120,40);ctx.lineTo(170,150);ctx.stroke();})},
 {label:'Selling after the drop and waiting for the old high misses the climb back',draw:fr(ctx=>{ctx.strokeStyle=C.rj;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(20,60);ctx.lineTo(110,150);ctx.lineTo(280,40);ctx.stroke();ctx.strokeStyle=C.panic;ctx.setLineDash([8,5]);ctx.beginPath();ctx.moveTo(80,120);ctx.lineTo(250,112);ctx.stroke();})},
 {label:'A 34% drop needs a 52% gain to get back to even',draw:fr(ctx=>{ctx.fillStyle=C.rj;ctx.fillRect(60,40,60,120);ctx.fillRect(180,81,60,79);ctx.fillStyle='rgba(31,122,69,.4)';ctx.fillRect(180,40,60,41);})},
 {label:'Over every 20-year stretch since 1934, stocks grew; the dots squeeze above zero',draw:fr(ctx=>{ctx.strokeStyle=C.ink;ctx.beginPath();ctx.moveTo(10,120);ctx.lineTo(290,120);ctx.stroke();for(let i=0;i<26;i++){ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(20+i*10,70+Math.sin(i)*10,3.5,0,7);ctx.fill();}})}];

/* ---------- chapters ---------- */
const PICK=['Person A, who never touched it','Person B, who sold to stay safe','About the same','Pure luck: there is no way to know'];
Story.start({
  id:'market',title:'Could you stay calm in a crash?',W,H,labHref:'../index.html#drawdown',endLabel:'Open the full lab: Down 50%, up 50%',
  about:'<p><b>What is real.</b> Every month in the game is a real month between 1934 and 2025. Stocks: the S&P 500 with dividends reinvested, computed from Robert Shiller’s monthly data (shillerdata.com; prices there are monthly averages of daily closes, so one-day crashes look smaller than they felt). Cash: 3-month U.S. Treasury bills (Federal Reserve, FRED series TB3MS). Prices: the Consumer Price Index from the same Shiller file. Every number on the page is computed from that data in your browser.</p><p><b>What is simplified.</b> No fees, no taxes, no trading costs, and you can only start in a January. Real index funds charge a small yearly fee. Person B follows one fixed rule; other rules give other results. This is a model for learning, not financial advice, and the past does not promise the future.</p>',
  tell:{frames:FRAMES,terms:['index fund|S&P 500','share|mix|%','drop|crash|fell','gain|get back|recover','year|stretch|20','inflation|buying power'],
    nudge:'For each picture ask: what had to happen just before this could happen?',
    done:'<b>That is the story.</b> Now tell it in your own words.',
    prompt:'You have $1,000 in an index fund and the market just fell 30%. What would you do, and why? Use what you saw: the drop, the climb back, and what 20 years did. Use “because” and “so”.',
    placeholder:'I would… because when the market fell… so…'},
  chapters:[
  {rail:'The question',title:'Same money, same years: who ends up ahead?',
   predict:{key:'who',q:'Two people put $1,000 in the same index fund for the same 20 years. Person A never touches it. Person B sells after a 20% drop and buys back once the market is back to its old high. Who usually ends up with more?',opts:PICK,right:0,
     after:'<b>Locked in.</b> First you will live 20 real years yourself. Then you meet A and B again.'},
   text:'<p class="why">Stocks fall hard sometimes. Selling feels safe. Is it?</p>',
   alt:'Think of it like a team on a losing streak. Leaving the stadium means you are safe from more losses, but you also miss the comeback, and you only come back after the comeback is over.',
   draw:opener},

  {rail:'Your mix',title:'Your mix decides how much a bad month hits you',live:true,
   text(S){const d=S.v.demo;if(!d.last)return '<p>You can keep some money <b>in the market</b> (it can rise or fall a lot) and some <b>in cash</b> (Treasury bills: small, steady interest).</p><p><b>Set the slider, then try a bad month.</b></p>';
     const n=Object.keys(d.tried).length;return '<p>Your change is a <b>weighted average</b>: each part’s change, weighted by its share of your money.</p><p>'+(n<2?'Now move the slider and try the bad month again.':d.good?'Less in the market means smaller drops, and smaller gains in good months too.':'Now try a good month.')+'</p>';},
   alt:'If 70% of your money is in the market and the market falls 10%, that part falls 10%, so your total falls 7% (plus a sliver of cash interest). Half in, half out: about half the drop, and half the gain.',
   ui:[{type:'range',key:'mix',min:0,max:100,step:10,val:100,label:'In the market',fmt:v=>v+'%',stops:[{v:0,l:'All cash'},{v:50,l:'Half'},{v:100,l:'All in'}]},
     {type:'button',label:'📉 Try a bad month (market −10%)',pulse:true,act(S){demoMonth(S,DEMO.bad);}},
     {type:'button',label:'📈 Try a good month (market +8%)',act(S){demoMonth(S,DEMO.good);}},
     {type:'button',label:'Back to $1,000',ghost:true,act(S){const d=S.v.demo;d.inv=1000*S.v.mix/100;d.cash=1000-d.inv;d.fl=null;},show:S=>!!S.v.demo.last}],
   todo:[{t:'Try a bad month at two different mixes',ok:S=>Object.keys(S.v.demo.tried).length>=2},{t:'Try a good month',ok:S=>!!S.v.demo.good},{t:'Tap each part of the formula',ok:S=>S.v.termsHit&&S.v.termsHit.s&&S.v.termsHit.m}],
   strip:{terms:[{k:'s',html:'share in the market',note:'The fraction of your money in the index fund: 70% = 0.70. This is the part you choose.'},{k:'m',html:'market change',note:'What the market did this month, like −10%. You do not choose this part.'},{k:'c',html:'share in cash × cash change',note:'The rest of your money, earning a little T-bill interest.'}],ops:['×','+'],hint:'your change = share in the market × market change + share in cash × cash change'},
   enter(S){S.v.demo={inv:1000,cash:0,tried:{},good:0,last:null,fl:null};S.v.mix=100;},
   draw:demoDraw},

  {rail:'Play 20 years',sources:[{"t": "Robert Shiller’s market data", "u": "https://shillerdata.com/", "d": "stocks, dividends, prices"}, {"t": "FRED: 3-month Treasury bill rate", "u": "https://fred.stlouisfed.org/series/TB3MS", "d": "the cash"}],title:'Live 20 real years, one month at a time',live:true,patience:600,next:'See which years these were',
   text:playText,
   alt:'Each month is a real month from history. Red is your money in the market, blue is your cash. You decide how much is in each. When the market falls hard, the game stops so you can decide, just like a real investor watching the news.',
   ui:[{type:'button',label:'▶ Start',pulse:true,act(S){S.v.g.running=true;},show:S=>!S.v.g.running&&S.v.g.t===0},
     {type:'button',label:'Stay put, keep going',act(S){S.v.g.alarm=null;S.v.g.running=true;},show:S=>!!S.v.g.alarm},
     {type:'button',label:'Sell half',ghost:true,act(S){const g=S.v.g;setMix(S,share(g)/2,'drop');g.alarm=null;g.running=true;},show:S=>!!S.v.g.alarm&&S.v.g.alarm.kind==='drop'&&share(S.v.g)>0.05},
     {type:'button',label:'Sell everything',ghost:true,act(S){const g=S.v.g;setMix(S,0,'drop');g.alarm=null;g.running=true;},show:S=>!!S.v.g.alarm&&S.v.g.alarm.kind==='drop'&&share(S.v.g)>0.05},
     {type:'button',label:'Buy back in, all of it',ghost:true,act(S){const g=S.v.g;setMix(S,1,'rally');g.alarm=null;g.running=true;},show:S=>!!S.v.g.alarm&&S.v.g.alarm.kind==='rally'},
     {type:'button',label:'Buy back half',ghost:true,act(S){const g=S.v.g;setMix(S,share(g)+(1-share(g))/2,'rally');g.alarm=null;g.running=true;},show:S=>!!S.v.g.alarm&&S.v.g.alarm.kind==='rally'},
     {type:'range',key:'mix',min:0,max:100,step:10,val:100,label:'In the market',fmt:v=>v+'%',stops:[{v:0,l:'All cash'},{v:50,l:'Half'},{v:100,l:'All in'}],on(S,v){setMix(S,v/100,'slider');},show:S=>!S.v.g.done},
     {type:'button',label:'⏸ Pause',ghost:true,act(S){S.v.g.running=false;},show:S=>S.v.g.running&&!S.v.g.alarm&&!S.v.g.done},
     {type:'button',label:'▶ Keep going',act(S){S.v.g.running=true;},show:S=>!S.v.g.running&&S.v.g.t>0&&!S.v.g.alarm&&!S.v.g.done},
     {type:'button',label:'⏩ Faster',ghost:true,act(S){S.v.g.fast=!S.v.g.fast;},show:S=>S.v.g.running&&!S.v.g.alarm&&!S.v.g.fast},
     {type:'button',label:'Play a different 20 years',ghost:true,act(S){newGame(S);},show:S=>S.v.g.done}],
   todo:[{t:'Start the clock',ok:S=>S.v.g.t>0},{t:'Make it through 20 years',ok:S=>S.v.g.done}],
   enter(S){if(!S.v.g)newGame(S);S.v.mix=Math.round(share(S.v.g)*10)*10;},
   tick:playTick,draw:playDraw},

  {rail:'The reveal',sources:[{"t": "Robert Shiller’s market data", "u": "https://shillerdata.com/", "d": ""}, {"t": "FRED: 3-month Treasury bill rate", "u": "https://fred.stlouisfed.org/series/TB3MS", "d": ""}],title:'Which years were they, and how did you do?',live:true,
   text:revealText,
   alt:'Person A never sold, so A rode every drop down and every climb back up. Person B sold after a 20% drop and waited for the market to reach its old high again before buying back, so B missed the entire climb from the bottom back to the old high.',
   ui:[{type:'button',label:'📅 Show the years',pulse:true,act(S){S.v.rv=1;S.v.rvT=S.t;},show:S=>!S.v.rv},
     {type:'button',label:'👥 Bring in Person A and B',pulse:true,act(S){S.v.tw=1;S.v.twT=S.t;},show:S=>S.v.rv&&!S.v.tw},
     {type:'button',label:'Play a different 20 years',ghost:true,act(S){newGame(S);Story.go(2);},show:S=>!!S.v.tw}],
   todo:[{t:'Show the years',ok:S=>!!S.v.rv},{t:'Bring in Person A and B',ok:S=>!!S.v.tw},{t:'Tap each part of the formula',ok:S=>S.v.termsHit&&S.v.termsHit.d&&S.v.termsHit.g}],
   strip:{terms:[{k:'d',html:'drop',note:'How far it fell, as a decimal: a 34% drop is 0.34. What is left is 1 − 0.34 = 0.66 of the money.'},{k:'g',html:'1 ÷ (1 − drop) − 1',note:'The gain needed to get back: 1 ÷ 0.66 − 1 = 0.52, a 52% gain. The gain is measured from the smaller, lower amount, so it is always bigger than the drop.'}],ops:['→'],hint:'gain needed to get back = 1 ÷ (1 − drop) − 1'},
   enter(S){if(!S.v.g||!S.v.g.done)finishFor(S);S.v.rv=S.v.rv||0;S.v.tw=S.v.tw||0;},
   draw:revealDraw},

  {rail:'Every 20 years',sources:[{"t": "Robert Shiller’s market data", "u": "https://shillerdata.com/", "d": ""}, {"t": "FRED: 3-month Treasury bill rate", "u": "https://fred.stlouisfed.org/series/TB3MS", "d": ""}],title:'Every stretch since 1934 at once',live:true,
   links:[{t:'Investor.gov: compound interest calculator',u:'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator',d:'the U.S. SEC’s free calculator'},
     {t:'Who gets a head start?',u:'headstart.html',d:'Trump Accounts, a Roth IRA, 22 vs 32'},{t:'What if there’s nothing to invest?',u:'nothing.html',d:'Social Security and layers of insulation'},
     {t:'Robert Shiller’s market data',u:'https://shillerdata.com/',d:'the stock data in this game'},{t:'FRED: 3-month Treasury bill rate',u:'https://fred.stlouisfed.org/series/TB3MS',d:'the cash data'}],
   text:funText,
   alt:'A one-year stretch is like one game: a good team can lose. A 20-year stretch is like a whole career: the bad games are still in there, but they are outnumbered. The dots get closer together because good and bad years average out over a long stretch.',
   ui:[{type:'range',key:'L',min:1,max:30,step:1,val:1,label:'Length of each stretch',fmt:v=>v+(v>1?' years':' year'),stops:[{v:1,l:'1'},{v:5,l:'5'},{v:10,l:'10'},{v:20,l:'20'},{v:30,l:'30'}],on(S){S.v.fprev=S.v.fnow;S.v.fT=S.t;S.v.sel=null;S.v.seenL[S.v.L]=1;}},
     {type:'seg',key:'real',val:'nom',label:'Dollars',opts:[{v:'nom',l:'Before inflation'},{v:'real',l:'After inflation'}],on(S){S.v.fprev=S.v.fnow;S.v.fT=S.t;S.v.seenReal=1;}},
     {type:'seg',key:'asset',val:'stocks',label:'Money in',opts:[{v:'stocks',l:'Stocks'},{v:'cash',l:'Cash (T-bills)'}],on(S){S.v.fprev=S.v.fnow;S.v.fT=S.t;S.v.seenCash=1;}}],
   todo:[{t:'Slide to 20 years',ok:S=>!!S.v.seenL[20]},{t:'Switch to after inflation',ok:S=>!!S.v.seenReal},{t:'Tap each part of the formula',ok:S=>S.v.termsHit&&S.v.termsHit.e&&S.v.termsHit.n}],
   strip:{terms:[{k:'e',html:'(end ÷ start)',note:'How many times bigger the money got. $1,000 → $8,000 is 8 times.'},{k:'n',html:'^(1 ÷ years)',note:'Undo the years of growth: the number that, multiplied by itself once per year, makes 8. For 20 years: 8^(1/20) = 1.110.'},{k:'m',html:'− 1',note:'1.110 − 1 = 0.110: an 11.0% growth rate per year.'}],ops:['',''],hint:'growth per year = (end ÷ start)^(1 ÷ years) − 1'},
   enter(S){S.v.L=S.v.L||1;S.v.seenL={};S.v.seenL[S.v.L]=1;S.v.fprev=null;S.v.fT=0;S.v.sel=null;},
   click(S,x,y){const L=S.v.L,v=funnel(L,S.v.asset,S.v.real==='real'),X=s=>110+(s+0.5)/NY*780,Y=r=>470-(clamp(r,-0.4,0.6)+0.4)/1.0*420;let best=null,bd=18;
     v.forEach((r,s)=>{const d=Math.hypot(X(s)-x,Y(r)-y);if(d<bd){bd=d;best=s;}});S.v.sel=best;},
   draw:funDraw},

  {rail:'Tell it',title:'Now you tell the story',tell:true}
  ]});
})();

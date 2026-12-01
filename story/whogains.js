/* Raider FinanceLab story: "Who really gains? Think again."  Written Dec 1, 2026. Needs story-kit.js.
   A critical-thinking page: who gains when markets rise, when the rich give, when some people know first, and when we give.
   Precise terms: "insider trading" means trading on material, nonpublic information, which is illegal; the page uses it only
   for the law itself. Everything else is labeled as disclosed, reported, suspected, or what critics or defenders say.
   Sources (checked Dec 1, 2026) are listed in the About text. Numbers recomputed in code below where they are arithmetic. */
(function(){
'use strict';
const {clamp,lerp,ease,rr,txt,pill,arrow,ring}=Story.h;
const W=1200,H=560;
const C={ink:'#26262b',soft:'#5d5d66',rj:'#C11430',green:'#1f7a45',blue:'#2f6db5',gold:'#b26a00',gray:'#9aa1ab',purple:'#6d3fa8',paper:'#fbfaf7',sea:'#2a6f97'};
const M=v=>v>=1e12?'$'+(v/1e12).toFixed(v>=1e13?1:2)+' trillion':v>=1e9?'$'+(v/1e9).toFixed(v>=1e10?1:2)+' billion':v>=1e6?'$'+(v/1e6).toFixed(1)+' million':'$'+Math.round(v).toLocaleString('en-US');
const bg=ctx=>{ctx.fillStyle=C.paper;ctx.fillRect(0,0,W,H);};
function wrap(ctx,s,x,y,w,lh,o){ctx.font=(o.w||500)+' '+(o.s||14)+'px "Segoe UI",system-ui,sans-serif';let line='',yy=y;
  s.split(' ').forEach(wd=>{const t=line?line+' '+wd:wd;if(ctx.measureText(t).width>w&&line){txt(ctx,line,x,yy,o);line=wd;yy+=lh;}else line=t;});if(line)txt(ctx,line,x,yy,o);return yy;}
function card(ctx,x,y,w,h,col){ctx.fillStyle='#fff';rr(ctx,x,y,w,h,12);ctx.fill();ctx.strokeStyle=col||'#d5d9de';ctx.lineWidth=col?2:1.2;ctx.stroke();}

/* ---------- step 1: a rising tide ---------- */
// Fed DFA, Q1 2026, corporate equities and mutual fund shares (outside retirement plans): shares of the total by wealth group
const GRP=[{l:'Top 1%',pop:0.01,sh:0.502,c:'#8e1022'},{l:'Next 9%',pop:0.09,sh:0.372,c:C.rj},{l:'Next 40%',pop:0.40,sh:0.116,c:'#e58a99'},{l:'Bottom 50%',pop:0.50,sh:0.010,c:C.blue}];
const HH=136e6; // about 136 million households (Fed DFA group counts, Q1 2026)
const per=(g,rise)=>rise*g.sh/(g.pop*HH);
function tideDraw(ctx,S){bg(ctx);const rise=1e12,picked=S.picks.tide!=null,k=picked?ease(clamp((S.t-(S.v.pT||0))/2,0,1)):0;
  // sky and sea
  ctx.fillStyle='#e9f1f6';ctx.fillRect(0,0,W,H);const sea=400-k*60;ctx.fillStyle=C.sea;ctx.globalAlpha=.85;ctx.fillRect(0,sea,W,H-sea);ctx.globalAlpha=1;
  // the dock: people with no boat
  ctx.fillStyle='#8a6a4a';ctx.fillRect(0,330,150,18);for(let i=0;i<5;i++){ctx.fillStyle='#5d5d66';ctx.beginPath();ctx.arc(24+i*26,308,8,0,7);ctx.fill();ctx.fillRect(18+i*26,316,12,14);}
  txt(ctx,'No boat',75,370,{s:13,w:700,c:'#fff',a:'center'});
  // boats: hull length shows each household's share
  GRP.forEach((g,i)=>{const x=210+i*240,len=clamp(Math.sqrt(per(g,rise)/per(GRP[3],rise))*14,26,200),y=sea-12;
    ctx.fillStyle=g.c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y);ctx.lineTo(x+len-14,y+22);ctx.lineTo(x+12,y+22);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#5d5d66';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+len/2,y);ctx.lineTo(x+len/2,y-Math.max(20,len*0.5));ctx.stroke();
    txt(ctx,g.l,x,y-Math.max(26,len*0.5)-8,{s:15,w:800,c:C.ink});
    if(picked)txt(ctx,'+'+M(per(g,rise)*k)+' each',x,y+48,{s:16,w:800,c:'#fff'});});
  txt(ctx,picked?'The tide: household stock rises $1 trillion':'If household stock rises $1 trillion, where does it go?',600,40,{s:20,w:800,c:C.ink,a:'center'});
  if(picked&&k>0.95){card(ctx,780,450,390,90);txt(ctx,'Every boat rose the same 1.8%.',800,478,{s:14,w:700,c:C.ink});
    txt(ctx,'Bigger boats gained more dollars.',800,500,{s:14,c:C.ink});txt(ctx,'People with no boat gained nothing.',800,522,{s:14,c:C.ink});}}

/* ---------- step 2: a gift, and who else gains ---------- */
const MKT=78.7e12,GIFT=6.25e9,DELLNW=148e9;
function giftDraw(ctx,S){bg(ctx);const share=GIFT/MKT,bump=DELLNW*share;
  txt(ctx,'A $6.25 billion gift, measured against everything it could touch',60,40,{s:20,w:800,c:C.ink});
  // the market as a square; the gift as a speck
  const x=60,y=70,s=360;ctx.fillStyle='#e3e6ea';ctx.fillRect(x,y,s,s);const g=Math.max(2,s*Math.sqrt(share));ctx.fillStyle=C.rj;ctx.fillRect(x+s-g-10,y+s-g-10,g,g);
  ring(ctx,x+s-10-g/2,y+s-10-g/2,10,S.t);
  txt(ctx,'U.S. stock market: $78.7 trillion',x,y+s+26,{s:15,w:800,c:C.ink});txt(ctx,'The red speck: the Dells’ $6.25 billion (0.008%)',x,y+s+48,{s:14,c:C.rj});
  // possible gains for the giver
  const cards=[['If the gift lifted every stock price by its share','Dell’s fortune (about $148 billion) would grow about '+M(bump)+'. That is about '+(bump/GIFT*100).toFixed(1)+'% of what they gave.',C.green,'measured: small'],
    ['Reputation and goodwill','Praise, and a public event with the President. Real, but no one can put a dollar figure on it.',C.gold,'not measured'],
    ['Companies that match deposits','Firms like BlackRock and Robinhood said they will match contributions. A child’s first account can mean a customer for life.',C.purple,'not measured'],
    ['What the Dells say','They hope it gets families to open the accounts and add even small amounts, so the money grows with the market.',C.blue,'their stated aim']];
  cards.forEach(([t,b,col,tag],i)=>{const cx=470,cy=70+i*112,on=S.v.open[i];card(ctx,cx,cy,680,100,on?col:null);
    txt(ctx,t,cx+18,cy+28,{s:16,w:800,c:col});pill(ctx,tag,cx+600,cy+24,{s:12,bg:'#fff',bd:col,c:col});
    if(on)wrap(ctx,b,cx+18,cy+54,640,20,{s:14.5,c:C.ink});else txt(ctx,'Tap to open',cx+18,cy+60,{s:14,c:C.soft});});}

/* ---------- step 3: who knows first? Congress ---------- */
function congressDraw(ctx,S){bg(ctx);
  txt(ctx,'2025: 311 members of Congress disclosed stock portfolios',60,40,{s:20,w:800,c:C.ink});
  const x0=70,y0=80;for(let i=0;i<311;i++){const r=Math.floor(i/26),c=i%26;ctx.fillStyle=i<100?C.rj:'#d9dde2';ctx.beginPath();ctx.arc(x0+c*20,y0+r*20,7.5,0,7);ctx.fill();}
  txt(ctx,'100 beat the S&P 500 (+16.8%). 211 did not.',x0,y0+12*20+16,{s:16,w:800,c:C.rj});
  const rx=640;card(ctx,rx,70,520,410);
  txt(ctx,'The rules',rx+20,102,{s:17,w:800,c:C.ink});
  ['Insider trading means buying or selling on important information','the public does not have. It is illegal for everyone, members included.',
   'Since 2012 (the STOCK Act), members must report trades within 45 days.','Trackers turn those reports into public lists anyone can follow.',
   'July 22, 2026: the House passed a partial ban (232–198). Members,','spouses and children could not buy new stocks. It leaves out the',
   'President, Vice President and Cabinet, and it added a voter-ID rule;','critics in both parties objected. The Senate has not passed it.']
   .forEach((l,i)=>txt(ctx,l,rx+20,136+i*24+(i>=2?14:0)+(i>=4?14:0),{s:14.5,c:C.ink}));
  txt(ctx,'Average 2025 return: Republicans +17.3%, Democrats +14.4%.',rx+20,410,{s:14,w:700,c:C.ink});
  txt(ctx,'Source: Unusual Whales 2025 report, as reported by Benzinga and Motley Fool.',rx+20,436,{s:12.5,c:C.soft});}

/* ---------- step 4: two well-known cases, to scale ---------- */
function casesDraw(ctx,S){bg(ctx);const mode=S.v.cmp;
  txt(ctx,'Two well-known cases, drawn to scale',60,40,{s:20,w:800,c:C.ink});
  const A=mode==='nw'?[274e6,7e9]:[130e6,2.7e9],lab=mode==='nw'?['Pelosi household: estimated net worth','Trump: estimated net worth']:['Pelosi household: estimated stock profits over 37 years','Trump: estimated gain since winning in 2024'];
  const sc=380/Math.sqrt(7e9);[[A[0],C.blue,lab[0]],[A[1],C.rj,lab[1]]].forEach(([v,col,l],i)=>{const s=Math.max(6,Math.sqrt(v)*sc),x=i?420:90,y=480-s;
    ctx.fillStyle=col;ctx.globalAlpha=.85;ctx.fillRect(x,y,s,s);ctx.globalAlpha=1;txt(ctx,M(v),x,y-12,{s:18,w:800,c:col});wrap(ctx,l,x,506,i?380:300,18,{s:13.5,w:700,c:C.ink});});
  const rx=830;card(ctx,rx,70,340,420);txt(ctx,'Read this carefully',rx+18,100,{s:16,w:800,c:C.ink});
  const notes=mode==='nw'?['Pelosi: about $274 million (Quiver Quantitative, Jan 2026). Her husband, a venture capitalist, is reported to make most of the trades.','Trump: about $7 billion (Forbes, Sep 2026), mostly from business ventures, including crypto.']:
    ['Pelosi: at least $130 million in stock profits since 1987 (New York Post analysis of disclosures). 2025 return: +20.1%.','Trump: about $2.7 billion more than when he won the 2024 election (Forbes). About $1.2 billion came from crypto businesses in 2025 (his disclosure, via AP).'];
  let yy=130;notes.forEach(n=>{yy=wrap(ctx,n,rx+18,yy,304,19,{s:13.5,c:C.ink})+30;});
  wrap(ctx,'These are different kinds of gains. Neither has been charged with a crime over these trades. Pelosi’s trades are reported as mostly her husband’s; the Trump Organization says outside managers make Trump’s.',rx+18,yy,304,19,{s:13.5,w:700,c:C.rj});}

/* ---------- step 5: betting on secrets ---------- */
function betDraw(ctx,S){bg(ctx);const p=S.v.price/100,stake=S.v.stake,shares=stake/p,win=shares*1,profit=win-stake;
  txt(ctx,'A prediction market: each “yes” share pays $1 if it happens, $0 if not',60,40,{s:19,w:800,c:C.ink});
  card(ctx,60,70,520,300);txt(ctx,'You pay',80,104,{s:15,c:C.soft});txt(ctx,(p*100).toFixed(0)+'¢ a share',80,140,{s:30,w:800,c:C.ink});
  txt(ctx,'The price is the crowd’s guess at the chance: '+(p*100).toFixed(0)+'%.',80,172,{s:14.5,c:C.ink});
  txt(ctx,'Stake '+M(stake)+' → '+Math.round(shares).toLocaleString('en-US')+' shares',80,214,{s:16,w:700,c:C.ink});
  txt(ctx,'If it happens: '+M(win)+' back',80,252,{s:18,w:800,c:C.green});txt(ctx,'Profit: '+M(profit)+' ('+Math.round(profit/stake*100)+'%)',80,282,{s:18,w:800,c:C.green});
  txt(ctx,'If it doesn’t: you lose '+M(stake),80,316,{s:16,w:700,c:C.rj});
  // a bar: price vs payout
  const bx=620,by=80,bh=280;ctx.fillStyle='#e3e6ea';rr(ctx,bx,by,80,bh,8);ctx.fill();ctx.fillStyle=C.ink;rr(ctx,bx,by+bh*(1-p),80,bh*p,8);ctx.fill();
  txt(ctx,'$1',bx+90,by+10,{s:14,w:700});txt(ctx,(p*100).toFixed(0)+'¢',bx+90,by+bh*(1-p)+16,{s:14,w:700});
  card(ctx,760,70,410,420);txt(ctx,'Before the Feb 28, 2026 strike on Iran',780,102,{s:16,w:800,c:C.ink});
  let yy=134;['Six new accounts won about $1.2 million betting on a strike by that date, hours before it began (Bubblemaps, via CoinDesk).',
    'One account made about $515,000 in a day; its first trade came 71 minutes before the news broke (via American Banker).',
    'No one is named here. “Suspected” means no one has been proven to have used secret information.',
    'Kalshi’s rules ban insider trading; it has fined users before. Using secret government information to profit can be a crime.']
   .forEach(n=>{yy=wrap(ctx,n,780,yy,370,19,{s:13.5,c:C.ink})+28;});}

/* ---------- step 6: "they'll just steal it" ---------- */
const CPI=[['United States',64],['Dominican Republic',37],['Ecuador',33],['Panama',33],['Peru',30],['Mexico',27],['Honduras',22]];
function stealDraw(ctx,S){bg(ctx);const ov=S.v.ov/100,lk=S.v.lk/100,reach=100*(1-ov)*(1-lk);
  txt(ctx,'Corruption Perceptions Index 2025 (0 = very corrupt, 100 = very clean)',60,40,{s:17,w:800,c:C.ink});
  CPI.forEach(([n,v],i)=>{const y=70+i*40;txt(ctx,n,250,y+20,{s:14.5,w:700,c:C.ink,a:'right'});ctx.fillStyle='#e3e6ea';rr(ctx,262,y+4,300,22,6);ctx.fill();ctx.fillStyle=i?C.gold:C.blue;rr(ctx,262,y+4,300*v/100,22,6);ctx.fill();txt(ctx,String(v),270+300*v/100,y+21,{s:14,w:800,c:C.ink});});
  txt(ctx,'Transparency International. The U.S. score is its lowest ever.',60,370,{s:12.5,c:C.soft});
  // where $100 goes
  card(ctx,620,60,550,300);txt(ctx,'Follow $100',640,92,{s:17,w:800,c:C.ink});
  const bx=640,bw=510,by=110;ctx.fillStyle=C.gold;ctx.fillRect(bx,by,bw*ov,40);ctx.fillStyle=C.rj;ctx.fillRect(bx+bw*ov,by,bw*(1-ov)*lk,40);ctx.fillStyle=C.green;ctx.fillRect(bx+bw*(ov+(1-ov)*lk),by,bw*(1-ov)*(1-lk),40);
  txt(ctx,'Running the group: $'+(100*ov).toFixed(0),bx,by+64,{s:14,w:700,c:C.gold});txt(ctx,'Stolen: $'+(100*(1-ov)*lk).toFixed(2),bx+200,by+64,{s:14,w:700,c:C.rj});txt(ctx,'Reaches the program: $'+reach.toFixed(2),bx+bw,by+64,{s:14,w:800,c:C.green,a:'right'});
  let yy=214;['A World Bank study of the 22 most aid-dependent countries found that aid payments lined up with jumps in deposits in offshore havens: an estimated 7.5% leaked, more where aid was a bigger share of the economy.',
   'Charity watchdogs disagree about overhead: three of them said in 2013 that the overhead ratio is a poor measure; CharityWatch says the ratios are essential.']
   .forEach(n=>{yy=wrap(ctx,n,640,yy,510,19,{s:13.5,c:C.ink})+26;});
  txt(ctx,'Some is lost. Most is not. The question is how much, and where.',60,420,{s:17,w:800,c:C.ink});}

/* ---------- step 7: follow $1 ---------- */
function oneDraw(ctx,S){bg(ctx);const d=S.v.give,net=d/6,smc=d/7,livesN=d/5500,livesS=d/4000;
  txt(ctx,'Follow your dollars to what they buy (GiveWell estimates)',60,40,{s:20,w:800,c:C.ink});
  card(ctx,60,70,540,300);txt(ctx,'You give '+M(d),80,104,{s:22,w:800,c:C.ink});
  // nets drawn
  const n=Math.min(60,Math.floor(net));for(let i=0;i<n;i++){const x=90+(i%15)*32,y=130+Math.floor(i/15)*34;ctx.strokeStyle=C.blue;ctx.lineWidth=1.4;ctx.strokeRect(x,y,24,22);ctx.beginPath();ctx.moveTo(x,y+11);ctx.lineTo(x+24,y+11);ctx.moveTo(x+12,y);ctx.lineTo(x+12,y+22);ctx.stroke();}
  txt(ctx,'≈ '+Math.floor(net).toLocaleString('en-US')+' bed nets (about $6 each)'+(net>60?', 60 drawn':''),80,290,{s:15,w:700,c:C.blue});
  txt(ctx,'or ≈ '+Math.floor(smc).toLocaleString('en-US')+' children protected from malaria for a season (about $7)',80,316,{s:14.5,c:C.ink});
  txt(ctx,'Expected lives saved: '+livesN.toFixed(livesN<1?3:1)+' (nets) to '+livesS.toFixed(livesS<1?3:1)+' (medicine)',80,348,{s:15,w:800,c:C.green});
  card(ctx,630,70,540,420);txt(ctx,'Two sides',650,102,{s:17,w:800,c:C.ink});
  let yy=134;['Peter Singer (TED, 2013): if you can help, give where it does the most good, and use evidence to find out where that is. Evaluators like GiveWell trace a dollar to a result.',
   'Critics: what is easy to count can crowd out what matters but is hard to count, like justice, dignity or changing the system that keeps people poor.',
   'Catholic social teaching adds subsidiarity: decisions belong as close as possible to the people affected. Ask who chooses, and whether the people helped have a voice.']
   .forEach(n=>{yy=wrap(ctx,n,650,yy,500,19,{s:14,c:C.ink})+28;});}

/* ---------- tell it ---------- */
const fr=fn=>ctx=>{ctx.save();ctx.beginPath();ctx.rect(0,0,300,193.3);ctx.clip();ctx.fillStyle='#f4f6f8';ctx.fillRect(0,0,300,194);fn(ctx);ctx.restore();};
const FRAMES=[
 {label:'When the market rises, bigger boats gain more dollars; no boat, no gain',draw:fr(ctx=>{ctx.fillStyle=C.sea;ctx.fillRect(0,120,300,74);[[30,20],[110,60],[200,90]].forEach(([x,l])=>{ctx.fillStyle=C.rj;ctx.fillRect(x,105,l,15);});})},
 {label:'A gift can help others and still bring the giver something; measure what you can',draw:fr(ctx=>{ctx.fillStyle='#e3e6ea';ctx.fillRect(40,20,150,150);ctx.fillStyle=C.rj;ctx.fillRect(176,156,6,6);})},
 {label:'Some people may know first; disclosure lets the public check',draw:fr(ctx=>{for(let i=0;i<60;i++){ctx.fillStyle=i<20?C.rj:'#d9dde2';ctx.beginPath();ctx.arc(30+(i%12)*20,40+Math.floor(i/12)*22,7,0,7);ctx.fill();}})},
 {label:'Buying “yes” cheap before secret news is announced can pay off hugely',draw:fr(ctx=>{ctx.fillStyle='#e3e6ea';ctx.fillRect(130,20,50,150);ctx.fillStyle=C.ink;ctx.fillRect(130,145,50,25);})},
 {label:'Some aid is lost to corruption and overhead, but most reaches programs',draw:fr(ctx=>{ctx.fillStyle=C.gold;ctx.fillRect(20,80,40,30);ctx.fillStyle=C.rj;ctx.fillRect(60,80,15,30);ctx.fillStyle=C.green;ctx.fillRect(75,80,205,30);})},
 {label:'Follow a dollar to a result, and ask who decides',draw:fr(ctx=>{for(let i=0;i<10;i++){ctx.strokeStyle=C.blue;ctx.strokeRect(30+i*25,80,20,18);}})}];

const PICK1=['About $500 billion','About $100 billion','About $10 billion','Every household gets the same, about $7,350'];
Story.start({
  id:'whogains',title:'Who really gains? Think again',W,H,labHref:'../index.html',endLabel:'Back to FinanceLab',
  about:'<p><b>Sources (checked Dec 1, 2026).</b> Who owns stock: Federal Reserve Distributional Financial Accounts, Q1 2026 (stock and mutual funds outside retirement plans), via FRED. Market size: Siblis Research, U.S. market value at Sep 30, 2026. Dell gift and net worth: AP (Dec 2, 2025; Forbes estimate). Congress: Unusual Whales 2025 report (via Benzinga, Motley Fool); STOCK Act deadline (Roll Call); House vote on the Stop Insider Trading Act (ABC News, Bloomberg Government, July 2026). Pelosi: Quiver Quantitative (Jan 2026); New York Post analysis (via Fox News and AOL); Benzinga (2025 return). Trump: Forbes (Sep 2026); AP report on his 2025 disclosure; OGE filings for Q1 2026 (via Yahoo Finance, CBS News); Trump Organization statements; reporting on the X tracker account (IBTimes, July 2026). Prediction markets: CoinDesk, American Banker, CNN (March 2026). Corruption: Transparency International CPI 2025. Aid: Andersen, Johannesen and Rijkers, World Bank (2020; Journal of Political Economy 2022). Overhead: the 2013 Overhead Myth letter (GuideStar, Charity Navigator, BBB Wise Giving Alliance) and CharityWatch. Giving: Peter Singer, TED 2013; GiveWell top charities page (Sep 2025) and blog (2026).</p><p><b>What is simplified.</b> Step 1 uses stock held outside retirement accounts; counting 401(k)s spreads gains a little more widely. Step 2’s “if the gift lifted every price” is a thought experiment that overstates the effect. In step 6 the sliders are yours; 7.5% is the study’s average estimate, not a fact about any one gift. No one on this page has been charged with insider trading over the trades described.</p>',
  tell:{frames:FRAMES,terms:['tide|boat|own','gift|motive|giver','insider|disclose|45 days','prediction|price|chance','corruption|overhead|leak','GiveWell|Singer|subsidiarity'],
    nudge:'For each picture ask: who gains, and how do we know?',done:'<b>That is the story.</b> Now tell it in your own words.',
    prompt:'Someone says, “A rising tide lifts all boats,” and someone else says, “Don’t give; it just gets stolen.” Answer both with what you saw, including numbers. Use “because” and “so”.',placeholder:'A rising market helps people who own stock because… so… Most aid is not stolen because…'},
  chapters:[
  {rail:'Rising tide',sources:[{"t": "Federal Reserve: Distributional Financial Accounts", "u": "https://www.federalreserve.gov/releases/z1/dataviz/dfa", "d": "who owns what, by wealth group"}, {"t": "FRED: share of stock held by the 50th–90th percentiles", "u": "https://fred.stlouisfed.org/series/WFRBSN40176", "d": "11.6% in Q1 2026"}, {"t": "FRED: share held by the 90th–99th percentiles", "u": "https://fred.stlouisfed.org/data/WFRBSN09149", "d": "37.2% in Q1 2026"}, {"t": "PennyCalc: the Fed numbers as a table", "u": "https://pennycalc.com/stock-market-ownership/history/", "d": "top 1% 50.2%, bottom half 1.1%, household counts"}],title:'A rising tide lifts all boats. Equally?',live:true,
   predict:{key:'tide',q:'The stock that U.S. households own (outside retirement accounts, about $55 trillion) rises by $1 trillion. About how much of that goes to the bottom half of households?',opts:PICK1,right:2,grade:true,after:i=>i===2?'Right. Watch the harbor.':'Watch the harbor.'},
   text(S){return S.picks.tide==null?'<p class="why">More people investing sounds good for everyone. Who gains the most?</p>':'<p>Gains go to owners, in proportion to what they own. The top 1% own about half of household stock outside retirement accounts, so they get about <b>$500 billion</b>: roughly <b>'+M(per(GRP[0],1e12))+' per household</b>. The bottom half gets about <b>$10 billion</b>: roughly <b>'+M(per(GRP[3],1e12))+'</b> each.</p><p>So new money pouring into the market helps everyone who owns stock, and helps the biggest owners most.</p>';},
   alt:'Imagine a pizza that gets 30% bigger. Everyone keeps the same share of slices, so the person with half the pizza gains far more than the person with one bite.',
   tick(S){if(S.picks.tide!=null&&!S.v.pD){S.v.pD=1;S.v.pT=S.t;}},
   draw:tideDraw},
  {rail:'A gift',sources:[{"t": "AP: the Dells’ $6.25 billion gift", "u": "https://finance.yahoo.com/news/michael-susan-dell-donate-6-130046758.html", "d": "$250 per child; Forbes net worth $148 billion"}, {"t": "AP: what the Dells hope it does", "u": "https://www.inquirer.com/news/nation-world/michael-susan-dell-philanthrophy-donation-trump-accounts-20251202.html", "d": "their stated aim"}, {"t": "Siblis Research: U.S. stock market value", "u": "https://siblisresearch.com/data/us-stock-market-value/", "d": "$78.7 trillion, Sep 30, 2026"}, {"t": "ABC News: companies that will match deposits", "u": "https://abcnews.com/news/story/trump-accounts-start-july-4-parents/?id=134416060", "d": "BlackRock, Robinhood and others"}],title:'A big gift: who else gains?',live:true,
   text(S){return '<p>Michael and Susan Dell pledged <b>$6.25 billion</b> to put $250 in the Trump Accounts of 25 million children age 10 and under. It is new money flowing into stock index funds.</p><p>Could it help the giver? <b>Measure what you can.</b> Tap each card. A gift can do real good and bring the giver something at the same time. The question is how much of each.</p>';},
   alt:'Think of a school donor whose name goes on the gym. The gym is real and helps students; the name on the wall is real too. Both can be true. What matters is measuring each honestly.',
   todo:[{t:'Open all four cards',ok:S=>Object.keys(S.v.open).length>=4}],
   enter(S){S.v.open=S.v.open||{};},
   click(S,x,y){if(x>470&&x<1150){const i=Math.floor((y-70)/112);if(i>=0&&i<4&&(y-70)%112<100)S.v.open[i]=1;}},
   draw:giftDraw},
  {rail:'Who knows first',sources:[{"t": "Motley Fool: Congress beat the market? (Unusual Whales data)", "u": "https://www.fool.com/research/congressional-stock-trading-who-trades-and-makes-the-most/", "d": "100 of 311 portfolios"}, {"t": "Benzinga: 2025 Congress traders", "u": "https://www.benzinga.com/news/politics/26/01/49980468/top-10-congress-stock-traders-2025-nancy-pelosi-marjorie-taylor-greene-both-bet-big-on-nvda-but-who", "d": "averages by party"}, {"t": "Roll Call: the STOCK Act and the 45-day rule", "u": "https://rollcall.com/2026/03/31/congress-stock-trading-ban-what-happened/", "d": ""}, {"t": "ABC News: the House vote, July 22, 2026", "u": "https://www.goodmorningamerica.com/news/story/house-passes-bill-ban-members-buying-stock-135001297", "d": "232–198"}, {"t": "Bloomberg Government: what the bill does", "u": "https://news.bloomberglaw.com/bloomberg-government-news/house-oks-republican-led-partial-ban-on-lawmaker-stock-trading", "d": ""}],title:'Who knows first? Members of Congress',live:true,
   text(S){return '<p><b>Insider trading</b> is trading on important information the public doesn’t have yet. It is illegal for everyone. Members of Congress can own stock but must report trades within 45 days, and trackers turn those reports into public lists.</p><p>In 2025, about <b>a third</b> of members’ portfolios beat the market. That alone doesn’t prove anyone knew anything early. Disclosure is how the public can check.</p>';},
   alt:'Beating the market sometimes isn’t proof of cheating; many investors do it by luck in a given year. What people worry about is timing: buying just before a law or contract they had a hand in. That is what disclosure lets reporters check.',
   links:[{t:'Congress.gov: the STOCK Act',u:'https://www.congress.gov/bill/112th-congress/senate-bill/2038',d:'the 2012 law'}],
   draw:congressDraw},
  {rail:'Two cases',sources:[{"t": "Quiver Quantitative: Pelosi’s disclosed trades and net worth", "u": "https://www.quiverquant.com/congresstrading/politician/Nancy+Pelosi-P000197", "d": ""}, {"t": "Fox News: the New York Post’s $130 million analysis", "u": "https://www.foxnews.com/politics/pelosi-earned-more-than-130-million-stock-profits-return-16930-during-time-congress-report.print", "d": ""}, {"t": "Yahoo Finance: who makes the Pelosi trades", "u": "https://finance.yahoo.com/news/nancy-pelosi-beat-market-581-162100416.html", "d": ""}, {"t": "Forbes: Trump’s net worth", "u": "https://www.forbes.com.au/?p=207237", "d": "$7 billion; $2.7 billion more since 2024"}, {"t": "AP: $1.2 billion from crypto in 2025", "u": "https://www.fox13news.com/news/trump-money-crypto-business-filings", "d": "from his federal disclosure"}, {"t": "CBS News: Trump’s 2026 trades and the Trump Organization’s answer", "u": "https://cbsnews.com/news/trump-stock-trades-2026", "d": ""}, {"t": "IBTimes: the tracker account on X", "u": "https://www.ibtimes.co.uk/trump-trading-tracker-suspended-x-1806703", "d": "suspended July 2, 2026"}, {"t": "KuCoin News: the account reinstated", "u": "https://www.kucoin.com/news/flash/trump-stock-tracker-account-suspended-and-reinstated-on-x", "d": "read with care"}],title:'Two well-known cases, side by side',live:true,
   text(S){return '<p>Trackers follow these two closely. Look at the size of each, and read what kind of gain it is.</p><p>A tracker for one stayed online for years. A tracker for the other was suspended by X a day after it launched in July 2026, then reinstated. X has rules requiring parody accounts to label themselves.</p><p class="why">Neither has been charged with a crime over these trades. Facts are not verdicts. You decide what questions they raise.</p>';},
   alt:'The picture uses area: a square twice as wide holds four times as much. Pelosi’s figures come mostly from decades of stock trading; Trump’s mostly from business ventures, especially crypto, during his presidency.',
   ui:[{type:'seg',key:'cmp',val:'gain',label:'Compare',opts:[{v:'gain',l:'Money gained'},{v:'nw',l:'Total net worth'}],on(S,v){S.v.seenC[v]=1;}}],
   todo:[{t:'Look at both comparisons',ok:S=>S.v.seenC.gain&&S.v.seenC.nw}],
   enter(S){S.v.seenC={};S.v.seenC[S.v.cmp||'gain']=1;},
   draw:casesDraw},
  {rail:'Betting on secrets',sources:[{"t": "CoinDesk: six accounts won about $1.2 million", "u": "https://www.coindesk.com/markets/2026/02/28/suspected-insiders-make-over-usd1-2-million-on-polymarket-ahead-of-u-s-strike-on-iran", "d": ""}, {"t": "American Banker: $515,000 in a day, 71 minutes early", "u": "https://www.americanbanker.com/news/iran-prediction-market-trades-spark-insider-trading-concerns", "d": ""}, {"t": "Al Jazeera: bought when the chance was 17%", "u": "https://www.aljazeera.com/economy/2026/3/4/traders-mint-money-on-betting-platforms-on-us-israel-strike-on-iran", "d": ""}, {"t": "CNN: Iran bets under scrutiny", "u": "https://www.cnn.com/2026/03/07/politics/iran-war-prediction-markets-polymarket-kalshi", "d": ""}],title:'Betting on secrets',live:true,
   text(S){const p=S.v.price/100;return '<p>On a prediction market, a “yes” share bought at '+(p*100).toFixed(0)+'¢ pays $1 if the event happens. Someone who <i>knows</i> what is coming buys cheap before everyone else knows.</p><p>Slide the price down to <b>17¢</b>, where one trader bought before the strike. A $10,000 stake pays back about $58,800: a profit of about $48,800.</p>';},
   alt:'A share at 17¢ means the crowd thinks there is about a 17% chance. If you know it is really 100%, every share is worth $1 to you. Profit per share = $1 − price.',
   ui:[{type:'range',key:'price',min:5,max:95,step:1,val:50,label:'Price of a “yes” share',fmt:v=>v+'¢',stops:[{v:17,l:'17¢'},{v:50,l:'50¢'},{v:90,l:'90¢'}],on(S,v){if(v<=20)S.v.low=1;}},
     {type:'range',key:'stake',min:100,max:100000,step:100,val:10000,label:'Money staked',fmt:v=>'$'+v.toLocaleString('en-US')}],
   todo:[{t:'Try a price of 20¢ or less',ok:S=>!!S.v.low},{t:'Tap each part of the formula',ok:S=>S.v.termsHit&&S.v.termsHit.s&&S.v.termsHit.p}],
   strip:{terms:[{k:'s',html:'shares = stake ÷ price',note:'$10,000 ÷ $0.17 ≈ 58,824 shares.'},{k:'p',html:'profit = shares × ($1 − price)',note:'58,824 × $0.83 ≈ $48,824 profit, if it happens. If not, the $10,000 is gone.'}],ops:['→'],hint:'profit if yes = (stake ÷ price) × ($1 − price)'},
   draw:betDraw},
  {rail:'“They’ll steal it”',sources:[{"t": "Transparency International: CPI 2025, all countries", "u": "https://www.transparency.org/en/cpi/2025", "d": ""}, {"t": "Transparency International: the Americas in 2025", "u": "https://www.transparency.org/en/press/corruption-perceptions-index-2025-corruption-across-americas-damaging-peoples-lives-is-fuelling-violence", "d": "Peru, Mexico, Ecuador, DR"}, {"t": "Transparency International: Honduras", "u": "https://www.transparency.org/en/countries/honduras", "d": "22"}, {"t": "World Bank: Elite Capture of Foreign Aid", "u": "https://openknowledge.worldbank.org/entities/publication/ceda22e7-2245-5951-8b6f-e9235ddc348f", "d": "7.5% leakage"}, {"t": "The Overhead Myth letter (2013)", "u": "https://www.charities.org/sites/default/files/OverheadMyth_Letter_July2013.pdf", "d": "GuideStar, Charity Navigator, BBB"}, {"t": "CharityWatch: why ratios matter", "u": "https://blog.charitywatch.org/?p=1311", "d": "the other side"}],title:'“Don’t give. They’ll just steal it.”',live:true,
   text(S){const ov=S.v.ov/100,lk=S.v.lk/100;return '<p>Two things people say: charities waste it on overhead, and corrupt officials keep aid. Both happen somewhere. Neither is the whole story.</p><p>With '+S.v.ov+'% for running the group and '+S.v.lk+'% stolen, <b>$'+(100*(1-ov)*(1-lk)).toFixed(2)+'</b> of $100 reaches the program. Running the group is not waste: it pays for staff, audits and tracking. Try the study’s 7.5%.</p>';},
   alt:'Corruption is real, and the countries students visit on immersion score low on the index. But the best evidence on aid finds leakage of a few percent to about a tenth, not most of it. And a charity that spends nothing on running itself can’t check whether its work works.',
   ui:[{type:'range',key:'ov',min:0,max:40,step:1,val:12,label:'Spent running the group',fmt:v=>v+'%'},{type:'range',key:'lk',min:0,max:30,step:0.5,val:7.5,label:'Lost to theft',fmt:v=>v+'%',stops:[{v:0,l:'0%'},{v:7.5,l:'7.5% (study)'},{v:30,l:'30%'}]}],
   links:[{t:'Transparency International: CPI 2025',u:'https://www.transparency.org/en/cpi/2025',d:'every country’s score'},{t:'World Bank: Elite Capture of Foreign Aid',u:'https://openknowledge.worldbank.org/entities/publication/ceda22e7-2245-5951-8b6f-e9235ddc348f',d:'the 7.5% study'}],
   draw:stealDraw},
  {rail:'Follow $1',sources:[{"t": "GiveWell: top charities", "u": "https://www.givewell.org/node/3505", "d": "$6 a net, $7 a child, cost per life saved"}, {"t": "GiveWell: malaria grants and lives saved", "u": "https://blog.givewell.org/2026/05/28/growing-givewells-largest-research-area-malaria/", "d": ""}, {"t": "TED: Peter Singer, 2013", "u": "https://www.ted.com/talks/peter_singer_the_why_and_how_of_effective_altruism", "d": "graphic footage at 0:30"}],title:'Follow a dollar to a result',live:true,
   text(S){return '<p>Peter Singer’s TED talk argues: if you can help, give where it does the most good, and find out where that is. Groups like <b>GiveWell</b> trace a dollar to what it buys: about <b>$6 for a bed net</b>, about <b>$7 to protect a child from malaria for a season</b>, and about $4,000–$5,500 per life saved.</p><p class="why">Then ask the harder questions on the right.</p>';},
   alt:'A bed net costs about $6. Not every net saves a life, because most children who sleep under one would have lived anyway. GiveWell estimates how many nets it takes, on average, to prevent one death: about $5,500 worth.',
   ui:[{type:'range',key:'give',min:10,max:5500,step:10,val:100,label:'You give',fmt:v=>'$'+v.toLocaleString('en-US'),stops:[{v:20,l:'$20'},{v:100,l:'$100'},{v:5500,l:'$5,500'}],on(S){S.v.moved=1;}}],
   links:[{t:'TED: The why and how of effective altruism',u:'https://www.ted.com/talks/peter_singer_the_why_and_how_of_effective_altruism',d:'Peter Singer, 2013 (contains 30 seconds of graphic footage starting at 0:30)'},{t:'GiveWell: top charities',u:'https://www.givewell.org/charities/top-charities',d:'how they trace a dollar'}],
   todo:[{t:'Change the amount',ok:S=>!!S.v.moved}],
   draw:oneDraw},
  {rail:'Tell it',title:'Now you tell the story',tell:true}
  ]});
})();

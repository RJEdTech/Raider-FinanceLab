/* Raider FinanceLab: shared money-through-real-history helpers (Dec 1, 2026).
   Used by headstart.js and nothing.js. Needs market-data.js (window.MKT) and story-kit.js.
   Every result is in TODAY'S DOLLARS: deposits are a fixed amount of buying power (they rise with prices),
   and the ending balance is divided by how much prices rose. No taxes, no fees. */
(function(){
'use strict';
const M=window.MKT,NY=M.s.length/12;
const sr=k=>M.s[k]/1e5, cpi=k=>M.c[k]/100;
/* plan(t) = dollars (today's) deposited at the start of month t; init = dollars at month 0 */
function run(st,months,plan,init){const a=st*12;let v=init||0;for(let t=0;t<months;t++){const k=a+t;v+=(plan?plan(t):0)*cpi(k)/cpi(a);v*=1+sr(k);}return v/(cpi(a+months)/cpi(a));}
function dist(years,plan,init){const v=[];for(let st=0;st+years<=NY;st++)v.push({st,v:run(st,years*12,plan,init)});const s=v.map(o=>o.v).sort((a,b)=>a-b);
  const med=s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2;return {all:v,n:v.length,lo:s[0],hi:s[s.length-1],med};}
const money=v=>v>=1e6?'$'+(v/1e6).toFixed(v>=1e7?1:2)+' million':'$'+Math.round(v).toLocaleString('en-US');
const money0=v=>'$'+Math.round(v).toLocaleString('en-US');
/* a lane: worst-to-best bar of every real stretch, with the median marked; linear axis, long bars run off with an arrow */
function lane(ctx,o){const {x,y,w,max,d,col,label,sub}=o,{txt,rr,pill,clamp}=Story.h,X=v=>x+Math.min(v,max)/max*w;
  txt(ctx,label,x-14,y+5,{s:15,w:800,c:'#26262b',a:'right'});if(sub)txt(ctx,sub,x-14,y+23,{s:12.5,c:'#5d5d66',a:'right'});
  ctx.fillStyle='#eef0f3';rr(ctx,x,y-9,w,18,9);ctx.fill();
  const a=d.lo>=max?x:X(d.lo),b=X(d.hi);ctx.fillStyle=col+'55';rr(ctx,a,y-9,Math.max(6,b-a),18,9);ctx.fill();
  if(o.dots){ctx.fillStyle=col;d.all.forEach(p=>{ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(X(p.v),y,3,0,7);ctx.fill();});ctx.globalAlpha=1;}
  const m=X(d.med);ctx.fillStyle=col;ctx.beginPath();ctx.arc(m,y,9,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.stroke();
  if(d.hi>max){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x+w+4,y-10);ctx.lineTo(x+w+18,y);ctx.lineTo(x+w+4,y+10);ctx.fill();}
  const lab=money(d.med);if(d.med>max)txt(ctx,'middle: '+lab+' (off the chart)',x+w-6,y-16,{s:15,w:800,c:col,a:'right',halo:4});
  else txt(ctx,lab,clamp(m,x+40,x+w-40),y-16,{s:15,w:800,c:col,a:'center',halo:4});
  return {m};}
function axis(ctx,x,y,w,max,steps){const {txt}=Story.h;for(let k=0;k<=steps;k++){const v=max*k/steps,xx=x+w*k/steps;ctx.strokeStyle='#e6e8ec';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx,58);ctx.lineTo(xx,y);ctx.stroke();
  txt(ctx,v>=1e6?'$'+(v/1e6).toFixed(1)+'M':v>=1000?'$'+Math.round(v/1000)+'k':'$'+Math.round(v),xx,y+18,{s:12.5,c:'#5d5d66',a:'center'});}}
window.Hist={run,dist,money,money0,lane,axis,NY,Y0:M.y0,cpi,sr};
})();

/* Logika hry bez obrazovky: simulace, skóre, kurzy. Běží v prohlížeči i v testech. */
{
const DATA=globalThis.DATA,LEN=600;
const LINES=['9','11','12','17','18','22'];
/* mu: tempo linky, sd: jak je nevyzpytatelná (vymyšlené povahy) */
const TEMPER={'9':[.985,.17],'11':[1,.1],'12':[.975,.14],'17':[.99,.12],'18':[1.015,.13],'22':[1,.18]};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lonlat=(x,y)=>[+(14.42+x/71445).toFixed(5),+(50.0793-y/111230).toFixed(5)];
const xy=(lon,lat)=>[(lon-14.42)*71445,(50.0793-lat)*111230];
const at=(sh,d)=>{let a=0,b=sh.length/3-1;while(b-a>1){const m=a+b>>1;if(sh[m*3+2]<=d)a=m;else b=m}const i=a*3,j=b*3,L=sh[j+2]-sh[i+2]||1,f=Math.max(0,Math.min(1,(d-sh[i+2])/L)),dx=sh[j]-sh[i],dy=sh[j+1]-sh[i+1];return[sh[i]+dx*f,sh[i+1]+dy*f,(Math.atan2(dx,-dy)*57.2958+360)%360]};
/* kde může závod začít: v širším centru a s jízdou aspoň na 17 minut */
for(const l of LINES)for(const p of DATA.pat[l]){p.go=p.ids.map((_,i)=>i).filter(i=>{const s=DATA.stops[p.ids[i]];return i>0&&Math.abs(s[1])<3500&&Math.abs(s[2])<3500&&p.t.at(-1)-p.t[i]>1020});p.pace=p.t.at(-1)/p.d.at(-1)}
const iso=ms=>{const d=new Date(ms),o=-d.getTimezoneOffset(),z=n=>String(Math.floor(Math.abs(n))).padStart(2,'0');return new Date(ms+o*6e4).toISOString().slice(0,19)+(o<0?'-':'+')+z(o/60)+':'+z(o%60)};

function World(seed,t0){const R=rng(seed),nr=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.28318*R()),ex=m=>-Math.log(1-R())*m;let T=-300;
 const V=LINES.map(l=>{const p=DATA.pat[l][R()<.5?0:1],i=p.go[Math.floor(R()*p.go.length)],arr=-250-Math.floor(R()*50),d0=Math.round(Math.min(300,ex(70))-15);
  return{l,p,i,at:true,arr,off:arr-d0-p.t[i],dep:0,f:0,dur:1,sp:2,stall:0,msgs:[],next:-280+Math.floor(R()*20),lag:3+Math.floor(R()*9),reg:9201+Math.floor(R()*249),o:10+Math.floor(R()*180),ld:null}});
 const A=(v,i)=>v.off+v.p.t[i],plan=v=>{v.dep=v.arr+11+Math.floor(ex(5))+(R()<.05?15+Math.floor(R()*50):0)};V.forEach(plan);
 const delay=v=>v.at?T-A(v,v.i):T-A(v,v.i)-v.f*(v.p.t[v.i+1]-v.p.t[v.i]);
 function step(){T++;for(const v of V){const p=v.p;
  if(T>=v.arr){
   if(v.at){if(v.i<p.ids.length-1&&T>=v.dep&&T>=A(v,v.i)-15){const d=T-A(v,v.i),[mu,sd]=TEMPER[v.l],q=mu+(d>90?-.1:d>30?-.05:d>0?0:.05)+nr()*sd,base=.5*(p.t[v.i+1]-p.t[v.i])+.5*(p.d[v.i+1]-p.d[v.i])*p.pace;
     v.at=false;v.ld=Math.round(d);v.f=0;v.dur=Math.max(22,(base-17)*Math.max(.7,Math.min(1.6,q)));v.sp=R()<.06?.2+R()*.6:2;v.stall=20+Math.floor(R()*60)}}
   else if(v.f>=v.sp&&v.stall>0)v.stall--;
   else{v.f+=1/v.dur;if(v.f>=1){v.i++;v.f=0;v.at=true;v.arr=T;plan(v)}}}
  if(T>=v.next){v.msgs.push({T,d:Math.round(delay(v)),at:v.at,i:v.i,f:v.f,ld:v.ld});v.next=T+(R()<.12?40+Math.floor(R()*60):14+Math.floor(R()*14))}}}
 const seen=v=>{for(let j=v.msgs.length-1;j>=0;j--)if(v.msgs[j].T<=T-v.lag)return v.msgs[j];return v.msgs[0]};
 const day=iso(t0).slice(2,10).replace(/-/g,'');
 function feature(v){const m=seen(v),p=v.p,i=m.i,j=Math.min(i+1,p.ids.length-1),d=p.d[i]+(p.d[j]-p.d[i])*m.f,[x,y,b]=at(p.sh,d);
  const stop=q=>{const t=iso(t0+A(v,q)*1000);return{arrival_time:t,departure_time:t,id:p.ids[q],sequence:q+1}};
  return{geometry:{coordinates:lonlat(x,y),type:'Point'},properties:{last_position:{bearing:Math.round(b)%360,delay:{actual:m.d,last_stop_arrival:null,last_stop_departure:m.ld},is_canceled:null,last_stop:stop(i),next_stop:stop(j),origin_timestamp:iso(t0+m.T*1000),shape_dist_traveled:(d/1000).toFixed(3),speed:null,state_position:m.at?'at_stop':'on_track',tracking:true},trip:{agency_name:{real:'DP PRAHA',scheduled:'DP PRAHA'},air_conditioned:v.reg%3>0,cis:{line_id:null,trip_number:null},gtfs:{route_id:'L'+v.l,route_short_name:v.l,route_type:0,trip_headsign:p.head,trip_id:`${v.l}_${v.o}_${day}`,trip_short_name:null},origin_route_name:v.l,sequence_id:1+v.o%9,start_timestamp:iso(t0+A(v,0)*1000),usb_chargers:false,vehicle_registration_number:v.reg,vehicle_type:{description_cs:'tramvaj',description_en:'tram',id:2},wheelchair_accessible:true}},type:'Feature'}}
 return{to(t){while(T<t)step()},raw:()=>V.map(v=>seen(v).d),ages:()=>V.map(v=>T-seen(v).T),now:()=>t0+T*1000,poll:()=>({features:V.map(feature),type:'FeatureCollection'})}}

/* ===== Skóre =====
   obs = pozorování {l: linka, s: zpoždění na startu, g: stažené sekundy za závod}.
   Laťka: kolik obvykle stáhne tramvaj s podobným zpožděním. Rozptyl: jak moc to kolísá. */
function Model(obs){const wide=Math.max(1,(1800/Math.max(1,obs.length))**.25),w=s=>(7+Math.abs(s)*.15)*wide,G=[];
 for(let s=-120;s<=600;s+=10){let n=0,a=0,b=0;const h=w(s);for(const o of obs){const k=Math.exp(-(((o.s-s)/h)**2)/2);n+=k;a+=k*o.g;b+=k*o.g*o.g}
  /* málo dat: opatrný předpoklad, že se stáhne 15 % zpoždění */
  const n0=4,m=(a+n0*s*.15)/(n+n0),v=(b+n0*((s*.15)**2+1600))/(n+n0)-m*m;G.push([m,Math.sqrt(Math.max(150,v))])}
 const get=(s,k)=>{const q=Math.max(0,Math.min(G.length-1.001,(s+120)/10)),i=Math.floor(q);return G[i][k]+(G[i+1][k]-G[i][k])*(q-i)};
 const bar=s=>Math.round(get(s,0)),sd=s=>get(s,1);
 /* známka = lepší než kolik procent jízd s podobným zpožděním na startu */
 const cdf=z=>1/(1+Math.exp(-1.702*z));
 const pct=(s,g)=>{const h=w(s);let n=4,a=4*cdf((g-get(s,0))/sd(s));for(const o of obs){const k=Math.exp(-(((o.s-s)/h)**2)/2);if(k>.001){n+=k;a+=o.g<g?k:o.g===g?k/2:0}}return a/n};
 const mark=(s,g)=>Math.round(pct(s,g)*1000)/10;
 const L={};for(const l of LINES)L[l]=[];const Z=[];for(const o of obs){const z=pct(o.s,o.g)-.5;Z.push(z);if(L[o.l])L[o.l].push(z)}
 const mean=a=>a.reduce((x,y)=>x+y,0)/(a.length+30);
 function odds(n=4000,seed=5){const R=rng(seed),mu=LINES.map(l=>mean(L[l])),W=LINES.map(()=>1),P=LINES.map(()=>1);
  for(let q=0;q<n;q++){const r=LINES.map((l,i)=>{const a=L[l].length>=60?L[l]:Z;const z=a.length?a[Math.floor(R()*a.length)]:R()-.5;return[i,a===Z?z+mu[i]:z]}).sort((x,y)=>y[1]-x[1]);W[r[0][0]]++;for(let k=0;k<3;k++)P[r[k][0]]++}
  const k=(c,lo)=>{const p=c/(n+6);return{p,k:Math.max(lo,Math.round(10/p)/10)}};
  return LINES.map((_,i)=>({win:k(W[i],1.5),top:k(P[i]*(n+6)/(n+2),1.1)}))}
 return{bar,sd,mark,odds,n:obs.length}}
/* pořadí: vyšší známka, při shodě víc stažených sekund */
const rank=(M,s,e,out=[])=>s.map((x,i)=>({i,g:x-e[i],m:M.mark(x,x-e[i]),out:!!out[i]})).sort((a,b)=>a.out-b.out||b.m-a.m||b.g-a.g);
function simObs(n,seed=7000){const o=[];for(let q=0;q<n;q++){const w=World(seed+q*131,0);w.to(0);const s=w.raw();w.to(LEN);const e=w.raw();LINES.forEach((l,i)=>o.push({l,s:s[i],g:s[i]-e[i]}))}return o}
globalThis.D={LEN,LINES,World,Model,rank,simObs,xy,lonlat,at,iso,rng};
}

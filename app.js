/* Obrazovka a průběh hry. Zdroj dat je jediná výměnná část: SRC.sim / SRC.live. */
{
const $=i=>document.getElementById(i),{LEN,LINES,World,Model,rank,simObs,xy,at}=D,ST=DATA.stops;
const {Z,SC,defs,medal}=X,L=[
{n:'9',nm:'Devítka Zuřivá',s:'Devítka',bio:'Zvoní i na holuby.',c:'#201418'},
{n:'11',nm:'Jedenáctka z Vinohrad',s:'Jedenáctka',bio:'Na předjíždění je příliš noblesní.',c:'#8b3fa8'},
{n:'12',nm:'Dvanáctka Sportovní',s:'Dvanáctka',bio:'Běhala by, kdyby nemusela po kolejích.',c:'#0d7fb5'},
{n:'17',nm:'Sedmnáctka od vody',s:'Sedmnáctka',bio:'Kapitánka nábřeží. Labutě mají přednost.',c:'#ffffff'},
{n:'18',nm:'Osmnáctka Ospalá',s:'Osmnáctka',bio:'Ráno vyjíždí hlavně ze zvyku.',c:'#3a4fc4'},
{n:'22',nm:'Dvaadvacítka, co se kochá',s:'Dvaadvacítka',bio:'Zpomalí všude, kde si někdo fotí Hrad.',c:'#ff8a00'}];
const stopName=id=>ST[id]?ST[id][0]:'zastávka mimo mapu';
const ms=d=>(d<0?'−':'')+Math.floor(Math.abs(d)/60)+':'+String(Math.round(Math.abs(d))%60).padStart(2,'0');
const sg=g=>(g>0?'+':g<0?'−':'')+Math.abs(g)+' s',cz=x=>String(x).replace('.',','),r0=Math.round;
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ===== Kreslené tramvaje ===== */
const hat=[`<path d="M81 12l8 4M100 12l-7 4" stroke="#201418" stroke-width="3" stroke-linecap="round"/>`,
`<path d="M78 7q12-13 24 0z" fill="#8b3fa8"/><circle cx="83" cy="3" r="4" fill="#ffd400"/>`,
`<path d="M78 8h26v5H78z" fill="#0d7fb5"/><path d="M78 9l-8-4 2 8z" fill="#0d7fb5"/>`,
`<path d="M79 3h22v5H79z" fill="#fff"/><path d="M77 8h28v3H77z" fill="#1b2a5e"/>`,
`<path d="M79 8q5-17-13-13q8 4 9 13z M79 8h22q-6-14-22-13z" fill="#3a4fc4"/><circle cx="65" cy="-4" r="4" fill="#fff"/>`,
`<path d="M82 6q8-13 17 0z" fill="#ff8a00"/><path d="M74 6h32v3H74z" fill="#ff8a00"/>`];
const eye=m=>m==='sleep'?'<path d="M80 21q4 4 8 0M93 21q4 4 8 0" stroke="#201418" stroke-width="2.2" fill="none"/>':'<circle cx="85" cy="20" r="5" fill="#fff"/><circle cx="97" cy="20" r="5" fill="#fff"/><circle cx="87" cy="20" r="2.4" fill="#201418"/><circle cx="99" cy="20" r="2.4" fill="#201418"/>';
const mouth={ok:'<path d="M88 31h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',up:'<path d="M84 28q8 11 15 0z" fill="#fff"/>',down:'<path d="M86 34q6-7 12 0" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M104 10q5 7 0 9q-5-2 0-9z" fill="#5fd0ff"/>',sleep:'<ellipse cx="92" cy="32" rx="3" ry="2.5" fill="#fff"/><text class="zz" x="102" y="8" font-size="13" font-weight="800" fill="currentColor">z</text>',lost:'<text x="100" y="6" font-size="17" font-weight="800" fill="currentColor">?</text>'};
const tram=(i,m)=>`<svg viewBox="0 0 108 52" aria-hidden="true">${m==='up'?'<g fill="#fff"><circle class="puff" cx="2" cy="40" r="6"/><circle class="puff" style="animation-delay:.3s" cx="-1" cy="34" r="4.5"/></g>':''}<ellipse cx="54" cy="50" rx="50" ry="2.5" fill="#0004"/><g class="body"><path d="M34 5L44-3L54 5M36-3H52" stroke="#201418" stroke-width="2" fill="none"/><path d="M5 11Q5 6 11 6H92Q106 7 107 27V42H5Z" fill="#c8141c"/><path d="M5 11Q5 6 11 6H76V25H5Z" fill="#f8f3ea"/><path d="M5 35H107V42H5Z" fill="#8f0c13"/><path d="M5 30H76V34H5Z" fill="${L[i].c}"/><g fill="#28485a"><path d="M9 10H22V22H9zM41 10H54V22H41zM58 10H72V22H58z"/></g><path d="M9 10H16L9 18zM41 10H48L41 18zM58 10H65L58 18z" fill="#6d9bb0"/><path d="M25 9H38V41H25Z" fill="#ffd400"/><text x="31.5" y="29" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-size="14" font-weight="800" fill="#201418">${L[i].n}</text>${eye(m)}${mouth[m]}${hat[i]}</g><g fill="#201418"><circle cx="20" cy="44" r="6"/><circle cx="46" cy="44" r="6"/><circle cx="66" cy="44" r="6"/><circle cx="92" cy="44" r="6"/></g><g fill="#a9a2a4"><circle cx="20" cy="44" r="2"/><circle cx="46" cy="44" r="2"/><circle cx="66" cy="44" r="2"/><circle cx="92" cy="44" r="2"/></g></svg>`;

$('lanes').innerHTML=L.map((l,i)=>`<button class="lane" id="l${i}" aria-pressed="false"><span class="t"><span></span><b></b></span><i class="start"></i><i class="rail"></i><i class="tr"><span class="sp">${tram(i,'ok')}</span></i></button>`).join('');

/* ===== Uložený postup ===== */
let P={pts:500,bets:[],row:0,bad:0,b:{},live:[]};
try{const x=JSON.parse(localStorage.getItem('dostihy2'));if(x&&typeof x.pts==='number'&&Array.isArray(x.bets)&&Array.isArray(x.live))P=x;
 else{const o=JSON.parse(localStorage.getItem('dostihy1'));if(o&&typeof o.pts==='number'){P.pts=o.pts;P.b=o.b||{};for(let i=0;i<(o.n||0);i++)P.bets.push({q:1/6,p:o.exp/o.n,h:i<o.hit?1:0})}}}catch(e){}
const save=()=>{P.bets=P.bets.slice(-500);P.live=P.live.slice(-1500);try{localStorage.setItem('dostihy2',JSON.stringify(P))}catch(e){}};

/* ===== Zdroje dat ===== */
const simO=simObs(300),simM=Model(simO);let M=simM,W=null,all=null,seenAt={};
const lineOf=f=>f.properties.trip.gtfs.route_short_name,idOf=f=>f.properties.trip.gtfs.trip_id,pos=f=>f.properties.last_position;
/* zbývající čas jízdy podle řádu; když trasu neznáme, tramvaj nezávodí */
const left=f=>{const id=pos(f).last_stop&&pos(f).last_stop.id,h=f.properties.trip.gtfs.trip_headsign;for(const p of DATA.pat[lineOf(f)]||[]){const i=p.ids.indexOf(id);if(i>0&&p.head===h)return p.t.at(-1)-p.t[i]}return 0};
const why={chybi_klic:'Živá data čekají na klíč ke Golemiu. Zatím jedeme simulaci.',spatny_klic:'Golemio klíč nepřijalo. Zatím jedeme simulaci.',limit:'Golemio hlásí moc dotazů. Zkus to za chvíli.',golemio:'Golemio teď neodpovídá. Zatím jedeme simulaci.',jinde:'Živá data běží jen na vlastní adrese hry, tady jede simulace.',malo:'Všech šest denních linek teď není na trati. V noci spí i tramvaje, jedeme simulaci.'};
async function liveAll(){let r;try{r=await fetch('api/polohy.php',{signal:AbortSignal.timeout(12000)})}catch(e){throw'jinde'}
 let j;try{j=await r.json()}catch(e){throw'jinde'}if(!r.ok||!Array.isArray(j.features))throw(j&&why[j.chyba]?j.chyba:'golemio');return j.features}
const SRC={
 sim:{async line(){W=World(Math.floor(Math.random()*2**31),Date.now());W.to(0);M=simM;return W.poll().features},async start(){return feed},async poll(t){W.to(t);return W.poll().features},now:()=>W.now(),
  done(b,e){}},
 live:{async line(){all=await liveAll();const now=Date.now();M=Model(P.live);
   const f=LINES.map(l=>{const c=all.filter(f=>lineOf(f)===l&&pos(f).tracking&&!pos(f).is_canceled&&typeof pos(f).delay.actual==='number'&&now-Date.parse(pos(f).origin_timestamp)<9e4&&left(f)>780);return c.length?pick(c):null});
   if(f.some(x=>!x))throw'malo';return f},
  async start(){all=await liveAll();const f=merge();this.s0={};for(const x of all)if(typeof pos(x).delay.actual==='number')this.s0[idOf(x)]=pos(x).delay.actual;return f},
  async poll(){all=await liveAll();return merge()},now:()=>Date.now(),
  done(){for(const x of all){const a=this.s0[idOf(x)],e=pos(x).delay.actual;if(typeof a==='number'&&typeof e==='number'&&Math.abs(a)<900&&Date.now()-Date.parse(pos(x).origin_timestamp)<12e4)P.live.push({l:lineOf(x),s:a,g:a-e})}}}};
const merge=()=>feed.map(f=>{const n=all.find(x=>idOf(x)===idOf(f));return n&&typeof pos(n).delay.actual==='number'?n:f});

/* ===== Stav hry ===== */
let src='sim',view='track',feed=[],prev=[],base=[],od=[],st='load',sel=2,stake=50,kind='win',spd=10,T=0,tm=0,t0=0,tw=0,fail=0,busy=false,cur=[],mood=[],lead=-1,quiet=0,res=null,run_=0;
const lp=i=>pos(feed[i]),age=i=>(SRC[src].now()-Date.parse(lp(i).origin_timestamp))/1000;
const say=(t,key)=>{if(key)Z.kom(key);const e=$('sayt');e.textContent=t;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');const m=$('mth');m.style.animation='none';void m.getBoundingClientRect();m.style.animation='';quiet=0};
/* Komentátor skládá větu z kousků: zvolání + jméno + co se děje + reakce. Naposledy použité kousky vynechává. */
let komAt=0;const kr=[];const part=(k,n)=>{const id=[...Array(n).keys()].map(j=>k+j),f=id.filter(x=>!kr.slice(-90).includes(x)),old=id.slice().sort((a,b)=>kr.lastIndexOf(a)-kr.lastIndexOf(b)),x=f.length?pick(f):pick(old.slice(0,Math.max(1,n>>1)));kr.push(x);if(kr.length>400)kr.splice(0,200);return+x.slice(k.length)};
const GOOD={lead:1,win:1,up:1,good:1,min:1};
const kom=(k,i)=>{komAt=performance.now();
 if(i===undefined){const j=part(k,SC.kom[k].length);return say(SC.kom[k][j],k+j)}
 const old=SC.kn[k]||[],N=L[i].s;if(old.length&&Math.random()<old.length/(old.length+SC.p[k].length*2)){const j=part(k,old.length);return say(old[j].replaceAll('{N}',N),`${k}${j}_${i}`)}
 const t=[],keys=[],add=(g,suf='')=>{const j=part(g+'p',SC.p[g].length);t.push(SC.p[g][j].replace('{N}',N));keys.push(g+'p'+j+suf)};
 if(Math.random()<.6)add('in');add('name','_'+i);add(k);if(Math.random()<.65)add(GOOD[k]?'yes':'no');say(t.join(' '),keys)};
const order=()=>res?res.r.map(x=>x.i):L.map((_,i)=>i).sort((a,b)=>cur[b].m-cur[a].m);
/* komiksové bubliny: mluví nejvýš dvě tramvaje najednou */
let talk=[],hold=0;
const chat=(i,t,ms=3800)=>{t=t.replace(/(\d) s(?=[ .!)]|$)/g,'$1\u00a0s');talk=talk.filter(x=>x.i!==i&&x.end>performance.now()).slice(-1);talk.push({i,t,end:performance.now()+ms});bubbles();setTimeout(bubbles,ms+40)};
function bubbles(){const n=performance.now();talk=talk.filter(x=>x.end>n);dirty=true;L.forEach((_,i)=>{const e=$('l'+i).querySelector('.tr'),q=talk.find(x=>x.i===i);let b=e.querySelector('.bub');if(!q){b&&b.remove();return}if(!b||b.textContent!==q.t){b&&b.remove();b=document.createElement('span');b.textContent=q.t;b.className='bub';e.append(b)}b.classList.toggle('l',(cur[i]?cur[i].m:50)>48)})}
/* ===== Rádio: tramvaje si povídají pořád, i mimo závod =====
   Co zaznělo nedávno, se neopakuje. Paměť se ukládá, takže platí i po znovuotevření hry. */
const sign=i=>i==='d'?'Dispečink':SC.sign[i],est=t=>1100+t.length*68,nap=ms=>new Promise(r=>setTimeout(r,ms));
P.rec=Array.isArray(P.rec)?P.rec:[];
const freshest=a=>{const n=a.filter(x=>!P.rec.includes(x.id)),x=n.length?pick(n):a.slice().sort((x,y)=>P.rec.indexOf(x.id)-P.rec.indexOf(y.id))[0];P.rec=P.rec.filter(q=>q!==x.id);P.rec.push(x.id);P.rec=P.rec.slice(-130);return x};
const lcd=(i,t)=>{const e=$('lcd');e.innerHTML=i===null?`<span>${esc(t)}</span>`:`<b>${sign(i)}</b><span>${esc(t)}</span>`};
let direct=0;
/* jedna relace na pozadí; vrací false, když ji něco přerušilo */
async function turn(i,t,keys){const me=direct;for(let k=0;k<90&&(Z.busy()||Z.radioBusy());k++)await nap(140);if(me!==direct||document.hidden)return false;const ms=est(t);if(i!=='d')chat(i,t,ms+900);lcd(i,t);const ok=await Z.radio(keys);if(ok===null)await nap(ms);return ok!==false&&me===direct}
const pool=(i,k)=>SC.say[i][k].map((t,j)=>({id:t,t,key:k+j+'_'+i}));
function solo(){const i=Math.random()<.3?sel:Math.floor(Math.random()*6),R=Math.random;let a=[...SC.self[i].map((t,j)=>({id:t,t,key:`self${j}_${i}`})),...SC.solo[i].map((t,j)=>({id:t,t,key:`solo${j}_${i}`}))];
 if(st==='run'&&R()<.5){const p=lp(i),o=order(),nm=p.state_position==='at_stop'?stopName(p.last_stop.id):'',pl=Object.keys(SC.place[i]).indexOf(nm);
  let b=pl>=0?[{id:nm,t:SC.place[i][nm],key:`place${pl}_${i}`}]:pool(i,age(i)>75?'lost':i===o[0]?'lead':i===o[5]?'last':i===sel&&R()<.5?'fav':SC.say[i][mood[i]]?mood[i]:'up');b=b.filter(x=>!P.rec.includes(x.id));if(b.length)a=b}
 const x=freshest(a),h=R()<.85?Math.floor(R()*SC.hi.length):-1,e=R()<.3?Math.floor(R()*2):-1;
 return turn(i,`${h<0?'':SC.hi[h].replace('{S}',sign(i))+' '}${x.t}${e<0?'':' '+SC.bye[e]}`,[...(h<0?[]:[`hi${h}_${i}`]),x.key,...(e<0?[]:[`bye${e}_${i}`])])}
async function dialog(){const x=freshest(SC.dia.map((d,n)=>({id:'d'+n,d,n})));for(const[m,[i,t]]of x.d.entries()){/* kdo začíná, ohlásí se volačkou */const h=!m&&i!=='d'&&!/T\d/.test(t);if(!await turn(i,(h?SC.hi[0].replace('{S}',sign(i))+' ':'')+t,[...(h?[`hi0_${i}`]:[]),`d${x.n}_${m}`]))return;await nap(180+Math.random()*350)}}
async function radio(){for(;;){await nap(1800+Math.random()*3800);if(document.hidden||!feed.length||st==='load'||$('sp')||performance.now()<hold||$('dlg').open||$('rul').open)continue;try{await(Math.random()<.45?dialog():solo())}catch(e){await nap(3000)}}}
function feel(i){if(!feed.length||st==='load')return;const p=lp(i),n=order().indexOf(i)+1,g=cur[i].g,d=p.delay.actual;let k,w,x='';
 if(st==='bet'){k=d<=15?0:d<90?1:2;w=d<=15?'ontime':'late';if(d>15)x=ms(d)}
 else if(st==='end'){k=n===1?0:n<=3?1:2;w=n===1?'win':n<=3?'podium':'off';x=n+'. místo'}
 else if(age(i)>75){k=2;w='nosig'}
 else{k=n<=2?0:n<=4?1:2;w=p.state_position==='at_stop'&&cur[i].stand>3?'doors':n===1?(g>0?'leadup':'leaddn'):n===6?'last':g>3?'up':g<-3?'down':'even';x=sg(g)}
 const h=Math.floor(Math.random()*SC.hi.length),t=`${SC.hi[h].replace('{S}',sign(i))} ${SC.feel[i][k]} ${SC.why[i][w]}`,tx=t+(x?` (${x})`:'');direct++;hold=performance.now()+est(t)+800;chat(i,tx,est(t)+1200);lcd(i,tx);Z.radio([`hi${h}_${i}`,`feel${k}_${i}`,`why-${w}_${i}`],true)}
const snake=()=>{const on=st==='run',e=$('snk');e.hidden=!on;if(!on)return;const w=e.clientWidth-84,q=Math.min(1,T/LEN),d=(src==='live'?9:10/spd)+'s',x=66+(w-66)*q;$('rest').style.transitionDuration=$('hdr').style.transitionDuration=d;$('rest').style.width=(w-x)+'px';$('hdr').style.left=x+'px';$('left').textContent=ms(Math.max(0,LEN-T));e.classList.toggle('hot',T>=LEN-60)};
/* průběžná známka: zbytek závodu počítáme, jako by jela obvyklým tempem */
const mk=i=>M.mark(base[i],base[i]-lp(i).delay.actual+Math.max(0,1-T/LEN)*M.bar(base[i]));
async function fresh(msg){clearTimeout(tm);const me=++run_;st='load';ctl();let f;
 try{f=await SRC[src].line()}catch(e){if(me!==run_)return;const m=why[e]||why.golemio;src='sim';tog();return fresh(m)}
 if(me!==run_)return;feed=prev=f;tw=0;base=L.map((_,i)=>lp(i).delay.actual);od=M.odds();T=0;lead=-1;res=null;trail=L.map(()=>[]);cur=L.map(()=>({g:0,m:50,stand:0,o:'',told:0}));mood=L.map(()=>'ok');st='bet';Z.state('bet');auto=true;talk=[];bubbles();
 if(P.pts<10){P.pts=100;save();msg=(msg?msg+' ':'')+'Došly ti body. Revizor se ustrnul a půjčuje ti stovku.'}
 msg?say(msg):kom('open');fit();paint()}
function lanes(){if(!feed.length)return;const od_=order(),w=$('lanes').clientWidth,dur=st==='run'?(src==='live'?9:10/spd):.4;
 L.forEach((l,i)=>{const e=$('l'+i),[a,b]=e.querySelectorAll('.t>*'),c=cur[i],p=lp(i),lost=st==='run'&&age(i)>75,stop=p.state_position==='at_stop';
  e.setAttribute('aria-pressed',i===sel);
  if(st!=='run'&&st!=='end'){a.textContent=`${l.nm}, zpoždění ${ms(base[i])}`;b.textContent='kurz '+cz(od[i][kind].k)}
  else{a.textContent=lost?`${l.s}: bez signálu ${r0(age(i))} s`:`${l.s}: ${stop?'stojí,':'jede,'} ${stopName((stop?p.last_stop:p.next_stop).id)}`;b.textContent=`${i===sel?'★ ':''}${od_.indexOf(i)+1}. místo`}
  const m=lost?'lost':mood[i];if(e.dataset.m!==m){e.dataset.m=m;e.querySelector('.sp').innerHTML=tram(i,m)}
  e.classList.toggle('lost',lost);e.classList.toggle('run',st==='run'&&!stop);
  const tr=e.querySelector('.tr');tr.style.transitionDuration=dur+'s';tr.style.transform=`translateX(${(8+c.m/100*(w-122)).toFixed(1)}px)`});
 const r=ms(Math.max(0,LEN-T));$('clock').innerHTML=st==='run'?`${r}<small>do cíle</small>`:st==='end'?'Cíl':'Start';$('mc').textContent=st==='run'?r:st==='end'?'Cíl':'Start';snake();
 const go=st==='run'||st==='end',ls=go?od_:L.map((_,i)=>i);
 $('chips').innerHTML=`<h2>${go?'Pořadí':'Startovní listina'}</h2>`+ls.map((i,n)=>{const l=L[i],p=lp(i),stop=p.state_position==='at_stop';return`<button data-c="${i}" aria-pressed="${i===sel}">${tram(i,go?mood[i]:'ok')}<b>${go?n+1+'. ':''}${l.nm}</b><strong>${go?(i===sel?'★ ':'')+r0(cur[i].m):cz(od[i][kind].k)}</strong><em>${go?`${stop?'Stojí v zastávce':'Jede, další zastávka'} ${esc(stopName((stop?p.last_stop:p.next_stop).id))}. ${cur[i].g<0?'Nabrala':'Stáhla'} ${Math.abs(cur[i].g)} s.`:`Volačka ${sign(i)}. ${l.bio} Směr ${esc(feed[i].properties.trip.gtfs.trip_headsign||'neznámo')}, zpoždění ${ms(base[i])}, šance ${r0(od[i].win.p*100)} %.`}</em></button>`}).join('')}
function comment(){
 const o=order(),f=o[0],z=o[5],pr=src==='live'?2:spd===1?2:spd===10?4:8;quiet++;if(Z.busy()&&T<LEN-65)return;
 const sl=cur.findIndex((c,i)=>c.stand>=4&&!c.st&&lp(i).state_position==='at_stop'),lo=L.findIndex((_,i)=>age(i)>75&&!cur[i].told);
 if(T>=LEN-65){if(!cur.last){cur.last=1;kom('min',f)}return}
 if(f!==lead&&T>50&&quiet>1){lead=f;Z.fx('bell');return kom('lead',f)}
 const gap=performance.now()-komAt;/* mezi událostmi nechá mluvit vysílačky */
 if(gap<(Z.kom_on?8500:4500))return;
 if(sl>=0){cur[sl].st=1;return kom('stand',sl)}
 if(lo>=0){cur[lo].told=1;return kom('lost',lo)}
 if(quiet>pr&&gap>(Z.kom_on?15000:6000)){const q=Math.random(),mv=L.map((_,i)=>i).filter(i=>mood[i]==='up'||mood[i]==='down');q<.25?kom(o.indexOf(sel)<3?'good':'bad',sel):q<.42?kom('last',z):q<.72&&mv.length?(z2=>kom(mood[z2],z2))(pick(mv)):kom('fill')}}
const next=()=>{clearTimeout(tm);tm=setTimeout(tick,src==='live'?10000:10000/spd)};
async function tick(){if(st!=='run'||busy)return;const me=run_;busy=true;let f=null;
 T=src==='live'?(Date.now()-t0)/1000:T+10;
 if(T>LEN+90){busy=false;return voidRace('Stránka spala a cíl jsme propásli. Sázka se vrací.')}
 try{f=await SRC[src].poll(T);fail=0}catch(e){fail++}busy=false;if(me!==run_||st!=='run')return;
 if(fail>5)return voidRace('Ztratili jsme spojení s Prahou. Závod se ruší a sázka se vrací.');
 if(f){prev=feed;feed=f;tw=performance.now()}
 L.forEach((_,i)=>{const p=lp(i),c=cur[i],g=base[i]-p.delay.actual,nw=p.origin_timestamp!==c.o;
  c.stand=p.state_position==='at_stop'?c.stand+1:0;if(!c.stand)c.st=0;
  if(nw){mood[i]=c.stand>3?'sleep':g>c.g+1?'up':g<c.g-4?'down':'ok';c.o=p.origin_timestamp;c.told=0;const q=xy(...feed[i].geometry.coordinates),b=trail[i].at(-1);if(!b||Math.hypot(q[0]-b[0],q[1]-b[1])>5)trail[i].push([q[0],q[1],g>=c.g-2])}else if(c.stand>3)mood[i]='sleep';
  c.g=g;c.m=mk(i)});
 if(T>=LEN&&f)return finish();lanes();dials();comment();bubbles();json();Z.state('run',T>=LEN-60);if(auto)fit();next()}
function voidRace(m){fresh(m)}
function finish(){st='end';window.mer&&mer('dojezd');Z.state('end');const had={...P.b};const e=L.map((_,i)=>lp(i).delay.actual),dnf=L.map((_,i)=>age(i)>200),r=rank(M,base,e,dnf),w=r[0].i,pl=r.findIndex(x=>x.i===sel)+1,back=dnf[sel],o=od[sel][kind],ok=!back&&(kind==='win'?pl===1:pl<=3),gain=back?0:ok?r0(stake*(o.k-1)):-stake;
 if(!back){P.pts+=gain;P.bets.push({q:kind==='win'?1/6:.5,p:o.p,h:ok?1:0});if(ok){P.row++;P.bad=0}else{P.row=0;P.bad++}
  if(P.row>=3)P.b.v=1;if(P.bad>=5)P.b.p=1;if(cur[sel].g<=-60)P.b.y=1;if(ok&&o.k>=8)P.b.o=1;if(pl===1&&ok&&r[0].m-r[1].m<=1)P.b.f=1;if(ok&&src==='live')P.b.z=1;P.b.j=1;if(P.bets.length>=10)P.b.s=1}
 SRC[src].done();save();res={r,ok,gain,back,pl,neu:Object.keys(P.b).filter(k=>P.b[k]&&!had[k]&&BD[k])};Z.fx(ok?'win':'lose');talk=[];
 L.forEach((_,i)=>{mood[i]=i===w?'up':cur[i].m<40?'down':'ok';cur[i].m=r.find(x=>x.i===i).m});
 if(back)say(`${L[sel].s} zmizela z dat a nedojela. Sázka se ti vrací.`);else{kom('win',w);setTimeout(()=>{if(st==='end')kom(ok?'ok':'no')},Z.kom_on?6500:4200)}
 {const x=pool(w,'win')[0],y=freshest(pool(sel,ok?'bed':'end'));direct++;hold=performance.now()+9000;chat(w,x.t,7000);if(w!==sel)chat(sel,y.t,7000);const me=direct;setTimeout(async()=>{if(me!==direct)return;if(await turn(w,x.t,[x.key])&&w!==sel)await turn(sel,y.t,[y.key])},2500)}paint()}
const btn=(k,v,on,t,x='')=>`<button data-${k}="${v}" aria-pressed="${on}" ${x}>${t}</button>`;
const sr=()=>'';
const SND=[['kom','Komentátor'],['rad','Vysílačky'],['music','Hudba'],['city','Město']],isOn=k=>k==='kom'||k==='rad'?Z[k+'_on']:Z[k],setS=(k,v)=>{if(k==='kom'||k==='rad')Z.on(k,v,say);else Z.set(k,v)};
P.snd=P.snd&&typeof P.snd==='object'?P.snd:{kom:1,rad:1,music:1,city:1};
$('knobs').innerHTML=SND.map(([k,t])=>`<button data-snd="${k}" aria-pressed="false"><i></i>${t}</button>`).join('');
$('knobs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.snd;setS(k,!isOn(k));P.snd[k]=isOn(k)?1:0;save();Z.check(say);sbtn()};
function sbtn(){const on=SND.some(x=>isOn(x[0]));for(const b of $('knobs').children)b.setAttribute('aria-pressed',!!isOn(b.dataset.snd));if(!Z.rad_on&&$('lcd').dataset.off!=='1'){lcd(null,'Vysílačky jsou vypnuté, zprávy tu jen čteš.');$('lcd').dataset.off='1'}if(Z.rad_on&&$('lcd').dataset.off==='1'){lcd(null,'Ladím kanál řidičů…');$('lcd').dataset.off=''}$('snd').setAttribute('aria-pressed',on);$('snd').setAttribute('aria-label',on?'Vypnout zvuk':'Zapnout zvuk');$('wav').setAttribute('d',on?'M17 9Q19 12 17 15M20 6Q24 12 20 18':'M17 9L22 15M22 9L17 15')}
/* budík z kabiny: hodnota 0 až 1, ručička od -120° do 120° */
const ang=v=>-120+240*Math.max(0,Math.min(1,v));
function gauge(v,cap,txt,tk,id=''){let m='';for(let i=0;i<=20;i++){const a=(-120+i*12)*Math.PI/180,q=i%5?44:40;m+=`M${(60+Math.sin(a)*q).toFixed(1)} ${(60-Math.cos(a)*q).toFixed(1)}L${(60+Math.sin(a)*49).toFixed(1)} ${(60-Math.cos(a)*49).toFixed(1)}`}
 const lb=tk.map((t,i)=>{const a=(-120+240*i/(tk.length-1))*Math.PI/180;return`<text x="${(60+Math.sin(a)*31).toFixed(1)}" y="${(64-Math.cos(a)*31).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" font-family="'Nunito Sans',sans-serif" fill="#201418">${t}</text>`}).join('');
 return`<figure><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="59" fill="url(#gG)"/><circle cx="60" cy="60" r="59" fill="none" stroke="#201418" stroke-width="2"/><circle cx="60" cy="60" r="52" fill="#201418"/><circle cx="60" cy="60" r="50" fill="#fffbef"/><path d="M${(60+Math.sin(1.2566)*46).toFixed(1)} ${(60-Math.cos(1.2566)*46).toFixed(1)}A46 46 0 0 1 ${(60+Math.sin(2.0944)*46).toFixed(1)} ${(60-Math.cos(2.0944)*46).toFixed(1)}" stroke="#1f9d3a" stroke-width="7" fill="none"/><path d="${m}" stroke="#201418" stroke-width="2"/>${lb}<rect x="34" y="80" width="52" height="20" rx="4" fill="#201418"/><text id="${id}t" x="60" y="95" text-anchor="middle" font-size="14" font-weight="800" font-family="'Baloo 2',sans-serif" fill="#ffd400">${txt}</text><g class="nd" id="${id}n" style="transform:rotate(${ang(v)}deg)"><path d="M57 68L59 15H61L63 68Z" fill="#c8141c" stroke="#201418"/></g><circle cx="60" cy="60" r="7" fill="url(#gG)" stroke="#201418" stroke-width="1.500"/><path d="M20 40Q34 14 66 14Q36 24 26 52Z" fill="#fff" opacity=".45"/></svg><figcaption>${cap}</figcaption></figure>`}
const cab=()=>{const c=cur[sel],n=order().indexOf(sel)+1;return[[c.m/100,r0(c.m)+''],[(c.g+120)/240,sg(c.g)],[(6-n)/5,n+'.']]};
const cabin=()=>{const q=cab();return`<div class="gs"><h3>Kabina: ${L[sel].nm}</h3>${gauge(q[0][0],'Známka',q[0][1],['0','50','100'],'g0')}${gauge(q[1][0],'Stažené sekundy',q[1][1],['−120','0','120'],'g1')}${gauge(q[2][0],'Místo',q[2][1],['6','5','4','3','2','1'],'g2')}</div>`};
const dials=()=>{if($('g0n'))cab().forEach((q,i)=>{$('g'+i+'n').style.transform=`rotate(${ang(q[0])}deg)`;$('g'+i+'t').textContent=q[1]})};
const KVETA=`<svg viewBox="0 0 112 124" role="img" aria-label="Paní Květa u přepážky"><path d="M8 124Q8 90 38 86H74Q104 90 104 124Z" fill="#0d7fb5"/><path d="M42 86L56 100L70 86Z" fill="#ffd2a8"/><path d="M22 58Q12 18 56 16Q100 18 90 58Q98 76 84 80H28Q14 76 22 58Z" fill="#b8472a"/><ellipse cx="56" cy="56" rx="27" ry="30" fill="#ffd2a8"/><path d="M28 48Q34 26 56 28Q78 26 84 48Q70 36 56 38Q42 36 28 48Z" fill="#b8472a"/><path d="M24 38Q56 14 88 38L94 46Q56 30 18 46Z" fill="#0b6b3f" stroke="#201418" stroke-width="2"/><circle cx="45" cy="57" r="9" fill="#fff" stroke="#201418" stroke-width="2.500"/><circle cx="67" cy="57" r="9" fill="#fff" stroke="#201418" stroke-width="2.500"/><path d="M54 57h4M36 55l-8-3M76 55l8-3" stroke="#201418" stroke-width="2.500"/><circle cx="46" cy="58" r="3"/><circle cx="68" cy="58" r="3"/><circle cx="37" cy="68" r="5" fill="#ff8f8f" opacity=".7"/><circle cx="75" cy="68" r="5" fill="#ff8f8f" opacity=".7"/><path d="M46 73Q56 83 66 73Z" fill="#c8141c"/><circle cx="29" cy="72" r="4" fill="#ffd400"/><circle cx="83" cy="72" r="4" fill="#ffd400"/><path d="M0 112H112V124H0Z" fill="#7a4a1e"/><path d="M0 112H112" stroke="#201418" stroke-width="3"/><path d="M72 112Q74 98 86 100Q98 100 98 112Z" fill="#ffd400" stroke="#201418" stroke-width="2.500"/><path d="M82 100h7" stroke="#201418" stroke-width="4"/></svg>`;
const slip=(stamp='')=>{const o=od[sel][kind];return`<div class="slp"><h3>Sázenka</h3>${stamp}<dl><dt>Tramvaj</dt><dd>${L[sel].nm}</dd><dt>Tip</dt><dd>${kind==='win'?'vítěz':'do 3. místa'}</dd><dt>Kurz</dt><dd>${cz(o.k)}</dd><dt>Vklad</dt><dd>${stake} bodů</dd><dt>Možná výplata</dt><dd class="big">${r0(stake*o.k)} bodů</dd></dl></div>`};
const shop=(x,two='')=>`<div class="kan"><div class="sign"><div></div><h2>Sázková kancelář</h2></div><div class="awn"></div><div class="ins ${two}">${x}</div></div>`,kveta=t=>`<div class="kve">${KVETA}<p>${t}</p></div>`;
function ctl(){const l=L[sel],c=$('ctl');
 if(st==='load')return c.innerHTML=shop(kveta('Moment, zlato, tramvaje teprve najíždějí na start.'));
 const sb=src==='live'?'':`<div class="row"><span>Rychlost</span>${[1,10,20].map(v=>btn('spd',v,v===spd,v+'×')).join('')}</div>`;
 if(st==='bet'){c.innerHTML=shop(`${kveta(`${l.nm}? ${l.bio} Na startu má zpoždění ${ms(base[sel])} a čeká se od ní ${sg(M.bar(base[sel]))}. Šance na výhru je ${r0(od[sel].win.p*100)} %.`)}
<div class="brd"><div class="hdx"><span></span><span>Klepni na kurz</span><span>Vítěz</span><span>Do 3.</span></div>${L.map((x,i)=>`<div class="rw ${i===sel?'me':''}"><span class="no">${x.n}</span><span class="nm">${x.nm}<small>zpoždění ${ms(base[i])}</small></span>${['win','top'].map(k=>`<button class="flap" data-b="${i}" data-kind="${k}" aria-pressed="${i===sel&&k===kind}" aria-label="${x.s}, ${k==='win'?'vítěz':'do třetího místa'}, kurz ${cz(od[i][k].k)}">${cz(od[i][k].k)}</button>`).join('')}</div>`).join('')}</div>
<div class="lst"><div class="tok"><span>Kolik vsadíš?</span>${[[10,'#0d7fb5'],[50,'#c8141c'],[100,'#201418']].map(([v,k])=>btn('stake',v,v===stake,v,`style="--c:${k}" ${v>P.pts?'disabled':''}`)).join('')}</div>${slip()}</div>
<button class="go" id="go">Vsadit ${stake} a odstartovat</button><div class="lst ftx">${sb}${sr()}<p class="sm">Hraje se jen o body, žádné peníze.${src==='live'?` Závod trvá skutečných 10 minut, nech stránku otevřenou. Laťka zatím vychází z ${P.live.length} skutečných jízd.`:''}</p><button data-rules>Pravidla, skóre a kurzy</button></div>`,'two')}
 else if(st==='run')c.innerHTML=shop(`${kveta(src==='live'?'Tohle se právě děje v Praze! Nech stránku otevřenou, jinak závod propadne.':'Sázka přijata, držím palce. Já nic neříkám, ale fandím ti.')}${cabin()}${slip('<div class="stp">PODÁNO</div>')}${sb}${sr()}`);
 else{const t=res.r.slice(0,3),w=res.ok&&!res.back;c.innerHTML=shop(`${kveta(res.back?'Tramvaj zmizela z dat, vklad ti vracím celý.':w?`No vidíš! Vyplácím ${r0(stake*od[sel][kind].k)} bodů. Kde na to chodíš?`:pick(['To mrzí i mě. Zkus to znovu, štěstí jezdí v intervalu.','Dneska ne. Ale tu čepici měla hezkou, viď?','Nevěš hlavu, další jede za chvíli.']))}
<div class="pod">${w?Array.from({length:26},(_,i)=>`<i class="cf" style="left:${(i*37)%100}%;background:${['#ffd400','#c8141c','#fff','#5fd35a','#4aa8ff'][i%5]};animation-delay:-${(i*.43%2.8).toFixed(2)}s"></i>`).join(''):''}${[t[1],t[0],t[2]].map((x,j)=>`<div>${tram(x.i,j===1?'up':'ok')}<span>${[2,1,3][j]}</span></div>`).join('')}</div>
${res.neu.map(k=>`<div class="new">${medal(k,1)}<div>Nový odznak<b>${BD[k][0]}</b>${BD[k][1]}</div></div>`).join('')}${slip(`<div class="stp ${w?'w':''}">${res.back?'VRÁCENO':w?'VÝHRA':'PROHRA'}</div>`)}
<div class="lstr">${res.r.map((x,j)=>`<div class="res ${x.i===sel?'me':''}"><b>${j+1}.</b><span>${L[x.i].nm}<small>${x.out?'nedojela':`${x.g<0?'nabrala':'stáhla'} ${Math.abs(x.g)} s, laťka ${sg(M.bar(base[x.i]))}`}</small></span><b>${x.out?'–':cz(x.m)}</b></div>`).join('')}</div><button class="go" id="nx">Další závod</button>`)}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const BD={j:['První jízdenka','Dojetý první závod'],v:['Věštkyně z Anděla','Tři výhry v řadě'],p:['Pět proher v řadě','I to je statisticky výkon'],y:['Vsadila na výluku','Tvoje tramvaj nabrala aspoň minutu'],o:['Teta z Outsiderova','Výhra s kurzem 8 a víc'],f:['Fotofiniš','Výhra nejvýš o 1 bod známky'],z:['Viděla jsem to z okna','Výhra v živém závodě'],s:['Štamgastka u tyče','Deset dojetých závodů']};
/* šance, že by náhodný tipér se stejnými druhy sázek trefil aspoň tolik */
const luck=b=>{let d=[1];for(const x of b){const n=Array(d.length+1).fill(0);d.forEach((v,i)=>{n[i]+=v*(1-x.q);n[i+1]+=v*x.q});d=n}const k=b.reduce((a,x)=>a+x.h,0);return d.slice(k).reduce((a,x)=>a+x,0)};
function stat(){const b=P.bets,n=b.length;$('pts').setAttribute('aria-label',P.pts+' bodů');$('pts').innerHTML=String(P.pts).padStart(4,'0').split('').map(x=>`<i>${x}</i>`).join('')+'&nbsp;b.';let h='<p>Po prvním závodě ti spočítám, jestli tipuješ lépe než náhoda.</p>';
 if(n){const s=f=>b.reduce((a,x)=>a+f(x),0),k=s(x=>x.h),pr=Math.min(100,r0(luck(b)*100)),br=(t,v)=>gauge(v,t,r0(v*100)+' %',['0','50','100']);
  h=`<p>Trefila jsi ${k} z ${n}. Náhodný tipér by se stejnými sázkami dopadl stejně nebo lépe v ${pr} % případů. ${n<10?'Na závěry je to zatím málo závodů.':pr<=5?'Tohle už vypadá na čich.':'Zatím se to od štěstí nedá odlišit.'}</p>`+`<div class="gs"><h3>Úspěšnost tipů</h3>${br('Ty',k/n)}${br('Podle kurzů',s(x=>x.p)/n)}${br('Náhoda',s(x=>x.q)/n)}</div>`+'<p>Kurzy jsou bez marže. Kdo tipuje naslepo, zůstane dlouhodobě zhruba na svém, body navíc jsou tedy tvůj čich.</p>'}
 $('stat').innerHTML=h;$('bdg').innerHTML=Object.entries(BD).map(([q,x])=>`<div>${medal(q,P.b[q])}<b>${x[0]}</b>${x[1]}</div>`).join('')}
function json(){if(!$('dlg').open)return;$('json').textContent=JSON.stringify(feed[sel],null,2);$('srctxt').textContent=src==='live'?'Skutečná zpráva tvé tramvaje z Golemio API, zkrácená o nepotřebná pole. Nic jiného hra nevidí.':'Zpráva tvé tramvaje. Jízda je simulovaná, formát, trasa i zastávky jsou skutečné. Nic jiného hra nevidí.'}
function tog(){for(const b of $('vw').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.v===view);$('vw').classList.toggle('r',view==='map');$('sr').classList.toggle('r',src==='live');for(const b of $('sr').querySelectorAll('button')){b.setAttribute('aria-pressed',b.dataset.s===src);b.disabled=st==='run'}document.body.classList.toggle('map',view==='map')}
/* velká obrazovka s mapou: pořadí vlevo a kancelář vpravo se vysouvají na kliknutí */
const wide=matchMedia('(min-width:1000px)'),side={l:false,r:false};
const place_=()=>{const on=wide.matches&&view==='map',c=$('ctl'),m=$('map'),home=$('home');if(on&&c.parentNode!==m)m.append(c);if(!on&&c.parentNode!==home)home.append(c);document.body.classList.toggle('dl',on&&side.l);document.body.classList.toggle('dr',on&&side.r)};
const tabs=()=>{$('tl').textContent=st==='run'||st==='end'?'Pořadí':'Startovka';$('tr').textContent=st==='run'?'Moje sázka':st==='end'?'Výsledek':'Sázková kancelář';$('tl').setAttribute('aria-expanded',side.l);$('tr').setAttribute('aria-expanded',side.r);$('tr').classList.toggle('pul',!side.r&&(st==='bet'||st==='end'))};
const drawer=(k,v=!side[k])=>{side[k]=v;place_();tabs();if(auto)fit();dirty=true};
function paint(){place_();tabs();tog();lanes();ctl();stat();if(feed.length)json();dirty=true}

/* ===== Mapa ===== */
const cv=$('cv'),cx=cv.getContext('2d'),bg=document.createElement('canvas'),bx=bg.getContext('2d');
let V={x:0,y:0,s:.08},dirty=true,trail=L.map(()=>[]),pal=null,bgk='',vis=false;
const probe=document.body.appendChild(Object.assign(document.createElement('i'),{hidden:true}));
const colors=()=>{pal={};for(const k of['land','park','road','net','wat','ink','bg'])probe.style.color=`var(--${k})`,pal[k]=getComputedStyle(probe).color;bgk='';dirty=true};
const path=(c,a,ox,oy,s)=>{for(let i=0;i<a.length;i+=2)c[i?'lineTo':'moveTo']((a[i]-ox)*s,(a[i+1]-oy)*s)};
const bb=a=>{let x=1e9,y=1e9,X=-1e9,Y=-1e9;for(let i=0;i<a.length;i+=2){x=Math.min(x,a[i]);X=Math.max(X,a[i]);y=Math.min(y,a[i+1]);Y=Math.max(Y,a[i+1])}return[x,y,X,Y]};
const wrap=g=>g.map(a=>({a,b:bb(a)})),NET=wrap(DATA.net),ROAD=wrap(DATA.road);
const STP=[];{const s=new Set();for(const l of LINES)for(const p of DATA.pat[l])for(const id of p.ids){const n=ST[id];if(!s.has(n[0])){s.add(n[0]);STP.push(n)}}}
function ground(w,h,dpr){const k=[V.x,V.y,V.s,w,h,dpr].join();if(k===bgk)return;bgk=k;bg.width=w*dpr;bg.height=h*dpr;const c=bx,s=V.s,ox=V.x-w/2/s,oy=V.y-h/2/s,X=ox+w/s,Y=oy+h/s,inn=o=>o.b[0]<X&&o.b[2]>ox&&o.b[1]<Y&&o.b[3]>oy;
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=pal.land;c.fillRect(0,0,w,h);c.lineJoin=c.lineCap='round';
 for(const[g,f]of[[DATA.green,pal.park],[DATA.water,pal.wat]]){c.fillStyle=f;c.beginPath();for(const p of g)for(const r of p)path(c,r,ox,oy,s);c.fill('evenodd')}
 c.strokeStyle=pal.road;c.lineWidth=Math.max(1,Math.min(7,s*16));c.beginPath();for(const o of ROAD)if(inn(o))path(c,o.a,ox,oy,s);c.stroke();
 c.strokeStyle=pal.net;c.lineWidth=Math.max(1.3,Math.min(4,s*14));c.beginPath();for(const o of NET)if(inn(o))path(c,o.a,ox,oy,s);c.stroke();
 if(s>.085){c.font="700 13px 'Nunito Sans',sans-serif";c.textBaseline='middle';const boxes=[];for(const n of STP){const x=(n[1]-ox)*s,y=(n[2]-oy)*s;if(x<0||y<0||x>w||y>h)continue;c.fillStyle=pal.ink;c.beginPath();c.arc(x,y,2.6,0,7);c.fill();const tw=c.measureText(n[0]).width,b=[x+6,y-9,x+8+tw,y+9];if(boxes.some(q=>q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1]))continue;boxes.push(b);c.lineWidth=3.5;c.strokeStyle=pal.land;c.strokeText(n[0],x+7,y);c.fillText(n[0],x+7,y)}}}
/* poloha jen ze souřadnic ve zprávách, mezi nimi plynulý posun */
const place=i=>{const a=xy(...prev[i].geometry.coordinates),b=xy(...feed[i].geometry.coordinates),d=src==='live'?9000:10000/spd,q=st==='run'?Math.min(1,(performance.now()-tw)/d):1;return[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,q<1]};
let hits=[],off=[],auto=true;const IM={},sprite=(i,m)=>IM[i+m]||(IM[i+m]=Object.assign(new Image(),{onload:()=>{dirty=true},src:'data:image/svg+xml,'+encodeURIComponent(tram(i,m).replace('<svg viewBox="0 0 108 52"','<svg xmlns="http://www.w3.org/2000/svg" width="384" height="204" viewBox="-10 -14 128 68"'))}));
function draw(){if(view!=='map'||!feed.length)return;const w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(!w)return;
 const ps=L.map((_,i)=>place(i));if(!dirty&&!ps.some(p=>p[2])&&calm)return;dirty=false;if(!pal)colors();
 if(cv.width!==r0(w*dpr)||cv.height!==r0(h*dpr)){cv.width=r0(w*dpr);cv.height=r0(h*dpr)}ground(w,h,dpr);
 cx.setTransform(1,0,0,1,0,0);cx.drawImage(bg,0,0);cx.setTransform(dpr,0,0,dpr,0,0);const S=(x,y)=>[(x-V.x)*V.s+w/2,(y-V.y)*V.s+h/2];
 cx.lineCap='round';L.forEach((_,i)=>{const t=trail[i];for(let j=1;j<t.length;j++){cx.beginPath();cx.moveTo(...S(t[j-1][0],t[j-1][1]));cx.lineTo(...S(t[j][0],t[j][1]));cx.lineWidth=i===sel?7:4;cx.strokeStyle=t[j][2]?'#1f9d3a':'#c8141c';cx.stroke()}});
 hits=[];const od_=order(),race=st==='run'||st==='end',dk=wide.matches,bl=dk&&side.l?400:0,br=dk&&side.r?460:0,boxes=[[w-66-br,0,w,br?h:172],[0,0,bl||110,bl?h:54]],now=performance.now();
 for(const i of [sel,...od_.filter(i=>i!==sel)]){const[x,y]=S(ps[i][0],ps[i][1]),k=i===sel?1.2:1,W=74*k,H=68*k,fits=o=>{const b=[x+o[0]-W/2,y+o[1]-H,x+o[0]+W/2,y+o[1]];return!boxes.some(q=>q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1])&&(x<0||y<0||x>w||y>h||b[0]>0&&b[2]<w&&b[1]>0&&b[3]<h)?b:null};
  let o=off[i],b=o&&fits(o);if(!b){for(const c of[[0,-10],[-62,-6],[62,-6],[0,84],[-70,60],[70,60],[-90,-60],[90,-60],[0,-85],[-120,10],[120,10]])if(b=fits(c)){o=c;break}if(!b){o=[0,-10];b=[x-W/2,y-10-H,x+W/2,y-10]}}off[i]=o;boxes.push(b);hits.push([x+o[0],y+o[1]-H/2,i,x,y,k,b])}
 for(const[tx,ty,i,x,y,k,b]of hits.slice().reverse()){const my=i===sel,lost=st==='run'&&age(i)>75,m=lost?'lost':mood[i],W=74*k,base_=b[3];
  if(my){const p=.5+.5*Math.sin(now/350);cx.strokeStyle='#ffd400';cx.lineWidth=5;cx.globalAlpha=.9-.6*p;cx.beginPath();cx.arc(x,y,9+12*p,0,7);cx.stroke();cx.globalAlpha=1}
  cx.strokeStyle='#201418';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(x,y);cx.lineTo(tx,base_-4);cx.stroke();cx.fillStyle=my?'#ffd400':'#fff';cx.beginPath();cx.arc(x,y,5.5,0,7);cx.fill();cx.stroke();
  if(my){cx.fillStyle='#ffd400';cx.beginPath();cx.roundRect(b[0]-3,base_-41*k,W+6,43*k,12);cx.fill();cx.lineWidth=3;cx.stroke()}
  const im=sprite(i,m);cx.globalAlpha=lost?.5:1;if(im.complete&&im.naturalWidth)cx.drawImage(im,b[0],base_-39*k,W,39*k);cx.globalAlpha=1;
  /* bublina s pořadím, před startem s číslem linky */
  const t=race?od_.indexOf(i)+1+'.':L[i].n,bw=(my?46:32)*k,by=b[1]+1,bh=23*k;cx.fillStyle=my?'#ffd400':'#fff';cx.strokeStyle='#201418';cx.lineWidth=2.5;cx.beginPath();cx.roundRect(tx-bw/2,by,bw,bh,bh/2);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(tx-5,by+bh-1.5);cx.lineTo(tx,by+bh+6);cx.lineTo(tx+5,by+bh-1.5);cx.fill();cx.beginPath();cx.moveTo(tx-5,by+bh);cx.lineTo(tx,by+bh+6);cx.lineTo(tx+5,by+bh);cx.stroke();
  cx.fillStyle='#201418';cx.font=`800 ${r0(17*k)}px 'Baloo 2',sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText((my?'★ ':'')+t,tx,by+bh/2+1.5);cx.textAlign='left'}
 for(const q of talk){const t=hits.find(z=>z[2]===q.i);if(!t||t[3]<0||t[3]>w||t[4]<0||t[4]>h)continue;const b=t[6];cx.font="600 14px 'Baloo 2',sans-serif";const ln=[''];for(const wd of q.t.split(' ')){const c=ln.at(-1)+(ln.at(-1)?' ':'')+wd;if(cx.measureText(c).width>126&&ln.at(-1))ln.push(wd);else ln[ln.length-1]=c}
  const bw=Math.max(...ln.map(l=>cx.measureText(l).width))+20,bh=ln.length*16+10,right=b[2]+bw+8<w,bx_=right?b[2]+6:Math.max(4,b[0]-bw-6),by=Math.max(4,Math.min(h-bh-4,b[1]+14)),ax=right?bx_:bx_+bw,dx=right?-8:8;
  cx.fillStyle='#fff';cx.strokeStyle='#201418';cx.lineWidth=2.5;cx.beginPath();cx.roundRect(bx_,by,bw,bh,12);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(ax,by+bh/2-5);cx.lineTo(ax+dx,by+bh/2+3);cx.lineTo(ax,by+bh/2+7);cx.closePath();cx.fillStyle='#201418';cx.fill();cx.fillStyle='#201418';cx.textBaseline='middle';ln.forEach((l,j)=>cx.fillText(l,bx_+10,by+14+j*16))}}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loop=()=>{draw();requestAnimationFrame(loop)};
function fit(){const on=wide.matches&&view==='map',pl=on&&side.l?410:0,pr=on&&side.r?470:0,w=cv.clientWidth-pl-pr,h=cv.clientHeight;if(!w||!feed.length)return;const p=feed.map(f=>xy(...f.geometry.coordinates)),X=p.map(q=>q[0]),Y=p.map(q=>q[1]),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y);V={x:(a+b)/2,y:(c+d)/2,s:Math.min(.3,Math.max(.03,Math.min((w-130)/(b-a+1),(h-190)/(d-c+1))))};V.y-=30/V.s;V.x+=(pr-pl)/2/V.s;dirty=true}
const zoom=(f,px=cv.clientWidth/2,py=cv.clientHeight/2)=>{const w=cv.clientWidth,h=cv.clientHeight,x=V.x+(px-w/2)/V.s,y=V.y+(py-h/2)/V.s;auto=false;V.s=Math.max(.02,Math.min(1.2,V.s*f));V.x=Math.max(-9000,Math.min(10000,x-(px-w/2)/V.s));V.y=Math.max(-7500,Math.min(7500,y-(py-h/2)/V.s));dirty=true};
const touch=e=>hits.find(q=>Math.min(Math.hypot(q[0]-e.offsetX,q[1]-e.offsetY),Math.hypot(q[3]-e.offsetX,q[4]-e.offsetY))<36);
const pt=new Map();let moved=0;
cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.offsetX,e.offsetY]);moved=0;try{cv.setPointerCapture(e.pointerId)}catch(x){}});
cv.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o){const q=touch(e);cv.style.cursor=q?'pointer':'grab';return hover(q?q[2]:-1)}const n=[e.offsetX,e.offsetY];
 if(pt.size===2){const q=[...pt].find(p=>p[0]!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(n[0]-q[0],n[1]-q[1]);if(a>5)zoom(b/a,(n[0]+q[0])/2,(n[1]+q[1])/2);moved=99}
 else{V.x-=(n[0]-o[0])/V.s;V.y-=(n[1]-o[1])/V.s;moved+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);zoom(1)}pt.set(e.pointerId,n)});
const up=e=>{if(pt.delete(e.pointerId)&&e.type==='pointerup'&&moved<8){const q=touch(e);if(q)feel(q[2])}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(Math.exp(-e.deltaY/200),e.offsetX,e.offsetY)},{passive:false});
$('zi').onclick=()=>zoom(1.5);$('zo').onclick=()=>zoom(1/1.5);$('tl').onclick=()=>drawer('l');$('tr').onclick=()=>drawer('r');wide.addEventListener('change',()=>{place_();if(auto)fit()});
$('za').onclick=()=>{auto=true;fit()};

/* ===== Ovládání ===== */
function choose(i){sel=i;if(st==='bet')say(`${L[i].nm}. ${L[i].bio}`);paint()}
const head=()=>document.documentElement.style.setProperty('--hh',document.querySelector('header').offsetHeight+'px');
const top_=()=>{head();(view==='map'?$('map'):$('stage')).scrollIntoView({block:'start'})};
$('lanes').addEventListener('click',e=>{const b=e.target.closest('.lane');if(!b)return;const i=+b.id.slice(1);if(st==='bet')choose(i);if(over!==i||!talk.some(x=>x.i===i))feel(i)});
let over=-1;const hover=i=>{if(i!==over){over=i;if(i>=0)feel(i)}};
$('lanes').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.lane');hover(b?+b.id.slice(1):-1)});$('lanes').addEventListener('pointerleave',()=>hover(-1));
cv.addEventListener('pointerleave',()=>hover(-1));
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.c;if(st==='bet')choose(i);feel(i);dirty=true});
const other=(e,id)=>e.target.closest('button')||e.target.closest('.lev')&&$(id).querySelector('[aria-pressed=false]');
$('vw').addEventListener('click',e=>{const b=other(e,'vw');if(!b)return;const f=view!==b.dataset.v;view=b.dataset.v;tog();place_();tabs();if(f&&view==='map')fit();lanes()});
$('sr').addEventListener('click',e=>{const b=other(e,'sr');if(!b||st==='run'||src===b.dataset.s)return;src=b.dataset.s;tog();say(src==='live'?'Volám do Prahy, kdo je na trati.':'Zpátky na trenažér.');fresh()});
$('ctl').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.stake)stake=+d.stake;if(d.kind){kind=d.kind;if(d.b){const n=+d.b!==sel;choose(+d.b);if(n)feel(sel)}}
 if(d.spd){spd=+d.spd;if(st==='run')next()}
 if(b.id==='nx'){top_();return fresh()}
 if(b.id==='go'){if(stake>P.pts)stake=P.pts>=50?50:10;const me=run_;st='load';ctl();let f;
  try{f=await SRC[src].start()}catch(x){if(me===run_)fresh(why[x]||why.golemio);return}if(me!==run_)return;
  if(f.some(x=>(SRC[src].now()-Date.parse(pos(x).origin_timestamp))/1000>150))return fresh('Některá tramvaj mezitím skončila. Máme novou startovní listinu.');
  prev=feed=f;base=L.map((_,i)=>lp(i).delay.actual);t0=Date.now();T=0;fail=0;st='run';window.mer&&mer('zavod-'+src);trail=L.map((_,i)=>[[...xy(...f[i].geometry.coordinates),true]]);
  if(side.r)drawer('r',false);kom('start');Z.state('run');Z.fx('start');hold=performance.now()+2500;direct++;{const x=freshest(pool(sel,'fav'));setTimeout(()=>turn(sel,x.t,[x.key]),900)}if(src==='live')awake();paint();next();top_();return}
 lanes();ctl()});
/* živý závod trvá 10 minut, displej mezitím nemá zhasnout */
const awake=async()=>{try{await navigator.wakeLock.request('screen')}catch(e){}};
$('snd').onclick=()=>{const on=!SND.some(x=>isOn(x[0]));if(on&&!SND.some(x=>P.snd[x[0]]))P.snd={kom:1,rad:1,music:1,city:1};for(const[k]of SND)setS(k,on&&!!P.snd[k]);if(on)Z.check(say);sbtn()};
function rules(){$('ex').hidden=!od.length;if(od.length){const b=M.bar(base[sel]),o=od[sel];$('ex').innerHTML=`<b>Příklad: ${L[sel].nm} v tomhle závodě</b>Startuje se zpožděním ${ms(base[sel])}. Podobné jízdy se za 10 minut změní průměrně o ${sg(b)} (plus znamená stažené sekundy). Vyhrává s pravděpodobností ${cz(r0(o.win.p*1000)/10)} %, kurz je tedy ${cz(o.win.k)}. Sázka 50 bodů by při výhře přinesla čistých ${r0(50*(o.win.k-1))}.`}$('rul').showModal()}
document.addEventListener('click',e=>{if(e.target.closest('[data-rules]'))rules()});$('rx').onclick=()=>$('rul').close();$('rul').onclick=e=>{if(e.target===$('rul'))$('rul').close()};
$('api').onclick=()=>{$('dlg').showModal();if(feed.length)json()};$('dx').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
addEventListener('visibilitychange',()=>{if(!document.hidden&&st==='run'&&src==='live'){awake();tick()}});
const ro=new ResizeObserver(()=>{lanes();dirty=true});ro.observe($('lanes'));ro.observe(cv);const hh=new ResizeObserver(head);hh.observe(document.querySelector('header'));
const mo=new MutationObserver(colors);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',colors);
document.body.insertAdjacentHTML('beforeend',defs);
fresh().then(()=>LD.done());loop();sbtn();radio();
const th=new ResizeObserver(()=>document.documentElement.style.setProperty('--th',document.querySelector('.tog').offsetHeight+'px'));th.observe(document.querySelector('.tog'));
}

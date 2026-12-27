/* Zvuk, hlášky tramvají a odznaky. Hudba a ruch města se skládají v prohlížeči, hlasy jsou nahrané předem. */
{
/* ===== Zvuk ===== */
const Z={music:false,city:false,mode:'bet',hot:false};let ac=null,out,mus,cit,noise,tm=0,nt=0,step=0,nextTram=0,nextCar=0,nextWalk=0;
const hz=n=>440*2**((n-69)/12);
let an2,lev,hush0=null;
/* iPhone: bez tohohle přepínač tichého režimu umlčí všechen zvuk webu */
function unmute(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(!hush0&&/iP(hone|ad|od)|Macintosh.*Mobile/.test(navigator.userAgent)||!hush0&&navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||'')){const n=8000,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);hush0=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));hush0.loop=true}
 if(hush0)hush0.play().catch(()=>{})}
const any=()=>Z.music||Z.city||Z.kom_on||Z.rad_on;
/* po zamčení telefonu nebo hovoru se zvuk uspí, první ťuknutí ho vzbudí */
for(const e of['pointerup','touchend','keydown'])document.addEventListener(e,()=>{if(ac&&any()&&ac.state!=='running'){unmute();ac.resume().then(()=>pump()).catch(()=>{})}},{capture:true,passive:true});
Z.check=say=>setTimeout(()=>{if(any()&&(!ac||ac.state!=='running'))say('Prohlížeč zvuk zadržel. Ťukni kamkoli na stránku a pustíme ho.')},1500);
/* reproduktor nahoře kmitá podle skutečného výstupu */
function meter(){if(!an2)return;an2.getFloatTimeDomainData(lev);let q=0;for(const x of lev)q=Math.max(q,Math.abs(x));document.getElementById('snd').style.setProperty('--l',any()?Math.min(1,q*1.6).toFixed(2):0)}
function boot(){unmute();if(ac){ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();const lim=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.8;out.connect(lim);lim.connect(ac.destination);an2=ac.createAnalyser();an2.fftSize=2048;lev=new Float32Array(2048);lim.connect(an2);ac.onstatechange=()=>{if(ac.state==='running')pump()};ac.resume();
 mus=ac.createGain();cit=ac.createGain();mus.gain.value=cit.gain.value=0;mus.connect(out);cit.connect(out);
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=(b+.03*(Math.random()*2-1))/1.02;d[i]=b*4}
 nt=ac.currentTime+.1;nextTram=nt+.6;nextCar=nt+2;nextWalk=nt+5}
function tone(dst,type,f,t,len,v,slide){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g);g.connect(dst);o.start(t);o.stop(t+len+.02)}
/* město: jen zřetelné zvuky, žádný šum. Každý má svou stranu ulice (pan) a vzdálenost (hlasitost). */
const spot=(pan,v)=>{const g=ac.createGain();g.gain.value=v;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(cit)}else g.connect(cit);return g};
const bell=(t,n=2,v=.16,d=cit,f=1180)=>{for(let k=0;k<n;k++)for(const[m,a]of[[1,1],[2.76,.5],[5.4,.22]])tone(d,'sine',f*m,t+k*.19,.6/m**.4,v*a)};
const beep=(d,t,l,fs,v)=>{for(const f of fs){tone(d,'sawtooth',f,t,l,v);const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.setValueAtTime(v,t+l*.85);g.gain.linearRampToValueAtTime(0,t+l);o.connect(g);g.connect(d);o.start(t);o.stop(t+l+.02)}};
const CARS=[[392,494],[349,440],[415,523],[466,587],[311,392]];
const CITY={
 /* zvonek a kolejnicové spáry */
 tram(t){const d=spot(rnd(-.8,.8),rnd(.5,1)),f=rnd(1050,1320);bell(t,pickN([2,2,3,4]),.17,d,f);for(let k=0;k<5;k++){const q=t+.9+k*.55;tone(d,'triangle',120,q,.09,.32,62);tone(d,'triangle',105,q+.12,.09,.26,56)}},
 bell(t){bell(t,pickN([1,2,2,5]),rnd(.07,.16),spot(rnd(-1,1),1),rnd(980,1400))},
 horn(t){const d=spot(rnd(-1,1),rnd(.35,1)),c=pickN(CARS),m=pickN([[.18],[.14,.14],[.6],[.12,.12,.5],[.9]]);let q=t;for(const l of m){beep(d,q,l,c,.028);q+=l+.1}},
 /* dva řidiči si vyměňují názory */
 argue(t){const a=spot(-.8,.8),b=spot(.8,.7),x=pickN(CARS),y=pickN(CARS);beep(a,t,.35,x,.026);beep(b,t+.55,.18,y,.03);beep(b,t+.8,.5,y,.03);beep(a,t+1.5,.9,x,.026)},
 bike(t){const d=spot(rnd(-1,1),.6);for(let k=0;k<2;k++)for(let j=0;j<7;j++)tone(d,'sine',2450+j%2*180,t+k*.5+j*.035,.16,.05)},
 walk(t){const d=spot(rnd(-1,1),.8);for(let k=0;k<16;k++)tone(d,'square',900,t+k*.14,.025,.03)},
 doors(t){const d=spot(rnd(-.6,.6),.7);for(let k=0;k<5;k++)tone(d,'square',1650,t+k*.24,.11,.022);tone(d,'triangle',170,t+1.35,.12,.4,70)},
 church(t){const d=spot(rnd(-1,1),.45);for(let k=0;k<4;k++)for(const[m,a]of[[1,.2],[2,.12],[2.4,.1],[3,.06],[4.2,.03]])tone(d,'sine',311*m,t+k*1.25,2.4/m**.5,a)},
 pa(t){Z.pa&&Z.pa()}};
const rnd=(a,b)=>a+Math.random()*(b-a),pickN=a=>a[Math.floor(Math.random()*a.length)];
const WHEN=['tram','tram','tram','bell','bell','horn','horn','horn','argue','bike','walk','doors','church','pa'];let lastC='';
/* vlastní cválající motiv: 8 taktů, 16 kroků v taktu */
const CH=[[45,57,60,64],[45,57,60,64],[43,55,59,62],[43,55,59,62],[41,53,57,60],[41,53,57,60],[40,52,56,59],[40,52,56,59]];
const ME=['a..aa.c.e..ee.c.','a..aa.c.e.g.e.c.','b..bb.d.g..gg.d.','b..bb.d.g.a.g.d.','c..cc.f.a..aa.f.','c..cc.f.a.g.f.e.','b..bb.e.G..GG.e.','b.e.G.b.G.e.G.b.'],MN={a:69,b:71,c:72,d:74,e:76,f:77,g:79,G:80};
function beat(t){const race=Z.mode==='run',b=step>>4&7,k=step&15,c=CH[b],second=step>>7&1;
 if(k%4===0)tone(mus,'triangle',hz(c[0]-(k%8?-7:0)),t,.2,.34);
 if(k%4===2)for(const n of c.slice(1))tone(mus,'sawtooth',hz(n),t,.07,.035);
 if(race){if(k%4===0)tone(mus,'sine',130,t,.12,.5,45);if(k%4===2)tone(mus,'square',3200,t,.018,.018);
  const m=MN[ME[b][k]];if(m)tone(mus,second?'square':'triangle',hz(m+(second&&b<4?12:0)),t,.13,second?.045:.13);
  if(Z.hot&&k%2===0)tone(mus,'square',hz(c[1+(k>>1)%3]+24),t,.06,.03)}
 else if(k%8===4)tone(mus,'sine',hz(c[1+(step>>3)%3]+12),t,.35,.07);
 step++}
function sched(){meter();if(!ac||ac.state!=='running')return;const n=ac.currentTime;
 mus.gain.setTargetAtTime(Z.music?(Z.talking?.3:.95):0,n,.12);cit.gain.setTargetAtTime(Z.city?(Z.talking?.18:.5):0,n,.2);
 if(nt<n-.5)nt=n+.05;while(nt<n+.35){if(Z.music&&Z.mode!=='end')beat(nt);nt+=60/(Z.mode==='run'?(Z.hot?168:148):104)/4}
 if(Z.city&&n>nextCar){let k=pickN(WHEN);if(k===lastC)k=pickN(WHEN);lastC=k;CITY[k](n+.05);nextCar=n+rnd(1.3,4.6)}}
Z.set=(k,v)=>{Z[k]=v;if(v)boot();if(ac&&!tm)tm=setInterval(sched,90);sched()};
Z.state=(m,hot=false)=>{if(m!==Z.mode){step=0;}Z.mode=m;Z.hot=hot};
Z.fx=k=>{if(!ac||ac.state!=='running')return;const t=ac.currentTime+.03;
 if(k==='bell'&&Z.city)bell(t,2,.2);
 if(k==='start'){if(Z.city)bell(t,3,.24);if(Z.music)[60,60,64,67].forEach((n,i)=>tone(mus,'square',hz(n+12),t+i*.11,i>2?.4:.1,.09))}
 if(k==='win'&&Z.music)[67,72,76,79,76,79,84].forEach((n,i)=>{tone(mus,'square',hz(n),t+i*.13,i>5?.9:.16,.09);tone(mus,'triangle',hz(n-12),t+i*.13,i>5?.9:.16,.2)});
 if(k==='lose'&&Z.music)[67,66,65,64].forEach((n,i)=>tone(mus,'sawtooth',hz(n-7),t+i*.3,i>2?1:.28,.08,i>2?hz(n-9):0))};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():any()&&ac.resume().catch(()=>{});if(hush0)document.hidden?hush0.pause():any()&&hush0.play().catch(()=>{})});

/* ===== Hlasy: předem nahraný komentátor a vysílačky tramvají ===== */
/* Nahrávky jsou slepené do dvou souborů, HI říká, odkud kam která sahá. */
Z.kom_on=Z.rad_on=false;Z.talking=false;let vox,cg,packs=null,KAN={k:{q:[],cur:null,n:0},t:{q:[],cur:null,n:0}};
const HOT={start:1,lead:.8,min:.7,win:1.3,ok:.9,stand:.45};
const HV='8';
const file=async(f,prog)=>{const r=await fetch(f+'?v='+HV);if(!r.ok)throw Error(f+' '+r.status);if(!prog||!r.body)return r.arrayBuffer();const rd=r.body.getReader(),a=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);n+=value.length;prog(n)}const o=new Uint8Array(n);let i=0;for(const x of a){o.set(x,i);i+=x.length}return o.buffer};
/* komentátor první, vysílačky se dotáhnou na pozadí */
const packs_={};function need(g,prog){if(!packs_[g]){packs_[g]=file(g==='k'?'hlasy-kom.mp3':'hlasy-radio.mp3',prog);packs_[g].catch(()=>{delete packs_[g]})}return packs_[g]}
const clip=async(g,k)=>{const h=HI[g][k];return h?ac.decodeAudioData((await need(g)).slice(h[0],h[0]+h[1])):null};
function node(){if(vox)return;vox=1;for(const g of'kt'){KAN[g].out=ac.createGain();KAN[g].out.connect(out)}cg=ac.createGain();cg.gain.value=.5;cg.connect(out)}
/* Dva samostatné kanály: komentátor (k) a vysílačky (t). Vysílačka komentátora jen ztiší, nikdy ho neutne. */
const talkState=()=>{Z.talking=!!(KAN.k.cur||KAN.t.cur);if(KAN.k.out)KAN.k.out.gain.setTargetAtTime(KAN.t.cur&&KAN.k.cur?.22:1,ac.currentTime,KAN.t.cur?.05:.18)};
function stop(g){const c=KAN[g];c.n++;for(const q of c.q)q.ok&&q.ok(false);c.q=[];if(c.cur){c.cur.ok&&c.cur.ok(false);try{c.cur.src&&c.cur.src.stop()}catch(e){}c.cur=null}if(ac)talkState()}
const hushAll=()=>{stop('k');stop('t')};
const ON=g=>g==='k'?Z.kom_on:Z.rad_on;
async function run(g){const c=KAN[g];if(c.cur||!c.q.length||!ON(g)||!ac||ac.state!=='running')return;
 /* komentátor nezačíná novou větu do vysílačky, povídání na pozadí zase čeká, až domluví */
 if(g==='k'&&KAN.t.cur)return;if(g==='t'&&c.q[0].bg&&Z.busy())return;
 const q=c.q.shift(),me=++c.n;c.cur=q;talkState();
 try{for(const[n,k]of q.keys.entries()){const b=await Promise.race([clip(g,k),new Promise((_,j)=>setTimeout(()=>j(Error('nahrávka se nerozbalila')),8000))]);if(me!==c.n)return;if(!b)continue;const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;v.gain.value=g==='k'?1.25:q.bg?.75:1.15;s.connect(v);v.connect(c.out);q.src=s;
   /* navazující věty jedné relace: pípnutí jen na začátku, šum jen na konci */
   const a=g==='t'&&n?.17:0,z=g==='t'&&n<q.keys.length-1?.19:0,l=Math.max(.1,b.duration-a-z);
   if(g==='k')cheer(HOT[k.replace(/p?\d.*/,'')]||0,b.duration);
   await new Promise(r=>{s.onended=r;s.start(0,a,l);setTimeout(r,l*1000+400)});if(me!==c.n)return}}catch(e){Z.err=String(e&&e.message||e);if(Z.onerr&&g==='k')Z.onerr(Z.err)}
 if(me!==c.n)return;c.cur=null;talkState();q.ok&&q.ok(true);pump()}
const pump=()=>{run('t');run('k')};
/* tribuny: pár skutečných výkřiků při velkých momentech, žádný trvalý šum */
async function cheer(h,d){if(h<.7)return;try{const b=await clip('t','cheer'+Math.floor(Math.random()*3)),s=ac.createBufferSource(),g=ac.createGain();g.gain.value=.55*h;s.buffer=b;s.connect(g);g.connect(cg);s.start(ac.currentTime+Math.max(0,d*.55))}catch(e){}}
let paN=0;Z.pa=async()=>{if(Z.talking)return;try{const b=await clip('t','pa'+paN++%5),s=ac.createBufferSource(),g=ac.createGain();g.gain.value=.5;s.buffer=b;s.connect(g);g.connect(cit);s.start()}catch(e){}};
Z.busy=()=>Z.kom_on&&!!(KAN.k.cur||KAN.k.q.length);
/* čeká vždy jen nejčerstvější věta komentátora, ať nemluví o tom, co už neplatí */
Z.kom=k=>{k=[].concat(k);if(!Z.kom_on||document.hidden)return;KAN.k.q=[{keys:k}];pump()};
/* direct: hráčka si o to řekla. Jinak povídání na pozadí. Vrací, jestli relace dozněla celá. */
Z.radio=(keys,direct)=>new Promise(ok=>{if(!Z.rad_on||document.hidden||!ac)return ok(null);if(direct)stop('t');KAN.t.q.push({keys,bg:!direct,ok});pump()});
Z.radioBusy=()=>!!(KAN.t.cur||KAN.t.q.length);
Z.on=async(k,v,say)=>{const f=k+'_on',g=k==='kom'?'k':'t';if(Z[f]===v)return;Z[f]=v;if(!v)return stop(g);
 Z.onerr=e=>say('Komentátorovi selhal mikrofon: '+e);boot();if(!ac)return say('Tenhle prohlížeč zvuk neumí.');node();if(!tm)tm=setInterval(sched,90);need('t').catch(()=>{});if(g==='t')return;
 const big=Object.values(HI.k).reduce((a,x)=>a+x[1],0);let shown=-1,t=setTimeout(()=>{t=0},500);
 try{await need('k',n=>{const q=Math.min(99,Math.floor(n/big*10)*10);if(!t&&q!==shown){shown=q;say(`Komentátor jede ke kabině, je na ${q} % cesty.`)}});clearTimeout(t);if(!Z.kom_on)return;Z.kom(Z.mode==='run'?'fill1':'open0');if(Z.mode!=='run')say(SC.kom.open[0])}catch(e){clearTimeout(t);Z.kom_on=false;say('Komentátor nedorazil: '+(e&&e.message||e))}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hushAll()});

/* ===== Odznaky ===== */
const defs=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#f5b916"/><stop offset=".6" stop-color="#b9770a"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
<linearGradient id="gL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<radialGradient id="gB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#b9e9ff"/><stop offset="1" stop-color="#6a4fd0"/></radialGradient>
${[['v','#8d5be8','#35127a'],['p','#5f8fb8','#1c3550'],['y','#ff9a3d','#b23a00'],['o','#3cc08a','#0a5a4b'],['f','#ff5f7e','#8d0f3c'],['z','#3a62d8','#141a55'],['j','#ff5a4f','#a30d14'],['s','#22b5c9','#075466']].map(([k,a,b])=>`<radialGradient id="e${k}" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')}
<clipPath id="cM"><circle cx="70" cy="66" r="45"/></clipPath></defs></svg>`;
const mini=(x,y,s=1,c='#d3121b')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M14-9L20-3L26-9" stroke="#201418" stroke-width="2" fill="none"/><path d="M0 5Q0 0 5 0H36Q46 1 47 13V24H0Z" fill="${c}"/><path d="M0 5Q0 0 5 0H32V12H0Z" fill="#fff6e6"/><path d="M4 3H12V10H4zM15 3H22V10H15zM25 3H31V10H25z" fill="#28485a"/><circle cx="37" cy="9" r="3" fill="#fff"/><circle cx="43" cy="9" r="3" fill="#fff"/><circle cx="38" cy="9" r="1.4"/><circle cx="44" cy="9" r="1.4"/><path d="M36 16Q40 20 44 16" stroke="#fff" stroke-width="1.8" fill="none"/><circle cx="10" cy="25" r="4" fill="#201418"/><circle cx="35" cy="25" r="4" fill="#201418"/></g>`;
const ART={
v:`<path d="M44 62Q14 58 16 32Q30 36 36 46Q34 30 44 28Q52 40 52 56ZM96 62Q126 58 124 32Q110 36 104 46Q106 30 96 28Q88 40 88 56Z" fill="#fff" stroke="#d9c8ff" stroke-width="1.5"/><path d="M46 92H94L88 80H52Z" fill="url(#gG)"/><path d="M42 98Q42 91 50 91H90Q98 91 98 98Z" fill="#7a4a06"/><circle cx="70" cy="60" r="25" fill="url(#gB)" stroke="#fff" stroke-width="1.5"/>${mini(51,54,.8)}<ellipse cx="61" cy="45" rx="8" ry="4" fill="#fff" opacity=".9" transform="rotate(-28 61 45)"/><path d="M34 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM104 66l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe27a"/>`,
p:`<path d="M42 60a15 15 0 0 1 5-29 21 21 0 0 1 40-3 17 17 0 0 1 11 32Z" fill="#eef5fb"/><path d="M42 60a15 15 0 0 1-8-7Q66 62 107 48a16 16 0 0 1-9 12Z" fill="#b5cbdd"/><path d="M56 43q4-4 8 0M76 43q4-4 8 0" stroke="#1c3550" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M64 54q6-6 12 0" stroke="#1c3550" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M57 45q-4 7 0 8 4-1 0-8z" fill="#46b6ff"/>${[[40,70],[56,76],[70,69],[85,77],[99,69]].map(([x,y])=>`<path d="M${x} ${y}q-8 13 0 16q8-3 0-16z" fill="#7fd6ff" stroke="#fff" stroke-width="1"/>`).join('')}`,
y:`<path d="M38 96V54M102 96V54" stroke="#4a3a34" stroke-width="6"/><path d="M28 98H48M92 98H112" stroke="#201418" stroke-width="6" stroke-linecap="round"/><rect x="26" y="56" width="88" height="19" rx="3" fill="#fff"/><path d="M34 56H48L38 75H26V72zM62 56H76L66 75H52zM90 56H104L94 75H80zM114 62V75H108z" fill="#d3121b"/><circle cx="38" cy="47" r="8" fill="#ffd400" stroke="#8a5a00" stroke-width="2"/><circle cx="102" cy="47" r="8" fill="#ffd400" stroke="#8a5a00" stroke-width="2"/><path d="M38 34V28M27 38L23 34M49 38L53 34M102 34V28M91 38L87 34M113 38L117 34" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/><path d="M70 24L86 51H54Z" fill="#ffd400" stroke="#d3121b" stroke-width="4" stroke-linejoin="round"/><path d="M70 33V42" stroke="#201418" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="47" r="2.2" fill="#201418"/>`,
o:`<path d="M26 96H114" stroke="#d6ffe9" stroke-width="5" stroke-linecap="round"/><path d="M34 93Q30 82 48 84L88 85Q92 66 100 60Q112 58 111 70Q110 92 92 93Z" fill="#ffd9a0" stroke="#a8641b" stroke-width="2"/><circle cx="62" cy="67" r="24" fill="#e1602f"/><path d="M62 67m-3 0a5 5 0 1 1 6 6a11 11 0 1 1-12-13a18 18 0 1 1 26 20" fill="none" stroke="#ffd9a0" stroke-width="4" stroke-linecap="round"/><path d="M100 62L96 48M107 62L111 49" stroke="#a8641b" stroke-width="3"/><circle cx="96" cy="46" r="4.5" fill="#fff"/><circle cx="111" cy="47" r="4.5" fill="#fff"/><circle cx="97" cy="46" r="2"/><circle cx="112" cy="47" r="2"/><path d="M99 76Q104 80 108 74" stroke="#a8641b" stroke-width="2.4" fill="none"/><path d="M44 42L40 24L53 33L62 20L71 33L84 24L80 42Z" fill="url(#gG)" stroke="#7a4a06" stroke-width="1.6" stroke-linejoin="round"/><circle cx="62" cy="36" r="3" fill="#d3121b"/><circle cx="51" cy="37" r="2.2" fill="#2f8fff"/><circle cx="73" cy="37" r="2.2" fill="#2f8fff"/>`,
f:`<path d="M98 34l4-12 4 12 12-4-7 10 11 6-12 3 3 12-10-8-8 9 0-12-12-2 10-6-6-10z" fill="#fff6c2"/><path d="M50 46L55 37H75L80 46Z" fill="#3b3136"/><rect x="28" y="45" width="78" height="46" rx="8" fill="#2b2227"/><rect x="28" y="54" width="78" height="9" fill="#d3121b"/><circle cx="66" cy="69" r="19" fill="#cfc6ca"/><circle cx="66" cy="69" r="15" fill="#141a55"/><circle cx="66" cy="69" r="9" fill="#4aa8ff"/><circle cx="61" cy="63" r="4" fill="#fff"/><g fill="#fff"><path d="M30 92h8v6h-8zM46 92h8v6h-8zM62 92h8v6h-8zM78 92h8v6h-8zM94 92h8v6h-8zM38 98h8v6h-8zM54 98h8v6h-8zM70 98h8v6h-8zM86 98h8v6h-8z"/></g>`,
z:`<rect x="33" y="27" width="74" height="72" rx="4" fill="#8a5426"/><rect x="39" y="33" width="62" height="60" fill="#24307d"/><circle cx="87" cy="45" r="7" fill="#ffe27a"/><path d="M39 72V62H46V54L50 44L54 54V62H60V54L64 44L68 54V62H78V66H101V93H39Z" fill="#4a58b8"/><path d="M39 84H101V93H39Z" fill="#1a1f4d"/>${mini(46,63,.95)}<path d="M70 33V93M39 62H101" stroke="#8a5426" stroke-width="3.4"/><path d="M39 33H56Q55 58 39 66ZM101 33H84Q85 58 101 66Z" fill="#ff6b7f" opacity=".95"/><rect x="28" y="96" width="84" height="7" rx="3" fill="#b9773b"/>`,
j:`<g transform="rotate(-14 70 66)"><path d="M28 45H112V58a7 7 0 0 0 0 14V87H28V72a7 7 0 0 0 0-14Z" fill="#fff6e0" stroke="#a3703a" stroke-width="2"/><path d="M90 46V87" stroke="#a3703a" stroke-width="2" stroke-dasharray="4 4"/>${mini(37,56,.95)}<path d="M97 54h9M97 61h9M97 68h6" stroke="#a3703a" stroke-width="3"/><circle cx="101" cy="78" r="4" fill="#a30d14"/></g><path d="M48 26l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffe27a"/>`,
s:`<path d="M30 36H110" stroke="#fff3b0" stroke-width="6" stroke-linecap="round"/><path d="M70 36V50" stroke="#5a3514" stroke-width="7"/><path d="M52 78L70 48L88 78Z" fill="none" stroke="url(#gG)" stroke-width="8" stroke-linejoin="round"/><path d="M61 100V84Q55 78 58 73Q63 70 66 75Q68 70 73 74Q77 71 80 76Q85 75 84 82Q83 92 79 100Z" fill="#ffd2a8" stroke="#a8641b" stroke-width="2"/><circle cx="101" cy="60" r="14" fill="#d3121b" stroke="#fff" stroke-width="3"/><text x="101" y="66" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="17" fill="#fff">10</text>`};
const medal=(k,on)=>{let e='';for(let i=0;i<20;i++){const a=i*Math.PI/10;e+=`<circle cx="${(70+53*Math.cos(a)).toFixed(1)}" cy="${(66+53*Math.sin(a)).toFixed(1)}" r="8"/>`}
 return`<svg class="md ${on?'':'off'}" viewBox="0 0 140 156" aria-hidden="true"><path d="M42 100L28 150L48 141L60 154L68 108Z" fill="#a30d14"/><path d="M98 100L112 150L92 141L80 154L72 108Z" fill="#d3121b"/><path d="M42 100L36 122L63 130L68 108Z" fill="#0003"/><g fill="url(#gG)">${e}</g><circle cx="70" cy="66" r="54" fill="url(#gG)"/><circle cx="70" cy="66" r="48" fill="#7a4a06"/><circle cx="70" cy="66" r="45" fill="url(#e${k})"/><g clip-path="url(#cM)">${ART[k]}<path d="M20 20H120L20 100Z" fill="url(#gL)" opacity=".5"/></g></svg>`};
globalThis.X={Z,SC,defs,medal};
}

/* Počítadlo návštěv bez cookies, nic v prohlížeči neukládá. Příjem a pravidla: php/mereni.php */
(()=>{
const u=new URLSearchParams(location.search),k=(u.get('utm_campaign')||u.get('utm_source')||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,30),n=navigator.userAgent;
let r='';try{r=new URL(document.referrer).hostname.replace(/^www\./,'')}catch(e){}
const z=k?'utm:'+k:/Instagram/.test(n)||/(^|\.)instagram\.com$/.test(r)?'instagram':u.has('fbclid')||/FBAN|FB_IAB/.test(n)||/(^|\.)facebook\.com$/.test(r)?'facebook':/(^|\.)google\.[a-z.]+$|googlequicksearchbox/.test(r)?'google':/(^|\.)seznam\.cz$/.test(r)?'seznam':r&&r!==location.hostname?r.slice(0,40):matchMedia('(display-mode: standalone)').matches?'plocha':'primo';
window.mer=a=>{try{fetch('/mereni.php',{method:'POST',body:JSON.stringify({a,z}),keepalive:true}).catch(()=>{})}catch(e){}};
mer('start');
})();

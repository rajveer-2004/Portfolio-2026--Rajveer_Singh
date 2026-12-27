import Lenis from 'lenis';
import {World} from './world.js';
const $=(s,e)=>(e||document).querySelector(s),$$=(s,e)=>[...(e||document).querySelectorAll(s)],root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,store=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){}};
/* to change the songs: put the mp3 in /audio, edit this list, then run the build */
const TRACKS=[
    {title:'The Neighbourhood - Reflections',src:'audio/song1.mp3',lrc:'audio/lyrics/song1.lrc',c:['#8FB0E8','#5E6BD8'],len:244},
    {title:'The Weeknd - Timeless (Instrumental)',src:'audio/song2.mp3',c:['#F0564A','#8A2BC2'],len:256},
    {title:'Daft Punk - End of Line (From TRON Legacy)',src:'audio/song3.mp3',c:['#4FE3FF','#FF8A2B'],len:156},
    {title:'Kanye West - Flashing Lights',src:'audio/song4.mp3',lrc:'audio/lyrics/song4.lrc',c:['#FF5FA8','#FFB13D'],len:341},
    {title:'Don Toliver - E85',src:'audio/song5.mp3',lrc:'audio/lyrics/song5.lrc',c:['#FF7A3D','#C81E3A'],len:153},
    {title:'Doja Cat - So High',src:'audio/song6.mp3',lrc:'audio/lyrics/song6.lrc',c:['#FF9ACD','#A48BFF'],len:210},
    {title:'The Weeknd - Die For You (Instrumental)',src:'audio/song7.mp3',c:['#E8486C','#5B3BD0'],len:259},
    {title:'Post Malone, Swae Lee - Sunflower',src:'audio/song8.mp3',lrc:'audio/lyrics/song8.lrc',c:['#FFC93C','#FF7A3D'],len:162},
    {title:'Justin Bieber - Company',src:'audio/song9.mp3',lrc:'audio/lyrics/song9.lrc',c:['#56DDBF','#3D7BFF'],len:208},
    {title:'Tame Impala - Loser',src:'audio/song10.mp3',lrc:'audio/lyrics/song10.lrc',c:['#FF8464','#7BD673'],len:221},
    {title:'JOJI - Slow Dancing In The Dark',src:'audio/song11.mp3',lrc:'audio/lyrics/song11.lrc',c:['#E0526E','#4A5FC4'],len:217},
    {title:'Arpit Bala - Rakhlo Tum Chupake',src:'audio/song12.mp3',lrc:'audio/lyrics/song12.lrc',c:['#F2B04A','#CF5C86'],len:206},
    {title:'Tyler The Creator - Like Him',src:'audio/song13.mp3',lrc:'audio/lyrics/song13.lrc',c:['#8FCF79','#E3CC80'],len:279}
  ];
let W=null,lenis=null;

/* ---------- notes: a small marimba ---------- */
let ac=null,snd=false,bus=null;function audio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();bus=ac.createGain();bus.gain.value=.5;const c=ac.createDynamicsCompressor();bus.connect(c);c.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac}
function note(n,v=.5,force){if(!snd&&!force)return;if(!au.paused&&v<.9)return;const a=audio();if(!a||a.state!=='running'&&!force)return;const t=a.currentTime,f=261.63*Math.pow(2,n/12);[[1,1,.55],[3.93,.28,.12],[9.2,.08,.05]].forEach(([m,g,d])=>{const o=a.createOscillator(),e=a.createGain();o.frequency.value=f*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*g*.5,t+.004);e.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(e);e.connect(bus);o.start(t);o.stop(t+d+.02)})}

/* ---------- songs ---------- */
const au=new Audio();au.preload='none';let cur=0,bad={},ly=[],tok=0,an=null,fd=null,drag=false,began=false,lv=TRACKS.map(()=>0);
const mm=s=>{s=Math.floor(s||0);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)},dur=()=>au.duration||TRACKS[cur].len||0,parts=t=>{const p=t.title.split(' - ');return{a:p.length>1?p[0]:'',s:p.slice(1).join(' - ')||p[0]}};
function words(url){const k=++tok;ly=[];line(true);if(!url)return;fetch(url).then(r=>{if(!r.ok)throw 0;return r.text()}).then(x=>{if(k!==tok)return;x.split(/\r?\n/).forEach(l=>{const re=/\[(\d+):(\d+(?:\.\d+)?)\]/g,ts=[];let m,z=0;while((m=re.exec(l))){ts.push(+m[1]*60+parseFloat(m[2]));z=re.lastIndex}ts.forEach(q=>ly.push({t:q,s:l.slice(z).trim()}))});ly.sort((a,b)=>a.t-b.t);line(true)}).catch(()=>{})}
let li=-2;function line(f){const A=$('#l1'),B=$('#l2');if(!began){A.textContent="So you're not boreddddd.";B.textContent='Press play, or press a column.';return}if(!ly.length){A.textContent=TRACKS[cur].lrc?'♪':'No words in this one.';B.textContent=TRACKS[cur].lrc?'':'Just listen.';return}const t=au.currentTime+.15;let i=-1;for(let k=0;k<ly.length;k++){if(ly[k].t<=t)i=k;else break}if(i===li&&!f)return;li=i;A.textContent=i<0?'♪':ly[i].s||'♪';B.textContent=ly[i+1]?ly[i+1].s:''}
function draw(){const d=dur(),s=$('#seek');if(!drag)s.value=d?au.currentTime/d*1000:0;s.style.setProperty('--p',s.value/10+'%');s.setAttribute('aria-valuetext',mm(au.currentTime)+' of '+mm(d));$('#t0').textContent=mm(au.currentTime);$('#t1').textContent=mm(d);line()}
function load(i,go){cur=(i+TRACKS.length)%TRACKS.length;const t=TRACKS[cur],p=parts(t);if(go){au.src=t.src;began=true}$('#song').textContent=p.s;$('#artist').textContent=p.a;$$('.sg').forEach((b,k)=>b.setAttribute('aria-current',String(k===cur)));if(go){loud();words(t.lrc);wire();au.play().catch(()=>{})}draw()}
function wire(){if(an||location.protocol==='file:')return;const a=audio();if(!a)return;try{const s=a.createMediaElementSource(au);an=a.createAnalyser();an.fftSize=256;an.smoothingTimeConstant=.74;s.connect(an);an.connect(a.destination);fd=new Uint8Array(an.frequencyBinCount)}catch(e){an=null}}
function loud(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}}
function toggle(){if(!au.src){load(cur,true);return}au.paused?(audio(),au.play().catch(()=>{})):au.pause()}
function press(i){if(i===cur&&!au.paused){au.pause();return}load(i,true)}
let lt=0;function level(i){if(au.paused)return false;const now=performance.now();if(now-lt>14){lt=now;if(an){an.getByteFrequencyData(fd);for(let k=0;k<TRACKS.length;k++){const a=Math.floor(1.5*Math.pow(1.36,k)),b=Math.max(a+1,Math.floor(1.5*Math.pow(1.36,k+1)));let m=0;for(let j=a;j<b;j++)m=Math.max(m,fd[Math.min(j,fd.length-1)]);const v=Math.max(0,m/255-.18)/.82;lv[k]=Math.min(1,Math.pow(v,1.25)*(1+k*.05))}}else for(let k=0;k<TRACKS.length;k++)lv[k]=.45+.35*Math.sin(now*.006+k*1.3)*Math.sin(now*.0023+k)}return lv[i]}
['play','pause'].forEach(e=>au.addEventListener(e,()=>{$('#play').setAttribute('aria-pressed',String(!au.paused))}));au.addEventListener('timeupdate',draw);au.addEventListener('loadedmetadata',draw);au.addEventListener('ended',()=>load(cur+1,true));au.addEventListener('error',()=>{if(!au.src)return;bad[cur]=1;if(TRACKS.every((t,i)=>bad[i])){$('#song').textContent="The songs can't load";$('#artist').textContent='Refresh the page to try again.';return}let n=cur;do{n=(n+1)%TRACKS.length}while(bad[n]);load(n,true)});
TRACKS.forEach((t,i)=>{const b=document.createElement('button'),p=parts(t);b.className='sg';b.type='button';b.textContent=p.s;b.title=p.a+' - '+p.s;b.style.setProperty('--c',t.c[0]);b.onclick=()=>press(i);$('.sgs').appendChild(b)});load(0,false);
$('#play').onclick=toggle;$('#prev').onclick=()=>load(cur-1,true);$('#next').onclick=()=>load(cur+1,true);const sk=$('#seek');sk.addEventListener('input',()=>{drag=true;sk.style.setProperty('--p',sk.value/10+'%');$('#t0').textContent=mm(sk.value/1000*dur())});sk.addEventListener('change',()=>{if(au.src)au.currentTime=sk.value/1000*dur();drag=false});const vo=$('#vol'),sv=()=>{au.volume=vo.value/100;vo.style.setProperty('--p',vo.value+'%')};vo.addEventListener('input',sv);sv();

/* ---------- small things ---------- */
$$('[data-mail]').forEach(b=>b.onclick=()=>window.open('https://mail.google.com/mail/?view=cm&fs=1&to=221220050%40nitdelhi.ac.in&su='+encodeURIComponent('Hello from your marble machine'),'_blank','noopener'));
$('#snd').onclick=function(){snd=!snd;this.setAttribute('aria-pressed',String(snd));if(snd){audio();[0,4,7].forEach((n,i)=>setTimeout(()=>note(n,.9),i*110))}};
$('#lit').onclick=function(){const d=root.dataset.mode!=='dark';if(d)root.dataset.mode='dark';else root.dataset.mode='light';this.setAttribute('aria-pressed',String(d));store('mode',d?'dark':'light');if(W){W.setDark(d);need=true}meta()};$('#lit').setAttribute('aria-pressed',String(root.dataset.mode==='dark'));
function meta(){$('meta[name=theme-color]').content=root.dataset.mode==='dark'?'#10141D':'#E9ECF1'}meta();
function fit(s){const p=$$('span',s),t=p[s.getAttribute('aria-checked')==='true'?1:0];s.style.setProperty('--l',t.offsetLeft+'px');s.style.setProperty('--w2',t.offsetWidth+'px')}
$$('.sw').forEach(s=>{s.onclick=()=>{const v=s.getAttribute('aria-checked')!=='true';s.setAttribute('aria-checked',String(v));fit(s);if(W){W.state[s.dataset.sw]=v;need=true}note(v?12:5,.95)};fit(s)});
const clock=()=>{const d=new Date();$('#clock').textContent=d.toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).toUpperCase()};clock();setInterval(clock,2e4);
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();lenis?lenis.scrollTo(t,{duration:1.8}):t.scrollIntoView({behavior:reduce?'auto':'smooth'});history.replaceState(null,'',a.getAttribute('href'))}));
const nav=$$('.bar nav a'),ns=nav.map(a=>$(a.getAttribute('href')));function spy(){const y=innerHeight*.45;let k=-1;ns.forEach((s,i)=>{if(s.getBoundingClientRect().top<y)k=i});nav.forEach((a,i)=>a.setAttribute('aria-current',String(i===k)))}

/* ---------- case studies ---------- */
const dlg=$('#case'),CASES={"1": {"t": "In-game store", "l": "Players shop for real products inside mobile games. The store needed a full rebuild.", "h": "#2B4DFF", "f": "#fff"}, "2": {"t": "Checkout recovery", "l": "Players reached checkout, then left. I had to find out why.", "h": "#FFC92E", "f": "#1B1030"}, "3": {"t": "CSM Hub", "l": "Customer Success Managers spent about 35 minutes before every client call digging through four tools.", "h": "#7CE4C1", "f": "#1B1030"}, "4": {"t": "Renter's Copilot", "l": "Renters can't tell if a listing is fairly priced.", "h": "#FF6A4D", "f": "#1B1030"}, "5": {"t": "Launch readiness", "l": "Three US client stores going live on fixed deadlines.", "h": "#9AD2FF", "f": "#1B1030"}},ORDER=[1,2,3,4,5];let from=null;
function open(n){const c=CASES[n],s=$('#study-'+n);if(!c||!s)return;const nx=ORDER[(ORDER.indexOf(n)+1)%5];dlg.style.setProperty('--h',c.h);dlg.style.setProperty('--hf',c.f);$('.hd h2',dlg).textContent=c.t;$('.hd p',dlg).textContent=c.l;const b=$('.body',dlg);b.innerHTML='';const k=s.cloneNode(true);k.hidden=false;k.removeAttribute('id');b.appendChild(k);const q=document.createElement('button');q.className='nx';q.type='button';q.innerHTML='<span>Next<b></b></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';$('b',q).textContent=CASES[nx].t;q.style.setProperty('--h',CASES[nx].h);q.style.setProperty('--hf',CASES[nx].f);q.onclick=()=>open(nx);b.appendChild(q);if(!dlg.open){from=document.activeElement;dlg.showModal();lenis&&lenis.stop();root.style.overflow='hidden'}$('.sc',dlg).scrollTop=0;$('.hd h2',dlg).focus({preventScroll:true});history.replaceState(null,'','#product-'+n)}
dlg.addEventListener('close',()=>{root.style.overflow='';lenis&&lenis.start();history.replaceState(null,'',location.pathname+location.search);from&&from.focus({preventScroll:true})});dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});$('.x1').onclick=()=>dlg.close();dlg.addEventListener('keydown',e=>{const i=+location.hash.slice(9),k=ORDER.indexOf(i);if(k<0)return;if(e.key==='ArrowRight')open(ORDER[(k+1)%5]);if(e.key==='ArrowLeft')open(ORDER[(k+4)%5])});
$$('[data-case]').forEach(b=>b.onclick=()=>open(+b.dataset.case));const deep=()=>{const m=/^#product-([1-5])$/.exec(location.hash);if(m)open(+m[1])};deep();addEventListener('hashchange',deep);

/* ---------- start the machine ---------- */
let need=true,last=0,slow=0,frames=0,avg=0,trial=null,beat=1/60,tq=0,seen=false;const you=$('#you'),tip=$('#tip'),cv=$('#gl');
function dropShadow(){const s=W.sun.shadow;if(s.map){s.map.dispose();s.map=null}if(s.mapPass){s.mapPass.dispose();s.mapPass=null}}
/* some browsers hold every page at 30 frames a second, to save power: find that out first */
function pace(done){const a=[];let p=0;const f=t=>{if(p)a.push(t-p);p=t;if(a.length<8&&!document.hidden)requestAnimationFrame(f);else{a.sort((x,y)=>x-y);beat=Math.min(.05,Math.max(1/60,(a[3]||16)/1000));done()}};requestAnimationFrame(f)}
function boot(){
  try{W=new World(cv,{reduce,dark:root.dataset.mode==='dark',songs:TRACKS.map(t=>t.c[0]),note,play:press,level,cur:()=>began&&!au.paused?cur:-1})}catch(e){W=null;return}
  root.classList.add('w3');$$('.sw').forEach(fit);W.sc=scrollY;W.layout();
  if(!reduce&&matchMedia('(pointer:fine)').matches){lenis=new Lenis({lerp:.11,wheelMultiplier:1});if(dlg.open)lenis.stop()}
  let rw=innerWidth,rh=cv.clientHeight,h=0,rt;const re=()=>{const nw=innerWidth,nh=cv.clientHeight,dh=document.body.scrollHeight;if(nw===rw&&nh===rh&&dh===h)return;if(nw!==rw||nh!==rh||Math.abs(dh-h)>2){rw=nw;rh=nh;h=dh;W.sc=scrollY;W.layout();need=true;W.render()}};h=document.body.scrollHeight;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(re,160)}).observe(document.body);addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(re,160)});
  if(document.fonts)document.fonts.ready.then(()=>{re();$$('.sw').forEach(fit)});
  addEventListener('pointermove',e=>{W.ptr.x=e.clientX/innerWidth*2-1;W.ptr.y=1-e.clientY/W.vh*2;hover(e);need=true},{passive:true});
  let dn=null;addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY]},{passive:true});addEventListener('click',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>8||dlg.open||e.target.closest('a,button,input,label,.bar'))return;const m=W.pick(e.clientX/innerWidth*2-1,1-e.clientY/W.vh*2);if(m)m.userData.hit();else if(e.target.closest('[data-st=contact]')){const s=W.stations.find(s=>s.type==='contact');s&&s.kick&&s.kick()}});
  $$('[data-burst]').forEach(b=>b.onclick=()=>{const s=W.stations.find(s=>s.type===b.dataset.burst);if(s)s.burst(+b.dataset.n,+b.dataset.gap);note(9,.95)});
  requestAnimationFrame(loop)}
let hv=0;function hover(e){if(e.pointerType==='touch')return;const n=performance.now();if(n-hv<60)return;hv=n;const over=e.target.closest&&e.target.closest('a,button,input,label,dialog,p,h2,h3');const m=over?null:W.pick(W.ptr.x,W.ptr.y);document.body.style.cursor=m?'pointer':'';const i=m&&m.userData.name;if(i!==undefined&&i!==null){tip.textContent=parts(TRACKS[i]).s;tip.style.transform=`translate(${Math.min(e.clientX+14,innerWidth-tip.offsetWidth-12)}px,${e.clientY-48}px)`;tip.classList.add('on')}else tip.classList.remove('on')}
function tick(dt){W.sc=scrollY;W.atEnd=scrollY+innerHeight>document.documentElement.scrollHeight-60;W.step(dt);W.render()}
function loop(t){requestAnimationFrame(loop);if(lenis)lenis.raf(t);if(document.hidden)return;const dt=Math.min(.05,(t-last)/1000||.016);last=t;
  if(reduce){if(need||W.sc!==scrollY){need=false;W.sc=scrollY;for(let i=0;i<40;i++)W.step(.016);tick(.016)}return}
  if(dlg.open&&++tq%4)return;tick(dt);
  /* lower the quality only if frames are late compared with what this browser can show, and only keep it if it helps */
  frames++;avg=avg?avg*.96+dt*.04:dt;if(frames>50&&!W.done){
    if(trial){if(frames>130){if(avg>trial.avg*.86){W.dpr=trial.dpr;W.sun.shadow.mapSize.set(trial.sh,trial.sh);dropShadow();W.r.setPixelRatio(W.dpr);W.r.setSize(W.vw,W.vh,false);W.render();W.done=1}trial=null;slow=0;frames=0}}
    else{slow=slow*.95+(dt>beat*1.3?1:0)*.05;if(slow>.6){const lo=Math.min(W.dmax,innerWidth<821?2:1.5);trial={avg,dpr:W.dpr,sh:W.sun.shadow.mapSize.x};if(W.dpr>lo){W.dpr=lo;W.r.setPixelRatio(lo);W.r.setSize(W.vw,W.vh,false)}else if(!W.low){W.low=1;const q=trial.sh/2;W.sun.shadow.mapSize.set(q,q);W.sun.shadow.blurSamples=8;dropShadow()}else{W.done=1;trial=null}frames=0;slow=0;W.render()}}}
  /* the label on the visitor's marble */
  const show=innerWidth>820&&scrollY<innerHeight*.5&&W.onRail,p=W.you.position.clone().project(W.cam);you.classList.toggle('on',show);if(show){const mx=(p.x+1)/2*innerWidth,my=(1-p.y)/2*W.vh,lx=mx-you.offsetWidth-32;you.style.transform=lx>8?`translate(${lx}px,${my-18}px)`:`translate(12px,${my+44}px)`};if(frames%12===0)spy()}
window.__m={get W(){return W},get beat(){return beat},tick,open,load,au};
spy();pace(boot);

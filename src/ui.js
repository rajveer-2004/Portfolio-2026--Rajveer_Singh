import{Crowd}from'./crowd.js';import{scenes}from'./scenes.js';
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
  ];const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],root=document.documentElement,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---- songs ---- */
const au=new Audio();au.preload='none';let ci=0,bad={},began=false,an=null,fd=null,avg=0,last=0;const parts=t=>{const p=t.title.split(' - ');return{a:p.length>1?p[0]:'',s:p.slice(1).join(' - ')||p[0]}};
function load(i,g){ci=(i+TRACKS.length)%TRACKS.length;const p=parts(TRACKS[ci]);$('#song').textContent=p.s;$('#artist').textContent=p.a;want=null;setTimeout(()=>bar(want||0));$$('#songs button').forEach((b,k)=>b.setAttribute('aria-current',String(k===ci)));if(g){began=true;words(ci);au.src=TRACKS[ci].src;hook();au.play().catch(()=>{})}}
function hook(){if(an||location.protocol==='file:')return;const A=window.AudioContext||window.webkitAudioContext;if(!A||/iP(hone|ad|od)/.test(navigator.userAgent))return;try{const x=new A(),s=x.createMediaElementSource(au);an=x.createAnalyser();an.fftSize=512;s.connect(an);an.connect(x.destination);fd=new Uint8Array(256);x.resume();au.addEventListener('play',()=>x.resume())}catch(e){an=null}}
const toggle=()=>began?(au.paused?au.play().catch(()=>{}):au.pause()):load(ci,true);
['play','pause'].forEach(e=>au.addEventListener(e,()=>{root.classList.toggle('playing',!au.paused);$$('[data-play]').forEach(b=>{b.setAttribute('aria-pressed',String(!au.paused))})}));
au.addEventListener('ended',()=>load(ci+1,true));au.addEventListener('error',()=>{if(!au.src)return;bad[ci]=1;if(TRACKS.every((t,i)=>bad[i])){$('#song').textContent='The songs can’t load';$('#artist').textContent='Refresh the page to try again.'}else load(ci+1,true)});au.addEventListener('playing',()=>{bad={}});
TRACKS.forEach((t,i)=>{const b=document.createElement('button');b.type='button';const p=parts(t);b.innerHTML='<b></b><span></span>';b.firstChild.textContent=p.s;b.lastChild.textContent=p.a;b.onclick=()=>i===ci&&!au.paused?au.pause():load(i,true);$('#songs').append(b)});load(0,false);
$$('[data-play]').forEach(b=>b.onclick=toggle);$('#prev').onclick=()=>load(ci-1,true);$('#next').onclick=()=>load(ci+1,true);
/* a beat now and then, from the song itself; a steady one if the browser hides the sound data */
const beat=()=>{const n=performance.now();if(!an){if(n-last>520){last=n;return .6}return 0}an.getByteFrequencyData(fd);let v=0;for(let i=1;i<7;i++)v+=fd[i];v/=1530;avg+=(v-avg)*.04;if(v>avg*1.13&&v>.25&&n-last>260){last=n;return Math.min(1,(v-avg)*4+.35)}return 0};
/* ---- move forward and back in the song ---- */
const sk=$('#seek'),mm=s=>{s=Math.max(0,Math.round(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')},len=()=>isFinite(au.duration)&&au.duration>0?au.duration:TRACKS[ci].len||0;let held=false;var want;
function bar(t){const L=len();sk.max=Math.max(1,Math.round(L));if(!held)sk.value=t;const v=held?+sk.value:t;sk.style.setProperty('--p',(L?Math.min(100,v/L*100):0)+'%');$('#t0').textContent=mm(v);$('#t1').textContent=mm(L);sk.setAttribute('aria-valuetext',mm(v)+' of '+mm(L))}
function jumpTo(t){t=Math.max(0,Math.min(len()-.5,t));if(!began){load(ci,true);want=t;bar(t)}else if(au.readyState<1){want=t;bar(t)}else{au.currentTime=t;bar(t)}}
au.addEventListener('loadedmetadata',()=>{if(want!=null){au.currentTime=want;want=null}bar(au.currentTime)});au.addEventListener('timeupdate',()=>{if(want==null&&!held)bar(au.currentTime)});
sk.addEventListener('pointerdown',()=>{held=true});for(const e of['pointerup','pointercancel'])addEventListener(e,()=>{if(held){held=false;jumpTo(+sk.value)}});sk.addEventListener('input',()=>{held?bar(0):jumpTo(+sk.value);if(held&&began&&au.readyState>0)au.currentTime=+sk.value});
sk.addEventListener('keydown',e=>{const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(d){e.preventDefault();jumpTo((want??(began?au.currentTime:0))+d)}});
/* ---- the words of the song, read from the timed file next to it ---- */
/* words that the crowd draws, and words that it acts */
const PIC=[['star',/\bstar(s|ry|light)?\b/],['heart',/\b(love[sd]?|loving|lover|hearts?)\b/],['moon',/\b(moon\w*|nights?|dark\w*)\b/],['flower',/\b\w*flowers?\b/],['sun',/\b(sun|sunny|sunshine|summer)\b/],['ghost',/\bghosts?\b/],['house',/\b(home|house)\b|घर/],['car',/\b(cars?|rid(e|es|ing|in)|driv(e|es|ing|in)|whip)\b/],['tear',/\b(cry|cries|cryin\w*|crying|tears?)\b/],['eye',/\beyes?\b/],['smile',/\b(laugh\w*|smil\w*)\b/],['phone',/\b(call(s|ed|ing|in)?|phone)\b/],['clock',/\b(time|clock|waiting|wait)\b/],['cloud',/\b(sky|skies|clouds?)\b/],['glass',/\b(drink\w*|glass|wine)\b/],['camera',/\b(pictures?|photos?|camera)\b/],['duo',/\b(company|friends?|together)\b/],['alone',/\b(alone|lonely)\b/]],
ACT=[['fall',/\bfall(s|in|ing|en)?\b|\bfell\b/],['high',/\bhigh(er)?\b/],['gone',/\b(gone|leav(e|es|in|ing)|away|disappear\w*)\b|छुप/],['jump',/\bjump\w*\b/],['dance',/\bdanc\w*\b/],['mirror',/\b(reflect\w*|mirrors?)\b/],['flash',/\b(flash\w*|lights?|shin(e|es|ing|in))\b/],['slow',/\bslow\w*\b/]];
function act(O){const last={};let any=-9;const pick=(T,t,s,gap)=>{let b=null,at=1e9;for(const[k,r]of T){const m=r.exec(t);if(m&&m.index<at&&s-(last[k]??-99)>=gap){b=k;at=m.index}}return b};
 const FS=ACT[0][1],SR=PIC[0][1];O.forEach((o,i)=>{const n=O[i+1];/* a star, and then falling: a falling star */if(n&&n.s-o.e<1.2&&SR.test(o.t.toLowerCase())&&FS.test(n.t.toLowerCase())&&!FS.test(o.t.toLowerCase())&&!SR.test(n.t.toLowerCase())){const d=o.e-o.s,e=n.e-n.s;if(d>=2.3){o.then='star';o.sp=d*.46}else o.pic='star';n.pic='star';n.then='fall';n.sp=Math.max(.25,Math.min(.9,e*.35));n.keep=1;o.done=n.done=1;last.star=o.s;last.fall=n.s;any=n.s}});
 for(const o of O){if(o.done)continue;const t=o.t.toLowerCase(),d=o.e-o.s;let p=pick(PIC,t,o.s,10),a=pick(ACT,t,o.s,6);if(p&&o.s-any<3.2&&!/^(star|alone)$/.test(p))p=null;const still=a&&/^(mirror|flash|slow)$/.test(a);
  if(p&&a&&!still&&d>=1.5){o.pic=p;o.then=a;o.sp=Math.max(1,d*.5)}else if(p&&d>=2.5){o.then=p;o.sp=Math.max(1.15,d*.46);if(still)o.mode=a}else if(p&&d>=1){o.pic=p}else{p=null;if(still)o.mode=a;else if(a&&d>=1.2){o.then=a;o.sp=Math.max(.9,d*.48)}else a=null}
  if(p){last[p]=o.s;any=o.s}if(a&&(o.then===a||o.mode===a))last[a]=o.s}return O}
const LY={},HUSH=/f+u+ck\w*|\w*sh[i]t\w*|b[i]tch\w*|n[i]gg\w*|p[u]ssy|d[i]ck|h[o]es?\b|a[s]s\b|c[u]m\b|wh[o]re/gi;
function split(t,cap){const R=[''];for(const x of t.split(' ')){const l=R[R.length-1];if(l&&(l+' '+x).length>cap)R.push(x);else R[R.length-1]=l?l+' '+x:x}return R}
/* few rows, all of about the same width */
function wrap(t,cap,max){let n=Math.min(max,Math.ceil(t.length/cap)),R;for(let c=1;c<90;c++){R=split(t,c);if(R.length<=n&&Math.max(...R.map(r=>r.length))<=c)return R}return R}
function chunks(txt){const L=[];for(const r of txt.split(/\r?\n/)){const g=[...r.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];if(!g.length)continue;const t=r.replace(/\[[^\]]*\]/g,'').replace(/\([^)]*\)/g,' ').replace(HUSH,'').replace(/[^\p{L}\p{M}\p{N}'’ -]/gu,' ').replace(/\s+/g,' ').trim();g.forEach(m=>L.push([+m[1]*60+ +m[2],t]))}L.sort((a,b)=>a[0]-b[0]);
 const ph=innerWidth<innerHeight,cap=ph?8:13,max=ph?3:2,O=[];L.forEach(([s,t],i)=>{if(!t)return;const nx=i+1<L.length?L[i+1][0]:s+6,e=Math.min(nx,s+2.6+t.length*.11),d=e-s;if(d<.35)return;const cp=/[^\x00-\u024f’]/.test(t)?Math.round(cap*1.5):cap;let W=t.split(' '),n=Math.ceil(t.length/(cp*max*.86));n=Math.max(1,Math.min(n,Math.floor(d/1.15)||1,W.length));const tot=W.join('').length;let at=s,k=0,acc=0,cur=[];W.forEach((x,j)=>{cur.push(x);acc+=x.length;const left=W.length-1-j;if(acc>=tot*(k+1)/n-.01||left===0||left===n-1-k&&k<n-1){const T=cur.join(' '),len=d*cur.join('').length/tot;O.push({s:at,e:at+len,t:T,rows:wrap(T.toLocaleUpperCase(),cp,max),c:[0,1,5,3][i%4],id:O.length+1});at+=len;k++;cur=[]}})});return act(O)}
async function words(i){const f=TRACKS[i].lrc;if(!f||LY[i])return;LY[i]=[];try{const r=await fetch(f);if(r.ok)LY[i]=chunks(await r.text())}catch(e){}}
const lyric=()=>{const L=LY[ci];if(!L)return null;const t=au.currentTime+.42;for(const l of L)if(t>=l.s&&t<l.e+.25&&!(L[l.id]&&t>=L[l.id].s)){const k=l.sp&&t>=l.s+l.sp?1:0;return{...l,k,id:(ci*1e4+l.id)*2+k}}return null};
const cap=$('#line');function caption(){const l=au.paused?null:lyric(),t=l?l.t:'';if(cap.dataset.t===t)return;cap.dataset.t=t;const o=cap.lastElementChild,n=document.createElement('span');n.textContent=t;cap.append(n);if(o){o.classList.add('out');setTimeout(()=>o.remove(),420)}}['timeupdate','pause','play','seeked'].forEach(e=>au.addEventListener(e,caption));
/* ---- light and dark ---- */
const light=()=>root.dataset.mode==='light';const md=$('#mode');const ml=()=>md.setAttribute('aria-label',light()?'Dark mode':'Light mode');ml();md.onclick=()=>{light()?delete root.dataset.mode:root.dataset.mode='light';try{localStorage.setItem('crowd-mode',light()?'light':'dark')}catch(e){}ml();floor();kick()};
/* ---- panels ---- */
const dg=$('#panel');let back=null;function show(id,h){const t=$('#t-'+id);if(!t)return;$('#pin').replaceChildren(t.content.cloneNode(true));dg.dataset.k=id;if(!dg.open){back=document.activeElement;dg.showModal()}dg.scrollTop=0;root.classList.add('lock');if(h!==false)history.replaceState(null,'','#'+id)}
const hide=()=>{if(dg.open)dg.close()};dg.addEventListener('close',()=>{root.classList.remove('lock');history.replaceState(null,'',location.pathname+location.search);if(back)back.focus({preventScroll:true});kick()});dg.addEventListener('click',e=>{if(e.target===dg||e.target.closest('[data-shut]'))hide();const o=e.target.closest('#pin [data-open]');if(o){show(o.dataset.open);$('.x',dg).focus()}});
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.open)));
/* ---- crowd ---- */
const S=$$('main>section'),K=S.map(s=>s.dataset.k),bub=$('#bub');let w=null,sc=null,cur=-1,raf=0,lt=0,quiet=0;
const FL={home:['#20367F','#CBD9FF'],store:['#4B2153','#F9D3E6'],pay:['#0C3F3F','#BFE6D6'],csm:['#3A2A86','#DAD3FF'],rent:['#141C3D','#CFE3FA'],launch:['#5A2433','#FFD9C7'],music:['#251A5E','#E2D8FF'],mail:['#20367F','#CBD9FF']},hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function floor(){const y=scrollY/innerHeight,i=Math.min(K.length-1,Math.floor(y)),f=Math.min(1,Math.max(0,(y-i-.25)*2)),m=light()?1:0,a=hx(FL[K[i]][m]),b=hx(FL[K[Math.min(K.length-1,i+1)]][m]),q='rgb('+a.map((v,k)=>Math.round(v+(b[k]-v)*f))+')';root.style.setProperty('--fl',q);const t=$('meta[name=theme-color]');if(t)t.content=q}
const ui={h:()=>$('#c').clientHeight||innerHeight,still:RM,textTop(){const s=S[Math.max(0,cur)],t=$('.tx',s),a=s.getBoundingClientRect(),b=t.getBoundingClientRect();return b.top-a.top},playing:()=>!au.paused,beat,lyric,toggle,light,
 num(k,v){const e=$('#n-csm');if(e)e.dataset.v=v},fixed(v){S[K.indexOf('pay')].classList.toggle('ok',!!v);const b=$('#fix');b.textContent=v?'Break it again':'Build the fix'}};
function to(i){if(i===cur)return;cur=i;bub.hidden=true;$$('nav button').forEach((b,k)=>b.setAttribute('aria-current',String(k===i)));S.forEach((s,k)=>s.classList.toggle('on',k===i));root.dataset.at=K[i];if(w){sc.go(K[i]);if(RM){settle()}kick()}}
function settle(){for(let i=0;i<60;i++){sc.timers(.1);w.step(.05)}w.draw()}
const at=()=>Math.max(0,Math.min(K.length-1,Math.round(scrollY/innerHeight)));
function loop(t){raf=0;if(document.hidden||dg.open){lt=0;return}const dt=lt?Math.min(.05,(t-lt)/1000):.016;lt=t;sc.timers(dt);w.step(dt);if(w.mv||w.dirty||quiet<2){w.draw();w.dirty=0}quiet=w.mv?0:quiet+1;idle(dt);raf=requestAnimationFrame(loop)}
let id=2;function idle(dt){id-=dt;if(id<0){id=.25+Math.random()*.6;for(let i=0;i<3;i++){const p=w.P[Math.random()*w.P.length|0];if(p.m===1&&!p.z){p.hop=.01;p.hh=.35}}}}
function kick(){if(!w)return;if(RM){w.dirty=1;w.draw();return}if(!raf){lt=0;raf=requestAnimationFrame(loop)}}
const say=(p,s)=>{bub.textContent=s;bub.hidden=false;const W=innerWidth;bub.style.left='0px';const bw=bub.offsetWidth,x=Math.max(10,Math.min(W-bw-10,p.x-bw/2));bub.style.left=x+'px';bub.style.top=Math.max(8,p.y-w.u*1.25-bub.offsetHeight)+'px';bub.style.setProperty('--x',(p.x-x)+'px');clearTimeout(say.t);say.t=setTimeout(()=>bub.hidden=true,2200)};
let li=0;S.forEach(s=>s.addEventListener('click',e=>{if(!w||e.target.closest('a,button,input,.tx'))return;const L=sc.L[K[cur]],p=w.near(e.clientX,e.clientY);w.jump(e.clientX,e.clientY);if(p&&p.m!==4)say(p,L[li++%L.length]);else if(!p)sc.tap();kick()}));
$$('[data-tap]').forEach(b=>b.onclick=()=>{sc.tap();if(RM)settle();kick()});
addEventListener('pointermove',e=>{if(!w||e.pointerType==='touch')return;w.mx=e.clientX;w.my=e.clientY+w.u*.35},{passive:true});root.addEventListener('pointerleave',()=>{if(w)w.mx=w.my=-999});
addEventListener('scroll',()=>{floor();to(at());bub.hidden=true},{passive:true});document.addEventListener('visibilitychange',kick);
const jump=k=>{const i=K.indexOf(k);if(i>=0)scrollTo({top:S[i].offsetTop,behavior:RM?'auto':'smooth'})};$$('[data-go]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();hide();jump(b.dataset.go)}));
let rw=innerWidth,rh=innerHeight,rt=0;addEventListener('resize',()=>{if(innerWidth===rw&&Math.abs(innerHeight-rh)<130&&innerWidth<700)return;rw=innerWidth;rh=innerHeight;clearTimeout(rt);rt=setTimeout(()=>{if(!w)return;w.size();sc.go(K[cur]);if(RM)settle();kick()},180)});
function start(){floor();w=new Crowd($('#c'),ui);sc=scenes(w,ui);const h=location.hash.slice(1),i=K.indexOf(h==='contact'?'mail':h);if(i>0)scrollTo(0,S[i].offsetTop);cur=-1;to(at());const m={'product-1':'store','product-2':'pay','product-3':'csm','product-4':'rent','product-5':'launch'}[h]||h;if($('#t-'+m)&&i<0){const k=K.indexOf(m);if(k>0)scrollTo(0,S[k].offsetTop);show(m,false)}window.__c={w,sc,to,ui,at:()=>au.currentTime,chunks};root.classList.add('ready')}
Promise.race([Promise.all([document.fonts.load('800 40px Anek'),document.fonts.load('500 18px Hanken')]),new Promise(r=>setTimeout(r,2500))]).then(start,start);

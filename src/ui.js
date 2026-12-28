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
function load(i,g){ci=(i+TRACKS.length)%TRACKS.length;const p=parts(TRACKS[ci]);$('#song').textContent=p.s;$('#artist').textContent=p.a;$$('#songs button').forEach((b,k)=>b.setAttribute('aria-current',String(k===ci)));if(g){began=true;au.src=TRACKS[ci].src;hook();au.play().catch(()=>{})}}
function hook(){if(an||location.protocol==='file:')return;const A=window.AudioContext||window.webkitAudioContext;if(!A||/iP(hone|ad|od)/.test(navigator.userAgent))return;try{const x=new A(),s=x.createMediaElementSource(au);an=x.createAnalyser();an.fftSize=512;s.connect(an);an.connect(x.destination);fd=new Uint8Array(256);x.resume();au.addEventListener('play',()=>x.resume())}catch(e){an=null}}
const toggle=()=>began?(au.paused?au.play().catch(()=>{}):au.pause()):load(ci,true);
['play','pause'].forEach(e=>au.addEventListener(e,()=>{root.classList.toggle('playing',!au.paused);$$('[data-play]').forEach(b=>{b.setAttribute('aria-pressed',String(!au.paused))})}));
au.addEventListener('ended',()=>load(ci+1,true));au.addEventListener('error',()=>{if(!au.src)return;bad[ci]=1;if(TRACKS.every((t,i)=>bad[i])){$('#song').textContent='The songs can’t load';$('#artist').textContent='Refresh the page to try again.'}else load(ci+1,true)});au.addEventListener('playing',()=>{bad={}});
TRACKS.forEach((t,i)=>{const b=document.createElement('button');b.type='button';const p=parts(t);b.innerHTML='<b></b><span></span>';b.firstChild.textContent=p.s;b.lastChild.textContent=p.a;b.onclick=()=>i===ci&&!au.paused?au.pause():load(i,true);$('#songs').append(b)});load(0,false);
$$('[data-play]').forEach(b=>b.onclick=toggle);$('#prev').onclick=()=>load(ci-1,true);$('#next').onclick=()=>load(ci+1,true);
/* a beat now and then, from the song itself; a steady one if the browser hides the sound data */
const beat=()=>{const n=performance.now();if(!an){if(n-last>520){last=n;return .6}return 0}an.getByteFrequencyData(fd);let v=0;for(let i=1;i<7;i++)v+=fd[i];v/=1530;avg+=(v-avg)*.04;if(v>avg*1.13&&v>.25&&n-last>260){last=n;return Math.min(1,(v-avg)*4+.35)}return 0};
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
const ui={h:()=>$('#c').clientHeight||innerHeight,still:RM,textTop(){const s=S[Math.max(0,cur)],t=$('.tx',s),a=s.getBoundingClientRect(),b=t.getBoundingClientRect();return b.top-a.top},playing:()=>!au.paused,beat,toggle,light,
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
function start(){floor();w=new Crowd($('#c'),ui);sc=scenes(w,ui);const h=location.hash.slice(1),i=K.indexOf(h==='contact'?'mail':h);if(i>0)scrollTo(0,S[i].offsetTop);cur=-1;to(at());const m={'product-1':'store','product-2':'pay','product-3':'csm','product-4':'rent','product-5':'launch'}[h]||h;if($('#t-'+m)&&i<0){const k=K.indexOf(m);if(k>0)scrollTo(0,S[k].offsetTop);show(m,false)}window.__c={w,sc,to,ui};root.classList.add('ready')}
Promise.race([Promise.all([document.fonts.load('800 40px Anek'),document.fonts.load('500 18px Hanken')]),new Promise(r=>setTimeout(r,2500))]).then(start,start);

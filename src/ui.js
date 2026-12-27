(()=>{
const $=(s,e)=>(e||document).querySelector(s),$$=(s,e)=>[...(e||document).querySelectorAll(s)],root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
/* light and dark */
const mb=$('#mode'),mk=()=>{const l=root.dataset.mode==='light';mb.setAttribute('aria-pressed',String(l));$('meta[name=theme-color]').content=l?'#E9E2FB':'#1B1240'};mb.onclick=()=>{const l=root.dataset.mode!=='light';l?root.dataset.mode='light':delete root.dataset.mode;try{localStorage.setItem('glass-mode',l?'light':'dark')}catch(e){}mk()};mk();
/* the glass in the hero can be moved */
const pane=$('#pane');let d=null,px=0,py=0;
pane.addEventListener('pointerdown',e=>{if(e.target.closest('a,button')||innerWidth<901)return;d=[e.clientX-px,e.clientY-py];pane.setPointerCapture(e.pointerId);pane.style.transition='none';pane.parentNode.classList.add('moved')});
pane.addEventListener('pointermove',e=>{if(!d)return;const b=pane.offsetParent,x0=pane.offsetLeft,y0=pane.offsetTop;px=clamp(e.clientX-d[0],-x0,b.clientWidth-x0-pane.offsetWidth);py=clamp(e.clientY-d[1],-y0+60,b.clientHeight-y0-pane.offsetHeight-20);pane.style.transform=`translate(${px}px,${py}px)`});
['pointerup','pointercancel'].forEach(t=>pane.addEventListener(t,()=>{d=null}));addEventListener('resize',()=>{px=py=0;pane.style.transform=''});
/* the pane and the object move a little against each other while you scroll */
const secs=$$('[data-px]').map(s=>({s,o:$('.ob',s),g:$('.gl',s),r:s.classList.contains('r')?1:-1}));let q=0;
function px2(){q=0;const h=innerHeight,m=innerWidth<901;for(const k of secs){const b=k.s.getBoundingClientRect();if(b.bottom<-80||b.top>h+80)continue;const t=clamp((b.top+b.height/2-h/2)/h,-1,1);k.o.style.transform=m?`translateY(${t*22}px)`:`translate(${-k.r*t*26}px,${t*54}px)`;if(!m)k.g.style.transform=`translateX(${k.r*t*46}px)`;else k.g.style.transform=''}}
if(!reduce){addEventListener('scroll',()=>{q=q||requestAnimationFrame(px2)},{passive:true});addEventListener('resize',px2);px2()}
/* dock */
const links=$$('.dock a'),tg=links.map(a=>$(a.getAttribute('href')));function cur(){const y=innerHeight*.5;let i=-1;tg.forEach((t,k)=>{if(t.getBoundingClientRect().top<y)i=k});if(scrollY+innerHeight>root.scrollHeight-6)i=links.length-1;links.forEach((a,k)=>a.setAttribute('aria-current',String(k===i)))}addEventListener('scroll',cur,{passive:true});cur();
/* cases */
const C=[{"k": "store", "t": "In-game store", "p": "Players spend their game coins on real products. I wrote the requirements for the new store."}, {"k": "pay", "t": "Checkout recovery", "p": "Players reached checkout, then left. I called them and found the reason: trust."}, {"k": "csm", "t": "CSM Hub", "p": "Customer Success Managers searched four tools before every client call. Now they open one page."}, {"k": "rent", "t": "Renter's Copilot", "p": "My own project. It predicts a fair rent for homes in Bengaluru, and flags the cheap ones."}, {"k": "launch", "t": "Launch readiness", "p": "Three US client stores had to open on fixed deadlines. I ran the tests, checkout first."}],dl=$('#case'),im=$('#cI');let now=0,from=null;
function fill(n){const c=C[n-1],nx=n%5+1;now=n;$('#cT').textContent=c.t;$('.hd p',dl).textContent=c.p;im.src=`img/${c.k}.webp`;const s=$('.study',dl);s.replaceChildren($('#st'+n).content.cloneNode(true));$('.nx b',dl).textContent=C[nx-1].t;$('.nx',dl).onclick=()=>open(nx);$('.sr2',dl).scrollTop=0}
const ob=n=>{const b=$(`[data-case="${n}"]`);return b&&$('.ob',b.closest('.sc'))};
function morph(a,b,run){if(!document.startViewTransition||reduce||!a){run();return}a.style.viewTransitionName='obj';const v=document.startViewTransition(()=>{a.style.viewTransitionName='';run();if(b)b.style.viewTransitionName='obj'});v.finished.finally(()=>{if(b)b.style.viewTransitionName=''})}
function open(n){const was=dl.open;if(!was)from=document.activeElement;const go=()=>{fill(n);if(!was){dl.showModal();root.style.overflow='hidden'}$('#cT').focus({preventScroll:true});history.replaceState(null,'','#product-'+n)};was?go():im.decode?(im.src=`img/${C[n-1].k}.webp`,im.decode().catch(()=>{}).then(()=>morph(ob(n),im,go))):go()}
function shut(){if(!dl.open)return;const a=ob(now),r=a&&a.getBoundingClientRect(),see=r&&r.bottom>0&&r.top<innerHeight;morph(im,see?a:null,()=>dl.close())}
dl.addEventListener('close',()=>{root.style.overflow='';history.replaceState(null,'',location.pathname+location.search);from&&from.focus({preventScroll:true})});dl.addEventListener('cancel',e=>{e.preventDefault();shut()});dl.addEventListener('click',e=>{if(e.target===dl)shut()});$('.x').onclick=shut;dl.addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName))return;if(e.key==='ArrowRight')open(now%5+1);if(e.key==='ArrowLeft')open((now+3)%5+1)});$$('[data-case]').forEach(b=>b.onclick=()=>open(+b.dataset.case));
$$('[data-mail]').forEach(b=>b.onclick=()=>window.open('https://mail.google.com/mail/?view=cm&fs=1&to=221220050%40nitdelhi.ac.in&su='+encodeURIComponent('Hello Rajveer'),'_blank','noopener'));
/* music */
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
const au=new Audio();au.preload='none';let ci=0,bad={},ly=[],li=-2,tok=0,dg=false,began=false;const mm=s=>{s=Math.floor(s||0);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)},dur=()=>au.duration||TRACKS[ci].len||0,parts=t=>{const p=t.title.split(' - ');return{a:p.length>1?p[0]:'',s:p.slice(1).join(' - ')||p[0]}},prog=e=>e.style.setProperty('--p',(e.value-e.min)/(e.max-e.min)*100+'%');
function words(u){const k=++tok;ly=[];line(true);if(!u)return;fetch(u).then(r=>{if(!r.ok)throw 0;return r.text()}).then(x=>{if(k!==tok)return;x.split(/\r?\n/).forEach(l=>{const re=/\[(\d+):(\d+(?:\.\d+)?)\]/g,ts=[];let m,z=0;while((m=re.exec(l))){ts.push(+m[1]*60+parseFloat(m[2]));z=re.lastIndex}ts.forEach(q=>ly.push({t:q,s:l.slice(z).trim()}))});ly.sort((a,b)=>a.t-b.t);line(true)}).catch(()=>{})}
function line(f){const A=$('#l1'),B=$('#l2');if(!began){A.textContent="So you're not boreddddd.";B.textContent='Press play, or pick a song.';return}if(!ly.length){A.textContent=TRACKS[ci].lrc?'♪':'No words in this one.';B.textContent=TRACKS[ci].lrc?'':'Just listen.';return}const t=au.currentTime+.15;let i=-1;for(let k=0;k<ly.length;k++){if(ly[k].t<=t)i=k;else break}if(i===li&&!f)return;li=i;A.textContent=i<0?'♪':ly[i].s||'♪';B.textContent=ly[i+1]?ly[i+1].s:''}
function draw(){const D=dur(),s=$('#seek');if(!dg)s.value=D?au.currentTime/D*1000:0;prog(s);s.setAttribute('aria-valuetext',mm(au.currentTime)+' of '+mm(D));$('#t0').textContent=mm(au.currentTime);$('#t1').textContent=mm(D);line()}
function load(i,g){ci=(i+TRACKS.length)%TRACKS.length;const t=TRACKS[ci],p=parts(t);if(g){au.src=t.src;began=true}$('#song').textContent=p.s;$('#artist').textContent=p.a;$$('.sg button').forEach((b,k)=>b.setAttribute('aria-current',String(k===ci)));if(g){words(t.lrc);au.play().catch(()=>{})}draw()}
['play','pause'].forEach(e=>au.addEventListener(e,()=>{root.classList.toggle('playing',!au.paused);$$('[data-play]').forEach(b=>b.setAttribute('aria-pressed',String(!au.paused)));$('#dk').textContent=au.paused?'Play a song':parts(TRACKS[ci]).s}));au.addEventListener('timeupdate',draw);au.addEventListener('loadedmetadata',draw);au.addEventListener('ended',()=>load(ci+1,true));au.addEventListener('error',()=>{if(!au.src)return;bad[ci]=1;if(TRACKS.every((t,i)=>bad[i])){$('#song').textContent="The songs can't load";$('#artist').textContent='Refresh the page to try again.';return}let n=ci;do{n=(n+1)%TRACKS.length}while(bad[n]);load(n,true)});
TRACKS.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=parts(t).s;b.title=t.title;b.onclick=()=>i===ci&&!au.paused?au.pause():load(i,true);$('.sg').append(b)});load(0,false);$$('[data-play]').forEach(b=>b.onclick=()=>began?(au.paused?au.play().catch(()=>{}):au.pause()):load(ci,true));$('#prev').onclick=()=>load(ci-1,true);$('#next').onclick=()=>load(ci+1,true);
const sk=$('#seek');sk.addEventListener('input',()=>{dg=true;prog(sk);$('#t0').textContent=mm(sk.value/1000*dur())});sk.addEventListener('change',()=>{if(au.src)au.currentTime=sk.value/1000*dur();dg=false});const vl=$('#vl');vl.addEventListener('input',()=>{au.volume=vl.value/100;prog(vl)});au.volume=.7;prog(vl);
const dp=/^#product-([1-5])$/.exec(location.hash);if(dp)open(+dp[1]);
})();

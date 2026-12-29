/* The crowd: flat 2D people on one canvas. Each scene gives them places to stand. */
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.random()*a.length|0];
export const SH=['#FFF6E3','#FFB62E','#FF6650','#6DB9FF','#2FB383','#FF9CC2','#1D2340','#9A86FF'];
let CUR=SH.slice(),DK=[];const dim=h=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.84)).join()+')';
export function dress(a){CUR=a.slice();DK=CUR.map(dim)}dress(SH);export const shirt=i=>CUR[i];
const SKIN=['#8A5636','#B9774C','#D49A6A','#6A3F28','#E8B98F','#A5673F'],HAIR=['#17131C','#2A1B18','#3B2417','#17131C','#5A3422','#8C8790'],LEG=['#2B3358','#45332E','#59607A','#20223A','#7A5A3E','#33415E'];
export const BODY=[[0,0,0,'crop','tee'],[1,1,1,'long','tee'],[2,0,2,'bun','dress'],[3,3,3,'crop','kurta'],[4,2,0,'bob','tee'],[5,0,4,'crop','pack'],[1,3,5,'long','kurta'],[0,1,2,'curl','tee'],[2,5,3,'bald','tee'],[5,2,1,'bun','pack'],[0,0,3,'cap','tee'],[3,0,1,'cap','tee'],[1,1,5,'cap','kurta'],[2,0,0,'cap','dress']];
const CW=44,CH=58,FY=52,NF=7;// one cell, feet at FY; frames: 0 stand, 1-4 walk, 5-6 arms up
export function man(c,b,s,f){const[sk,hr,lg,hs,o]=b,skin=SKIN[sk],hair=HAIR[hr],leg=LEG[lg],sh=CUR[s],dk=DK[s],w=f>0&&f<5?[0,1,0,-1][f-1]:0,up=f>4,bob=f>0&&f<5&&w===0?-1.2:f===6?-1:0;
 const R=(x,y,W,H,r,q)=>{c.fillStyle=q;c.beginPath();c.roundRect(x,y,W,H,r);c.fill()},C=(x,y,r,q)=>{c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
 c.fillStyle='rgba(0,0,0,.24)';c.beginPath();c.ellipse(2,.5,9,3.2,0,0,TAU);c.fill();
 // legs
 const l1=w*2.6,l2=-w*2.6,long=o==='kurta'?5:o==='dress'?8:0;
 R(-5,-14,4.4,14-Math.max(0,l1),1.6,leg);R(.6,-14,4.4,14-Math.max(0,l2),1.6,leg);R(-5.6,-2.6-Math.max(0,l1),5.2,3,1.4,'#14131C');R(.4,-2.6-Math.max(0,l2),5.2,3,1.4,'#14131C');
 c.save();c.translate(0,bob);
 if(o==='pack')R(-8.4,-29,16.8,14,4,DK[(s+3)%8]);
 if(hs==='long')R(-6.4,-40,12.8,15,5,hair);
 // arms
 const arm=(d,q)=>{c.save();c.translate(d*6.6,-27);c.rotate(up?d*-(f===5?2.75:2.35):-d*.1+q*.42);R(-2,-1,4,11.5,2,dk);C(0,11.6,2.1,skin);c.restore()};if(!up){arm(-1,w);arm(1,w)}
 // body
 c.fillStyle=sh;c.beginPath();if(o==='dress'){c.moveTo(-6,-29);c.lineTo(6,-29);c.quadraticCurveTo(7.5,-28,7.6,-26);c.lineTo(9,-5);c.quadraticCurveTo(0,-2.6,-9,-5);c.lineTo(-7.6,-26);c.quadraticCurveTo(-7.5,-28,-6,-29)}else c.roundRect(-7.4,-29.5,14.8,17.5+long,[5,5,o==='kurta'?1.5:3,o==='kurta'?1.5:3]);c.fill();
 if(o==='kurta'){c.fillStyle=dk;c.fillRect(-.6,-29,1.2,9)}if(o==='pack'){R(-5,-29.5,2,12,1,DK[(s+3)%8]);R(3,-29.5,2,12,1,DK[(s+3)%8])}
 if(up){arm(-1,0);arm(1,0)}
 // head
 R(-1.9,-32,3.800,4,1,skin);C(0,-36.5,6,skin);c.fillStyle=hair;
 if(hs!=='bald'){c.beginPath();c.arc(0,-37,6.500,Math.PI*1.02,-.06);c.quadraticCurveTo(3,-40.500,0,-39.800);c.quadraticCurveTo(-4,-40.500,-6.400,-36.500);c.fill()}
 if(hs==='bun')C(0,-44.500,3,hair);if(hs==='bob'){R(-7,-38.500,3,8.500,1.500,hair);R(4,-38.500,3,8.500,1.500,hair)}if(hs==='curl')for(const[x,y]of[[-5,-40],[-2,-43],[2,-43],[5,-40],[-6.500,-37],[6.500,-37]])C(x,y,2.500,hair);if(hs==='long'){R(-6.900,-38,2.600,11,1.300,hair);R(4.300,-38,2.600,11,1.300,hair)}
 if(hs==='cap'){c.fillStyle=sh;c.beginPath();c.arc(0,-37.4,6.700,Math.PI,0);c.fill();R(-7.600,-38.200,15.200,2.200,1.100,dk)}
 c.fillStyle='#17131C';c.fillRect(-2.900,-36.600,1.400,1.900);c.fillRect(1.500,-36.600,1.400,1.900);
 c.restore()}

export class Crowd{
 constructor(cv,o){this.cv=cv;this.c=cv.getContext('2d');this.o=o;this.P=[];this.i=-1;this.mx=-999;this.my=-999;this.t=0;this.beat=0;this.size()}
 size(){const W=innerWidth,H=this.o.h(),D=Math.min(devicePixelRatio||1,2);this.W=W;this.H=H;this.D=D;this.cv.width=W*D;this.cv.height=H*D;this.ph=W<700;
  this.s=cl(Math.sqrt(W*H)/1500,.46,.9);this.u=40*this.s;this.N=this.ph?620:cl(Math.round(W*H/900),700,1500);
  this.atlas();
  while(this.P.length<this.N)this.P.push({x:rnd(-60,W+60),y:rnd(H*.12,H*.62),tx:0,ty:0,b:Math.random()*BODY.length|0,s:Math.random()*8|0,ph:rnd(4),v:0,z:0,vz:0,wait:0,m:0,sp:rnd(.85,1.2),up:0,k:Math.random()});this.P.length=this.N}
 atlas(){const z=this.s*this.D,a=this.at=document.createElement('canvas');this.zw=Math.ceil(CW*z);this.zh=Math.ceil(CH*z);a.width=this.zw*NF*2;a.height=this.zh*BODY.length*4;const c=a.getContext('2d');
  for(let s=0;s<8;s++)for(let b=0;b<BODY.length;b++)for(let f=0;f<NF;f++){c.setTransform(z,0,0,z,((s&1)*NF+f)*this.zw+CW/2*z,((s>>1)*BODY.length+b)*this.zh+FY*z);man(c,BODY[b],s,f)}}
 /* paint(ctx,w,h) draws a flat picture in shirt colours; the crowd stands on it */
 places(paint,box,n){const[x0,y0,w,h]=box,q=document.createElement('canvas');q.width=Math.ceil(w/2);q.height=Math.ceil(h/2);const c=q.getContext('2d',{willReadFrequently:true});c.scale(.5,.5);paint(c,w,h);const d=c.getImageData(0,0,q.width,q.height).data;let area=0;for(let i=3;i<d.length;i+=16)if(d[i]>127)area+=16;
  let p=Math.max(Math.sqrt(area/n),this.u*.43);const rgb=SH.map(v=>[1,3,5].map(k=>parseInt(v.slice(k,k+2),16))),out=[];const dx=p*.94,dy=p*1.06;let r=0;
  for(let y=dy*.6;y<h;y+=dy,r++)for(let x=(r&1?dx:dx*.5);x<w;x+=dx){const i=((y/2|0)*q.width+(x/2|0))*4;if(d[i+3]<128)continue;let b=0,m=1e9;for(let k=0;k<8;k++){const e=(d[i]-rgb[k][0])**2+(d[i+1]-rgb[k][1])**2+(d[i+2]-rgb[k][2])**2;if(e<m){m=e;b=k}}out.push({x:x0+x+rnd(-.1,.1)*p,y:y0+y+rnd(-.08,.08)*p,s:b})}
  while(out.length>this.N)out.splice(Math.random()*out.length|0,1);return out}
 /* give each place to a person; the others walk about or leave */
 form(T,o={}){const by=(a,b)=>a.x-b.x,F=this.P.slice().sort(by);T=T.slice().sort(by);const free=new Set(F);const L=[[],[],[],[],[],[],[],[]];
  // share the crowd evenly from left to right, so that no one runs far
  const stay=F.length/Math.max(1,T.length);T.forEach((t,i)=>{let j=Math.min(F.length-1,Math.floor(i*stay)),p=F[j];p.tx=t.x;p.ty=t.y;p.ns=o.mix?Math.random()*8|0:t.s;p.m=1;p.wait=(o.d||0)+rnd(.35)+(o.wave?t.x/this.W*.5:0);p.up=0;p.T=t;free.delete(p)});
  let w=o.walkers===undefined?(this.ph?16:34):o.walkers;for(const p of [...free].sort(()=>Math.random()-.5)){p.T=null;p.up=0;p.ns=p.s;if(w-->0){p.m=2;p.wait=rnd(1);this.roam(p)}else{p.m=3;p.wait=rnd(.5);p.tx=p.x<this.W/2?-50-rnd(60):this.W+50+rnd(60);p.ty=p.y}}
  if(this.o.still)for(const p of this.P){p.x=p.tx;p.y=p.ty;p.s=p.ns;p.wait=0}}
 roam(p){const f=this.free||[0,.12,1,.96];p.tx=rnd(f[0],f[2])*this.W;p.ty=rnd(f[1],f[3])*this.H}
 /* glide the crowd to new places in one smooth move; neighbours stay neighbours */
 glide(T,d=.62,wave=.16){const F=this.P.filter(p=>!p.hide).sort((a,b)=>a.x-b.x);T=T.slice().sort((a,b)=>a.x-b.x);const st=F.length/Math.max(1,T.length),U=T.map((t,i)=>F[Math.min(F.length-1,Math.floor(i*st))]),free=new Set(F),g=Math.max(12,Math.round(Math.sqrt(T.length)*.9));
  for(let i=0;i<T.length;i+=g){const a=T.slice(i,i+g).sort((p,q)=>p.y-q.y),b=U.slice(i,i+g).sort((p,q)=>p.y-q.y);a.forEach((t,k)=>{const p=b[k];free.delete(p);p.T=t;p.tx=t.x;p.ty=t.y;p.ns=t.s;p.sx=p.x;p.sy=p.y;p.q=-(t.x/this.W*wave+Math.random()*.05)/d;p.d=d;p.m=6;p.ez=0;p.wait=0;p.sw=0;p.hop=0;p.aft=t.up?1:0;p.up=0})}
  const fb=(this.free?this.free[3]:.9)*this.H+30;for(const p of free){p.T=null;p.up=0;p.ns=p.s;if(p.y>fb){this.act([p],q=>[q.x<this.W/2?-60:this.W+60,this.H+70,.45,0,0]);continue}if(p.m!==2){p.m=2;p.wait=0;this.roam(p)}}
  if(this.o.still)for(const p of this.P)if(p.m===6){p.x=p.tx;p.y=p.ty;p.s=p.ns;p.m=1;p.up=p.aft}}
 /* move people that already stand somewhere: f(p) gives [x,y,seconds,delay,ease] */
 act(L,f){for(const p of L){const[x,y,d,w,z]=f(p);p.sx=p.x;p.sy=p.y;p.tx=x;p.ty=y;p.d=d;p.q=-w/d;p.ez=z||0;p.m=6;p.aft=0;p.up=0;p.hop=0;p.ns=p.s;if(this.o.still){p.x=x;p.y=y;p.m=1}}}
 jump(x,y,h=1){for(const p of this.P){const d=Math.hypot(p.x-x,p.y-y);if(d<420)p.hop=d/900+.001,p.hh=h*cl(1-d/460,.15,1)}}
 near(x,y){let b=null,m=60;for(const p of this.P){const d=Math.hypot(p.x-x,p.y-this.u*.5-y);if(d<m){m=d;b=p}}return b}
 step(dt){const{W,H,u}=this,R=u*2.1;let mv=0;this.t+=dt;const sc=this.sc;this.live=0;if(sc&&sc.tick)sc.tick(dt,this);if(this.live)mv=1;
  for(const p of this.P){
   const G=p.T&&p.T.g||1;if(p.g===undefined)p.g=1;if(p.g!==G){p.g=this.o.still||Math.abs(p.g-G)<.02?G:p.g+(G-p.g)*Math.min(1,dt*6);mv=1}
   if(p.hop>0){p.hop-=dt;if(p.hop<=0&&p.z===0)p.vz=230*this.s*p.hh+60*this.s}
   if(p.vz||p.z>0){p.z+=p.vz*dt;p.vz-=900*this.s*dt;if(p.z<=0){p.z=0;p.vz=0;if(p.ns!==undefined&&p.sw){p.s=p.ns;p.sw=0}}mv=1}
   if(p.m===6){p.q+=dt/p.d;mv=1;if(p.q<=0){p.f=0;continue}const q=Math.min(1,p.q),e=p.ez?Math.pow(q,p.ez):q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2,nx=p.sx+(p.tx-p.sx)*e,ny=p.sy+(p.ty-p.sy)*e;p.ph+=Math.hypot(nx-p.x,ny-p.y)/(u*.24);p.x=nx;p.y=ny;p.f=p.ez?5+((this.t*7+p.k*2)&1):1+(p.ph&3);if(q>.45)p.s=p.ns;if(q>=1){p.m=1;p.f=0;p.go=0;p.up=p.aft}continue}
   if(p.wait>0){p.wait-=dt;p.f=p.up?5:0;mv=1;continue}
   if(p.m===4||p.m===5)continue;// moved by the scene
   let tx=p.tx,ty=p.ty;if(p.m<3){const dx=tx-this.mx,dy=ty-this.my,d=Math.hypot(dx,dy*1.2);if(d<R){const k=(R-d)/(d||1);tx+=dx*k;ty+=dy*k*.8}}
   const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d>1.2){const sp=p.m===2?(d>240?110:46)*this.s*p.sp:Math.min(Math.max(150*this.s,p.far||0)*p.sp,d*7+18);const q=Math.min(d,sp*dt);p.x+=dx/d*q;p.y+=dy/d*q;p.ph+=q/(u*.17);p.f=1+(p.ph&3);p.go=1;mv=1;if(p.ns!==undefined&&p.s!==p.ns&&d<(p.far||200)*.8)p.s=p.ns}
   else{if(p.go){p.go=0;if(p.ns!==undefined)p.s=p.ns}if(p.m===2){p.wait=rnd(.5,3);this.roam(p)}p.f=p.up?5+((this.t*3+p.k*2)&1):0;if(p.up)mv=1}}
  this.mv=mv}
 draw(){const{c,P,D,zw,zh}=this,oz=CW/2*this.s*D,fz=FY*this.s*D;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);c.setTransform(D,0,0,D,0,0);if(this.sc&&this.sc.under)this.sc.under(c,this);c.setTransform(1,0,0,1,0,0);
  for(let i=1;i<P.length;i++){const a=P[i],y=a.y;let j=i-1;while(j>=0&&P[j].y>y){P[j+1]=P[j];j--}P[j+1]=a}
  const W=this.cv.width;for(const p of P){const x=p.x*D-oz;if(x<-zw||x>W||p.hide||p.nd)continue;const s=p.s;if(p.g>1.02){c.save();c.translate(p.x*D,(p.y-p.z*p.g)*D);const z=this.s*D*p.g;c.scale(z,z);man(c,BODY[p.b],s,p.f|0);c.restore();continue}let y=(p.y-p.z)*D-fz;if(p.a!==undefined&&p.a<1){if(p.a<=0)continue;c.save();c.translate(p.x*D,p.y*D);c.scale(p.a,p.a);c.rotate((1-p.a)*3*(p.k-.5));c.drawImage(this.at,((s&1)*NF+5)*zw,((s>>1)*BODY.length+p.b)*zh,zw,zh,-oz,-fz,zw,zh);c.restore();continue}
   c.drawImage(this.at,((s&1)*NF+(p.f|0))*zw,((s>>1)*BODY.length+p.b)*zh,zw,zh,x|0,y|0,zw,zh)}
  c.setTransform(D,0,0,D,0,0);if(this.sc&&this.sc.over)this.sc.over(c,this)}
 far(){for(const p of this.P)p.far=Math.hypot(p.tx-p.x,p.ty-p.y)/.85}
}

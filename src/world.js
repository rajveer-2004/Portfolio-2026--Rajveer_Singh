import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import GL from './glyphs.json';

const U=100,V=(x,y,z=0)=>new T.Vector3(x,y,z),DT=1/60,TAU=Math.PI*2;
/* porcelain, brass, steel, and one blue */
export const C={por:'#F5F7FA',pan:'#F4F6F9',por2:'#D5DBE5',brass:'brass',steel:'steel',ink:'#2A3346',blue:'#1C3FE6'};
const WALL=[['#F0F2F6','#DCE1E9'],['#171D29','#0B0E15']],DARKPOR={'#F4F6F9':'#363E4F','#F5F7FA':'#C6CAD3','#D5DBE5':'#323C52','#2A3346':'#0F141E'};
const STREAM=['#DDE3EC','#DDE3EC','#DDE3EC','#D6A555'];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;

export class World{
  constructor(canvas,opt){
    this.opt=opt;this.reduce=opt.reduce;this.dark=opt.dark;this.time=0;this.sc=0;this.state={checkout:false,hub:false};
    const r=this.r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    r.shadowMap.enabled=true;r.shadowMap.type=T.VSMShadowMap;r.toneMapping=T.NoToneMapping;
    this.dmax=Math.min(devicePixelRatio||1,innerWidth<821?3:2);this.dpr=this.dmax;
    this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(26,1,1,80);
    const pm=new T.PMREMGenerator(r),es=new T.Scene();es.background=new T.Color('#8a92a3');
    const lb=(x,y,z,w,h,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
    lb(-4,6,4,5,4,5.5);lb(5,2,5,.8,7,4.5);lb(0,-6,3,9,3,.5);lb(0,8,-2,8,3,2.2);lb(-6,-1,2,1,6,1.8);
    this.scene.environment=pm.fromScene(es,.03).texture;
    this.sun=new T.DirectionalLight('#fffaf2',1.5);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.03;this.sun.shadow.radius=6;this.sun.shadow.blurSamples=20;
    this.hemi=new T.HemisphereLight('#ffffff','#9fabc4',.8);this.scene.add(this.sun,this.sun.target,this.hemi);
    this.mats={};const wt=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(80,50,10,110,110,230);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};this.wtx=WALL.map(p=>wt(...p));this.wall=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:this.wtx[0]}));this.scene.add(this.wall);
    this.shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({color:'#26345a',opacity:.2}));this.shade.receiveShadow=true;this.scene.add(this.shade);
    this.initMarbles();this.stations=[];this.ptr={x:0,y:0,wx:0,wy:-99,vx:0,vy:0,sx:0,sy:0};this.ray=new T.Raycaster();
    this.setDark(this.dark,true);
  }
  mat(c,rough=.42,o){const k=c+rough+(o?JSON.stringify(o):'');if(this.mats[k])return this.mats[k];
    const m=c==='brass'?new T.MeshStandardMaterial({color:'#D3A354',roughness:.24,metalness:1,envMapIntensity:1.05,...o}):c==='steel'?new T.MeshStandardMaterial({color:'#DDE3EC',roughness:.14,metalness:1,...o}):new T.MeshStandardMaterial({color:c,roughness:rough,metalness:0,envMapIntensity:.42,...o});m.userData.c=c;if(this.dark&&DARKPOR[c])m.color.set(DARKPOR[c]);return this.mats[k]=m}

  /* ---------- marbles ---------- */
  initMarbles(){
    this.glow={value:0};const m=new T.MeshStandardMaterial({roughness:.1,metalness:1,envMapIntensity:1.15});m.onBeforeCompile=s=>{s.uniforms.uG=this.glow;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uG;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uG;')};
    this.N=420;this.im=new T.InstancedMesh(new T.SphereGeometry(1,24,16),m,this.N);this.im.castShadow=true;this.im.receiveShadow=true;this.im.frustumCulled=false;this.im.setColorAt(0,new T.Color());this.scene.add(this.im);
    const g=document.createElement('canvas');g.width=g.height=64;const q=g.getContext('2d'),gr=q.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(.35,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);
    this.halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(g),transparent:true,blending:T.AdditiveBlending,depthWrite:false}),this.N);this.halo.frustumCulled=false;this.halo.setColorAt(0,new T.Color());this.scene.add(this.halo);
    this.n=0;this._m=new T.Matrix4();this._s=V(1,1,1);this._p=V(0,0);this._q0=new T.Quaternion();this.cols={};
    /* the visitor's marble */
    const y=document.createElement('canvas');y.width=256;y.height=128;const w=y.getContext('2d');w.fillStyle=C.blue;w.fillRect(0,0,256,128);w.fillStyle='#fff';w.fillRect(0,60,256,7);const yt=new T.CanvasTexture(y);yt.colorSpace=T.SRGBColorSpace;yt.anisotropy=8;
    this.you=new T.Mesh(new T.SphereGeometry(1,40,28),new T.MeshStandardMaterial({map:yt,roughness:.16,envMapIntensity:.75,emissive:'#fff',emissiveMap:yt,emissiveIntensity:0}));this.you.castShadow=true;this.scene.add(this.you);this.yi=0;this.yp=V(0,0);
  }
  col(c){return this.cols[c]||(this.cols[c]=new T.Color(c))}
  put(p,r,c,q){if(this.n>=this.N)return;const i=this.n++;this._s.set(r,r,r);this._m.compose(p,q||this._q0,this._s);this.im.setMatrixAt(i,this._m);this.im.setColorAt(i,this.col(c));
    if(this.dark){this._s.setScalar(r*(c===C.blue?9:4.2));this._p.copy(p);this._p.z+=r;this._m.compose(this._p,this._q0,this._s);this.halo.setMatrixAt(i,this._m);this.halo.setColorAt(i,this.col(c===C.blue?c:'#5a4a30'))}}
  static spin(q,dx,dy,dz,r){const l=Math.hypot(dx,dy,dz);if(l<1e-6)return;const a=World._ax||(World._ax=V(0,0)),k=World._qq||(World._qq=new T.Quaternion());
    /* roll about the axis square to the travel; most tracks face the viewer, so use z for x-y travel */
    a.set(-dz*0-(-dy)*0,0,0);const h=Math.hypot(dx,dy);if(h>Math.abs(dz)*.3)a.set(0,0,-(Math.sign(dx)||1));else a.set(1,0,0);if(Math.abs(dz)>1e-4)a.set(dz/l,0,-dx/l||-.01).normalize();k.setFromAxisAngle(a,l/r);q.premultiply(k)}

  /* ---------- layout from the page ---------- */
  rect(el){const b=el.getBoundingClientRect();return{x:(b.left+b.width/2-this.vw/2)/U,y:-(b.top+scrollY)/U,w:b.width/U,h:b.height/U}}
  layout(){
    this.vw=document.documentElement.clientWidth;this.vh=innerHeight;this.mob=this.vw<821;
    this.r.setPixelRatio(this.dpr);this.r.setSize(this.vw,this.vh,false);
    this.stations.forEach(s=>s.free());this.stations=[];
    const order=[...document.querySelectorAll('[data-st]')];
    order.forEach((e,i)=>{const S=new Station(this,e,i);this.stations.push(S)});
    this.stations.forEach(s=>s[s.type]());this.stations.forEach((s,i)=>s.join(this.stations[i+1]));
    this.route();this.frameShadow();
  }
  frameShadow(){const w=this.vw/U*.5+1.5,h=this.vh/U*.5+2.5,c=this.sun.shadow.camera;c.left=-w;c.right=w;c.top=h;c.bottom=-h;c.near=1;c.far=40;c.updateProjectionMatrix();this.shade.scale.set(this.vw/U*1.6,this.vh/U*1.8,1);this.wall.scale.set(this.vw/U*1.3,this.vh/U*1.5,1)}
  route(){const Y=this.Y=[],A=this.Ya=[];this.stations.forEach(s=>{const p=s.you;if(!p)return;p.s.forEach((v,i)=>{Y.push(v.clone().multiplyScalar(s.k).add(s.g.position));A.push(p.air[i]?1:0)})});let m=1e9;this.Ye=Y.map(v=>m=Math.min(m,v.y));
    this.yi=this.yTarget();if(Y.length)this.yp.copy(Y[this.yi|0])}
  yTarget(){const y=-(this.sc+this.vh*(this.mob?.36:.5))/U,E=this.Ye;if(!E||!E.length)return 0;let a=0,b=E.length-1;const first=Math.min(b,(this.stations[0].youWait||0));
    while(a<b){const c=(a+b)>>1;if(E[c]>y)a=c+1;else b=c}while(a<E.length-1&&this.Ya[a])a++;return Math.max(first,this.atEnd?E.length-1:a)}

  setDark(d){this.dark=d;this.sun.intensity=d?1.2:1.5;this.sun.color.set(d?'#f3f4ff':'#fffaf2');this.hemi.color.set(d?'#e9ecf5':'#ffffff');this.hemi.groundColor.set(d?'#4a5163':'#9fabc4');this.hemi.intensity=d?.38:.8;this.scene.environmentIntensity=d?.7:1;this.glow.value=d?.1:0;this.halo.visible=d;this.you.material.emissiveIntensity=d?.9:0;if(this.glass)this.glass.opacity=d?.12:.26;this.shade.material.opacity=d?.5:.2;this.shade.material.color.set(d?'#000':'#26345a');this.wall.material.map=this.wtx[d?1:0];
    for(const k in this.mats){const m=this.mats[k],c=m.userData.c;if(DARKPOR[c])m.color.set(d?DARKPOR[c]:c)}}

  /* ---------- frame ---------- */
  step(dt){
    this.time+=dt;const y0=-(this.sc)/U,y1=-(this.sc+this.vh)/U,P=this.ptr;
    const wx=(P.x*.5)*this.vw/U,wy=y0-(1-(P.y*.5+.5))*this.vh/U;P.vx=(wx-P.wx)/Math.max(dt,.001);P.vy=(wy-P.wy)/Math.max(dt,.001);P.wx=wx;P.wy=wy;
    this.n=0;for(const s of this.stations){const on=s.top>y1-1.2&&s.bot<y0+1.2;s.g.visible=on;if(on)s.step(dt);s.on=on}
    this.im.count=this.halo.count=this.n;this.im.instanceMatrix.needsUpdate=true;if(this.im.instanceColor)this.im.instanceColor.needsUpdate=true;if(this.dark){this.halo.instanceMatrix.needsUpdate=true;if(this.halo.instanceColor)this.halo.instanceColor.needsUpdate=true}
    /* you */
    if(this.Y&&this.Y.length){const t=this.yTarget(),d=t-this.yi,mx=dt*60*(1.15+Math.abs(d)/38);this.yi=this.reduce?t:this.yi+clamp(d,-mx,mx);
      const i=clamp(this.yi,0,this.Y.length-1.001),a=this.Y[i|0],b=this.Y[(i|0)+1],f=i%1,np=this._p.lerpVectors(a,b,f),r=.15*1.42*this.yk(np.y);
      World.spin(this.you.quaternion,np.x-this.yp.x,np.y-this.yp.y,np.z-this.yp.z,r);if(Math.abs(d)<.6)this.you.quaternion.slerp(this._q0.identity(),1-Math.exp(-dt*5));this._q0.identity();this.yp.copy(np);this.you.position.copy(np);this.you.position.y+=r*.3;this.you.position.z+=.02;this.you.scale.setScalar(r)}
  }
  yk(y){for(const s of this.stations)if(y<=s.top&&y>=s.bot-2)return s.k;return 1}
  render(){
    const h=this.vh/U,cy=-(this.sc)/U-h/2,c=this.cam,D=h/2/Math.tan(13*Math.PI/180),P=this.ptr;P.sx+=(P.x-P.sx)*.06;P.sy+=(P.y-P.sy)*.06;
    const dx=P.sx*D*.05,dy=D*.17+P.sy*D*.04;c.aspect=this.vw/this.vh;c.near=D*.4;c.far=D*2.2;c.updateProjectionMatrix();
    c.position.set(dx,cy+dy,D);const e=c.projectionMatrix.elements;e[8]=-e[0]*dx/D;e[9]=-e[5]*dy/D;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.sun.position.set(-6,cy+9,14);this.sun.target.position.set(0,cy,0);this.shade.position.set(0,cy,0);this.wall.position.set(0,cy,-.25);
    this.r.render(this.scene,c)}
  pick(nx,ny){this.cam.updateMatrixWorld();this.ray.setFromCamera({x:nx,y:ny},this.cam);const o=[];this.stations.forEach(s=>{if(s.on)s.hot.forEach(h=>o.push(h))});const k=this.ray.intersectObjects(o,true)[0];if(!k)return null;let m=k.object;while(m&&!m.userData.hit)m=m.parent;return m}
}

/* ---------- a path a marble can follow, sampled at 60 per second ---------- */
class Run{
  constructor(x,y,z=.55,v=1.4){this.p=V(x,y,z);this.s=[this.p.clone()];this.air=[0];this.ev=[];this.v=v}
  put(p,a){this.s.push(p.clone());this.air.push(a);this.p.copy(p)}
  roll(pts,o={}){const c=new T.CatmullRomCurve3([this.p.clone(),...pts],false,o.t||'centripetal'),n=Math.max(40,pts.length*24),L=c.getSpacedPoints(n),len=c.getLength(),g=o.g??9,mn=o.min??1.1,mx=o.max??4.2;let d=0,q=V(0,0),py=this.p.y;
    while(true){d+=this.v*DT;if(d>=len)break;const u=d/len*n,i=Math.min(n-1,u|0);q.lerpVectors(L[i],L[i+1],u-i);this.v=clamp(Math.sqrt(Math.max(.01,this.v*this.v+2*g*(py-q.y)))*(1-(o.fr??.006)),mn,mx);py=q.y;this.put(q,0)}
    this.put(L[n],0);return c}
  timed(pts,sec,t){const c=new T.CatmullRomCurve3([this.p.clone(),...pts],false,t||'centripetal'),n=Math.round(sec/DT);c.arcLengthDivisions=pts.length*12;for(let i=1;i<=n;i++)this.put(c.getPointAt(i/n),0);return c}
  hop(x,y,z,t,fn,G){z=z??this.p.z;const a=this.p.clone(),dy=y-a.y;G=G??15;if(!t){const h=Math.max(.32,dy+.3);t=Math.sqrt(2*h/G)+Math.sqrt(2*Math.max(.02,h-dy)/G)}else if(!arguments[5])G=Math.max(8,(8*.55+Math.max(0,dy)*2)/(t*t));
    const vy=dy/t+G*t/2,n=Math.max(2,Math.round(t/DT)),q=V(0,0);for(let i=1;i<=n;i++){const k=i/n*t;q.set(mix(a.x,x,i/n),a.y+vy*k-G*k*k/2,mix(a.z,z,i/n));this.put(q,i<n?1:0)}if(fn)this.ev.push([this.s.length-1,fn]);this.v=clamp(Math.abs(x-a.x)/t*.8,1.2,3);return this}
  fall(x,y,z,vx,G=16){const a=this.p.clone(),t=Math.sqrt(2*(a.y-y)/G),n=Math.max(2,Math.round(t/DT)),q=V(0,0);for(let i=1;i<=n;i++){const k=i/n;q.set(mix(a.x,x,k),a.y-G*k*t*k*t/2,mix(a.z,z,k));this.put(q,1)}return this}
  on(fn){this.ev.push([this.s.length-1,fn]);return this}
  clone(){const r=new Run(0,0);r.p=this.p.clone();r.s=this.s.slice();r.air=this.air.slice();r.ev=this.ev.slice();r.v=this.v;return r}
}

/* ---------- one contraption ---------- */
class Station{
  constructor(w,el,i){this.w=w;this.el=el;this.i=i;this.type=el.dataset.st;const r=this.r=w.rect(el);this.dw=+el.dataset.w||5.6;if(this.type==='hero'&&w.mob)this.dw=5.6;if(['more','projects','jobs','radio'].includes(this.type))this.dw=r.w;this.k=r.w/this.dw;this.g=new T.Group();this.g.position.set(r.x,r.y,0);this.g.scale.setScalar(this.k);w.scene.add(this.g);this.H=r.h/this.k;this.top=r.y+1.6;this.bot=r.y-r.h;
    this.geo={};this.hot=[];this.m=[];this.fx=[];this.gap=1.1;this.wait=.2;this.c=0;this.mr=.15;this.inn=V(0,0,.55)}
  free(){this.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.w.scene.remove(this.g)}
  /* static parts are merged per colour */
  part(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,s){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),s?V(...s):V(1,1,1));g.applyMatrix4(m);(this.geo[c]=this.geo[c]||[]).push(g)}
  flush(){for(const c in this.geo){const m=new T.Mesh(mergeGeometries(this.geo[c]),this.w.mat(c));m.castShadow=m.receiveShadow=true;this.g.add(m)}this.geo={}}
  mesh(g,c,x=0,y=0,z=0,o){const m=new T.Mesh(g,typeof c==='string'?this.w.mat(c,o&&o.rough):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;this.g.add(m);return m}
  box(w,h,d,r=.12){return new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01))}
  cyl(r,h,seg=32,r2){return new T.CylinderGeometry(r2??r,r,h,seg)}
  /* two fine rails and their ties, swept along a curve */
  chan(curve,c,o={}){const n=o.n||Math.max(24,Math.round(curve.getLength()*22)),P=curve.getSpacedPoints(n),sd=o.r?.12:.1,rr=.021,dn=Math.sqrt((this.mr+rr)**2-sd*sd),K=7,pos=[],idx=[],up=V(0,1,0),Tn=V(0,0),N=V(0,0);let S=null,acc=0;const F=[],len=curve.getLength(),every=Math.max(2,Math.round(.5/(len/n)));
    for(let i=0;i<=n;i++){Tn.subVectors(P[Math.min(n,i+1)],P[Math.max(0,i-1)]).normalize();const s=V(0,0).crossVectors(Tn,up);if(s.length()<.2&&S)s.copy(S);else s.normalize();if(S&&s.dot(S)<0)s.negate();S=s;N.crossVectors(S,Tn);F.push([S.clone(),N.clone()]);
      for(const g of[-1,1])for(let k=0;k<K;k++){const a=k/K*TAU,x=g*sd+Math.cos(a)*rr,y=-dn+Math.sin(a)*rr;pos.push(P[i].x+S.x*x+N.x*y,P[i].y+S.y*x+N.y*y,P[i].z+S.z*x+N.z*y)}}
    const row=K*2;for(let i=0;i<n;i++)for(let g=0;g<2;g++)for(let k=0;k<K;k++){const a=i*row+g*K+k,b=i*row+g*K+(k+1)%K;idx.push(a,b,a+row,b,b+row,a+row)}
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const parts=[g.toNonIndexed()];for(let i=Math.round(every/2);i<=n;i+=every){const t=this.cyl(.014,sd*2,8).toNonIndexed();t.deleteAttribute('uv');const q=new T.Quaternion().setFromUnitVectors(up,F[i][0]);t.applyQuaternion(q);t.translate(P[i].x-F[i][1].x*(dn+.01),P[i].y-F[i][1].y*(dn+.01),P[i].z-F[i][1].z*(dn+.01));parts.push(t)}
    g=mergeGeometries(parts);if(o.live)return g;this.part(g,c);
    if(!o.nopeg)[.1,.9].forEach(u=>{const p=curve.getPointAt(u);if(p.z<1.1)this.part(this.cyl(.026,p.z,12),C.brass,p.x,p.y-dn-.01,p.z/2,Math.PI/2)})}
  tube(curve,o={}){const g=new T.TubeGeometry(curve,Math.max(20,Math.round(curve.getLength()*10)),o.r||.235,18),m=this.mesh(g,this.w.glass||(this.w.glass=new T.MeshStandardMaterial({color:'#fff',transparent:true,opacity:this.w.dark?.12:.26,roughness:.04,envMapIntensity:1.5,depthWrite:false})));m.castShadow=false;m.receiveShadow=false;m.renderOrder=3;
    [0,1].concat(o.rings||[]).forEach(u=>{const p=curve.getPointAt(u),t=curve.getTangentAt(u),r=new T.TorusGeometry((o.r||.235)+.012,.026,10,36),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),t);r.applyQuaternion(q);this.part(r,C.brass,p.x,p.y,p.z)})}

  join(next){
    this.next=next;
    /* the track that carries marbles to the next contraption */
    this.runs=this.runs||{};if(next&&this.out){const L=this.link(next);for(const k in this.runs){const r=this.runs[k];if(r.lost)continue;L.s.forEach((p,i)=>{if(i){r.s.push(p);r.air.push(L.air[i])}});r.p=L.p}if(this.you&&!Object.values(this.runs).includes(this.you)){L.s.forEach((p,i)=>{if(i){this.you.s.push(p);this.you.air.push(L.air[i])}})}}
    this.flush();this.warm()}
  link(n){const o=this.out,a=V(o.x,o.y,o.z),to=n.entry(),b=V((to.x-this.g.position.x)/this.k,(to.y-this.g.position.y)/this.k,to.z/this.k),R=new Run(a.x,a.y,a.z,2);R.p.copy(a);const col=C.brass;
    if(this.w.mob||this.edge||n.edge){const side=this.sideX??(this.w.vw/2-15)/U/this.k-this.g.position.x/this.k,sg=Math.sign(side-a.x)||1;const y2=b.y+.75,pts=[V(mix(a.x,side,.55),a.y-.28,a.z),V(side-sg*.12,a.y-.62,.4),V(side,a.y-1.1,.36)];const Ly=y2+1.0;if(Ly<a.y-1.4)for(let k=1;k<=4;k++)pts.push(V(side,mix(a.y-1.1,Ly,k/4),.36));pts.push(V(side-sg*.14,y2+.42,.4),V(mix(side,b.x,.5),y2+.1,.5),V(b.x+sg*.35,y2-.08,b.z));const c=R.roll(pts,{max:7,g:7});this.tube(c,{r:.21,c:col,rings:[.33,.66]});R.hop(b.x,b.y,b.z)}
    else{const dir=Math.sign(b.x-a.x)||1,y2=b.y+.62,dy=y2-a.y,pts=[];const m=5;for(let k=1;k<m;k++){const u=k/m;pts.push(V(mix(a.x,b.x-dir*.45,u),a.y+dy*(u+Math.sin(u*TAU)*.055),mix(a.z,b.z,u)))}pts.push(V(b.x-dir*.45,y2,b.z));const c=R.roll(pts,{max:4.6,g:6,min:1.6});this.chan(c,col,{peg:col});R.hop(b.x,b.y,b.z)}
    return R}
  entry(){return V(this.g.position.x+this.inn.x*this.k,this.g.position.y+this.inn.y*this.k,this.inn.z*this.k)}
  /* fill the tracks before anyone looks */
  warm(){if(this.w.reduce||!this.pick)return;const g=this.gap;for(let t=0;t<14;t+=1/20)this.flow(1/20,true)}
  spawn(c){const r=this.pick&&this.pick(this.c);if(!r)return;this.m.push({r,t:0,e:0,c:c||r.c||STREAM[this.c%STREAM.length],q:new T.Quaternion(),p:r.s[0].clone(),v:this.c});this.c++}
  flow(dt,quiet){this.wait-=dt;if(this.wait<=0){this.spawn();this.wait+=this.gap;if(this.wait<0)this.wait=.05}
    for(let i=this.m.length-1;i>=0;i--){const m=this.m[i];m.t+=dt*60;while(m.e<m.r.ev.length&&m.r.ev[m.e][0]<=m.t){if(!quiet)m.r.ev[m.e][1](m);else if(m.r.ev[m.e][2])m.r.ev[m.e][1](m);m.e++}if(m.t>=m.r.s.length-1){this.m.splice(i,1);if(m.r.end)m.r.end(m)}}}
  step(dt){
    if(!this.w.reduce&&this.pick)this.flow(dt);const k=this.k,g=this.g.position,r=this.mr*k,q=World._t||(World._t=V(0,0));
    for(const m of this.m){const i=m.t|0,a=m.r.s[i],b=m.r.s[Math.min(i+1,m.r.s.length-1)];q.lerpVectors(a,b,m.t-i);if(this.lift)q.y+=this.lift(q);const dx=q.x-m.p.x,dy=q.y-m.p.y,dz=q.z-m.p.z;if(dx*dx+dy*dy<1)World.spin(m.q,dx,dy,dz,this.mr);m.p.copy(q);q.multiplyScalar(k).add(g);this.w.put(q,r,m.c,m.q)}
    for(const f of this.fx)f(dt,this.w.time)}
  burst(n,gap=.14){let k=0;const go=()=>{if(k++<n){this.spawn();setTimeout(go,gap*1000)}};go()}

  /* ============ the name ============ */
  hero(){
    const mob=this.w.mob,rows=mob?['RAJ','VEER','SINGH']:['RAJVEER','SINGH'],W=this.dw,sy=1,edge=mob?.46:1.15;
    const HX={R:.32,A:.5,J:.78,V:.1,E:.5,S:.55,I:.5,N:.14,G:.56,H:.12},FL={V:.9,N:.14,H:.9,J:.78,R:.32};
    const BB={};for(const c in GL){let a=9,b=-9;GL[c].c.forEach(q=>{for(let i=1;i<q.length;i+=2){a=Math.min(a,q[i]);b=Math.max(b,q[i])}});BB[c]=[a,b]}const gp=(a,b)=>({RA:.1,AJ:.12,JV:.13,VE:.1,EE:.2,ER:.2,VEx:0}[a+b]??.2),wid=s=>[...s].reduce((a,c,i)=>a+BB[c][1]-BB[c][0]+(i<s.length-1?gp(c,s[i+1]):0),0),fz=(W-edge*2)/Math.max(...rows.map(wid)),cap=.7*fz*sy,gapY=mob?.72:.95;let y=-(mob?1.35:1.38)-cap,n=0;this.L=[];const notes=[0,2,4,5,7,9,11,12,14,16,17,19];
    const run=this.you=new Run(0,.6);
    rows.forEach((row,ri)=>{const dir=ri%2?-1:1,w=wid(row)*fz,x0=mob?(ri===0?-w/2-.1:ri===1?-w/2+.1:-w/2-.07):(ri?W/2-edge-w:-w/2);let x=x0;const hits=[];const xL=x0,xR=x0+w;
      [...row].forEach((ch,ci)=>{const G=GL[ch],p=new T.ShapePath();G.c.forEach(c=>{const v=c.slice(1).map((a,i)=>a*fz*(i%2?sy:1));c[0]==='M'?p.moveTo(...v):c[0]==='L'?p.lineTo(...v):c[0]==='Q'?p.quadraticCurveTo(...v):p.bezierCurveTo(...v)});
        const d=mob?.36:.5,geo=new T.ExtrudeGeometry(p.toShapes(),{depth:d,bevelEnabled:true,bevelThickness:.022,bevelSize:.014,bevelSegments:3,curveSegments:18});geo.computeBoundingBox();const b=geo.boundingBox.clone(),cx=(b.min.x+b.max.x)/2;geo.translate(-cx,-b.min.y,0);x-=b.min.x;const by=y+b.min.y;
        const m=new T.Mesh(geo,this.w.mat(C.por,.38));m.castShadow=m.receiveShadow=true;const o=new T.Group();o.add(m);o.position.set(x+cx,by,.12);this.g.add(o);const h=b.max.y-b.min.y,fx=(dir<0&&FL[ch]!==undefined?FL[ch]:HX[ch]),hx=x+mix(b.min.x,b.max.x,fx),L={o,m,x:x+cx,y:by,s:1,v:0,rz:0,rv:0,note:notes[n],n:n++,d,drop:0,delay:.08*this.L.length};o.userData.hit=()=>{L.v-=4.5;L.rv+=(Math.random()-.5)*5;this.w.opt.note(L.note,1)};this.hot.push(o);this.L.push(L);hits.push({L,x:hx,y:by+h+this.mr+.02});x+=b.max.x+gp(ch,row[ci+1]||'')*fz});
      if(dir<0)hits.reverse();
      const z=.12+(mob?.2:.27);
      hits.forEach((h,i)=>{const fn=m=>{h.L.v-=2.6;h.L.rv+=dir*-.9;if(m.v%2===0)this.w.opt.note(h.L.note,.32)};
        if(!ri&&!i){run.p.set(h.x-dir*.1,mob?.2:.55,z);run.s=[run.p.clone()];run.air=[0];run.fall(h.x,h.y,z);run.ev.push([run.s.length-1,fn])}else run.hop(h.x,h.y,z,mob?.36:.4,fn)});
      const last=hits[hits.length-1],xe=clamp(dir>0?xR+(mob?.2:.42):xL-(mob?.2:.42),-W/2+.2,W/2-.2);
      if(ri<rows.length-1){const yb=last.y-.1;run.hop(xe-dir*.12,yb-.15,z);const c=run.roll([V(xe+dir*.06,yb-.45,z),V(xe+dir*.05,yb-.85,z),V(xe-dir*.08,yb-1.1,z),V(xe-dir*(mob?.24:.32),yb-1.24,z)],{min:2,max:3});this.chan(c,C.brass)}
      else if(mob){run.hop(xe,last.y-cap-.35,z);this.out=V(xe,last.y-cap-.35,z)}
      else{const yb=y-.38,x1=W/2-.95;run.hop(xe-.15,yb+.02,z);const c=run.roll([.08,.3,.55,.8,1].map(u=>V(mix(xe-.15,x1,u),yb-.05-.31*u,z)),{min:2,max:3.6,g:12});this.chan(c,C.brass);this.out=V(x1,yb-.36,z);this.edge=true;this.sideX=W/2-.22}
      if(!ri){const hx=hits[0].x-dir*.1;const c=new T.CatmullRomCurve3([V(hx,mob?1.6:2.4,z),V(hx,mob?.9:1.2,z),V(hx,mob?-.1:.12,z)]);this.tube(c,{r:.23})}
      y-=cap+gapY});
    this.runs={a:run};this.gap=mob?2.16:2.4;this.pick=()=>this.runs.a;this.youWait=0;
    const intro=this.w.introDone||this.w.reduce?1:0;this.L.forEach(L=>{L.drop=intro?0:1});let t0=0;this.w.introDone=true;if(!intro)this.wait=1.5;
    if(!intro)this.warm=()=>{};
    this.fx.push(dt=>{t0+=dt;const P=this.w.ptr;for(const L of this.L){L.v+=(1-L.s)*260*dt;L.v*=Math.exp(-dt*9);L.s+=L.v*dt;L.rv+=-L.rz*170*dt;L.rv*=Math.exp(-dt*7);L.rz+=L.rv*dt;const a=clamp((t0-L.delay)*2.1,0,1);if(L.drop&&a>=1){L.drop=0;L.v-=5.5}const fy=L.drop?(1-a*a)*6.5:0,s=clamp(L.s,.6,1.3);L.o.scale.set(1+(1-s)*.35,s,1);L.o.position.y=L.y+fy;L.o.rotation.z=L.rz*.05;const dx=P.sx*this.w.vw/200/this.k-L.x;L.o.rotation.y=clamp(dx*.035,-.22,.22);L.o.visible=!(L.drop&&t0<L.delay)}})
  }

  /* ============ a shop inside a phone ============ */
  store(){
    this.part(this.box(3.75,6.7,.42,.36),C.pan,0,-3.75,.24);this.part(this.box(3.35,6.2,.06,.22),C.por2,0,-3.75,.45);this.part(this.box(1.0,.2,.08,.1),C.por,0,-.88,.47);
    const z=.82,R=this.you=new Run(-1.35,-.1,z);this.inn=V(-1.35,-.1,z);R.hop(-1.3,-1.42,z,.42);const ys=[-1.5,-2.86,-4.22,-5.58],cols=[C.brass,C.brass,C.brass,C.brass];
    ys.forEach((y,i)=>{const d=i%2?-1:1;const c=R.roll([V(-.5*d,y-.13,z),V(.4*d,y-.3,z),V(1.22*d,y-.42,z)],{min:1.3,max:2.2});this.chan(c,cols[i],{nopeg:1});[-.85,.85].forEach(x=>this.part(this.cyl(.026,.4,12),C.brass,x,y-.4,.62,Math.PI/2));
      if(i<3)R.hop(1.32*d,ys[i+1]+.05,z,.4)});
    R.hop(-1.75,-6.75,z);this.out=V(-1.75,-6.75,z);this.runs={a:R};this.gap=.95;this.pick=()=>R;
    /* stock */
    const spin=[],it=(f,x,y)=>{const g=new T.Group();f(g);g.position.set(x,y,.95);g.userData.hit=()=>{g.userData.v=14;this.w.opt.note([7,9,12,14][spin.indexOf(g)%4],1)};g.userData.v=0;this.g.add(g);spin.push(g);this.hot.push(g)},M=(g,geo,c,x=0,y=0,z=0,rx=0,rz=0)=>{const m=new T.Mesh(geo,this.w.mat(c));m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=m.receiveShadow=true;g.add(m)};
    it(g=>{M(g,new T.TorusGeometry(.26,.055,12,32,Math.PI),C.brass,0,.04);M(g,this.box(.15,.27,.2,.07),C.por,-.27,-.04);M(g,this.box(.15,.27,.2,.07),C.por,.27,-.04)},.72,-1.36);
    it(g=>{M(g,this.cyl(.19,.36,28,.23),C.por);M(g,new T.TorusGeometry(.11,.035,10,24),C.por,.25,.02);M(g,this.cyl(.19,.02,28),C.brass,0,.175)},-.72,-2.72);
    it(g=>{M(g,this.box(.44,.44,.3,.05),C.por);M(g,new T.TorusGeometry(.12,.03,10,24,Math.PI),C.brass,0,.2);},.72,-4.06);
    it(g=>{M(g,this.box(.4,.36,.4,.04),C.por);M(g,this.box(.09,.37,.41,.02),C.brass);M(g,this.box(.41,.09,.41,.02),C.brass,0,.1);M(g,new T.TorusGeometry(.07,.028,8,18),C.brass,-.07,.24,0,0,.6);M(g,new T.TorusGeometry(.07,.028,8,18),C.brass,.07,.24,0,0,-.6)},-.72,-5.44);
    this.fx.push((dt,t)=>spin.forEach((g,i)=>{g.userData.v*=Math.exp(-dt*1.8);g.rotation.y+=(.7+g.userData.v)*dt;g.position.y+=Math.sin(t*1.7+i)*.0006}))
  }

  /* ============ the gap before the till ============ */
  checkout(){
    const z=.6,A=new Run(2.35,-.1,z);this.inn=V(2.35,-.1,z);A.hop(2.3,-.62,z,.34);const c1=A.roll([V(1.5,-.95,z),V(.7,-1.5,z),V(.12,-1.78,z),V(-.28,-1.86,z)],{min:1.6,max:3.2});this.chan(c1,C.brass);
    const land=-1.5,ly=-2.18,tail=R=>{const c=R.roll([V(-2.1,ly-.2,z),V(-2.52,ly-.52,z),V(-2.6,ly-.95,z),V(-2.3,ly-1.32,z),V(-1.5,ly-1.55,z),V(-.2,ly-1.9,z),V(1.1,ly-2.3,z),V(1.9,ly-2.55,z)],{min:1.6,max:3});R.hop(2.4,ly-3.35,z);return c};
    const jump=this.you=A.clone();jump.hop(land,ly+.02,z,.5);this.chan(tail(jump),C.brass);this.out=V(2.4,ly-3.35,z);
    const over=A.clone();over.roll([V(-.7,-1.94,z),V(-1.1,-2.04,z),V(land,ly+.02,z)],{min:1.8,max:3});tail(over);
    const lose=(R,x,zz)=>{R.fall(x,-5.75,zz);R.lost=1;R.end=m=>{if(this.pile.length<22)this.pile.push({x:x+(Math.random()-.5)*.8,z:zz+(Math.random()-.5)*.45,c:m.c,y:0});this.shake=1};return R},f1=lose(A.clone(),-.72,.75),f2=lose(A.clone(),-1.0,.62),f3=A.clone();f3.roll([V(-.7,-1.94,z),V(-.9,-2,z+.25)],{min:1.6});lose(f3,-1.0,1.0);
    /* the bin of lost carts */
    this.pile=[];this.shake=0;const bin=new T.Group(),pts=[];pts.push(new T.Vector2(0,0),new T.Vector2(.72,0),new T.Vector2(.95,1.35),new T.Vector2(1.02,1.35),new T.Vector2(1.02,1.27),new T.Vector2(.8,-.06),new T.Vector2(0,-.06));const bm=new T.Mesh(new T.LatheGeometry(pts,44),this.w.mat(C.por,.4,{side:2}));bm.castShadow=bm.receiveShadow=true;bin.add(bm);bin.position.set(-.85,-6.3,.95);this.g.add(bin);
    /* the till */
    const till=new T.Group(),t1=new T.Mesh(new T.TorusGeometry(.62,.035,12,48,Math.PI),this.w.mat(C.brass)),flag=new T.Mesh(this.box(.7,.46,.1,.08),this.w.mat(C.por));t1.position.set(0,-.1,0);t1.rotation.y=Math.PI/2;flag.position.set(0,.78,0);[t1,flag].forEach(m=>{m.castShadow=m.receiveShadow=true;till.add(m)});const tk=new T.Shape();tk.moveTo(-.17,0);tk.lineTo(-.05,-.12);tk.lineTo(.18,.13);tk.lineTo(.12,.18);tk.lineTo(-.05,.0);tk.lineTo(-.11,.06);tk.closePath();const tm=new T.Mesh(new T.ExtrudeGeometry(tk,{depth:.03,bevelEnabled:false}),this.w.mat(C.blue));tm.position.set(0,.76,.06);till.add(tm);till.position.set(-1.72,ly+.18,z);this.g.add(till);let pop=0;const ok=()=>{pop=1;this.w.opt.note(12,.3)};
    [jump,over].forEach(r=>{let i=r.s.findIndex(p=>p.y<=ly&&p.x<=land+.05);r.ev.push([i,ok])});
    /* the fix */
    const plank=this.mesh(this.chan(new T.CatmullRomCurve3([V(-.2,-1.85,z),V(-.7,-1.94,z),V(-1.1,-2.04,z),V(land-.05,ly+.02,z)]),C.blue,{live:1}),C.blue);let on=this.w.state.checkout?1:0;this.fx.push((dt)=>{const w=this.w.state.checkout?1:0;on+=(w-on)*(1-Math.exp(-dt*7));plank.position.y=(1-on)*1.9;plank.position.z=(1-on)*-.62;plank.rotation.z=(1-on)*.5;plank.scale.setScalar(Math.max(.001,on));plank.visible=on>.02;pop*=Math.exp(-dt*6);till.scale.setScalar(1+pop*.16);this.shake*=Math.exp(-dt*9);bin.rotation.z=Math.sin(this.w.time*40)*this.shake*.04;
      this.pile.forEach((p,i)=>{const l=i%7,ring=(i/7)|0,a=l*.9+ring*.5,rr=l?.42+ring*.05:0,q=World._t||V(0,0);q.set(-.85+Math.cos(a)*rr,-6.08+ring*.25,.95+Math.sin(a)*rr).multiplyScalar(this.k).add(this.g.position);this.w.put(q,this.mr*this.k,p.c)});if(on>.95&&this.pile.length&&Math.random()<dt*1.2)this.pile.pop()});
    this.runs={jump,over,f1,f2,f3};this.gap=.62;this.pick=n=>{const k=n%8;return this.w.state.checkout?(k===5?f3:over):(k===3?jump:k%2?f1:f2)}
  }

  /* ============ 35 minutes against 4 ============ */
  hub(){
    const cx=-.95,R=1.12,cz=.42+R,z=.42,T1=-1.05,B=-6.15,N=5.5;this.inn=V(1.35,-.1,z);const A=new Run(1.35,-.1,z);A.hop(1.3,-.62,z,.34);
    const slow=A.clone(),en=slow.roll([V(.6,-.76,z),V(-.1,-.88,z),V(cx,T1,z)],{min:1.6,max:2});this.chan(en,C.brass);const fast=this.you=A.clone();fast.hop(1.72,-1.0,z,.3);
    const fc=fast.roll([V(2.1,-1.7,z),V(2.05,-2.7,z+.05),V(1.6,-3.7,z+.1),V(1.62,-4.8,z+.05),V(2.05,-5.8,z),V(2.3,-6.55,z)],{min:2,max:5.4});this.tube(fc,{r:.23,rings:[.33,.66]});const secs=(fast.s.length-A.s.length)/60;
    const h=[],K=N*16;for(let i=1;i<=K;i++){const a=i/K*N*TAU;h.push(V(cx-R*Math.sin(a),mix(T1,B,i/K),cz-R*Math.cos(a)))}const hc=slow.timed(h,secs*8.75,'catmullrom');this.chan(hc,C.brass,{n:K*3,nopeg:1});
    this.part(this.cyl(.11,6.3,28),C.por,cx,-3.7,cz);this.part(new T.SphereGeometry(.24,32,24),C.brass,cx,-.45,cz);this.part(this.cyl(.9,.14,56),C.por,cx,-6.85,cz);
    slow.roll([V(cx+.55,B-.12,mix(cz+R,z,.35)+.2),V(.8,B-.36,z+.35),V(1.7,B-.5,z)],{min:1.4,max:2});slow.hop(2.35,-7.05,z);fast.hop(2.35,-7.05,z);this.out=V(2.35,-7.05,z);
    for(let i=0;i<=11;i++){const a=(i/2+.25)*TAU/1,k=(i/2+.25)/N;if(k<1){const ang=k*N*TAU,L=R-.02,x=-Math.sin(ang),zz=-Math.cos(ang),t=this.cyl(.018,L,10);t.rotateZ(Math.PI/2);t.translate(L/2,0,0);t.rotateY(Math.atan2(-zz,x));this.part(t,C.brass,cx,mix(T1,B,k)-.16,cz)}}
    /* the pointer that picks a lane */
    const sw=new T.Group(),am=new T.Mesh(this.box(.85,.07,.09,.035),this.w.mat(C.blue));am.position.x=.34;am.castShadow=true;sw.add(am);const kn=new T.Mesh(this.cyl(.1,.2,28),this.w.mat(C.brass));kn.rotation.x=Math.PI/2;kn.castShadow=true;sw.add(kn);sw.position.set(1.3,-1.12,.3);this.g.add(sw);let a=this.w.state.hub?1:0;this.fx.push(dt=>{a+=((this.w.state.hub?1:0)-a)*(1-Math.exp(-dt*8));sw.rotation.z=mix(-.75,Math.PI+.35,a)});
    this.runs={slow,fast};this.gap=1.15;this.pick=()=>this.w.state.hub?fast:slow
  }

  /* ============ a board that sorts rents ============ */
  rent(){
    this.mr=.115;const rows=9,dx=.46,dy=.37,y0=-1.35,bins=rows+1,bw=dx,by=-6.75,z=.5,bt=y0-rows*dy-.12;this.inn=V(0,-.05,z);
    this.part(this.box(5.2,6.9,.2,.26),C.pan,0,-3.75,.13);for(let r=0;r<rows;r++)for(let i=0;i<=r;i++)this.part(this.cyl(.032,.42,12),C.brass,(i-r/2)*dx,y0-r*dy,.42,Math.PI/2);
    for(let i=0;i<=bins;i++)this.part(this.box(.03,1.62,.36,.012),i<=3?C.brass:C.por2,(i-bins/2)*bw,by+.8,.42);
    const door=this.mesh(this.box(bins*bw+.06,.05,.4,.02),C.por2,0,by-.06,.42);
    /* a funnel */
    const f=new T.Mesh(new T.LatheGeometry([new T.Vector2(.17,0),new T.Vector2(.19,.22),new T.Vector2(.5,.55),new T.Vector2(.55,.55),new T.Vector2(.23,.2),new T.Vector2(.21,0)],36),this.w.mat(C.brass,.3,{side:2}));f.position.set(0,-1.12,z);f.castShadow=true;this.g.add(f);
    this.bin=Array(bins).fill(0);this.rest=[];let open=0;const hit=(x,y)=>{};
    const make=(path,cb)=>{const R=new Run(0,-.05,z);R.fall(0,y0+.17,z);let k=0;path.forEach((d,r)=>{k+=d;const x=(k-(r+1)/2)*dx,y=y0-(r+1)*dy+(r<rows-1?.17:-.05);R.hop(x,y,z,.17,null,26)});const x=(k-(bins-1)/2)*bw;return{R,k,x}};
    this.pick=()=>{if(open>0)return null;const p=Array.from({length:rows},()=>Math.random()<.5?1:0),{R,k,x}=make(p),h=this.bin[k];if(h>=6){this.dump();return null}this.bin[k]++;const y=by+.1+h*.235;R.fall(x,y,z);R.lost=1;R.c=k<3?'#D6A555':'#DDE3EC';R.end=m=>{this.rest.push({x,y,v:0,c:m.c,k})};return R};
    this.dump=()=>{if(open>0)return;open=2.2;this.bin.fill(0)};this.gap=.24;
    const y=make([0,1,0,0,1,0,0,0,0]);y.R.fall(y.x,by-.1,z);y.R.roll([V(y.x+.25,by-.42,z),V(.2,by-.62,z),V(1.5,by-.75,z)],{min:1.3});y.R.hop(2.2,by-1.0,z);this.you=y.R;this.out=V(2.2,by-1.0,z);const tray=new T.CatmullRomCurve3([V(-2.3,by-.42,z),V(-.8,by-.55,z),V(.6,by-.68,z),V(1.6,by-.77,z)]);const mr=this.mr;this.mr=.15;this.chan(tray,C.brass,{r:.24,nopeg:1});this.mr=mr;
    this.fx.push(dt=>{if(open>0){open-=dt;if(open<=0){this.rest=[];this.wait=.1}}door.position.x+=((open>.2?5.3:0)-door.position.x)*(1-Math.exp(-dt*9));door.visible=door.position.x<4.6;const q=World._t||V(0,0);this.rest=this.rest.filter(p=>{if(open>0){p.v-=16*dt;p.y+=p.v*dt}q.set(p.x,p.y,z).multiplyScalar(this.k).add(this.g.position);this.w.put(q,this.mr*this.k,p.c);return p.y>by-1.1})})
  }

  /* ============ the test loop ============ */
  launch(){
    const z=.45,A=this.you=new Run(-2.4,-.1,z);this.inn=V(-2.4,-.1,z);A.hop(-2.35,-.6,z,.34);const cx=.05,cy=-2.95,r=1.32,pts=[V(-2.1,-1.6,z),V(-1.55,-3.1,z),V(-.85,-4.05,z)];const K=30;for(let i=0;i<=K;i++){const a=-Math.PI/2+i/K*TAU;pts.push(V(cx+r*Math.cos(a),cy+r*Math.sin(a),z+i/K*.56))}pts.push(V(.95,-4.2,z+.56),V(1.85,-4.05,z+.5),V(2.35,-3.86,z+.42));
    const c=A.roll(pts,{min:3.1,max:5.6,g:6,fr:.002});this.chan(c,C.brass,{n:190,nopeg:1});[[-2.1,-1.6],[-1.55,-3.1]].forEach(p=>this.part(this.cyl(.026,z,12),C.brass,p[0],p[1]-.15,z/2,Math.PI/2));
    /* lamps go green as tests pass */
    const lamps=[],G=new T.SphereGeometry(.085,24,16),off=this.w.mat(C.por,.3),on=this.w.lampOn||(this.w.lampOn=new T.MeshStandardMaterial({color:'#1C3FE6',emissive:'#1C3FE6',emissiveIntensity:.55,roughness:.3}));for(let i=0;i<12;i++){const a=-Math.PI/2+(i+.5)/12*TAU,m=new T.Mesh(G,off);m.position.set(cx+(r+.42)*Math.cos(a),cy+(r+.42)*Math.sin(a),.42);m.castShadow=true;this.g.add(m);lamps.push({m,t:0});this.part(this.cyl(.018,.36,10),C.brass,m.position.x,m.position.y,.18,Math.PI/2)}
    const first=A.s.findIndex(p=>p.y<-4.1&&p.x>-.6),span=A.s.length-first-26;lamps.forEach((l,i)=>A.ev.push([Math.round(first+span*(.04+i/12*.86)),()=>{l.t=1.5;if(i%2===0)this.w.opt.note([0,4,7,12,16,19][i/2],.2)}]));
    A.hop(2.45,-5.0,z,.5);const c2=A.roll([V(1.7,-5.3,z),V(.3,-5.55,z),V(-1.1,-5.85,z),V(-2.1,-6.1,z)],{min:1.7,max:2.6});this.chan(c2,C.brass,{});A.hop(-2.5,-6.9,z);this.out=V(-2.5,-6.9,z);
    /* three stores raise a flag */
    const flags=[1.35,-.05,-1.45].map((x,i)=>{const g=new T.Group(),p=new T.Mesh(this.cyl(.02,1.15,12),this.w.mat(C.brass)),f=new T.Mesh(this.box(.5,.32,.035,.015),this.w.mat(C.por));p.position.y=.57;f.position.set(.3,.3,0);[p,f].forEach(m=>{m.castShadow=true;g.add(m)});g.position.set(x,-5.36-(1.35-x)*.19,.12);this.g.add(g);const o={f,t:0,y:.3};const k=A.s.findIndex((q,j)=>j>first+span&&q.y<-5.1&&q.x<=x+.2);A.ev.push([k,()=>{o.t=2.4}]);return o});A.ev.sort((a,b)=>a[0]-b[0]);
    this.fx.push((dt,t)=>{lamps.forEach(l=>{l.t-=dt;l.m.material=l.t>0?on:off;l.m.scale.setScalar(l.t>1.3?1.35:1)});flags.forEach((o,i)=>{o.t-=dt;o.y+=((o.t>0?.95:.3)-o.y)*(1-Math.exp(-dt*9));o.f.position.y=o.y;o.f.rotation.y=Math.sin(t*4+i)*.25})});this.runs={a:A};this.gap=1.7;this.pick=()=>A
  }

  /* ============ hop from one thing on the page to the next ============ */
  anchors(sel){return[...this.el.querySelectorAll(sel)].map(e=>{const r=this.w.rect(e);return{e,x:(r.x-this.g.position.x)/this.k,y:(r.y-this.g.position.y)/this.k,w:r.w/this.k,h:r.h/this.k}})}
  more(){
    this.edge=this.w.mob;if(!this.w.mob)this.sideX=-(this.w.vw/2-18)/U;const A=this.anchors('.an'),z=.62;this.inn=V(A[0].x,A[0].y+.55,z);const R=this.you=new Run(A[0].x,A[0].y+.55,z);const D=A.map((a,i)=>{const r=Math.min(.46,a.w*.5),y=a.y-a.h*.5,g=new T.Group(),b=new T.Mesh(this.cyl(r,.16,56),this.w.mat(C.por)),t=new T.Mesh(new T.TorusGeometry(r,.022,10,64).rotateX(Math.PI/2),this.w.mat(C.brass));t.position.y=.075;[b,t].forEach(m=>{m.castShadow=m.receiveShadow=true;g.add(m)});g.position.set(a.x,y,z);this.part(this.cyl(.03,z,14),C.brass,a.x,y-.04,z/2,Math.PI/2);this.g.add(g);const o={g,v:0,s:0,y,rz:0};g.userData.hit=()=>{o.v=-3.4;this.w.opt.note([0,2,4,7,9,12][i],1)};this.hot.push(g);R.hop(a.x,y+.09+this.mr,z,i?.52:.36,m=>{o.v=-2.4;if(m.v%2===0)this.w.opt.note([0,2,4,7,9,12][i],.24)});return o});
    const l=A[A.length-1];R.hop(l.x+(l.x>0?-.7:.7),l.y-1.3,z);this.out=R.p.clone();this.runs={a:R};this.gap=1.56;this.pick=()=>R;this.fx.push(dt=>D.forEach(o=>{o.v+=-o.s*320*dt;o.v*=Math.exp(-dt*9);o.s+=o.v*dt;o.g.position.y=o.y+o.s}))
  }
  projects(){
    const A=this.anchors('.an'),z0=.3,mk=(f)=>{const c=document.createElement('canvas');c.width=1024;c.height=512;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
    const pc=x=>{x.fillStyle='#F5F7FA';x.fillRect(0,0,1024,512)},ik='#1B2437',X=this.w.ptex||(this.w.ptex=[
      mk(x=>{pc(x);x.fillStyle=C.blue;x.fillRect(0,240,1024,4);x.fillRect(0,268,1024,4);x.strokeStyle=C.blue;x.lineWidth=4;for(let i=0;i<1024;i+=20){x.beginPath();x.moveTo(i,216);x.lineTo(i+7,232);x.moveTo(i,296);x.lineTo(i+7,280);x.stroke()}}),
      mk(x=>{pc(x);x.fillStyle=ik;x.font='500 190px Figtree,sans-serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<4;i++)x.fillText('₹',128+i*256,262);x.fillRect(0,120,1024,4);x.fillRect(0,388,1024,4)}),
      mk(x=>{pc(x);const e=(r,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(512,256,r,r,0,0,TAU);x.fill()};e(118,C.blue);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=3;for(let a=0;a<TAU;a+=.16){x.beginPath();x.moveTo(512+Math.cos(a)*62,256+Math.sin(a)*62);x.lineTo(512+Math.cos(a)*108,256+Math.sin(a)*108);x.stroke()}e(54,'#0B1020');x.fillStyle='#fff';x.beginPath();x.arc(546,220,16,0,TAU);x.fill()}),
      mk(x=>{pc(x);x.strokeStyle='rgba(27,36,55,.22)';x.lineWidth=2;for(let i=0;i<1024;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke()}for(let j=64;j<512;j+=64){x.beginPath();x.moveTo(0,j);x.lineTo(1024,j);x.stroke()}
        const us=[[0,30],[60,22],[150,18],[235,20],[262,34],[300,30],[330,48],[362,22],[372,40],[340,78],[338,104],[318,140],[330,186],[312,178],[292,150],[250,152],[226,178],[214,200],[196,176],[170,160],[132,158],[96,140],[44,130],[14,92]];[[330,130],[842,130]].forEach(o=>{x.fillStyle=ik;x.beginPath();us.forEach(p=>x.lineTo(o[0]+p[0]-190,o[1]+p[1]));x.closePath();x.fill();x.fillStyle='#D6A555';[[60,80],[200,130],[300,80],[170,60]].forEach(p=>{x.beginPath();x.arc(o[0]+p[0]-190,o[1]+p[1],12,0,TAU);x.fill()})})})]);
    const B=A.map((a,i)=>{const r=a.w*.43,m=new T.Mesh(new T.SphereGeometry(r,56,40),new T.MeshStandardMaterial({map:X[i],roughness:.3,envMapIntensity:.42,emissive:'#fff',emissiveMap:X[i],emissiveIntensity:0}));m.castShadow=m.receiveShadow=true;const y=a.y-a.h/2,o={m,r,x:a.x,y,z:z0+r,s:1,v:0,sp:0,i};m.position.set(a.x,y,o.z);m.userData.hit=()=>{o.v-=3;o.sp=9;this.w.opt.note([0,4,7,12][i],1);};this.hot.push(m);this.g.add(m);return o});this.balls=B;
    const R=this.you=new Run(B[0].x,B[0].y+B[0].r+.6,.9);this.inn=V(B[0].x,B[0].y+B[0].r+.6,.9);const ord=[0,1,2,3];ord.forEach((k,j)=>{const o=B[k];R.hop(o.x,o.y+o.r+this.mr,o.z,j?.62:.45,m=>{o.v-=1.6;if(m.v%2===0)this.w.opt.note([0,4,7,12][k],.25)})});const e=B[ord[3]],s=1;
    R.hop(Math.min(e.x+s*(e.r+.42),this.w.vw/200-.3),e.y-e.r*(this.w.mob?.2:1)-(this.w.mob?0:.5),this.w.mob?1.1:.6);this.out=R.p.clone();this.edge=true;this.runs={a:R};this.gap=1.24;this.pick=()=>R;const qe=new T.Euler();
    this.fx.push((dt,t)=>B.forEach(o=>{o.v+=(1-o.s)*240*dt;o.v*=Math.exp(-dt*8);o.s+=o.v*dt;o.sp*=Math.exp(-dt*1.4);o.m.scale.set(1+(1-o.s)*.5,o.s,1+(1-o.s)*.5);
      if(o.i===2){const P=this.w.ptr,px=(P.wx-this.g.position.x)/this.k-o.x,py=(P.wy-this.g.position.y)/this.k-o.y,l=Math.hypot(px,py)||1,a=Math.min(1,l/4);o.ry=(o.ry||0)+((-Math.PI/2+px/l*a*.75)-(o.ry||-1.57))*(1-Math.exp(-dt*7));o.rx=(o.rx||0)+((-py/l*a*.6)-(o.rx||0))*(1-Math.exp(-dt*7));o.m.rotation.set(o.rx,o.ry,0)}
      else{o.m.rotation.y+=(.35+o.sp)*dt;o.m.rotation.z=o.i===0?.5:o.i===1?.18:.2}}))
  }
  jobs(){
    this.edge=true;if(!this.w.mob)this.sideX=-(this.w.vw/2-18)/U;const A=this.anchors('.an'),z=.62;this.inn=V(A[0].x,A[0].y+.5,z);const R=this.you=new Run(A[0].x,A[0].y+.5,z);
    const D=A.map((a,i)=>{const y=a.y-a.h*.5,g=new T.Group(),b=new T.Mesh(this.box(a.w,.1,.95,.04),this.w.mat(C.por));b.castShadow=b.receiveShadow=true;g.add(b);g.position.set(a.x,y,.55);this.g.add(g);const o={g,v:0,s:0};R.hop(a.x+(i%2?.16:-.16)*a.w,y+.05+this.mr,z,i?undefined:.36,m=>{o.v-=(i%2?1:-1)*1.6;if(m.v%2===0)this.w.opt.note([12,7,4,0][i],.24)});return o});const l=A[A.length-1];this.w.mob?R.hop(l.x+.9,l.y-1.2,z):R.hop(l.x-1.05,l.y-1.05,z);this.out=R.p.clone();
    this.runs={a:R};this.gap=1.5;this.pick=()=>R;this.fx.push(dt=>D.forEach(o=>{o.v+=-o.s*150*dt;o.v*=Math.exp(-dt*5);o.s+=o.v*dt;o.g.rotation.z=o.s}))
  }
  /* ============ thirteen songs ============ */
  radio(){
    this.edge=true;const n=this.w.opt.songs.length,W=this.dw,w=W/n,base=-this.H+.35,z=.6;this.inn=V(-W/2+w/2,-.2,z);const R=this.you=new Run(-W/2+w/2,-.2,z),P=[];const h0=i=>this.H*(.36+.2*Math.sin(i*.62+.4));
    for(let i=0;i<n;i++){const g=new T.Group(),h=this.H+1.5,c=this.w.opt.songs[i],m=new T.Mesh(this.cyl(Math.min(.34,w*.3),1,48).translate(0,.5,0),new T.MeshStandardMaterial({color:this.w.dark?'#C6CAD3':C.por,roughness:.36,envMapIntensity:.42,emissive:C.blue,emissiveIntensity:0}));m.castShadow=m.receiveShadow=true;g.add(m);g.position.set(-W/2+w*(i+.5),base,z);m.scale.y=h0(i);this.g.add(g);const o={g,m,h:h0(i),b:h0(i),v:0,k:0,x:g.position.x};g.userData.hit=()=>{this.w.opt.play(i)};g.userData.name=i;this.hot.push(g);P.push(o);R.hop(o.x,base+o.b+this.mr+.01,z,i?.36:.4,m=>{o.k=1;if(!this.w.opt.level(0)&&m.v%2===0)this.w.opt.note([0,2,4,7,9,12,14,16,19,16,14,12,7][i],.2)})}
    this.part(this.box(W,.08,Math.min(1,w*1.1),.03),C.por,0,base-.02,z);
    R.hop(W/2-.05,base-.35,z);this.out=R.p.clone();this.runs={a:R};this.gap=1.44;this.pick=()=>R;this.P=P;this.lift=q=>{const u=clamp((q.x+W/2)/w-.5,0,n-1),i=u|0,j=Math.min(n-1,i+1),f=u-i;return mix(P[i].h-P[i].b,P[j].h-P[j].b,f)};
    this.fx.push((dt,t)=>{const cur=this.w.opt.cur();P.forEach((o,i)=>{const lv=this.w.opt.level(i),tg=lv===false?o.b:this.H*(.14+lv*.72);o.k*=Math.exp(-dt*7);o.v+=((tg-o.h)*190-o.v*17)*dt;o.h+=o.v*dt;o.m.scale.y=Math.max(.05,o.h-o.k*.05);{const mt=o.m.material;o.a=(o.a||0)+((cur===i?1:0)-(o.a||0))*(1-Math.exp(-dt*8));mt.color.set(this.w.dark?'#C6CAD3':C.por).lerp(this.w.col(C.blue),o.a);mt.emissiveIntensity=o.a*(this.w.dark?.7:.12)}o.g.position.z+=((cur===i?z+.35:z)-o.g.position.z)*(1-Math.exp(-dt*8))})})
  }
  /* ============ everyone who made it ============ */
  contact(){
    const W=this.dw,H=this.H,k=this.k,n=this.w.mob?80:150,B=this.B=[],r=this.w.mob?.42:.27;const mb=this.w.mob,px=mb?W*.33:W*.36,ph=mb?H*.36:H*.5,iy=mb?-4.3:-.1;this.inn=V(px,iy,.8);
    this.part(this.cyl(.6,ph,64),C.por,px,-H+ph/2,.85);this.part(this.cyl(.62,.05,64),C.brass,px,-H+ph+.02,.85);const R=this.you=new Run(px,iy,.8);R.hop(px,-H+ph+.08+this.mr*1.4,.85,.5);
    for(let i=0;i<n;i++)B.push({x:(Math.random()-.5)*W*.96,y:-H*Math.random()*.7,z:.35+Math.random()*1.1,vx:0,vy:0,vz:0,r:r*(.72+Math.random()*.55),c:i%9===4?'#D6A555':i%23===7?C.blue:'#DDE3EC',q:new T.Quaternion()});
    const hw=W/2+.2,q=V(0,0);this.sim=dt=>{const P=this.w.ptr,mx=(P.wx-this.g.position.x)/k,my=(P.wy-this.g.position.y)/k,mv=clamp(Math.hypot(P.vx,P.vy)*.03,0,1);
      for(const b of B){b.vy-=17*dt;b.vx*=.996;b.vz*=.99;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
      for(let it=0;it<3;it++){for(let i=0;i<n;i++){const a=B[i];for(let j=i+1;j<n;j++){const b=B[j],s=a.r+b.r,dx=b.x-a.x;if(dx>s||dx<-s)continue;const dy=b.y-a.y;if(dy>s||dy<-s)continue;const dz=b.z-a.z,d2=dx*dx+dy*dy+dz*dz;if(d2<s*s&&d2>1e-6){const d=Math.sqrt(d2),o=(s-d)/d*.5,ux=dx/d,uy=dy/d,uz=dz/d;a.x-=dx*o;a.y-=dy*o;a.z-=dz*o;b.x+=dx*o;b.y+=dy*o;b.z+=dz*o;const vn=(b.vx-a.vx)*ux+(b.vy-a.vy)*uy+(b.vz-a.vz)*uz;if(vn<0){const im=vn*.62;a.vx+=im*ux;a.vy+=im*uy;a.vz+=im*uz;b.vx-=im*ux;b.vy-=im*uy;b.vz-=im*uz}}}
          const e=.35;if(a.y<-H+a.r){a.y=-H+a.r;if(a.vy<0)a.vy*=-e;a.vx*=.97;a.vz*=.97}if(a.x<-hw+a.r){a.x=-hw+a.r;a.vx=Math.abs(a.vx)*e}if(a.x>hw-a.r){a.x=hw-a.r;a.vx=-Math.abs(a.vx)*e}if(a.z<.05+a.r){a.z=.05+a.r;a.vz=Math.abs(a.vz)*e}if(a.z>1.9-a.r){a.z=1.9-a.r;a.vz=-Math.abs(a.vz)*e}
          let dx=a.x-px,dz=a.z-.85,d=Math.hypot(dx,dz),s=.64+a.r;if(a.y<-H+ph&&d<s){d=d||.01;a.x+=dx/d*(s-d);a.z+=dz/d*(s-d);const vn=a.vx*dx/d+a.vz*dz/d;if(vn<0){a.vx-=vn*dx/d;a.vz-=vn*dz/d}}
          if(!it){dx=a.x-mx;const dy=a.y-my;d=Math.hypot(dx,dy);if(d<.75&&mv>.02){d=d||.01;const f=(.75-d)*mv*34;a.vx+=dx/d*f;a.vy+=dy/d*f+mv*2.4}}}}};
    this.kick=()=>{B.forEach(b=>{b.vy+=6+Math.random()*6;b.vx+=(Math.random()-.5)*6})};
    if(!this.w.reduce||1)for(let i=0;i<150;i++)this.sim(1/60);
    this.fx.push(dt=>{if(!this.w.reduce){const s=Math.min(2,Math.max(1,Math.round(dt*60)));for(let i=0;i<s;i++)this.sim(Math.min(dt/s,1/50))}for(const b of B){if(!this.w.reduce)World.spin(b.q,b.vx*dt,b.vy*dt*.3,0,b.r);q.set(b.x,b.y,b.z).multiplyScalar(k).add(this.g.position);this.w.put(q,b.r*k,b.c,b.q)}})
  }
}

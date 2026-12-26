// 3D-Darstellung mit three.js: Stadt, Wache, Fahrzeuge, Rauch, Licht
const col=(()=>{const m={};return h=>m[h]||(m[h]=new THREE.Color(h).convertSRGBToLinear())})();
class Geo{ // sammelt eingefärbte Flächen zu einem Netz
  constructor(){this.p=[];this.n=[];this.c=[]}
  tri(a,b,c,h){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1,k=col(h);
    for(const q of[a,b,c]){this.p.push(q[0],q[1],q[2]);this.n.push(x/l,y/l,z/l);this.c.push(k.r,k.g,k.b)}}
  quad(a,b,c,d,h){this.tri(a,b,c,h);this.tri(a,c,d,h)}
  rot(x,z,ang){const s=Math.sin(ang),c=Math.cos(ang);return(px,py,pz)=>[x+px*c+pz*s,py,z-px*s+pz*c]}
  box(x,y,z,w,h,d,k,top=k,ang=0){const T=this.rot(x,z,ang),a=-w/2,b=w/2,e=-d/2,f=d/2,t=y+h;
    this.quad(T(a,t,f),T(b,t,f),T(b,t,e),T(a,t,e),top);this.quad(T(a,y,f),T(b,y,f),T(b,t,f),T(a,t,f),k);this.quad(T(b,y,e),T(a,y,e),T(a,t,e),T(b,t,e),k);
    this.quad(T(b,y,f),T(b,y,e),T(b,t,e),T(b,t,f),k);this.quad(T(a,y,e),T(a,y,f),T(a,t,f),T(a,t,e),k);return this}
  wedge(x,y,z,w,h,d,front,k){ // Kasten mit schräger Front (+z)
    const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,g=f-front,t=y+h;
    this.quad([a,t,g],[b,t,g],[b,t,e],[a,t,e],k);this.quad([a,y,f],[b,y,f],[b,t,g],[a,t,g],k);this.quad([b,y,e],[a,y,e],[a,t,e],[b,t,e],k);
    this.quad([b,y,f],[b,y,e],[b,t,e],[b,t,g],k);this.quad([a,y,e],[a,y,f],[a,t,g],[a,t,e],k);return this}
  gable(x,y,z,w,h,d,k,wall,ang=0){const T=this.rot(x,z,ang),a=-w/2,b=w/2,e=-d/2,f=d/2,t=y+h;
    this.quad(T(a,y,f),T(b,y,f),T(b,t,0),T(a,t,0),k);this.quad(T(b,y,e),T(a,y,e),T(a,t,0),T(b,t,0),k);this.tri(T(b,y,f),T(b,y,e),T(b,t,0),wall);this.tri(T(a,y,e),T(a,y,f),T(a,t,0),wall);return this}
  cyl(x,y,z,r1,r2,h,n,k,top=k){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(r,q,yy)=>[x+Math.sin(q)*r,yy,z+Math.cos(q)*r];
      if(r2>0)this.quad(p(r1,a,y),p(r1,b,y),p(r2,b,y+h),p(r2,a,y+h),k);else this.tri(p(r1,a,y),p(r1,b,y),[x,y+h,z],k);
      if(r2>0)this.tri(p(r2,a,y+h),p(r2,b,y+h),[x,y+h,z],top)}return this}
  wheel(x,y,z,r,w,k='#1d1e21'){for(let i=0;i<8;i++){const a=i/8*6.2832,b=(i+1)/8*6.2832,p=(q,s)=>[x+s*w/2,y+Math.cos(q)*r,z+Math.sin(q)*r];
      this.quad(p(a,1),p(b,1),p(b,-1),p(a,-1),k);const s=x<0?-1:1,c=[x+s*(w/2+.02),y,z];s>0?this.tri(p(b,1),p(a,1),c,'#8d9196'):this.tri(p(a,-1),p(b,-1),c,'#8d9196')}return this}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return g}
}

const V={ready:0,cam:{x:0,z:0,yaw:.6,pitch:.78,d:150},goal:{x:0,z:0,yaw:.6,pitch:.78,d:150},follow:0,ox:0,oy:0,night:0,low:0};
const lam=o=>new THREE.MeshLambertMaterial({vertexColors:true,...o});
const LIVERY=[['Standard',null],['Tagesleuchtrot','#ff3b1f'],['Schneeweiß','#f4f4f0'],['Nachbarwehr','#e8b400']];

// ---------- Fahrzeugmodelle, Front zeigt nach +z ----------
function vehGeo(k,c){
  const g=new Geo(),L=[],o=VEH[k].org,gl='#22303a',Y='#f2e20c',W='#f4f4f0';
  const base=c||(o==='f'?'#c8141c':o==='m'?W:'#e9ecee'),band=o==='f'?W:o==='m'?'#e2231a':'#1d56b3';
  const bar=(y,z,w)=>L.push([-w/2,y,z],[w/2,y,z]);
  if(k==='rth'){
    g.box(0,.9,.3,1.7,1.6,3,base).wedge(0,.9,2.3,1.6,1.4,1.2,1,gl).box(0,1.7,-2.8,.5,.55,3.6,base).box(0,1.7,-4.6,.12,1.7,.8,band).box(0,1.2,.3,1.74,.4,2.6,band).box(0,2.5,0,.7,.5,1.6,'#b9bdc2')
     .box(-.8,.2,.3,.14,.14,3.4,'#44484d').box(.8,.2,.3,.14,.14,3.4,'#44484d').box(-.8,.3,1,.1,.7,.1,'#44484d').box(.8,.3,1,.1,.7,.1,'#44484d').box(-.8,.3,-.6,.1,.7,.1,'#44484d').box(.8,.3,-.6,.1,.7,.1,'#44484d');
    L.push([0,.8,0],[0,3,-4.6]);return[g,L]}
  if(['str','nef','zivil'].includes(k)){
    const b=k==='zivil'&&!c?'#3b4a57':base;
    g.box(0,.35,0,1.7,.62,3.7,b).wedge(0,.97,-.35,1.5,.62,2.3,.7,gl).box(0,1.56,-.6,1.36,.07,1.5,b).box(0,.6,1.87,1.3,.2,.06,'#fff6cf').box(0,.6,-1.87,1.4,.18,.06,'#b3141a');
    if(k!=='zivil')g.box(0,.55,0,1.74,.24,3.3,band).box(0,.79,0,1.73,.08,3.3,Y);
    for(const x of[-.78,.78])for(const z of[-1.15,1.15])g.wheel(x,.36,z,.36,.24);
    k==='zivil'?L.push([.4,1.66,-.1]):bar(1.66,-.45,.9);return[g,L]}
  if(['rtw','ktw','gru','elw','sek'].includes(k)){
    const big=k==='rtw'||k==='gru'||k==='sek',l=big?4.7:4.2,h=k==='rtw'?1.95:big?1.7:1.5,b=k==='sek'&&!c?'#26323d':base;
    g.box(0,.4,-.6,1.95,h,l-1.5,b).wedge(0,.4,l/2-.75,1.85,h*.78,1.5,.85,b).wedge(0,1,l/2-.62,1.6,h*.36,1.3,.72,gl).box(0,.5,l/2,1.5,.2,.08,'#fff6cf');
    if(k!=='sek')g.box(0,.85,-.6,1.99,.42,l-1.55,band).box(0,.7,-.6,1.99,.13,l-1.55,Y);
    if(k==='gru'||k==='elw')g.box(0,1.45,-.6,1.98,.42,l-2.1,gl);
    if(k==='rtw')g.box(0,1.5,.2,1.99,.4,.6,gl).box(-.99,1.42,-1.3,.05,.5,.16,'#e2231a').box(.99,1.42,-1.3,.05,.5,.16,'#e2231a').box(-.99,1.59,-1.3,.05,.16,.5,'#e2231a').box(.99,1.59,-1.3,.05,.16,.5,'#e2231a');
    if(k==='elw')g.box(0,.4+h,-1,1.3,.2,1.6,'#d5d8da').cyl(.6,.4+h,-1.8,.05,.05,1.4,5,'#44484d');
    if(k==='sek')g.box(0,1.25,-.8,1.99,.28,2.2,gl).box(0,.3,l/2+.1,1.9,.5,.2,'#14191e');
    for(const x of[-.88,.88])for(const z of[-1.35,1.35])g.wheel(x,.42,z,.42,.28);
    bar(.4+h*(k==='rtw'?1:.86)+.1,k==='rtw'?.75:l/2-1.7,1.2);if(big)L.push([-.75,.4+h+.08,-l/2+.35],[.75,.4+h+.08,-l/2+.35]);return[g,L]}
  // Großfahrzeuge
  const l=k==='dlk'?7:k==='rw'||k==='tlf'?6.2:5.9;
  g.box(0,.45,0,1.9,.4,l,'#2b2d31').box(0,.6,l/2-.8,2.05,1.9,1.6,base).box(0,1.45,l/2-.02,1.85,.8,.08,gl).box(0,1.5,l/2-.75,2.09,.7,.9,gl).box(0,.75,l/2+.04,1.7,.24,.06,'#fff6cf').box(0,.62,l/2+.03,2.05,.12,.08,W);
  for(const x of[-.92,.92])for(const z of[l/2-1.1,-l/2+1.2])g.wheel(x,.5,z,.5,.32);
  const bz=-.85,bl=l-1.8;
  if(k==='dlk'){g.box(0,.85,bz,2,.8,bl,base).box(0,1.05,bz,2.04,.22,bl,W).cyl(0,1.65,-l/2+1.3,.7,.6,.5,8,'#8d9196');
    for(const x of[-.42,.42]){g.box(x,2.75,.1,.1,.32,l+.2,'#c3c8cc')}for(let i=0;i<15;i++)g.box(0,2.8,-l/2+.3+i*.48,.8,.08,.1,'#dfe3e6');g.box(0,2.15,-l/2+1.3,.9,.6,.8,'#8d9196').box(0,2.45,l/2+.35,1.2,.7,.7,'#dfe3e6')}
  else if(k==='tlf'){g.box(0,.85,bz,2.05,1.55,bl,base).box(0,1.2,bz,2.09,.3,bl,W).box(0,1.08,bz,2.09,.12,bl,Y).box(0,2.4,.4,.5,.4,.5,'#44484d').box(0,2.65,.9,.2,.2,1.3,'#dfe3e6').box(0,1.2,-l/2,1.4,.8,.12,'#9aa0a5')}
  else if(k==='rw'){g.box(0,.85,bz-.1,2.05,1.5,bl-.3,base).box(0,1.2,bz-.1,2.09,.34,bl-.3,W).box(0,2.35,-1.6,.5,.5,1,'#f0b800').box(0,2.7,-.4,.32,.32,3.2,'#f0b800').box(0,1.55,bz-.1,2.09,.5,bl-1,'#b4b9bd')}
  else if(k==='gwg'){g.box(0,.85,bz,2.1,1.75,bl,base).box(0,1.15,bz,2.14,.3,bl,W).box(-1.07,1.6,bz,.05,.8,.8,'#ff8a00').box(1.07,1.6,bz,.05,.8,.8,'#ff8a00')}
  else{g.box(0,.85,bz,2.08,1.6,bl,base).box(0,1.1,bz,2.12,.26,bl,W).box(0,1,bz,2.12,.1,bl,Y).box(0,1.5,bz-.1,2.12,.75,bl-1.3,'#b4b9bd').box(.45,2.45,bz,.5,.12,bl-.3,'#dfe3e6').box(-.45,2.45,bz,.3,.2,bl-.8,'#9aa0a5')}
  bar(2.58,l/2-.7,1.3);L.push([-.8,2.55,-l/2+.3],[.8,2.55,-l/2+.3]);
  return[g,L]}

// ---------- Wachgebäude ----------
function facGeo(k,up=1){
  const g=new Geo(),d=FAC[k],w=d.w*CELL,h=d.h*CELL,x=w/2,z=h/2,R='#c8141c',W='#f3efe6',Gy='#8b9096',gl='#2a3a46';
  if(k==='park'){g.box(x,.02,z,5.2,.06,5.7,'#7c8087').box(.5,.05,z,.14,.06,5.4,'#fff').box(w-.5,.05,z,.14,.06,5.4,'#fff')}
  if(k==='garage'){g.box(x,.02,z,w-.2,.06,h-.2,'#6d7178');g.box(x,0,.5,w-.4,3.4,.5,W);for(const q of[.4,w/2,w-.4])g.box(q,0,z-.1,.4,3.4,5.2,W);g.box(x,3.4,z-.1,w-.2,.5,5.6,R,'#a5adb3').box(x,3,z+2.5,w-.4,.5,.3,W);for(const q of[3,9])g.box(q,3.9,2.4,2.2,.3,1.4,'#c9d6dd')}
  if(k==='wohn'){g.box(x,0,z-.3,w-1.2,5.6,4.6,'#ecd9b6','#a5adb3').box(x,5.6,z-.3,w-1,.35,4.8,R,'#a5adb3');for(let f=0;f<2;f++)for(let i=0;i<5;i++)g.box(1.8+i*2.1,1+f*2.6,z+2,1.2,1.3,.12,gl);g.box(x,0,z+2.05,1.4,2.3,.16,R)}
  if(k==='tank'){g.box(x,.02,z,5.6,.06,5.6,'#6d7178').box(x,3.2,z,5.4,.45,4.6,R,W).box(1.2,0,z,.3,3.2,.3,Gy).box(4.8,0,z,.3,3.2,.3,Gy).box(1.7,.1,z,.7,1.6,.9,'#f2e20c').box(4.3,.1,z,.7,1.6,.9,'#f2e20c')}
  if(k==='wasch'){g.box(x,.02,z,w-.2,.06,h-.2,'#6d7178').box(x,0,.6,w-.6,3.6,.5,'#dfe8ec').box(.6,0,z-.2,.5,3.6,5,'#dfe8ec').box(w-.6,0,z-.2,.5,3.6,5,'#dfe8ec').box(x,3.6,z-.2,w-.3,.45,5.4,'#2c86c7','#cfe2ec');for(const q of[2,4.2,7.8,10])g.cyl(q,.1,z,.5,.5,2.8,8,'#3b9ad9')}
  if(k==='werk'){g.box(x,0,z-.3,w-.8,4,4.8,'#c3c8c9','#8b9096').gable(x,4,z-.3,w-.6,1.3,5,'#7a8087','#c3c8c9');g.box(3.4,0,z+2.12,3.6,3,.16,Gy).box(8.6,0,z+2.12,3.6,3,.16,'#f0b800')}
  if(k==='zelle'){g.box(x,0,z-.3,5,4,4.4,'#cfd6da','#8b9096').box(x,1.2,z+1.95,5.04,.6,.1,'#1d56b3').box(x,0,z+1.96,1.3,2.3,.12,gl).box(x,4,z-.3,5.2,.3,4.6,'#1d56b3','#8b9096')}
  if(k==='schul'){g.box(x-1.5,0,z-.3,w-4,4.8,4.6,'#e7e2d6','#a5adb3').box(x-1.5,1.6,z+2.05,w-5,1.6,.12,gl).cyl(w-1.6,0,z,1.2,1,8.5,6,'#d9b08c','#8b9096').box(w-1.6,8.5,z,2.6,.4,2.6,R)}
  if(k==='heli'){g.cyl(x,.02,z,5.6,5.6,.25,20,'#6d7178','#7c8087').box(x-1.3,.28,z,.6,.04,4,W).box(x+1.3,.28,z,.6,.04,4,W).box(x,.28,z,2.2,.04,.6,W);for(let i=0;i<8;i++)g.box(x+Math.sin(i*.785)*5.2,.27,z+Math.cos(i*.785)*5.2,.4,.2,.4,'#f2e20c')}
  if(k==='leit'){const H=6+up*1.6;g.box(x,0,z-.6,w-1.4,H,h-3,W,'#a5adb3').box(x,H,z-.6,w-1,.5,h-2.6,R,'#8b9096');for(let y=1.2;y<H-1.4;y+=2.6)g.box(x,y,z-.6,w-1.3,1.4,h-2.9,gl);
    g.box(x,0,h-2,3,2.6,1.2,R).cyl(x+3,H+.5,3,.35,.08,9,5,'#b3141a').cyl(x-2.6,H+.5,z,1.3,1.3,.3,10,Gy).box(x+3,H+4,3,1.6,.2,.2,W).box(x+3,H+6,3,1.2,.2,.2,W)}
  return g}

// ---------- Aufbau ----------
function initView(canvas){
  const r=V.r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  r.outputEncoding=THREE.sRGBEncoding;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  V.s=new THREE.Scene();V.s.fog=new THREE.Fog(0xbfd9e6,220,760);V.s.background=new THREE.Color();
  V.c=new THREE.PerspectiveCamera(38,1,2,1400);
  V.hemi=new THREE.HemisphereLight(0xffffff,0x8a7f6a,.7);V.sun=new THREE.DirectionalLight(0xffffff,1);V.sun.castShadow=true;V.sun.shadow.mapSize.set(2048,2048);V.sun.shadow.bias=-.0006;V.sun.shadow.normalBias=.35;
  V.s.add(V.hemi,V.sun,V.sun.target);
  V.on1=new THREE.MeshBasicMaterial({color:0x3aa0ff,fog:false});V.off=new THREE.MeshLambertMaterial({color:0x1b4f9c});
  const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);V.tex=new THREE.CanvasTexture(cv);
  V.calm=matchMedia('(prefers-reduced-motion:reduce)').matches;V.vm={};V.vmesh=new Map();thumbs();size();
  addEventListener('resize',size)}
function size(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,V.low>1?1:V.low?1.4:2);V.r.setPixelRatio(dpr);V.r.setSize(w,h,false);V.c.aspect=w/h;V.w=w;V.h=h;V.c.updateProjectionMatrix()}
function thumbs(){ // kleine Bilder der Modelle für die Listen
  V.th={};const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1.6,.1,100),h=new THREE.HemisphereLight(0xffffff,0x9a9488,.85),d=new THREE.DirectionalLight(0xffffff,.8);d.position.set(5,9,7);s.add(h,d);
  V.r.setPixelRatio(1);V.r.setSize(240,150,false);V.r.setClearColor(0,0);
  const shot=(k,g,L,big)=>{const m=new THREE.Mesh(g.geo(),lam({side:2}));const b=new THREE.Box3().setFromObject(m),q=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()).length();s.add(m);const ls=(L||[]).map(p=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.5,.26,.36),new THREE.MeshBasicMaterial({color:0x2c7dff}));l.position.set(...p);s.add(l);return l});
    const D=z*(big?1.95:2);c.position.set(q.x+D*.72,q.y+D*(big?.62:.36),q.z+D*.62);c.lookAt(q);V.r.render(s,c);V.th[k]=V.r.domElement.toDataURL();s.remove(m,...ls);m.geometry.dispose()};
  for(const k in VEH)shot(k,...vehGeo(k));for(const k in FAC)shot(k,facGeo(k),0,1)}

function tree(g,x,z,s,r,y=.15){const c=r<.35?['#4d8a3c','#5fa048']:r<.7?['#3f7a3a','#4f9145']:r<.88?['#6f9c3a','#86b04a']:['#2f6648','#3b7a55'];
  if(r>.88){g.cyl(x,y,z,.22*s,.18*s,1*s,5,'#6b4a33').cyl(x,y+1*s,z,1.5*s,.0,2.6*s,6,c[0]).cyl(x,y+2.4*s,z,1.15*s,0,2.4*s,6,c[1])}
  else g.cyl(x,y,z,.24*s,.18*s,1.5*s,5,'#6b4a33').cyl(x,y+1.4*s,z,.9*s,1.75*s,1.1*s,7,c[0]).cyl(x,y+2.5*s,z,1.75*s,1.1*s,1.2*s,7,c[0],c[1]).cyl(x,y+3.7*s,z,1.1*s,.3*s,.7*s,7,c[1])}

function buildCity(){
  if(V.wrk){for(const[,o]of V.wrk)V.s.remove(o);V.wrk.clear()}
  if(V.city){V.s.remove(V.city);V.city.traverse(o=>o.geometry&&o.geometry.dispose())}
  for(const[,o]of V.vmesh)V.s.remove(o.g);V.vmesh.clear();
  const root=V.city=new THREE.Group();V.s.add(root);const{xs,ys,N,E,NX,NY,river}=C,R=rng(hash(C.name)+7);
  const ch={},cg=(x,z)=>{const k=Math.floor(x/110)+','+Math.floor(z/110);return ch[k]||(ch[k]=[new Geo(),new Geo()])};
  const F=new Geo(),x0=xs[0]-RW,x1=xs[NX]+RW,z0=ys[0]-RW,z1=ys[NY]+RW,r0=ys[river]+RW,r1=ys[river+1]-RW;
  const flat=(a,b,c,d,y,k)=>F.quad([a,y,d],[b,y,d],[b,y,c],[a,y,c],k);
  // Umland
  const far=620,gr=['#8fae5a','#a3b862','#c2b264','#7fa352','#b7c06e','#94b060'];
  for(const[a,b]of[[-far,r0],[r1,far]]){flat(-far,far,a,b,-.12,'#8fae5a');
    for(let x=-far;x<far;x+=62)for(let z=a;z<b-10;z+=48){const X=x+58,Z=Math.min(b-2,z+45);if(X>x0-6&&x<x1+6&&Z>z0-6&&z<z1+6)continue;flat(x,X,z,Z,-.06,gr[R()*6|0]);
      if(R()<.3)for(let n=0;n<16;n++)tree(cg(x,z)[0],x+R()*56,z+R()*Math.max(5,Z-z),.9+R()*.8,R(),-.06)}}
  for(let i=0;i<26;i++){const a=i/26*6.283,d=600+R()*80,h=34+R()*52;F.cyl(Math.cos(a)*d,-4,Math.sin(a)*d,120+R()*60,20,h,9,['#7c9c62','#6f9160','#88a56c'][i%3])}
  // Asphalt und Fluss
  const A='#5b5f66';flat(x0,x1,z0,r0,0,A);flat(x0,x1,r1,z1,0,A);
  for(const i of C.bridges)for(const s of[z0,z1]){flat(xs[i]-RW,xs[i]+RW,s===z0?-far:z1,s===z0?z0:far,-.02,A)}
  for(const j of[river,river+1])for(const s of[0,1])flat(s?x1:-far,s?far:x0,ys[j]-RW,ys[j]+RW,-.02,A);
  F.quad([-far,-2.6,r0+3],[far,-2.6,r0+3],[far,0,r0],[-far,0,r0],'#8fa860');F.quad([-far,0,r1],[far,0,r1],[far,-2.6,r1-3],[-far,-2.6,r1-3],'#8fa860');
  const water=new THREE.Mesh(new THREE.PlaneGeometry(far*2,r1-r0+4),V.wm=new THREE.MeshLambertMaterial({color:col('#4b9fc0'),transparent:true,opacity:.96}));water.rotation.x=-Math.PI/2;water.position.set(0,-1.7,(r0+r1)/2);water.receiveShadow=true;root.add(water);V.water=water;V.wh=r1-r0+4;V.flood=0;
  for(const i of C.bridges){const x=xs[i],L=r1-r0;F.box(x,-.9,(r0+r1)/2,RW*2+2,.92,L+1,'#b9b2a4',A);for(const s of[-1,1]){F.box(x+s*(RW+.6),0,(r0+r1)/2,.5,1,L,'#d9d2c4');for(let n=0;n<3;n++)F.box(x,-4,r0+L*(n+.5)/3,RW*2,3.2,1.4,'#a39c8e')}}
  for(const j of[river,river+1]){const z=j===river?r0-.3:r1+.3;let last=x0;for(const i of[...C.bridges].sort((a,b)=>a-b)){F.box((last+xs[i]-RW-1)/2,0,z,xs[i]-RW-1-last,.8,.3,'#d9d2c4');last=xs[i]+RW+1}F.box((last+x1)/2,0,z,x1-last,.8,.3,'#d9d2c4')}
  for(let n=0;n<4;n++){const x=x0+60+n*110+R()*30,z=(r0+r1)/2+(R()-.5)*12,g=cg(x,z)[0];g.box(x,-1.7,z,7,1,2.6,['#f3efe6','#c8141c','#2c6ea8','#e8b400'][n]).box(x-.8,-.7,z,3.4,1.2,1.8,'#f3efe6','#8d9196')}
  // Markierungen
  for(const k in E){const e=E[k],a=N[e.a],b=N[e.b];if(e.v){for(let z=a.z+7;z<b.z-6;z+=5)flat(a.x-.12,a.x+.12,z,z+2.4,.04,'#e9e9e4')}else for(let x=a.x+7;x<b.x-6;x+=5)flat(x,x+2.4,a.z-.12,a.z+.12,.04,'#e9e9e4');
    if(e.main)for(const[n,s]of[[a,1],[b,-1]])for(let q=-3;q<3.4;q+=1.3)e.v?flat(n.x+q-.35,n.x+q+.35,Math.min(n.z+s*4.6,n.z+s*6),Math.max(n.z+s*4.6,n.z+s*6),.05,'#e9e9e4'):flat(Math.min(n.x+s*4.6,n.x+s*6),Math.max(n.x+s*4.6,n.x+s*6),n.z+q-.35,n.z+q+.35,.05,'#e9e9e4')}
  // Blöcke
  const GRS='#86ad54',PAV='#d3cbbb';
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){if(j===river)continue;const a=xs[i]+RW,b=xs[i+1]-RW,c=ys[j]+RW,d=ys[j+1]-RW,k=C.blk[i+','+j],mx=(a+b)/2,mz=(c+d)/2;
    F.box(mx,0,mz,b-a,.18,d-c,'#aaa395',PAV);
    if(k==='wache'){F.box(mx,.1,mz,b-a-1.4,.1,d-c-1.4,'#8b8f94','#8b8f94');continue}
    const green=k==='park'||k==='feld'||k==='schule'||k==='klinik',dc=Math.hypot((i-5)/5,(j-4)/4),pave=k==='markt'||(!k&&dc<.42)||i>=NX-2&&!k||k==='stadion'||k==='werk'||k==='praesidium';
    F.box(mx,.12,mz,b-a-4,.12,d-c-4,pave?'#bdb6a8':GRS);
    if(k==='park'){F.cyl(mx,.2,mz,7,7,.08,18,'#d8cfbb','#58a8c6');for(const s of[-1,1]){F.box(mx+s*(b-a)/4,.2,mz,(b-a)/2-8,.07,1.6,'#d8cfbb');F.box(mx,.2,mz+s*(d-c)/4,1.6,.07,(d-c)/2-8,'#d8cfbb')}}
    if(k==='feld')for(let n=0;n<5;n++)F.box(mx,.2,c+5+n*(d-c-10)/4,b-a-10,.1,2,n%2?'#b7c06e':'#9a8250')}
  for(const e of C.gone){const a=N[e.a],b=N[e.b];e.v?F.box(a.x,.0,(a.z+b.z)/2,RW*2,.24,b.z-a.z-RW*2,GRS).box(a.x,.2,(a.z+b.z)/2,1.6,.08,b.z-a.z-RW*2,'#d8cfbb'):F.box((a.x+b.x)/2,0,a.z,b.x-a.x-RW*2,.24,RW*2,GRS).box((a.x+b.x)/2,.2,a.z,b.x-a.x-RW*2,.08,1.6,'#d8cfbb')}
  // Gebäude
  const dayW=['#3d5563','#48606c','#3a4e5e'],nite=['#ffd98a','#ffe9b8','#ffc96b','#fff1cf'];
  const win=(g,q,b,wd,ht,y,u,face,lit)=>{ // face 0:+z 1:-z 2:+x 3:-x
    const o=.05,p=(U,Y,O)=>face===0?[b.x+U,Y,b.z+b.d/2+O]:face===1?[b.x-U,Y,b.z-b.d/2-O]:face===2?[b.x+b.w/2+O,Y,b.z-U]:[b.x-b.w/2-O,Y,b.z+U];
    g.quad(p(u-wd/2,y,o),p(u+wd/2,y,o),p(u+wd/2,y+ht,o),p(u-wd/2,y+ht,o),dayW[R()*3|0]);if(R()<lit)q.quad(p(u-wd/2,y,o*2),p(u+wd/2,y,o*2),p(u+wd/2,y+ht,o*2),p(u-wd/2,y+ht,o*2),nite[R()*4|0])};
  const rows=(g,q,b,fl,y0,st=2.7,wd=1.3,ht=1.6,lit=.4,fh=3.1)=>{for(let f=0;f<fl;f++)for(let s=0;s<4;s++){const L=s<2?b.w:b.d,n=Math.max(1,Math.floor((L-1)/st));for(let i=0;i<n;i++)win(g,q,b,wd,ht,y0+f*fh,(i-(n-1)/2)*st,s,lit)}};
  for(const b of C.b){const[g,q]=cg(b.x,b.z);const f=b.south?0:1,zf=b.south?1:-1;
    if(b.k==='haus'){g.box(b.x,.2,b.z,b.w,b.h,b.d,b.col);const along=b.rot;g.gable(b.x,b.h+.2,b.z,(along?b.w:b.d)+.9,3,(along?b.d:b.w)+.9,b.roof,b.col,along?0:Math.PI/2);rows(g,q,b,b.fl,1.1,2.9,1.2,1.4,.45);g.box(b.x+b.w*.25,b.h+1.4,b.z-b.d*.15,.8,2.2,.8,'#8c5a44');g.box(b.x-b.w*.2,.2,b.z+zf*(b.d/2+.06),1.2,2.2,.12,'#6b3f2c')}
    else if(b.k==='wohn'||(b.k==='laden'&&b.roof)){g.box(b.x,.2,b.z,b.w,b.h,b.d,b.col);g.gable(b.x,b.h+.2,b.z,b.w+.02,3.6,b.d+.8,b.roof,b.col);b.k==='laden'?shop(g,q,b,f,zf):0;rows(g,q,b,b.fl-(b.k==='laden'?1:0),b.k==='laden'?4.6:1.3);if(b.k==='wohn')g.box(b.x,.2,b.z+zf*(b.d/2+.08),1.5,2.4,.16,'#5b4636')}
    else if(b.k==='laden'||b.k==='buero'||b.k==='turm'){g.box(b.x,.2,b.z,b.w,b.h,b.d,b.col,'#9aa0a2');g.box(b.x,b.h+.2,b.z,b.w+.3,.5,b.d+.3,'#e6e1d6','#a7acae');
      if(b.k==='laden')shop(g,q,b,f,zf);else g.box(b.x,.2,b.z+zf*(b.d/2+.4),3.4,2.8,.9,'#3a4e5e','#e6e1d6');
      if(b.glass&&b.k!=='laden')for(let n=0;n<b.fl;n++)for(let s=0;s<4;s++){const L=(s<2?b.w:b.d)-1.2,p=Math.max(1,Math.round(L/4));for(let i=0;i<p;i++)win(g,q,b,L/p-.25,1.9,1+n*3.1,(i-(p-1)/2)*L/p,s,.42)}
      else rows(g,q,b,b.fl-1,4.6,2.6,1.5,1.7,.45);
      g.box(b.x+b.w*.18,b.h+.7,b.z-b.d*.1,3,1.4,2.4,'#b9bdbf').box(b.x-b.w*.22,b.h+.7,b.z+b.d*.15,1.8,.9,1.8,'#cfd3d5');if(b.k==='turm')g.cyl(b.x,b.h+.7,b.z,.22,.06,9,5,'#c8141c')}
    else if(b.k==='industrie'&&!b.sp){g.box(b.x,.2,b.z,b.w,b.h,b.d,b.col,'#a7acae');if(b.saw){const n=Math.floor(b.w/5);for(let i=0;i<n;i++){const X=b.x-b.w/2+(i+.5)*b.w/n;g.gable(X,b.h+.2,b.z,b.d,1.8,b.w/n,'#8fa3ad','#c9d6dd',Math.PI/2)}}else g.box(b.x,b.h+.2,b.z,b.w*.5,1,b.d*.5,'#b9bdbf');
      g.box(b.x-b.w*.2,.2,b.z+zf*(b.d/2+.05),4,3.6,.16,'#6f7a80').box(b.x+b.w*.25,.2,b.z+zf*(b.d/2+.05),3,2.6,.16,'#6f7a80');win(g,q,b,b.w*.7,1,b.h-1.8,0,f,.8)}
    else special(g,q,b,win,rows)}
  for(const[x,z,s,r]of C.trees)tree(cg(x,z)[0],x,z,s,r);
  // Zaun der Wache
  const fe=(x,z,w,d)=>F.box(x,.2,z,w,1.3,d,'#c8141c').box(x,1.05,z,w+.02,.3,d+.02,'#f4f4f0');
  for(const B of C.bases){const bw=B.gc*CELL,bh=B.gr*CELL,l=B.gcol*CELL,r=bw-l-CELL;fe(B.cx,B.z0-.5,bw+1.2,.18);fe(B.x0-.5,B.cz,.18,bh+1);fe(B.x0+bw+.5,B.cz,.18,bh+1);if(l>1)fe(B.x0+l/2-.4,B.gz+.5,l-.4,.18);if(r>1)fe(B.x0+bw-r/2+.4,B.gz+.5,r-.4,.18);
    flat(B.gx-2.9,B.gx+2.9,B.gz-.5,ys[B.j+1]-RW+.6,.21,'#6d7178')}
  const mat=V.mat=lam();const ground=new THREE.Mesh(F.geo(),mat);ground.receiveShadow=true;root.add(ground);
  V.lit=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0});
  for(const k in ch){const[a,b]=ch[k];const m=new THREE.Mesh(a.geo(),mat);m.castShadow=m.receiveShadow=true;root.add(m);if(b.p.length)root.add(new THREE.Mesh(b.geo(),V.lit))}
  // Laternenlicht
  const pts=[];for(const k in E){const e=E[k],a=N[e.a],b=N[e.b];for(const t of e.main?[.05,.35,.65,.95]:[.1,.6]){pts.push([a.x+(b.x-a.x)*t+(e.v?3:0),a.z+(b.z-a.z)*t+(e.v?0:3)])}}
  V.lm=new THREE.MeshBasicMaterial({map:V.tex,color:0xffb45c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  const pg=new THREE.PlaneGeometry(17,17);pg.rotateX(-Math.PI/2);const L=new THREE.InstancedMesh(pg,V.lm,pts.length),M4=new THREE.Matrix4();pts.forEach((p,i)=>L.setMatrixAt(i,M4.makeTranslation(p[0],.3,p[1])));L.frustumCulled=false;root.add(L);
  V.baseG=new THREE.Group();root.add(V.baseG);buildBase();
  traffic(root);fxInit(root);V.ready=1}
function shop(g,q,b,f,zf){const c=['#c8443a','#2f7f6f','#e0a21f','#3d6fae','#8a4f7d'][hash(b.addr)%5];g.box(b.x,3,b.z+zf*(b.d/2+.7),b.w-1,.25,1.4,c).box(b.x,.9,b.z+zf*(b.d/2+.06),b.w-1.4,1.9,.12,'#34495a').box(b.x,3.4,b.z+zf*(b.d/2+.1),b.w*.6,.8,.2,'#f3efe6');
  const z=b.z+zf*(b.d/2+.16),a=b.x-b.w/2+.9,e=b.x+b.w/2-.9,l=zf>0?[a,e]:[e,a];q.quad([l[0],1,z],[l[1],1,z],[l[1],2.7,z],[l[0],2.7,z],'#ffe2a0')}
function special(g,q,b,win,rows){const{x,z,w,d}=b,W='#f3efe6';
  if(b.k==='klinik'){for(const[ox,oz,ww,dd,h]of[[-w*.22,-d*.12,w*.5,d*.6,18],[w*.2,-d*.22,w*.4,d*.4,12],[-w*.1,d*.28,w*.4,d*.2,5]]){const o={x:x+ox,z:z+oz,w:ww,d:dd};g.box(o.x,.2,o.z,ww,h,dd,W,'#b9bdbf').box(o.x,h+.2,o.z,ww+.3,.5,dd+.3,'#d9e2e6','#b9bdbf');rows(g,q,o,Math.floor(h/3.1),1.2,2.7,1.6,1.6,.6)}
    const o=x-w*.22,p=z-d*.12+d*.3+.12;g.box(o,13,p,1.3,4.4,.24,'#e2231a').box(o,14.5,p,4.4,1.3,.24,'#e2231a');g.cyl(x+w*.34,.2,z+d*.3,5,5,.4,18,'#8b8f94','#7c8087').box(x+w*.34-1.2,.62,z+d*.3,.6,.04,3.6,W).box(x+w*.34+1.2,.62,z+d*.3,.6,.04,3.6,W).box(x+w*.34,.62,z+d*.3,2,.04,.6,W);b.h=18}
  else if(b.k==='praesidium'){const o={x,z:z-d*.1,w:w*.8,d:d*.6};g.box(o.x,.2,o.z,o.w,12.6,o.d,'#dcd6c8','#a7acae').box(o.x,4.3,o.z,o.w+.2,.8,o.d+.2,'#1d56b3').box(o.x,12.8,o.z,o.w+.4,.6,o.d+.4,'#1d56b3','#a7acae');rows(g,q,o,4,1.2,2.7,1.5,1.7,.55);g.box(x,.2,o.z+o.d/2+1,5,3.4,2,'#1d56b3').cyl(x+w*.28,13.4,o.z,.3,.08,10,5,'#8d9196');b.h=13}
  else if(b.k==='schule'){for(const[ox,oz,ww,dd]of[[0,-d*.28,w*.92,d*.32],[-w*.33,d*.14,w*.26,d*.5]]){const o={x:x+ox,z:z+oz,w:ww,d:dd};g.box(o.x,.2,o.z,ww,9.5,dd,'#e6b26b').box(o.x,0,o.z,ww+.1,1,dd+.1,'#a8452f').gable(o.x,9.7,o.z,ww>dd?ww+.6:dd+.6,3,ww>dd?dd+.8:ww+.8,'#a8452f','#e6b26b',ww>dd?0:Math.PI/2);rows(g,q,o,3,1.4,3,1.8,1.7,.12)}
    g.box(x+w*.18,.24,z+d*.22,w*.45,.06,d*.36,'#c0674a').box(x+w*.18,.31,z+d*.22,.2,.02,d*.36,W).box(x+w*.18,.31,z+d*.22,w*.45,.02,.2,W);b.h=10}
  else if(b.k==='kirche'){const X=x-w*.2;g.box(X,.2,z,18,8,9,'#e8dcc2').gable(X,8.2,z,18.6,6,10,'#5c7f78','#e8dcc2').box(X-10,.2,z,6,19,6,'#e8dcc2').cyl(X-10,19.2,z,4.4,0,13,4,'#4c8a7c').box(X-10,14.5,z+3.02,2.4,2.4,.1,'#f4f4f0').box(X-10,15.6,z+3.1,.2,.9,.06,'#1d1e21');for(let i=0;i<4;i++)win(g,q,{x:X,z,w:18,d:9},1.2,4,2.4,-6+i*4,0,.9),win(g,q,{x:X,z,w:18,d:9},1.2,4,2.4,-6+i*4,1,.9);
    const c=['#c8443a','#e0a21f','#2f7f6f','#3d6fae'];for(let i=0;i<8;i++){const a=x+w*.18+(i%4)*3.6-3,b2=z-4+(i>>2)*7;g.box(a,.2,b2,2.4,1,1.6,'#a67c52');g.box(a,2.3,b2,2.8,.3,2.4,c[i%4]).box(a-1.2,.2,b2-1,.12,2.1,.12,W).box(a+1.2,.2,b2+1,.12,2.1,.12,W)}
    g.cyl(x+w*.42,.2,z+d*.3,2.4,2.4,.7,10,'#cfc7b6','#58a8c6');b.h=14}
  else if(b.k==='stadion'){const n=26;for(let i=0;i<n;i++){const a=i/n*6.2832,a2=(i+1)/n*6.2832,p=(t,k,y)=>[x+Math.sin(t)*w*.5*k,y,z+Math.cos(t)*d*.5*k];g.quad(p(a,1,.2),p(a2,1,.2),p(a2,1,8),p(a,1,8),i%2?'#e6e1d6':'#d5cfc2');g.quad(p(a2,.62,1),p(a,.62,1),p(a,1,8),p(a2,1,8),i%3?'#c8141c':'#f3efe6')}
    g.box(x,.24,z,w*.52,.06,d*.46,'#5fa048').box(x,.32,z,.25,.02,d*.46,W);for(const s of[-1,1])for(const t of[-1,1])g.cyl(x+s*w*.44,0,z+t*d*.44,.4,.25,17,5,'#8d9196').box(x+s*w*.44,17,z+t*d*.44,3,1.6,.6,'#fff6cf');b.h=8}
  else if(b.k==='industrie'){g.box(x-w*.2,.2,z-d*.15,w*.5,9,d*.5,'#b7c4cc','#8b9096');for(const t of[0,1,2])g.cyl(x+w*.2+(t%2)*7,.2,z-d*.25+t*7,3.2,3.2,8,12,'#e6e1d6','#cfd3d5');for(const t of[0,1])g.cyl(x-w*.3+t*6,9.2,z-d*.2,1.3,.9,15,9,t?'#c8141c':'#e6e1d6').cyl(x-w*.3+t*6,24.2,z-d*.2,.95,.9,2,9,'#c8141c');g.box(x,6,z+d*.16,w*.6,.6,.6,'#e8b400');b.h=9}}

function buildBase(){const g=new Geo(),B=C.base;
  for(let i=0;i<GC;i++)for(let j=0;j<GR;j++)if(!unlocked(i))g.box(B.x0+(i+.5)*CELL,.18,B.z0+(j+.5)*CELL,CELL,.08,CELL,(i+j)%2?'#a39a74':'#998f6a');
  for(let i=0;i<GC;i++)if(!unlocked(i)&&i%2===0)for(let j=0;j<GR;j+=2)tree(g,B.x0+(i+.6)*CELL,B.z0+(j+.5)*CELL,.55,.95,.2);
  for(const f of G.fac){const Q=C.bases[f.b],h=facGeo(f.k,f.up),ox=Q.x0+f.x*CELL,oz=Q.z0+f.z*CELL;for(let i=0;i<h.p.length;i+=3){g.p.push(h.p[i]+ox,h.p[i+1]+.2,h.p[i+2]+oz)}for(const v of h.n)g.n.push(v);for(const v of h.c)g.c.push(v)}
  for(const c of[...V.baseG.children]){V.baseG.remove(c);c.geometry&&c.geometry.dispose()}
  const m=new THREE.Mesh(g.geo(),V.mat);m.castShadow=m.receiveShadow=true;V.baseG.add(m)}
function ghost(k,x,z,ok,b=0){ // Bauvorschau
  if(V.gh){V.s.remove(V.gh);V.gh.traverse(o=>o.geometry&&o.geometry.dispose());V.gh=null}
  if(!k)return;const d=FAC[k],w=d.w*CELL,h=d.h*CELL,B=C.bases[b],g=V.gh=new THREE.Group();
  const m=new THREE.Mesh(facGeo(k).geo(),lam({transparent:true,opacity:.75}));m.position.set(B.x0+x*CELL,.35,B.z0+z*CELL);
  const p=new THREE.Mesh(new THREE.BoxGeometry(w,.3,h),new THREE.MeshBasicMaterial({color:ok?0x5fd04a:0xe8322a,transparent:true,opacity:.6}));p.position.set(B.x0+x*CELL+w/2,.35,B.z0+z*CELL+h/2);g.add(m,p);V.s.add(g)}
function grid(onoff,bi=0){if(V.gr){V.s.remove(V.gr);V.gr=null}if(!onoff)return;const p=[],B=C.bases[bi],a=bi?0:2-G.cols,b=bi?B.gc:7+G.cols;for(let i=a;i<=b;i++)p.push(B.x0+i*CELL,.36,B.z0,B.x0+i*CELL,.36,B.gz);for(let j=0;j<=B.gr;j++)p.push(B.x0+a*CELL,.36,B.z0+j*CELL,B.x0+b*CELL,.36,B.z0+j*CELL);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));V.gr=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xf2e20c}));V.s.add(V.gr)}

// ---------- Verkehr und Passanten ----------
const D=new THREE.Object3D(),TC=new THREE.Color();
function traffic(root){
  const g=new Geo();g.box(0,.32,0,1.6,.6,3.4,'#ffffff').wedge(0,.92,-.2,1.42,.58,2.1,.6,'#26323c').box(0,1.48,-.4,1.3,.06,1.3,'#ffffff').box(0,.55,1.71,1.2,.18,.05,'#fff6cf').box(0,.55,-1.71,1.3,.16,.05,'#b3141a');for(const x of[-.72,.72])for(const z of[-1.05,1.05])g.wheel(x,.34,z,.34,.22);
  const n=V.nc=innerWidth<700?44:76,cs=['#d9dcde','#32383d','#8c2f2a','#2f5a86','#c9b48a','#5d6b53','#f3f3ef','#8d9196','#b86b2c'];
  const m=V.carM=new THREE.InstancedMesh(g.geo(),lam(),n);m.castShadow=true;m.frustumCulled=false;V.cars=[];const ks=Object.keys(C.E);
  for(let i=0;i<n;i++){const e=C.E[ks[Math.random()*ks.length|0]],f=Math.random()<.5;V.cars.push({a:f?e.a:e.b,b:f?e.b:e.a,s:rnd(5,e.len-5),v:rnd(6,9),l:1.9,x:0,z:0,r:null});m.setColorAt(i,TC.copy(col(cs[i%cs.length])))}
  root.add(m);
  V.pb=new THREE.InstancedMesh(new THREE.BoxGeometry(.55,1.05,.4),new THREE.MeshLambertMaterial(),170);V.ph=new THREE.InstancedMesh(new THREE.BoxGeometry(.36,.36,.36),new THREE.MeshLambertMaterial(),170);
  for(const q of[V.pb,V.ph]){q.frustumCulled=false;q.castShadow=true;root.add(q)}
  V.ped=[];const pc=['#b8443a','#355d7c','#d9a441','#56774f','#6b5b7b','#e6e1d6','#2f3a42'];for(let i=0;i<80;i++){let bi,bj;do{bi=Math.random()*C.NX|0;bj=Math.random()*C.NY|0}while(bj===C.river);V.ped.push({i:bi,j:bj,s:Math.random(),v:rnd(.9,1.5)*(Math.random()<.5?-1:1),c:pc[i%pc.length]})}}
function moveCars(dt){
  const busy=new Set([...MI.map(m=>C.ek(m.loc.a,m.loc.b)),...C.blocked]),em=[...G.veh,...EXT].filter(v=>(v.st==='out'||v.st==='trans')&&!VEH[v.k].fly),occ={};
  for(const c of V.cars){const k=c.a+'>'+c.b;(occ[k]||(occ[k]=[])).push(c)}
  V.cars.forEach((c,i)=>{const e=C.E[C.ek(c.a,c.b)],a=C.N[c.a],b=C.N[c.b],ux=(b.x-a.x)/e.len,uz=(b.z-a.z)/e.len;
    let near=false;for(const v of em)if(Math.abs(v.x-c.x)+Math.abs(v.z-c.z)<24)near=true;
    let sp=near?1.6:c.v;for(const o of occ[c.a+'>'+c.b])if(o!==c&&o.s>c.s&&o.s-c.s<5.2)sp=0;
    c.l+=((near?3.3:1.9)-c.l)*Math.min(1,dt*4);c.s+=sp*dt;
    if(c.s>e.len-3){const op=C.N[c.b].e.filter(q=>q[0]!==c.a&&!busy.has(C.ek(c.b,q[0]))),n=op.length?op[Math.random()*op.length|0][0]:c.a;c.a=c.b;c.b=n;c.s=3}
    const x=a.x+ux*c.s-uz*c.l,z=a.z+uz*c.s+ux*c.l;if(c.a===+a.i+a.j*(C.NX+1)){c.x+=(x-c.x)*Math.min(1,dt*6+(c.r===null?1:0));c.z+=(z-c.z)*Math.min(1,dt*6+(c.r===null?1:0));const t=Math.atan2(ux,uz);if(c.r===null)c.r=t;let d=((t-c.r+Math.PI)%(6.2832)+6.2832)%6.2832-Math.PI;c.r+=d*Math.min(1,dt*7)}
    D.position.set(c.x,0,c.z);D.rotation.set(0,c.r||0,0);D.scale.setScalar(1);D.updateMatrix();V.carM.setMatrixAt(i,D.matrix)});
  V.carM.instanceMatrix.needsUpdate=true}
function people(dt,t){let n=0;const put=(x,z,a,c,bob,y=0)=>{if(n>=170)return;D.rotation.set(0,a,0);D.scale.setScalar(1);D.position.set(x,.95+bob+y,z);D.updateMatrix();V.pb.setMatrixAt(n,D.matrix);V.pb.setColorAt(n,TC.copy(col(c)));D.position.y=1.68+bob+y;D.updateMatrix();V.ph.setMatrixAt(n,D.matrix);n++};
  const lim=V.night>.6?30:80;for(let i=0;i<lim;i++){const p=V.ped[i],w=C.xs[p.i+1]-C.xs[p.i]-2*RW-2,d=C.ys[p.j+1]-C.ys[p.j]-2*RW-2,L=2*(w+d);p.s=(p.s+p.v*dt/L+1)%1;let s=p.s*L,x=C.xs[p.i]+RW+1,z=C.ys[p.j]+RW+1,a;
    if(s<w){x+=s;a=Math.PI/2}else if(s<w+d){x+=w;z+=s-w;a=0}else if(s<2*w+d){x+=w-(s-w-d);z+=d;a=-Math.PI/2}else{z+=d-(s-2*w-d);a=Math.PI}put(x,z,p.v<0?a+Math.PI:a,p.c,Math.abs(Math.sin(t*8+i))*.08)}
  const uc={f:'#2b2f36',m:'#e2231a',p:'#23467c'};
  for(const v of[...G.veh,...EXT])if(v.st==='scene'){const m=MI.find(m=>m.id===v.mi);if(!m)continue;const q=Math.min(4,VEH[v.k].crew);const dx=m.x-v.x,dz=m.z-v.z,L=Math.hypot(dx,dz)||1,reach=m.b?Math.max(3,L-Math.max(m.b.w,m.b.d)*.5-1.5):Math.min(4.5,L);
    for(let i=0;i<q;i++){const f=.5+.5*Math.sin(t*.55+i*1.9+v.id),r=2.6+f*Math.max(0,reach-2.6),o=(i-(q-1)/2)*1.3,x=v.x+dx/L*r-dz/L*o,z=v.z+dz/L*r+dx/L*o;put(x,z,Math.atan2(dx,dz),uc[VEH[v.k].org],v.job?Math.abs(Math.sin(t*7+i*2))*.12:0,.05)}}
  for(const q of[V.pb,V.ph]){q.count=n;q.instanceMatrix.needsUpdate=true}if(V.pb.instanceColor)V.pb.instanceColor.needsUpdate=true}

// ---------- Rauch, Feuer, Wasser, Regen ----------
function fxInit(root){const ico=new THREE.IcosahedronGeometry(1,0);
  const mk=(n,mat,geo=ico)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.setColorAt(0,TC.set(0xffffff));m.count=0;root.add(m);return{m,n,p:[]}};
  V.fx={smoke:mk(320,new THREE.MeshLambertMaterial({transparent:true,opacity:.62,depthWrite:false})),fire:mk(220,new THREE.MeshBasicMaterial({fog:false})),jet:mk(300,new THREE.MeshBasicMaterial({color:0xd8f1ff}),new THREE.BoxGeometry(.35,.35,.35))};
  const n=900,p=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rnd(-70,70),y=rnd(0,70),z=rnd(-70,70);p.set([x,y,z,x+.25,y+2.4,z+.1],i*6)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));V.rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xcfe4f0,transparent:true,opacity:0}));V.rain.frustumCulled=false;root.add(V.rain);
  V.wrk=new Map()}
const emit=(k,o)=>{const f=V.fx[k];if(f.p.length<f.n)f.p.push({t:0,...o})};
function effects(dt,t){
  for(const m of MI){const o=m.tasks.filter(q=>q.cap==='loesch'),rest=o.length?clamp(o.reduce((s,q)=>s+q.need-q.done,0)/o.reduce((s,q)=>s+q.n0,0),0,1.6):0,fx=m.def.fx,s=m.def.s||1;
    const w=m.b&&m.b.sp!=='park'?Math.min(m.b.w,14)*.4:1.2,d=m.b&&m.b.sp!=='park'?Math.min(m.b.d,10)*.35:1.2,top=m.def.id==='muell'?1:m.b?m.h+1.5:.9;
    let bx=m.x,bz=m.z;if(m.def.id==='muell'&&m.b){bz=m.z+(m.b.south?1:-1)*(m.b.d/2+1.4)}m.fy=top;m.fx_=bx;m.fz=bz;
    if(m.fire&&rest>.02){const r=dt*(6+16*s)*Math.min(1,rest+.2),ww=m.def.id==='park'?9:w,dd=m.def.id==='park'?7:d,ty=m.def.id==='park'?.4:top;
      for(let i=Math.random()<r%1?-1:0;i<Math.floor(r);i++){emit('fire',{x:bx+rnd(-ww,ww),y:ty-1+rnd(0,.6),z:bz+rnd(-dd,dd),vy:rnd(3,6),l:rnd(.5,1),s:rnd(.6,1.5)*Math.sqrt(s)*Math.min(1.1,.45+rest)});
        if(Math.random()<.5)emit('smoke',{x:bx+rnd(-ww,ww),y:ty+1,z:bz+rnd(-dd,dd),vy:rnd(4,7),vx:1.6,l:rnd(3,5.5),s:rnd(1,2)*Math.sqrt(s),c:rnd(.12,.3)})}}
    else if(m.fire&&Math.random()<dt*5)emit('smoke',{x:bx+rnd(-w,w),y:top,z:bz+rnd(-d,d),vy:3,vx:1,l:3,s:rnd(.6,1.2),c:.75});
    if((fx==='gas'||fx==='crash'||fx==='dust')&&(m.prog||0)<.9&&Math.random()<dt*(fx==='gas'?11:4))emit('smoke',{x:bx+rnd(-w,w)*1.3,y:fx==='gas'&&m.b?rnd(1,m.h):1.2,z:bz+rnd(-d,d)*1.6,vy:fx==='gas'?1:2.6,vx:fx==='gas'?2.2:.8,l:4,s:rnd(.8,1.7),c:fx==='gas'?-1:fx==='dust'?.6:.35});
    if(m.fire&&rest>.02)for(const v of here(m))if(v.job&&v.job.cap==='loesch'){const k=dt*(v.k==='tlf'?46:26);for(let i=Math.random()<k%1?-1:0;i<Math.floor(k);i++){const T=.95,ty=m.def.id==='park'?.5:Math.min(top,v.k==='dlk'||v.k==='tlf'?99:20),sx=v.x+rnd(-.2,.2),sy=v.k==='dlk'?9:2.6,sz=v.z,ex=bx+rnd(-1,1),ez=bz+rnd(-1,1);emit('jet',{x:sx,y:sy,z:sz,vx:(ex-sx)/T,vz:(ez-sz)/T,vy:(ty-sy)/T+9*T,g:18,l:T,s:rnd(.6,1.1)})}}
    props(m)}
  for(const[id,o]of V.wrk)if(!MI.some(m=>m.id===id)){V.s.remove(o);V.wrk.delete(id)}
  for(const k in V.fx){const f=V.fx[k];let n=0;f.p=f.p.filter(p=>{p.t+=dt;if(p.t>p.l)return false;const q=p.t/p.l;p.x+=(p.vx||0)*dt;p.z+=(p.vz||0)*dt;if(p.g)p.vy-=p.g*dt;p.y+=p.vy*dt;
      const s=k==='smoke'?p.s*(.6+2.3*q)*(q>.8?(1-q)*5:1):k==='fire'?p.s*(1-q*.85):p.s;D.position.set(p.x,p.y,p.z);D.rotation.set(p.t*1.5,p.x,0);D.scale.setScalar(Math.max(.01,s));D.updateMatrix();f.m.setMatrixAt(n,D.matrix);
      if(k==='fire')f.m.setColorAt(n,q<.3?TC.set('#ffe27a'):q<.65?TC.set('#ff9a2b'):TC.set('#e8431c'));else if(k==='smoke')p.c<0?f.m.setColorAt(n,TC.setRGB(.72,.68,.2)):f.m.setColorAt(n,TC.setScalar(p.c+q*.25));else f.m.setColorAt(n,TC.set(0xffffff));n++;return true});
    f.m.count=n;f.m.instanceMatrix.needsUpdate=true;if(f.m.instanceColor)f.m.instanceColor.needsUpdate=true}
  // Großlage: Hochwasser, Stromausfall, Sturm
  const gk=glOn()?G.gl.k:'',ap=(a,b,s)=>a+(b-a)*Math.min(1,dt*s);V.flood=ap(V.flood||0,gk==='flut'?1:0,.35);V.dark=ap(V.dark||0,gk==='strom'?1:0,3);V.storm=ap(V.storm||0,gk==='sturm'?1:0,.6);
  V.water.position.y=-1.7+1.86*V.flood;V.water.scale.y=1+(2*(2*RW+1)/V.wh)*V.flood;V.wm.opacity=.96-.12*V.flood;
  V.fl=Math.max(0,(V.fl||0)-dt*3);if(V.storm>.6&&!V.calm&&V.fl<=0&&Math.random()<dt*.11)V.fl=1;
  if(gk==='sturm'&&Math.random()<dt*14)emit('smoke',{x:V.cam.x+rnd(-60,20),y:rnd(1,9),z:V.cam.z+rnd(-45,45),vx:rnd(17,26),vy:rnd(-1,2),l:rnd(1.4,2.4),s:rnd(.12,.3),c:.24});
  const bk=[...C.blocked].filter(k=>!MI.some(m=>m.blk===k)).join();if(bk!==V.bk){V.bk=bk;if(V.bar){V.bar.parent&&V.bar.parent.remove(V.bar);V.bar.geometry.dispose();V.bar=null}
    if(bk){const g=new Geo();for(const k of bk.split(',')){const e=C.E[k],a=C.N[e.a],b=C.N[e.b];for(const z of[Math.min(a.z,b.z)-1,Math.max(a.z,b.z)+1])for(let i=0;i<6;i++)g.box(a.x-3.3+i*1.32,.9,z,1.32,.6,.25,i%2?'#f4f4f0':'#c8141c').box(a.x-3.3+i*1.32,.05,z,.16,.9,.16,'#44484d')}V.bar=new THREE.Mesh(g.geo(),V.mat);V.bar.castShadow=true;V.city.add(V.bar)}}
  V.rain.rotation.z=-.32*V.storm;V.rain.material.opacity=Math.min(.75,G.rain*(.42+.25*V.storm));V.rain.visible=G.rain>.03;if(V.rain.visible){V.rain.position.set(V.cam.x,-(t*95%22),V.cam.z);const s=Math.max(1,V.cam.d/110);V.rain.scale.set(s,s,s)}}
function props(m){ // Requisiten an der Einsatzstelle
  if(V.wrk.has(m.id))return;const g=new Geo(),fx=m.def.fx,id=m.def.id,h=C.N[m.loc.a].j===C.N[m.loc.b].j;const o=new THREE.Group();
  const car=(x,z,c,a,tip)=>{const q=new Geo();q.box(0,.32,0,1.6,.6,3.4,c).wedge(0,.92,-.2,1.42,.58,2.1,.6,'#26323c').box(0,1.48,-.4,1.3,.06,1.3,c);for(const X of[-.72,.72])for(const Z of[-1.05,1.05])q.wheel(X,.34,Z,.34,.22);const w=new THREE.Mesh(q.geo(),V.mat);w.position.set(x,tip?.8:0,z);w.rotation.set(0,a,tip||0);w.castShadow=true;o.add(w)};
  if(id==='pkw')car(0,0,'#5a3a30',h?1.6:.1);
  if(id==='auff'){car(-1.6,-.4,'#2f5a86',1.6);car(1.8,.3,'#d9dcde',1.35);car(5.2,-.3,'#b86b2c',1.7)}
  if(id==='vu'){car(-1.4,.3,'#8c2f2a',1.2);car(1.7,-.4,'#d9dcde',-1.9,.5)}
  if(id==='autow')car(0,0,'#d9a441',.7,.12);
  if(id==='ampel'){car(-1.5,.4,'#d9dcde',1.1);car(1.7,-.5,'#355d7c',-.4)}
  if(id==='leitung')g.cyl(-3,.05,-3,.16,.1,7,5,'#6b4a33').box(1,.12,0,8,.08,.08,'#17181a').box(-1.4,.12,-1.5,.08,.08,3.4,'#17181a');
  if(id==='deich')for(let i=0;i<14;i++)g.box(-4.6+(i%7)*1.5,-1.4+(i>6?.6:0),0,1.3,.6,1,i%3?'#c9b48a':'#b39d72');
  if(id==='geburt')car(0,0,'#efd98a',h?1.6:0);
  if(id==='radl')g.wheel(.1,.5,-.6,.5,.1).wheel(.1,.5,.6,.5,.1).box(0,.6,0,.1,.1,1.2,'#e0a21f');
  if(id==='bus')g.box(0,.4,0,9,2.7,2.4,'#e0a21f').box(0,1.5,0,9.05,1,2.45,'#26323c').box(0,3.1,0,8.6,.15,2.2,'#f3efe6');
  if(id==='tank')g.box(4.4,.2,0,2,2.2,2.2,'#2f5a86').cyl(-1,.2,0,1.5,1.5,.1,8,'#c2b84a').box(-1,.3,0,7.4,2.1,2.1,'#cfd3d5').box(-1,1,0,7.5,.4,2.16,'#ff8a00');
  if(id==='baum')g.box(0,.3,0,.7,.7,9,'#6b4a33').cyl(0,.2,4.2,2.2,1.4,2,7,'#4d8a3c').cyl(.8,.2,2.4,1.6,1,1.6,7,'#5fa048');
  if(id==='oel'||id==='tank')g.cyl(0,.05,0,3.4,3.2,.03,12,'#26262c').cyl(3,.05,1,1.7,1.6,.04,10,'#2d2a38');
  if(id==='muell')g.box(0,.2,0,2,1.4,1.4,'#4d5f52');
  if(id==='fluss')g.box(0,-1.5,0,.5,.5,.5,'#e8b796').box(.6,-1.6,0,.3,.3,.8,'#e2231a');
  if(m.loc&&(m.def.loc==='road'||m.def.lvl>2)&&id!=='fluss')for(const[a,b]of[[-7,-2.6],[-7,2.6],[7,-2.6],[7,2.6]])g.cyl(h?a:b,.05,h?b:a,.32,.05,.9,6,'#ff6a1a');
  if(g.p.length){const q=new THREE.Mesh(g.geo(),V.mat);q.castShadow=true;o.add(q)}
  const p=at(C,m.loc);o.position.set(id==='muell'?m.fx_:m.def.loc==='river'?m.x:p.x,id==='autow'?-.75:0,id==='muell'?m.fz:m.def.loc==='river'?m.z:p.z);V.s.add(o);V.wrk.set(m.id,o)}

// ---------- Fahrzeuge zeichnen ----------
function syncVeh(dt,t){
  const all=[...G.veh,...EXT],ids=new Set(all.map(v=>v.id));
  for(const[id,o]of V.vmesh)if(!ids.has(id)){V.s.remove(o.g);V.vmesh.delete(id)}
  for(const v of all){let o=V.vmesh.get(v.id);const key=v.k+v.col;
    if(o&&o.key!==key){V.s.remove(o.g);o=null}
    if(!o){let d=V.vm[key];if(!d){const[g,L]=vehGeo(v.k,LIVERY[v.col][1]);d=V.vm[key]={geo:g.geo(),L}}
      const g=new THREE.Group(),m=new THREE.Mesh(d.geo,V.mat);m.castShadow=true;m.receiveShadow=true;g.add(m);const l=d.L.map(p=>{const b=new THREE.Mesh(V.lg||(V.lg=new THREE.BoxGeometry(.5,.26,.36)),V.off);b.position.set(...p);g.add(b);return b});
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:V.tex,color:0x1f6bff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.position.set(0,2.4,.6);sp.scale.set(9,9,1);g.add(sp);
      const gl=new THREE.Mesh(V.gg||(V.gg=new THREE.PlaneGeometry(26,26).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:V.tex,color:0x0b35ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));gl.position.y=.34;g.add(gl);
      if(v.k==='rth'){o={};const r=new THREE.Mesh(new Geo().box(0,3.1,0,10,.08,.4,'#33373b').box(0,3.1,0,.4,.08,10,'#33373b').geo(),V.mat);r.castShadow=true;g.add(r);v._r=0;g.userData.r=r}
      o={g,l,sp,gl,key};V.s.add(g);V.vmesh.set(v.id,o)}
    const yard=inBase(v)?.22:0;o.g.position.set(v.x,(v.y||0)+yard+(v.k==='rth'&&!v.y&&v.st==='base'?.3:0),v.z);o.g.rotation.y=v.a||0;
    const act=v.st==='out'||v.st==='scene'||v.st==='trans',ph=(t*2.3+v.id*.37)%1,A=act&&ph<.45&&(ph*9%1)<.62,B=act&&ph>.5&&ph<.95&&((ph-.5)*9%1)<.62;
    o.l.forEach((b,i)=>b.material=(i%2?B:A)?V.on1:V.off);const I=A||B?1:0;o.sp.material.opacity=I*(.55+.1*V.night);o.gl.material.opacity=I*(.1+.36*V.night);o.gl.position.y=.34-(v.y||0);
    if(o.g.userData.r&&(v.y||act))o.g.userData.r.rotation.y+=dt*22}}

// ---------- Licht und Kamera ----------
const SKY=[[0,'#0f1b33','#26365c','#8fa6dc',.55,.34],[4.8,'#172746','#3a4568','#9fb0d8',.55,.34],[6.4,'#f0b48c','#f3c9a4','#ffc48a',.62,.75],[8.5,'#a9d3e8','#c4e0ea','#fff0d0',.7,1.05],[16,'#a4d0e6','#c9e2ea','#fff1d6',.7,1.05],[19,'#f2b27c','#f4c79a','#ffb870',.64,.85],[20.8,'#4a4a78','#6b5f86','#b79ad0',.55,.42],[22,'#0f1b33','#26365c','#8fa6dc',.55,.34],[24,'#0f1b33','#26365c','#8fa6dc',.55,.34]].map(a=>[a[0],...a.slice(1,4).map(c=>new THREE.Color(c)),a[4],a[5]]);
const c1=new THREE.Color(),c2=new THREE.Color();
function light(){const h=hour();let i=0;while(SKY[i+1][0]<h)i++;const a=SKY[i],b=SKY[i+1],f=(h-a[0])/(b[0]-a[0]),r=G.rain;
  c1.copy(a[2]).lerp(b[2],f).lerp(c2.set(V.night>.5?'#1c2740':'#a9b6bd'),r*.6);V.s.background.copy(c1).convertSRGBToLinear();V.s.fog.color.copy(V.s.background);V.s.fog.near=240-90*r;V.s.fog.far=820-250*r;
  V.hemi.color.copy(a[1]).lerp(b[1],f).lerp(c2.set('#ffffff'),.45);V.hemi.intensity=(a[4]+(b[4]-a[4])*f)*1.05;V.sun.color.copy(a[3]).lerp(b[3],f);V.sun.intensity=(a[5]+(b[5]-a[5])*f)*(1-.45*r);
  V.night=clamp(h<12?(6.6-h)/1.2:(h-19.4)/1.6,0,1);const pw=1-(V.dark||0);V.lit.opacity=V.night*.95*pw;V.lm.opacity=V.night*.34*pw;V.hemi.intensity=V.hemi.intensity*(1-.12*V.night*(1-pw))+(V.fl||0)*.6;V.wm.color.copy(col('#4b9fc0')).lerp(col('#1c3a5e'),V.night*.8);
  const dayA=(h-6)/13*Math.PI,s=h>6&&h<19?[-Math.cos(dayA)*.9,Math.max(.42,Math.sin(dayA)),.55]:[-.5,.8,.45],S=clamp(V.cam.d*.75,60,190),sh=V.sun.shadow.camera;
  const q=S/1024,X=Math.round(V.cam.x/q)*q,Z=Math.round(V.cam.z/q)*q;V.sun.position.set(X+s[0]*220,s[1]*220,Z+s[2]*220);V.sun.target.position.set(X,0,Z);if(Math.abs((sh.right||0)-S)>6||V.sf!==1){sh.left=sh.bottom=-S;sh.right=sh.top=S;sh.near=20;sh.far=520;sh.updateProjectionMatrix();V.sf=1}}
function camera(dt){const c=V.cam,g=V.goal;if(V.follow){const v=[...G.veh,...EXT].find(v=>v.id===V.follow);if(v){g.x=v.x;g.z=v.z}else V.follow=0}
  const X=(C.xs[C.NX]||200)+30,Z=C.ys[C.NY]+30;g.x=clamp(g.x,-X,X);g.z=clamp(g.z,-Z,Z);g.d=clamp(g.d,28,420);g.pitch=clamp(g.pitch,.35,1.45);const k=1-Math.exp(-dt*(V.follow?5:9));for(const q of['x','z','yaw','pitch','d'])c[q]+=(g[q]-c[q])*k;
  const h=Math.sin(c.pitch)*c.d,r=Math.cos(c.pitch)*c.d;V.c.position.set(c.x+Math.sin(c.yaw)*r,h,c.z+Math.cos(c.yaw)*r);V.c.lookAt(c.x,2,c.z);
  V.ax=(V.ax||0)+((V.ox||0)-(V.ax||0))*k;V.ay=(V.ay||0)+((V.oy||0)-(V.ay||0))*k;V.c.setViewOffset(V.w,V.h,-V.ax,V.ay,V.w,V.h);V.c.updateMatrixWorld()}
const PV=new THREE.Vector3();
const project=(x,y,z)=>{PV.set(x,y,z).project(V.c);return[(PV.x+1)/2*V.w,(1-PV.y)/2*V.h,PV.z<1]};
const RC=new THREE.Raycaster(),RP=new THREE.Plane(new THREE.Vector3(0,1,0),-.2);
const ground=(px,py)=>{RC.setFromCamera({x:px/V.w*2-1,y:1-py/V.h*2},V.c);const o=new THREE.Vector3();return RC.ray.intersectPlane(RP,o)?o:null};
const look=(x,z,d,o={})=>{V.follow=0;Object.assign(V.goal,{x,z},d?{d}:{},o)};
let slow=0;
function draw(dt,t,sim){
  if(!V.ready)return;camera(dt);light();moveCars(sim);people(sim,t);syncVeh(sim||0,t);effects(sim,t);V.r.render(V.s,V.c);
  // Qualität senken, wenn das Gerät nicht mitkommt
  slow=slow*.98+(dt>.034?1:0)*.02;if(slow>.7&&V.low<2&&t>8){V.low++;slow=0;if(V.low>1){V.r.shadowMap.enabled=false;V.sun.castShadow=false;V.s.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}size()}}

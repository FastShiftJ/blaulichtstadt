// Stadtgenerator: derselbe Name ergibt immer dieselbe Stadt
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const RW=4,CELL=6,GC=9,GR=6; // halbe Straßenbreite, Rastermaß der Wache

function genCity(name){
  const R=rng(hash(name.trim().toLowerCase())),pick=a=>a[R()*a.length|0],ri=(a,b)=>a+R()*(b-a);
  const NX=11,NY=9,river=R()<.5?3:5;
  const bi=3+(R()*5|0),bj=river===3?(R()<.5?4:5):(R()<.5?3:4);
  const xs=[0],ys=[0];
  for(let i=0;i<NX;i++)xs.push(xs[i]+(i===bi?GC*CELL+2*RW+2:ri(33,48)));
  for(let j=0;j<NY;j++)ys.push(ys[j]+(j===bj?GR*CELL+2*RW+2:j===river?40:ri(32,44)));
  const ox=xs[NX]/2,oz=ys[NY]/2;xs.forEach((_,i)=>xs[i]-=ox);ys.forEach((_,j)=>ys[j]-=oz);
  const id=(i,j)=>j*(NX+1)+i,N=[];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)N.push({i,j,x:xs[i],z:ys[j],e:[]});
  const mc=[bi<6?bi+3:bi-2,bi],mr=[river,river+1,bj+1],bridges=new Set([mc[0],mc[1],mc[0]<6?9:2]);
  const E={},ek=(a,b)=>a<b?a+'-'+b:b+'-'+a;
  const add=(a,b,v,main)=>{E[ek(a,b)]={a,b,v,main,len:Math.hypot(N[a].x-N[b].x,N[a].z-N[b].z)}};
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
    if(i<NX)add(id(i,j),id(i+1,j),0,mr.includes(j));
    if(j<NY&&(j!==river||bridges.has(i)))add(id(i,j),id(i,j+1),1,mc.includes(i));}
  // Sonderblöcke
  const blk={},used=new Set([bi+','+bj]);
  const cx=(NX-1)/2,cy=(NY-1)/2;
  const take=(k,ok)=>{const c=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)if(j!==river&&!used.has(i+','+j)&&ok(i,j,Math.hypot((i-cx)/cx,(j-cy)/cy)))c.push([i,j]);
    if(!c.length)return;const[i,j]=pick(c);used.add(i+','+j);blk[i+','+j]=k};
  blk[bi+','+bj]='wache';
  const far=(i,j)=>Math.abs(i-bi)+Math.abs(j-bj)>=3;
  take('markt',(i,j,d)=>d<.45);take('klinik',(i,j,d)=>d<.8&&far(i,j));take('praesidium',(i,j,d)=>d<.8&&far(i,j));
  take('stadion',(i,j,d)=>d>.6&&d<1.2&&i<NX-2);take('schule',(i,j,d)=>d>.3&&d<.9);take('schule',(i,j,d)=>d>.5&&d<1.1);
  take('park',(i,j,d)=>d<.6);take('park',(i,j,d)=>d>.4&&d<1);take('park',(i,j,d)=>d>.6);
  take('werk',(i)=>i>=NX-2);
  for(const[i,j]of[[0,0],[NX-1,0],[0,NY-1],[NX-1,NY-1]])if(!blk[i+','+j]&&R()<.8)blk[i+','+j]='feld';
  // einzelne Nebenstraßen entfernen, solange alles verbunden bleibt
  const conn=()=>{const s=new Set([0]),q=[0];while(q.length){const n=q.pop();for(const k in E){const e=E[k],o=e.a===n?e.b:e.b===n?e.a:-1;if(o>=0&&!s.has(o)){s.add(o);q.push(o)}}}return s.size===N.length};
  const near=(i,j)=>['wache','klinik','praesidium'].includes(blk[i+','+j]);
  const gone=[];
  for(const k of Object.keys(E)){const e=E[k],n=N[e.a];if(e.main||R()>.2||(e.v&&n.j===river))continue;
    if(e.v?(n.i===0||n.i===NX||near(n.i,n.j)||near(n.i-1,n.j)):(n.j===0||n.j===NY||near(n.i,n.j)||near(n.i,n.j-1)))continue;
    delete E[k];if(gone.length<16&&conn())gone.push(e);else E[k]=e;}
  for(const k in E){const e=E[k];N[e.a].e.push([e.b,e.len]);N[e.b].e.push([e.a,e.len])}
  // Straßennamen
  const st=[...STREETS];for(let i=st.length-1;i>0;i--){const j=R()*(i+1)|0;[st[i],st[j]]=[st[j],st[i]]}
  const hn=j=>st[j],vn=i=>st[NY+1+i];
  const C={name,xs,ys,N,E,ek,id,river,bridges,gone,NX,NY,blk,b:[],trees:[],bi,bj};
  const locAt=(i,j,x,south)=>{const t=(x-xs[i])/(xs[i+1]-xs[i]);
    for(const jj of south?[j+1,j]:[j,j+1]){const a=id(i,jj),b=id(i+1,jj);if(E[ek(a,b)])return{a,b,t}}
    for(const ii of[i,i+1]){const a=id(ii,j),b=id(ii,j+1);if(E[ek(a,b)])return{a,b,t:.5}}
    return{a:id(i,0),b:id(i+1,0),t:.5}};
  C.street=l=>N[l.a].j===N[l.b].j?hn(N[l.a].j):vn(N[l.a].i);
  const put=(o,i,j,south)=>{o.i=i;o.j=j;o.south=south;o.loc=locAt(i,j,o.x,south);
    o.addr=C.street(o.loc)+' '+(1+Math.floor((i*7+(o.x-xs[i])/7))*2-(south?1:0));C.b.push(o);return o};
  const WALL=['#efe0c2','#e9c9a0','#d9b08c','#f3ead8','#e3d3bb','#d8c3a5','#c98f6b','#f0d6b4','#cfd3c4','#e8b796'],ROOF=['#a8452f','#b6543a','#8c3b2c','#7a4a3a','#5c5f66','#c06a45'],
    TOW=['#d9dee0','#b7c4cc','#e8e2d6','#9fb4bf','#c9b8a4','#8fa3ad'],IND=['#c3c8c9','#9fb0b8','#d6cdb8','#b98e6e','#cbd2cf'];
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
    if(j===river)continue;
    const x0=xs[i]+RW,x1=xs[i+1]-RW,z0=ys[j]+RW,z1=ys[j+1]-RW,w=x1-x0,d=z1-z0,mx=(x0+x1)/2,mz=(z0+z1)/2;
    const dc=Math.hypot((i-cx)/cx,(j-cy)/cy),k=blk[i+','+j];
    if(k==='wache')continue;
    if(k){
      const s={markt:'kirche',klinik:'klinik',praesidium:'praesidium',stadion:'stadion',schule:'schule',werk:'industrie'}[k];
      if(s)put({k:s,sp:k,x:mx,z:mz,w:w-8,d:d-8,h:12},i,j,true);
      if(k==='park'){put({k:'park',sp:'park',x:mx,z:mz,w:w-8,d:d-8,h:0},i,j,true)}
      if(k==='park'||k==='feld')for(let n=0;n<(k==='park'?26:34);n++)C.trees.push([ri(x0+2,x1-2),ri(z0+2,z1-2),ri(.8,1.4),R()]);
      if(k==='markt'||k==='schule'||k==='klinik')for(let n=0;n<8;n++)C.trees.push([n%2?x0+2:x1-2,z0+3+(d-6)*n/7,ri(.7,.95),R()]);
      continue}
    const zone=i>=NX-2?'industrie':dc<.42?'buero':dc<.74?'wohn':'haus';
    for(const south of[false,true]){
      let x=x0+2;const dep=zone==='haus'?ri(8,9.5):Math.min(d/2-3,zone==='wohn'?10.5:d/2-2.5);
      while(x<x1-7){
        let bw=zone==='haus'?ri(8,10):zone==='wohn'?ri(9,13):zone==='buero'?ri(11,16):ri(16,24);
        if(x+bw>x1-2-6)bw=x1-2-x;if(bw>26)bw=24;
        const gap=zone==='haus'?ri(2,4):zone==='wohn'?0:zone==='buero'?1.4:3,ww=Math.min(bw,x1-2-x);
        const z=south?z1-2.2-dep/2-(zone==='haus'?1.5:0):z0+2.2+dep/2+(zone==='haus'?1.5:0),X=x+ww/2;
        const o={x:X,z,w:ww-(zone==='haus'?1:0),d:dep};
        if(zone==='haus')Object.assign(o,{k:'haus',fl:R()<.35?1:2,col:pick(WALL),roof:pick(ROOF),rot:R()<.5});
        else if(zone==='wohn')Object.assign(o,{k:R()<.28?'laden':'wohn',fl:3+(R()*3|0),col:pick(WALL),roof:pick(ROOF)});
        else if(zone==='buero'){const t=R();Object.assign(o,{k:t<.3?'laden':t<.82?'buero':'turm',fl:t<.3?4+(R()*2|0):t<.82?5+(R()*5|0):12+(R()*7|0),col:pick(t<.3?WALL:TOW),glass:R()<.5})}
        else Object.assign(o,{k:'industrie',fl:2,col:pick(IND),saw:R()<.5});
        o.h=o.k==='industrie'?ri(6,8.5):o.fl*3.1+(o.k==='laden'||o.k==='buero'||o.k==='turm'?.8:0);
        if(R()<.94)put(o,i,j,south);else for(let n=0;n<4;n++)C.trees.push([X+ri(-3,3),z+ri(-3,3),ri(.8,1.2),R()]);
        x+=ww+gap}
    }
    if(zone==='haus')for(let n=0;n<9;n++)C.trees.push([ri(x0+3,x1-3),mz+ri(-2.5,2.5),ri(.7,1.15),R()]);
    if(zone==='wohn')for(let n=0;n<7;n++)C.trees.push([x0+4+(w-8)*n/6,mz+ri(-1.5,1.5),ri(.7,1.05),R()]);
  }
  // Alleebäume, Ufer, entfernte Straßen
  for(const k in E){const e=E[k];if(!e.main||(e.v&&N[e.a].j===river))continue;const a=N[e.a],b=N[e.b];
    for(let t=.2;t<.9;t+=.2){if(!e.v&&N[e.a].i===bi)continue;C.trees.push(e.v?[a.x+RW+1,a.z+(b.z-a.z)*t,.62,R()]:[a.x+(b.x-a.x)*t,a.z+(a.j===river?1:a.j===river+1?-1:1)*(RW+1),.62,R()])}}
  for(const e of gone){const a=N[e.a],b=N[e.b];for(let t=.18;t<.9;t+=.16)C.trees.push([a.x+(b.x-a.x)*t+ri(-2,2)*(e.v?1:0),a.z+(b.z-a.z)*t+ri(-2,2)*(e.v?0:1),ri(.7,1.1),R()])}
  // Wache
  const B=C.base={x0:xs[bi]+RW+1,z0:ys[bj]+RW+1};
  B.cx=B.x0+GC*CELL/2;B.cz=B.z0+GR*CELL/2;
  const ga=id(bi,bj+1),gb=id(bi+1,bj+1);B.gate={a:ga,b:gb,t:(B.x0+4.5*CELL-xs[bi])/(xs[bi+1]-xs[bi])};
  B.gx=B.x0+4.5*CELL;B.gz=B.z0+GR*CELL;
  C.bases=[Object.assign(B,{i:bi,j:bj,gc:GC,gr:GR,gcol:4,n:'Hauptwache'})];C.blocked=new Set();C.mid=(ys[river]+ys[river+1])/2;C.half=(ys[river+1]-ys[river])/2+RW+1;C.sites=[];
  // Bauplätze für Außenwachen: der erste jenseits des Flusses, dann möglichst weit verteilt
  const cand=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=blk[i+','+j],a=id(i,j+1),b=id(i+1,j+1);if(j===river||(k&&k!=='feld')||!E[ek(a,b)])continue;
    const gc=Math.min(6,Math.floor((xs[i+1]-xs[i]-2*RW-2)/CELL)),gr=Math.min(5,Math.floor((ys[j+1]-ys[j]-2*RW-2)/CELL));if(gc<4||gr<3)continue;
    const gcol=gc>>1,x0=(xs[i]+xs[i+1])/2-gc*CELL/2,z0=ys[j+1]-RW-1-gr*CELL,gx=x0+(gcol+.5)*CELL;
    cand.push({i,j,gc,gr,gcol,x0,z0,cx:x0+gc*CELL/2,cz:z0+gr*CELL/2,gx,gz:z0+gr*CELL,gate:{a,b,t:(gx-xs[i])/(xs[i+1]-xs[i])},over:(j<river)!==(bj<river)})}
  for(let n=0;n<3;n++){let best=null,bs=-1;for(const c of cand){if(C.sites.includes(c)||(n===0&&!c.over)||(n===1&&c.over))continue;
      const s=Math.min(140,...[B,...C.sites].map(q=>Math.hypot(q.cx-c.cx,q.cz-c.cz)))+c.gc*c.gr*2;if(s>bs){bs=s;best=c}}
    if(!best)best=cand.find(c=>!C.sites.includes(c));best.n='Wache '+C.street(best.gate);C.sites.push(best)}
  C.hosp=C.b.find(b=>b.k==='klinik');C.pd=C.b.find(b=>b.k==='praesidium');
  C.R=R;return C}

// Wegfindung auf dem Straßennetz. Ort = {a,b,t} auf einer Kante
const at=(C,l)=>{const a=C.N[l.a],b=C.N[l.b];return{x:a.x+(b.x-a.x)*l.t,z:a.z+(b.z-a.z)*l.t}};
function route(C,from,to,lane=1.9){
  const N=C.N,len=l=>C.E[C.ek(l.a,l.b)].len;
  const P0=at(C,from),P1=at(C,to);let W=[P0],ED=[];
  if(C.ek(from.a,from.b)===C.ek(to.a,to.b)){W.push(P1);ED.push([to.a,to.b])}
  else{
    const D=new Float64Array(N.length).fill(1e9),prev=new Int16Array(N.length).fill(-1),done=new Uint8Array(N.length);
    D[from.a]=from.t*len(from);D[from.b]=(1-from.t)*len(from);
    for(;;){let u=-1,m=1e9;for(let n=0;n<N.length;n++)if(!done[n]&&D[n]<m){m=D[n];u=n}if(u<0)break;done[u]=1;
      for(const[v,l0]of N[u].e){const l=C.blocked.has(C.ek(u,v))?l0+700:l0;if(D[u]+l<D[v]){D[v]=D[u]+l;prev[v]=u}}}
    let e=D[to.a]+to.t*len(to)<=D[to.b]+(1-to.t)*len(to)?to.a:to.b;const ns=[];for(;e>=0;e=prev[e])ns.unshift(e);
    ED.push([from.a,from.b]);for(let i=0;i<ns.length;i++){W.push(N[ns[i]]);if(i)ED.push([ns[i-1],ns[i]])}
    W.push(P1);ED.push([to.a,to.b])}
  const out=[];
  for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<.6)continue;
    const ux=dx/L,uz=dz/L,s=i>0?Math.min(4.6,L*.45):0,q=i<W.length-2?Math.min(4.6,L*.45):0;
    out.push({x:a.x+ux*s-uz*lane,z:a.z+uz*s+ux*lane,e:ED[i]},{x:b.x-ux*q-uz*lane,z:b.z-uz*q+ux*lane,e:ED[i]})}
  if(!out.length)out.push({x:P1.x,z:P1.z,e:[to.a,to.b]});
  return out}
const plen=(p,x,z)=>{let L=0;for(const q of p){L+=Math.hypot(q.x-x,q.z-z);x=q.x;z=q.z}return L};
// Außenwache eröffnen: Häuser und Bäume auf dem Block weichen
function openSite(C,n){const s=C.sites[n],{xs,ys}=C;C.bases.push(s);C.blk[s.i+','+s.j]='wache';C.b=C.b.filter(b=>b.i!==s.i||b.j!==s.j);
  C.trees=C.trees.filter(([x,z])=>!(x>xs[s.i]+RW&&x<xs[s.i+1]-RW&&z>ys[s.j]+RW&&z<ys[s.j+1]-RW))}

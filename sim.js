// Simulation: Wache, Fahrzeuge, Einsätze. Kennt keine Darstellung.
let G=null,C=null,MI=[],EXT=[],nid=1;
const on={say(){},snd(){},change(){}};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),irnd=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(x,a,b)=>x<a?a:x>b?b:x;
const cnt=(k,b)=>G.fac.filter(f=>f.k===k&&(b===undefined||f.b===b)).length;
const need=l=>Math.round(55*l**1.25);
const SPD=17;

function newGame(name){
  C=genCity(name);MI=[];EXT=[];nid=1;
  G={ver:1,city:name,money:95000,rep:50,xp:0,lvl:1,t:8*60,cols:0,fac:[],veh:[],goal:0,next:4,rain:0,rainT:300,over:0,recent:[],v2:1,bases:[],ppl:[],gl:null,glT:160,
    stat:{ok:0,fail:0,pat:0,sus:0,earn:0,gl:0,kurs:0},log:[]};
  for(const[k,x,z]of[['leit',2,0],['garage',4,0],['park',6,0],['wohn',2,3]])G.fac.push({id:nid++,k,x,z,up:1,b:0});
  ['hlf','rtw','str'].forEach(k=>addVeh(k))}
function loadGame(s){
  C=genCity(s.city);MI=[];EXT=[];G=s;nid=1+Math.max(0,...s.fac.map(f=>f.id),...s.veh.map(v=>v.id),...(s.ppl||[]).map(p=>p.id));
  for(const f of G.fac)f.b=f.b||0;
  if(!G.v2){ // Spielstand der ersten Fassung: Besatzungen und Zähler ergänzen
    Object.assign(G,{v2:1,bases:[],ppl:[],glT:160});const i=GOALS.findIndex(g=>g[4]===G.goal);G.goal=i<0?GOALS.findIndex(g=>g[4]===14)+1:i;
    for(const v of G.veh)for(let n=0;n<VEH[v.k].crew;n++)hireP(VEH[v.k].org,v.id,Math.min(420,(v.runs||0)*8))}
  G.stat.gl=G.stat.gl||0;G.stat.kurs=G.stat.kurs||0;G.gl=null;for(const n of G.bases)openSite(C,n);
  for(const v of G.veh)park(v);crews()}
function saveData(){
  const g={...G,gl:null,glT:G.gl?240:G.glT,ppl:G.ppl.map(p=>({...p,xp:Math.round(p.xp),fat:Math.round(p.fat)})),at:Date.now(),veh:G.veh.map(v=>({id:v.id,k:v.k,name:v.name,slot:v.slot,fuel:+v.fuel.toFixed(1),cond:+v.cond.toFixed(1),clean:+v.clean.toFixed(1),col:v.col,runs:v.runs,plan:v.plan||'r'})),log:[]};
  return g}

// ---------- Wache ----------
const cw=(x,z,b=0)=>({x:C.bases[b].x0+(x+.5)*CELL,z:C.bases[b].z0+(z+.5)*CELL});
const unlocked=(x,b=0)=>b?x>=0&&x<C.bases[b].gc:x>=2-G.cols&&x<=6+G.cols;
const facAt=(x,z,b=0)=>G.fac.find(f=>{const d=FAC[f.k];return f.b===b&&x>=f.x&&x<f.x+d.w&&z>=f.z&&z<f.z+d.h});
function canPlace(k,x,z,ign,b=0){const d=FAC[k],B=C.bases[b];
  for(let i=x;i<x+d.w;i++)for(let j=z;j<z+d.h;j++){if(i<0||j<0||i>=B.gc||j>=B.gr||!unlocked(i,b)||(i===B.gcol&&j===B.gr-1))return false;const f=facAt(i,j,b);if(f&&f!==ign)return false}
  return true}
function slots(){const r=[];for(const f of G.fac){const n=FAC[f.k].slots||0;for(let i=0;i<n;i++){
    if(f.k==='heli'){const c=cw(f.x+.5,f.z+.5,f.b);r.push({key:f.id+':0',b:f.b,heli:1,x:c.x,z:c.z,f})}
    else{const c=cw(f.x+i,f.z,f.b);r.push({key:f.id+':'+i,b:f.b,x:c.x,z:c.z+.2,cx:f.x+i,cz:f.z,f})}}}return r}
const freeSlot=(fly,b)=>slots().find(s=>!!s.heli===!!fly&&(b===undefined||s.b===b)&&!G.veh.some(v=>v.slot===s.key));
const crewMax=()=>G.fac.reduce((s,f)=>s+(FAC[f.k].crew||0),0),crewUsed=()=>G.ppl.length;
const maxCalls=()=>2+G.fac.find(f=>f.k==='leit').up+(glOn()?6:0);
const full=(k,b)=>cnt(k,FAC[k].per?b:undefined)>=FAC[k].max;
function pay(n){G.money+=n;if(n>0)G.stat.earn+=n}
function build(k,x,z,b=0){const d=FAC[k];if(!canPlace(k,x,z,null,b)||G.money<d.cost||G.lvl<d.lvl||full(k,b))return false;
  pay(-d.cost);G.fac.push({id:nid++,k,x,z,up:1,b});on.snd('build');on.change('base');return true}
const inUse=f=>G.veh.some(v=>v.slot&&v.slot.split(':')[0]==f.id);
function sellFac(f){if(f.k==='leit')return'Die Leitstelle bleibt.';if(inUse(f))return'Hier steht noch ein Fahrzeug.';
  if(FAC[f.k].crew&&crewUsed()>crewMax()-FAC[f.k].crew)return'Das Personal braucht diese Plätze.';
  G.fac.splice(G.fac.indexOf(f),1);pay(Math.round(FAC[f.k].cost*.6));on.change('base');return''}
function moveFac(f,x,z){if(!canPlace(f.k,x,z,f,f.b))return false;f.x=x;f.z=z;for(const v of G.veh)if(v.slot&&v.slot.split(':')[0]==f.id&&v.st==='base')park(v);on.snd('build');on.change('base');return true}
function upLeit(){const f=G.fac.find(f=>f.k==='leit'),c=FAC.leit.up[f.up];if(!c||G.money<c)return;pay(-c);f.up++;on.snd('build');on.change('base')}
const expCost=()=>[45000,95000][G.cols];
function expand(){const c=expCost();if(!c||G.money<c)return;pay(-c);G.cols++;on.snd('build');on.change('base')}

const SITE=[[120000,4],[240000,7],[400000,10]]; // Preis und Stufe der ersten, zweiten, dritten Außenwache
function openBase(n){const s=SITE[G.bases.length],c=C.sites[n];if(!s||G.bases.includes(n)||G.money<s[0]||G.lvl<s[1])return'';
  if(MI.some(m=>m.b&&m.b.i===c.i&&m.b.j===c.j))return'Auf dem Grundstück läuft gerade ein Einsatz.';
  pay(-s[0]);G.bases.push(n);openSite(C,n);const b=C.bases.length-1;G.fac.push({id:nid++,k:'park',x:0,z:0,up:1,b},{id:nid++,k:'park',x:1,z:0,up:1,b});on.snd('goal');on.change('site');return''}
const homeB=v=>{const f=v.slot&&G.fac.find(f=>f.id==v.slot.split(':')[0]);return f?f.b:0};
function transfer(v,b){const s=freeSlot(0,b);if(!s||VEH[v.k].fly)return false;v.slot=s.key;if(v.st==='base'||v.st==='back'||v.st==='park'||v.st==='yard'){v.q=[];home(v)}on.change('veh');return true}

function yard(fx,fz,tx,tz,b=0){const{gc,gr}=C.bases[b]; // Weg über den Hof, Zellen mit Gebäuden sind gesperrt
  const free=(x,z)=>x>=0&&z>=0&&x<gc&&z<gr&&(()=>{const f=facAt(x,z,b);return!f||f.k==='park'||f.k==='heli'})();
  const key=(x,z)=>z*gc+x,prev={[key(fx,fz)]:-1},q=[[fx,fz]];
  while(q.length){const[x,z]=q.shift();if(x===tx&&z===tz)break;
    for(const[a,e]of[[0,1],[1,0],[-1,0],[0,-1]]){const X=x+a,Z=z+e;if(prev[key(X,Z)]!==undefined)continue;if(!(X===tx&&Z===tz)&&!free(X,Z))continue;if(X<0||Z<0||X>=gc||Z>=gr)continue;
      if(x===fx&&z===fz&&e!==1&&facAt(fx,fz,b)&&facAt(fx,fz,b).k!=='park')continue; // Hallen nur nach vorn verlassen
      if(X===tx&&Z===tz&&e!==-1&&facAt(tx,tz,b)&&facAt(tx,tz,b).k!=='park')continue;
      prev[key(X,Z)]=key(x,z);q.push([X,Z])}}
  if(prev[key(tx,tz)]===undefined)return[{...cw(fx,fz,b),e:null},{...cw(tx,tz,b),e:null}];
  const r=[];for(let k=key(tx,tz);k>=0;k=prev[k])r.unshift({...cw(k%gc,k/gc|0,b),e:null});return r}
const cellOf=(x,z,b=0)=>{const B=C.bases[b];return[clamp(Math.floor((x-B.x0)/CELL),0,B.gc-1),clamp(Math.floor((z-B.z0)/CELL),0,B.gr-1)]};
const inBase=v=>1+C.bases.findIndex(B=>v.x>=B.x0-1&&v.x<=B.x0+B.gc*CELL+1&&v.z>=B.z0-1&&v.z<=B.gz+.5); // 0 = keine, sonst Nummer der Wache + 1

// ---------- Fahrzeuge ----------
function addVeh(k,b){const d=VEH[k],s=freeSlot(d.fly,b);if(!s)return null;const n=G.veh.filter(v=>v.k===k).length+1;
  const v={id:nid++,k,name:d.call+'-'+n,slot:s.key,fuel:100,cond:100,clean:100,col:0,runs:0,plan:'r'};G.veh.push(v);park(v);
  for(let i=0;i<d.crew;i++){if(crewUsed()<crewMax())hireP(d.org,v.id);else{const p=G.ppl.find(p=>!p.v&&p.org===d.org);if(p)p.v=v.id}}crews();return v}
const crewOk=d=>crewMax()-crewUsed()+G.ppl.filter(p=>!p.v&&p.org===d.org).length>=d.crew;
function buyVeh(k,b){const d=VEH[k];if(G.money<d.cost||G.lvl<d.lvl||!freeSlot(d.fly,b)||!crewOk(d))return null;
  pay(-d.cost);const v=addVeh(k,b);on.snd('build');on.change('veh');return v}
const worth=v=>Math.round(VEH[v.k].cost*(.35+.25*v.cond/100)/100)*100;
function sellVeh(v){if(v.st!=='base')return false;pay(worth(v));G.veh.splice(G.veh.indexOf(v),1);for(const p of G.ppl){if(p.v===v.id)p.v=0;if(p.on===v.id)p.on=0}crews();on.change('veh');return true}
function park(v){const s=slots().find(s=>s.key===v.slot);Object.assign(v,{st:'base',path:null,mi:0,load:0,q:[],y:0});if(s){v.x=s.x;v.z=s.z}v.a=0}
const spdOf=v=>SPD*VEH[v.k].spd*(v.fuel<=0?.45:1)*(v.st==='back'?.72:v.st==='yard'||v.st==='park'?.5:1)*(G.gl&&G.gl.k==='flut'&&glOn()&&!VEH[v.k].fly&&Math.abs(v.z-C.mid)<C.half?.6:1);
const locOf=v=>{if(v.path&&v.pi<v.path.length){for(let i=v.pi;i<v.path.length;i++){const e=v.path[i].e;if(e)return proj(e,v)}}
  return v.loc||C.base.gate};
function proj(e,v){const a=C.N[e[0]],b=C.N[e[1]],dx=b.x-a.x,dz=b.z-a.z;return{a:e[0],b:e[1],t:clamp(((v.x-a.x)*dx+(v.z-a.z)*dz)/(dx*dx+dz*dz),.02,.98)}}
function pathTo(v,loc){
  if(VEH[v.k].fly){const p=at(C,loc);return[{x:p.x,z:p.z,e:[loc.a,loc.b]}]}
  const bi=v.ext?0:inBase(v);if(bi){const B=C.bases[bi-1],[c,r]=cellOf(v.x,v.z,bi-1);return[...yard(c,r,B.gcol,B.gr-1,bi-1).slice(1),{x:B.gx,z:B.gz+1,e:null},...route(C,B.gate,loc)]}
  return route(C,locOf(v),loc)}
const etaTo=(v,loc)=>plen(pathTo(v,loc),v.x,v.z)/(SPD*VEH[v.k].spd*(v.fuel<=0?.45:1))+1.5;
const ready=v=>(v.st==='base'||v.st==='back'||v.st==='park')&&!v.ext&&!why(v);
const go=(v,path)=>{v.path=path;v.pi=0;v.d0=plen(path,v.x,v.z);v.fx=v.x;v.fz=v.z};
function spot(m){const taken=[...G.veh,...EXT].filter(v=>v.mi===m.id&&v.sp!==undefined).map(v=>v.sp);let k=0;while(taken.includes(k))k++;
  const L=C.E[C.ek(m.loc.a,m.loc.b)].len,o=[0,-6.6,6.6,-13.2,13.2,-19.8,19.8][(k>>1)%7],lane=k%2?-1.9:1.9;
  return{k,loc:{...m.loc,t:clamp(m.loc.t+o/L,.13,.87)},lane}}
function dispatch(m,list){let n=0;for(const v of list)if(v.ext||ready(v)){
    v.sp=undefined;const s=spot(m);v.mi=m.id;v.sp=s.k;const p=pathTo(v,s.loc),e=at(C,s.loc);
    if(!VEH[v.k].fly){const l=p[p.length-1],vert=C.N[m.loc.a].i===C.N[m.loc.b].i;if(vert){l.x=e.x+s.lane;l.z=e.z}else{l.z=e.z+s.lane;l.x=e.x}}
    else{p[0].x+=3*(s.k%2?1:-1)}
    v.loc=s.loc;go(v,p);v.st='out';v.q=[];v.runs=(v.runs||0)+1;n++}
  if(n){on.snd('siren');m.seen=1}return n}
function recall(v){if(v.ext){v.gone=1;return}if(v.st!=='out'&&v.st!=='scene')return;home(v)}
function home(v){v.mi=0;v.sp=undefined;v.load=0;
  if(v.ext){const n=C.id(C.N[v.loc.a].i<C.NX/2?0:C.NX,C.N[v.loc.a].j),e=C.N[n].e[0][0];go(v,route(C,locOf(v),{a:n,b:e,t:.03}));v.st='leave';return}
  if(VEH[v.k].fly){const s=slots().find(s=>s.key===v.slot);go(v,[{x:s.x,z:s.z,e:null}]);v.st='back';return}
  const h=homeB(v),B=C.bases[h];if(inBase(v)===h+1){toSlot(v);return}
  go(v,[...pathTo(v,B.gate),{x:B.gx,z:B.gz-3,e:null}]);v.loc=B.gate;v.st='back'}
function toSlot(v){const s=slots().find(s=>s.key===v.slot);if(!s){v.slot=(freeSlot(0)||{}).key;return park(v)}
  const[c,r]=cellOf(v.x,v.z,s.b);const p=yard(c,r,s.cx,s.cz,s.b);p[p.length-1].z=s.z;go(v,p);v.st='park'}
function arrived(v){ // am Tor bzw. auf dem Landeplatz: Service planen
  const q=[],put=(k,t,cost,ext)=>q.push({k,t,cost,ext});const c=VEH[v.k].cost,h=homeB(v);
  if(v.fuel<55)cnt('tank',h)?put('tank',5/cnt('tank',h),Math.round((100-v.fuel)*3)):put('tank',22,Math.round((100-v.fuel)*16),1);
  if(v.clean<55&&cnt('wasch',h))put('wasch',7/cnt('wasch',h),80);
  if(v.cond<50)cnt('werk',h)?put('werk',12/cnt('werk',h),Math.round((100-v.cond)*c*.0002)):put('werk',45,Math.round((100-v.cond)*c*.0009),1);
  v.q=q;nextQ(v)}
function nextQ(v){const q=v.q[0];
  if(!q){if(VEH[v.k].fly){v.st='base';v.a=0;return}return toSlot(v)}
  if(q.ext||VEH[v.k].fly){v.st='serv';v.wait=q.t;return}
  const h=homeB(v),f=G.fac.filter(f=>f.k===q.k&&f.b===h),b=f[v.id%f.length];if(!b){v.q.shift();return nextQ(v)}
  const[c,r]=cellOf(v.x,v.z,h);const p=yard(c,r,b.x,b.z,h);if(q.k==='tank')p[p.length-1].z+=4.6;go(v,p);v.st='yard'}
function moveV(v,dt){
  const ds=spdOf(v)*dt;let left=ds,p=v.path;
  while(left>0&&v.pi<p.length){const q=p[v.pi],dx=q.x-v.x,dz=q.z-v.z,L=Math.hypot(dx,dz);
    if(L>.05){const A=Math.atan2(dx,dz);let da=((A-v.a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;v.a+=da*Math.min(1,dt*9)}
    if(L<=left){v.x=q.x;v.z=q.z;v.pi++;left-=L}else{v.x+=dx/L*left;v.z+=dz/L*left;left=0}}
  if(VEH[v.k].fly){const a=Math.hypot(v.x-v.fx,v.z-v.fz),b=plen(p.slice(v.pi),v.x,v.z),s=x=>x*x*(3-2*x);v.y=62*s(clamp(Math.min(a,b)/45,0,1))}
  if(!v.ext){v.fuel=Math.max(0,v.fuel-ds*.021);v.cond=Math.max(5,v.cond-ds*.0085);v.clean=Math.max(0,v.clean-ds*(G.rain>.3?.05:.022))}
  return v.pi>=p.length}
function tickV(v,dt){
  if(v.st==='base'){const s=G.fac.find(f=>f.id==v.slot.split(':')[0]);if(s&&s.k==='park')v.clean=Math.max(0,v.clean-dt*.03);
    v.a*=1-Math.min(1,dt*3);return}
  if(v.st==='scene')return;
  if(v.st==='serv'){v.wait-=dt;if(v.wait<=0){const q=v.q.shift();if(q){pay(-q.cost);if(q.k==='tank')v.fuel=100;if(q.k==='wasch')v.clean=100;if(q.k==='werk')v.cond=100}nextQ(v)}return}
  if(v.st==='drop'){v.wait-=dt;if(v.wait<=0){if(v.haft){G.stat.sus+=v.load;}else G.stat.pat+=v.load;home(v)}return}
  if(!moveV(v,dt))return;
  const m=MI.find(m=>m.id===v.mi);
  if(v.st==='out'){if(!m)return home(v);v.st='scene';m.vs.push(v.id);if(!m.arr)arrive(m)}
  else if(v.st==='trans'){v.st='drop';v.wait=4}
  else if(v.st==='back')arrived(v);
  else if(v.st==='yard'){v.st='serv';v.wait=v.q[0]?v.q[0].t:0}
  else if(v.st==='park'){v.st='base';v.path=null}
  else if(v.st==='leave')v.gone=1}

// ---------- Einsätze ----------
const ownCaps=()=>{const s=new Set();for(const v of G.veh)for(const c in capOf(v))s.add(c);return s};
function pickPlace(d){const l=d.loc;
  if(l==='road'||l==='river'){let es=Object.values(C.E).filter(e=>l==='river'?!e.v&&(C.N[e.a].j===C.river||C.N[e.a].j===C.river+1):!(e.v&&C.N[e.a].j===C.river));
    es=es.filter(e=>!MI.some(m=>C.ek(m.loc.a,m.loc.b)===C.ek(e.a,e.b))&&!C.bases.some(B=>C.ek(e.a,e.b)===C.ek(B.gate.a,B.gate.b)));
    if(!es.length)es=Object.values(C.E);const e=es[irnd(0,es.length-1)],loc={a:e.a,b:e.b,t:rnd(.35,.65)},p=at(C,loc);
    if(l==='river')p.z+=C.N[e.a].j===C.river?9:-9;else p[e.v?'x':'z']+=0;
    return{loc,x:p.x,z:p.z,h:0,addr:C.street(loc)}}
  let bs=C.b.filter(b=>b.k===l);if(!bs.length)bs=C.b.filter(b=>b.fl);
  if(d.near){const q=bs.filter(b=>Math.abs(b.j-C.river)===1);if(q.length)bs=q}
  bs=bs.filter(b=>!MI.some(m=>m.b===b));if(!bs.length)bs=C.b.filter(b=>b.fl&&!MI.some(m=>m.b===b));const b=bs[irnd(0,bs.length-1)];
  return{loc:{...b.loc,t:clamp(b.loc.t,.15,.85)},b,x:b.x,z:b.z,h:b.h,addr:b.sp==='park'?'Stadtpark, '+C.street(b.loc):b.addr}}
function spawn(id){
  const own=ownCaps(),night=isNight();
  let d=id&&MIS.find(m=>m.id===id);
  if(!d){let pool=[];for(const m of MIS){if(m.gl||m.lvl>G.lvl||G.recent.includes(m.id)||(m.norain&&G.rain>.3))continue;
      const miss=m.tasks.filter(t=>!own.has(t[0])).length+(m.crit&&!own.has('arzt')?1:0);if(miss>1||(miss&&Math.random()>.18))continue;
      let w=1+Math.max(0,1.6-.3*(G.lvl-m.lvl));if(m.rain&&G.rain>.3)w*=m.rain;if(m.night&&night)w*=m.night;pool.push([m,w])}
    if(!pool.length){G.recent=[];return null}
    let r=rnd(pool.reduce((s,p)=>s+p[1],0));d=pool.find(p=>(r-=p[1])<=0)||pool[0];d=d[0]}
  G.recent.push(d.id);if(G.recent.length>Math.min(6,MIS.filter(m=>m.lvl<=G.lvl).length>>1))G.recent.shift();
  const pl=pickPlace(d),k=1+.035*(G.lvl-d.lvl);
  const m={id:nid++,def:d,t:d.t,c:d.c,...pl,call:d.call,tasks:[],st:100,age:0,arr:0,trp:0,sus:0,pat:0,rdy:0,log:[],fire:d.fx==='fire'?1:0,ev:null,evs:[...(d.ev||[])],evAt:rnd(.25,.6),
    bonus:d.lvl<3?55:50,k:d.k,pay:Math.round(d.pay*k/100)*100};
  for(const[c,w,l]of d.tasks)task(m,c,w*k,l);
  m.vs=[];if(d.id==='baum'){m.blk=C.ek(m.loc.a,m.loc.b);C.blocked.add(m.blk)}
  m.hs=d.sus?irnd(...d.sus):0;const p=d.pat?irnd(...d.pat):0;for(let i=0;i<p;i++)patient(m,Math.random()<(d.crit||0));
  MI.push(m);on.snd('call',m);on.say(`Notruf: ${m.t}, ${m.addr}`,m.c,m);on.change('mis');return m}
const task=(m,c,w,l,x={})=>m.tasks.push({id:nid++,cap:c,need:w,n0:w,done:0,l,...x});
function patient(m,crit){m.pat++;const n=m.pat;if(crit)task(m,'arzt',18,`Patient ${n} stabilisieren`,{p:n});task(m,'medic',15,`Patient ${n} versorgen`,{p:n,tr:crit||Math.random()<.65})}
function arrive(m){m.arr=m.age;if(m.age<=m.bonus)m.fast=1;
  const say=t=>{m.log.push(t);on.say(t,m.c,m)};
  for(const[p,c,w,l,t]of m.def.h||[])if(Math.random()<p){task(m,c,w,l,{neu:1});say(t)}
  if(!m.log.length)say(m.fast?'Erste Kräfte vor Ort, Lage wie gemeldet.':'Kräfte vor Ort, Lage wie gemeldet.');m.sus+=m.hs}
const units=m=>[...G.veh,...EXT].filter(v=>v.mi===m.id),here=m=>units(m).filter(v=>v.st==='scene');
const eff=v=>(v.ext?1:(.65+.35*Math.min(1,v.cond/60))*(v.pf||1))*(1+.15*cnt('schul'))*(glOn()&&G.gl.strat==='voll'?1.2:1);
function tickM(m,dt){
  m.age+=dt;const us=here(m),lead=us.some(v=>VEH[v.k].lead)?1.3:1,open=m.tasks.filter(t=>t.done<t.need);
  const served=new Set();
  for(const v of us){const cap=capOf(v);let best=null,bs=0;
    for(const t of open){if(!cap[t.cap]||t.done>=t.need)continue;if(t.cap==='medic'&&t.p&&open.some(o=>o.cap==='arzt'&&o.p===t.p&&o.done<o.need))continue;
      let s=cap[t.cap]*10+(served.has(t.id)?0:6)+(m.focus===t.id?100:0)-t.p*.1||0;if(s>=bs){bs=s;best=t}}
    v.job=best;if(best){best.done+=cap[best.cap]*eff(v)*lead*dt;served.add(best.id);
      if(best.done>=best.need){best.done=best.need;if(best.tr)m.trp++;if(best.cap==='medic'&&!best.tr)G.stat.pat+=.0;on.snd('tick')}}}
  // Lage: verschlechtert sich, solange Aufgaben unbedient sind
  const un=open.filter(t=>!served.has(t.id)&&!(t.cap==='medic'&&open.some(o=>o.cap==='arzt'&&o.p===t.p)));
  const share=open.length?un.length/open.length:0;
  if(share>0)m.st-=dt*100/m.k*(us.length?.55*share:1)*(G.stat.ok<1?.45:1);else if(open.length)m.st=Math.min(100,m.st+dt*.8);
  else if(m.trp>0&&!units(m).some(v=>VEH[v.k].trans==='pat'))m.st-=dt*35/m.k;
  for(const t of open)if(t.cap==='loesch'&&m.fire&&!served.has(t.id))t.need=Math.min(t.n0*1.6,t.need+t.n0*.0035*dt);
  // Abtransport
  const free=k=>us.find(v=>VEH[v.k].trans===k&&(!v.job||k==='pat'));
  if(m.trp>0&&!open.some(t=>t.cap==='arzt')){const v=free('pat');if(v)load(v,1,'pat',C.hosp),m.trp--}
  if(m.sus>0&&!open.some(t=>t.cap==='polizei'||t.cap==='sek')){const v=free('haft');if(v){const n=Math.min(m.sus,VEH[v.k].seats||1);load(v,n,'haft',cnt('zelle')?null:C.pd);m.sus-=n}}
  // Lageentscheidung
  const tot=m.tasks.reduce((s,t)=>s+t.need,0),dn=m.tasks.reduce((s,t)=>s+t.done,0);m.prog=tot?dn/tot:1;
  if(m.ev){m.ev.t-=dt;if(m.ev.t<=0)choose(m,m.ev.d.o.length-1)}
  else if(m.arr&&m.evs.length&&m.prog>m.evAt&&m.prog<.92){const e=m.evs.splice(irnd(0,m.evs.length-1),1)[0];m.evAt=m.prog+.3;if(G.lvl<2||Math.random()<.8){m.ev={d:EVT[e],t:30};on.snd('event');on.say('Lagemeldung: '+EVT[e].q,m.c,m);on.change('mis')}}
  if(m.st<=0)return finish(m,false);
  if(m.arr&&!m.ev&&!m.tasks.some(t=>t.done<t.need)&&m.trp<=0&&m.sus<=0)finish(m,true)}
function load(v,n,k,b){v.load=n;v.haft=k==='haft';v.mi=0;v.sp=undefined;v.job=null;v.st='trans';
  if(!b){v.st='back';G.stat.sus+=n;home(v);return}
  const p=pathTo(v,b.loc);if(VEH[v.k].fly&&b===C.hosp){p[0].x=b.x+b.w*.34;p[0].z=b.z+b.d*.3}v.loc=b.loc;go(v,p)}
function choose(m,i){const o=m.ev&&m.ev.d.o[i];if(!o)return;if(o.need&&!hasCap(m,o.need))return;
  const ok=!o.p||Math.random()<o.p,e=(ok?o.e:o.f)||{},t=ok?o.r:o.x||o.r;m.ev=null;
  if(e.st)m.st=clamp(m.st+e.st,8,100);if(e.rep)rep(e.rep);if(e.cash)pay(e.cash);if(e.sus)m.sus+=e.sus;
  for(let n=0;n<(e.pat||0);n++)patient(m,false);if(e.add)task(m,...e.add);
  if(e.cut)for(const t of m.tasks)if(t.cap===e.cut[0]&&t.done<t.need)t.need=t.done+(t.need-t.done)*e.cut[1];
  m.log.push(t);on.say(t,m.c,m);on.snd(ok?'ok':'bad');if(!ok&&Math.random()<.25)hurt(m);on.change('mis')}
const hasCap=(m,c)=>here(m).some(v=>capOf(v)[c]);
const rep=n=>{if(n>0&&G.rep>50)n*=1-(G.rep-50)/70;G.rep=clamp(G.rep+n,0,100)};
function finish(m,ok){MI.splice(MI.indexOf(m),1);if(m.blk)C.blocked.delete(m.blk);if(m.gl&&G.gl)ok?G.gl.ok++:G.gl.lost++;
  if(ok)for(const p of G.ppl)if(p.on&&m.vs.includes(p.on)){const r=rank(p);p.xp+=8+2*m.def.lvl;if(rank(p)>r&&rank(p)>1)on.say(`${p.n} ist jetzt: ${RANK[rank(p)][1]}`,'info')}
  const us=units(m);
  if(ok){const own=us.filter(v=>!v.ext),dirt=own.length?own.reduce((s,v)=>s+v.clean,0)/own.length:100;
    let p=m.pay*(.55+.45*m.st/100);const b=m.fast?Math.round(m.pay*.2/100)*100:0;p=Math.round(p/100)*100+b;
    pay(p);const r=(1+m.def.lvl*.25)*(m.st/100)*(dirt<45?.6:1);rep(r);const x=16+7*m.def.lvl;G.xp+=x;G.stat.ok++;
    on.say(`${m.t} abgeschlossen: +${p.toLocaleString('de-DE')} €${b?' mit Eilbonus':''}`,'ok',m);on.snd('ok');
    while(G.xp>=need(G.lvl)){G.xp-=need(G.lvl);G.lvl++;on.change('lvl')}}
  else{rep((-5-m.def.lvl*.5)*(m.gl?.35:1));G.stat.fail++;on.say(`${m.t}: Lage verloren, die Nachbarwehr übernimmt.`,'bad',m);on.snd('bad');if(G.rep<=0){G.over=1;on.change('over')}}
  for(const v of us)home(v);on.change('mis')}
const aidCost=c=>glOn()&&G.gl.free>0?0:Math.round(VEH[AID[c]].cost*.035/100)*100;
function requestAid(m,c){const k=AID[c],cost=aidCost(c);if(G.money<cost)return false;pay(-cost);if(!cost)G.gl.free--;
  const j=C.N[m.loc.a].j,i=C.N[m.loc.a].i<C.NX/2?0:C.NX,n=C.id(i,j),p=C.N[n],e=p.e[0][0];
  const v={id:nid++,k,ext:1,name:'Nachbarhilfe '+VEH[k].n,fuel:100,cond:100,clean:100,col:3,x:p.x,z:p.z,y:0,a:0,loc:{a:n,b:e,t:.02}};EXT.push(v);dispatch(m,[v]);on.change('veh');return true}

// Bedarf und Vorschlag
function gaps(m){const us=units(m),have=c=>us.reduce((s,v)=>s+(capOf(v)[c]||0),0),g={};
  for(const t of m.tasks)if(t.done<t.need)g[t.cap]=(g[t.cap]||0)+t.need-t.done;
  const r=[];for(const c in g)if(have(c)<Math.min(2,1)||(g[c]/have(c)>65))r.push([c,g[c],have(c)]);
  const tr=m.trp+m.tasks.filter(t=>t.tr&&t.done<t.need).length,T=us.filter(v=>VEH[v.k].trans==='pat').length;
  if(tr>T)r.push(['pat',tr-T,T]);
  const s=m.sus+(m.arr?0:m.hs?1:0),S=us.filter(v=>VEH[v.k].trans==='haft').reduce((a,v)=>a+(VEH[v.k].seats||1),0);
  if(s>S)r.push(['haft',s-S,S]);return r}
function suggest(m){const sel=[],pool=G.veh.filter(ready).map(v=>[v,etaTo(v,m.loc)]);
  const can=(v,c)=>c==='pat'||c==='haft'?(VEH[v.k].trans===c?1.5:0):capOf(v)[c]||0;
  for(const[c,g,h]of gaps(m)){
    let want=c==='pat'||c==='haft'?g*1.5:clamp(g/45,1,8)-h,got=sel.reduce((s,v)=>s+can(v,c),0);
    while(got<want){const o=pool.filter(p=>!sel.includes(p[0])&&can(p[0],c)>0).sort((a,b)=>a[1]/(1+.5*can(a[0],c))-b[1]/(1+.5*can(b[0],c)))[0];if(!o)break;sel.push(o[0]);got+=can(o[0],c)}}
  return sel}

// ---------- Personal: p.v = Stammfahrzeug (0 = Reserve), p.on = sitzt gerade auf, p.aw = Lehrgang oder verletzt ----------
function hireP(org,v=0,xp=0){let n;do n=VORN[irnd(0,VORN.length-1)]+' '+NACHN[irnd(0,NACHN.length-1)];while(G.ppl.some(p=>p.n===n));
  const p={id:nid++,n,org,v,on:v,xp,fat:0,sk:[],aw:null};G.ppl.push(p);return p}
const HIRE=3000,rank=p=>{let r=0;while(RANK[r+1]&&p.xp>=RANK[r+1][0])r++;return r};
function hire(org){if(crewUsed()>=crewMax()||G.money<HIRE)return false;pay(-HIRE);hireP(org);crews();on.change('veh');return true}
function dismiss(p){if(p.v||p.on||p.aw)return false;G.ppl.splice(G.ppl.indexOf(p),1);return true}
const capOf=v=>v.ext?VEH[v.k].cap:v.cap||VEH[v.k].cap;
const duty=v=>{if(glOn()&&G.gl.strat==='voll')return true;const h=hour(),d=h>=6&&h<18;return v.plan==='t'?d:v.plan==='n'?!d:true};
const why=v=>v.ext?'':!duty(v)?'Hat gerade frei':(v.crew||0)<Math.ceil(VEH[v.k].crew/2)?'Zu wenig Leute':VEH[v.k].fly&&glOn()&&G.gl.k==='sturm'?'Bei Sturm am Boden':'';
function crews(){ // Werte je Fahrzeug aus der Besatzung ableiten
  for(const v of G.veh){const d=VEH[v.k],c=G.ppl.filter(p=>p.on===v.id),n=c.length||1,cap={...d.cap},k={};v.crew=c.length;v.fat=c.reduce((s,p)=>s+p.fat,0)/n;
    for(const p of c)for(const s of p.sk)k[s]=(k[s]||0)+1;for(const s in k){if(d.cap[s])cap[s]=d.cap[s]*(1+.15*Math.min(3,k[s]));else if(k[s]>1&&s!=='sek')cap[s]=1}
    v.cap=cap;v.pf=(.5+.5*Math.min(1,c.length/d.crew))*(1+.06*c.reduce((s,p)=>s+rank(p),0)/n)*(1-.4*clamp((v.fat-60)/40,0,1))}}
const kursCost=()=>cnt('schul')?6000:12000,kursT=()=>cnt('schul')?120:240;
function kurs(p,c){if(p.aw||p.sk.length>1||p.sk.includes(c)||G.money<kursCost()||busyP(p))return false;pay(-kursCost());p.aw={k:'kurs',c,t:kursT()};p.on=0;relief();crews();on.change('veh');return true}
const busyP=p=>{const v=p.on&&G.veh.find(v=>v.id===p.on);return!!v&&v.st!=='base'};
function assign(p,v){ // auf ein Fahrzeug setzen; wer dort am wenigsten erfahren ist, übernimmt den alten Platz
  if(p.v===v.id||VEH[v.k].org!==p.org)return false;const old=p.v,a=old&&G.veh.find(x=>x.id===old);if(v.st!=='base'||(a&&a.st!=='base')||busyP(p))return false;
  const t=G.ppl.filter(q=>q.v===v.id);if(t.length>=VEH[v.k].crew){const q=t.sort((a,b)=>a.sk.length-b.sk.length||a.xp-b.xp)[0];q.v=old;q.on=q.aw?0:old}
  for(const q of G.ppl)if(!q.v&&q.on===v.id)q.on=0;p.v=v.id;p.on=p.aw?0:v.id;relief();crews();on.change('veh');return true}
function relief(){ // Ablösung auf der Wache: Müde gehen, Ausgeruhte und Stammkräfte kommen
  for(const v of G.veh){if(v.st!=='base')continue;const d=VEH[v.k],on_=()=>G.ppl.filter(p=>p.on===v.id),fresh=l=>G.ppl.filter(p=>!p.v&&!p.on&&!p.aw&&p.org===d.org&&p.fat<l).sort((a,b)=>a.fat-b.fat)[0];
    for(const p of on_())if(p.fat>65){const r=fresh(30);if(r){p.on=0;r.on=v.id}}
    for(const p of G.ppl)if(p.v===v.id&&!p.on&&!p.aw&&(p.fat<15||on_().length<d.crew)){const r=on_().find(q=>!q.v);if(on_().length<d.crew)p.on=v.id;else if(r){r.on=0;p.on=v.id}}
    while(on_().length<d.crew){const r=fresh(60);if(!r)break;r.on=v.id}}}
function hurt(m){const c=G.ppl.filter(p=>p.on&&here(m).some(v=>v.id===p.on));if(!c.length)return;const p=c[irnd(0,c.length-1)];p.aw={k:'krank',t:200};p.on=0;on.say(`${p.n} wurde verletzt und fällt eine Weile aus.`,'bad')}
let pT=0;function tickP(dt){pT+=dt;if(pT<.5)return;dt=pT;pT=0;const S={};for(const v of G.veh)S[v.id]=v;const hard=glOn()?G.gl.strat==='voll'?2:1.1:1;
  for(const p of G.ppl){if(p.aw){p.fat=Math.max(0,p.fat-dt*.4);p.aw.t-=dt;if(p.aw.t<=0){if(p.aw.k==='kurs'){p.sk.push(p.aw.c);G.stat.kurs++;on.say(`${p.n} hat den Lehrgang ${KNAME[p.aw.c]} bestanden.`,'ok')}else on.say(`${p.n} ist wieder im Dienst.`,'info');p.aw=null}continue}
    const v=S[p.on],w=v&&!['base','park','yard','serv'].includes(v.st);p.fat=clamp(p.fat+dt*(w?.16*hard:v&&duty(v)?-.28:-.6),0,100)}
  relief();crews()}

// ---------- Großlagen ----------
const glOn=()=>!!G.gl&&G.gl.ph==='on';
function startGL(k){const h=hour(),l=Object.keys(GLT).filter(x=>x!==G.lastGL&&(x!=='strom'||h>16||h<3));k=k||l[irnd(0,l.length-1)];
  G.lastGL=k;G.gl={k,ph:'warn',t:30,n:clamp(Math.round(4+G.veh.length*.7+G.lvl*.4),6,20),ok:0,lost:0,next:2,free:0,strat:''};on.snd('warn');on.change('gl')}
function setStrat(s){const g=G.gl;if(!g||g.strat)return;g.strat=s;if(s==='hilfe')g.free=6;if(s==='warn')g.n=Math.ceil(g.n*.67);g.total=g.n;if(s==='voll')on.say('Vollalarm: Alle Schichten sind im Dienst.','info')}
function tickGL(dt){const g=G.gl;if(!g.strat)return;
  if(g.ph==='warn'){g.t-=dt;if(g.k!=='strom'){G.wet=1;G.rainT=60}if(g.t>0)return;g.ph='on';on.say(GLT[g.k].n+' über '+G.city+'!','bad');on.snd('warn');
    if(g.k==='flut'){const b=[...C.bridges],o=b[irnd(0,b.length-1)];g.br=b.filter(i=>i!==o).map(i=>C.ek(C.id(i,C.river),C.id(i,C.river+1)));g.br.forEach(k=>C.blocked.add(k))}on.change('mis')}
  if(g.k!=='strom'){G.wet=1;G.rainT=40}
  g.next-=dt;if(g.n>0&&g.next<=0){if(MI.length<maxCalls()){const p=[];for(const id in GLT[g.k].m){const d=MIS.find(m=>m.id===id);if(d.lvl<=G.lvl)for(let i=0;i<GLT[g.k].m[id];i++)p.push(id)}
      const m=spawn(p[irnd(0,p.length-1)]);if(m){m.gl=1;m.k*=1.2;m.bonus+=25;m.evs=[];g.n--}g.next=clamp(66/(G.veh.length+3),4,12)*rnd(.7,1.3)}else g.next=2}
  if(g.n<=0&&!MI.some(m=>m.gl))endGL()}
function endGL(){const g=G.gl,n=g.ok+g.lost,q=n?g.ok/n:1;(g.br||[]).forEach(k=>C.blocked.delete(k));G.gl=null;G.rainT=8;G.next=25;G.glT=rnd(850,1250);
  g.q=q;g.bonus=Math.round(n*q*(3000+G.lvl*400)/1000)*1000;pay(g.bonus);rep((q-.5)*16);G.stat.gl++;on.snd(q>.6?'goal':'bad');on.change('glend',g)}

// ---------- Zeit ----------
const hour=()=>(G.t/60)%24,isNight=()=>{const h=hour();return h<6||h>=21},day=()=>1+Math.floor(G.t/1440);
function step(dt){
  if(!G||G.over)return;const h0=Math.floor((G.t-360)/1440);G.t+=dt*2;
  if(Math.floor((G.t-360)/1440)>h0){const inc=Math.round(G.rep*420),out=G.veh.length*500+G.ppl.length*260+G.bases.length*1500;pay(inc-out);on.say(`Tagesabrechnung: Stadt zahlt ${inc.toLocaleString('de-DE')} €, Unterhalt ${out.toLocaleString('de-DE')} €`,'ok')}
  G.rainT-=dt;if(G.rainT<0){G.wet=!G.wet;G.rainT=G.wet?rnd(70,150):rnd(220,480);if(G.wet)on.say('Der Wetterdienst meldet Regen.','info')}
  G.rain+=((G.wet?1:0)-G.rain)*Math.min(1,dt*.25);
  if(G.gl)tickGL(dt);else{if(G.lvl>2&&(G.glT-=dt)<0&&!MI.some(m=>m.ev))startGL();}
  if(!G.gl)G.next-=dt;if(!G.gl&&G.next<=0){if(MI.length<maxCalls()){G.next=MI.length||G.stat.ok?rnd(26,46)/(1+G.veh.length*.05):4;spawn(G.stat.ok+G.stat.fail<1&&!MI.length?'muell':0)}else G.next=5}
  for(const v of G.veh)tickV(v,dt);for(const v of EXT)tickV(v,dt);
  for(let i=EXT.length;i--;)if(EXT[i].gone)EXT.splice(i,1);
  tickP(dt);for(const m of[...MI])tickM(m,dt);
  const g=GOALS[G.goal];if(g&&g[1](G)>=g[2]){pay(g[3]);G.goal++;on.say(`Ziel erreicht: ${g[0]}. +${g[3].toLocaleString('de-DE')} €`,'ok');on.snd('goal');on.change('goal')}}

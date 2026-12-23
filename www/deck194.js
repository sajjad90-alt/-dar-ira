/* Orthogonal grillage for one connected roof deck. cm plan coordinates, metre spans, kN.
   1.9.7 rebuild. Common vertical DOF and two continuous slopes per node. Constant
   uncracked slab stiffness normalised to 1 per unit width. No twisting stiffness:
   the moment field satisfies equilibrium without torsional moments, which is on
   the safe side for bending strength and over-estimates elastic deflection.
   Live load is solved per zone so every envelope value comes from one
   simultaneous pattern. Members lying on a wall line carry their load straight
   to the wall and give no end fixity to the strip that continues past the wall end. */
(function(root){
'use strict';
const G=typeof module==='object'?require('./orthogonal'):root.HouseOrthogonal;
const inside=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const good=r=>r&&[r.x,r.y,r.w,r.h].every(Number.isFinite)&&r.w>0&&r.h>0;
const SNAP=4; // cm. Grid lines closer than this are merged so no sliver member appears.
function intervals(vals,step=60){
 const v=[...new Set(vals)].sort((a,b)=>a-b),a=[v[0]];
 for(let j=1;j<v.length;j++){
  const gap=v[j]-v[j-1],n=Math.ceil(gap/step);
  for(let k=1;k<=n;k++)a.push(k===n?v[j]:v[j-1]+gap*k/n);
 }
 return a;
}
// Walls are knife-edge supports on their centre lines. Every other grid line that falls
// inside the wall width, or within 8 cm of it, moves onto that centre line, so no stub
// member shorter than the slab depth joins a free strip to a rigid support.
// Centre lines closer than 13.5 cm share one mean line.
function snapper(fixed,other,limit){
 const clusters=[],plain=[];
 for(const f of [...fixed].sort((a,b)=>a.v-b.v)){
  const c=clusters.at(-1);
  if(c&&f.v-c.lo<=13.5){c.hi=f.v;c.t=Math.max(c.t,f.t)}else clusters.push({lo:f.v,hi:f.v,t:f.t});
 }
 for(const c of clusters){c.pos=(c.lo+c.hi)/2;c.reach=c.t/2+8+(c.hi-c.lo)/2}
 const at=v=>{
  let best=null;
  for(const c of clusters)if(Math.abs(v-c.pos)<=c.reach+1e-9&&(!best||Math.abs(v-c.pos)<Math.abs(v-best.pos)))best=c;
  if(best)return best.pos;
  return plain.find(k=>Math.abs(k-v)<SNAP)??v;
 };
 for(const v of [0,limit,...[...new Set(other)].sort((a,b)=>a-b)])if(v>=0&&v<=limit&&at(v)===v&&!plain.includes(v)&&!clusters.some(c=>c.pos===v))plain.push(v);
 return {list:[...clusters.map(c=>c.pos),...plain].filter(v=>v>=0&&v<=limit),at};
}
function geometry(floor,next,panels,faces,opt={}){
 const supports=[],rects=[],voids=[],balconies=[],alerts=[],seen=new Set();
 for(const f of faces){
  const key=[f.axis,f.center,f.lo,f.hi].join('/');
  const line={axis:f.axis,at:f.center,lo:f.lo,hi:f.hi,t:f.thickness,f};
  supports.push(line);
  if(seen.has(key))continue;
  seen.add(key);
  const a=f.center-f.thickness/2,b=f.lo-f.thickness/2,l=f.hi-f.lo+f.thickness;
  rects.push(f.axis==='x'?{x:a,y:b,w:f.thickness,h:l}:{x:b,y:a,w:l,h:f.thickness});
 }
 for(const p of panels)rects.push(...G.tiles(p.r));
 for(const r of floor.rooms.filter(r=>r.kind==='court'))voids.push(...G.tiles(r));
 const st=opt.closed?null:good(floor.stair)?floor.stair:null;
 if(st)voids.push(st);
 const sides=[];
 if(st)for(const axis of ['x','y']){
  const vertical=axis==='x',lo=vertical?st.y:st.x,hi=lo+(vertical?st.h:st.w);
  for(const at of vertical?[st.x,st.x+st.w]:[st.y,st.y+st.h]){
   const near=supports.filter(s=>s.axis===axis&&Math.abs(at-s.at)<=s.t/2+.01&&s.hi>lo&&s.lo<hi);
   const cuts=[...new Set([lo,hi,...near.flatMap(s=>[Math.max(lo,s.lo),Math.min(hi,s.hi)])])].sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j++){
    const on=near.filter(s=>s.lo<=cuts[j-1]&&s.hi>=cuts[j]);
    sides.push({axis,at,lo:cuts[j-1],hi:cuts[j],supported:on.length>0,wall:on[0]||null});
   }
  }
 }
 for(const b of next?.balconies||[]){
  const support=good(b)&&supports.find(s=>s.axis==='y'&&!s.f.sign&&Math.abs(s.at-s.t/2-b.y-b.h)<.01&&s.lo<=b.x&&s.hi>=b.x+b.w);
  if(!support||rects.some(r=>Math.min(r.x+r.w,b.x+b.w)-Math.max(r.x,b.x)>0&&Math.min(r.y+r.h,b.y+b.h)-Math.max(r.y,b.y)>0)){
   alerts.push('شرفة غير مدرجة • لم يتطابق كامل جذرها مع رباط أمامي مستقل أو تداخلت مع جزء مسقّف.');continue;
  }
  const r={x:b.x,y:b.y,w:b.w,h:b.h,balcony:true,root:support.at};
  balconies.push(r);rects.push(r);
 }
 const {width:W,length:H}=floor.config,step=opt.mesh||60;
 const extra=opt.beams||[],patches=opt.patches||[];
 const sx=snapper(supports.filter(s=>s.axis==='x').map(s=>({v:s.at,t:s.t})),[...[...rects,...voids,...patches].flatMap(r=>[r.x,r.x+r.w]),...extra.filter(b=>b.axis==='x').map(b=>b.at),...extra.filter(b=>b.axis==='y').flatMap(b=>[b.lo,b.hi])],W);
 const sy=snapper(supports.filter(s=>s.axis==='y').map(s=>({v:s.at,t:s.t})),[...[...rects,...voids,...patches].flatMap(r=>[r.y,r.y+r.h]),...extra.filter(b=>b.axis==='y').map(b=>b.at),...extra.filter(b=>b.axis==='x').flatMap(b=>[b.lo,b.hi])],H);
 for(const s of supports)s.g=(s.axis==='x'?sx:sy).at(s.at);
 for(const s of sides)s.g=(s.axis==='x'?sx:sy).at(s.at);
 // The ring beam of a wall that reaches the balcony root runs on along the balcony side.
 const arms=[];
 for(const b of balconies)for(const x of [b.x,b.x+b.w]){
  const g=sx.at(x);
  if(supports.some(s=>s.axis==='x'&&Math.abs(s.g-g)<1e-5&&s.lo<=b.root+s.t&&s.hi>b.root)&&!arms.some(a=>a.g===g&&a.bal===b))arms.push({at:g,g,lo:b.y,hi:b.root,bal:b});
 }
 const X=intervals(sx.list,step),Y=intervals(sy.list,step);
 // Classify cells against outlines moved onto the same grid lines.
 const fit=r=>{const x=sx.at(r.x),y=sy.at(r.y);return {x,y,w:sx.at(r.x+r.w)-x,h:sy.at(r.y+r.h)-y}};
 const live=r=>r.w>0&&r.h>0;
 const gRects=rects.map(fit).filter(live),gVoids=voids.map(fit).filter(live),gBal=balconies.map(b=>({...fit(b),z:0,src:b}));
 const zones=panels.map(p=>({kind:'room',name:p.r.name,panel:p}));
 balconies.forEach(b=>{b.z=zones.length;zones.push({kind:'bal',name:'شرفة',bal:b})});
 const wallZone=zones.length;zones.push({kind:'wall',name:'فوق الجدران'});
 const tiles=panels.map(p=>G.tiles(p.r).map(fit).filter(live));
 for(const b of gBal)b.z=b.src.z;
 const cells=[];let area=0;
 for(let j=1;j<Y.length;j++)for(let k=1;k<X.length;k++){
  const x=(X[k-1]+X[k])/2,y=(Y[j-1]+Y[j])/2;
  if(!gRects.some(r=>inside(r,x,y))||gVoids.some(r=>inside(r,x,y)))continue;
  const bal=gBal.find(r=>inside(r,x,y));
  let z=bal?bal.z:tiles.findIndex(ts=>ts.some(t=>inside(t,x,y)));
  if(z<0)z=wallZone;
  const cell={x:X[k-1],y:Y[j-1],w:X[k]-X[k-1],h:Y[j]-Y[j-1],bal:!!bal,z,pD:0};
  for(const p of patches){
   const ox=Math.min(cell.x+cell.w,p.x+p.w)-Math.max(cell.x,p.x),oy=Math.min(cell.y+cell.h,p.y+p.h)-Math.max(cell.y,p.y);
   if(ox>0&&oy>0){const part=p.D*ox*oy/(p.w*p.h);cell.pD+=part/(cell.w*cell.h/1e4);p.applied=(p.applied||0)+part}
  }
  cells.push(cell);area+=cell.w*cell.h/10000;
 }
 for(const p of patches)if(Math.abs((p.applied||0)-p.D)>1e-6*Math.max(1,p.D))alerts.push('حمل مركز خارج السطح المسقّف أو فوق فراغ • نُقل '+(p.applied||0).toFixed(1)+' من '+p.D.toFixed(1)+' kN. صحّح موضعه.');
 // Exact covered area from the unsnapped edges. The wall-top strips lost by snapping are
 // loaded straight onto the walls in analyse.
 const ex=[...new Set([...rects,...voids].flatMap(r=>[r.x,r.x+r.w]))].sort((a,b)=>a-b),ey=[...new Set([...rects,...voids].flatMap(r=>[r.y,r.y+r.h]))].sort((a,b)=>a-b);
 let exact=0;
 for(let j=1;j<ey.length;j++)for(let k=1;k<ex.length;k++){
  const x=(ex[k-1]+ex[k])/2,y=(ey[j-1]+ey[j])/2;
  if(x<0||x>W||y<0||y>H||!rects.some(r=>inside(r,x,y))||voids.some(r=>inside(r,x,y)))continue;
  exact+=(ex[k]-ex[k-1])*(ey[j]-ey[j-1])/1e4;
 }
 return {X,Y,W,H,cells,supports,voids,st,sides,balconies,alerts,area:exact,mesh:area,lost:Math.max(0,exact-area),zones,wallZone,step,beams:extra,patches,arms,snap:{x:sx.at,y:sy.at}};
}
// Banded Cholesky with diagonal scaling. Reject mechanisms instead of adding springs.
function solve(n,bw,elements,rhs){
 if(n*(bw+1)>9000000||n*bw*bw>900000000)throw Error('شبكة كبيرة تحتاج تحليلاً مستقلاً');
 const A=Array.from({length:n},()=>new Float64Array(bw+1));
 for(const {d,K} of elements)for(let i=0;i<4;i++)for(let j=0;j<4;j++)
  if(d[j]>=0&&d[i]>=d[j])A[d[i]][d[i]-d[j]]+=K[i][j];
 const scale=A.map(r=>Math.sqrt(r[0]));
 for(let i=0;i<n;i++){
  const lo=Math.max(0,i-bw),Ai=A[i];
  for(let j=lo;j<=i;j++){
   const Aj=A[j];
   let a=Ai[i-j]/(scale[i]*scale[j]);
   for(let k=Math.max(lo,j-bw);k<j;k++)a-=Ai[i-k]*Aj[j-k];
   if(i===j&&!(a>1e-12))throw Error('تعذر اتزان شبكة السقف. راجع اتصال السطح والمساند');
   Ai[i-j]=i===j?Math.sqrt(a):a/Aj[0];
  }
 }
 return rhs.map(f=>{
  const u=new Float64Array(n);
  for(let i=0;i<n;i++){
   let v=f[i]/scale[i];
   for(let j=Math.max(0,i-bw);j<i;j++)v-=A[i][i-j]*u[j];
   u[i]=v/A[i][0];
  }
  for(let i=n-1;i>=0;i--){
   for(let j=i+1;j<=Math.min(i+bw,n-1);j++)u[i]-=A[j][j-i]*u[j];
   u[i]/=A[i][0];
  }
  return u.map((v,i)=>v/scale[i]);
 });
}
function analyse(deck,D,L,balLive,edgeLoad,depth=0,frame=null,opt={}){
 const released=new Set(opt.released||[]),lost=[];
 let result;
 // Compression-only contact. A wall node is released when the pattern that
 // unloads it most leaves a tension larger than the weight resting on it.
 for(let pass=0;pass<8;pass++){
  result=core(deck,D,L,balLive,edgeLoad,depth,frame,opt,released);
  if(!opt.hold)break;
  const bad=result.nodes.filter(p=>p.sup&&p.Rmin<-opt.hold(p)-1e-3);
  if(!bad.length)break;
  if(pass===7){result.unsettled=true;break}
  for(const p of bad){released.add(p.key);lost.push({x:p.x,y:p.y,R:p.Rmin})}
 }
 result.released=lost;
 delete result.nodes;
 return result;
}
function core(deck,D,L,balLive,edgeLoad,depth,frame,opt,released){
 for(const t of deck.sides||[])t.framed=false;
 const nodes=new Map(),members=new Map(),{X,Y,supports,cells,balconies}=deck;
 const lines=opt.lines||[];
 const nz=Math.max(deck.zones?.length||0,1+Math.max(0,...cells.map(c=>c.z||0)))+(lines.length?1:0),stairZone=nz-1;
 // 2.2.0: ACI 318M-14 6.4.3.3. Live load not above three quarters of dead load may act on all panels at once.
 const LZ=opt.single?1:nz,lz=z=>opt.single?0:z,NC=1+LZ;
 const coord=(x,y)=>x.toFixed(5)+'/'+y.toFixed(5);
 const sg=s=>s.g??s.at,sn=(axis,v)=>deck.snap?deck.snap[axis](v):v;
 function point(x,y){
  const key=coord(x,y);
  if(!nodes.has(key)){
   const walls=supports.filter(s=>{
    const [at,t]=s.axis==='x'?[x,y]:[y,x];
    return Math.abs(at-sg(s))<1e-5&&t>=s.lo-s.t/2-8.5&&t<=s.hi+s.t/2+8.5;
   });
   nodes.set(key,{key,x,y,walls,sup:walls.length>0&&!released.has(key),dirs:{},use:{x:0,y:0},reaction:new Float64Array(NC),zs:new Set()});
  }
  return nodes.get(key);
 }
 function side(a,b,axis,t,cell,sign){
  const key=a.key+'-'+b.key;
  if(!members.has(key))members.set(key,{a,b,axis,t:0,q:new Float64Array(NC),zs:new Set()});
  const e=members.get(key),z=cell.z||0;
  e[sign]=t;e.zs.add(z);
  e.t+=t;e.q[0]+=(D+(cell.pD||0))*t/2;e.q[1+lz(z)]+=(cell.bal?balLive:L)*t/2;
 }
 for(const cell of cells){
  const {x,y,w,h}=cell,a=point(x,y),b=point(x+w,y),c=point(x,y+h),d=point(x+w,y+h);
  for(const p of [a,b,c,d])p.zs.add(cell.z||0);
  side(a,b,'x',h/200,cell,'after');side(c,d,'x',h/200,cell,'before');side(a,c,'y',w/200,cell,'after');side(b,d,'y',w/200,cell,'before');
 }
 const edges=[...members.values()];
 // Stair and other line loads along a mesh line. Support convention: axis x is the line x = at.
 for(const line of lines){
  const k=line.axis==='x'?'y':'x';
  // Share by overlap with the loaded length, so the total is exact on any mesh.
  const lo=line.lo,hi=line.hi,at=sn(line.axis,line.at);
  const row=edges.filter(e=>e.axis===k&&Math.abs(e.a[line.axis]-at)<1e-5).map(e=>[e,Math.min(hi,e.b[k])-Math.max(lo,e.a[k])]).filter(x=>x[1]>1e-6);
  const len=row.reduce((s,x)=>s+x[1],0);
  if(!len){line.lost=true;continue}
  for(const [e,o] of row){const l=(e.b[k]-e.a[k])/100;e.q[0]+=line.D*o/len/l;e.q[1+lz(stairZone)]+=line.L*o/len/l;e.zs.add(stairZone)}
 }
 // Parapet line load on the free front edge of each balcony. Total kept exact after snapping.
 for(const r of balconies){
  const row=edges.filter(e=>e.axis==='x'&&Math.abs(e.a.y-sn('y',r.y))<.001&&e.a.x>=sn('x',r.x)-.001&&e.b.x<=sn('x',r.x+r.w)+.001);
  const len=row.reduce((s,e)=>s+(e.b.x-e.a.x)/100,0);
  for(const e of row)e.q[0]+=edgeLoad*r.w/100/len;
 }
 // A trimmer or an added beam shares mesh displacements and rotation along its axis.
 // Only actual wall nodes have prescribed vertical displacement.
 const trimmers=[];
 if(frame&&(deck.st||deck.beams?.length)){
  const {b,h,slab,rc}=frame; // m, downstand below slab, kN/m3
  const free=(deck.sides||[]).filter(s=>!s.supported);
  const along=s=>s.axis==='x'?'y':'x';
  const long=deck.st&&deck.st.h>=deck.st.w?'x':'y';
  free.sort((a,b)=>(b.axis===long)-(a.axis===long));
  const connect=function(s,added){
   const k=along(s),row=edges.filter(e=>e.axis===k&&Math.abs(e.a[s.axis]-sg(s))<1e-5)
    .sort((a,b)=>a.a[k]-b.a[k]);
   const stop=p=>p.sup||trimmers.some(t=>t.axis!==s.axis&&t.parts.some(e=>e.a===p||e.b===p));
   const lo=sn(k,s.lo),hi=sn(k,s.hi);
   let i=row.findIndex(e=>e.a[k]>=lo-1e-5);
   if(i<0||row[i].a[k]>=hi)return;
   while(i>0&&!stop(row[i].a)&&row[i-1].b===row[i].a)i--;
   if(!stop(row[i].a))return;
   let j=i;
   while(row[j].b[k]<hi-1e-5||!stop(row[j].b)){
    if(row[j+1]?.a!==row[j].b)return;
    j++;
   }
   const parts=row.slice(i,j+1);
   if(parts.some(e=>e.trim))return;
   const t={axis:s.axis,at:s.at,g:sg(s),lo:parts[0].a[k],hi:parts.at(-1).b[k],parts,pos:0,neg:0,V:0,MD:0,ML:0,added:!!added,
    ends:[parts[0].a,parts.at(-1).b].map(p=>({x:p.x,y:p.y,wall:p.sup}))};
   // Incremental gross rectangular EI relative to a metre of slab.
   for(const e of parts){
    e.trim=t;e.extra=b*(((slab+h)/slab)**3-1);
    e.q[0]+=b*h*rc;e.a.tr=e.b.tr=true;
   }
   parts[0].endA=true;parts.at(-1).endB=true;t.Ra=0;t.Rb=0;
   trimmers.push(t);s.framed=true;
  };
  for(let pass=0;pass<2;pass++)for(const s of free)if(!s.framed)connect(s);
  if(free.some(s=>!s.framed))deck.alerts.push('تعذر وصل بعض حواف الدرج بمسندين. يلزم تحديد مسار الرباط.');
  for(const s of deck.beams||[]){
   s.g=sn(s.axis,s.at);s.framed=false;connect(s,true);
   if(!s.framed&&!s.warned){s.warned=true;deck.alerts.push('تعذر وصل الجسر المضاف بمسندين حقيقيين. عدّل موضعه.')}
  }
 }
 if(frame)for(const arm of deck.arms||[]){
  const {b,h,slab,rc}=frame;
  const parts=edges.filter(e=>e.axis==='y'&&!e.trim&&Math.abs(e.a.x-arm.g)<1e-5&&e.a.y>=sn('y',arm.lo)-1e-5&&e.b.y<=sn('y',arm.hi)+1e-5).sort((p,q)=>p.a.y-q.a.y);
  if(!parts.length)continue;
  const root=parts.at(-1).b;
  const t={axis:'x',at:arm.at,g:arm.g,lo:parts[0].a.y,hi:root.y,parts,pos:0,neg:0,V:0,MD:0,ML:0,arm:true,Ra:0,Rb:0,ends:[{x:root.x,y:root.y,wall:root.sup}]};
  for(const e of parts){e.trim=t;e.extra=b*(((slab+h)/slab)**3-1);e.q[0]+=b*h*rc;e.a.tr=e.b.tr=true}
  parts.at(-1).endB=true;
  trimmers.push(t);
 }
 for(const e of edges){
  // Both ends on rigid wall nodes. No bending model. Load goes straight to the wall.
  e.on=!(e.a.sup&&e.b.sup);
  if(e.on){e.a.use[e.axis]++;e.b.use[e.axis]++}
 }
 let n=0,bw=0;
 const order=X.length<Y.length?(a,b)=>a.y-b.y||a.x-b.x:(a,b)=>a.x-b.x||a.y-b.y;
 for(const p of [...nodes.values()].sort(order)){
  p.v=p.sup?-1:n++;
  for(const k of ['x','y'])p.dirs[k]=p.use[k]?n++:-1;
 }
 const rhs=Array.from({length:NC},()=>new Float64Array(n)),els=edges.filter(e=>e.on),total=new Float64Array(NC);
 // 2.2.0 twisting stiffness. A strip along x twists when the slope across it changes between
 // its ends. Torsion constant h^3/6 per unit width in each direction, G = E/2(1+nu), nu = 0.2,
 // so GJ = EI/(1+nu) with EI normalised to 1 per unit width. Stair beams keep no torsion.
 const twists=[];
 if(opt.twist)for(const e of edges){
  if(e.trim||!(e.t>0))continue;
  const o=e.axis==='x'?'y':'x',da=e.a.dirs[o],db=e.b.dirs[o],l=(e.b[e.axis]-e.a[e.axis])/100;
  if(da<0||db<0||!(l>0))continue;
  const k=e.t/1.2/l;
  twists.push({e,d:[da,-1,db,-1],K:[[k,0,-k,0],[0,0,0,0],[-k,0,k,0],[0,0,0,0]],k});
  bw=Math.max(bw,Math.abs(da-db));
 }
 const moment=[[0,0],[0,0]]; // load first moments about the origin: [case D, case L][x,y]
 for(const e of edges){
  const {a,b,axis,t,q}=e,l=(b[axis]-a[axis])/100;
  e.l=l;
  for(let k=0;k<NC;k++){
   total[k]+=q[k]*l;
   const m=moment[k?1:0];m[0]+=q[k]*l*(a.x+b.x)/200;m[1]+=q[k]*l*(a.y+b.y)/200;
  }
  if(!e.on){
   for(let k=0;k<NC;k++){a.reaction[k]+=q[k]*l/2;b.reaction[k]+=q[k]*l/2}
   continue;
  }
  e.d=[a.v,a.dirs[axis],b.v,b.dirs[axis]];
  const ids=e.d.filter(v=>v>=0);bw=Math.max(bw,Math.max(...ids)-Math.min(...ids));
  e.K=[[12,6*l,-12,6*l],[6*l,4*l*l,-6*l,2*l*l],[-12,-6*l,12,-6*l],[6*l,2*l*l,-6*l,4*l*l]].map(r=>r.map(v=>(t+(e.extra||0))*v/l**3));
  const shape=[l/2,l*l/12,l/2,-l*l/12];
  e.F=[];
  for(let k=0;k<NC;k++){
   const w=q[k];
   e.F.push(w?shape.map((v,i)=>{if(e.d[i]>=0)rhs[k][e.d[i]]+=v*w;return v*w}):null);
  }
 }
 if(!edges.length)throw Error('لا يوجد مسطح متصل');
 const U=n?solve(n,bw,[...els,...twists],rhs):rhs;
 for(const w of twists){
  // Twisting moment per metre width for the factored cases. Added to both faces, Wood and Armer.
  const T=k=>w.k*(U[k][w.d[2]]-U[k][w.d[0]])/w.e.t;
  let live=0;for(let k=1;k<NC;k++)live+=Math.abs(T(k));
  w.e.mxy=Math.max(1.4*Math.abs(T(0)),Math.abs(1.2*T(0))+1.6*live);
 }
 let peakNode=null,pos=0,neg=0,shear=0,top=null,bottom=null,localShear=0;
 const env={x:{pos:0,neg:0},y:{pos:0,neg:0}},hot=[],field=[]; // hot: every hogging peak above 8 kN·m/m with its place
 const zr=Array.from({length:nz},()=>({x:{pos:0,neg:0,sD:0,sDL:0,nD:0,nDL:0},y:{pos:0,neg:0,sD:0,sDL:0,nD:0,nDL:0},shear:0}));
 const tension={x:[[],[]],y:[[],[]]};
 const sections=new Map();
 const R=Array.from({length:NC},()=>[0,0,0,0]);
 for(const e of els){
  const {a,b,t,l,d,K,F,q}=e,W=t+(e.extra||0);
  for(let k=0;k<NC;k++){
   const u=U[k],r=R[k],f=F[k];
   for(let i=0;i<4;i++){
    let v=f?-f[i]:0;
    for(let j=0;j<4;j++)if(d[j]>=0)v+=K[i][j]*u[d[j]];
    r[i]=v;
   }
   a.reaction[k]-=r[0];b.reaction[k]-=r[2];
  }
  // Downward displacement positive. Internal sagging moment positive.
  const M=(k,x)=>R[k][1]-R[k][0]*x-q[k]*x*x/2,V=(k,x)=>R[k][0]+q[k]*x;
  const sum=(fn,x,part)=>{let s=0;for(let k=1;k<NC;k++){const v=fn(k,x);if(part>0?v>0:part<0?v<0:true)s+=v}return s};
  const wAll=g=>{let s=0;for(let k=1;k<NC;k++)s+=q[k];return g[0]*q[0]+g[1]*s};
  const vAll=g=>g[0]*R[0][0]+g[1]*sum((k)=>R[k][0],0,0);
  if(!e.ranges){
   e.ranges=[[0,l]];
   const cross=a[e.axis==='x'?'y':'x'];
   for(const s of supports){
    if(s.axis!==e.axis||cross<s.lo-s.t/2||cross>s.hi+s.t/2)continue;
    const start=(sg(s)-s.t/2-a[e.axis])/100-depth,finish=(sg(s)+s.t/2-a[e.axis])/100+depth;
    e.ranges=e.ranges.flatMap(([lo,hi])=>[[lo,Math.min(hi,start)],[Math.max(lo,finish),hi]].filter(([i,j])=>j-i>1e-7));
   }
  }
  const stations=[0,l/2,l];
  for(const g of [[1.4,0],[1.2,1.6]]){
   const w=wAll(g),v0=vAll(g);
   if(w>0){const z=-v0/w;if(z>0&&z<l)stations.push(z)}
  }
  let ePos=0,eNeg=0,eV=0,eLocal=0,posAt=0,negAt=0,rawPos=-Infinity,rawNeg=-Infinity;
  for(const g of [[1.4,0],[1.2,1.6]]){
   for(const x of stations){
    const hi=g[0]*M(0,x)+g[1]*sum(M,x,1),lo=g[0]*M(0,x)+g[1]*sum(M,x,-1);
    if(hi>ePos){ePos=hi;posAt=x}
    if(-lo>eNeg){eNeg=-lo;negAt=x}
    rawPos=Math.max(rawPos,hi);rawNeg=Math.max(rawNeg,-lo);
   }
   for(const x of [0,l])eLocal=Math.max(eLocal,Math.abs(g[0]*V(0,x)+g[1]*sum(V,x,1)),Math.abs(g[0]*V(0,x)+g[1]*sum(V,x,-1)));
   for(const x of e.ranges.flat())eV=Math.max(eV,Math.abs(g[0]*V(0,x)+g[1]*sum(V,x,1)),Math.abs(g[0]*V(0,x)+g[1]*sum(V,x,-1)));
  }
  // Service moments for the effective moment of inertia. D alone, then D with the worst live pattern.
  let sD=0,sDL=0,nD=0,nDL=0;
  for(const x of stations){
   const m=M(0,x);
   sD=Math.max(sD,m);sDL=Math.max(sDL,m+sum(M,x,1));nD=Math.max(nD,-m);nDL=Math.max(nDL,-m-sum(M,x,-1));
  }
  if(e.trim){
   // Composite mesh line. Actions are for the whole stiffened strip.
   const tr=e.trim;
   tr.pos=Math.max(tr.pos,ePos);tr.neg=Math.max(tr.neg,eNeg);tr.V=Math.max(tr.V,eLocal);
   let mD=0,mL=0;
   for(const x of stations){mD=Math.max(mD,Math.abs(M(0,x)));mL=Math.max(mL,sum(M,x,1),-sum(M,x,-1))}
   tr.MD=Math.max(tr.MD,mD);tr.ML=Math.max(tr.ML,mL);
   tr.sPos=Math.max(tr.sPos||0,sDL);tr.sNeg=Math.max(tr.sNeg||0,nDL);
   // Factored end shears of the stiffened line for bearing and hanger checks.
   for(const g of [[1.4,0],[1.2,1.6]]){
    if(e.endA)tr.Ra=Math.max(tr.Ra,Math.abs(g[0]*V(0,0)+g[1]*sum(V,0,1)),Math.abs(g[0]*V(0,0)+g[1]*sum(V,0,-1)));
    if(e.endB)tr.Rb=Math.max(tr.Rb,Math.abs(g[0]*V(0,l)+g[1]*sum(V,l,1)),Math.abs(g[0]*V(0,l)+g[1]*sum(V,l,-1)));
   }
  }
  // Display of tension zones for full 1.2D + 1.6L only.
  {
   const g=[1.2,1.6],w=wAll(g)/W,v=vAll(g)/W,m=(g[0]*R[0][1]+g[1]*sum((k)=>R[k][1],0,0))/W;
   for(let j=0;j<3;j++){
    const x=(j+.5)*l/3,Mx=m-v*x-w*x*x/2;
    if(Math.abs(Mx)<.05)continue;
    const origin=a[e.axis]+j*l*100/3;
    tension[e.axis][Mx<0?0:1].push(e.axis==='x'?'M'+origin.toFixed(2)+' '+a.y.toFixed(2)+'h'+(l*100/3).toFixed(2):'M'+a.x.toFixed(2)+' '+origin.toFixed(2)+'v'+(l*100/3).toFixed(2));
   }
  }
  ePos/=W;eNeg/=W;eLocal/=W;e.v=eV/W;e.sD=sD/W;e.sDL=sDL/W;
  // Signed bending first, so a strip that only sags gets top steel only where twisting exceeds it.
  if(e.mxy){ePos=Math.max(0,rawPos/W+e.mxy);eNeg=Math.max(0,rawNeg/W+e.mxy)}
  const E=env[e.axis];
  if(eNeg>E.neg){E.neg=eNeg;E.negAt={x:a.x,y:a.y};E.negAt[e.axis]+=100*negAt}
  if(ePos>E.pos){E.pos=ePos;E.posAt={x:a.x,y:a.y};E.posAt[e.axis]+=100*posAt}
  if(eNeg>neg){neg=eNeg;top={x:a.x,y:a.y,axis:e.axis};top[e.axis]+=100*negAt}
  if(ePos>pos){pos=ePos;bottom={x:a.x,y:a.y,axis:e.axis};bottom[e.axis]+=100*posAt}
  if(eLocal>localShear){localShear=eLocal;peakNode={x:a.x,y:a.y,axis:e.axis}}
  if(eNeg>8){const h={x:a.x,y:a.y,axis:e.axis,neg:eNeg};h[e.axis]+=100*negAt;hot.push(h)}
  // Every bending member with its envelope per metre width, for zoning the reinforcement.
  field.push({x:a.x,y:a.y,axis:e.axis,l:100*l,lo:e.before||0,hi:e.after||0,pos:ePos,neg:eNeg,trim:!!e.trim,zs:[...e.zs]});
  for(const z of e.zs){
   const Z=zr[z][e.axis];
   Z.pos=Math.max(Z.pos,ePos);Z.neg=Math.max(Z.neg,eNeg);
   Z.sD=Math.max(Z.sD,sD/W);Z.sDL=Math.max(Z.sDL,sDL/W);Z.nD=Math.max(Z.nD,nD/W);Z.nDL=Math.max(Z.nDL,nDL/W);
  }
 }
 // Integrate absolute shear over sliding metre-wide bands, never across a void.
 for(const e of edges){
  const key=e.axis+e.a[e.axis].toFixed(5),at=e.a[e.axis==='x'?'y':'x']/100;
  if(!sections.has(key))sections.set(key,[]);
  sections.get(key).push({lo:at-(e.before||0),hi:at+(e.after||0),v:e.v||0});
 }
 function process(row){
  const l=row[0].lo,h=row.at(-1).hi,b=Math.min(1,h-l);
  for(const x of row.flatMap(r=>[r.lo,r.hi-b])){
   if(x<l-1e-6||x+b>h+1e-6)continue;
   let V=0;
   for(const r of row)V+=r.v*Math.max(0,Math.min(r.hi,x+b)-Math.max(r.lo,x));
   shear=Math.max(shear,V/b);
  }
 }
 for(const section of sections.values()){
  let row=[];
  for(const r of section.sort((a,b)=>a.lo-b.lo)){
   if(row.length&&r.lo>row.at(-1).hi+1e-6){process(row);row=[]}
   row.push(r);
  }
  process(row);
 }
 const sum=[0,0],about=[[0,0],[0,0]];let uplift=false,lowNode=null;
 for(const s of supports){s.dead=0;s.live=0;s.z=new Float64Array(LZ)}
 const list=[...nodes.values()];
 for(const p of list){
  let all=0,low=0;
  for(let k=1;k<NC;k++){all+=p.reaction[k];if(p.reaction[k]<0)low+=p.reaction[k]}
  p.RD=p.reaction[0];p.RL=all;p.Rmin=Math.min(p.RD,p.RD+low);
  if(!p.sup)continue;
  if(p.Rmin<-.001){uplift=true;if(!lowNode||p.Rmin<lowNode.R)lowNode={R:p.Rmin,x:p.x,y:p.y}}
  sum[0]+=p.RD;sum[1]+=all;
  about[0][0]+=p.RD*p.x/100;about[0][1]+=p.RD*p.y/100;about[1][0]+=all*p.x/100;about[1][1]+=all*p.y/100;
  const nw=p.walls.length;
  for(const s of p.walls){
   s.dead+=p.RD/nw;s.live+=all/nw;
   for(let z=0;z<LZ;z++)s.z[z]+=p.reaction[1+z]/nw;
  }
 }
 for(const s of supports){
  s.liveMax=0;s.liveMin=0;
  for(const v of s.z){if(v>0)s.liveMax+=v;else s.liveMin+=v}
 }
 let live=0;for(let k=1;k<NC;k++)live+=total[k];
 const tot=[total[0],live];
 if(sum.some((v,k)=>Math.abs(v-tot[k])>.00001*Math.max(1,tot[k])))throw Error('فشل فحص اتزان الأحمال');
 // Moment equilibrium of loads and wall reactions about both plan axes.
 const arm=Math.max(deck.W||0,deck.H||0,...list.map(p=>Math.max(p.x,p.y)))/100;
 const residual=Math.max(...[0,1].flatMap(k=>[0,1].map(j=>Math.abs(about[k][j]-moment[k][j])/Math.max(1,tot[k]*arm))));
 if(residual>1e-6)throw Error('فشل فحص اتزان العزوم');
 // Wall-top strips outside the snapped mesh bear directly on the walls, shared by length.
 if(deck.lost>0&&supports.length){
  const len=supports.reduce((a,s)=>a+s.hi-s.lo,0),wz=lz(deck.wallZone??0);
  for(const s of supports){
   const share=(s.hi-s.lo)/len,d=deck.lost*D*share,l=deck.lost*L*share;
   s.dead+=d;s.live+=l;s.liveMax+=l;s.z[wz]+=l;
  }
  tot[0]+=deck.lost*D;tot[1]+=deck.lost*L;sum[0]+=deck.lost*D;sum[1]+=deck.lost*L;
 }
 // Elastic gross deflection per zone. D, D with worst live pattern, and all live present.
 let grossMM=0;
 const EI=frame?4700*Math.sqrt(frame.fc)*1000*frame.slab**3/12:0;
 const zoneDef=Array.from({length:nz},()=>({D:0,DL:0,all:0}));
 if(n)for(const p of list)if(p.v>=0){
  let dD=U[0][p.v],hi=0,all=0;
  for(let k=1;k<NC;k++){const v=U[k][p.v];all+=v;if(v>0)hi+=v}
  if(frame){
   grossMM=Math.max(grossMM,Math.abs(dD+all)*1000/EI);
   for(const z of p.zs){const Z=zoneDef[z];if(dD+hi>Z.D+Z.DL){Z.D=dD;Z.DL=hi;Z.all=all;Z.x=p.x;Z.y=p.y}}
  }
 }
 if(frame)for(const Z of zoneDef){Z.D*=1000/EI;Z.DL*=1000/EI;Z.all*=1000/EI}
 // 2.1.0 slab zones. Nodes on a trimmer or balcony arm belong to that beam and its own
 // deflection check.
 const slabDef=Array.from({length:nz},()=>({D:0,DL:0,all:0,MD:0,MDL:0}));
 if(n&&frame){
  for(const p of list)if(p.v>=0&&!p.tr){
   let dD=U[0][p.v],hi=0,all=0;
   for(let k=1;k<NC;k++){const v=U[k][p.v];all+=v;if(v>0)hi+=v}
   for(const z of p.zs){const Z=slabDef[z];if(dD+hi>Z.D+Z.DL){Z.D=dD;Z.DL=hi;Z.all=all;Z.x=p.x;Z.y=p.y}}
  }
  // Field moments only. A strip framing into a stair beam carries that beam's end moment on local bars.
  for(const e of els)if(!e.trim&&!e.a.tr&&!e.b.tr)for(const z of e.zs){slabDef[z].MD=Math.max(slabDef[z].MD,e.sD);slabDef[z].MDL=Math.max(slabDef[z].MDL,e.sDL)}
  for(const Z of slabDef){Z.D*=1000/EI;Z.DL*=1000/EI;Z.all*=1000/EI}
 }
 for(const t of trimmers){
  if(t.arm)t.Ra=t.Rb;
  delete t.parts;
 }
 let hmax=0;for(const e of els)hmax=Math.max(hmax,e.l);
 return {peakNode,lowNode,trimmers,grossMM,tension,pos,neg,shear,localShear,top,bottom,total:tot,sum,uplift,
  env,hot,field,zoneEnv:zr,zoneDef,slabDef,residual,nodes:list,dof:n,hmax,stairZone:lines.length?stairZone:-1,lostLines:lines.filter(l=>l.lost).length};
}
const api={geometry,analyse,SNAP};if(typeof module==='object')module.exports=api;else root.Deck194=api;
})(globalThis);

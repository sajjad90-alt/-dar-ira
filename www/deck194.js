/* Preliminary orthogonal grillage. cm plan coordinates, metre spans, kN.
   Common vertical DOF and two continuous slopes. Constant uncracked slab
   stiffness normalised to 1 per unit width. No torsion or deflection design. */
(function(root){
'use strict';
const G=typeof module==='object'?require('./orthogonal'):root.HouseOrthogonal;
const inside=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const good=r=>r&&[r.x,r.y,r.w,r.h].every(Number.isFinite)&&r.w>0&&r.h>0;
function intervals(vals){
 const v=[...new Set(vals)].sort((a,b)=>a-b),a=[v[0]];
 for(let j=1;j<v.length;j++){
  const gap=v[j]-v[j-1],n=Math.ceil(gap/60);
  for(let k=1;k<=n;k++)a.push(k===n?v[j]:v[j-1]+gap*k/n);
 }
 return a;
}
function geometry(floor,next,panels,faces){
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
 const st=good(floor.stair)?floor.stair:null;
 if(st)voids.push(st);
 const sides=[];
 if(st)for(const axis of ['x','y']){
  const vertical=axis==='x',lo=vertical?st.y:st.x,hi=lo+(vertical?st.h:st.w);
  for(const at of vertical?[st.x,st.x+st.w]:[st.y,st.y+st.h]){
   const near=supports.filter(s=>s.axis===axis&&Math.abs(at-s.at)<=s.t/2+.01&&s.hi>lo&&s.lo<hi);
   const cuts=[...new Set([lo,hi,...near.flatMap(s=>[Math.max(lo,s.lo),Math.min(hi,s.hi)])])].sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j++)sides.push({axis,at,lo:cuts[j-1],hi:cuts[j],supported:near.some(s=>s.lo<=cuts[j-1]&&s.hi>=cuts[j])});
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
 const {width:W,length:H}=floor.config;
 const X=intervals([0,W,...supports.filter(s=>s.axis==='x').map(s=>s.at),...[...rects,...voids].flatMap(r=>[r.x,r.x+r.w])].filter(x=>x>=0&&x<=W));
 const Y=intervals([0,H,...supports.filter(s=>s.axis==='y').map(s=>s.at),...[...rects,...voids].flatMap(r=>[r.y,r.y+r.h])].filter(y=>y>=0&&y<=H));
 const cells=[];let area=0;
 for(let j=1;j<Y.length;j++)for(let k=1;k<X.length;k++){
  const x=(X[k-1]+X[k])/2,y=(Y[j-1]+Y[j])/2;
  if(!rects.some(r=>inside(r,x,y))||voids.some(r=>inside(r,x,y)))continue;
  const cell={x:X[k-1],y:Y[j-1],w:X[k]-X[k-1],h:Y[j]-Y[j-1],bal:balconies.some(r=>inside(r,x,y))};
  cells.push(cell);area+=cell.w*cell.h/10000;
 }
 return {X,Y,W,H,cells,supports,voids,st,sides,balconies,alerts,area};
}
// Banded Cholesky with diagonal scaling. Reject mechanisms instead of adding springs.
function solve(n,bw,elements,rhs){
 if(n*(bw+1)>4500000||n*bw*bw>250000000)throw Error('شبكة كبيرة تحتاج تحليلاً مستقلاً');
 const A=Array.from({length:n},()=>new Float64Array(bw+1));
 for(const {d,K} of elements)for(let i=0;i<4;i++)for(let j=0;j<4;j++)
  if(d[j]>=0&&d[i]>=d[j])A[d[i]][d[i]-d[j]]+=K[i][j];
 const scale=A.map(r=>Math.sqrt(r[0]));
 for(let i=0;i<n;i++){
  const lo=Math.max(0,i-bw);
  for(let j=lo;j<=i;j++){
   let a=A[i][i-j]/(scale[i]*scale[j]);
   for(let k=lo;k<j;k++)a-=A[i][i-k]*A[j][j-k];
   if(i===j&&!(a>1e-12))throw Error('تعذر اتزان شبكة السقف. راجع اتصال السطح والمساند');
   A[i][i-j]=i===j?Math.sqrt(a):a/A[j][0];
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
function analyse(deck,D,L,balLive,edgeLoad,depth=0,frame=null){
 const nodes=new Map(),members=new Map(),{X,Y,supports,cells,balconies}=deck;
 const coord=(x,y)=>x.toFixed(5)+'/'+y.toFixed(5);
 function point(x,y){
  const key=coord(x,y);
  if(!nodes.has(key)){
   const walls=supports.filter(s=>{
    const [at,t]=s.axis==='x'?[x,y]:[y,x];
    return Math.abs(at-s.at)<1e-5&&t>=s.lo-s.t/2-1e-5&&t<=s.hi+s.t/2+1e-5;
   });
   nodes.set(key,{key,x,y,walls,dirs:{},reaction:[0,0]});
  }
  return nodes.get(key);
 }
 function side(a,b,axis,t,bal,sign){
  const key=a.key+'-'+b.key;
  if(!members.has(key))members.set(key,{a,b,axis,t:0,q:[0,0]});
  const e=members.get(key);a.dirs[axis]=b.dirs[axis]=1;
  e[sign]=t;
  e.t+=t;e.q[0]+=D*t/2;e.q[1]+=(bal?balLive:L)*t/2;
 }
 for(const {x,y,w,h,bal} of cells){
  const a=point(x,y),b=point(x+w,y),c=point(x,y+h),d=point(x+w,y+h);
  side(a,b,'x',h/200,bal,'after');side(c,d,'x',h/200,bal,'before');side(a,c,'y',w/200,bal,'after');side(b,d,'y',w/200,bal,'before');
 }
 // A trimmer shares mesh displacements and rotation along its axis.
 // Only actual wall nodes have prescribed vertical displacement.
 const trimmers=[];
 if(deck.st&&frame){
  const {b,h,slab,rc}=frame; // m, downstand below slab, kN/m3
  const free=deck.sides.filter(s=>!s.supported);
  const along=s=>s.axis==='x'?'y':'x';
  const edges=[...members.values()];
  const long=deck.st.h>=deck.st.w?'x':'y';
  free.sort((a,b)=>(b.axis===long)-(a.axis===long));
  function connect(s){
   const k=along(s),row=edges.filter(e=>e.axis===k&&Math.abs(e.a[s.axis]-s.at)<1e-5)
    .sort((a,b)=>a.a[k]-b.a[k]);
   const stop=p=>p.walls.length||trimmers.some(t=>t.axis!==s.axis&&t.parts.some(e=>e.a===p||e.b===p));
   let i=row.findIndex(e=>Math.abs(e.a[k]-s.lo)<1e-5);
   if(i<0)return;
   while(i>0&&!stop(row[i].a)&&row[i-1].b===row[i].a)i--;
   if(!stop(row[i].a))return;
   let j=i;
   while(row[j].b[k]<s.hi-1e-5||!stop(row[j].b)){
    if(row[j+1]?.a!==row[j].b)return;
    j++;
   }
   const parts=row.slice(i,j+1);
   if(parts.some(e=>e.trim))return;
   const t={axis:s.axis,at:s.at,lo:parts[0].a[k],hi:parts.at(-1).b[k],parts,pos:0,neg:0,V:0};
   // Incremental gross rectangular EI relative to a metre of slab.
   for(const e of parts){
    e.trim=t;e.extra=b*(((slab+h)/slab)**3-1);
    e.q[0]+=b*h*rc;
   }
   trimmers.push(t);s.framed=true;
  }
  for(let pass=0;pass<2;pass++)for(const s of free)if(!s.framed)connect(s);
  if(free.some(s=>!s.framed))deck.alerts.push('تعذر وصل بعض حواف الدرج بمسندين. يلزم تحديد مسار الرباط.');
 }
 let n=0,bw=0;
 const order=X.length<Y.length?(a,b)=>a.y-b.y||a.x-b.x:(a,b)=>a.x-b.x||a.y-b.y;
 for(const p of [...nodes.values()].sort(order)){
  p.v=p.walls.length?-1:n++;
  for(const k in p.dirs)p.dirs[k]=n++;
 }
 const rhs=[new Float64Array(n),new Float64Array(n)],els=[...members.values()],total=[0,0];
 for(const e of els){
  const {a,b,axis,t,q}=e,l=(b[axis]-a[axis])/100;
  if(axis==='x'&&balconies.some(r=>Math.abs(a.y-r.y)<.001&&a.x>=r.x-.001&&b.x<=r.x+r.w+.001))q[0]+=edgeLoad;
  e.l=l;e.d=[a.v,a.dirs[axis],b.v,b.dirs[axis]];
  const ids=e.d.filter(v=>v>=0);bw=Math.max(bw,Math.max(...ids)-Math.min(...ids));
  e.K=[[12,6*l,-12,6*l],[6*l,4*l*l,-6*l,2*l*l],[-12,-6*l,12,-6*l],[6*l,2*l*l,-6*l,4*l*l]].map(r=>r.map(v=>(t+(e.extra||0))*v/l**3));
  e.F=q.map((w,k)=>{
   total[k]+=w*l;
   return [l/2,l*l/12,l/2,-l*l/12].map((v,i)=>{if(e.d[i]>=0)rhs[k][e.d[i]]+=v*w;return v*w});
  });
 }
 if(!els.length)throw Error('لا يوجد مسطح متصل');
 const U=solve(n,bw,els,rhs);
 let peakNode=null,lowNode=null,pos=0,neg=0,shear=0,top=null,bottom=null,localShear=0;
 const tension={x:[[],[]],y:[[],[]]};
 const sections=new Map();
 for(const e of els){
  const {a,b,t,l,d,K,F}=e;
  const R=U.map((u,k)=>K.map((row,i)=>row.reduce((v,c,j)=>v+c*(u[d[j]]||0),-F[k][i])));
  if(e.trim)for(const k of [0,1]){
   const [v,m,r,end]=R[k],w=e.q[k],z=w?Math.max(0,Math.min(l,-v/w)):0;
   const key=k?'ML':'MD';
   e.trim[key]=Math.max(e.trim[key]||0,Math.abs(m),Math.abs(end),Math.abs(m-v*z-w*z*z/2));
  }
  for(const k of [0,1]){a.reaction[k]-=R[k][0];b.reaction[k]-=R[k][2]}
  for(const [g,q] of [[1.4,0],[1.2,1.6]]){
   if(e.trim){
    // Envelope the entire composite mesh line for preliminary beam actions.
    const [v,m,r,end]=R[0].map((x,i)=>x*g+R[1][i]*q),w=g*e.q[0]+q*e.q[1];
    const z=Math.max(0,Math.min(l,-v/w)),t=e.trim;
    t.pos=Math.max(t.pos,m,-end,m-v*z-w*z*z/2);
    t.neg=Math.max(t.neg,-m,end);t.V=Math.max(t.V,Math.abs(v),Math.abs(r));
   }
   const [v,m,r,end]=R[0].map((x,i)=>(x*g+R[1][i]*q)/(t+(e.extra||0))),w=(g*e.q[0]+q*e.q[1])/(t+(e.extra||0));
   // Downward displacement positive. Internal sagging moment positive.
   const z=Math.max(0,Math.min(l,-v/w)),peak=m-v*z-w*z*z/2;
   if(q>0){
    for(let j=0;j<3;j++){
     const x=(j+.5)*l/3,M=m-v*x-w*x*x/2;
     if(Math.abs(M)<.05)continue;
     const origin=a[e.axis]+j*l*100/3;
     tension[e.axis][M<0?0:1].push(e.axis==='x'?'M'+origin.toFixed(2)+' '+a.y.toFixed(2)+'h'+(l*100/3).toFixed(2):'M'+a.x.toFixed(2)+' '+origin.toFixed(2)+'v'+(l*100/3).toFixed(2));
    }
   }
   if(Math.max(-m,end)>neg){neg=Math.max(-m,end);const p=-m>end?a:b;top={x:p.x,y:p.y,axis:e.axis}}
   if(peak>pos){pos=peak;bottom={x:a.x,y:a.y,axis:e.axis};bottom[e.axis]+=100*z}
   if(Math.max(Math.abs(v),Math.abs(r))>localShear){
    const node=Math.abs(v)>Math.abs(r)?a:b;
    peakNode={x:node.x,y:node.y,axis:e.axis};
    localShear=Math.max(Math.abs(v),Math.abs(r));
   }
   // Face plus effective depth from line supports. Retain peak nodal shear separately.
   if(!e.ranges){
    e.ranges=[[0,e.l]];
    const t=a[e.axis==='x'?'y':'x'];
    for(const s of supports){
     if(s.axis!==e.axis||t<s.lo-s.t/2||t>s.hi+s.t/2)continue;
     const start=(s.at-s.t/2-a[e.axis])/100-depth,finish=(s.at+s.t/2-a[e.axis])/100+depth;
     e.ranges=e.ranges.flatMap(([l,h])=>[[l,Math.min(h,start)],[Math.max(l,finish),h]].filter(([i,j])=>j-i>1e-7));
    }
   }
   e.v=Math.max(e.v||0,...e.ranges.flat().map(x=>Math.abs(v+w*x)));
  }
 }
 // Integrate absolute shear over sliding metre-wide bands, never across a void.
 for(const e of els){
  const key=e.axis+e.a[e.axis].toFixed(5),at=e.a[e.axis==='x'?'y':'x']/100;
  if(!sections.has(key))sections.set(key,[]);
  sections.get(key).push({lo:at-(e.before||0),hi:at+(e.after||0),v:e.v});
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
 const sum=[0,0];let uplift=false;
 for(const p of nodes.values())if(p.walls.length){
  const R=Math.min(p.reaction[0],p.reaction[0]+p.reaction[1]);
  if(R<-.001){uplift=true;if(!lowNode||R<lowNode.R)lowNode={R,x:p.x,y:p.y}}
  for(const k of [0,1]){
   sum[k]+=p.reaction[k];
   for(const s of p.walls)s[k?'live':'dead']=(s[k?'live':'dead']||0)+p.reaction[k]/p.walls.length;
  }
 }
 if(sum.some((v,k)=>Math.abs(v-total[k])>.00001*Math.max(1,total[k])))throw Error('فشل فحص اتزان الأحمال');
 for(const t of trimmers)delete t.parts;
 let grossMM=0;
 if(frame){
  const EI=4700*Math.sqrt(frame.fc)*1000*frame.slab**3/12;
  for(const p of nodes.values())if(p.v>=0)grossMM=Math.max(grossMM,Math.abs(U[0][p.v]+U[1][p.v])*1000/EI);
 }
 return {peakNode,lowNode,trimmers,grossMM,tension,pos,neg,shear,localShear,top,bottom,total,sum,uplift};
}
const api={geometry,analyse};if(typeof module==='object')module.exports=api;else root.Deck194=api;
})(globalThis);

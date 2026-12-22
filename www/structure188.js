/* Gravity screening for wall-supported buildings. Plan coordinates cm, loads kN,
   member calculations mm and MPa. Not a frame, plate or soil interaction solver. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports,G=node?require('./orthogonal'):root.HouseOrthogonal;
const Grid=node?require('./deck194'):root.Deck194;
const defaults={sustained:25,damage:480,balLive:3,edgeLoad:1,soil:0,unit:1,fc:25,fy:420,rc:25,brick:18,finish:.6,live:2,roof:2,people:0,mass:80,extra:0,slab:200,bar:0,bh:0,cover:25,bc:40,fcov:75,surcharge:10,parapet:1,fh:300,slabAuto:0,span:0,envelope:0};
const materials=[['بلاط سيراميك',22,12],['مونة تثبيت',21,30],['رمل تسوية',18,50],['لياسة السقف',20,15],['عزل مائي',12,4],['عزل حراري',.35,50],['خرسانة ميول',22,60],['مرمر',27,20],['بورسلان',23,12],['طبقة إضافية',20,0]];
const layers=()=>materials.map(([name,density,mm],i)=>({name,density,floor:i<4?mm:0,roof:[3,4,5,6].includes(i)?mm:0}));
const area=d=>Math.PI*d*d/4,up=(v,s)=>Math.ceil(v/s)*s,down=(v,s)=>Math.floor(v/s)*s;
const strength=(D,L)=>Math.max(1.4*D,1.2*D+1.6*L);
function check(c,layers){
 for(const k of Object.keys(defaults))if(!Number.isFinite(c[k])||c[k]<0)throw Error('أكمل الحقول بقيم موجبة أو صفر.');
 if(![0,1].includes(c.slabAuto)||![300,400].includes(c.fh)||![1,9.80665,98.0665].includes(c.unit)||![0,12,16].includes(c.bar)||![0,180,200].includes(c.slab)||![0,300,400].includes(c.bh))throw Error('راجع اختيارات القطاع.');
 if(c.sustained>100||![0,240,480].includes(c.damage))throw Error('راجع نسبة الحمل الحي المستمر وفئة التشطيبات.');
 if(c.balLive<=0)throw Error('راجع حمل الشرفة الحي.');
 if(c.fc<20||c.fc>40||c.fy!==420||c.rc<22||c.rc>26||c.brick<5||c.brick>30||c.cover<20||c.bc<35||c.fcov<75||c.live<=0||c.roof<=0||c.mass<30||!Number.isInteger(c.people))throw Error('حدود النموذج خرسانة ٢٠–٤٠ MPa، حديد ٤٢٠، وزن الخرسانة ٢٢–٢٦ والمباني ٥–٣٠. راجع الأغطية والأحمال وعدد الأشخاص.');
 for(const l of layers)if(![l.floor,l.roof,l.density].every(x=>Number.isFinite(x)&&x>=0)||l.density<=0||l.density>40||l.floor>1000||l.roof>1000)throw Error('راجع سماكات الطبقات وأوزانها الحجمية.');
}
function loads(ls,c,roof,space,h){
 const finish=ls.reduce((s,v)=>s+v.density*(roof?v.roof:v.floor)/1000,0);
 const audience=roof?c.people*c.mass*.00980665/space:0;
 const D=h*c.rc/1000+finish+c.extra,L=Math.max(roof?c.roof:c.live,audience);
 return {D,L,finish,audience,U:strength(D,L)};
}
// ACI 318M-14 Table 24.3.2, fs = 2fy/3. Inner layer cover governs.
function crackLimit(c,cc){const factor=280/(2*c.fy/3);return Math.min(380*factor-2.5*cc,300*factor)}
function flex(c,b,h,d,M,V,bar,beam=false,fixed=null){
 if(d<=0||b<=0)return null;
 const As=area(bar),min=beam?Math.max(.25*Math.sqrt(c.fc),1.4)*b*d/c.fy:.0018*b*h;
 const disc=d*d-2*M*1e6/(.9*.85*c.fc*b);
 if(disc<0)return null;
 const req=Math.max(min,(d-Math.sqrt(disc))*.85*c.fc*b/c.fy);
 const spacingLimit=crackLimit(c,h-d-bar/2);
 if(spacingLimit<=0)return null;
 const count=fixed?.count??(beam?Math.max(2,Math.ceil(req/As),1+Math.ceil((b-2*(c.bc+10)-bar)/spacingLimit)):0);
 const pitch=fixed?.pitch??(beam?0:down(Math.min(As*1000/req,3*h,spacingLimit),10));
 if(beam?(b-2*(c.bc+10)-count*bar)/(count-1)<Math.max(27,bar):pitch<75||pitch>spacingLimit)return null;
 const steel=beam?count*As:1000*As/pitch;
 const a=steel*c.fy/(.85*c.fc*b),beta=Math.max(.65,.85-.05*Math.max(0,c.fc-28)/7);
 const phiM=.9*steel*c.fy*(d-a/2)/1e6,Vc=.17*Math.sqrt(c.fc)*b*d/1000;
 if(steel<req||.003*(beta*d/a-1)<.005||phiM<M||(!beam&&V>.75*Vc))return null;
 return {bar,count,pitch,spacingLimit,d,req,steel,phiM,phiV:.75*Vc,M,V};
}
// Try tighter reinforcement at the same thickness before changing self-weight.
// The span/depth screen and concrete shear check are independent of the pitch.
function slabSteel(c,h,L,U,bar){
 const d=h-c.cover-bar/2,l=L+Math.min(.25,d/1000);
 if(d<=0)return {bar,error:'غطاء غير ملائم للسمك'};
 const M=U*l*l/8,V=U*l/2,phiV=.75*.17*Math.sqrt(c.fc)*d;
 if(V>phiV)return {bar,error:'القص يتجاوز مقاومة الخرسانة',V,phiV};
 for(let pitch=Math.min(300,3*h);pitch>=75;pitch-=5){
  const main=flex(c,1000,h,d,M,V,bar,false,{count:0,pitch});
  if(main)return {bar,main};
 }
 return {bar,error:'لم يتحقق الانحناء والمطيلية ضمن التباعد المتاح حتى ٧٥ مم'};
}
function slab(c,ls,r,roof){
 const L=Math.min(r.w,r.h)/100,space=G.area(r)/1e4,minimum=L*1000/20;
 let trial;
 const steps=[];
 if(![0,180,200].includes(c.slab))throw Error('السمك الثابت ٢٠ سم.');
 for(const h of [200]){
  const q=loads(ls,c,roof,space,h);
  trial={...q,h,span:L,space,irregular:G.area(r)!==r.w*r.h,steps,minimum};
  if(h<minimum){
   trial.deflectionReview=true;
   steps.push({h,error:'يلزم حساب الترخيم التفصيلي'});
  }
  for(const bar of c.bar&&!c.slabAuto?[c.bar]:[12,16]){
   const check=slabSteel(c,h,L,q.U,bar);
   steps.push({h,...check});
   const secondary=down(Math.min(300,area(bar)/(.0018*h)),10);
   if(check.main&&secondary>=75)return {...trial,main:check.main,secondary};
   trial.reason=check.error||'تباعد حديد التوزيع غير كافٍ';
  }
 }
 return trial;
}
// Bound deflection relative to the end chord by max curvature times L²/8.
// A trimmer uses distinct peak moment envelopes from the D and L solutions.
function beamMovement(c,b,h,d,span,steel,D,L,actions){
 const E=4700*Math.sqrt(c.fc),n=200000/E,Ig=b*h**3/12;
 const x=(Math.sqrt((n*steel)**2+2*b*n*steel*d)-n*steel)/b;
 const Icr=b*x**3/3+n*steel*(d-x)**2;
 const MD=actions?actions.MD:D*span**2/8,ML=actions?actions.ML:L*span**2/8;
 const Ie=Math.min(Ig,Icr+(Ig-Icr)*Math.min(1,(.62*Math.sqrt(c.fc)*Ig/(h/2)/Math.max(1,(MD+ML)*1e6))**3));
 const k=span**2*1e12/(8*E*Ie),frac=c.sustained/100;
 // No compression steel credit. 5 years, no pre-attachment deduction.
 const live=k*ML,post=k*(2*(MD+frac*ML)+(1-frac)*ML);
 const value=c.damage?post:live,limit=span*1000/(c.damage||360);
 return {value,limit,ratio:limit?value/limit:0};
}
function beam(c,b,h,clear,D,L,actions=null){
 for(const bar of c.bar?[c.bar]:[12,16]){
  const d=h-c.bc-10-bar/2,span=actions?clear:clear?clear+Math.min(.25,d/1000):0;
  let U=strength(D,L),s=flex(c,b,h,d,actions?Math.max(actions.pos,actions.neg):U*span**2/8,actions?actions.V:U*span/2,bar,true);
  if(!s)continue;
  // Slender sections need a separate service check. Never promote depth automatically.
  if(span){
   while(s){
    const movement=beamMovement(c,b,h,d,span,s.steel,D,L,actions);
    if(movement.ratio<=1){s.movement=movement;break}
    s=flex(c,b,h,d,s.M,s.V,bar,true,{count:s.count+1});
   }
   if(!s)continue;
  }
  const need=Math.max(0,s.V/.75-s.phiV/.75);
  if(need>.66*Math.sqrt(c.fc)*b*d/1000)continue;
  const av=2*area(10),limit=Math.min(300,d/(need>.33*Math.sqrt(c.fc)*b*d/1000?4:2),
   av*c.fy/(Math.max(.062*Math.sqrt(c.fc),.35)*b),need?av*c.fy*d/(need*1000):Infinity);
  const pitch=down(limit,10),edge=Math.min(100,pitch);
  if(pitch<70||b-2*c.bc<80)continue;
  return {...s,b,h,span,pitch,edge,zone:Math.min(2*d,clear*500),sw:b-2*c.bc,sh:h-2*c.bc};
 }
 return null;
}
function footing(c,b,D,L,U=strength(D,L)){
 const qa=c.soil*c.unit;
 if(!qa)return null;
 for(const h of [c.fh||300]){
  const left=qa-c.surcharge-c.rc*h/1000;
  if(left<=0)break;
  const B=up(Math.max(b+200,1000*(D+L)/left),50);
  if(B>4000)continue;
  const q=(D+L)*1000/B+c.surcharge+c.rc*h/1000;
  const arm=(B-b/2)/2000,u=U*1000/B;
  for(const bar of c.bar?[c.bar]:[12,16]){
   const d=h-c.fcov-bar/2;
   const s=flex(c,1000,h,d,u*((B-b/2)/2000)**2/2,u*Math.max(0,arm-d/1000),bar);
   if(!s||B/1000<1e-6||q>qa)continue;
   const n=Math.max(2,Math.ceil(.0018*B*h/area(bar)),1+Math.ceil((B-2*c.fcov-bar)/300));
   const spacing=(B-2*c.fcov-bar)/(n-1);
   if(spacing>=75)return {...s,B,h,q,qa,n,spacing,cut:B-2*c.fcov};
  }
 }
 return null;
}
// Geometry in millimetres. Positive offset means concrete extends toward
// increasing plan coordinates. Soil is modelled in compression only.
function locate(axis,limit,b,B){
 if(B>limit||axis<b/2||axis>limit-b/2)return null;
 const from=Math.max(0,Math.min(axis-B/2,limit-B)),to=from+B;
 return {from,to,offset:from+B/2-axis,left:axis-b/2-from,right:to-axis-b/2};
}
function contact(P,B,offset,uniform){
 const width=B/1000,N=P+uniform*width,M=Math.abs(offset)*P/1000;
 const e=M/N,mean=N/width,full=e<=width/6;
 const active=full?width:3*(width/2-e);
 return {N,M,e,full,active,min:full?Math.max(0,mean*(1-6*e/width)):0,
  max:full?mean*(1+6*e/width):2*N/active};
}
// Recheck the common layout at each member's own effective depth, not just at the governing member.
function uniform(c,items,kind){
 const beamMode=kind==='beam';
 const trials=[];
 for(const bar of c.bar?[c.bar]:[12,16]){
  const set=[];
  for(const obj of items){
   let s;
   if(beamMode)s=beam({...c,bar},obj.b,obj.beam.h,obj.clear,obj.beamD??obj.D,obj.beamL??obj.L,obj.actions);
   else s=flex(c,1000,obj.h,obj.h-c.fcov-bar/2,obj.M,obj.V,bar);
   if(s)set.push({obj,s});
  }
  if(!set.length)continue;
  const pitch=Math.min(beamMode?100:300,...set.map(x=>x.s.pitch)),count=Math.max(...set.map(x=>x.s.count));
  const second=beamMode?0:Math.min(pitch,down(Math.min(300,...set.map(x=>area(bar)/(.0018*x.obj.h))),10));
  if(!beamMode&&second<75)continue;
  const valid=[];
  for(const {obj,s} of set){
   const f=flex(c,beamMode?s.b:1000,beamMode?s.h:obj.h,s.d,s.M,s.V,bar,beamMode,{pitch,count});
   if(!f)continue;
   if(beamMode){
    const Vs=2*area(10)*c.fy*s.d/(1000*pitch);
    if(Vs>.66*Math.sqrt(c.fc)*s.b*s.d/1000 && s.V>s.phiV+.75*.66*Math.sqrt(c.fc)*s.b*s.d/1000)continue;
    const movement=s.span?beamMovement(c,s.b,s.h,s.d,s.span,f.steel,obj.beamD,obj.beamL,obj.actions):null;
    if(movement?.ratio>1)continue;
    valid.push([obj,{...s,...f,movement,pitch,edge:Math.min(100,pitch)}]);
   }else{
    const clear=obj.B-2*c.fcov-bar;
    const n=Math.max(2,Math.ceil(.0018*obj.B*obj.h/area(bar)),1+Math.ceil(clear/second));
    const spacing=clear/(n-1);
    if(spacing>=75)valid.push([obj,{...f,n,spacing}]);
   }
  }
  if(valid.length&&valid.length===items.length)trials.push({bar,pitch,count,second,valid,cost:area(bar)*(beamMode?count+2:1000/pitch+1000/second)});
 }
 const best=trials.sort((x,y)=>y.valid.length-x.valid.length||x.cost-y.cost)[0];
 const accepted=new Map(best?.valid||[]);
 for(const obj of items){
  const steel=accepted.get(obj);
  if(beamMode)obj.beam=steel||null;
  else if(steel)Object.assign(obj,steel,{longPitch:best.second});
  else obj.blocked=true;
 }
 if(!best)return null;
 const {valid,cost,...result}=best;
 return {...result,used:valid.length};
}
// Constant EI, zero end moments, no support settlement. Solve the three-moment
// equations on each continuous band between successive support centrelines.
function strip(L,w){
 const n=L.length,m=Array(n+1).fill(0),u=[0];
 for(let j=1;j<n;j++){
  const a=L[j-1],b=L[j],pivot=2*(a+b)-a*u[j-1];
  u[j]=b/pivot;
  m[j]=(-(w[j-1]*a**3+w[j]*b**3)/4-a*m[j-1])/pivot;
 }
 for(let j=n-1;j>0;j--)m[j]-=u[j]*m[j+1];
 return L.map((l,j)=>{
  const left=w[j]*l/2+(m[j+1]-m[j])/l;
  return {a:m[j],b:m[j+1],left,right:w[j]*l-left};
 });
}
function band(group){
 const L=group.map(o=>(o.end-o.start)/100);
 const dead=strip(L,group.map(o=>o.p.D));
 // Influence responses to independently present/absent live load per span.
 const live=group.map((o,i)=>strip(L,L.map((_,j)=>i===j?o.p.L:0)));
 for(const [i,{p,lo,hi}] of group.entries()){
  const d=dead[i],loads=live.map(v=>v[i]);
  const max=k=>loads.reduce((a,v)=>a+Math.max(0,v[k]),0);
  const min=k=>loads.reduce((a,v)=>a+Math.min(0,v[k]),0);
  for(const k of ['left','right']){
   const face=k==='left'?lo:hi;
   face.dead=Math.max(face.dead||0,d[k]);
   face.live=Math.max(face.live||0,max(k));
   p.shear=Math.max(p.shear,1.4*d[k],1.2*d[k]+1.6*max(k),-1.4*d[k],-1.2*d[k]-1.6*min(k));
   if(d[k]+min(k)<-1e-7)p.uplift=true;
  }
  for(const k of ['a','b']){
   p.neg=Math.max(p.neg,-1.4*d[k],-1.2*d[k]-1.6*min(k));
  }
  // Upper bound on field moment using independent upper bounds for both ends.
  for(const [g,q] of [[1.4,0],[1.2,1.6]]){
   const A=d.a*g+q*max('a'),B=d.b*g+q*max('b'),w=p.D*g+p.L*q,l=L[i];
   const R=w*l/2+(B-A)/l,x=Math.min(l,Math.max(0,R/w));
   p.pos=Math.max(p.pos,A+R*x-w*x*x/2);
  }
  p.chain=Math.max(p.chain,group.length);
 }
}
function analyseBands(list){
 for(const axis of ['x','y']){
  const edges=list.filter(f=>f.axis===axis&&f.width>0);
  const cuts=[...new Set(edges.flatMap(f=>[f.lo,f.hi]))].sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j++){
   const spans=[],open=new Map();
   const active=edges.filter(f=>f.lo<=cuts[j-1]&&f.hi>=cuts[j]).sort((a,b)=>a.at-b.at);
   for(const f of active){
    if(!f.sign){open.set(f.panel,f);continue}
    const lo=open.get(f.panel);if(!lo)continue;
    open.delete(f.panel);
    spans.push({start:lo.center,end:f.center,p:f.panel,lo,hi:f});
   }
   let group=[];
   for(const sp of spans.sort((a,b)=>a.start-b.start)){
    if(group.length&&Math.abs(group.at(-1).end-sp.start)>.001){band(group);group=[]}
    group.push(sp);
   }
   if(group.length)band(group);
  }
 }
}
// ACI 318M-14 24.2.2, 24.2.3.5 and 24.2.4.1. Independent prismatic unit strip service screen.
// This does not replace cracked plate analysis, particularly at stair openings.
function service196(c,p,bar,pitch){
 const h=200,b=1000,d=h-c.cover-1.5*bar,As=area(bar)*1000/pitch;
 const E=4700*Math.sqrt(c.fc),n=200000/E,Ig=b*h**3/12,Mcr=.62*Math.sqrt(c.fc)*Ig/(h/2);
 const x=(Math.sqrt((n*As)**2+2*b*n*As*d)-n*As)/b;
 // Ignore beneficial compression bars in Icr. Use only bars inside compression zone for creep.
 const Icr=b*x**3/3+n*As*(d-x)**2,lambda=2/(1+50*(x>h-d?As:0)/(b*d));
 const span=p.lengthMM,frac=c.sustained/100;
 function def(f){
  const q=p.D+p.L*f,P=(p.edge||0)*1000;
  const M=p.cant?q*span**2/2+P*span:q*span**2/8;
  const Ie=Math.min(Ig,Icr+(Ig-Icr)*Math.min(1,(Mcr/Math.max(M,1))**3));
  return (p.cant?q*span**4/8+P*span**3/3:5*q*span**4/384)/(E*Ie);
 }
 const dead=def(0),all=def(1),sust=def(frac),live=all-dead,delayed=lambda*sust;
 const post=delayed+all-sust;
 const liveLimit=span/(p.roof?180:360),postLimit=c.damage?span/c.damage:null;
 return {name:p.name,i:p.i,span,cant:!!p.cant,Mcr:Mcr/1e6,Icr,dead,all,sust,delayed,live,liveLimit,post,postLimit,
 ratio:postLimit?post/postLimit:live/liveLimit};
}
function roofGrid(c,panels,h,checks){
 const M=Math.max(...panels.map(p=>Math.max(p.pos,p.neg))),V=Math.max(...panels.map(p=>p.shear));
 let best=null;
 for(const bar of c.bar&&!c.slabAuto?[c.bar]:[12,16]){
  const d=h-c.cover-1.5*bar;
  if(h-2*c.cover-4*bar<Math.max(25,bar))continue;
  for(let pitch=300;pitch>=75;pitch-=5){
   const check=flex(c,1000,h,d,M,V,bar,false,{count:0,pitch});
   if(!check)continue;
   const service=checks.map(p=>service196(c,p,bar,pitch)).sort((a,b)=>b.ratio-a.ratio);
   const ratio=service[0].ratio,cost=area(bar)/pitch;
   if(!best||(ratio<=1?(best.ratio>1||cost<best.cost):ratio<best.ratio))
    best={pitch,second:pitch,bar,used:panels.length,M,V,service,ratio,cost};
   if(ratio<=1)break;
  }
 }
 if(best){
  const {pitch,bar}=best;
  for(const p of panels){
   p.main=flex(c,1000,h,h-c.cover-1.5*bar,Math.max(p.pos,p.neg),p.shear,bar,false,{count:0,pitch});
   p.secondary=pitch;
  }
 }
 return best;
}
const openKinds=['access','front','garage','yard','balcony','terrace'];
function roofModel(c,ls,floors,coverage,bh){
 const entries=[];
 floors.forEach((p,i)=>p.rooms.forEach((r,j)=>{
  const optional=openKinds.includes(r.kind);
  if(r.kind==='court'||(optional&&!(coverage[i+'-'+j]??r.covered===true)))return;
  entries.push({p,i,r,optional});
 }));
 if(!entries.length)throw Error('لا توجد مساحات مسقفة.');
 const longest=Math.max(...entries.map(e=>Math.min(e.r.w,e.r.h)));
 const minH=longest/2,h=c.slab||200;
 const lines=new Map(),panels=[],byFloor=floors.map(()=>[]);
 for(const {p,i,r,optional} of entries){
  const span=Math.min(r.w,r.h)/100,space=G.area(r)/1e4;
  const q=loads(ls,c,i===floors.length-1,space,h);
  const stair=!!p.stair&&r.kind===(p.stair.host||'hall');
  const panel={...q,i,r,h,span,space,optional,stair,irregular:G.area(r)!==r.w*r.h,
   minimum:span*50,steps:[],pos:0,neg:0,shear:0,chain:0};
  panels.push(panel);
  for(const axis of ['x','y'])for(const face of G.faces(r,axis)){
   const limit=axis==='x'?p.config.width:p.config.length;
   const exterior=face.sign?limit-face.at===p.config.outer:face.at===p.config.outer;
   const thickness=exterior?p.config.outer:p.config.inner;
   const at=face.at+(face.sign?1:-1)*thickness/2;
   const key=axis+'/'+at;
   if(!lines.has(key))lines.set(key,[]);
   const short=r.w<=r.h?'x':'y';
   const width=(!c.envelope&&axis!==short)?0:(axis==='x'?r.w:r.h)/200+thickness/200;
   const f={...face,center:at,at,axis,i,thickness,panel,width};
   lines.get(key).push(f);byFloor[i].push(f);
  }
 }
 const decks=floors.map((floor,i)=>{
  const areas=panels.filter(p=>p.i===i);
  const deck=Grid.geometry(floor,floors[i+1],areas,byFloor[i]);
  const q=loads(ls,c,i===floors.length-1,Math.max(.01,deck.area),h);
  for(const p of areas)Object.assign(p,q);
  Object.assign(deck,q,{i});
  try{
   const result=Grid.analyse(deck,q.D,q.L,Math.max(c.balLive,q.L),c.edgeLoad,Math.max(0,h-c.cover-24)/1000,{b:floor.config.inner/100,h:bh/1000,slab:h/1000,rc:c.rc,fc:c.fc});
   Object.assign(deck,result);
   for(const s of deck.supports){
    const len=(s.hi-s.lo)/100;
    s.f.serviceD=(s.dead||0)/len;s.f.serviceL=(s.live||0)/len;
    s.f.dead=Math.max(0,s.dead/len);s.f.live=Math.max(0,s.live/len);
   }
  }catch(e){deck.error=e.message;deck.alerts.push(e.message)}
  for(const b of deck.balconies){
   const l=(b.root-b.y)/100,bLive=Math.max(q.L,c.balLive);
   b.M=strength(q.D*l*l/2+c.edgeLoad*l,bLive*l*l/2);
   b.V=strength(q.D*l+c.edgeLoad,bLive*l);
   deck.neg=Math.max(deck.neg||0,b.M);
   deck.shear=Math.max(deck.shear||0,b.V);
   for(const s of deck.supports.filter(s=>s.axis==='y'&&s.at===b.root&&s.lo<b.x+b.w&&s.hi>b.x&& !s.f.sign)){
    s.f.balD=Math.max(s.f.balD||0,q.D*l+c.edgeLoad);
    s.f.balL=Math.max(s.f.balL||0,bLive*l);
   }
  }
  return deck;
 });
 byFloor.forEach((faces,i)=>analyseBands(faces.filter(f=>!f.panel.stair)));
 for(const row of byFloor)for(const f of row){
  if(f.balD){f.dead=Math.max(f.dead||0,f.width*f.panel.D+f.balD);f.live=Math.max(f.live||0,f.width*f.panel.L+f.balL)}
 }
 for(const p of panels){
  const L=p.span+Math.max(floors[p.i].config.outer,floors[p.i].config.inner)/100;
  p.pos=Math.max(p.pos,p.U*L*L/8);p.shear=Math.max(p.shear,p.U*L/2);
 }
 for(const d of decks){
  const pp=panels.filter(p=>p.i===d.i);
  d.pos=Math.max(d.pos||0,...pp.map(p=>p.pos));d.neg=Math.max(d.neg||0,...pp.map(p=>p.neg));d.shear=Math.max(d.shear||0,...pp.map(p=>p.shear));
 }
 const checks=panels.map(p=>({name:p.r.name,i:p.i,roof:p.i===floors.length-1,lengthMM:1000*p.span+10*Math.max(floors[p.i].config.outer,floors[p.i].config.inner),D:p.D,L:p.L}));
 for(const deck of decks)for(const b of deck.balconies)checks.push({cant:true,name:'شرفة',i:deck.i,lengthMM:(b.root-b.y)*10,D:deck.D,L:Math.max(c.balLive,deck.L),edge:c.edgeLoad});
 const grid=decks.some(d=>d.error)?null:roofGrid(c,[...panels,...decks],h,checks);
 if(grid&&grid.ratio>1){
  const test=checks.find(t=>t.i===grid.service[0].i&&t.name===grid.service[0].name&&t.lengthMM===grid.service[0].span);
  for(let l=test.lengthMM-50;l>=500;l-=50)if(service196(c,{...test,lengthMM:l},grid.bar,grid.pitch).ratio<=1){grid.trialLength=l;break}
 }
 if(grid)grid.used=decks.length;
 for(const p of panels){
  p.deflectionReview=h<p.minimum;
  if(!grid){
   const bars=c.bar&&!c.slabAuto?[c.bar]:[12,16];
   const fitting=bars.filter(b=>h-2*c.cover-4*b>=Math.max(25,b));
   const capacity=Math.max(...fitting.map(b=>.75*.17*Math.sqrt(c.fc)*(h-c.cover-1.5*b)));
   p.reason=decks[p.i].error||((decks[p.i].shear>capacity&&fitting.length)?'غلاف القص للسقف يتجاوز المقاومة':null);
   if(!p.reason)p.reason=!fitting.length?'الغطاء لا يسمح بتركيب الشبكتين':
    p.shear>capacity?'القص يتجاوز مقاومة الخرسانة':
    'لم تتحقق شبكة موحّدة لهذا السقف عند السمك الثابت';
  }
 }
 return {lines,panels,grid,h,longest,minH,decks};
}
function calculate(plan,settings={},ls=layers(),coverage={}){
 const c={...defaults,...settings};if([0,180].includes(c.slab))c.slab=200;check(c,ls);
 const floors=[plan,...plan.levels||[]],n=floors.length,H=plan.stair?.height||324,bh=c.bh||(n>=3?400:300);
 if(n!==+plan.config.floors||n>3||plan.config.structure!=='masonry'&&plan.config.structure)throw Error('اختر مشروع جدران حاملة مع كل الطوابق المطلوبة.');
 const walls=[],issues=new Set();
 const {panels,lines,grid,decks,h:roofH,longest,minH}=roofModel(c,ls,floors,coverage,bh);
 for(const deck of decks)for(const alert of deck.alerts)issues.add(alert);
 for(const d of decks){
  const spot=p=>' على بعد '+(p.x/100).toFixed(2)+' م من اليسار و'+(p.y/100).toFixed(2)+' م من الشارع في الطابق '+(d.i+1);
  if(d.localShear>d.main?.phiV)issues.add('تركيز قص'+spot(d.peakNode)+' • '+d.localShear.toFixed(1)+' مقابل '+d.main.phiV.toFixed(1)+' kN/m. افحص المقطع على مسافة d ودقّق الشبكة عند الحافة. إذا استمر التجاوز، أضف جسر حافة أو مسنداً وأعد التحليل.');
  if(d.lowNode)issues.add('رد فعل '+d.lowNode.R.toFixed(2)+' kN'+spot(d.lowNode)+'. افحص الانفصال بنموذج ضغط فقط أو صمّم ربطاً مقاوماً للرفع حتى الجدار.');
 }
 if(decks.some(d=>d.st))issues.add('فُرّغ موضع الدرج من السقف. يلزم تدقيق أبعاد الفتحة وتسليح حوافها وردود فعل الدرج.');
 if(panels.some(p=>p.optional))issues.add('المساحات المضافة تفترض إسناداً على جدران عند الحواف. لا ينطبق ذلك على الكوابيل أو الحواف الحرة.');
 if(panels.some(p=>p.uplift))issues.add('ظهرت ردود فعل سالبة. تحقق من الارتكاز والتثبيت قبل استخدام النتائج.');
 if(!grid)for(const p of panels)issues.add(p.reason);
 for(const faces of lines.values()){
  const {axis,at}=faces[0],cuts=[...new Set(faces.flatMap(f=>[f.lo,f.hi]))].sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j++){
   const lo=cuts[j-1],hi=cuts[j],all=faces.filter(f=>f.lo<=lo&&f.hi>=hi);
   if(!all.length)continue;
   let beamD=0,beamL=0;const rows=[],failed=new Set();let D=0,L=0,gap=false,transfer=false;
   for(let i=n-1;i>=0;i--){
    const side=all.filter(f=>f.i===i);
    if(!side.length){if(rows.length)gap=true;continue}
    const b=side[0].thickness*10,t=b/1000,roof=i===n-1;
    const wallHeight=side.every(f=>f.panel.r.kind==='guest')?2.5:H/100;
    const h=Math.max(...side.map(f=>f.panel.h));
    const wall=(wallHeight-(bh+h)/1000)*(t*c.brick+c.finish);
    const ring=bh/1000*t*c.rc;
    const parapet=roof&&side.length===1?c.parapet*(t*c.brick+c.finish):0;
    const envD=side.reduce((s,f)=>s+Math.max(f.width*f.panel.D,f.dead||0),0);
    const envL=side.reduce((s,f)=>s+Math.max(f.width*f.panel.L,f.live||0),0);
    // One equilibrium load case for soil. Independent maxima are not additive.
    const slabD=side.reduce((a,f)=>a+f.serviceD,0),slabL=side.reduce((a,f)=>a+f.serviceL,0);
    if(!Number.isFinite(slabD+slabL))throw Error('فشل نقل ردود أفعال السقف إلى الجدران. '+(decks[i].error||''));
    beamD+=wall+ring+parapet+envD;beamL+=envL;
    const openings=floors[i].openings.filter(z=>z.axis===(axis==='x'?'v':'h')&&Math.abs(z.at+z.gap/2-at)<1&&z.start<hi&&z.start+z.size>lo);
    const clear=Math.max(c.span,...openings.map(z=>z.size/100));
    for(const f of side)if(!f.panel.main)failed.add(f.panel);
    if(gap||failed.size)transfer=true;
    D+=wall+ring+parapet+slabD;L+=slabL;
    rows.push({i,b,wall,ring,parapet,slabD,slabL,D,L,clear,beamD,beamL,beam:transfer?null:beam(c,b,bh,clear,beamD,beamL),rooms:side.map(f=>f.panel.r.name),openings});
   }
   if(gap)issues.add('يوجد جدار علوي منقطع. حاذِه مع جدار حامل بالأسفل أو صمّم له جسراً ناقلاً وحمّل مسنديه بردود أفعاله.');
   walls.push({axis,at,lo,hi,rows,D,L,gap,transfer,failed:[...failed],foot:gap||transfer?null:footing(c,rows.at(-1).b,D,L)});
  }
 }
 // Continuous strip per axis, governed by the maximum local line load.
 for(const w of walls){
  const collinear=walls.filter(v=>v.axis===w.axis&&v.at===w.at&&!v.gap).sort((a,b)=>a.lo-b.lo);
  let first=collinear.indexOf(w),last=first;
  while(first>0&&collinear[first-1].hi===collinear[first].lo)first--;
  while(last>=0&&last+1<collinear.length&&collinear[last].hi===collinear[last+1].lo)last++;
  const run=collinear.slice(first,last+1);
  if(w.gap)continue;
  const serviceLoad=v=>v.D+Math.max(0,v.L);
  const worst=run.reduce((a,b)=>serviceLoad(a)>=serviceLoad(b)?a:b);
  if(worst!==w)w.control=worst.lo;
  const U=Math.max(...run.map(v=>strength(v.D,v.L)));
  w.blockers=[...new Set(run.flatMap(v=>v.failed))];
  w.foot=run.some(v=>v.transfer||v.D<=0||v.D+v.L<=0)?null:footing(c,w.rows.at(-1).b,worst.D,Math.max(0,worst.L),U);
  const qa=c.soil*c.unit,net=qa-c.surcharge-c.rc*c.fh/1000;
  if(qa&&net>0&&serviceLoad(worst)>0){
   const b=w.rows.at(-1).b,B=up(Math.max(b+200,1000*serviceLoad(worst)/net),50);
   const loc=locate(w.at*10,10*(w.axis==='x'?plan.config.width:plan.config.length),b,B);
   w.trial={B,net,loc,h:c.fh,M:U*1000/B*((B-b/2)/2000)**2/2,
    options:[12,16].map(bar=>{
     const d=c.fh-c.fcov-bar/2;
     return {bar,V:U*1000/B*Math.max(0,(B-b/2)/2000-d/1000),capacity:Math.max(0,.75*.17*Math.sqrt(c.fc)*d)};
    })};
  }
  if(w.foot){
   const limit=10*(w.axis==='x'?plan.config.width:plan.config.length);
   const q=w.foot,b=w.rows.at(-1).b;
   w.location=locate(w.at*10,limit,b,q.B);
   if(!w.location){w.foot=null;w.noRoom=true}
   else{
    w.edge=Math.abs(w.location.offset)>0;
    if(w.edge){
     const g=c.surcharge+c.rc*q.h/1000;
     w.pressure=contact(serviceLoad(worst),q.B,w.location.offset,g);
     w.deadPressure=contact(worst.D,q.B,w.location.offset,g);
     // The centred cantilever check does not apply to a shifted footing.
     w.foot={B:q.B,h:q.h,qa:q.qa,q:q.q};
    }
   }
  }
  w.max=serviceLoad(worst);
 }
 for(const w of walls)if(w.foot)w.overlap=walls.some(v=>v.foot&&v.axis===w.axis&&v.at!==w.at&&v.lo<w.hi&&v.hi>w.lo&&v.location.from<w.location.to&&w.location.from<v.location.to);
 for(const deck of decks){
  const rows=walls.flatMap(w=>w.rows.filter(r=>r.i===deck.i).map(r=>[r,(w.hi-w.lo)/100]));
  deck.transferred=['slabD','slabL'].map(k=>rows.reduce((sum,[r,l])=>sum+r[k]*l,0));
  if(deck.transferred.some((v,k)=>!Number.isFinite(v)||Math.abs(v-deck.total[k])>1e-5*Math.max(1,deck.total[k])))throw Error('اختلال اتزان حمل السقف مع المحاور.');
 }
 const frames=decks.flatMap(d=>d.trimmers.map(t=>{
  t.b=floors[d.i].config.inner*10;t.clear=(t.hi-t.lo)/100;
  t.actions={MD:t.MD,ML:t.ML,pos:t.pos,neg:t.neg,V:t.V};
  t.beam=beam(c,t.b,bh,t.clear,0,0,t.actions);
  return t;
 }));
 const rows=[...walls.flatMap(w=>w.rows),...frames];
 const common={
  slab:grid,
  beam:uniform(c,rows.filter(r=>r.beam),'beam'),
  foot:uniform(c,walls.filter(w=>w.foot&&!w.edge&&!w.overlap).map(w=>w.foot),'foot')
 };
 for(const row of rows){
  if(row.beam){
   const f=row.beam;
   f.phiTotalV=f.phiV+.75*Math.min(.66*Math.sqrt(c.fc)*f.b*f.d/1000,2*area(10)*c.fy*f.d/(1000*f.pitch));
  }else if(!row.actions&&!row.beam&&!row.openings?.length&&row.clear===0)continue;
  else if(!row.actions&&row.clear){
   for(let span=Math.floor(row.clear*20-1e-6)/20;span>=.5;span-=.05){
    if(beam({...c,bar:0},row.b,bh,span,row.beamD,row.beamL)){row.trialSpan=span;break}
   }
  }
 }

 if(frames.some(f=>!f.beam))issues.add('لم يتحقق قطاع موحد لكل رباطات الدرج.');
 return {frames,common,decks,deflectionReview:roofH<minH,roofH,longest,minH,panels,walls:walls.sort((a,b)=>b.D+b.L-a.D-a.L),issues:[...issues],bh,n,c};
}
const api={crackLimit,service196,strip,openKinds,slabSteel,slab,locate,contact,calculate,defaults,layers,flex,beam,footing,loads,strength};
if(node)module.exports=api;else root.Structure188=api;
})(globalThis);

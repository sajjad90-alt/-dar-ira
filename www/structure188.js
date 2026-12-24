/* Dar Iraq 2.4.0 structural engine. Gravity design of wall-bearing houses.
   Plan coordinates cm, loads kN, member calculations mm and MPa.
   Reference edition ACI 318M-14 with ASCE 7-10 load factors and TMS 402-13 ASD for
   unreinforced brick walls. Wind and seismic actions are excluded by owner decision.
   Not a professional approval. Every check carries its clause in REF below. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports,G=node?require('./orthogonal'):root.HouseOrthogonal;
const Grid=node?require('./deck194'):root.Deck194;
const defaults={sustained:25,damage:480,balLive:3,edgeLoad:1,soil:0,unit:1,fc:25,fy:420,rc:25,brick:20,finish:.6,live:2,roof:2,people:0,mass:80,extra:0,slab:200,bar:0,bh:0,cover:25,bc:40,fcov:75,surcharge:10,parapet:1,fh:300,slabAuto:0,span:0,envelope:0,
 strip:0,fmTest:0,tb:0,torsion:0,soilKind:0,eco:0,fenceH:2,fenceT:250,roofStair:1,waist:150,stairLive:2,composite:0,attach:0,soilNet:0,df:1,gs:18,ks:0,brickClass:2,mortar:1,tank:0,tankX:0,tankY:0,tankA:1,mode:0,zoned:0,prefer:0,twist:0,pattern:1,site:0,subbase:0,subQ:144,footClasses:0,lever:0};
const materials=[['بلاط سيراميك',22,12],['مونة تثبيت',21,30],['رمل تسوية',18,50],['لياسة السقف',20,15],['عزل مائي',12,4],['عزل حراري',.35,50],['خرسانة ميول',22,60],['مرمر',27,20],['بورسلان',23,12],['طبقة إضافية',20,0]];
const layers=()=>materials.map(([name,density,mm],i)=>({name,density,floor:i<4?mm:0,roof:[3,4,5,6].includes(i)?mm:0}));
const area=d=>Math.PI*d*d/4,up=(v,s)=>Math.ceil(v/s)*s,down=(v,s)=>Math.floor(v/s)*s;
const strength=(D,L)=>Math.max(1.4*D,1.2*D+1.6*L);
// 2.2.0 site spacings. Slab bars in 50 mm steps, ties and stirrups in 25 mm steps.
const stepOf=c=>c.site?25:10;
// Bar diameters to try. With prefer the chosen diameter comes first and the other one is used
// only by a member that cannot be verified with it.
const barsOf=(c,slab=false,order=[12,16])=>c.bar&&!(slab&&c.slabAuto)?(c.prefer?[c.bar,c.bar===12?16:12]:[c.bar]):order;
function check(c,layers){
 for(const k of Object.keys(defaults))if(!Number.isFinite(c[k])||c[k]<0)throw Error('أكمل الحقول بقيم موجبة أو صفر.');
 if(![0,1].includes(c.slabAuto)||![300,400].includes(c.fh)||![1,9.80665,98.0665].includes(c.unit)||![0,12,16].includes(c.bar)||![0,180,200].includes(c.slab)||![0,300,400].includes(c.bh))throw Error('راجع اختيارات القطاع.');
 if(![0,1].includes(c.strip)||![0,1].includes(c.roofStair)||![0,1].includes(c.composite)||![0,3,6,12].includes(c.attach)||![0,1].includes(c.soilNet)||![1,2,3].includes(c.brickClass)||![1,2].includes(c.mortar)||![0,1].includes(c.mode)||![0,300,350,400].includes(c.tb)||![0,1].includes(c.torsion)||![0,1].includes(c.eco)||![0,1].includes(c.zoned)||![0,1].includes(c.prefer)||![0,1].includes(c.twist)||![0,1].includes(c.pattern)||![0,1].includes(c.site)||![0,1].includes(c.lever)||![0,2,3,4].includes(c.footClasses)||c.subbase>1000||(c.subbase>0&&c.subQ<50)||c.fenceH>4||(c.fenceH>0&&(c.fenceT<100||c.fenceT>400))||![0,1,2,3].includes(c.soilKind))throw Error('راجع اختيارات النموذج الجديدة.');
 if(c.waist<100||c.waist>300||c.stairLive<=0||c.gs<10||c.gs>24||c.df>5||(c.tank>0&&c.tankA<=0))throw Error('راجع سماكة الدرج وحمله ووزن التربة وعمق التأسيس وأبعاد الخزان.');
 if(c.sustained>100||![0,240,480].includes(c.damage))throw Error('راجع نسبة الحمل الحي المستمر وفئة التشطيبات.');
 if(c.balLive<=0)throw Error('راجع حمل الشرفة الحي.');
 if(![25,35].includes(c.fc)||c.fy!==420||c.rc<22||c.rc>26||c.brick<5||c.brick>30||c.cover<20||c.bc<35||c.fcov<75||c.live<=0||c.roof<=0||c.mass<30||!Number.isInteger(c.people))throw Error('حدود النموذج خرسانة ٢٥ أو ٣٥ MPa، حديد ٤٢٠، وزن الخرسانة ٢٢–٢٦ والمباني ٥–٣٠. راجع الأغطية والأحمال وعدد الأشخاص.');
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
 const calc=(d-Math.sqrt(disc))*.85*c.fc*b/c.fy;
 // Economy option, beams only. 9.6.1.3: the minimum need not exceed four thirds of the analysis steel.
 const req=beam&&c.eco?Math.max(calc,Math.min(min,4*calc/3)):Math.max(min,calc);
 const spacingLimit=crackLimit(c,h-d-bar/2);
 if(spacingLimit<=0)return null;
 const count=fixed?.count??(beam?Math.max(2,Math.ceil(req/As),1+Math.ceil((b-2*(c.bc+10)-bar)/spacingLimit)):0);
 const pitch=fixed?.pitch??(beam?0:down(Math.min(As*1000/req,3*h,spacingLimit),stepOf(c)));
 if(beam?(b-2*(c.bc+10)-count*bar)/(count-1)<Math.max(27,bar):pitch<75||pitch>spacingLimit||pitch>Math.min(3*h,450))return null;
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
  for(const bar of barsOf(c,true)){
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
 for(const bar of barsOf(c)){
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
  // 9.6.3.1: no shear steel is required up to half the concrete strength. Nominal ties then.
  const pitch=c.eco&&s.V<=.5*s.phiV?250:down(limit,stepOf(c)),edge=Math.min(100,pitch);
  if(pitch<70||b-2*c.bc<80)continue;
  return {...s,b,h,span,pitch,edge,zone:Math.min(2*d,clear*500),sw:b-2*c.bc,sh:h-2*c.bc};
 }
 return null;
}
// 2.2.0 bearing under a strip. g is the footing weight and the fill on it, Q the allowable
// pressure at founding level. A compacted granular layer of thickness z spreads the contact
// pressure at 2 vertical to 1 horizontal, so the native soil sees the load on B + z, and the
// layer itself must carry the contact pressure.
function bearing(c,h=c.fh){
 const over=c.soilNet?c.gs*c.df:0,Q=c.soil*c.unit+over,g=c.surcharge+c.rc*h/1000,z=(c.subbase||0)/1000,S=z?c.subQ+over:Infinity;
 return {over,Q,g,z,S,
  // Width in mm for a service line load P kN/m.
  need:P=>1000*Math.max(z?P/Math.max(1e-9,S-g):0,(P-Q*z)/Math.max(1e-9,Q-g)),
  // Allowable contact pressure under a strip B mm wide.
  cap:B=>Math.min(S,Q*(B/1000+z)/(B/1000)),
  ok:Q-g>0&&S-g>0};
}
function footing(c,b,D,L,U=strength(D,L),minB=0){
 const qa=c.soil*c.unit;
 if(!qa)return null;
 for(const h of [c.fh||300]){
  // Net allowable pressure excludes the overburden at founding level. Gross includes it.
  const br=bearing(c,h),over=br.over,left=br.Q-br.g;
  if(!br.ok)break;
  const B=up(Math.max(b+200,br.need(D+L),minB),50);
  if(B>4000)continue;
  const q=(D+L)*1000/B+c.surcharge+c.rc*h/1000;
  const arm=(B-b/2)/2000,u=U*1000/B;
  for(const bar of barsOf(c)){
   const d=h-c.fcov-bar/2;
   const s=flex(c,1000,h,d,u*((B-b/2)/2000)**2/2,u*Math.max(0,arm-d/1000),bar);
   if(!s||B/1000<1e-6||q>br.cap(B)+1e-9)continue;
   const n=Math.max(2,Math.ceil(.0018*B*h/area(bar)),1+Math.ceil((B-2*c.fcov-bar)/300));
   const spacing=(B-2*c.fcov-bar)/(n-1);
   if(spacing>=75)return {...s,B,h,q,qa:br.cap(B),n,spacing,cut:B-2*c.fcov,net:left};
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
 for(const bar of barsOf(c)){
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
 // Unifying is a convenience. When no common beam layout fits every member, each keeps
 // its own verified design instead of being turned into a failure.
 if(!best&&beamMode)return null;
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
// ---------------------------------------------------------------- 1.9.7
// Reference register. Edition, clause, subject and condition of use for each check.
// Clause numbers must be confirmed against the licensed text before construction use.
const URL={aci:'https://www.concrete.org/',asce:'https://www.asce.org/',tms:'https://masonrysociety.org/',iqs:'https://cosqc.gov.iq/'};
const REF={
 combo:['ACI 318M-14','5.3.1','تراكيب الأحمال 1.4D و1.2D+1.6L','أحمال جاذبية فقط. الرياح والزلازل مستبعدة بقرار المالك.',URL.aci],
 pattern:['ACI 318M-14','6.4.2 و6.4.3','ترتيب الحمل الحي على البحور','غلاف كل مقطع من نمط حي متزامن واحد.',URL.aci],
 live:['ASCE 7-10','Table 4-1','الأحمال الحية الدنيا','القيم مدخلة من المستخدم وتُراجع مع استعمال المبنى.',URL.asce],
 flex:['ACI 318M-14','22.2 و21.2.2 و7.3.3.1','مقاومة الانحناء ومطيلية المقطع','φ = 0.90 مع انفعال شد لا يقل عن 0.005.',URL.aci],
 minSlab:['ACI 318M-14','7.6.1.1 و24.4.3.2','أدنى تسليح للبلاطة','0.0018 من المقطع الكلي لحديد 420.',URL.aci],
 space:['ACI 318M-14','7.7.2.3 و24.3.2','أقصى تباعد للقضبان وضبط التشقق','fs = 2fy/3.',URL.aci],
 shear1:['ACI 318M-14','22.5.5.1 و7.4.3.2','القص باتجاه واحد','المقطع الحرج على بعد d من وجه المسند. φ = 0.75.',URL.aci],
 soilTable:['IBC','Table 1806.2','تحمل افتراضي للتربة حسب صنفها','طين وغرين 72، رمل 96، حصى رملي 144 كيلوباسكال. يُستعمل عند غياب تقرير التربة فقط.','https://codes.iccsafe.org/'],
 punch:['ACI 318M-14','22.6.5.2','القص الثاقب','ينطبق عند حمل مركز. المحيط الحرج على بعد d/2.',URL.aci],
 defl:['ACI 318M-14','24.2.2 و24.2.3.5 و24.2.4.1','الترخيم الآني والمؤجل','Ie حسب العزم الخدمي، ξ = 2.0 لخمس سنوات.',URL.aci],
 dev:['ACI 318M-14','25.4.2.2 و25.4.3.1 و25.5.2.1','أطوال التثبيت والوصلات','قضبان مضلعة غير مطلية، خرسانة اعتيادية.',URL.aci],
 beamMin:['ACI 318M-14','9.6.1.2','أدنى تسليح انحناء للجسر','',URL.aci],
 beamShear:['ACI 318M-14','22.5 و9.6.3.3 و9.7.6.2.2','قص الجسر والأتاري','',URL.aci],
 torsion:['ACI 318M-14','22.7.3.2 و22.7.5.1 و22.7.6 و22.7.7.1 و9.6.4','التواء التوافق','يُصمم على φTcr لأن النموذج لا يعطي صلابة التواء.',URL.aci],
 composite:['ACI 318M-14','16.4.4','القص الأفقي للمقطع المركب','يشترط امتداد الأتاري داخل البلاطة وسطح خشن أو صب واحد.',URL.aci],
 bearingC:['ACI 318M-14','22.8.3.2','ارتكاز الخرسانة','φ = 0.65.',URL.aci],
 footBase:['ACI 318M-14','13.3.1.1','مساحة القاعدة من أحمال الخدمة','يلزم تحمل مسموح من تقرير تربة.',URL.aci],
 footSec:['ACI 318M-14','13.2.7.1 و13.2.7.2 و13.3.1.2','المقطع الحرج لأساس جدار الطابوق','العزم عند منتصف المسافة بين محور الجدار ووجهه، والقص على بعد d منه.',URL.aci],
 wall:['TMS 402-13','8.2.4','ضغط وانحناء جدار طابوق غير مسلح • إجهادات مسموحة','h/r لا تتجاوز 99 للصيغة الأولى.',URL.tms],
 bearM:['TMS 402-13','8.1.4 و5.1.3','إجهاد الارتكاز وانتشار الحمل المركز','0.33 من مقاومة البناء.',URL.tms],
 fm:['TMS 602-13','Table 1 • طريقة مقاومة الوحدة','مقاومة البناء من مقاومة الطابوقة ونوع المونة','دون استكمال. الصف الأدنى المتحقق.',URL.tms],
 brick:['م.ق.ع 25/1988','أصناف الطابوق الطيني','أ 18، ب 13، ج 9 نيوتن/مم² كمعدل','مقاومة على المساحة الكلية. تؤكد بالفحص.',URL.iqs],
 settle:['معيار هندسي شائع','—','الهبوط التفاضلي 1/500','ليس نص كود. يلزم تقرير التربة.',''],
 strap:['اتزان استاتيكي','—','شدّاد الأساس الطرفي','نموذج جسر صلد بين محورين.','']
};
// IQS 25/1988 average unit strength, then TMS 602-13 Table 1 lower bound row. No interpolation.
function masonry(c){
 const unit={1:18,2:13,3:9}[c.brickClass],need=c.mortar===1?11.72:14.48;
 const fm=c.fmTest>0?c.fmTest:unit>=need?6.89:0;
 return {unit,fm,Em:700*fm,tested:c.fmTest>0,name:c.fmTest>0?'مقاومة بناء من فحص منشور':'طابوق صنف '+['أ','ب','ج'][c.brickClass-1]+' • مونة '+(c.mortar===1?'M أو S':'N'),
  missing:fm?'':'مقاومة هذا الصنف مع هذه المونة أقل من أدنى صف في جدول طريقة مقاومة الوحدة. يلزم فحص منشور بناء.'};
}
// ACI 318M-14 24.2.2, 24.2.3.5 and 24.2.4.1. Independent prismatic unit strip service screen.
// Kept as the simple-span reference. The governing service check is deflect197.
function service196(c,p,bar,pitch){
 const h=200,b=1000,d=h-c.cover-1.5*bar,As=area(bar)*1000/pitch;
 const E=4700*Math.sqrt(c.fc),n=200000/E,Ig=b*h**3/12,Mcr=.62*Math.sqrt(c.fc)*Ig/(h/2);
 const x=(Math.sqrt((n*As)**2+2*b*n*As*d)-n*As)/b;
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
// Cracked-section properties of the uniform mesh per metre.
function cracked(c,h,bar,pitch){
 const b=1000,d=h-c.cover-1.5*bar,As=area(bar)*1000/pitch;
 const E=4700*Math.sqrt(c.fc),n=200000/E,Ig=b*h**3/12,Mcr=.62*Math.sqrt(c.fc)*Ig/(h/2)/1e6;
 const x=(Math.sqrt((n*As)**2+2*b*n*As*d)-n*As)/b,Icr=b*x**3/3+n*As*(d-x)**2;
 return {b,d,As,E,n,Ig,Mcr,x,Icr,rho:As/(b*d)};
}
// Deflection of one zone of the continuous deck. Elastic gross deflections and service
// moments come from the grillage for D, D plus the worst live pattern, and all live.
// Each is scaled by Ig/Ie for its own moment level. 24.2.3.5, 24.2.3.7, 24.2.4.1.
function deflect197(c,h,bar,pitch,z,k=1,single=false){
 const s=cracked(c,h,bar,pitch),{Ig,Icr,Mcr}=s;
 const Ie=M=>M<=0?Ig:Math.min(Ig,Icr+(Ig-Icr)*Math.min(1,(k*Mcr/M)**3));
 const fD=Ig/Ie(z.MD),fT=Ig/Ie(z.MDL),frac=c.sustained/100;
 const dead=z.dD*fD,all=(z.dD+z.dL)*fT,live=Math.max(0,all-dead),sust=(z.dD+frac*z.dAll)*fT;
 const xi=2,xi0={0:0,3:1,6:1.2,12:1.4}[c.attach]||0;
 // Compression mesh on the opposite face at the same section. 24.2.4.1.1.
 const lambda=(xi-xi0)/(1+50*(single?0:s.rho)),delayed=lambda*sust,post=delayed+live;
 const liveLimit=z.span/(z.roof?180:360),postLimit=c.damage?z.span/c.damage:null;
 const ratio=Math.max(live/liveLimit,postLimit?post/postLimit:0);
 return {name:z.name,i:z.i,span:z.span,cant:!!z.cant,roof:!!z.roof,Mcr,Icr,Ie:Ie(z.MDL),MD:z.MD,MDL:z.MDL,cracked:z.MDL>k*Mcr,
  dead,all,sust,delayed,live,liveLimit,post,postLimit,ratio,lambda,gross:z.dD+z.dL,x:z.x,y:z.y,z};
}
// ACI 318M-14 25.4.2.2 simplified, 25.4.3.1 hooks, 25.5.2.1 class B splice. Bars up to Ø19.
function develop(c,bar,top=false,close=false){
 const root=Math.sqrt(c.fc),psiT=top?1.3:1;
 const ld=Math.max(300,c.fy*psiT/((close?1.4:2.1)*root)*bar);
 const ldh=Math.max(150,8*bar,.24*c.fy/root*bar);
 return {bar,ld:up(ld,10),splice:up(Math.max(300,1.3*ld),10),ldh:up(ldh,10),top,close};
}
function roofGrid(c,decks,panels,h,force=false){
 if(c.zoned&&!force)return roofZoned(c,decks,panels,h);
 const full=Math.max(...decks.map(d=>Math.max(d.pos||0,d.neg||0))),V=Math.max(...decks.map(d=>d.shear||0));
 const sag=Math.max(...decks.map(d=>Math.max(d.env?.x.pos||0,d.env?.y.pos||0,...(c.strip?[d.pos||0]:[]))));
 const M=c.eco&&!force?sag:full;
 const zones=decks.flatMap(d=>d.zoneList||[]);
 let best=null;
 for(const bar of barsOf(c,true)){
  const d=h-c.cover-1.5*bar;
  if(h-2*c.cover-4*bar<Math.max(25,bar))continue;
  for(let pitch=300;pitch>=75;pitch-=5){
   const check=flex(c,1000,h,d,M,V,bar,false,{count:0,pitch});
   if(!check)continue;
   const service=zones.map(z=>deflect197(c,h,bar,pitch,z)).sort((a,b)=>b.ratio-a.ratio);
   const ratio=service[0]?.ratio||0,cost=area(bar)/pitch;
   if(!best||(ratio<=1?(best.ratio>1||cost<best.cost):ratio<best.ratio))
    best={pitch,second:pitch,bar,used:decks.length,M,V,service,ratio,cost,phiM:check.phiM,phiV:check.phiV,steel:check.steel,req:check.req,spacingLimit:check.spacingLimit,d};
   if(ratio<=1)break;
  }
  if(c.prefer&&c.bar&&best&&best.ratio<=1)break;
 }
 if(best&&c.eco&&!force){
  // Every hogging peak above the base mesh gets extra top bars laid between the mesh bars.
  const {pitch,bar,d}=best,ld=develop(c,bar).ld,local=[];
  const cap=b2=>{const As=(area(bar)+area(b2))*1000/pitch,a=As*c.fy/(.85*c.fc*1000),beta=Math.max(.65,.85-.05*Math.max(0,c.fc-28)/7);return .003*(beta*d/a-1)<.005?0:.9*As*c.fy*(d-a/2)/1e6};
  let failed=false;
  for(const dk of decks){
   const pts=(dk.hot||[]).filter(q=>q.neg>best.phiM+1e-9).map(q=>({...q}));
   for(const b of dk.balconies||[])if(b.M>best.phiM)pts.push({x:b.x,y:b.root,axis:'y',neg:b.M,x1:b.x+b.w});
   for(const axis of ['x','y']){
    const groups=[];
    for(const q of pts.filter(q=>q.axis===axis)){
     const box={x0:q.x,y0:q.y,x1:q.x1??q.x,y1:q.y,M:q.neg};
     let g=groups.find(g=>box.x0<=g.x1+150&&box.x1>=g.x0-150&&box.y0<=g.y1+150&&box.y1>=g.y0-150);
     if(g){g.x0=Math.min(g.x0,box.x0);g.x1=Math.max(g.x1,box.x1);g.y0=Math.min(g.y0,box.y0);g.y1=Math.max(g.y1,box.y1);g.M=Math.max(g.M,box.M)}else groups.push(box);
    }
    for(const g of groups){
     const b2=[12,16].find(b=>cap(b)>=g.M);
     if(!b2){failed=true;continue}
     const ext=Math.max(ld,1000)/10,side=30;
     local.push({i:dk.i,axis,M:g.M,bar:b2,pitch,phiM:cap(b2),ld,
      x:(axis==='x'?g.x0-ext:g.x0-side),y:(axis==='y'?g.y0-ext:g.y0-side),w:(g.x1-g.x0)+2*(axis==='x'?ext:side),h:(g.y1-g.y0)+2*(axis==='y'?ext:side)});
    }
   }
  }
  // A peak no added bar can carry. Fall back to a mesh sized for the peak itself.
  if(failed)return roofGrid(c,decks,panels,h,true);
  best.local=local;best.base=true;
 }
 if(best){
  const {pitch,bar}=best,own=m=>best.local?Math.min(m,best.M):m; // peaks above the base mesh are carried by the local bars
  for(const p of panels){
   p.main=flex(c,1000,h,h-c.cover-1.5*bar,own(Math.max(p.pos,p.neg)),p.shear,bar,false,{count:0,pitch});
   p.secondary=pitch;
  }
  for(const d of decks)d.main=flex(c,1000,h,h-c.cover-1.5*bar,own(Math.max(d.pos,d.neg)),d.shear,bar,false,{count:0,pitch});
  // Sensitivity only. Restraint cracking taken as two thirds of the cracking moment.
  best.restrained=Math.max(0,...zones.map(z=>deflect197(c,h,bar,pitch,z,2/3).ratio));
  if(best.ratio>1){
   const g=best.service[0];
   best.trialLength=Math.max(500,down(g.span*best.ratio**(-1/3),50));
  }
 }
 return best;
}
// 2.1.0 zoned slab reinforcement.
// Bottom: one mesh in both directions sized for the field sagging moments. 7.6.1.1, 24.4.3.
// Top: bars over the supports only, wherever the pattern envelope shows hogging, never
// shorter than 0.3 of the clear span beside a continuous support and 0.2 beside an edge.
// Tie bars under them at the shrinkage spacing of 24.4.3.3 where no crossing bars exist.
// Peaks above either capacity get extra bars laid between the bars of that layer.
// Deflection takes no credit for compression steel because the span centre has none.
const TOPTOL=.5,LOCALSHARE=.04; // kN·m/m, share of the roof area
function roofZoned(c,decks,panels,h){
 const V=Math.max(...decks.map(d=>d.shear||0)),total=decks.reduce((s,d)=>s+d.area,0);
 const trib=m=>(m.lo+m.hi)*m.l/100;
 const zones=decks.flatMap(d=>(d.zoneList||[]).map(z=>z.slab?{...z,dD:z.slab.D,dL:z.slab.DL,dAll:z.slab.all,x:z.slab.x,y:z.slab.y,MD:z.slab.MD,MDL:z.slab.MDL}:z));
 const box=m=>m.axis==='x'?{x0:m.x,x1:m.x+m.l,y0:m.y-m.lo*100,y1:m.y+m.hi*100}:{x0:m.x-m.lo*100,x1:m.x+m.hi*100,y0:m.y,y1:m.y+m.l};
 let best=null;
 for(const bar of barsOf(c,true)){
  const d=h-c.cover-1.5*bar,ld=develop(c,bar).ld;
  if(h-2*c.cover-4*bar<Math.max(25,bar))continue;
  const beta=Math.max(.65,.85-.05*Math.max(0,c.fc-28)/7);
  // Extra bars between the bars of one layer at the same pitch.
  const local=(key,face,pitch,phiM)=>{
   const out=[];
   const cap=b2=>{const As=(area(bar)+area(b2))*1000/pitch,a=As*c.fy/(.85*c.fc*1000);return .003*(beta*d/a-1)<.005?0:.9*As*c.fy*(d-a/2)/1e6};
   for(const dk of decks){
    const pts=dk.field.filter(m=>m[key]>phiM+1e-9).map(m=>({axis:m.axis,M:m[key],...box(m)}));
    if(face==='top')for(const b of dk.balconies||[])if(b.M>phiM)pts.push({axis:'y',M:b.M,x0:b.x,x1:b.x+b.w,y0:b.y,y1:b.root+Math.max(0,150*b.l-Math.max(ld,1000)/10)});
    for(const axis of ['x','y']){
     const groups=[];
     for(const q of pts.filter(q=>q.axis===axis)){
      const g=groups.find(g=>q.x0<=g.x1+150&&q.x1>=g.x0-150&&q.y0<=g.y1+150&&q.y1>=g.y0-150);
      if(g){g.x0=Math.min(g.x0,q.x0);g.x1=Math.max(g.x1,q.x1);g.y0=Math.min(g.y0,q.y0);g.y1=Math.max(g.y1,q.y1);g.M=Math.max(g.M,q.M)}else groups.push({...q});
     }
     for(const g of groups){
      const b2=[12,16].find(b=>cap(b)>=g.M);
      if(!b2)return null;
      const ext=Math.max(ld,1000)/10,side=30;
      out.push({i:dk.i,face,axis,M:g.M,bar:b2,pitch,phiM:cap(b2),ld,
       x:axis==='x'?g.x0-ext:g.x0-side,y:axis==='y'?g.y0-ext:g.y0-side,w:(g.x1-g.x0)+2*(axis==='x'?ext:side),h:(g.y1-g.y0)+2*(axis==='y'?ext:side)});
     }
    }
   }
   return out;
  };
  // Widest pitch whose peaks stay local and whose zones deflect within the limit.
  const layer=(key,face,list,tension)=>{
   let last=null;
   for(let pitch=300;pitch>=75;pitch-=c.site?50:10){
    const check=flex(c,1000,h,d,0,V,bar,false,{count:0,pitch});
    if(!check)continue;
    const over=decks.reduce((s,dk)=>s+dk.field.filter(m=>m[key]>check.phiM).reduce((t,m)=>t+trib(m),0),0);
    const extra=over<=LOCALSHARE*total?local(key,face,pitch,check.phiM):null;
    const service=list.map(z=>deflect197(c,h,bar,pitch,z,1,true)).sort((a,b)=>b.ratio-a.ratio),ratio=service[0]?.ratio||0;
    last={pitch,check,extra,service,ratio,ok:!!extra&&ratio<=1};
    if(last.ok)break;
   }
   return last;
  };
  const bottom=layer('pos','bottom',zones.filter(z=>!z.cant)),top=layer('neg','top',zones.filter(z=>z.cant));
  if(!bottom||!top||!bottom.extra||!top.extra)continue;
  const cost=area(bar)*(2/bottom.pitch+1/top.pitch),service=[...bottom.service,...top.service].sort((a,b)=>b.ratio-a.ratio),ratio=service[0]?.ratio||0;
  if(best&&!(ratio<=1?(best.ratio>1||cost<best.cost):ratio<best.ratio))continue;
  const k=bottom.check,t=top.check;
  best={zoned:true,base:true,pitch:bottom.pitch,second:bottom.pitch,bar,used:decks.length,M:k.phiM,V,service,ratio,cost,phiM:k.phiM,phiV:k.phiV,steel:k.steel,req:k.req,spacingLimit:k.spacingLimit,d,
   top:{bar,pitch:top.pitch,phiM:t.phiM,steel:t.steel,req:t.req,spacingLimit:t.spacingLimit,tie:down(Math.min(5*h,450),50)},
   local:[...bottom.extra,...top.extra],deflect:(z,f=1)=>deflect197(c,h,bar,z.cant?top.pitch:bottom.pitch,z,f,true)};
  if(c.prefer&&c.bar&&ratio<=1)break;
 }
 if(!best)return null;
 const {bar,pitch}=best,d=best.d,cut=(m,cap)=>Math.min(m,cap*(1-1e-9));
 // Where the top bars lie. Rule lengths widened to cover every hogging member of the envelope.
 best.tops=[];
 for(const dk of decks){
  const T=dk.wallT||25,list=[];
  const put=(axis,x,y,w,hh,o={})=>{if(w>0&&hh>0)list.push({i:dk.i,axis,x,y,w,h:hh,...o})};
  dk.zones.forEach((z,k)=>{
   if(z.kind==='bal'){
    const b=z.bal,back=up(Math.max(develop(c,bar).ld/10,150*b.l),5);
    put('y',b.x,b.y,b.w,b.root-b.y+back,{name:'شرفة',cant:true});put('x',b.x,b.y,b.w,b.root-b.y,{name:'شرفة',cant:true});return;
   }
   if(z.kind!=='room')return;
   const r=z.panel.r,irregular=z.panel.irregular;
   for(const axis of ['x','y']){
    const lo=axis==='x'?r.x:r.y,len=axis==='x'?r.w:r.h,mid=lo+len/2;
    let L=0,R=0;
    for(const m of dk.field)if(m.axis===axis&&m.neg>TOPTOL&&m.zs.includes(k)){
     if(m[axis]+m.l/2<mid)L=Math.max(L,Math.min(len/2,m[axis]+m.l-lo));else R=Math.max(R,Math.min(len/2,lo+len-m[axis]));
    }
    const eL=up(L?Math.max(.3*len,L+d/10):.2*len,5),eR=up(R?Math.max(.3*len,R+d/10):.2*len,5);
    const full=irregular||len<=200||eL+eR>=.8*len;
    const strip=(from,size,o)=>axis==='x'?put('x',from,r.y,size,r.h,{name:r.name,...o}):put('y',r.x,from,r.w,size,{name:r.name,...o});
    if(full)strip(lo-T,len+2*T,{full:true});
    else{strip(lo-T,eL+T,{reach:eL,hog:L>0});strip(lo+len-eR,eR+T,{reach:eR,hog:R>0})}
   }
  });
  // Nothing of the envelope may stay outside the strips.
  for(const m of dk.field)if(m.neg>TOPTOL){
   const b=box(m),x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2;
   if(list.some(q=>q.axis===m.axis&&x>=q.x-1&&x<=q.x+q.w+1&&y>=q.y-1&&y<=q.y+q.h+1))continue;
   const e=up(Math.max(develop(c,bar).ld/10,30),5);
   put(m.axis,b.x0-(m.axis==='x'?e:0),b.y0-(m.axis==='y'?e:0),b.x1-b.x0+(m.axis==='x'?2*e:0),b.y1-b.y0+(m.axis==='y'?2*e:0),{name:'فوق مسند',added:true});
  }
  best.tops.push(...list);
 }
 for(const p of panels){
  const a=flex(c,1000,h,d,cut(p.pos,best.phiM),p.shear,bar,false,{count:0,pitch}),b=flex(c,1000,h,d,cut(p.neg,best.top.phiM),p.shear,bar,false,{count:0,pitch:best.top.pitch});
  p.main=a&&b?a:null;p.secondary=pitch;
 }
 for(const dk of decks){
  const a=flex(c,1000,h,d,cut(dk.pos,best.phiM),dk.shear,bar,false,{count:0,pitch}),b=flex(c,1000,h,d,cut(dk.neg,best.top.phiM),dk.shear,bar,false,{count:0,pitch:best.top.pitch});
  dk.main=a&&b?a:null;
 }
 best.restrained=Math.max(0,...zones.map(z=>best.deflect(z,2/3).ratio));
 if(best.ratio>1){const g=best.service[0];best.trialLength=Math.max(500,down(g.span*best.ratio**(-1/3),50))}
 return best;
}
const openKinds=['access','front','garage','yard','balcony','terrace'];
const PRESUMED={1:72,2:96,3:144}; // kPa. Clay and silt 1500 psf, sand 2000 psf, sandy gravel 3000 psf.
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
// Stair weight per storey split by actual bearing. Flights span between the floor edge
// and the intermediate landing. The landing bears on the walls of the well.
function stairParts(st,c,finish){
 const foot=st.w*st.h/1e4,cos=st.tread/Math.hypot(st.tread,st.rise);
 const qf=c.rc*(c.waist/cos+st.rise*5)/1000+finish,ql=c.rc*c.waist/1000+finish;
 const two=st.type==='u'||st.type==='l';
 let A1=st.width*st.tread*(two?st.firstTreads:st.flightTreads)/1e4,A2=two?st.width*st.tread*st.secondTreads/1e4:0;
 if(!Number.isFinite(A1+A2)||A1+A2<=0||A1+A2>foot){
  // Spiral or unknown layout. Treat the well as a flight and share it equally.
  const D=qf*foot,L=c.stairLive*foot;
  return {qf,ql,rough:true,total:[D,L],top:[D/4,L/4],bottom:[D/4,L/4],mid:[D/2,L/2]};
 }
 const land=Math.max(0,foot-A1-A2),ex=Math.min(land,st.exit?overlap(st.exit,st)/1e4:0);
 const last=two?A2:A1;
 const total=[qf*(A1+A2)+ql*land,c.stairLive*foot];
 const top=[qf*last/2+ql*ex,c.stairLive*(last/2+ex)];
 const bottom=[qf*A1/2,c.stairLive*A1/2];
 return {qf,ql,A1,A2,land,total,top,bottom,mid:[total[0]-top[0]-bottom[0],total[1]-top[1]-bottom[1]]};
}
function wellEdges(deck){
 const st=deck.st,edges=[];
 for(const [axis,at,lo,hi] of [['x',st.x,st.y,st.y+st.h],['x',st.x+st.w,st.y,st.y+st.h],['y',st.y,st.x,st.x+st.w],['y',st.y+st.h,st.x,st.x+st.w]])
  edges.push({axis,at,lo,hi,g:deck.sides.find(s=>s.axis===axis&&s.at===at)?.g??at,sides:deck.sides.filter(s=>s.axis===axis&&s.at===at)});
 return edges;
}
function edgeDistance(e,r){
 const cx=r.x+r.w/2,cy=r.y+r.h/2,[p,t]=e.axis==='x'?[cx,cy]:[cy,cx];
 return Math.hypot(p-e.at,Math.max(0,e.lo-t,t-e.hi));
}
function roofModel(c,ls,floors,coverage,bh,H){
 const entries=[],n=floors.length;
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
  const q=loads(ls,c,i===n-1,space,h);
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
   const f={...face,center:at,at,axis,i,thickness,panel,width,exterior,stairD:0,stairL:0};
   lines.get(key).push(f);byFloor[i].push(f);
  }
 }
 // Weight resting on each ring beam, available against slab uplift.
 for(const row of byFloor)for(const f of row){
  const t=f.thickness/100,above=f.i<n-1&&lines.get(f.axis+'/'+f.at).some(g=>g.i===f.i+1&&g.lo<f.hi&&g.hi>f.lo);
  f.hold=bh/1000*t*c.rc+(above?(H/100-(bh+h)/1000)*(t*c.brick+c.finish):f.i===n-1&&f.exterior?c.parapet*(t*c.brick+c.finish):0);
 }
 const finishFloor=ls.reduce((s,v)=>s+v.density*v.floor/1000,0);
 const hasStair=i=>!!floors[i]?.stair&&(i<n-1||!!c.roofStair);
 const stairNotes=[];
 const decks=floors.map((floor,i)=>{
  const areas=panels.filter(p=>p.i===i),roof=i===n-1;
  const patches=roof&&c.tank>0?[{x:c.tankX*100-c.tankA*50,y:c.tankY*100-c.tankA*50,w:c.tankA*100,h:c.tankA*100,D:c.tank}]:[];
  const beams=(c.beams||[]).filter(b=>b.i===i).map(b=>({...b}));
  const deck=Grid.geometry(floor,floors[i+1],areas,byFloor[i],{closed:!hasStair(i),beams,patches});
  const q=loads(ls,c,roof,Math.max(.01,deck.area),h);
  for(const p of areas)Object.assign(p,q);
  Object.assign(deck,q,{i});
  // Stair reactions on this deck and on the walls of this storey.
  const stairLines=[];deck.stair={top:[0,0],bottom:[0,0],mid:[0,0],lostMid:false};
  if(deck.st){
   const edges=wellEdges(deck);
   const put=(part,rect)=>{
    const e=edges.reduce((a,b)=>edgeDistance(a,rect)<=edgeDistance(b,rect)?a:b);
    const [lo0,hi0]=e.axis==='x'?[rect.y,rect.y+rect.h]:[rect.x,rect.x+rect.w];
    let lo=Math.max(e.lo,lo0),hi=Math.min(e.hi,hi0);
    if(hi-lo<10){lo=e.lo;hi=e.hi}
    stairLines.push({axis:e.axis,at:e.at,lo,hi,D:part[0],L:part[1]});
   };
   const parts=stairParts(deck.st,c,finishFloor);
   deck.stair.parts=parts;
   const exit=deck.st.exit||deck.st;
   put(parts.top,exit);deck.stair.top=parts.top;
   if(hasStair(i+1)){
    const next=stairParts(floors[i+1].stair,c,finishFloor);
    put(next.bottom,floors[i+1].stair.entry||floors[i+1].stair);deck.stair.bottom=next.bottom;
   }
   // Intermediate landing on the wall farthest from the entry. Storey walls carry it.
   const entry=deck.st.entry||deck.st;
   const far=edges.filter(e=>e.sides.some(s=>s.supported)).sort((a,b)=>edgeDistance(b,entry)-edgeDistance(a,entry))[0];
   const on=far?far.sides.filter(s=>s.supported):[];
   const len=on.reduce((s,t)=>s+(t.hi-t.lo)/100,0);
   if(len>0){
    for(const s of on){
     const f=s.wall.f,share=(s.hi-s.lo)/100/len,fl=(f.hi-f.lo)/100;
     f.stairD+=parts.mid[0]*share/fl;f.stairL+=parts.mid[1]*share/fl;
    }
    deck.stair.mid=parts.mid;
   }else deck.stair.lostMid=true;
   if(parts.rough)stairNotes.push('درج الطابق '+(i+1)+' بتخطيط غير قياسي. وُزع وزنه بالتساوي تقريباً.');
  }
  try{
   const hold=p=>p.walls.reduce((s,w)=>s+(w.f?.hold||0),0)/Math.max(1,p.walls.length)*.5;
   const result=Grid.analyse(deck,q.D,q.L,Math.max(c.balLive,q.L),c.edgeLoad,Math.max(0,h-c.cover-24)/1000,
    {b:(c.tb||floor.config.inner*10)/1000,h:bh/1000,slab:h/1000,rc:c.rc,fc:c.fc},
    {lines:stairLines,hold,twist:!!c.twist,single:!c.pattern&&Math.max(c.balLive,c.stairLive,q.L)<=.75*q.D});
   Object.assign(deck,result);
   if(result.lostLines)deck.alerts.push('تعذر وضع رد فعل الدرج على حافة الفتحة في الطابق '+(i+1)+'. راجع موضع الدرج.');
   for(const s of deck.supports){
    const len=(s.hi-s.lo)/100;
    s.f.serviceD=(s.dead||0)/len;s.f.serviceL=(s.live||0)/len;
    s.f.dead=Math.max(0,s.dead/len);s.f.live=Math.max(0,s.liveMax/len);
    s.f.patternL=s.liveMax/len;s.f.patternMin=s.liveMin/len;
   }
  }catch(e){deck.error=e.message;deck.alerts.push(e.message)}
  for(const b of deck.balconies){
   const l=(b.root-b.y)/100,bLive=Math.max(q.L,c.balLive);
   b.M=strength(q.D*l*l/2+c.edgeLoad*l,bLive*l*l/2);
   b.V=strength(q.D*l+c.edgeLoad,bLive*l);
   b.l=l;
   deck.neg=Math.max(deck.neg||0,b.M);
   deck.shear=Math.max(deck.shear||0,b.V);
   for(const s of deck.supports.filter(s=>s.axis==='y'&&s.at===b.root&&s.lo<b.x+b.w&&s.hi>b.x&& !s.f.sign)){
    s.f.balD=Math.max(s.f.balD||0,q.D*l+c.edgeLoad);
    s.f.balL=Math.max(s.f.balL||0,bLive*l);
   }
  }
  return deck;
 });
 if(c.strip)byFloor.forEach(faces=>analyseBands(faces.filter(f=>!f.panel.stair)));
 for(const row of byFloor)for(const f of row){
  if(f.balD){f.dead=Math.max(f.dead||0,f.width*f.panel.D+f.balD);f.live=Math.max(f.live||0,f.width*f.panel.L+f.balL)}
 }
 for(const d of decks){
  const pp=panels.filter(p=>p.i===d.i);
  d.zoneList=[];d.wallT=Math.max(floors[d.i].config.outer,floors[d.i].config.inner);
  if(d.error)continue;
  d.zones.forEach((z,k)=>{
   const E=d.zoneEnv[k],F=d.zoneDef[k];
   if(z.kind==='room'){
    const p=z.panel,t=Math.max(floors[d.i].config.outer,floors[d.i].config.inner);
    p.pos=Math.max(p.pos,E.x.pos,E.y.pos);p.neg=Math.max(p.neg,E.x.neg,E.y.neg);p.shear=Math.max(p.shear,d.shear);
    p.env=E;
    d.zoneList.push({name:p.r.name,i:d.i,roof:d.i===n-1,span:1000*p.span+10*t,dD:F.D,dL:F.DL,dAll:F.all,x:F.x,y:F.y,
     MD:Math.max(E.x.sD,E.y.sD),MDL:Math.max(E.x.sDL,E.y.sDL),r:p.r,slab:d.slabDef?.[k]});
   }else if(z.kind==='bal'){
    const b=z.bal;
    d.zoneList.push({name:'شرفة',i:d.i,roof:false,cant:true,span:(b.root-b.y)*10,dD:F.D,dL:F.DL,dAll:F.all,x:F.x,y:F.y,
     MD:Math.max(E.y.nD,d.D*b.l*b.l/2+c.edgeLoad*b.l),MDL:Math.max(E.y.nDL,(d.D+Math.max(c.balLive,d.L))*b.l*b.l/2+c.edgeLoad*b.l),r:b});
   }
  });
  if(c.strip)for(const p of pp){
   // Optional conservative floor. Independent simple one-way strip on the short span.
   const L=p.span+Math.max(floors[p.i].config.outer,floors[p.i].config.inner)/100;
   p.simple=p.U*L*L/8;p.pos=Math.max(p.pos,p.simple);p.shear=Math.max(p.shear,p.U*L/2);
  }
  d.pos=Math.max(d.pos||0,...pp.map(p=>p.pos));d.neg=Math.max(d.neg||0,...pp.map(p=>p.neg));d.shear=Math.max(d.shear||0,...pp.map(p=>p.shear));
 }
 const grid=decks.some(d=>d.error)?null:roofGrid(c,decks,panels,h);
 if(grid)grid.used=decks.length;
 for(const p of panels){
  p.deflectionReview=h<p.minimum;
  if(!grid){
   const bars=barsOf(c,true);
   const fitting=bars.filter(b=>h-2*c.cover-4*b>=Math.max(25,b));
   const capacity=Math.max(...fitting.map(b=>.75*.17*Math.sqrt(c.fc)*(h-c.cover-1.5*b)));
   p.reason=decks[p.i].error||((decks[p.i].shear>capacity&&fitting.length)?'غلاف القص للسقف يتجاوز المقاومة':null);
   if(!p.reason)p.reason=!fitting.length?'الغطاء لا يسمح بتركيب الشبكتين':
    p.shear>capacity?'القص يتجاوز مقاومة الخرسانة':
    'لم تتحقق شبكة موحّدة لهذا السقف عند السمك الثابت';
  }
 }
 return {lines,panels,grid,h,longest,minH,decks,stairNotes};
}
// Torsion, top steel, anchorage and connection detail of one designed ring beam or trimmer.
function detail(c,row,s,slab,M){
 const b=s.b,ht=s.h,root=Math.sqrt(c.fc),As=area(s.bar),out={};
 // Top steel. A lintel in a continuous ring beam is enveloped between simple and fixed ends.
 const U=strength(row.beamD||0,row.beamL||0);
 const neg=row.actions?row.actions.neg:s.span?U*s.span**2/12:0;
 let top=flex(c,b,ht,s.d,neg,0,s.bar,true);
 out.neg=neg;out.top=top?Math.max(2,top.count):null;
 if(row.actions)out.top=Math.max(out.top||0,s.count);
 out.phiMneg=out.top?.9*out.top*As*c.fy*(s.d-out.top*As*c.fy/(1.7*c.fc*b))/1e6:0;
 out.ld=develop(c,s.bar,ht>300+c.bc,false);
 if(row.actions){
  // Compatibility torsion of an edge beam cast with the slab. 9.2.4.4 flange on one side.
  const proj=c.composite?Math.min(ht-slab,4*slab):0,hs=c.composite?slab:0;
  const Acp=b*ht+proj*hs,pcp=2*(b+ht)+2*proj;
  const cc=c.bc+5,x1=b-2*cc,y1=ht-2*cc,Aoh=x1*y1,ph=2*(x1+y1),Ao=.85*Aoh;
  const Tth=.75*.083*root*Acp**2/pcp/1e6,Tcr=.33*root*Acp**2/pcp/1e6,Tu=.75*Tcr;
  const stress=Math.hypot(s.V*1000/(b*s.d),Tu*1e6*ph/(1.7*Aoh**2)),limit=.75*(.17*root+.66*root);
  const AtS=Tu*1e6/(.75*2*Ao*c.fy),need=Math.max(0,s.V/.75-s.phiV/.75),AvS=need*1000/(c.fy*s.d);
  const minS=Math.max(.062*root,.35)*b/c.fy;
  const total=Math.max(AvS+2*AtS,minS);
  const pitch=down(Math.min(s.pitch,2*area(10)/total,ph/8,300),10);
  const Al=Math.max(AtS*ph,.42*root*Acp/c.fy-Math.max(AtS,.175*b/c.fy)*ph);
  out.torsion=c.torsion?{Tu,Tth,Tcr,stress,limit,ratio:stress/limit,pitch,Al,bars:Math.max(4,2*Math.ceil(Al/As/2)),Acp,pcp,Aoh,ph,ok:stress<=limit&&pitch>=70}
   :{off:true,Tth,Tcr,pitch:down(Math.min(s.pitch,100,ph/8),10),bars:4,ok:true};
  // Hanger steel where a trimmer hangs from another trimmer. Strut-and-tie practice.
  out.ends=(row.ends||[]).map((e,k)=>{
   const R=k?row.Rb:row.Ra,legs=Math.ceil(R*1000/(.75*c.fy)/(2*area(10)));
   const o={wall:e.wall,R,x:e.x,y:e.y};
   if(!e.wall)o.hangers=legs;
   else{
    // Service reaction not above the factored value over 1.2. Dispersion through the ring beam at 1:1.
    const A=(b+2*ht)*row.wallT,stress=R/1.2*1000/A;
    o.bearing=stress;o.allow=M.fm?.33*M.fm:0;o.ratio=M.fm?stress/(.33*M.fm):null;
    o.concrete=R*1000/(.65*.85*c.fc*b*row.wallT);
   }
   return o;
  });
 }
 if(c.composite){
  // 16.4.4.2 with minimum ties and intentionally roughened surface.
  const rhoV=2*area(10)/(b*s.pitch),vnh=Math.min(3.5,1.8+.6*rhoV*c.fy)*b*s.d/1000;
  out.horizontal={V:s.V,phiVnh:.75*vnh,ratio:s.V/(.75*vnh)};
 }
 return out;
}
// TMS 402-13 8.2.4 allowable stress design of an unreinforced brick wall per metre.
function wallCheck(c,M,t,h,P,e,net=1){
 if(!M.fm)return {missing:M.missing};
 const r=t/Math.sqrt(12),sl=h/r,Fa=.25*M.fm*(sl<=99?1-(sl/140)**2:(70/sl)**2),Fb=M.fm/3;
 const fa=P/(t*net),fb=6*P*e/(t*t*net); // kN/m equals N/mm
 const Pe=Math.PI**2*M.Em*(t**3/12)*net/h**2*Math.max(0,1-.577*e/r)**3;
 return {Fa,Fb,fa,fb,sl,Pe,ratio:Math.max(fa/Fa+fb/Fb,P/(Pe/4)),tension:fb-fa};
}
// Transverse design of a strip whose wall sits off centre. Net factored pressure from the
// wall load alone is uniform when a strap removes the eccentricity.
function edgeSection(c,b,B,h,U,inner){
 const u=U*1000/B; // critical section halfway between wall axis and inner face
 const lever=Math.max(0,(inner+b/4)/1000);
 for(const bar of barsOf(c)){
  const d=h-c.fcov-bar/2,s=flex(c,1000,h,d,u*lever**2/2,u*Math.max(0,lever-d/1000),bar);
  if(s)return s;
 }
 return null;
}
function calculate(plan,settings={},ls=layers(),coverage={}){
 const c={...defaults,...settings},migrated=[];
 if([0,180].includes(c.slab)){if(c.slab===180)migrated.push('سمك السقف المخزون ١٨٠ مم رُفع إلى ٢٠٠ مم.');c.slab=200}
 if(Number.isFinite(c.fc)&&![25,35].includes(c.fc)&&c.fc>=20&&c.fc<=40){
  const old=c.fc;c.fc=old<35?25:35;migrated.push('مقاومة الخرسانة المخزونة '+old+' MPa حُوّلت إلى الخيار الأدنى المتاح '+c.fc+' MPa.');
 }
 check(c,ls);
 // No soil report entered. Presumptive allowable pressure by soil class, IBC Table 1806.2.
 if(!c.soil&&c.soilKind){c.soil=PRESUMED[c.soilKind];c.unit=1;c.soilNet=0;c.soilAssumed=true}
 const floors=[plan,...plan.levels||[]],n=floors.length,H=plan.stair?.height||324,bh=c.bh||(n>=3?400:300);
 if(n!==+plan.config.floors||n>3||plan.config.structure!=='masonry'&&plan.config.structure)throw Error('اختر مشروع جدران حاملة مع كل الطوابق المطلوبة.');
 const walls=[],issues=new Set(),checks=[],Mas=masonry(c);
 const add=(id,group,name,el,demand,capacity,unit,ref,extra={})=>{
  const ratio=capacity>0?demand/capacity:Infinity;
  const item={id,group,name,el,demand,capacity,unit,ratio,ref,status:ratio<=1+1e-9?'ok':'fail',...extra};
  checks.push(item);return item;
 };
 const flag=(id,group,name,el,status,note,ref='')=>{const item={id,group,name,el,status,note,ref};checks.push(item);return item};
 const {panels,lines,grid,decks,h:roofH,longest,minH,stairNotes}=roofModel(c,ls,floors,coverage,bh,H);
 for(const m of migrated)issues.add(m);
 for(const note of stairNotes)issues.add(note);
 for(const deck of decks)for(const alert of deck.alerts)issues.add(alert);
 for(const d of decks){
  const spot=p=>' على بعد '+(p.x/100).toFixed(2)+' م من اليسار و'+(p.y/100).toFixed(2)+' م من الشارع في الطابق '+(d.i+1);
  const el={type:'deck',i:d.i};
  if(d.error){flag('G-MODEL','سقف','نموذج السقف',el,'fail',d.error);continue}
  flag('G-EQ','سقف','اتزان القوى والعزوم • سقف '+(d.i+1),el,'ok','فرق القوى '+Math.abs(d.sum[0]+d.sum[1]-d.total[0]-d.total[1]).toExponential(1)+' kN • باقي العزوم النسبي '+d.residual.toExponential(1));
  if(d.released?.length){
   const worst=d.released.reduce((a,b)=>a.R<b.R?a:b);
   issues.add('فقد تلامس عند '+d.released.length+' نقطة ارتكاز'+spot(worst)+'. أعيد التحليل دونها. يلزم ربط البلاطة بالرباط أو مراجعة البحر المجاور.');
   flag('S-CONTACT','سقف','فقد تلامس وأعيد التوزيع • سقف '+(d.i+1),{type:'node',i:d.i,x:worst.x,y:worst.y},'ok',d.released.length+' نقطة. أشد رفع '+worst.R.toFixed(1)+' kN قبل التحرير.');
  }
  if(d.unsettled)flag('S-CONTACT','سقف','فقد تلامس لم يستقر',el,'fail','لم يستقر توزيع الارتكاز خلال ثماني دورات.');
  if(d.stair?.lostMid){issues.add('بسطة درج الطابق '+(d.i+1)+' بلا جدار حامل عند حافتها. حدّد إسنادها.');flag('L-STAIR','درج','مسار حمل بسطة الدرج',el,'missing','لا يوجد جدار عند حافة البسطة. '+(d.stair.parts.mid[0]+d.stair.parts.mid[1]).toFixed(1)+' kN بلا مسار.')}
 }
 if(decks.some(d=>d.st))issues.add('فتحة الدرج مفرّغة من السقف وأضيفت ردود القلبات والبسطات. دقّق أبعاد الدرج وسماكته المدخلة.');
 if(panels.some(p=>p.optional))issues.add('المساحات المضافة تفترض إسناداً على جدران عند الحواف. لا ينطبق ذلك على الكوابيل أو الحواف الحرة.');
 if(panels.some(p=>p.uplift))issues.add('ظهرت ردود فعل سالبة في فحص الشرائح. تحقق من الارتكاز والتثبيت.');
 if(!grid)for(const p of panels)issues.add(p.reason);
 for(const faces of lines.values()){
  const {axis,at}=faces[0],cuts=[...new Set(faces.flatMap(f=>[f.lo,f.hi]))].sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j++){
   const lo=cuts[j-1],hi=cuts[j],all=faces.filter(f=>f.lo<=lo&&f.hi>=hi);
   if(!all.length)continue;
   let beamD=0,beamL=0;const rows=[],failed=new Set();let D=0,L=0,Lenv=0,gap=false,transfer=false;
   for(let i=n-1;i>=0;i--){
    const side=all.filter(f=>f.i===i);
    if(!side.length){if(rows.length)gap=true;continue}
    const b=side[0].thickness*10,t=b/1000,roof=i===n-1;
    const wallHeight=side.every(f=>f.panel.r.kind==='guest')?2.5:H/100;
    const h=Math.max(...side.map(f=>f.panel.h));
    const openings=floors[i].openings.filter(z=>z.axis===(axis==='x'?'v':'h')&&Math.abs(z.at+z.gap/2-at)<1&&z.start<hi&&z.start+z.size>lo);
    // Wall weight net of door and window openings inside this segment.
    const clearH=wallHeight-(bh+h)/1000,segment=(hi-lo)/100;
    const hole=openings.reduce((s,z)=>s+Math.max(0,Math.min(hi,z.start+z.size)-Math.max(lo,z.start))/100*Math.min(clearH,(z.height||0)/100),0);
    const openLen=openings.reduce((s,z)=>s+Math.max(0,Math.min(hi,z.start+z.size)-Math.max(lo,z.start))/100,0);
    const wall=Math.max(0,clearH-hole/segment)*(t*c.brick+c.finish);
    const ring=bh/1000*t*c.rc;
    const parapet=roof&&side.length===1?c.parapet*(t*c.brick+c.finish):0;
    const envD=side.reduce((s,f)=>s+Math.max(f.width*f.panel.D,f.dead||0),0);
    const envL=side.reduce((s,f)=>s+Math.max(f.width*f.panel.L,f.live||0),0);
    // One equilibrium load case for soil. Independent maxima are not additive.
    const slabD=side.reduce((a,f)=>a+f.serviceD,0),slabL=side.reduce((a,f)=>a+f.serviceL,0);
    const stairD=side.reduce((a,f)=>a+f.stairD,0),stairL=side.reduce((a,f)=>a+f.stairL,0);
    const patternL=side.reduce((a,f)=>a+Math.max(0,f.patternL||0),0);
    if(!Number.isFinite(slabD+slabL))throw Error('فشل نقل ردود أفعال السقف إلى الجدران. '+(decks[i].error||''));
    beamD+=wall+ring+parapet+envD+stairD;beamL+=envL+stairL;
    const clear=Math.max(c.span,...openings.map(z=>z.size/100));
    for(const f of side)if(!f.panel.main)failed.add(f.panel);
    if(gap||failed.size)transfer=true;
    D+=wall+ring+parapet+slabD+stairD;L+=slabL+stairL;Lenv+=patternL+stairL;
    // Unbalanced slab reaction on the wall head for the masonry check.
    const sides=side.map(f=>f.serviceD+Math.max(0,f.patternL||0));
    const unbalanced=side.length===1?sides[0]:Math.max(...sides)-Math.min(...side.map(f=>f.serviceD+Math.min(0,f.patternMin||0)));
    rows.push({i,b,wall,ring,parapet,slabD,slabL,stairD,stairL,D,L,Lenv,clear,beamD,beamL,wallT:b,clearH,net:Math.max(.05,1-openLen/segment),unbalanced,
     beam:transfer?null:c.eco?(beam(c,b,bh,clear,beamD,beamL)||(c.composite?beam(c,b,bh+h,clear,beamD,beamL):null)):beam(c,b,c.composite?bh+h:bh,clear,beamD,beamL),rooms:side.map(f=>f.panel.r.name),openings});
   }
   if(gap)issues.add('يوجد جدار علوي منقطع. حاذِه مع جدار حامل بالأسفل أو صمّم له جسراً ناقلاً وحمّل مسنديه بردود أفعاله.');
   walls.push({axis,at,lo,hi,rows,D,L,Lenv,gap,transfer,failed:[...failed],foot:gap||transfer?null:footing(c,rows.at(-1).b,D,L)});
  }
 }
 // Continuous strip per axis. A concentrated segment load spreads along the wall over half
 // the storey height before it reaches the footing. The widest demand governs the run.
 const spread=H/2;
 const BR=bearing(c),qa=c.soil*c.unit,over=BR.over;
 const FOOTKEYS=['foot','location','edge','pressure','deadPressure','centred','strap','combined','overlap','trial','noRoom','max','U','blockers','governing','control','run'];
 const footPass=minOf=>{
 for(const w of walls){
  const collinear=walls.filter(v=>v.axis===w.axis&&v.at===w.at&&!v.gap).sort((a,b)=>a.lo-b.lo);
  let first=collinear.indexOf(w),last=first;
  while(first>0&&collinear[first-1].hi===collinear[first].lo)first--;
  while(last>=0&&last+1<collinear.length&&collinear[last].hi===collinear[last+1].lo)last++;
  const run=collinear.slice(first,last+1);
  if(w.gap)continue;
  w.run=[run[0].lo,run.at(-1).hi];
  const windowed=(v,key)=>{
   const mid=(v.lo+v.hi)/2,half=Math.max(spread,v.hi-v.lo)/2;
   let lo=mid-half,hi=mid+half;
   if(lo<w.run[0]){hi+=w.run[0]-lo;lo=w.run[0]}
   if(hi>w.run[1]){lo=Math.max(w.run[0],lo-(hi-w.run[1]));hi=w.run[1]}
   let sum=0,len=0;
   for(const u of run){const o=Math.min(hi,u.hi)-Math.max(lo,u.lo);if(o>0){sum+=key(u)*o;len+=o}}
   return len?sum/len:key(v);
  };
  for(const v of run)if(v.sD===undefined){v.sD=windowed(v,u=>u.D);v.sL=windowed(v,u=>Math.max(0,u.Lenv));v.sU=windowed(v,u=>strength(u.D,Math.max(0,u.Lenv)))}
  const serviceLoad=v=>v.sD+v.sL;
  const worst=run.reduce((a,b)=>serviceLoad(a)>=serviceLoad(b)?a:b);
  if(worst!==w)w.control=worst.lo;
  w.governing=worst;
  const U=Math.max(...run.map(v=>v.sU));
  w.U=U;
  w.blockers=[...new Set(run.flatMap(v=>v.failed))];
  w.foot=run.some(v=>v.transfer||v.D<=0||v.D+v.L<=0)?null:footing(c,w.rows.at(-1).b,worst.sD,worst.sL,U,minOf(w));
  const net=BR.Q-BR.g;
  if(qa&&BR.ok&&serviceLoad(worst)>0){
   const b=w.rows.at(-1).b,B=up(Math.max(b+200,BR.need(serviceLoad(worst))),50);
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
     w.deadPressure=contact(worst.sD,q.B,w.location.offset,g);
     // The centred cantilever check does not apply to a shifted footing.
     w.centred=q;
     w.foot={B:q.B,h:q.h,qa:q.qa,q:q.q};
    }
   }
  }
  w.max=serviceLoad(worst);
 }
 for(const w of walls)if(w.foot)w.overlap=walls.some(v=>v.foot&&v.axis===w.axis&&v.at!==w.at&&v.lo<w.hi&&v.hi>w.lo&&v.location.from<w.location.to&&w.location.from<v.location.to);
 // Boundary strip tied by a strap along each cross wall to the first parallel interior strip.
 // Statics of a rigid strap. Uniform pressure under the boundary strip.
 for(const w of walls){
  if(!w.foot||!w.edge)continue;
  const b=w.rows.at(-1).b,limit=10*(w.axis==='x'?plan.config.width:plan.config.length),sign=w.location.offset>0?1:-1;
  const parallel=walls.filter(v=>v.axis===w.axis&&v.at!==w.at&&!v.gap&&v.lo<w.run[1]&&v.hi>w.run[0]&&(v.at-w.at)*sign>0);
  const cross=walls.filter(v=>v.axis!==w.axis&&!v.gap&&v.at>=w.run[0]-30&&v.at<=w.run[1]+30&&Math.min(Math.abs(v.lo-w.at),Math.abs(v.hi-w.at))<=40);
  if(!parallel.length||cross.length<2){w.strap={ok:false,reason:'لا يوجد جدار متعامد أو محور داخلي موازٍ لربط الشدّاد.'};continue}
  const near=parallel.reduce((a,v)=>Math.abs(v.at-w.at)<Math.abs(a.at-w.at)?v:a);
  const Lc=Math.abs(near.at-w.at)*10; // mm
  const ats=[...new Set(cross.map(v=>v.at))].sort((a,b)=>a-b);
  let s=0;for(let k=1;k<ats.length;k++)s=Math.max(s,(ats[k]-ats[k-1])*10);
  s=Math.max(s,(ats[0]-w.run[0])*20,(w.run[1]-ats.at(-1))*20);
  const P=w.max,net=BR.Q-BR.g;
  let B=w.foot.B,e=0,Rb=P;
  for(let k=0;k<30;k++){
   e=(B-b)/2;Rb=P*Lc/(Lc-e);
   const need=up(Math.max(b+200,BR.need(Rb)),50);
   if(need<=B)break;
   B=need;
  }
  const out={B,e,Rb,Lc,s,P,q:Rb*1000/B+c.surcharge+c.rc*c.fh/1000,qa:BR.cap(B),lines:ats.map(at=>({axis:w.axis==='x'?'y':'x',at,lo:Math.min(w.at,near.at),hi:Math.max(w.at,near.at)}))};
  out.inside=B<=limit&&e<Lc/2;
  const f=w.U/Math.max(P,1e-9);
  out.M=P*f*(s/1000)*e/1000;out.V=(Rb-P)*f*s/1000; // factored, per strap
  out.relief=(Rb-P)*s/1000; // service uplift on the interior line at each strap
  const hold=near.D*Math.min(s,(near.hi-near.lo)*10+spread*10)/1000;
  out.reliefRatio=hold>0?out.relief/hold:Infinity;
  // 2.2.0: the strip footing of the cross wall is the lever. Its top steel carries the moment,
  // first at the common thickness, then at 400 mm. A separate strap is the last resort.
  if(c.lever){
   const wide=Math.min(...ats.map(at=>Math.min(...cross.filter(v=>v.at===at).map(v=>v.foot?.B||0))));
   if(wide>0)for(const h of [...new Set([c.fh,400])].filter(v=>v>=c.fh)){
    for(const bar of barsOf(c)){
     const d=h-c.fcov-bar/2,m=1000/wide,top=flex(c,1000,h,d,out.M*m,out.V*m,bar);
     if(top){out.lever={B:wide,h,bar,pitch:top.pitch,phiM:top.phiM/m,phiV:top.phiV/m,d};break}
    }
    if(out.lever)break;
   }
  }
  // Narrowest and shallowest strap first. Width may grow beyond the wall below ground.
  if(!out.lever)for(const sw of [b,350,400,500].filter(v=>v>=b)){
   for(const h of [600,700,800,900,1000]){
    for(const bar of barsOf(c,false,[16,12])){
     const d=h-c.fcov-10-bar/2,sb=flex(c,sw,h,d,out.M,out.V,bar,true);
     if(!sb)continue;
     const need=Math.max(0,out.V/.75-sb.phiV/.75);
     if(need>.66*Math.sqrt(c.fc)*sw*d/1000)continue;
     const av=2*area(10),pitch=down(Math.min(300,d/2,av*c.fy/(Math.max(.062*Math.sqrt(c.fc),.35)*sw),need?av*c.fy*d/(need*1000):Infinity),10);
     out.beam={b:sw,h,bar,count:sb.count,phiM:sb.phiM,phiV:sb.phiV,pitch,d};break;
    }
    if(out.beam)break;
   }
   if(out.beam)break;
  }
  out.section=edgeSection(c,b,B,c.fh,w.U*Rb/Math.max(P,1e-9),B-b);
  out.ok=!!(out.inside&&(out.beam||out.lever)&&out.section&&out.reliefRatio<=1&&out.q<=out.qa+1e-9);
  if(!out.ok)out.reason=!out.inside?'العرض المطلوب مع الشدّاد يتجاوز المسافة المتاحة.':!out.section?'مقطع الشريط الطرفي لا يتحقق بالقص أو الانحناء عند هذا السمك.':!out.beam?'لم يتحقق مقطع شدّاد حتى 50×100 سم.':'رفع الشدّاد يتجاوز الحمل الدائم للمحور الداخلي.';
  w.strap=out;
 }
 // Two parallel strips that overlap become one combined strip under both walls.
 const merged=new Set();
 for(const w of walls){
  if(!w.foot||!w.overlap||merged.has(w))continue;
  const v=walls.find(v=>v!==w&&v.foot&&v.axis===w.axis&&v.at!==w.at&&v.lo<w.hi&&v.hi>w.lo&&v.location.from<w.location.to&&w.location.from<v.location.to);
  if(!v)continue;
  const [a,z]=w.at<v.at?[w,v]:[v,w],ba=a.rows.at(-1).b,bz=z.rows.at(-1).b,limit=10*(w.axis==='x'?plan.config.width:plan.config.length);
  const P1=a.max,P2=z.max,gap=(z.at-a.at)*10,xr=P2*gap/(P1+P2),net=BR.Q-BR.g;
  const need=up(BR.need(P1+P2),50);
  // Centre the strip on the resultant so the pressure stays uniform, then clip to the plot.
  let from=a.at*10+xr-need/2,B=need;
  const minFrom=a.at*10-ba/2-100,maxTo=z.at*10+bz/2+100;
  if(from>minFrom){B+=2*(from-minFrom);from=minFrom}
  if(from+B<maxTo){const add=maxTo-from-B;B+=2*add;from-=add}
  B=up(B,50);from=a.at*10+xr-B/2;
  const out={B,from,to:from+B,P1,P2,gap,q:(P1+P2)*1000/B+c.surcharge+c.rc*c.fh/1000,qa:BR.cap(B),inside:from>=-1e-6&&from+B<=limit+1e-6};
  const f=Math.max(a.U/Math.max(P1,1e-9),z.U/Math.max(P2,1e-9)),u=(P1+P2)*f*1000/B; // kPa factored net
  const x1=(a.at*10-from)/1000,x2=(z.at*10-from)/1000,Wd=B/1000;
  // Moments per metre run across the strip. Sagging under the cantilevers, hogging between walls.
  const Mleft=u*Math.max(0,x1-ba/4000)**2/2,Mright=u*Math.max(0,Wd-x2-bz/4000)**2/2;
  let Mtop=0;for(let k=0;k<=40;k++){const x=x1+(x2-x1)*k/40;Mtop=Math.max(Mtop,P1*f*(x-x1)-u*x*x/2)}
  out.Mbot=Math.max(Mleft,Mright);out.Mtop=Mtop;
  out.V=u*Math.max(x1-ba/4000,Wd-x2-bz/4000,(x2-x1)/2)-0;
  for(const bar of barsOf(c)){
   const d=c.fh-c.fcov-bar/2;
   const bottom=flex(c,1000,c.fh,d,out.Mbot,Math.max(0,out.V-u*d/1000),bar),top=flex(c,1000,c.fh,d,out.Mtop,0,bar);
   if(bottom&&top){out.bottom=bottom;out.top=top;break}
  }
  out.ok=!!(out.inside&&out.bottom&&out.q<=out.qa+1e-9);
  out.reason=out.ok?'':!out.inside?'الأساس المشترك يتجاوز حدود الأرض.':'مقطع الأساس المشترك لا يتحقق عند هذا السمك.';
  a.combined=z.combined=out;merged.add(a);merged.add(z);out.pair=[a,z];
 }
 };
 footPass(()=>0);
 // 2.2.0: at most footClasses strip widths on site. Classes minimise the added concrete.
 if(c.footClasses){
  const wOf=w=>w.gap||w.combined?.ok?0:w.strap?.ok?w.strap.B:w.foot&&!w.noRoom?w.foot.B:0;
  const items=walls.map(w=>({w,B:wOf(w),len:w.hi-w.lo})).filter(x=>x.B>0);
  const uniq=[...new Set(items.map(x=>x.B))].sort((p,q)=>p-q),K=Math.min(c.footClasses,uniq.length);
  if(uniq.length>K){
   const lenOf=uniq.map(B=>items.filter(x=>x.B===B).reduce((t,x)=>t+x.len,0));
   // cost(i,j): widths i..j all raised to uniq[j]
   const cost=(i,j)=>{let t=0;for(let k=i;k<=j;k++)t+=lenOf[k]*(uniq[j]-uniq[k]);return t};
   const n=uniq.length,best=Array.from({length:K+1},()=>new Array(n).fill(Infinity)),cut=Array.from({length:K+1},()=>new Array(n).fill(-1));
   for(let j=0;j<n;j++)best[1][j]=cost(0,j);
   for(let k=2;k<=K;k++)for(let j=k-1;j<n;j++)for(let i=k-2;i<j;i++){const v=best[k-1][i]+cost(i+1,j);if(v<best[k][j]){best[k][j]=v;cut[k][j]=i}}
   const cls=new Map();let j=n-1;
   for(let k=K;k>=1;k--){const i=k>1?cut[k][j]:-1;for(let q=i+1;q<=j;q++)cls.set(uniq[q],uniq[j]);j=i}
   const mins=new Map(items.map(x=>[x.w,cls.get(x.B)]));
   for(const w of walls){for(const k of FOOTKEYS)delete w[k];delete w.sD;delete w.sL;delete w.sU}
   footPass(w=>mins.get(w)||0);
  }
 }
 // Boundary fence on every stretch of the plot perimeter not already carried by a house wall.
 // Gates count as wall. Gravity only: wind on the fence is outside this design.
 let fence=null;
 if(qa&&c.fenceH>0){
  const PW=plan.config.width,PL=plan.config.length,sides=[];
  for(const [axis,far,len,name] of [['x',false,PL,'يسار'],['x',true,PL,'يمين'],['y',false,PW,'الشارع'],['y',true,PW,'الخلف']]){
   const limit=axis==='x'?PW:PL;
   const on=walls.filter(w=>w.axis===axis&&!w.gap&&w.rows.at(-1).i===0&&(far?limit-w.at:w.at)<=w.rows.at(-1).b/20+1).map(w=>[w.lo,w.hi]).sort((a,b)=>a[0]-b[0]);
   let covered=0,end=0;const open=[];
   for(const [lo,hi] of on){const a=Math.max(lo,end);if(a>end+1e-6)open.push([end,a]);if(hi>a){covered+=hi-a;end=hi}else if(hi>end)end=hi}
   if(len>end+1e-6)open.push([end,len]);
   sides.push({name,axis,far,open,length:Math.max(0,len-covered)/100});
  }
  const length=sides.reduce((t,v)=>t+v.length,0),b=c.fenceT,t=b/1000;
  if(length>0){
   const P=c.fenceH*(t*c.brick+c.finish)+.2*t*c.rc,g=c.surcharge+c.rc*c.fh/1000; // wall plus a 20 cm tie beam
   let pick=null;
   for(let B=b+200;B<=1500;B+=50){
    const pr=contact(P,B,(B-b)/2,g);
    if(pr.max<=BR.cap(B)+1e-9&&(!pick||pr.full)){pick={B,pressure:pr};if(pr.full)break}
   }
   if(pick){
    const section=edgeSection(c,b,pick.B,c.fh,1.4*P,pick.B-b);
    fence={length,sides,P,b,H:c.fenceH,B:pick.B,h:c.fh,pressure:pick.pressure,section,ok:!!section};
   }else fence={length,sides,P,b,H:c.fenceH,ok:false};
  }
 }
 for(const deck of decks){
  if(deck.error)continue;
  const rows=walls.flatMap(w=>w.rows.filter(r=>r.i===deck.i).map(r=>[r,(w.hi-w.lo)/100]));
  deck.transferred=['slabD','slabL'].map(k=>rows.reduce((sum,[r,l])=>sum+r[k]*l,0));
  if(deck.transferred.some((v,k)=>!Number.isFinite(v)||Math.abs(v-deck.total[k])>1e-5*Math.max(1,deck.total[k])))throw Error('اختلال اتزان حمل السقف مع المحاور.');
 }
 const frames=decks.flatMap(d=>(d.trimmers||[]).map(t=>{
  t.i=d.i;t.b=c.tb||floors[d.i].config.inner*10;t.clear=(t.hi-t.lo)/100;t.wallT=floors[d.i].config.inner*10;
  t.actions={MD:t.MD,ML:t.ML,pos:t.pos,neg:t.neg,V:t.V};
  // A cantilever arm is checked for deflection on twice its projection.
  t.beam=beam(c,t.b,c.composite?bh+roofH:bh,t.arm?2*t.clear:t.clear,0,0,t.actions);
  return t;
 }));
 const rows=[...walls.flatMap(w=>w.rows),...frames];
 const common={
  slab:grid,
  // Economy: each ring beam keeps its own design and the schedule is unified per class.
  beam:c.eco?null:uniform(c,walls.flatMap(w=>w.rows).filter(r=>r.beam),'beam'),
  frame:c.eco?null:uniform(c,frames.filter(r=>r.beam),'beam'),
  foot:uniform(c,walls.filter(w=>w.foot&&!w.edge&&!w.overlap).map(w=>w.foot),'foot')
 };
 for(const row of rows){
  if(row.beam){
   const f=row.beam;
   f.phiTotalV=f.phiV+.75*Math.min(.66*Math.sqrt(c.fc)*f.b*f.d/1000,2*area(10)*c.fy*f.d/(1000*f.pitch));
   f.detail=detail(c,row,f,roofH,Mas);
   f.composite=f.h>bh;f.total=f.composite?f.h:f.h+roofH;
  }else if(!row.actions&&!row.beam&&!row.openings?.length&&row.clear===0)continue;
  else if(!row.actions&&row.clear){
   for(let span=Math.floor(row.clear*20-1e-6)/20;span>=.5;span-=.05){
    if(beam({...c,bar:0},row.b,c.composite?bh+roofH:bh,span,row.beamD,row.beamL)){row.trialSpan=span;break}
   }
  }
 }
 if(frames.some(f=>!f.beam))issues.add('لم يتحقق قطاع موحد لكل رباطات الدرج.');
 // ------------------------------------------------------------ check register
 const floorName=i=>['الأرضي','الأول','الثاني'][i];
 if(grid){
  for(const d of decks){
   const el={type:'deck',i:d.i};
   for(const [axis,label] of [['x','عرضي'],['y','طولي']]){
    const low=grid.zoned?(grid.local||[]).filter(r=>r.i===d.i&&r.axis===axis&&r.face==='bottom').sort((p,q)=>q.M-p.M)[0]:null;
    add('S-FLEX+','سقف','انحناء موجب '+label+' • سقف '+floorName(d.i)+(low?' • مع الإضافي الموضعي':''),{type:'point',i:d.i,...(d.env[axis].posAt||{})},d.env[axis].pos,low?low.phiM:grid.phiM,'kN·m/m','flex');
    const extra=(grid.local||[]).filter(r=>r.i===d.i&&r.axis===axis&&r.face!=='bottom').sort((p,q)=>q.M-p.M)[0];
    add('S-FLEX-','سقف','انحناء سالب '+label+' • سقف '+floorName(d.i)+(extra?' • مع الإضافي الموضعي':''),{type:'point',i:d.i,...(d.env[axis].negAt||{})},d.env[axis].neg,extra?extra.phiM:(grid.top||grid).phiM,'kN·m/m','flex');
   }
   for(const b of d.balconies)add('S-CANT','سقف','جذر الشرفة • سقف '+floorName(d.i),{type:'rect',i:d.i,...b},b.M,Math.max((grid.top||grid).phiM,...(grid.local||[]).filter(r=>r.i===d.i&&r.axis==='y'&&r.face!=='bottom'&&r.M>=b.M-1e-9).map(r=>r.phiM)),'kN·m/m','flex');
   add('S-SHEAR','سقف','قص باتجاه واحد • سقف '+floorName(d.i),el,d.shear,grid.phiV,'kN/m','shear1');
  }
  add('S-MIN','سقف','أدنى تسليح',{type:'all'},.0018*1000*roofH,grid.steel,'mm²/m','minSlab');
  add('S-SPACE','سقف','تباعد القضبان',{type:'all'},grid.pitch,Math.min(grid.spacingLimit,3*roofH,450),'mm','space');
  if(grid.top){
   add('S-MIN','سقف','أدنى تسليح للحديد العلوي فوق المساند',{type:'all'},.0018*1000*roofH,grid.top.steel,'mm²/m','minSlab');
   add('S-SPACE','سقف','تباعد الحديد العلوي',{type:'all'},grid.top.pitch,Math.min(grid.top.spacingLimit,3*roofH,450),'mm','space');
  }
  for(const s of grid.service){
   const item=add('S-DEFL','سقف','ترخيم '+s.name+' • '+floorName(s.i),{type:s.cant?'rect':'room',x:s.z.r.x,y:s.z.r.y,w:s.z.r.w,h:s.z.r.h,i:s.i,px:s.x,py:s.y},s.ratio,1,'نسبة','defl',{detail:s});
   if(item.status==='ok'&&(grid.deflect?grid.deflect(s.z,2/3):deflect197(c,roofH,grid.bar,grid.pitch,s.z,2/3)).ratio>1)item.warn='يتحقق بعزم التشقق الاسمي ولا يتحقق إذا نقص عزم التشقق إلى الثلثين بفعل الانكماش المقيّد. بحر حساس.';
   if(item.status==='fail')item.fix='الحديد لا يعالج هذا الترخيم وحده. يلزم جسر ساقط أو مسند يقصّر البحر، أو التزام بتأخير تركيب القواطع والتشطيبات الحساسة.';
  }
  if(c.tank>0){
   const d=roofH-c.cover-grid.bar,a=c.tankA*1000,bo=4*(a+d),Vu=1.4*c.tank;
   const vc=Math.min(.33,.17*(1+2/1),.083*(40*d/bo+2))*Math.sqrt(c.fc);
   add('S-PUNCH','سقف','قص ثاقب تحت الخزان',{type:'rect',i:n-1,x:c.tankX*100-c.tankA*50,y:c.tankY*100-c.tankA*50,w:c.tankA*100,h:c.tankA*100},Vu,.75*vc*bo*d/1000,'kN','punch');
  }else flag('S-PUNCH','سقف','قص ثاقب',{type:'all'},'na','لا أعمدة ولا أحمال مركزة مدخلة.','punch');
  const ld=develop(c,grid.bar,false,grid.pitch-grid.bar<2*grid.bar);
  grid.develop=ld;
  flag('S-DEV','سقف','تثبيت ووصلات شبكة السقف',{type:'all'},'ok','طول التثبيت '+ld.ld+' مم • وصلة صنف B '+ld.splice+' مم • خطاف قياسي '+ld.ldh+' مم.','dev');
  for(const d of decks)for(const b of d.balconies){
   const need=Math.max(ld.ld,1.5*b.l*1000);
   flag('S-ANCH','سقف','تثبيت حديد الشرفة العلوي • سقف '+floorName(d.i),{type:'rect',i:d.i,...b},'ok','يمتد الحديد العلوي داخل البحر الخلفي '+up(need,50)+' مم على الأقل من وجه الرباط.','dev');
  }
  // Bars cut by the stair well are replaced beside the opening.
  grid.openings=decks.filter(d=>d.st).map(d=>{
   const As=area(grid.bar)*1000/grid.pitch;
   const nx=Math.ceil(As*d.st.h/100/2/area(grid.bar)),ny=Math.ceil(As*d.st.w/100/2/area(grid.bar));
   return {i:d.i,alongX:ny,alongY:nx,bar:grid.bar,extend:ld.ld};
  });
 }else flag('S-GRID','سقف','شبكة السقف الموحدة',{type:'all'},'fail',[...new Set(panels.map(p=>p.reason))].filter(Boolean).join(' • '),'flex');
 for(const w of walls){
  const el={type:'wall',axis:w.axis,at:w.at,lo:w.lo,hi:w.hi};
  if(w.gap){flag('L-GAP','مسار الحمل','انقطاع رأسي للجدار',el,'fail','جدار علوي بلا جدار تحته. يلزم جسر ناقل مصمم أو محاذاة الجدار.');continue}
  for(const r of w.rows){
   const rel={...el,i:r.i};
   if(r.beam){
    const s=r.beam,dt=s.detail;
    add('B-FLEX+','رباط','انحناء موجب • رباط '+floorName(r.i),rel,s.M,s.phiM,'kN·m','flex');
    if(dt.neg>0)add('B-FLEX-','رباط','انحناء سالب • رباط '+floorName(r.i),rel,dt.neg,dt.phiMneg,'kN·m','flex');
    add('B-SHEAR','رباط','قص • رباط '+floorName(r.i),rel,s.V,s.phiTotalV,'kN','beamShear');
    if(s.movement)add('B-DEFL','رباط','ترخيم • رباط '+floorName(r.i),rel,s.movement.value,s.movement.limit,'mm','defl');
    if(dt.horizontal)add('B-COMP','رباط','قص أفقي للمقطع المركب • '+floorName(r.i),rel,dt.horizontal.V,dt.horizontal.phiVnh,'kN','composite');
   }else if(r.clear||r.openings.length)flag('B-SECT','رباط','رباط فوق فتحة • '+floorName(r.i),rel,'fail','لم يتحقق مقطع بالحديد المتاح عند بحر '+r.clear.toFixed(2)+' م.'+(r.trialSpan?' يتحقق حتى '+r.trialSpan.toFixed(2)+' م.':''),'flex');
   // Masonry wall under this ring beam.
   const P=r.D+Math.max(0,r.Lenv)-r.wall/2,e=r.unbalanced>0?r.unbalanced*(r.b/6000)/Math.max(P,1e-9):0;
   const wc=wallCheck(c,Mas,r.b,r.clearH*1000,P,e*1000,r.net);
   r.masonry=wc;
   if(wc.missing)flag('W-AXIAL','جدار','ضغط الجدار • '+floorName(r.i),rel,'missing',wc.missing,'wall');
   else add('W-AXIAL','جدار','ضغط وانحناء الجدار • '+floorName(r.i),rel,wc.ratio,1,'نسبة','wall',{detail:wc,fix:'إجهاد الجدار يتجاوز المسموح لمقاومة البناء المعتمدة. يلزم جدار أسمك، أو تقليل الفتحات في هذا المقطع، أو فحص منشور بناء يثبت مقاومة أعلى.'});
  }
  if(!qa){continue}
  if(w.noRoom){flag('F-ROOM','أساس','الأساس داخل حدود الأرض',el,'fail','العرض المطلوب لا يتسع داخل الأرض.','footBase');continue}
  if(!w.foot){flag('F-BEAR','أساس','الأساس الشريطي',el,'fail',w.blockers?.length?'توقف بسبب فحص السقف.':'لم يتحقق عرض أو مقطع ضمن ٤ م عند هذا السمك.','footBase');continue}
  if(w.edge){
   const st=w.strap;
   if(st?.ok){
    add('F-BEAR','أساس','ضغط التربة • شريط طرفي مع شدّاد',el,st.q,st.qa,'kPa','footBase');
    add('F-STRAP','أساس',st.lever?'انحناء أساس الجدار المتعامد كعتلة':'انحناء الشدّاد',el,st.M,(st.lever||st.beam).phiM,'kN·m','strap');
    add('F-RELIEF','أساس',st.lever?'رفع العتلة مقابل الحمل الدائم الداخلي':'رفع الشدّاد مقابل الحمل الدائم الداخلي',el,st.reliefRatio,1,'نسبة','strap');
   }else flag('F-ECC','أساس','شريط طرفي لا مركزي',el,'fail',st?.reason||'يلزم شدّاد أو أساس مشترك.','strap');
   continue;
  }
  if(w.overlap){
   const cb=w.combined;
   if(cb?.ok){add('F-BEAR','أساس','ضغط التربة • أساس مشترك',el,cb.q,cb.qa,'kPa','footBase');add('F-FLEX','أساس','انحناء الأساس المشترك',el,cb.Mbot,cb.bottom.phiM,'kN·m/m','footSec')}
   else flag('F-OVER','أساس','تداخل شريطين',el,'fail',cb?.reason||'لم يُحسم أساس مشترك.','footBase');
   continue;
  }
  const q=w.foot;
  if(q.blocked){flag('F-UNI','أساس','تسليح الأساس الموحد',el,'fail','تعذر تطبيق الشبكة الموحدة على هذا المقطع.','footSec');continue}
  add('F-BEAR','أساس','ضغط التربة',el,q.q,q.qa,'kPa','footBase');
  add('F-FLEX','أساس','انحناء الأساس',el,q.M,q.phiM,'kN·m/m','footSec');
  add('F-SHEAR','أساس','قص الأساس',el,q.V,q.phiV,'kN/m','footSec');
  // Anchorage from the critical section. 25.4.10.1 reduction by required over provided steel.
  // Where plain concrete alone carries the moment (14.5.2.1, φ = 0.60) the bars are nominal.
  const ld=develop(c,q.bar),avail=(q.B-w.rows.at(-1).b/2)/2-c.fcov;
  const plain=.6*.42*Math.sqrt(c.fc)*1000*q.h**2/6/1e6,flexAs=q.M*1e6/(.9*c.fy*.9*q.d),part=Math.min(1,flexAs/q.steel);
  const straight=Math.max(300,ld.ld*part),hook=Math.max(150,8*q.bar,ld.ldh*part);
  q.anchor={avail,ld:ld.ld,straight,hookLength:hook,hook:avail<straight,plain,nominal:q.M<=plain};
  if(q.M>plain)add('F-DEV','أساس','تثبيت حديد الأساس بخطاف',el,hook,avail,'mm','dev',{fix:'الطول المتاح من المقطع الحرج لا يكفي للخطاف. زد العرض أو السمك.'});
 }
 for(const t of frames){
  const el={type:'trimmer',i:t.i,axis:t.axis,at:t.at,lo:t.lo,hi:t.hi},name=(t.arm?'رباط حافة الشرفة':t.added?'جسر مضاف':'رباط معلّق')+' • '+floorName(t.i);
  if(!t.beam){flag('B-SECT','رباط',name,el,'fail','لم يتحقق مقطع '+t.b/10+'×'+(c.composite?bh+roofH:bh)/10+' سم. عزم '+Math.max(t.pos,t.neg).toFixed(1)+' kN·m وقص '+t.V.toFixed(1)+' kN.','flex');continue}
  const s=t.beam,dt=s.detail;
  add('B-FLEX+','رباط','انحناء • '+name,el,Math.max(t.pos,t.neg),s.phiM,'kN·m','flex');
  add('B-SHEAR','رباط','قص • '+name,el,s.V,s.phiTotalV,'kN','beamShear');
  if(s.movement)add('B-DEFL','رباط','ترخيم • '+name,el,s.movement.value,s.movement.limit,'mm','defl');
  if(dt.torsion&&!dt.torsion.off){
   const item=add('B-TORS','رباط','قص مع التواء • '+name,el,dt.torsion.stress,dt.torsion.limit,'MPa','torsion');
   if(dt.torsion.pitch<70){item.status='fail';item.fix='تباعد الأتاري المطلوب للالتواء أقل من ٧٠ مم.'}
  }
  if(dt.horizontal)add('B-COMP','رباط','قص أفقي للمقطع المركب • '+name,el,dt.horizontal.V,dt.horizontal.phiVnh,'kN','composite');
  for(const e of dt.ends||[]){
   if(!e.wall)flag('B-HANG','رباط','تعليق على رباط آخر • '+name,{type:'node',i:t.i,x:e.x,y:e.y},'ok','رد الفعل '+e.R.toFixed(1)+' kN • '+e.hangers+' أتاري تعليق Ø10 إضافية في الرباط الحامل عند الاتصال.','torsion');
   else if(e.ratio===null)flag('B-BEAR','رباط','ارتكاز على الجدار • '+name,{type:'node',i:t.i,x:e.x,y:e.y},'missing',Mas.missing,'bearM');
   else add('B-BEAR','رباط','ارتكاز على الجدار • '+name,{type:'node',i:t.i,x:e.x,y:e.y},e.bearing,e.allow,'MPa','bearM');
  }
 }
 // Optional settlement screen from a subgrade modulus in the soil report.
 if(qa&&c.ks>0){
  for(const w of walls)if(w.foot){const q=w.strap?.ok?w.strap.q:w.combined?.ok?w.combined.q:w.foot.q;w.settle=q/c.ks*1000}
  let worst=0;
  for(const w of walls)if(w.settle)for(const v of walls)if(v.settle&&v.axis===w.axis&&v.at>w.at&&v.lo<w.hi&&v.hi>w.lo){
   const dist=(v.at-w.at)*10;if(walls.some(u=>u.settle&&u.axis===w.axis&&u.at>w.at&&u.at<v.at&&u.lo<w.hi&&u.hi>w.lo))continue;
   worst=Math.max(worst,Math.abs(v.settle-w.settle)/dist);
  }
  add('F-SETT','أساس','هبوط تفاضلي بين الشرائط المتجاورة',{type:'all'},worst,1/500,'نسبة ميل','settle');
 }else if(qa)flag('F-SETT','أساس','الهبوط والهبوط التفاضلي',{type:'all'},'excluded','خارج النطاق دون بيانات من تقرير التربة.','settle');
 if(!qa)flag('F-SOIL','أساس','تحمل التربة',{type:'all'},'missing','اختر صنف التربة أو أدخل التحمل المسموح من تقرير التربة.','footBase');
 else if(c.soilAssumed)flag('F-SOIL','أساس','تحمل التربة',{type:'all'},'ok','قيمة افتراضية '+c.soil+' كيلوباسكال حسب صنف التربة. تقرير التربة يبقى المرجع.','soilTable');
 if(!c.torsion)flag('B-TORS','رباط','التواء الرباط المعلّق',{type:'all'},'excluded','مستبعد بقرار المالك. الأتاري مغلقة بتباعد لا يزيد على 100 مم مع أربعة قضبان جانبية.','torsion');
 flag('G-LATERAL','عام','الرياح والزلازل',{type:'all'},'excluded','مستبعدة من هذا التصميم بقرار المالك. لا يغطيها أي فحص هنا.');
 if(fence){
  if(fence.ok)add('F-FENCE','أساس','ضغط التربة • أساس السياج الخارجي',{type:'all'},fence.pressure.max,BR.cap(fence.B),'kPa','footBase',{warn:fence.pressure.full?'':'تلامس جزئي تحت الأساس اللامركزي.'});
  else flag('F-FENCE','أساس','أساس السياج الخارجي',{type:'all'},'fail','لم يتحقق عرض حتى 150 سم عند هذا التحمل.','footBase');
 }
 flag('F-SLIDE','أساس','الانزلاق والانقلاب الكلي',{type:'all'},'na','لا قوى أفقية في نطاق الجاذبية. اللامركزية مفحوصة بضغط التلامس.');
 const count=k=>checks.filter(x=>x.status===k).length;
 const status={ok:count('ok'),fail:count('fail'),missing:count('missing'),excluded:count('excluded'),na:count('na')};
 status.verdict=status.fail?'يتطلب تغييراً':status.missing?'بيانات ناقصة':'تحقق حسابياً ضمن النطاق';
 return {frames,common,decks,deflectionReview:roofH<minH,roofH,longest,minH,panels,walls:walls.sort((a,b)=>b.D+b.L-a.D-a.L),issues:[...issues],bh,n,c,
  checks,status,masonry:Mas,migrated,fence,quantities:quantities(c,decks,walls,frames,common,bh,roofH)};
}
// Short construction schedule. Slab mesh, ring beams and strip footings only.
function summary(a){
 const s=a.common.slab,rows=a.walls.flatMap(w=>w.rows).filter(r=>r.beam);
 const pick=list=>list.length?list.reduce((x,y)=>(y.beam.count*y.beam.bar**2+(y.beam.detail.top||2)*y.beam.bar**2>x.beam.count*x.beam.bar**2+(x.beam.detail.top||2)*x.beam.bar**2)?y:x):null;
 const beamOf=r=>r&&{b:r.beam.b,h:r.beam.h,total:r.beam.total,bar:r.beam.bar,bottom:r.beam.count,top:Math.max(2,r.beam.detail.top||2),stirrup:Math.min(r.beam.pitch,r.beam.detail.torsion?.pitch||r.beam.pitch),side:r.actions?4:0,length:r.clear};
 const ring=beamOf(pick(rows));
 if(ring)ring.stirrup=Math.min(...rows.map(r=>r.beam.pitch));
 const stair=a.frames.filter(t=>!t.arm&&!t.added),arms=a.frames.filter(t=>t.arm),added=a.frames.filter(t=>t.added);
 const groups=new Map();
 for(const w of a.walls){
  let g;const len=(w.hi-w.lo)/100;
  if(w.strap?.ok)g={kind:w.strap.lever?'طرفي':'طرفي مع شدّاد',B:w.strap.B,h:a.c.fh,bar:w.strap.section.bar,pitch:w.strap.section.pitch,strap:w.strap.beam||null,lever:w.strap.lever||null};
  else if(w.combined?.ok)g={kind:'مشترك تحت جدارين',B:w.combined.B,h:a.c.fh,bar:w.combined.bottom.bar,pitch:w.combined.bottom.pitch};
  else if(w.foot?.bar&&!w.foot.blocked)g={kind:'وسطي',B:w.foot.B,h:w.foot.h,bar:w.foot.bar,pitch:w.foot.pitch,long:w.foot.n};
  else g={kind:'غير محسوم',B:0,h:a.c.fh};
  const key=g.kind+'/'+g.B+'/'+g.bar+'/'+g.pitch,old=groups.get(key);
  if(old){old.count++;old.length+=w.combined?.ok?len/2:len;if(g.strap&&g.strap.h>old.strap.h)old.strap=g.strap;if(g.lever&&(g.lever.h>old.lever.h||(g.lever.h===old.lever.h&&area(g.lever.bar)/g.lever.pitch>area(old.lever.bar)/old.lever.pitch)))old.lever=g.lever}
  else groups.set(key,{...g,count:1,length:w.combined?.ok?len/2:len});
 }
 // Heaviest member of each class governs that class only.
 const A=b=>Math.PI*b*b/4,cls=(kind,list)=>{
  if(!list.length)return null;
  const bar=Math.max(...list.map(r=>r.beam.bar)),n=k=>Math.max(2,...list.map(r=>Math.ceil(k(r)*A(r.beam.bar)/A(bar)-1e-9)));
  const u={kind,count:list.length,b:Math.max(...list.map(r=>r.beam.b)),total:Math.max(...list.map(r=>r.beam.total)),down:a.bh,composite:list.some(r=>r.beam.composite),bar,
   bottom:n(r=>r.beam.count),top:n(r=>r.actions?r.beam.count:r.beam.detail.top||2),
   stirrup:Math.min(...list.map(r=>Math.min(r.beam.pitch,r.beam.detail.torsion?.pitch||r.beam.pitch))),side:list.some(r=>r.actions&&!r.arm)?4:0,cover:a.c.bc,
   length:list.reduce((t,r)=>t+(r.actions?r.clear:0),0)};
  u.depth=u.composite?u.total:u.down; // steel cage depth
  u.tie=Math.round((2*(u.b-2*a.c.bc)+2*(u.depth-2*a.c.bc)+150)/10)*10;
  return u;
 };
 const beams=[cls('رباط جالس على جدار',rows.filter(r=>!r.clear&&!r.openings.length)),cls('رباط فوق فتحة',rows.filter(r=>r.clear||r.openings.length)),cls('رباط معلّق • الدرج والشرفة',a.frames.filter(t=>t.beam))].filter(Boolean);
 const unifiedBeam=beams.length?beams.reduce((x,y)=>(y.bottom+y.top)*A(y.bar)>(x.bottom+x.top)*A(x.bar)?y:x):null;
 // Footing cage per type. Closed ties are the main steel. Top bars only hold the ties.
 let unifiedFoot=null;
 const real=[...groups.values()].filter(g=>g.bar);
 if(a.fence?.ok)real.push({kind:'سياج خارجي',B:a.fence.B,h:a.fence.h,bar:a.fence.section.bar,pitch:a.fence.section.pitch,count:1,length:a.fence.length});
 if(real.length){
  const h=Math.max(...real.map(g=>g.h)),cov=a.c.fcov;
  const kinds=[...new Set(real.map(g=>g.kind))].map(kind=>{
   const list=real.filter(g=>g.kind===kind),bar=Math.max(...list.map(g=>g.bar));
   const tops=kind==='مشترك تحت جدارين'?a.walls.filter(w=>w.combined?.ok&&w.combined.top).map(w=>w.combined.top.pitch):[];
   const tiePitch=down(Math.min(...list.map(g=>g.pitch*A(bar)/A(g.bar)),...tops)+1e-9,stepOf(a.c));
   const long=Math.min(250,down(A(bar)/(.0018*h),stepOf(a.c)));
   const classes=[...new Set(list.map(g=>g.B))].sort((x,y)=>x-y).map(B=>({B,
    bottom:Math.max(2,Math.floor((B-2*cov-bar)/long+1e-9)+1,Math.ceil(.0018*B*h/A(bar)-1e-9)),top:2+Math.floor((B-2*cov)/700),
    tie:Math.round((2*(B-2*cov)+2*(h-2*cov)+2*Math.max(75,6*bar))/10)*10,length:list.filter(g=>g.B===B).reduce((t,g)=>t+g.length,0)}));
   return {kind,bar,tiePitch,long,classes};
  });
  const straps=real.filter(g=>g.strap).map(g=>g.strap),levers=real.filter(g=>g.lever).map(g=>g.lever);
  unifiedFoot={h,cover:cov,kinds,wall:a.walls[0].rows.at(-1).b,
   strap:straps.length?straps.reduce((x,y)=>y.b*y.h*y.count*y.bar>x.b*x.h*x.count*x.bar?y:x):null,
   // Top steel of the cross-wall footing that ties the boundary strip. Heaviest governs.
   lever:levers.length?levers.reduce((x,y)=>y.h>x.h||(y.h===x.h&&A(y.bar)/y.pitch>A(x.bar)/x.pitch)?y:x):null,open:[...groups.values()].filter(g=>!g.bar).reduce((t,g)=>t+g.count,0)};
 }
 const local=(s?.local||[]).map(r=>({...r}));
 return {beams,local,fence:a.fence,unifiedBeam,unifiedFoot,fc:a.c.fc,fy:a.c.fy,cover:a.c.cover,slab:s&&{h:a.roofH,bar:s.bar,pitch:s.pitch,splice:s.develop?.splice,anchor:s.develop?.ld,hook:s.develop?.ldh,zoned:!!s.zoned,top:s.top||null,tops:(s.tops||[]).map(r=>({...r})),openings:s.openings||[]},ring,
  stair:stair.map(t=>t.beam?beamOf(t):{failed:true,length:t.clear}),arms:arms.map(t=>t.beam?beamOf(t):{failed:true,length:t.clear}),added:added.map(t=>t.beam?beamOf(t):{failed:true,length:t.clear}),
  ringFailed:a.walls.flatMap(w=>w.rows).filter(r=>!r.beam&&(r.clear||r.openings.length)).length,
  // Longitudinal distribution steel. Never wider than the unified schedule or 0.0018 of the section.
  longPitch:Math.max(75,Math.floor(Math.min(a.common.foot?.second||300,...a.walls.filter(w=>w.foot?.spacing).map(w=>w.foot.spacing),...[...groups.values()].filter(g=>g.bar).map(g=>Math.PI*g.bar**2/4/(.0018*g.h)))/10)*10),
  footings:[...groups.values()].sort((x,y)=>y.B-x.B),soil:a.c.soil*a.c.unit,soilAssumed:!!a.c.soilAssumed,fail:a.status.fail,verdict:a.status.verdict};
}
// Approximate quantities for comparing alternatives. No laps, hooks or waste.
function quantities(c,decks,walls,frames,common,bh,h){
 const kg=mm2=>mm2*7850/1e6; // kg per metre of bar area
 const area2=decks.reduce((s,d)=>s+d.area,0);
 // parts: the same totals split by member, with the plan measures a cost sheet needs.
 const P={slab:{concrete:area2*h/1000,steel:0,area:area2},ring:{concrete:0,steel:0,length:0},foot:{concrete:0,steel:0,length:0,area:0},frame:{concrete:0,steel:0,length:0}};
 const g=common.slab;
 if(g?.zoned){
  // Bottom mesh both ways, top bars with their tie bars over the strips, and the local bars.
  P.slab.steel+=2*kg(area(g.bar)*1000/g.pitch)*area2;
  for(const r of g.tops){
   // Tie bars only where no crossing top bars hold the strip.
   const crossed=Math.min(r.w*r.h,g.tops.reduce((t,q)=>t+(q.i===r.i&&q.axis!==r.axis?overlap(r,q):0),0));
   P.slab.steel+=kg(area(g.bar)*1000/g.top.pitch)*r.w*r.h/1e4+kg(area(g.bar)*1000/g.top.tie)*(r.w*r.h-crossed)/1e4;
  }
  for(const r of g.local)P.slab.steel+=kg(area(r.bar)*1000/r.pitch)*r.w*r.h/1e4;
 }else if(g)P.slab.steel+=4*kg(area(g.bar)*1000/g.pitch)*area2;
 for(const w of walls){
  const len=(w.hi-w.lo)/100;
  for(const r of w.rows){
   P.ring.concrete+=r.b/1000*bh/1000*len;P.ring.length+=len;
   if(r.beam)P.ring.steel+=kg((r.beam.count+(r.beam.detail?.top||2))*area(r.beam.bar))*len+kg(area(10))*2*(r.beam.sw+r.beam.sh)/1000*len*1000/r.beam.pitch;
  }
  const f=w.strap?.ok?{B:w.strap.B,h:c.fh}:w.combined?.ok?{B:w.combined.B/2,h:c.fh}:w.foot;
  if(f){
   P.foot.concrete+=f.B/1000*f.h/1000*len;P.foot.length+=len;P.foot.area+=f.B/1000*len;
   const q=w.foot?.bar?w.foot:w.strap?.section||w.combined?.bottom;
   if(q?.bar)P.foot.steel+=(kg(area(q.bar)*1000/q.pitch)*f.B/1000+kg(.0018*f.B*f.h))*len;
  }
 }
 for(const t of frames){
  P.frame.concrete+=t.b/1000*bh/1000*t.clear;P.frame.length+=t.clear;
  if(t.beam)P.frame.steel+=kg((2*t.beam.count+(t.beam.detail?.torsion?.bars||0))*area(t.beam.bar))*t.clear+kg(area(10))*2*(t.beam.sw+t.beam.sh)/1000*t.clear*1000/(t.beam.detail?.torsion?.pitch||t.beam.pitch);
 }
 const order=['slab','ring','foot','frame'];
 // Summed in the order the single totals used, so earlier comparisons keep their numbers.
 return {concrete:order.reduce((t,k)=>t+P[k].concrete,0),steel:order.reduce((t,k)=>t+P[k].steel,0),parts:P};
}
// Mesh refinement study. Compares the 60 cm grid with a 30 cm grid for one plan.
function convergence(plan,settings={},ls=layers(),coverage={}){
 const c={...defaults,...settings};if([0,180].includes(c.slab))c.slab=200;if(![25,35].includes(c.fc))c.fc=c.fc<35?25:35;
 const floors=[plan,...plan.levels||[]],H=plan.stair?.height||324,bh=c.bh||(floors.length>=3?400:300);
 const coarse=roofModel(c,ls,floors,coverage,bh,H);
 const keep=Grid.geometry;
 let fine;
 try{Grid.geometry=(a,b,p,f,o={})=>keep(a,b,p,f,{...o,mesh:30});fine=roofModel(c,ls,floors,coverage,bh,H)}finally{Grid.geometry=keep}
 return coarse.decks.map((d,i)=>{
  const f=fine.decks[i],rel=(a,b)=>b?Math.abs(a-b)/Math.abs(b):0;
  return {i,coarse:{pos:d.pos,neg:d.neg,shear:d.shear,gross:d.grossMM,dof:d.dof,h:d.hmax},fine:{pos:f.pos,neg:f.neg,shear:f.shear,gross:f.grossMM,dof:f.dof,h:f.hmax},
   change:{pos:rel(d.env.x.pos+d.env.y.pos,f.env.x.pos+f.env.y.pos),neg:rel(d.neg,f.neg),gross:rel(d.grossMM,f.grossMM),total:rel(d.total[0],f.total[0])}};
 });
}
// Automatic alternatives. Never touches loads, material strengths, finish class or soil.
const LABEL={bar:'تجربة القطرين ١٢ و١٦ لكل العناصر',slabAuto:'قطر السقف تلقائي ١٢ أو ١٦',composite:'صب الرباط مع البلاطة كمقطع مركب بأتاري ممتدة داخل البلاطة',bh:'رفع ارتفاع الرباط تحت البلاطة إلى ٤٠ سم',fh:'تغيير سمك الأساس',attach:'تأخير تركيب القواطع والتشطيبات الحساسة ثلاثة أشهر بعد فك القوالب',beams:'إضافة جسر ساقط يقصّر البحر الحاكم',tb:'تعريض الرباط المعلّق'};
function solve(plan,settings={},ls=layers(),coverage={}){
 const base=calculate(plan,settings,ls,coverage),fails=a=>a.checks.filter(x=>x.status==='fail');
 const score=a=>fails(a).length*1000+fails(a).reduce((s,x)=>s+Math.min(9,Number.isFinite(x.ratio)?x.ratio:9),0);
 const steps=[];let current=base,cfg={...settings};
 const candidates=a=>{
  const list=[],f=fails(a),has=g=>f.some(x=>x.group===g),c=a.c;
  if(c.bar&&!c.prefer)list.push({bar:0});
  if(has('سقف')&&c.bar&&!c.slabAuto&&!c.prefer)list.push({slabAuto:1});
  if(has('رباط')&&!c.composite)list.push({composite:1});
  if(has('رباط')&&a.bh<400)list.push({bh:400});
  if(f.some(x=>x.el.type==='trimmer'))for(const tb of [300,350,400])if(tb>(c.tb||plan.config.inner*10))list.push({tb});
  if(has('أساس'))list.push({fh:700-c.fh});
  const d=f.filter(x=>x.id==='S-DEFL'&&x.el.type==='room').sort((p,q)=>q.ratio-p.ratio)[0];
  if(d){
   const r=d.el,short=r.w<=r.h,t=plan.config.inner;
   const beam=short?{i:r.i,axis:'x',at:r.x+Math.round(r.w/2),lo:r.y,hi:r.y+r.h}:{i:r.i,axis:'y',at:r.y+Math.round(r.h/2),lo:r.x,hi:r.x+r.w};
   list.push({beams:[...(c.beams||[]),beam],consent:'جسر ساقط ظاهر تحت سقف '+d.name+'. يتطلب موافقتك لأنه عنصر حقيقي يغيّر شكل الغرفة.'});
   if(!c.attach)list.push({attach:3,consent:'التزام تنفيذي بجدول التركيب. يثبّت في مستندات المشروع.'});
  }
  return list;
 };
 for(let k=0;k<4&&fails(current).length;k++){
  let best=null;
  for(const cand of candidates(current)){
   const {consent,...change}=cand;
   let trial;try{trial=calculate(plan,{...cfg,...change},ls,coverage)}catch(e){continue}
   if(score(trial)<score(current)-1e-9&&(!best||score(trial)<score(best.result)))best={change,consent,result:trial};
  }
  if(!best){
   // No single change helps. Try two structural changes together before giving up.
   const list=candidates(current).filter(x=>!x.consent);
   for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const change={...list[i],...list[j]};
    let trial;try{trial=calculate(plan,{...cfg,...change},ls,coverage)}catch(e){continue}
    if(score(trial)<score(current)-1e-9&&(!best||score(trial)<score(best.result)))best={change,result:trial};
   }
   // Last resort for a long trimmer: deeper, wider and monolithic together.
   if(!best&&fails(current).some(x=>x.el.type==='trimmer')){
    for(const tb of [350,400]){
     const change={composite:1,bh:400,tb};
     let trial;try{trial=calculate(plan,{...cfg,...change},ls,coverage)}catch(e){continue}
     if(score(trial)<score(current)-1e-9){best={change,result:trial};break}
    }
   }
  }
  if(!best)break;
  const key=Object.keys(best.change)[0];
  steps.push({change:best.change,label:Object.keys(best.change).map(k=>LABEL[k]+(k==='fh'?' إلى '+best.change.fh/10+' سم':k==='tb'?' إلى '+best.change.tb/10+' سم':'')).join(' + '),consent:best.consent||'',failsBefore:fails(current).length,failsAfter:fails(best.result).length,
   steel:[current.quantities.steel,best.result.quantities.steel],concrete:[current.quantities.concrete,best.result.quantities.concrete]});
  cfg={...cfg,...best.change};current=best.result;
 }
 const remaining=fails(current).map(x=>({id:x.id,name:x.name,note:x.fix||x.note||('الطلب '+x.demand.toFixed(2)+' يتجاوز المقاومة '+x.capacity.toFixed(2)+' '+x.unit+'. غيّر القيد الهندسي لهذا العنصر.')}));
 return {base,steps,settings:cfg,result:current,remaining,solved:!remaining.length};
}
// The two permitted concrete grades, each with its own complete design.
function compare(plan,settings={},ls=layers(),coverage={}){
 return [25,35].map(fc=>{try{return calculate(plan,{...settings,fc},ls,coverage)}catch(e){return {error:e.message,c:{fc}}}});
}
const api={summary,bearing,PRESUMED,crackLimit,service196,deflect197,cracked,develop,masonry,wallCheck,stairParts,strip,openKinds,slabSteel,slab,locate,contact,calculate,solve,compare,convergence,defaults,layers,flex,beam,footing,loads,strength,REF,VERSION:'2.4.2'};
if(node)module.exports=api;else root.Structure188=api;
})(globalThis);

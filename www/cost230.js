/* Dar Iraq 2.3.0 • Structural quantities for the cost sheet.
   Takes the plan and the result of the structural design and returns measured rows:
   excavation, granular layer, concrete by member, reinforcement, net brickwork, external
   plaster and roof finish. Plan measures come from a 5 cm raster of the plan, so wall
   junctions are counted once. Rows: [name, unit, quantity, note]. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const OPEN=/^(court|garage|access|front|terrace|yard|balcony)$/,inside=r=>!OPEN.test(r.kind);
const STEP=5;
// Building mass of one floor: inside rooms grown by the wall thickness, clipped to the plot.
function raster(f){
 const {width:W,length:L,outer:o=25,inner:t=25}=f.config,nx=Math.round(W/STEP),ny=Math.round(L/STEP);
 const room=new Uint8Array(nx*ny),mass=new Uint8Array(nx*ny);
 const fill=(a,x0,y0,x1,y1)=>{for(let j=Math.max(0,Math.round(y0/STEP));j<Math.min(ny,Math.round(y1/STEP));j++)for(let i=Math.max(0,Math.round(x0/STEP));i<Math.min(nx,Math.round(x1/STEP));i++)a[j*nx+i]=1};
 const g=Math.max(o,t);
 for(const r of f.rooms.filter(inside)){fill(room,r.x,r.y,r.x+r.w,r.y+r.h);fill(mass,r.x-g,r.y-g,r.x+r.w+g,r.y+r.h+g)}
 let rooms=0,all=0,free=0,party=0;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const k=j*nx+i;if(!mass[k])continue;all++;if(room[k])rooms++;
  // An edge on the plot line faces the neighbour or cannot be reached: counted apart.
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=i+di,b=j+dj;
   if(a<0||b<0||a>=nx||b>=ny){if(a<0||a>=nx||b>=ny)party+=STEP;else free+=STEP}
   else if(!mass[b*nx+a])free+=STEP;
  }
 }
 const c=STEP*STEP/1e4;
 return {mass:all*c,rooms:rooms*c,wall:(all-rooms)*c,free:free/100,party:party/100};
}
function stairConcrete(st,waist){
 if(!st||!st.tread)return 0;
 const w=st.width/100,tr=st.tread/100,ri=st.rise/100,n1=st.firstTreads??st.flightTreads??0,n2=st.secondTreads??0;
 const flight=n=>n?Math.hypot(n*tr,(n+1)*ri)*w*waist+n*.5*tr*ri*w:0;
 const run=(st.run||Math.max(n1,n2)*st.tread),land=st.type==='u'?(st.axis==='y'?st.w*(st.h-run):st.h*(st.w-run))/1e4:0;
 return flight(n1)+flight(n2)+Math.max(0,land)*waist;
}
function rows(plan,a,opt={}){
 const c=a.c,P=a.quantities.parts,floors=[plan,...plan.levels||[]],H=(plan.stair?.height||324)/100;
 const slab=(a.roofH||c.slab)/1000,bh=a.bh/1000,waste=1+(opt.waste??7)/100,brick=opt.brick||400,floor=(opt.floor??100)/1000;
 const R=floors.map(raster),W=plan.config.width/100,L=plan.config.length/100,df=c.df||1,fh=c.fh/1000;
 const fen=a.fence?.ok?a.fence:null,fl=fen?fen.length:0,ft=fen?fen.b/1000:0;
 const kg=mm2=>mm2*7850/1e6,bar=d=>Math.PI*d*d/4;
 // ---- earth
 const digHouse=P.foot.area*df,digFence=fen?fen.B/1000*fl*df:0,dig=digHouse+digFence;
 const footC=P.foot.concrete+(fen?fen.B/1000*fen.h/1000*fl:0);
 const stemH=P.foot.length*.25*Math.max(0,df-fh),stemF=fl*ft*Math.max(0,df-fh),stems=stemH+stemF;
 // ---- concrete
 const tie=fl*ft*.2,ringC=P.ring.concrete+P.frame.concrete;
 const stairs=plan.stair?(floors.length-1+(c.roofStair?1:0)):0;
 const stC=stairs*stairConcrete(plan.stair,(c.waist||150)/1000);
 const ground=R[0].rooms*floor;
 // ---- steel (kg). Fence footing bars, 4 Ø12 in its tie beam, and a customary stair mat.
 const fenS=fen?(kg(bar(fen.section.bar)*1000/fen.section.pitch)*fen.B/1000+kg(.0018*fen.B*fen.h))*fl+kg(4*bar(12))*fl:0;
 const stArea=plan.stair?stairs*(plan.stair.w*plan.stair.h/1e4)*1.25:0;
 const stS=stArea*(kg(bar(12)*1000/150)+kg(bar(10)*1000/200));
 const steel=(a.quantities.steel+fenS+stS)*waste;
 // ---- brick. Height between the slab and the ring beam, openings taken out.
 const clear=Math.max(0,H-slab-bh);
 let wallV=0,extOpen=0;
 floors.forEach((f,i)=>{
  const open=(f.openings||[]).reduce((s,z)=>s+z.size*(z.height||(z.kind==='door'?210:150))*z.gap,0)/1e6;
  wallV+=Math.max(0,R[i].wall*clear-open);
  const out=id=>{const r=f.rooms.find(q=>q.id===id);return !r||!inside(r)};
  extOpen+=(f.openings||[]).filter(z=>out(z.a)!==out(z.b)).reduce((s,z)=>s+z.size*(z.height||(z.kind==='door'?210:150)),0)/1e4;
 });
 const top=R.at(-1),par=c.parapet||0,parV=(top.free+top.party)*.25*par;
 const fenceV=fen?fl*ft*fen.H:0;
 // ---- finishes
 const plaster=R.reduce((s,r)=>s+r.free*H,0)-extOpen+top.free*par+(top.free+top.party)*par;
 const out=[
  ['حفريات الأساسات','م³',dig,'عرض الأساس × الطول × عمق التأسيس '+df+' م، مع أساس السياج'],
  ...(c.subbase?[['حصى خابط محدول','م³',W*L*c.subbase/1000,'سمك '+c.subbase/10+' سم تحت كامل الأرض']]:[]),
  ['خرسانة الأساسات','م³',footC,'أساسات الجدران'+(fen?' والسياج':'')],
  ['ردم وحدل حول الأساسات','م³',Math.max(0,dig-footC-stems),'الحفر ناقص الخرسانة والجدار تحت الأرض'],
  ['خرسانة الرباطات والجسور','م³',ringC+tie,'رباطات فوق الجدران والجسور'+(fen?' ورباط السياج 20 سم':'')],
  ['خرسانة السقوف','م³',P.slab.concrete,'سمك '+Math.round(slab*1000)+' ملم • مساحة '+P.slab.area.toFixed(1)+' م²'],
  ...(stairs?[['خرسانة الدرج','م³',stC,stairs+' درج • سمك البلاطة المائلة '+(c.waist||150)+' ملم']]:[]),
  ['صبة الأرضية','م³',ground,'سمك '+Math.round(floor*1000)+' ملم فوق مساحة الغرف الأرضية'],
  ['حديد التسليح','طن',steel/1000,'سقوف '+Math.round(P.slab.steel)+' • رباطات وجسور '+Math.round(P.ring.steel+P.frame.steel)+' • أساسات '+Math.round(P.foot.steel)+(fen?' • سياج '+Math.round(fenS):'')+(stairs?' • درج (تسليح اعتيادي غير مصمم) '+Math.round(stS):'')+' كغم • مضاف '+Math.round((waste-1)*100)+'% تراكب وهدر'],
  ['طابوق الجدران والستارة','قطعة',Math.ceil((wallV+parV+stemH)*brick),'صافٍ بعد طرح الرباطات والفتحات، مع الجدار تحت الأرض • '+(wallV+parV+stemH).toFixed(1)+' م³'],
  ...(fen?[['طابوق السياج','قطعة',Math.ceil((fenceV+stemF)*brick),'ارتفاع '+fen.H+' م • طول '+fl.toFixed(1)+' م']]:[]),
  ['لبخ خارجي','م²',Math.max(0,plaster),'الوجوه المكشوفة والستارة من الجهتين، دون الجدران الملاصقة للجار'],
  ['تسطيح السطح','م²',top.mass,'عازل وتبليط السطح الأخير']
 ];
 return out;
}
const api={rows,raster,stairConcrete,inside};
if(node)module.exports=api;else root.Cost230=api;
})(globalThis);

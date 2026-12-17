// 7461 only. Axes x right, y inland, z up. All units cm.
(function(root){
'use strict';
const node=typeof module==='object',C=node?require('./facade-composer-v8'):root.HouseFacadeComposerV8;
// Optional proposal, only for a plain rectangular upper room behind an unused front zone.
function advance(q,limits){
 const p=q.plan,c=C.context(p),car=c.paths.find(t=>t.kind==='garage');
 let done=0;
 if(!p.manualOrthogonal&&car&&car.x+car.w/2<c.W/2)for(const [i,f] of (p.levels||[]).entries()){
  if(f.manualOrthogonal||f.rooms.some(r=>r.tiles?.length))continue;
  const a=f.openings.find(o=>o.axis==='h'&&o.kind==='window'&&o.at>350&&o.start<c.W*.55);
  if(!a)continue;
  const room=f.rooms.find(r=>[a.a,a.b].includes(r.id)&&r.x===p.config.outer&&r.y===a.at+a.gap&&['bed','kit'].includes(r.kind));
  if(!room||room.x+room.w>c.W*.59||room.x+room.w<car.x+car.w)continue;
  const front=f.rooms.filter(r=>r.x<room.x+room.w&&r.x+r.w>room.x&&r.y<a.at);
  if(!front.length||front.some(t=>t.kind!=='front'||t.x<room.x||t.x+t.w>room.x+room.w||t.y+t.h>a.at))continue;
  const ids=front.map(t=>t.id),outside=front.find(t=>[a.a,a.b].includes(t.id));
  if(!outside||f.openings.some(o=>o!==a&&(ids.includes(o.a)||ids.includes(o.b)||(o.axis==='h'&&o.at===a.at&&o.start<room.x+room.w))))continue;
  if(f.balconies?.some(b=>b.x<room.x+room.w)||f.stair&&f.stair.x<room.x+room.w&&f.stair.y<a.at)continue;
  const next=limits?limits[0]+limits[1]*i:165+90*i,delta=a.at-next;
  if(delta<=0)continue;
  const original=a.at;
  f.rooms=f.rooms.filter(t=>!ids.includes(t.id)||t===outside);
  Object.assign(outside,{x:room.x,y:0,w:room.w,h:next});
  Object.assign(room,{y:next+a.gap,h:room.h+delta});
  Object.assign(a,{at:next,lo:room.x,hi:room.x+room.w,start:room.x+Math.round((room.w-a.size)*.41)});
  q.notes.push('الطابق '+(i+1)+' · تقديم جدار '+room.name+' وشباكه من '+original+' إلى '+next+' سم عن الشارع. زيادة المساحة الصافية '+(room.w*delta/10000).toFixed(2)+' م². مقترح يحتاج مراجعة معمارية وإنشائية قبل التنفيذ.');
  done++;
 }
 if(!done)q.notes.push('لا تتوفر مساحة أمامية مناسبة لتقديم الجدار. بقيت حدود الغرف ثابتة.');
 q.changed=JSON.stringify(p)!==q.source;
}

function widen(q,limits){
 const p=q.plan,E=node?require('./engine'):root.HouseEngine;
 if(p.manualOrthogonal)return;
 const ctx=C.context(p),split=ctx.m.levels.flatMap(f=>f.balconies).find(b=>b.x+b.w/2>ctx.W/2)?.x??ctx.W*.56;
 for(const o of ctx.ops.filter(o=>o.level&&o.kind==='window')){
  const f=p.levels[o.level-1],a=f.openings.find(t=>t.kind==='window'&&t.axis==='h'&&t.at===o.y&&t.start===o.x&&t.size===o.w);
  if(!a||!Number.isFinite(a.lo+a.hi)||!f.rooms.some(r=>r.id===o.room&&['bed','kit','rec','hall'].includes(r.kind)))continue;
  let l=a.lo+18,r=a.hi-18;
  for(const t of f.openings.filter(t=>t!==a&&t.axis==='h'&&t.at===a.at)){
   if(t.start<a.start)l=Math.max(l,t.start+t.size+18);else r=Math.min(r,t.start-18)
  }
  if(a.start+a.size<split-ctx.W*.10)r=Math.min(r,Math.floor(split-ctx.W*.10-13));
  const w=Math.floor(Math.min(r-l,limits?limits[o.x<ctx.W*.5?2:3]:260,p.config.width*(limits ? .30 : .26)));
  if(w<=a.size||l>a.start||r<a.start+a.size)continue;
  const old={start:a.start,size:a.size};
  a.start=Math.min(r-w,Math.max(l,Math.round(a.start+(a.size-w)/2)));a.size=w;
  if(!E.validate(p).ok){Object.assign(a,old);continue}
  q.notes.push('الطابق '+o.level+' · عرض شباك '+old.size+' ← '+w+' سم، يبدأ من اليسار عند '+a.start+' سم');
 }
 q.changed=JSON.stringify(p)!==q.source
}
function build({c,v,want,add,spots,roles,guards,balconies,garage,jitter,mode}){
 const {W,Z,N,H,m}=c,free=mode==='free',style=free?(v+1)%3:v;
 const A=(k,...args)=>add('axis-'+k,...args);
 const right=m.levels.flatMap(f=>f.balconies).find(b=>b.x+b.w/2>W/2);
 const seam=Math.round(right?.x??W*.56);
 const edge=Math.round(Math.max(W*.43,Math.min(W*.62,seam)));
 const limit=c.ops.filter(o=>o.level>0&&o.x<edge&&o.x+o.w<=edge).reduce((l,o)=>Math.max(l,o.x+o.w+10),0);
 const t=Math.min(Math.max(18,edge-limit),Math.round(W*[.107,.13,.085][style])),x=edge-t;
 const front=[9,18,5][style],head=Z+[117,145,105][style],lintel=Z-35;
 const notes=[],bar='dark',stone='travertine';
 // One pier and a wider head across every storey. Keep the actual gate clear.
 const gap=c.paths.filter(p=>p.x<edge&&p.x+p.w>edge-W*.25).reduce((l,p)=>Math.max(l,p.x+p.w+3),0);
 const foot=Math.min(edge-18,Math.max(x,gap));
 const end=Math.min(edge+18,...c.paths.filter(q=>q.x>=edge).map(q=>q.x-3),...c.ops.filter(q=>q.x>=edge).map(q=>q.x-3));
 A('pier',foot,0,0,end-foot,front+80,head,stone);
 A('shaft',x,front,H-46,t,74,head-H+46,stone);
 A('capital',x,front,lintel,t+W*[.13,.08,.17][style],95,head-lintel,stone);
 const y=[57,36,86][style]+(free?jitter(17):0);
 const leftEnd=x+8,inner=Math.min(W-35,edge),roof=Z+[208,228,183][style];
 const leftBack=Math.max(...c.ups.flatMap(f=>f.strips.filter(r=>r.x<x&&r.w>40).map(r=>r.y)),y+40);
 const rightBack=Math.max(...c.ups.flatMap(f=>f.strips.filter(r=>r.x+r.w>edge&&r.w>40).map(r=>r.y)),85);
 A('attic',0,Math.min(leftBack,y+149),Z,leftEnd,34,roof-Z,'white');
 A('attic-cap',0,y+108,roof-45,leftEnd,85,48,'white');
 A('left-crown',0,y,lintel,leftEnd,leftBack-y+5,[118,98,138][style],'white');
 A('shaft-return',x,front+74,H-46,t,Math.max(0,leftBack-front-74),lintel-H+46,stone);
 A('left-return',0,y,H-46,28,leftBack-y,lintel-H+46,'white');
 A('left-base',0,y,H-50,leftEnd,leftBack-y,50,'white');
 if(garage){
  A('canopy',garage.x-3,0,H-47,garage.w+6,garage.d+50,33,'white');
  spots(garage.x,17,H-47,garage.w)
 }
 // A single recessed frame. On three floors the intermediate band stops at the pier.
 const fy=Math.max(0,Math.min(rightBack-40, right?right.y-12:66)),outer=style===2?40:25;
 A('portal-top',inner,fy,lintel,W-inner,rightBack-fy+20,64,'white');
 A('portal-leg',W-outer,fy,H-48,outer,rightBack-fy+20,lintel-H+48,'white');
 A('portal-base',inner,fy,H-54,W-inner,rightBack-fy,54,'white');
 const rail=(kind,l,r,y,z,h,b)=>{
  function member(x,Y,Z,w,d,H){
   if(w<=0||d<=0)return;
   const k='axis-guard-'+kind;
   guards.push({kind:k,type:k,x,y:Y,z:Z,w,d,h:H,material:bar,level:Math.min(N-1,Math.floor(z/c.H)),balcony:b?.id||'BUILDING'})
  }
  member(l,y,z+h-5,r-l,5,5);member(l,y,z+3,r-l,4,4);
  const n=Math.ceil((r-l)/14);
  for(let i=0;i<=n;i++)member(l+(r-l-3)*i/n,y,z,3,3,h);
  if(b)for(const X of [l,r-4]){
   member(X,y,z+h-5,4,b.h,5);
   for(let Y=y+12;Y<y+b.h-3;Y+=13)member(X,Y,z,3,3,h)
  }
 };
 const roofStart=Math.min(W-52,edge+W*[.13,.08,.17][style]);
 rail('roof',roofStart,W-20,fy+9,Z+29,80);
 A('roof-post',W-20,fy,Z+29,20,35,90,'white');
 for(const f of c.ups){
  const z=f.z,high=f.index>1,step=high?64:0;
  if(high){
   A('left-step',0,y+step,z-24,leftEnd+28,leftBack-y-step,32,'white');
   A('right-reveal',inner,fy+35,z-18,W-inner-outer,rightBack-fy-35,22,'beige')
  }
  for(const s of f.strips.filter(b=>b.w>40&&b.kind!=='guest')){
   const left=s.x+s.w/2<edge,face=Math.min(s.y,left?y+step:fy);
   roles.push({role:!left?'frame':'wing',floor:f.index,x:s.x,width:s.w,face,wall:s.y,recessCm:s.y-face});
   const liningDepth=left?Math.min(45,s.y):14;
   A('lining',s.x,s.y-liningDepth,z,s.w,liningDepth,H,'beige');
   if(s.y-face>60)spots(s.x,face+20,z+H-35,s.w)
  }
  for(const o of c.ops.filter(o=>o.level===f.index&&o.kind==='window')){
   const d=Math.min(o.x<edge?50:29,o.y),l=o.x-9,r=o.x+o.w+9;
   for(const a of [l,r-6])A('window-reveal',a,o.y-d,o.z-9,6,d,o.height+18,bar);
   for(const a of [o.z-9,o.z+o.height+3])A('window-ledge',l,o.y-d,a,r-l,d,6,bar);
   if(o.x<edge&&o.z-z>=75){
    for(const a of [l,r-5])A('grille-side',a,o.y-d-9,o.z-68,5,6,64,bar);
    for(let j=0;j<5;j++)A('grille-horizontal',l,o.y-d-9,o.z-66+j*13,r-l,6,4,bar)
   }
   // Horizontal sun blades above the aperture, not vertical fins across the glass.
   for(let j=0;j<3;j++)A('shade',l,o.y-d-7,o.z+o.height+10+j*7,r-l,d+7,3,bar)
  }
 }
 for(const f of m.levels)for(const b of f.balconies){
   balconies.push({floor:f.index,x:b.x,width:b.w,projectionCm:b.projection??b.h,recessCm:(b.wallY??b.y+b.h)-b.y});
   rail('balcony',b.x,b.x+b.w,b.y,f.z,103,b);
   const h=f.index===1?68:32;
   for(let i=0;i<5;i++)A('wood',b.x,b.y-19,f.z-h+i*h/5,b.w,19,h/5-1,'wood');
 }
 if(!roles.length)roles.push({role:'frame',floor:0,x:0,width:W,face:fy,wall:rightBack,recessCm:rightBack-fy});
 if(!roles.some(r=>r.role==='frame'))roles[0].role='frame';
 if(!balconies.length)notes.push('لا شرفة في البلان، لذلك حُذف محجر الشرفة وحزامها.');
 else if(!right)notes.push('الشرفة يساراً حسب البلان، بخلاف المرجع.');
 if(!garage||garage.x+garage.w/2>W/2)notes.push('موقع الكراج مختلف عن المرجع.');
 if(N===3)notes.push('الطابق الثالث ضمن إطار مشترك مع تراجع الحزام العلوي.');
 if(N===1)notes.push('تكييف بطابق واحد دون إنشاء طابق إضافي.');
 return notes
}
function assess(g,c){
 const has=k=>g.balconyParts.some(e=>e.kind==='axis-'+k);
 const tests={stone:has('shaft')&&has('capital'),roof:has('guard-roof'),left:has('left-crown'),right:has('portal-top'),balcony:!g.balconyCount||(has('guard-balcony')&&has('wood')),noGlass:!g.balconyParts.some(e=>/transparent-guard|screen-fin/.test(e.kind))};
 if(!tests.noGlass||!tests.balcony||!tests.roof)throw Error('تعذر تكوين المحاجر المطلوبة على هذا البلان.');
 if(!tests.stone||!tests.left||!tests.right)g.referenceNotes.push('تعذّر استكمال بعض الكتل بسبب حدود البلان.');
 const pier=g.balconyParts.filter(e=>e.kind==='axis-pier');
 if(!pier.some(e=>e.z===0&&e.h>=c.H))g.referenceNotes.push('تقلّص المحور عند الأرضي لتجنّب تعارض مع المدخل.');
 return tests
}
function garden(c,parts,fence){
 const w=fence.walls.find(w=>w.x>c.W*.5&&w.w>180&&w.height<160);
 if(!w||c.mass.some(m=>m.y<85&&m.x<w.x+w.w&&m.x+m.w>w.x))return;
 const x=w.x+42,width=w.w-78;
 w.y=48;
 function put(kind,x,y,z,w,d,h,material,plant){
   parts.push({kind,type:kind,x,y,z,w,d,h,material,level:0,balcony:'BUILDING',plant})
 }
 put('axis-planter',x,0,0,width,48,47,'white');
 for(let i=0;i<6;i++)put('v8-plant',x+i*width/6,6,47,width/6,34,36+(i%3)*14,'leaf',i%2?'grass':'shrub');
 put('axis-fence-return',w.x+w.w-30,0,0,30,48,w.height,'white')
}
const api={build,assess,widen,advance,garden};if(node)module.exports=api;else root.Axis171=api;
})(globalThis);

// Normalized glazing axes measured from the left edge, glazing groups, and terrace projection (cm).
(function(root){
'use strict';
const node=typeof module==='object',F=node?require('./facade-details'):root.HouseFacadeDetails,
 U=node?require('./facade-upgrade'):root.HouseFacadeUpgrade,G=node?require('./orthogonal'):root.HouseOrthogonal;
const profiles={
 7452:[.405,.79,.29,.24,145],7453:[.387,.755,.38,.22,118],7454:[.305,.715,.265,.225,130],
 7455:[.23,.665,.17,.32,158],7456:[.28,.695,.25,.21,95],7457:[.32,.59,.23,.36,155],
 7458:[.275,.71,.25,.24,96],7459:[.30,.706,.23,.32,147],7460:[.28,.82,.26,.19,142],
 7461:[.29,.775,.28,.27,135],7462:[.323,.813,.36,.24,121],7463:[.235,.609,.21,.242,98],
 7464:[.282,.78,.32,.20,142],7465:[.26,.699,.27,.23,110],7466:[.386,.652,.33,.26,162],
 7467:[.183,.687,.19,.303,154],7468:[.3,.681,.29,.29,145],7469:[.31,.795,.286,.19,120],
 7470:[.335,.797,.296,.208,152],7471:[.35,.687,.259,.28,128],
 classic:[.238,.76,.262,.262,99],basic:[.3,.72,.29,.29,135],cross:[.31,.70,.305,.306,130]
};
const copy=p=>JSON.parse(JSON.stringify(p)),floors=p=>[p,...p.levels||[]],end=a=>a.x+a.w,
 clamp=(n,a,b)=>Math.min(b,Math.max(a,Math.round(n))),eligible=r=>['kit','rec','bed','hall','living','office'].includes(r.kind);
const overlap=(a,b)=>a.x<end(b)&&end(a)>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const outside=r=>['front','access','garage','terrace'].includes(r.kind);
function frontOps(f,r,strip){
 return f.openings.filter(o=>o.axis==='h'&&o.at===strip.y&&o.start<end(strip)&&o.start+o.size>strip.x&&[o.a,o.b].includes(r.id)&&
  f.rooms.some(a=>a.id!==r.id&&[o.a,o.b].includes(a.id)&&outside(a)))
}
// Consolidate unused exterior subdivisions directly above the driveway. Never touch a room behind the front bay.
function apron(f,s,next){
 const r=f.rooms.find(a=>a.id===s.room),ops=frontOps(f,r,s);
 if(!ops.length||r.x!==s.x||r.w!==s.w||!s.y||r.y!==s.y+s.thickness||f.manualOrthogonal||f.rooms.some(a=>a.tiles?.length))return;
 const voids=f.rooms.filter(a=>a.x<end(s)&&end(a)>s.x&&a.y<s.y);
 if(!voids.length||voids.some(t=>t.kind!=='front'||t.x<s.x||end(t)>end(s)||t.y+t.h>s.y))return;
 if(voids.length===1&&next===s.y)return;
 const ids=new Set(voids.map(a=>a.id));
 if(f.openings.some(o=>!ops.includes(o)&&(ids.has(o.a)||ids.has(o.b)))||f.stair&&overlap(f.stair,{x:s.x,y:0,w:s.w,h:r.y}))return;
 if((f.balconies||[]).some(b=>b.room!==r.id&&b.x<end(s)&&end(b)>s.x))return;
 const outside=voids.find(a=>[ops[0].a,ops[0].b].includes(a.id));
 if(!outside)return;
 const delta=s.y-next;
 f.rooms=f.rooms.filter(t=>!ids.has(t.id)||t===outside);
 Object.assign(outside,{x:s.x,y:0,w:s.w,h:next});
 r.y-=delta;r.h+=delta;
 for(const o of ops){
  o[o.a===r.id?'b':'a']=outside.id;
  Object.assign(o,{at:next,lo:s.x,hi:end(s)})
 }
 for(const b of f.balconies||[])if(b.room===r.id)b.y=b.y+b.h===s.y?next-b.h:b.y;

 return delta
}
// A ground window behind the guest room can face the clear yard on the same
// host wall. Use another shared edge only when it allows a wider opening.
function expose(f,s,log){
 const r=f.rooms.find(t=>t.id===s.room);
 if(r.tiles?.length||f.manualOrthogonal)return;
 for(const o of f.openings){
  if(o.axis!=='h'||o.kind!=='window'||o.at!==s.y||![o.a,o.b].includes(s.room)||o.start<end(s)&&o.start+o.size>s.x)continue;
  const field=o.a===r.id?'b':'a';
  if(f.rooms.find(t=>t.id===o[field])?.kind!=='front')continue;
  let best;
  for(const t of f.rooms.filter(t=>t.kind==='front'&&t.y===0)){
   for(const e of G.wallEdge(r,t,'h',o.gap).filter(e=>e.at===s.y)){
    let slots=[[Math.max(e.lo,s.x)+12,Math.min(e.hi,end(s))-12]];
    for(const b of f.openings.filter(b=>b!==o&&b.axis==='h'&&b.at===s.y))
     slots=slots.flatMap(([a,z])=>[[a,Math.min(z,b.start-10)],[Math.max(a,b.start+b.size+10),z]]);
    for(const [a,z] of slots)if(z-a>o.size&&(!best||best.space<z-a))best={a,space:z-a,t,e}
   }
  }
  if(best){
   Object.assign(o,{[field]:best.t.id,start:best.a,lo:best.e.lo,hi:best.e.hi});
   log.push('الأرضي • نقل شباك '+s.name+' إلى الجزء المكشوف من الجدار نفسه')
  }
 }
}
function openings(f,s,i,H,W,profile,classic,log){
 const r=f.rooms.find(a=>a.id===s.room),ops=frontOps(f,r,s);
 if(!ops.length)return;
 const left=s.x+s.w/2<W*.5,k=left?0:1;
 const target=W*profile[k],desired=Math.round(W*profile[k+2]);
 const edge=o=>G.wallEdge(r,f.rooms.find(t=>t.id===(o.a===r.id?o.b:o.a)),o.axis,o.gap).find(e=>e.at===o.at&&o.start>=e.lo&&o.start+o.size<=e.hi);
 const win=ops.filter(o=>o.kind==='window'),doors=ops.filter(o=>o.kind==='door'&&o.balconyAccess);
 const same=f.openings.filter(o=>o.axis==='h'&&o.at===s.y);
 const pair=win.length===1&&doors.length===1&&win[0].a===doors[0].a&&win[0].b===doors[0].b&&same.every(o=>ops.includes(o)||o.start>=end(s)||o.start+o.size<=s.x)&&ops.length===2?doors[0]:null;
 const face=i?'طابق '+i:'الأرضي';
 for(const o of win){
  const e=edge(o);if(!e)continue;
  const prev=copy(o),doorLeft=pair&&pair.start<o.start,bar=pair?pair.size+9:0;
  let l=Math.max(e.lo,o.lo,s.x)+12,R=Math.min(e.hi,o.hi,end(s))-12;
  for(const a of same)if(a!==o&&a!==pair){
   if(a.start<o.start)l=Math.max(l,a.start+a.size+10);
   else R=Math.min(R,a.start-10)
  }
  const goal=i?Math.max(desired,Math.round(s.w*.49),pair?pair.size+130:144):Math.min(265,Math.max(Math.round(s.w*.52),145));
  const size=Math.floor(Math.min(R-l-bar,goal-bar,classic?230:240)); // 2.3.0: widest window 240 cm, was 280
  if(size>=o.size){
   const mid=win.length===1?(i?target:s.x+s.w*.5):o.start+o.size/2;
   const x=clamp(mid-(size+bar)/2,l,R-size-bar);
   o.start=x+(doorLeft?bar:0);o.size=size;
   if(pair)pair.start=doorLeft?x:x+size+9
  }
  const kitchen=!i&&r.kind==='kit';
  const sill=Math.min(o.sill??90,kitchen?90:i?60:45); // 2.3.0: upper sill 60 cm, was 26 (18 classic)
  const head=Math.min(H-(classic?68:61),kitchen?245:i?268:255);
  o.sill=sill;o.height=Math.max(o.height||150,head-sill);
  if(pair){
   pair.glazed=true;pair.facadeType='sliding';pair.height=Math.max(pair.height||220,head);
   if(bar&&size>=prev.size)log.push(face+' • باب الشرفة الزجاجي بجانب الشباك عند '+pair.start+' سم');
  }
  if(o.size>=115)o.facadeType=classic?'double':'sliding';
  if(JSON.stringify(o)!==JSON.stringify(prev))log.push(face+' • '+r.name+' '+prev.size+'×'+prev.height+' ← '+o.size+'×'+o.height+' سم، جلسة '+o.sill+' سم، بداية '+o.start+' سم')
 }
}
function terrace(f,s,i,W,profile,extra,log){
 const bs=f.balconies||[];
 for(const b of bs.filter(t=>t.room===s.room&&t.y+t.h===s.y)){
  const door=f.openings.find(a=>a.balconyAccess&&a.at===s.y&&[a.a,a.b].includes(b.room)&&a.start>=s.x&&a.start+a.size<=end(s));
  if(!door)continue;
  const side=s.x+s.w/2<W*.5?0:1,orig={...b};
  const group=f.openings.filter(a=>a.axis==='h'&&a.at===s.y&&[a.a,a.b].includes(b.room)&&a.start>=s.x&&a.start+a.size<=end(s));
  const lo=Math.max(s.x,Math.min(...group.map(a=>a.start))-12),hi=Math.min(end(s),Math.max(...group.map(a=>a.start+a.size))+12);
  const w=Math.min(s.w,Math.max(hi-lo,Math.round(W*(profile[2+side]+.075)),140));
  const x=clamp(W*profile[side]-w/2,Math.max(s.x,hi-w),Math.min(end(s)-w,lo));
  const depth=Math.min(s.y-12,extra===undefined?profile[4]:Math.max(0,orig.h+extra));
  if(depth<50)continue;
  const t={x,w,y:s.y-depth,h:depth,depth};
  if(f.rooms.some(a=>!outside(a)&&G.tiles(a).some(v=>overlap(v,t)))||bs.some(a=>a!==b&&overlap(a,t)))continue;
  Object.assign(b,t);
  if(orig.x!==x||orig.w!==w||orig.h!==depth||orig.y!==t.y)log.push('طابق '+i+' • الشرفة '+orig.w+'×'+orig.h+' ← '+w+'×'+depth+' سم، من اليسار '+x+' سم')
 }
}
function prepare(input,id,{advance=true,extra}={}){
 const source=JSON.stringify(input),profile=profiles[id]||profiles.basic,notes=[],classic=id==='classic';
 let plan=copy(input);
 const m=F.model(plan),W=m.width,H=m.floorHeight;
 for(const l of m.levels)for(const s0 of l.strips){
  const i=l.index;
  if(s0.w<64||!eligible(s0))continue;
  const candidate=copy(plan),f=floors(candidate)[i],s={...s0},log=[];
  if(i&&!input.manualOrthogonal){
   const goal=(s.x+s.w/2<W*.5?85:55)+profile[4]+(i-1)*32;
   const next=advance&&s.y>goal+70?goal:s.y;
   const delta=apron(f,s,next);
   if(delta===0)log.push('طابق '+i+' • توحيد الفراغ الأمامي أمام '+s.name+' لتوسيع الفتحة');
   if(delta){
    log.push('طابق '+i+' • تقديم جدار '+s.name+' '+delta+' سم داخل الفراغ الأمامي، زيادة المساحة '+(delta*s.w/10000).toFixed(2)+' م²');
    s.y=next
   }
  }
  if(!i)expose(f,s,log);
  openings(f,s,i,H,W,profile,classic,log);
  if(i)terrace(f,s,i,W,profile,extra,log);
  if(JSON.stringify(candidate)===JSON.stringify(plan))continue;
  if(f.balconies?.some((b,j)=>f.balconies.slice(j+1).some(t=>overlap(t,b))||b.y<0||b.h<1||b.x<0||end(b)>W||f.rooms.some(r=>!outside(r)&&G.tiles(r).some(t=>overlap(t,b))))||
     !U.valid(candidate)||F.model(candidate).levels[i].openings.length<F.model(plan).levels[i].openings.length){
   notes.push('تعذّر تعديل '+s.name+' في الطابق '+i+' دون تعارض. حُفظت أبعاده.');continue
  }
  plan=candidate;notes.push(...log)
 }
 const changed=JSON.stringify(plan)!==source;
 if(notes.some(n=>n.includes('زيادة المساحة')))notes.push('يغيّر المقترح حدود الغرف العلوية. يلزم تدقيق البلاطات والدعامات قبل التنفيذ.');
 return {plan,source,notes,changed,want:'both',fit181:id}
}
const api={prepare,profiles};
if(node)module.exports=api;else root.Fit181=api
})(globalThis);

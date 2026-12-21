'use strict';
const assert=require('node:assert/strict');
const E=require('../www/engine'),G=require('../www/orthogonal'),I=require('../www/iraqi');
const F=require('../www/floors'),D=require('../www/design'),A=E.entrances;
const room=(q,id)=>q.rooms.find(r=>r.id===id);
const uses=(z,id)=>[z.a,z.b].includes(id);
const doors=(p,a,b)=>p.openings.filter(z=>z.kind==='door'&&uses(z,a)&&(!b||uses(z,b)));
let count=0;
function check(p){
 const v=E.validate(p);
 assert(v.ok,JSON.stringify([p.variant,v.errors]));
 assert.equal(v.space+v.wall,p.config.width*p.config.length);
 assert.equal(1+(p.levels||[]).length,p.config.floors);
 for(const u of [p,...p.levels||[]]){
  count++;
  for(const r of u.rooms){
   if(['guest','bath'].includes(r.kind))assert.equal(doors(u,r.id).length,1);
   if(r.kind==='bed')assert.equal(G.area(r),r.w*r.h);
  }
  const s=u.stair;
  if(!s)continue;
  assert.deepEqual([s.x,s.y,s.w,s.h,s.host],[p.stair.x,p.stair.y,p.stair.w,p.stair.h,p.stair.host]);
  const host=room(u,s.host||'hall'),parts=F.parts(s);
  for(const t of [...parts,s.entry,s.exit])assert(G.contains(host,t));
  for(const z of doors(u,host.id))assert(!parts.some(t=>G.over(t,F.openingZone(z,host))),p.variant);
  if(s.host==='kit'){
   assert(!s.windowsUnder);
   const model=D.build(u);assert(model.boxes.length);
   if(u.level)for(const a of model.boxes.filter(x=>x.kind==='floor'||x.kind==='floor-landing'))
    assert(!parts.some(t=>G.over(t,{...a,h:a.d})));
  }
 }
}
function verifyFoyer(p){
 assert(p?.entry186?.target);check(p);
 const f=p.entry186.foyer||'foyer186',target=room(p,'entry')?'entry':'kit';
 assert.equal(doors(p,f,room(p,'rec')?'rec':'hall').length,1);
 assert.equal(doors(p,f,target).length,1);
 assert.equal(doors(p,f).filter(z=>p.rooms.some(r=>r.id!==f&&uses(z,r.id)&&['garage','access','front'].includes(r.kind))).length,1);
}
function square(width,length,config={},gen=E){
 const old=gen.generate({width,length,beds:1,garage:false,floors:2,...config}).plans;
 const saved=JSON.stringify(old),state=A.initial(old),[base,wide,stair,split,foyer]=state.plans;
 assert.equal(old[0],base);
 assert.deepEqual(state.originals186,old);
 assert.deepEqual(state.plans.map(p=>p.entry186?.kind),[undefined,'wide','kitchen','split','corridor'],width+'×'+length);
 const w=room(base,'entry').w+base.config.inner;
 for(const p of [base,wide,stair,split]){
  check(p);
  assert.equal(!!room(p,'entry'),p===base||p===stair);
  assert.equal(p.stair.host==='kit',p===stair||p===split);
  const rec=p===wide?w:p===split?Math.floor(w/2):0;
  assert.equal(room(p,'rec').w,room(base,'rec').w+rec);
  assert.equal(room(p,'kit').w,room(base,'kit').w+(p===split?w-rec:0));
  if(!room(p,'entry'))assert.equal(doors(p,'kit','hall').length,1);
  verifyFoyer(A.corridor(p));
 }
 verifyFoyer(foyer);
 assert.equal(JSON.stringify(old),saved);
 assert(!A.corridor(foyer));
 const broken=JSON.parse(JSON.stringify(foyer));
 broken.openings=broken.openings.filter(z=>!(uses(z,'foyer186')&&uses(z,'rec')));
 assert(!E.validate(broken).ok);
 return state.plans;
}
const shown=square(1100,1000);
assert.deepEqual(shown.map(p=>room(p,'rec').w),[365,530,365,447,365]);
assert.equal(room(shown[3],'kit').w,578);
assert.deepEqual(shown.map(p=>room(p,'rec').h),[400,400,400,400,400]);
square(1100,1000,{floors:3});
square(1100,1000,{},I);
square(1200,1200);square(1250,1200);
square(1000,1000,{compact:true});square(1000,1000);
const mirrored=JSON.parse(JSON.stringify(shown[0]));E.frontage.reflect(mirrored);
for(const p of A.group([mirrored]).slice(1)){
 check(p);assert(room(p,'rec').x>room(p,'kit').x);
}
for(const [width,length,beds,garage,compact] of [[500,2000,1,false],[750,2000,1,true],[1000,2000,2,true],
 [1100,2000,3,true],[1250,2000,3,true],[1300,2000,3,true],[1300,1200,1,false],[600,1200,0,false,true]]){
 const old=E.generate({width,length,beds,garage,compact,floors:2}).plans;
 const a=A.group(old);assert.equal(a[0],old[0]);assert.equal(a.length,5);verifyFoyer(a.at(-1));
}
const single=A.group(E.generate({width:1100,length:1000,beds:1,floors:1,garage:false}).plans);
assert(single.every(p=>!p.stair));assert(single.some(p=>p.entry186?.distribution==='all'));verifyFoyer(single.at(-1));
console.log(count,'levels checked for entry choices, area, doors, kitchen stairs and 3D slab openings');

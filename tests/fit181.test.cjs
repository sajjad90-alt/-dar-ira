const assert=require('node:assert/strict');
const I=require('../www/iraqi'),A=require('../www/fit181'),L=require('../www/layers169'),V=require('../www/facade-v9'),U=require('../www/facade-upgrade'),F=require('../www/facade-details'),S=require('../www/facade-studio'),C=require('../www/classic180'),X=require('../www/crossing179'),B=require('../www/fronts178');
let count=0;
function verify(plan,id){
 const src=JSON.stringify(plan),q=A.prepare(plan,id);
 assert.equal(JSON.stringify(plan),src);
 assert.equal(q.source,src);assert(q.changed);
 assert(U.valid(q.plan));assert.deepEqual(q.plan.rooms,plan.rooms);
 assert.deepEqual(q.plan.stair,plan.stair);
 assert.deepEqual(F.boundary(q.plan),F.boundary(plan));
 const fs=[plan,...plan.levels||[]],qs=[q.plan,...q.plan.levels||[]];
 for(const [i,f] of qs.entries()){
  assert.equal(f.openings.length,fs[i].openings.length);
  assert.deepEqual(f.stair,fs[i].stair);
  for(const [j,o] of f.openings.entries()){
   const old=fs[i].openings[j];
   assert(o.kind===old.kind&&o.size>=old.size&&o.height>=old.height);
   if(old.axis==='v'||!i&&old.kind==='door')assert.deepEqual(o,old)
  }
  for(const b of f.balconies||[]){
   assert(b.y>=0&&b.x>=0&&b.x+b.w<=plan.config.width);
   assert(f.openings.some(o=>o.balconyAccess&&o.at===b.y+b.h&&o.start>=b.x&&o.start+o.size<=b.x+b.w))
  }
 }
 return q.plan
}
for(const width of [500,600,750,900,1000,1200])for(const floors of [1,2,3])for(const side of ['left','right']){
 const plan=I.generate({width,length:2000,floors,beds:width<700?1:2,garage:width>=700},'balanced',side).plans[0];
 for(const s of V.styles){
  const q=verify(plan,s.ref);
  assert.equal(A.prepare(q,s.ref).changed,false);
  const views=L.alternatives(q,s.id,'both',{axisMode:'fit'},181);
  for(const g of views){
   assert(g.v9.audit.ok);assert.deepEqual(g.levels,F.model(q).levels);
   assert(g.balconyParts.every(e=>[e.x,e.y,e.z,e.w,e.d,e.h].every(Number.isFinite)));
   if(s.ref==='7454'&&floors>1){
    const y=k=>g.balconyParts.find(e=>e.kind==='ref7454-'+k)?.y;
    assert(y('frame')<y('frame-left')&&y('frame-left')<y('crown'));
    if(width===750&&floors===2&&g.v9.variant===0){
     assert(g.balconyParts.some(t=>t.kind==='ref7454-screen-fin'));
     assert(g.levels[1].openings.filter(o=>o.kind==='window').every(o=>o.w>100&&o.height>200));
     assert(S.render(q,g,'center',360).maps.beauty.length>0)
    }
   }
   count++
  }
 }
 if(width===1000&&floors===2){
  const keep=A.prepare(plan,'7454',{advance:false});
  for(const r of plan.levels[0].rooms.filter(t=>t.kind!=='front'))assert.deepEqual(keep.plan.levels[0].rooms.find(t=>t.id===r.id),r);
  for(const [id,build,n] of [['classic',C.build,6],['cross',X.build,6],['basic',(p,i)=>B.build(p,'7454',i),3]]){
   const q=verify(plan,id);
   for(let i=0;i<n;i++){
    const g=build(q,i);
    assert.deepEqual(g.levels.map(l=>l.openings),F.model(q).levels.map(l=>l.openings))
   }
  }
 }
}
assert.equal(count,2160);console.log(count,'adaptive modern elevations plus 30 classic, crossing and basic designs verified');

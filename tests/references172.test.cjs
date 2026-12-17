const R=require('../www/references172'),A=require('../www/axis171'),I=require('../www/iraqi'),C=require('../www/facade-composer-v8'),V=require('../www/facade-v9'),L=require('../www/layers169'),assert=require('node:assert/strict');
assert.equal(Object.keys(R.designs).length,19);
let count=0;
for(let floors of [2,3]){
 const plan=I.generate({width:1000,length:2000,floors,beds:2,garage:true},'balanced','right').plans[0],source=JSON.stringify(plan);
 for(const mode of ['locked','match','free']){
  const unique=new Set();
  for(const s of V.styles){
   const q=V.prepare(plan,s.id,'reference',false,'locked',true);
   if(mode==='match'){
    q.plan=JSON.parse(JSON.stringify(q.plan));A.advance(q,R.limits[s.ref]);A.widen(q,R.limits[s.ref]);
    assert(q.changed);assert.deepEqual(q.plan.rooms,plan.rooms);assert.deepEqual(q.plan.openings,plan.openings);
    for(const [i,f] of q.plan.levels.entries()){
     assert.equal(f.openings.length,plan.levels[i].openings.length);
     assert.deepEqual(f.balconies,plan.levels[i].balconies)
    }
   }else assert.equal(JSON.stringify(q.plan),source);
   const g=L.alternatives(q.plan,s.id,q.want,{axisMode:mode},172);
   assert.equal(g.length,3);
   for(const t of g){
    assert.equal(t.optimization.engine,'V11');assert(t.v9.audit.ok);assert.equal(t.referenceId,s.ref);
    assert(Object.values(t.optimization.checks).every(Boolean),s.ref+' '+mode);
    assert.deepEqual(t.levels,C.context(q.plan).m.levels);
    unique.add(JSON.stringify(t.spec169.blocks.map(b=>[b.x,b.y,b.z,b.w,b.d,b.h])));
    count++
   }
   assert.equal(JSON.stringify(plan),source)
  }
  assert.equal(unique.size,60)
 }
}
console.log(count,'V11 designs passed across all modes, with unchanged source plans')

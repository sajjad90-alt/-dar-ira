const assert=require('node:assert/strict'),A=require('../www/axis171'),V=require('../www/facade-v9'),I=require('../www/iraqi'),L=require('../www/layers169'),C=require('../www/facade-composer-v8');
let count=0;
for(const floors of [2,3]){
 const p=I.generate({width:1000,length:2000,beds:2,garage:true,floors},'balanced','right').plans[0],source=JSON.stringify(p);
 for(const mode of ['locked','match','free']){
  const q=V.prepare(p,'v9-7461','reference',false,'locked',true);
  q.plan=JSON.parse(JSON.stringify(q.plan));
  if(mode==='match'){A.advance(q);A.widen(q);assert(q.changed);assert.equal(q.plan.rooms.length,p.rooms.length);assert.deepEqual(q.plan.rooms,p.rooms);assert.deepEqual(q.plan.openings,p.openings);
   for(const [i,f] of q.plan.levels.entries()){
    assert.equal(f.openings.length,p.levels[i].openings.length);
    for(const o of f.openings)for(const id of [o.a,o.b])if(p.levels[i].rooms.some(r=>r.id===id))assert(f.rooms.some(r=>r.id===id));
    const s=f.rooms.find(r=>r.id==='kit');assert.equal(s.y,190+90*i);
    for(const r of f.rooms)if(r!==s)assert(!(s.x<r.x+r.w&&r.x<s.x+s.w&&s.y<r.y+r.h&&r.y<s.y+s.h))
   }
  }else assert.deepEqual(q.plan,p);
  for(const g of L.alternatives(q.plan,'v9-7461',q.want,{axisMode:mode},171)){
   assert(g.v9.audit.ok);assert.equal(g.optimization.engine,'V11');assert(Object.values(g.optimization.checks).every(Boolean));assert.equal(g.levels.length,floors);
   assert(g.balconyParts.some(t=>t.kind==='axis-wood'&&t.material==='wood'));
   assert(!g.balconyParts.some(t=>t.kind==='v8-screen-fin'||t.kind==='transparent-guard'));count++
  }
  assert.equal(JSON.stringify(p),source)
 }
}
console.log(count,'V11 designs checked');

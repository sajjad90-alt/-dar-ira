'use strict';
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
const plan=E.generate({width:1100,length:1100,floors:2,beds:1,garage:false}).plans[0];
const run=(extra=0,config={})=>S.calculate(plan,{soil:150,extra,...config});
for(const slab of [0,180,200]){
 for(const extra of [0,5,11,80]){
  const a=run(extra,{slab});
  assert.equal(a.roofH,200);
  assert(a.panels.every(p=>p.h===a.roofH));
  assert(a.deflectionReview&&a.minH===247.5);
  if(extra===80){assert(!a.common.slab);assert(a.issues.some(x=>x.includes('القص')))}
 }
}
assert.equal(run().roofH,200);
assert(run(5,{damage:0}).common.slab.pitch<run(0,{damage:0}).common.slab.pitch);
// 1.9.7: demand comes from the continuous deck with pattern loading, not from a simple
// strip floor, so Ø12 now holds to a higher load. The diameter fallback moves from 11 to 14 kPa.
assert.equal(run(11).common.slab.bar,12);
assert.equal(run(14).common.slab.bar,16);
assert(!run(14,{bar:12}).common.slab);
assert(run(14,{bar:12,slabAuto:1}).common.slab);
assert.throws(()=>run(0,{slab:250}));
console.log('193 fixed depth, spacing, diameter fallback, shear and service flags OK');

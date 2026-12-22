'use strict';
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
const left=S.locate(125,11000,250,1200),right=S.locate(10875,11000,250,1200);
assert.deepEqual([left.from,left.left,left.right],[0,0,950]);
assert.deepEqual([right.to,right.right,right.left],[11000,0,950]);
assert.equal(S.locate(600,1000,250,1200),null);
assert.equal(S.locate(3000,11000,250,1200).offset,0);
for(const dx of [0,100,200,475,-475]){
 const p=S.contact(120,1200,dx,0);
 assert(Math.abs((p.min+p.max)/2*p.active-120)<1e-7);
 if(Math.abs(dx)===475){assert(!p.full);assert.equal(p.min,0);assert(Math.abs(p.max-640)<1e-6)}
 if(dx===0)assert.equal(p.max,100);
}
assert.equal(S.strength(10,5),20);
const s=S.beam(S.defaults,250,300,2,20,5);
assert.deepEqual([s.sw,s.sh],[170,220]);assert(s.phiM>=s.M);
assert(!S.beam(S.defaults,250,300,9,200,5));
const q=S.footing(S.defaults,250,100,20);
assert(!q);
assert.equal(S.loads([],S.defaults,true,25,200).D,5);
for(const n of [1,2,3]){
 const p=E.generate({width:1100,length:1100,garage:false,beds:1,floors:n}).plans[0];
 const orig=JSON.stringify(p);
 const a=S.calculate(p,{soil:150}),b=S.calculate(p,{soil:150/9.80665,unit:9.80665});
 assert.equal(a.bh,n===1?300:400); // 5.20 m stair trimmer exceeds 16 x 300 mm
 if(n===2)assert(a.issues.some(s=>s.includes("زاد ارتفاع")));
 assert(a.walls.some(w=>w.edge));assert(a.walls.some(w=>!w.edge&&w.foot));
 for(const [i,w] of a.walls.entries()){
  if(!w.foot)continue;
  assert.equal(w.foot.B,b.walls[i].foot.B);
  assert(w.location.from>=0&&w.location.to<=11000);
  if(w.edge){assert(w.pressure.max>=w.foot.q-1e-6);assert(!w.foot.bar)}
  else {assert(w.foot.phiM>=w.foot.M);assert(w.foot.phiV>=w.foot.V)}
 }
 assert(a.panels.every(r=>r.L===2));
 const more=S.calculate(p,{soil:150,people:400});
 assert(more.walls[0].D+more.walls[0].L>a.walls[0].D+a.walls[0].L);
 assert.equal(JSON.stringify(p),orig);
}
console.log('188: boundary placement, pressure equilibrium, gravity loads, steel checks and 1–3 storeys OK');

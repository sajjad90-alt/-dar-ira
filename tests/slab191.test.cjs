'use strict';
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
const r={x:0,y:0,w:400,h:500};
const trial=(U,options={})=>S.slab({...S.defaults,slab:200,live:(U-6)/1.6,...options},[],r,false);
const a=trial(40),b=trial(41),fixed=trial(41,{bar:12}),auto=trial(41,{bar:12,slabAuto:1});
assert.equal(a.main.pitch,75);assert.equal(a.main.bar,12);
assert.equal(b.main.bar,16);assert.equal(b.h,200);assert(!fixed.main);assert.equal(auto.main.bar,16);
assert(a.main.steel>=a.main.req&&b.main.phiM>=b.main.M);
assert.match(trial(90).reason,/القص/);
assert.match(trial(20,{slab:180}).reason,/L\/20/);
const p=E.generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0];
const w=S.calculate(p,{soil:150,slab:180}).walls[0];
assert(w.foot&&w.blockers.length===0); // 192 treats requested thickness as a minimum.
const changed=S.calculate(p,{soil:150}).walls.find(v=>w.axis===v.axis&&w.at===v.at&&w.lo===v.lo&&w.hi===v.hi);
assert(changed.foot&&changed.D===w.D);
console.log('191 OK');

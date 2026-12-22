'use strict';
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
const p=E.generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0];
const a=S.calculate(p,{soil:150,bh:400}),d=a.decks[0];
const [main,side]=d.trimmers;
assert.equal(main.axis,'x');
assert(main.lo<d.st.y&&main.hi>d.st.y+d.st.h);
assert.equal(side.lo,main.at);
assert.equal(side.at,d.st.y);
assert(!a.walls.some(w=>w.axis===main.axis&&w.at===main.at&&w.lo<main.hi&&w.hi>main.lo));
assert(main.pos>0&&main.neg>0&&main.V>0&&main.beam.phiM>=Math.max(main.pos,main.neg));
assert(d.grossMM>0&&d.sides.every(s=>s.supported||s.framed));
for(const v of a.decks) for(const k of [0,1])assert(Math.abs(v.transferred[k]-v.total[k])<1e-5);
const base=d.area*d.D+d.balconies.reduce((sum,b)=>sum+b.w/100*a.c.edgeLoad,0);
assert(Math.abs(d.total[0]-base-(main.clear+side.clear)*.25*.4*25)<.0001);
const fixed=S.calculate(p,{soil:150,bh:300});
assert.equal(fixed.bh,300);
assert(!fixed.frames[0].beam);
const alt=S.calculate(p,{soil:150,bh:400,envelope:1});
for(const w of a.walls){
 const other=alt.walls.find(z=>z.axis===w.axis&&z.at===w.at&&z.lo===w.lo);
 assert.equal(w.D,other.D);
 assert.equal(w.L,other.L);
}
console.log('195: trimmer connectivity, forces, weight, equilibrium, independent envelope OK');

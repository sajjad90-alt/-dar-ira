'use strict';
const assert=require('node:assert/strict'),G=require('../www/deck194'),S=require('../www/structure188'),E=require('../www/engine');
for(const n of [1,2]){
 const cells=[],supports=[];
 for(let j=0;j<n*16;j++)cells.push({x:j*25,y:0,w:25,h:100});
 for(let j=0;j<=n;j++)supports.push({axis:'x',at:j*400,lo:0,hi:100,t:25});
 const a=G.analyse({cells,supports,balconies:[],X:[],Y:[]},10,0,0,0);
 assert(Math.abs(a.sum[0]-40*n)<1e-6);
 if(n===1){assert(Math.abs(a.pos-28)<.01&&a.neg<.01)}
 else{
  assert(Math.abs(a.neg-28)<.1&&Math.abs(supports[1].dead-50)<.05);
  assert(a.tension.x.every(z=>z.length>0));
 }
}
const p=E.generate({width:1100,length:1100,floors:2,beds:1,garage:false}).plans[0];
const result=S.calculate(p,{soil:150}),[d,upper]=result.decks;
assert.equal(d.balconies.length,1);assert(!upper.balconies.length);
assert(d.sides.some(t=>t.supported&&t.axis==='x')&&d.sides.some(t=>t.supported&&t.axis==='y'));
assert(d.sides.some(t=>!t.supported));
assert(!d.cells.some(t=>t.x>=d.st.x&&t.x<d.st.x+d.st.w&&t.y>=d.st.y&&t.y<d.st.y+d.st.h));
assert(d.sum.every((v,i)=>Math.abs(d.total[i]-v)<1e-5));
assert(result.common.slab&&result.common.slab.used===2);
const more=S.calculate(p,{soil:150,edgeLoad:4}).decks[0];
assert(more.balconies[0].M>d.balconies[0].M);
assert(Math.abs(more.sum[0]-d.sum[0]-3*d.balconies[0].w/100)<1e-5);
console.log('194: continuous deck equilibrium, moment signs, stair supports and balcony transfer OK');

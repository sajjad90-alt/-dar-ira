const E=require('../www/engine'),V=require('../www/facade-v9'),L=require('../www/layers169'),assert=require('node:assert/strict');
let n=0;
for(let width of [750,1000])for(let floors of [1,2,3]){
 let p=E.generate({width,length:2000,floors,beds:width===1000?2:1,garage:true}).plans[0],before=JSON.stringify(p);
 for(const s of V.styles){
 let q=V.prepare(p,s.id,'reference',false,'all',true),a=L.alternatives(q.plan,s.id,q.want,{},169);
 assert.equal(a.length,3);assert.equal(new Set(a.map(g=>JSON.stringify(g.spec169.blocks.map(b=>[b.x,b.y,b.z,b.w,b.d,b.h])))).size,3);
 for(let g of a){assert(g.v9.audit.ok);assert.equal(g.spec169.floors,floors);assert(g.spec169.blocks.every(b=>b.w>0&&b.h>0&&b.d>0));n++}
 assert.equal(JSON.stringify(p),before);
 }
}
console.log(n,'layered facade designs passed');

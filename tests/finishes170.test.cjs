const assert=require('node:assert/strict'),D=require('../www/project156'),E=require('../www/engine'),L=require('../www/layers169'),M=require('../www/materials170'),V=require('../www/facade-v9');
const p=E.generate({width:750,length:2000,floors:2,beds:1,garage:true}).plans[0];
const dims=g=>D.catalog(g).list.map(({code,x,y,z,w,d,h})=>[code,x,y,z,w,d,h]);
let count=0;
for(const s of V.styles)for(const g of L.alternatives(p,s.id,'both',{},169)){
 const before=JSON.stringify(g),t=M.targets(g).find(t=>t.code&&t.material!=='wood');
 const q=M.replace(g,t.material,'wood','piece-'+t.code);
 assert.equal(q.finishChanges[0].count,1);assert.deepEqual(dims(q),dims(g));assert.equal(JSON.stringify(g),before);
 assert.equal(q.spec169.blocks.find(b=>b.id===t.obj.id).material,'wood');
 const all=M.replace(g,'white','brick');
 assert(!M.targets(all).find(t=>t.material==='white'));assert.deepEqual(g.levels,all.levels);
 assert.deepEqual(all.balconyParts.filter(x=>x.material==='glass'),g.balconyParts.filter(x=>x.material==='glass'));
 count++
}
console.log(count,'finish substitution checks passed')

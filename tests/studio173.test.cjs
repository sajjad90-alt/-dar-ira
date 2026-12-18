const A=require('node:assert/strict'),E=require('../www/studio173'),I=require('../www/iraqi'),F=require('../www/facade-details'),S=require('../www/facade-studio'),V=require('../www/facade-v9'),L=require('../www/layers169'),M=require('../www/materials170'),D=require('../www/project156');
const p=I.generate({width:1000,length:2000,floors:2,beds:2,garage:true},'balanced','right').plans[0],src=JSON.stringify(p);
let total=0;
for(const shape of [0,1,2,3]){
 const q=E.modify(p,E.fronts(p).find(t=>t.b==='rec').code,shape,shape?0:15,35).plan;
 A.deepEqual(F.boundary(q),F.boundary(p));A.deepEqual(q.levels,p.levels);A.equal(q.openings.length,p.openings.length);
 const os=F.model(q).levels[0].openings.filter(o=>o.room==='rec');
 A.equal(os.find(o=>o.kind==='door').y,shape?225:210);A.equal(os.find(o=>o.kind==='window').y,[210,190,190,260][shape]);
 const g=E.dress(q,L.alternatives(q,'v9-7452','both',{},173)[0]);
 if(shape===2)A(g.balconyParts.some(t=>t.shape==='cheek173'));
 A(D.catalog(g).list.every(t=>Number.isFinite(t.datum.out)));S.render(q,g,'front',220)
}
const w=E.fronts(p).find(t=>t.b==='kit'),k=E.modify(p,w.code,0,10,25).plan;
A.deepEqual(F.boundary(k),F.boundary(p));A.throws(()=>E.modify(p,'invalid',0,10,25));
for(const s of V.styles)for(const g of L.alternatives(p,s.id,'both',{},173)){
 for(const style of [1,2,3,4]){
  const h=E.detail(g,style,25,.4);A(h.balconyParts.some(t=>t.detail173));
  const q=M.replace(h,h.finishes.main,'ornament__933322'),c=D.catalog(q);
  A(c.list.every(t=>Number.isFinite(t.datum.x+t.datum.z+t.datum.out)));
  A.deepEqual(g.levels,q.levels);A(!/NaN|undefined|Infinity/.test(D.pair(c,c.list.at(-1))));
  A(S.scene(p,q).triangles.some(t=>t.m==='ornament__933322'));total++
 }
}
A.equal(JSON.stringify(p),src);console.log('V173 front edits, locked fence, geometry and finishes',total)

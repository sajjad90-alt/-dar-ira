const A=require('node:assert/strict'),D=require('../www/project156'),E=require('../www/engine'),V=require('../www/facade-v9'),W=require('../www/facade-wall154'),I=require('../www/iraqi'),L=require('../www/iraq-library'),R=require('../www/iraq-cases');
A.deepEqual([0,25,26,51,52,701,702].map(D.code),['A','Z','AA','AZ','BA','ZZ','AAA']);
A.equal(R.length,new Set(R.map(t=>t.hash)).size);A(L.recipes.length>1500);
let total=0,panels=0,variants=0,all=new Set();
for(const row of L.recipes){
 const [width,length,beds,garage,compact,mirror,setback,car,bdepth,kdepth,extraDepth,band,sidepass,kset,court,recExtra,recDepth,rw,recY,bh]=row;
 const p=E.candidate166(E.normalize({width,length,beds,garage:!!garage,compact:!!compact}),{id:'test',shortBand:!!rw,mirror:!!mirror,setback,car,bdepth,kdepth,extraDepth,band,sidepass:!!sidepass,kset,court,recExtra,recDepth,rw,recY,bh});
 A(E.validate(p).ok);all.add(JSON.stringify([width,length,p.rooms]));
}
A.equal(all.size,L.recipes.length);
for(const [width,length,beds,garage,floors] of [[500,1000,0,false,2],[500,2000,1,false,2],[600,2500,1,false,2],[750,2000,1,true,2],[1000,2000,2,true,2],[1200,2500,3,true,1],[750,2000,1,true,3]]){
 for(const mode of Object.keys(I.methods)){
 const c={width,length,beds,garage,floors},r=I.generate(c,mode);A(r.plans.length,JSON.stringify(c));
 for(const p of r.plans){A(E.validate(p).ok);A.equal(p.levels?.length||0,floors-1);A.equal(p.config.beds,beds);A.equal(p.config.garage,garage);A.equal(p.config.width,width);A.equal(p.config.length,length);variants++}
 }
}
for(const floors of [1,2,3]){
 let p=E.generate({width:750,length:2000,beds:1,garage:true,floors}).plans[0];
 for(const g of [...V.styles.flatMap(s=>V.alternatives(p,s.id)),W.build(W.prepare(p).plan,'template-HYBRID',0)]){
 const c=D.catalog(g),docs=D.sheets(g);A.equal(c.list.length,new Set(c.list.map(t=>t.code)).size);A.equal(docs.length,Math.ceil(c.list.length/3));
 for(const doc of docs)A(!/NaN|undefined|Infinity|<table|ID \/ TYPE/.test(doc.svg));
 for(const [i,a] of c.list.entries()){
  const svg=docs[Math.floor(i/3)].svg;A(svg.includes('data-code="'+a.code+'"'));A(svg.includes(a.code+'   مسقط علوي'));A(svg.includes(a.code+'   واجهة أمامية'));
  if(!a.base){const b=D.bounds(a.e);A.equal(a.w,b[0][1]-b[0][0]);A.equal(a.d,b[1][1]-b[1][0]);A.equal(a.h,b[2][1]-b[2][0])}
  total++
 }
 panels++
 }
}
console.log({verifiedLibrary:all.size,variants,panels,pieces:total});

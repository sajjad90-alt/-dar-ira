const A=require('node:assert/strict'),K=require('../www/model177'),F=require('../www/formats177'),I=require('../www/iraqi'),L=require('../www/layers169'),D=require('../www/project156');
for(let floors of [1,2,3]){
 const plans=I.generate({width:1000,length:2000,garage:true,floors,beds:2},'balanced','right').plans,p=plans[0],g=L.alternatives(p,'v9-7452','both',{},174)[0],src=JSON.stringify([p,g]);
 const model=K.model(p,g),ranked=K.rank([...plans,...plans]);
 A.equal(model.levels.length,floors);A(ranked.length<=plans.length&&ranked.length>0);
 A(ranked.every(t=>Number.isFinite(t.score.total)));
 A.equal(K.review(model).axes.length,floors);
 A(K.quantities(model).every(r=>Number.isFinite(r[2])&&r[2]>=0));
 let ifc=F.ifc(model);A.equal(ifc.split('IFCBUILDINGSTOREY(').length-1,floors);A(!/\b(?:NaN|undefined)\b/.test(ifc));
 A(F.dxf(model).includes('ENDSEC'));A(F.xlsx(K.quantities(model)).size>1000);
 A.equal(src,JSON.stringify([p,g]));
}
const b=D.bounds({x:50,y:5,z:100,w:30,h:60,d:40,angle177:90});A(Math.abs(b[0][1]-b[0][0]-60)<.01);
console.log('177 geometry, ranking, quantities and exports passed');

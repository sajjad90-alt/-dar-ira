const assert=require('node:assert/strict'),F=require('../www/fronts178'),D=require('../www/project156'),I=require('../www/iraqi'),S=require('../www/facade-studio'),K=require('../www/model177');
const b=(x,z,w,h,y=12,kind='frame')=>({x,z,w,h,y,d:25,kind});
const list=parts=>D.catalog({width:1000,levels:[{index:0,z:0,strips:[],openings:[]}],floorHeight:324,balconyParts:parts}).list;
assert.equal(list([b(0,0,10,10),b(10,10,10,10),b(24,10,10,10)]).length,3);
assert.equal(list([b(0,0,10,10),b(20,0,10,10),b(10,0,10,10)]).length,1);
assert.equal(list([b(0,0,10,10),b(10,0,10,10,12,'fin'),b(0,10,10,10,13)]).length,3);
let count=0;
for(const width of [500,750,1000])for(const floors of [1,2,3]){
 const p=I.generate({width,length:2000,floors,beds:width<700?1:2,garage:width>=700},'balanced','right').plans[0];
 if(!p)continue;
 const original=JSON.stringify(p);
 for(let i=0;i<3;i++){
  const g=F.build(p,'7452',i),c=D.catalog(g);
  assert.equal(JSON.stringify(p),original);
  assert(g.levels.every(f=>f.strips.every(r=>r.thickness===25)));
  assert(g.balconyParts.every(e=>!e.core178||(e.lateral178?e.w:e.d)===25));
  assert(c.list.every(a=>!a.e.aux178));
  assert.equal(c.list.flatMap(a=>a.openings).length,g.levels.flatMap(f=>f.openings).length);
  for(const e of g.balconyParts.filter(e=>e.core178||e.kind==='slat178')){
   for(const o of g.levels.flatMap(f=>f.openings)){
    if(o.y>=e.y&&o.x<e.x+e.w&&o.x+o.w>e.x&&o.z<e.z+e.h&&o.z+o.height>e.z)throw Error(JSON.stringify([width,floors,e,o]))
   }
  }
  assert(D.pages175(g).every(a=>!/NaN|undefined/.test(a.svg)));
  assert(K.quantities(K.model(p,g)).every(r=>Number.isFinite(r[2])));
  if(i===0)assert(S.render(p,g,'center',300).maps.beauty.length);
  count++;
 }
}
assert(count===27);console.log(count,'facades OK');

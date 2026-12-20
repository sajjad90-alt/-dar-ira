const assert=require('node:assert/strict'),F=require('../www/crossing179'),D=require('../www/project156'),I=require('../www/iraqi'),S=require('../www/facade-studio'),K=require('../www/model177');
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
 let draft={plan:p,notes:[]};F.extend(draft,50);for(let i=0;i<6;i++){
  const g=F.build(draft.plan,i),c=D.catalog(g);
  assert.equal(JSON.stringify(p),original);
  assert(g.levels.every(f=>f.strips.every(r=>r.thickness===25)));
  assert(g.balconyParts.every(e=>!e.core178||(e.lateral178?e.w:e.d)===25));
  assert(c.list.every(a=>!a.e.aux178));
  assert.equal(c.list.flatMap(a=>a.openings).length,g.levels.flatMap(f=>f.openings).length);
  for(const e of g.balconyParts.filter(e=>e.core178||e.kind.startsWith("fin"))){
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
assert(count===54);console.log(count,'facades OK');
const plan=I.generate({width:1000,length:2000,floors:2,beds:2,garage:true},'balanced','right').plans[0];
const draft={plan,notes:[]},before=plan.levels[0].balconies[0];
F.extend(draft,50);
const after=draft.plan.levels[0].balconies[0];
assert(draft.changed&&after.h===before.h+50&&after.y===before.y-50);
const positions=[5,95].map(pos=>F.build(draft.plan,0,pos,50));
assert(positions[0].cross179[0].inner.y<positions[1].cross179[0].inner.y);
for(const g of positions){
 const t=g.cross179[0],c=D.catalog(g);
 assert(t.inner.y>=after.y&&t.inner.y+25<=t.wall);
 assert(t.front<t.mid&&t.mid<t.wall);
 const frame=c.list.filter(a=>a.keys178.includes('cross1'));
 assert.equal(frame.length,1);
 assert(frame[0].w>after.w&&frame[0].edges.length>=8)
}
console.log('Balcony extension, wall travel and crossing contour OK')

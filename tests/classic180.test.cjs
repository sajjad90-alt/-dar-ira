const assert=require('node:assert/strict'),C=require('../www/classic180'),M=require('../www/multi180'),F=require('../www/fronts178'),D=require('../www/project156'),I=require('../www/iraqi'),S=require('../www/facade-studio');
let n=0;
for(const width of [500,750,1000])for(const floors of [1,2,3]){
 const p=I.generate({width,length:2000,floors,beds:width<700?1:2,garage:width>=700},'balanced','right').plans[0];
 const original=JSON.stringify(p);
 for(let i=0;i<6;i++){
  const g=C.build(p,i);
  assert.equal(JSON.stringify(p),original);
  assert(g.levels.every(f=>f.strips.every(r=>r.thickness===25)));
  assert.equal(D.catalog(g).list.flatMap(a=>a.openings).length,g.levels.flatMap(f=>f.openings).length);
  assert(D.pages175(g).every(a=>!/NaN|undefined/.test(a.svg)));
  const keys=new Set(['wall-0-0','frieze']),c=F.layer(7,'1346ff'),q=M.apply(g,keys,c);
  const originalRows=M.groups(g).rows;
  for(const [key,r] of M.groups(q).rows)r.objects.forEach(({e,field},j)=>assert.equal(e[field],keys.has(key)?c.material:originalRows.get(key).objects[j].e[field]));
  assert.notEqual(g.levels[0].strips[0].coat178.material,c.material);
  if(width===1000)assert(S.render(p,q,'center',320).maps.beauty.length);
  n++
 }
}
assert.equal(n,54);console.log(n,'classic facades and multi-selection OK')

const A=require('node:assert/strict'),V=require('../www/facade-v9'),E=require('../www/engine'),C=require('../www/facade-composer-v8'),S=require('../www/facade-studio'),G=require('../www/facade-glb-v4');
let count=0,curves=0,plans=0,fail=0;
for(const [width,length] of [[350,1600],[500,1500],[600,2000],[1200,2500],[2000,4000],[750,2000],[1000,2000],[1500,3000],[3000,5000]])for(const floors of [1,2,3]){
 const p=E.generate({width,length,beds:1,garage:width>=750,floors}).plans[0]||E.generate({width,length,beds:1,garage:false,floors}).plans[0]||E.generate({width,length,beds:0,compact:true,floors,garage:false}).plans[0];
 if(!p){console.log('No plan',width,floors);continue;}
 const snap=JSON.stringify(p);plans++;
 for(const s of V.styles)for(const scope of ['locked','openings','full']){
  try{
  const q=V.prepare(p,s.id,'reference',scope!=='locked',scope);
  A.equal(JSON.stringify(p),snap);if(scope==='locked')A.equal(JSON.stringify(q.plan),snap);
  const c=C.context(q.plan),gs=V.alternatives(q.plan,s.id,q.want);A.equal(gs.length,5);
  for(const g of gs){
    A.deepEqual(g.levels,c.m.levels);A(g.v9.audit.ok);A.equal(g.referenceSimilarity,null);count++;
    if(g.balconyParts.some(t=>t.cells))curves++;
    if(width===750&&scope==='locked'&&['7453','7460','7463'].includes(s.ref)){
      const sc=S.scene(q.plan,g);A(c.ops.every(o=>sc.openings.some(a=>a.x===o.x&&a.y===o.y&&a.z===o.z&&a.w===o.w)));
      A.equal(new DataView(G.exportGLB(q.plan,g).buffer).getUint32(0,true),0x46546c67)
    }
  }
  }catch(e){if(fail++<8)console.log(width,floors,s.id,scope,e.message)}
 }
}
console.log({plans,count,curves,fail});A(count>500&&curves>0&&!fail);

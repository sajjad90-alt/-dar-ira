/* v1.3.6: with garage + guest WC on the right the open side between the outer WC and the kitchen is closed by a 25 cm wall (gx) and exposed in the facade model as fence.sides. */
const A=require('node:assert/strict');const E=require('../www/engine.js');const P=require('../www/facade-details.js');let n=0;
for(const [w,l,fl] of [[1000,2000,2],[1000,2000,3],[1100,2200,2],[1200,2500,3]]){const r=E.generate({width:w,length:l,beds:2,garage:true,floors:fl});if(!r.plans||!r.plans.length)continue;
 for(const p of r.plans){const gx=p.rooms.find(x=>x.id==='gx'),guest=p.rooms.find(x=>x.kind==='guest'),fa=p.rooms.find(x=>x.id==='fa');if(!gx||!guest)continue;
  A.equal(gx.w,25);A.equal(gx.x+gx.w,guest.x,'wall touches the WC side');if(fa)A(Math.min(fa.w,fa.h)>=80,'passage stays >= 80');
  const m=P.model(p);A(m.fence.sides.some(s=>s.x===gx.x&&s.w===25),'wall in facade model');n++;}}
A(n>=2,'checked '+n);console.log(`PASS sidewall v136: ${n} plans have the closing wall between outer WC and kitchen, passage >= 80 cm, wall present in the facade model.`);

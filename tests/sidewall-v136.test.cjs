/* v1.3.6: the open yard between the outer WC and the kitchen is closed by plot-edge side walls (25 cm, 200 cm high) in the facade model; the plan itself is unchanged. */
const A=require('node:assert/strict');const E=require('../www/engine.js');const P=require('../www/facade-details.js');let n=0;
for(const [w,l,fl] of [[1000,2000,2],[1000,2000,3],[1100,2200,2],[1200,2500,3],[750,2000,3]]){const r=E.generate({width:w,length:l,beds:2,garage:true,floors:fl});if(!r.plans||!r.plans.length)continue;
 for(const p of r.plans){const m=P.model(p);A(Array.isArray(m.fence.sides));
  for(const s of m.fence.sides){A.equal(s.kind,'edge');A(s.x===0||s.x===m.width-25,'on plot edge');A.equal(s.w,25);A(s.h>0&&s.y>=0);}
  const guest=p.rooms.find(x=>x.kind==='guest'),fr=p.rooms.find(x=>x.id==='fr');
  if(guest&&fr&&fr.x+fr.w>=m.width-26)A(m.fence.sides.some(s=>s.x===m.width-25&&s.y<=fr.y&&s.y+s.h>=fr.y+fr.h),'wall beside the yard behind the WC');n++;}}
A(n>=3,'checked '+n);console.log(`PASS sidewall v136: ${n} plans, plot-edge walls close the yard beside the outer WC.`);

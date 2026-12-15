/* v1.3.5: Method-B dimension sheets come from the model, are well-formed, paired views, and never mutate the model. */
const A=require('node:assert/strict');const E=require('../www/engine.js');
const P=require('../www/facade-details.js');const PF=require('../www/facade-parametric.js');const D=require('../www/project156.js');
const pk=require('../www/ai-facade-packet.js');
const geomOf=p=>{const m=P.model(p);return PF.attach(m,PF.generate?PF.generate(m,1,0):undefined)||m;};
const lots=[[750,2000,1,true,3],[400,1500,1,false,2],[500,1500,1,false,2],[500,2000,1,false,2],[600,2500,2,false,2],[1000,2000,2,true,3],[1200,2500,2,true,3]];
let n=0,svgs=0;
for(const [width,length,beds,garage,floors] of lots){
  const r=E.generate({width,length,beds,garage,floors});if(!r.plans||!r.plans.length)continue;
  const p=r.plans[0];let g;try{g=global.DarGeom?DarGeom(p):null}catch(e){}
  const m=P.model(p);g=PF.attach?PF.attach(m,PF.generate(m,1,0)):m;
  const before=JSON.stringify(g);
  const sheets=D.sheets(g),txt=sheets.map(s=>s.svg);
  A.equal(JSON.stringify(g),before,'model mutated');
  A(sheets.length>=2);for(const s of sheets){A(/^<svg/.test(s.svg.trim()));A(!/undefined|NaN/.test(s.svg),'bad value in '+s.id);svgs++;}
  A(txt.every(l=>l.includes('واجهة أمامية')&&l.includes('مسقط علوي')));
  for(const lv of g.levels)for(const o of lv.openings)A(D.catalog(g).list.some(a=>a.w===o.w && a.x===o.x && a.y===o.y));
  n++;
}
A(n>=5,'lots tested '+n);
const pr=pk.editPrompt?pk.editPrompt(g_(),true):'';function g_(){const r=E.generate({width:750,length:2000,beds:1,garage:true,floors:3});const m=P.model(r.plans[0]);return PF.attach(m,PF.generate(m,1,0));}
const lines=pk.editPrompt(g_(),true);const t=lines.join('\n');
A(/SECOND ATTACHMENT/.test(t)&&/DEPTH DATA/.test(t));A(/SELF-CHECK/.test(lines[lines.length-1]));
A(!/SECOND ATTACHMENT/.test(pk.editPrompt(g_(),false).join('\n')));
console.log(`dims-v135: ${n} lots, ${svgs} sheets OK`);

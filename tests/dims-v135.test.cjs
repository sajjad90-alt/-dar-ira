/* v1.3.5: Method-B dimension sheets come from the model, are well-formed, ASCII text, and never mutate the model. */
const A=require('node:assert/strict');const E=require('../www/engine.js');
const P=require('../www/facade-details.js');const PF=require('../www/facade-parametric.js');const D=require('../www/facade-dims.js');
const pk=require('../www/ai-facade-packet.js');
const geomOf=p=>{const m=P.model(p);return PF.attach(m,PF.generate?PF.generate(m,1,0):undefined)||m;};
const lots=[[750,2000,1,true,3],[400,1500,1,false,2],[500,1500,1,false,2],[500,2000,1,false,2],[600,2500,2,false,2],[1000,2000,2,true,3],[1200,2500,2,true,3]];
let n=0,svgs=0;
for(const [width,length,beds,garage,floors] of lots){
  const r=E.generate({width,length,beds,garage,floors});if(!r.plans||!r.plans.length)continue;
  const p=r.plans[0];let g;try{g=global.DarGeom?DarGeom(p):null}catch(e){}
  const m=P.model(p);g=PF.attach?PF.attach(m,PF.generate(m,1,0)):m;
  const before=JSON.stringify(g);
  const sheets=D.sheets(g),txt=D.textLines(g);
  A.equal(JSON.stringify(g),before,'model mutated');
  A(sheets.length>=2);for(const s of sheets){A(/^<svg/.test(s.svg.trim()));A(!/undefined|NaN/.test(s.svg),'bad value in '+s.id);svgs++;}
  A(txt.every(l=>/^[\x20-\x7e]*$/.test(l)),'non-ASCII in text lines');
  A(txt.join('\n').includes('PROJECTING VOLUME'));
  g.levels.forEach((lv,i)=>{for(const o of lv.openings){A(txt.join('\n').includes(String(Math.round(o.w))),'opening size missing floor '+i);}});
  n++;
}
A(n>=5,'lots tested '+n);
const pr=pk.editPrompt?pk.editPrompt(g_(),true):'';function g_(){const r=E.generate({width:750,length:2000,beds:1,garage:true,floors:3});const m=P.model(r.plans[0]);return PF.attach(m,PF.generate(m,1,0));}
const lines=pk.editPrompt(g_(),true);const t=lines.join('\n');
A(/SECOND ATTACHMENT/.test(t)&&/DEPTH DATA/.test(t));A(/SELF-CHECK/.test(lines[lines.length-1]));
A(!/SECOND ATTACHMENT/.test(pk.editPrompt(g_(),false).join('\n')));
console.log(`dims-v135: ${n} lots, ${svgs} sheets OK`);

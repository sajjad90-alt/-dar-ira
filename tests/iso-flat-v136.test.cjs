/* v1.3.6: flat oblique map for AI texturing: valid XML, no text, car + open garage gate, steps visible, for many lots. */
const A=require('node:assert/strict');const E=require('../www/engine.js');const P=require('../www/facade-details.js');const PF=require('../www/facade-parametric.js');const I=require('../www/facade-iso.js');const pk=require('../www/ai-facade-packet.js');
const lots=[[750,2000,1,true,3],[400,1500,1,false,2],[500,1500,1,false,2],[600,2500,2,false,2],[1000,2000,2,true,3],[1200,2500,2,true,3]];let n=0;
for(const [width,length,beds,garage,floors] of lots){const r=E.generate({width,length,beds,garage,floors});if(!r.plans||!r.plans.length)continue;const p=r.plans[0],m=P.model(p),g=PF.attach(m,PF.generate(m,1,0)),before=JSON.stringify(g),st=PF.refStyle(width);
 const svg=pk.flatIsoSvg(p,g,{iso:I,main:st.main,accent:st.accent,gate:st.gate});
 A(/^<svg[^>]*viewBox="[^"]+"/.test(svg)&&svg.endsWith('</svg>'),'svg root');A(!/<text/.test(svg),'no text in map');A((svg.match(/<polygon/g)||[]).length>20,'enough polygons');
 A(!/NaN|undefined/.test(svg),'no NaN '+width+'x'+length);
 if((g.fence.gates||[]).some(x=>x.kind==='garage'))A(svg.includes('#C0392B'),'car drawn in garage lots');
 A.equal(JSON.stringify(g),before,'model not mutated');n++;}
A(n>=4);const pr=pk.isoPrompt({}).join('\n');A(/OPEN/.test(pr)&&/car/.test(pr)&&/^[\x20-\x7e\n]*$/.test(pr));
console.log(`PASS iso flat v136: ${n} lots, valid flat oblique maps with car, no text, model unchanged.`);

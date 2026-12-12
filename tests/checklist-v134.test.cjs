/* v1.3.4: facade checklist + correction prompt come from the model, list every opening/balcony exactly once, ban what is absent, never mutate the project. */
const A=require('node:assert/strict'),E=require('../www/engine'),F=require('../www/facade-details'),P=require('../www/facade-parametric'),T=require('../www/ai-facade-packet');
let n=0;
for(const [width,length,beds,garage,floors,compact] of [[400,1500,0,false,2,true],[500,1500,0,false,3,false],[600,2500,1,false,2,false],[750,2000,1,true,3,false],[1000,2000,2,true,2,false],[1200,2500,3,true,3,false]]){
  const r=E.generate({width,length,beds,garage,floors,compact});if(!r.plans.length)continue;const p=r.plans[0],b=F.model(p),g=P.attach(b,P.generate(b,1,0)),before=JSON.stringify([p,g]);
  const txt=T.checklistLines(g).join('\n');
  for(const [i,lv] of g.levels.entries()){
    const nw=lv.openings.filter(o=>o.kind==='window').length,nd=lv.openings.length-nw;
    A(txt.includes(`FLOOR ${i}: ${nw} window(s), ${nd} door(s), ${(lv.balconies||[]).length} balcony(ies).`),`${width}x${length} floor ${i} counts`);
    for(const o of lv.openings)A(txt.includes(`X ${o.x}-${o.x+o.w} (`)&&txt.includes(`w ${o.w} h ${o.height} | sill Z+${o.z-lv.z}`),`opening ${o.x}/${o.w} listed`);
    for(const bal of lv.balconies||[])A(txt.includes(`BALCONY ${bal.id}: X ${bal.x}-${bal.x+bal.w}`)&&txt.includes(`projection ${bal.projection}`));
    A.equal(txt.includes(`NO balcony on floor ${i}`),!(lv.balconies||[]).length,'ban only where there is no balcony');
  }
  for(const m of ['new','locked']){const c=T.correction(p,g,m).join('\n');A(c.startsWith('CORRECTION REQUEST')&&c.includes('GLOBAL BANS')&&c.includes('FLOOR 0'));A.equal(c.includes('binding'),m==='locked');}
  A(T.prompt(p,g,'new',false).join(' ').includes('Facade checklist'));
  A.equal(JSON.stringify([p,g]),before,'must not mutate');n++;
}
// 7.5x20 regression values appear as positions and percentages
{const p=E.generate({width:750,length:2000,beds:1,garage:true,floors:3}).plans[0],b=F.model(p),g=P.attach(b,P.generate(b,1,0)),t=T.checklistLines(g).join('\n');
 for(const s of ['X 35-120 (4.7%-16.0% of frontage)','X 421-491','X 640-720','BALCONY','X 400-725','NO balcony on floor 0','NO balcony on floor 2'])A(t.includes(s),'7.5x20 missing '+s);}
A(n>=5);console.log(`PASS checklist v134: ${n} projects; every opening/balcony listed with X, %, size, sill; bans only on floors without a balcony; correction prompt; 7.5x20 values; no mutation.`);

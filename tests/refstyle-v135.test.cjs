/* v1.3.5: reference style is facade option 1, materials follow the frontage, nothing invalid, guest-WC back wall exists, dimension sheets use letters (no "?") and name materials. */
const A=require('node:assert/strict'),E=require('../www/engine'),F=require('../www/facade-details'),P=require('../www/facade-parametric'),D=require('../www/facade-dims');
A(/عراقي معاصر/.test(P.names[0]));
const cls=w=>P.refStyle(w).label;A.equal(cls(500),'S');A.equal(cls(750),'M');A.equal(cls(1000),'L');
let lots=0,els=0,backs=0,woodPanels=0;
for(const [w,l,gar] of [[500,2000,false],[600,2500,false],[750,2000,true],[750,2500,false],[1000,2000,false],[1200,2500,true]]){
 const r=E.generate({width:w,length:l,beds:1,garage:gar,floors:3});if(!r.plans.length)continue;const p=r.plans[0],m=F.model(p),items=P.generate(m,1,0,{});lots++;
 const R=P.refStyle(w),allowed=new Set([R.main,R.band,R.slat]);
 A(items.length>5,'enough elements '+w);
 for(const e of items){els++;A(allowed.has(e.material),`${w}: material ${e.material} not in the ${R.label} palette`);}
 for(const e of items)if(e.material==='wood'&&e.level>0)woodPanels++;
 A(items.every(e=>!P.validate(m,e,items)),'validated '+w);
 const g=P.attach(m,items);
 for(const lv of g.levels)for(const b of lv.back||[]){backs++;A(b.height>b.from&&b.w>0);}
 const svgs=D.sheets(g,{wall:[R.main,R.accent],variant:1});
 for(const s of svgs){A(!/>\?</.test(s.svg),'a "?" letter is still drawn in '+s.id);}
 const txt=D.textLines(g,{wall:[R.main,R.accent],variant:1}).join('\n');A(/[A-M] \(/.test(txt));A(!/material undefined/.test(txt));
 A(/[؀-ۿ]/.test(txt)===false,'text lines must stay ASCII');
}
A(lots>=4&&els>60&&woodPanels>0,`lots ${lots} els ${els} wood ${woodPanels}`);A(backs>0,'guest-WC back wall');
// every type has a letter and every material a name
for(const v of [1,2,3,4,5])for(const [w,l] of [[750,2000],[1000,2000]]){const r=E.generate({width:w,length:l,beds:1,garage:false,floors:3});if(!r.plans.length)continue;const m=F.model(r.plans[0]),g=P.attach(m,P.generate(m,v,0,{}));for(const s of D.sheets(g,{}))A(!/>\?</.test(s.svg),`v${v} ${w}: ? in ${s.id}`);}
console.log(`PASS refstyle v135: ${lots} lots, ${els} elements all valid and inside the frontage palette (S travertine+white, M travertine+grey granite bands, L marble+black granite), ${backs} back-wall segments above guest WCs, no "?" letters.`);

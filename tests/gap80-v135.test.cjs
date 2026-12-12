/* v1.3.5: no outdoor strip (front yard / side passage) between the boundary wall (inner face) and the nearest wall is narrower than 80 cm. */
const A=require('node:assert/strict'),E=require('../www/engine');
let plans=0,lots=0;
for(const [w,l] of [[350,1100],[400,1250],[400,1500],[450,1500],[500,1500],[500,2000],[500,2500],[600,2500],[600,3000],[650,1500],[700,1450],[750,2000],[750,2500],[800,2200],[1000,1500],[1000,2000],[1200,2500]])
 for(const compact of [false,true])for(const garage of [false,true])for(const beds of [0,1,2])for(const floors of [1,2]){
  let r;try{r=E.generate({width:w,length:l,beds,garage,floors,compact});}catch{continue;}
  if(!r.plans.length)continue;lots++;
  for(const p of r.plans){plans++;A.deepEqual(E.narrowGaps(p),[],`${w}x${l} ${p.variant}`);A(E.validate(p).ok);}
 }
A(plans>300,'plans checked '+plans);
// the rule itself: a 25 cm front yard after the boundary wall must be rejected
const p=E.generate({width:1000,length:2000,beds:1,garage:false,floors:1}).plans[0],q=JSON.parse(JSON.stringify(p));
const f=q.rooms.find(r=>r.id==='f1');A(f);const d=f.h-50;f.h=50;for(const r of q.rooms)if(r.y>=f.y+f.h+25&&r.kind!=='front')r.y-=d,r.h+=0;
A(E.narrowGaps({...q,rooms:[f]}).some(x=>x.id==='f1'&&x.min<80));
A.equal(E.MIN_GAP,80);
console.log(`PASS gap80 v135: ${plans} plans over ${lots} size/option combinations have no outdoor gap under 80 cm (25 cm fence/gate walls excluded); rule detects a 25 cm yard.`);

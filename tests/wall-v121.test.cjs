const assert=require('node:assert/strict'),E=require('../www/engine'),W=require('../www/wall-edit'),G=require('../www/orthogonal'),D=require('../www/design');
const by=(p,id)=>p.rooms.find(r=>r.id===id);
let total=0, skipped=0;
for(let floors of [1,2,3]){
 let p=E.generate({width:500,length:1500,beds:1,garage:false,compact:true,floors}).plans[0];assert(p);
 let ids=['v:bath:cR','v:p:bath','h:cR:kit','h:bath:kit','h:p:kit'];
 let q=W.apply(p,ids,{x:0,y:-45});assert(q.ok,q.message);
 let kit=by(q.plan,'kit'),old=by(p,'kit');assert.equal(kit.y,old.y-45);assert.equal(kit.h,old.h+45);assert(!kit.tiles,'no old perpendicular wall stubs');assert.equal(G.area(kit)-G.area(old),old.w*45);
 for(let u of q.plan.levels)assert.deepEqual(G.tiles(by(u,'kit')),G.tiles(kit));
 let r=W.apply(JSON.parse(JSON.stringify(q.plan)),ids,{x:0,y:45});assert(r.ok,r.message);assert.deepEqual(r.plan,p);assert.deepEqual(D.build(r.plan),D.build(p));total++;
 console.log('PASS screenshot 5×15, '+floors+' floors: continuous kitchen face, physical wall restored, full original plan and 3D equality');
}
for(let [width,length,compact,garage,beds] of [[400,1500,true,false,0],[500,2000,false,false,1],[750,2000,false,true,1],[1000,1500,true,false,1],[1200,2500,false,true,3]]){
 for(let floors of [1,2,3]){
 let p=E.generate({width,length,compact,garage,beds,floors}).plans[0];if(!p){skipped++;continue;}
 let groups=W.groups(p),candidates=groups.filter(g=>!g.virtual);let n=0;
 for(let g of candidates){let d={x:0,y:0};d[g.k]=5;let r=W.apply(p,[g.id],d);if(!r.ok){skipped++;continue;}if(!W.groups(r.plan).some(a=>a.id===g.id)){skipped++;continue;}
 let back=W.apply(r.plan,[g.id],{x:-d.x,y:-d.y});assert(back.ok,back.message);assert.deepEqual(back.plan,p);assert.deepEqual(D.build(back.plan),D.build(p));n++;total++;
 }
 assert(n>0);console.log(`PASS ${width/100}×${length/100}, ${floors} floors: ${n} accepted segment round trips`);
 }
}
console.log(`PASS ${total} round trips; ${skipped} unavailable or changed-selection cases excluded`);

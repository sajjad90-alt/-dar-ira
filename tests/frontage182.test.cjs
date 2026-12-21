'use strict';
const assert=require('node:assert/strict'),E=require('../www/engine'),I=require('../www/iraqi'),F=require('../www/facade-details');
const has=(p,a,b,k='door')=>p.openings.find(o=>o.kind===k&&[o.a,o.b].includes(a)&&[o.a,o.b].includes(b));
let checked=0;
function check(c,p,side){
 const label=JSON.stringify(c),room=id=>p.rooms.find(a=>a.id===id);
 const rec=room('rec'),kit=room('kit'),hall=room('hall'),entry=room('entry'),isEntry=c.width<=1250;
 const center=isEntry?entry:hall;
 assert(E.validate(p).ok,label);assert.equal(p.config.width,c.width);assert.equal(p.config.length,c.length);
 assert.equal(p.levels?.length||0,c.floors-1);
 assert.equal(p.rooms.filter(r=>r.kind==='bed').length,c.beds);
 assert.equal(p.rooms.some(r=>r.kind==='garage'),c.garage);
 assert.equal(!!entry,isEntry,label);
 if(side)assert.equal(rec.x<kit.x?'left':'right',side);
 const left=rec.x<kit.x?rec:kit,right=left===rec?kit:rec;
 assert.equal(left.x+left.w+p.config.inner,center.x);
 assert.equal(center.x+center.w+p.config.inner,right.x);
 const main=has(p,center.id,'family182'),outside=room('family182');
 assert(main&&main.axis==='h'&&main.at+main.gap===center.y&&outside.y===0,label);
 assert(has(p,center.id,'kit')&&has(p,'rec','f1')&&!has(p,'rec',center.id));
 if(isEntry){
  assert(hall.y===entry.y+entry.h+p.config.inner&&has(p,'entry','hall'));
  assert.equal(entry.name,'مدخل العائلة');
  const bad=structuredClone(p);bad.openings=bad.openings.filter(o=>![o.a,o.b].includes('entry')||![o.a,o.b].includes('hall'));
  assert(!E.validate(bad).ok);
 }else assert(has(p,'hall','family182','window'));
 const model=F.model(p),g=model.fence.gates.find(t=>t.kind==='pedestrian');
 assert(g.x<=main.start&&g.x+g.w>=main.start+main.size,label);
 assert.equal(model.fence.gates.some(t=>t.kind==='garage'),c.garage);
 assert(model.levels[0].openings.some(a=>a.kind==='door'&&a.room===center.id&&a.x===main.start),label);
 for(const level of p.levels||[])assert.equal(level.stair.x,p.stair.x);
 checked++
}
for(const width of [1100,1150,1200,1249,1250,1251,1300,1400,1500,1800,2000]){
 for(const garage of [false,true])for(const floors of [1,2,3]){
  const c={width,length:2000,floors,beds:3,garage};
  const result=E.generate(c);assert.equal(result.plans.length,5,JSON.stringify(c));
  for(const p of result.plans)check(c,p);
  for(const side of ['left','right']){
   const iq=I.generate(c,'balanced',side);assert.equal(iq.plans.length,5,JSON.stringify(c));
   for(const p of iq.plans)check(c,p,side);
  }
 }
}
for(const width of [1100,1250,1251,1350])for(const inner of [12,20,25,30])for(const beds of [0,1,2,3]){
 const c={width,inner,garage:beds>1,beds,floors:2,length:beds>1?2500:1500,compact:beds<=1};
 const result=E.generate(c);assert(result.plans.length,JSON.stringify(c));
 for(const p of result.plans)check(c,p)
}
for(const width of [750,1000,1099]){
  assert.equal(E.frontage.mode(width),null);
 const plans=E.generate({width,inner:20,length:2000,beds:width===750?1:2,garage:true}).plans;
 assert(plans.length&&plans.every(p=>!p.frontage182&&!p.rooms.some(r=>r.id==='family182')));
}
console.log(checked,'frontage plans checked, including entry, hall, gate, floors, garage and orientation');
for(const width of [1100,1250,1300,1500])for(const beds of [2,3])for(const gen of [E,I]){
 const plans=gen.generate({width,length:2000,beds,garage:true,floors:2}).plans;
 assert(plans.length);
 for(const p of plans)for(const f of [p,...p.levels]){
  assert(!f.rooms.some(r=>r.id==='p3'));
  const [a,b]=f.rooms.filter(r=>['b1','b2'].includes(r.id)).sort((a,b)=>a.x-b.x);
  assert.equal(a.w+b.w,width-75);
  assert.equal(a.x+a.w+25,b.x);
  assert(Math.abs(a.w-b.w)<=1);
  for(const r of [a,b]){
   assert(!r.tiles);
   assert.equal(has(f,'p',r.id).axis,'h');
   assert.equal(f.openings.filter(o=>o.kind==='door'&&[o.a,o.b].includes(r.id)).length,1);
  }
 }
}

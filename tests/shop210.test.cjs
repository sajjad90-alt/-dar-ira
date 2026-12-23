'use strict';
// 2.1.0: shop drawings. Tags tie the plans, the tables and the picked details together,
// nothing is drawn for an unverified member, and no file is issued while a check fails.
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine'),Shop=require('../www/shop210');
const BANNED=['خارج الحساب','غير محسوم','لم يتحقق','مستبعد','يُدقَّق','تقريب','افتراض','تجريبي'];
const tags=svg=>[...svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m=>m[1]);
const p=E.generate({width:1000,length:2000,garage:false,beds:2,floors:2}).plans[0];
const set=S.solve(p,{soilKind:1,eco:1,zoned:1,bar:12,prefer:1}).settings,a=S.calculate(p,set);
assert.equal(a.status.fail,0);
const M=Shop.model(p,a);
assert(M.ready&&!M.missing.length);
// Every wall has one tag, one verified footing type and a verified ring beam on each floor.
assert.equal(new Set(M.walls.map(w=>w.tag)).size,M.walls.length);assert.equal(M.walls.length,a.walls.length);
for(const w of M.walls){
 assert(w.type&&M.footTypes.includes(w.type));assert(w.strip&&w.strip.w>0&&w.strip.h>0);
 const src=a.walls.find(v=>v.axis===w.axis&&v.at===w.at&&v.lo===w.lo);
 const B=src.strap?.ok?src.strap.B:src.combined?.ok?src.combined.B:src.foot.B;
 assert.equal(w.type.B,B,'the tagged type has the width the engine designed for this wall');
 assert.equal(Math.round(10*(w.axis==='x'?w.strip.w:w.strip.h)),B);
 // Wall stays on its strip.
 assert(w.strip.left>=-1e-6&&w.strip.left+w.b<=B+1e-6);
 for(const r of w.rows)assert(r.type&&M.beamTypes.includes(r.type));
}
// Type tables repeat the engine schedule exactly.
const m=S.summary(a);
assert.equal(M.footTypes.length,m.unifiedFoot.kinds.reduce((t,k)=>t+k.classes.length,0));
assert.equal(M.beamTypes.length,m.beams.length);
for(const t of M.footTypes){const k=m.unifiedFoot.kinds.find(k=>k.kind===t.kind),c=k.classes.find(c=>c.B===t.B);assert.deepEqual([t.bottom,t.top,t.tie,t.tiePitch,t.bar],[c.bottom,c.top,c.tie,k.tiePitch,k.bar])}
// The same tag appears on the plan and in the table.
const key=Shop.keyPlan(M,0),foot=Shop.footPlan(M),doc=Shop.document(M);
for(const w of M.walls)if(w.rows.some(r=>r.i===0))assert(tags(key).includes(w.tag),'wall tag on the key plan');
for(const t of new Set(M.walls.map(w=>w.type.tag)))assert(tags(foot).includes(t),'footing tag '+t+' on the foundation plan');
for(const i of [0,1]){const svg=Shop.beamPlan(M,i);for(const t of new Set(M.walls.flatMap(w=>w.rows.filter(r=>r.i===i).map(r=>r.type.tag))))assert(tags(svg).includes(t))}
for(const dk of M.decks)for(const r of dk.local)assert(tags(Shop.slabPlan(M,dk.i,r.face)).includes(r.tag),'local zone tag on its own face');
for(const w of M.walls)assert(doc.includes('<td>'+w.tag+'</td>'));
for(const t of [...M.footTypes,...M.beamTypes])assert(doc.includes('<td>'+t.tag+'</td>'));
// Slab sheets state the designed steel.
const g=a.common.slab;
assert(doc.includes('Ø'+g.bar+' @ '+g.pitch+' mm')&&doc.includes('Ø'+g.top.bar+' @ '+g.top.pitch+' mm'));
// Reach written in a strip equals the designed reach.
const top=Shop.slabPlan(M,0,'top');
for(const r of g.tops.filter(r=>r.i===0&&r.reach))assert(tags(top).includes((r.reach/100).toFixed(2)));
// No note about excluded, assumed or unverified items anywhere in the file.
const text=doc.replace(/<[^>]+>/g,' ');
for(const wd of BANNED)assert(!text.includes(wd),'banned note • '+wd);
assert(doc.split('class="sheet"').length-1>=12);
assert(Shop.standalone(M).startsWith('<!doctype html><html lang="ar" dir="rtl">'));
// Picking any element gives a 3D detail with its own numbers.
const pick=k=>Shop.detail(M,k);
const w0=M.walls.find(w=>w.type.kind==='وسطي'),d0=pick('foot:'+w0.tag);
assert(d0.includes('<svg')&&d0.includes(w0.type.B/10+' سم')&&d0.includes(w0.type.bottom+'Ø'+w0.type.bar)&&d0.includes(w0.tag));
const d1=pick('beam:'+w0.tag+':0');assert(d1.includes('<svg')&&d1.includes(w0.rows.find(r=>r.i===0).type.tag));
assert(pick('wall:'+w0.tag).includes('الأساس')&&pick('wall:'+w0.tag).includes('الرباط'));
const h0=M.hung.find(t=>!t.arm);assert(pick('hung:'+h0.k).includes('<svg'));
assert(pick('strap').includes('<svg')&&pick('fence').includes('<svg'));
const f0=p.rooms.findIndex(r=>r.kind==='rec'),room=pick('room:0:'+f0);
assert((room.match(/<svg/g)||[]).length===2&&room.includes('الشبكة السفلية')&&room.includes('الحديد العلوي فوق الجدران'));
for(const r of M.decks[0].local)assert(pick('local:'+r.tag).includes('Ø'+r.bar+' @ '+r.pitch));
// A design with a failing check issues no file and says why in the app only.
const bad=S.calculate(p,{soilKind:1,eco:1,zoned:1,bar:12,prefer:1});
if(bad.status.fail){const B=Shop.model(p,bad);assert(!B.ready&&B.missing.length>0);assert.equal(Shop.document(B),'')}
// Missing soil data: no footings, so no file either.
const none=Shop.model(p,S.calculate(p,{...set,soilKind:0,soil:0}));assert(!none.ready);assert.equal(Shop.document(none),'');
// The two full meshes still draw when the project asks for them.
const full=S.calculate(p,{...S.solve(p,{soilKind:1,eco:1,bar:12,prefer:1}).settings}),F=Shop.model(p,full);
assert(F.ready&&F.decks[0].tops===null&&Shop.document(F).includes('الشبكة العلوية'));
console.log('210 shop drawings: '+M.walls.length+' wall tags, '+M.footTypes.length+' footing types, '+M.beamTypes.length+' beam types, '+(doc.split('class="sheet"').length-1)+' sheets OK');

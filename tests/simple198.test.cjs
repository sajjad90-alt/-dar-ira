'use strict';
// 1.9.8: minimum input, short schedule, ring beam along balcony sides, torsion excluded by owner.
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
assert.equal(S.VERSION,'2.2.0');assert.equal(S.defaults.brick,20);assert.equal(S.defaults.torsion,0);
assert.deepEqual(S.PRESUMED,{1:72,2:96,3:144}); // 1500, 2000 and 3000 psf
const p=E.generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0];
// No soil value at all: the soil class alone sizes the footings.
const clay=S.calculate(p,{soilKind:1}),sand=S.calculate(p,{soilKind:2});
assert.equal(clay.c.soil,72);assert(clay.c.soilAssumed);
assert(clay.checks.some(x=>x.id==='F-SOIL'&&x.status==='ok'&&x.note.includes('افتراضية')));
const widest=a=>Math.max(...a.walls.map(w=>w.foot?.B||0));
assert(widest(clay)>widest(sand));
// A value from a soil report always wins over the class.
const report=S.calculate(p,{soil:150,soilKind:1});assert.equal(report.c.soil,150);assert(!report.c.soilAssumed);
// Still no footing and "missing" when neither is given.
assert(S.calculate(p,{}).checks.some(x=>x.id==='F-SOIL'&&x.status==='missing'));
// Torsion is listed as excluded and never as a failed or passed check.
assert(clay.checks.some(x=>x.id==='B-TORS'&&x.status==='excluded'));
assert(!clay.checks.some(x=>x.id==='B-TORS'&&x.demand!==undefined));
for(const t of clay.frames)if(t.beam){assert(t.beam.detail.torsion.off);assert(t.beam.detail.torsion.pitch<=100);assert.equal(t.beam.detail.torsion.bars,4)}
assert(S.calculate(p,{soilKind:1,torsion:1}).checks.some(x=>x.id==='B-TORS'&&x.demand!==undefined));
// The ring beam continues along both sides of the balcony as a designed cantilever.
const d=clay.decks[0],arms=d.trimmers.filter(t=>t.arm);
assert.equal(d.balconies.length,1);assert.equal(arms.length,2);
for(const t of arms){assert(t.ends[0].wall);assert(t.beam&&t.beam.phiM>=Math.max(t.pos,t.neg));assert(t.hi>t.lo)}
for(const k of [0,1])assert(Math.abs(d.sum[k]-d.total[k])<1e-5);
// Short schedule: slab mesh, ring beams, footings with width and depth.
const fixed=S.solve(p,{soilKind:1}).result,m=S.summary(fixed);
assert.equal(m.slab.h,200);assert([12,16].includes(m.slab.bar));assert(m.slab.pitch>=75&&m.slab.pitch<=300);
assert(m.ring.bottom>=2&&m.ring.top>=2&&m.ring.stirrup>=70);
assert.equal(m.arms.length,2);assert(m.stair.length>=2&&m.stair.every(b=>!b.failed));
assert(m.footings.length>0&&m.footings.every(f=>f.kind==='غير محسوم'||(f.B>=450&&[300,400].includes(f.h)&&f.bar&&f.pitch)));
assert.equal(m.fail,fixed.status.fail);
// ---- 2.0.0 economy schedule: the heaviest member governs its own class only.
const A=b=>Math.PI*b*b/4,eco=S.solve(p,{soilKind:1,eco:1}).result,full=S.solve(p,{soilKind:1}).result,e=S.summary(eco);
assert.equal(eco.status.fail,0);
// Slab: base mesh from sagging moments, local top bars over every hogging peak above it.
const es=eco.common.slab,fs=full.common.slab;
assert(es.pitch>fs.pitch&&es.local.length>0);
for(const d of eco.decks){
 assert(es.phiM>=Math.max(d.env.x.pos,d.env.y.pos)-1e-9,'base mesh carries every sagging moment');
 for(const q of d.hot)if(q.neg>es.phiM){
  const r=es.local.find(r=>r.i===d.i&&r.axis===q.axis&&q.x>=r.x-1e-6&&q.x<=r.x+r.w+1e-6&&q.y>=r.y-1e-6&&q.y<=r.y+r.h+1e-6);
  assert(r&&r.phiM>=q.neg-1e-9,'every hogging peak above the mesh lies inside a strengthened strip');
 }
}
for(const x of eco.checks)if(x.id.startsWith('S-FLEX')||x.id==='S-CANT')assert.equal(x.status,'ok');
// Ring beams: a beam seated on a wall carries nominal steel, lintels and hanging beams their own.
const seated=e.beams.find(b=>b.kind.includes('جالس')),lintel=e.beams.find(b=>b.kind.includes('فتحة')),hung=e.beams.find(b=>b.kind.includes('معلّق'));
assert.deepEqual([seated.bottom,seated.top,seated.stirrup],[2,2,250]);
assert(lintel.stirrup<=seated.stirrup&&hung.side===4);
for(const w of eco.walls)for(const r of w.rows)if(r.beam){
 const k=r.clear||r.openings.length?lintel:seated;
 assert(k.bottom*A(k.bar)>=r.beam.count*A(r.beam.bar)-1e-9&&k.stirrup<=r.beam.pitch&&r.beam.phiM>=r.beam.M);
}
assert(eco.quantities.steel<.8*full.quantities.steel,'economy schedule saves steel');
// Footings: ties per type cover every design, bottom bars meet the minimum, top bars only hold the ties.
const uf=e.unifiedFoot;
for(const w of eco.walls){
 const kind=w.strap?.ok?'طرفي مع شدّاد':w.combined?.ok?'مشترك تحت جدارين':w.foot?.bar?'وسطي':null;if(!kind)continue;
 const q=w.strap?.ok?w.strap.section:w.combined?.ok?w.combined.bottom:w.foot,k=uf.kinds.find(k=>k.kind===kind);
 assert(A(k.bar)/k.tiePitch>=A(q.bar)/q.pitch-1e-9,'ties cover the transverse design of '+kind);
}
for(const k of uf.kinds)for(const cl of k.classes){assert(cl.bottom*A(k.bar)>=.0018*cl.B*uf.h-1e-6);assert(cl.top>=2&&cl.top<=cl.bottom);assert(cl.tie>2*cl.B)}
// Boundary fence footing on the perimeter not carried by house walls. Gates count as wall.
const f=eco.fence;assert(f&&f.ok&&f.length>0&&f.length<2*(11+11)+1e-9);
assert(f.pressure.max<=72+1e-9&&f.B>=f.b+200);assert(uf.kinds.some(k=>k.kind==='سياج خارجي'));
assert(eco.checks.some(x=>x.id==='F-FENCE'&&x.status==='ok'));
assert(!S.calculate(p,{soilKind:1,fenceH:0}).fence);
const m2=e;
console.log('198/200: soil class, torsion excluded, balcony beam, economy classes, local slab bars, fence OK • fence '+f.length.toFixed(1)+' m × '+f.B/10+' cm • steel '+full.quantities.steel.toFixed(0)+' → '+eco.quantities.steel.toFixed(0)+' kg');

'use strict';
// 1.9.8: minimum input, short schedule, ring beam along balcony sides, torsion excluded by owner.
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
assert.equal(S.VERSION,'1.9.9');assert.equal(S.defaults.brick,20);assert.equal(S.defaults.torsion,0);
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
// The longitudinal spacing in the short schedule is never wider than any designed footing needs.
assert(m.longPitch>=75&&m.longPitch<=Math.min(...fixed.walls.filter(w=>w.foot?.bar).map(w=>w.foot.spacing))+1e-9);
// 1.9.9: one schedule for the whole house. The heaviest member governs every member.
const ub=m.unifiedBeam,uf=m.unifiedFoot,A=b=>Math.PI*b*b/4;
for(const r of [...fixed.walls.flatMap(w=>w.rows),...fixed.frames])if(r.beam){
 assert(ub.bottom*A(ub.bar)>=r.beam.count*A(r.beam.bar)-1e-9);assert(ub.top*A(ub.bar)>=(r.actions?r.beam.count:r.beam.detail.top||2)*A(r.beam.bar)-1e-9);
 assert(ub.stirrup<=r.beam.pitch);assert(ub.b>=r.beam.b&&ub.total>=r.beam.total);
}
for(const w of fixed.walls){
 const q=w.strap?.ok?w.strap.section:w.combined?.ok?w.combined.bottom:w.foot?.bar?w.foot:null;if(!q)continue;
 assert(A(uf.bar)/uf.tiePitch>=A(q.bar)/q.pitch-1e-9,'unified ties cover every transverse design');
 if(w.combined?.ok&&w.combined.top)assert(A(uf.bar)/uf.tiePitch>=A(w.combined.top.bar)/w.combined.top.pitch-1e-9);
 if(w.foot?.spacing)assert(uf.long<=w.foot.spacing+1e-9);
}
for(const k of uf.classes){assert(k.bottom>=2&&k.top===k.bottom);assert((k.bottom-1)*uf.long<=k.B-2*uf.cover+1e-9);assert(k.bottom*A(uf.bar)>=.0018*k.B*uf.h*.999||(k.B-2*uf.cover)/(k.bottom-1)<=uf.long+uf.bar);assert(k.tie>2*k.B)}
console.log('198: soil class default, torsion excluded, balcony ring beam, short schedule OK • '+m.footings.map(f=>f.kind+' '+f.B/10+'×'+f.h/10).join(' | '));

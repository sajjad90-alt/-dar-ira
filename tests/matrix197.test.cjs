'use strict';
// 1.9.7 acceptance matrix. Demonstration inputs only. No real project data.
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
const cases=[[750,2000,2],[1000,1000,1],[1000,2000,2],[1100,1100,1],[1100,2000,3],[1250,2000,3]];
const protectedKeys=['soil','unit','soilNet','fc','fy','rc','brick','finish','live','roof','balLive','stairLive','extra','edgeLoad','people','mass','damage','sustained','brickClass','mortar','fmTest','parapet','surcharge','tank'];
const rows=[];
function invariants(a,tag){
 for(const d of a.decks){
  assert(!d.error,tag+' deck error '+d.error);
  for(const k of [0,1]){assert(Math.abs(d.sum[k]-d.total[k])<1e-5*Math.max(1,d.total[k]),tag+' force equilibrium');assert(Math.abs(d.transferred[k]-d.total[k])<1e-5*Math.max(1,d.total[k]),tag+' transfer')}
  assert(d.residual<1e-6,tag+' moment equilibrium');
  assert(d.sides.every(s=>s.supported||s.framed)||d.alerts.length,tag+' every free stair edge is framed or reported');
  for(const t of d.trimmers)assert(t.ends.every(e=>e.wall||d.trimmers.some(u=>u!==t)),tag+' trimmer ends on a real support or another trimmer');
 }
 for(const x of a.checks){
  if(x.status==='ok'&&x.demand!==undefined)assert(x.ratio<=1+1e-9,tag+' a failing ratio is reported as passing: '+x.name);
  if(x.demand!==undefined&&x.ratio>1+1e-9)assert.equal(x.status,'fail',tag+' '+x.name);
  if(x.ref)assert(S.REF[x.ref],tag+' missing reference '+x.ref);
 }
 const fail=a.checks.filter(x=>x.status==='fail').length;
 assert.equal(a.status.fail,fail);
 assert.equal(a.status.verdict==='تحقق حسابياً ضمن النطاق',fail===0&&a.status.missing===0);
 assert(a.checks.some(x=>x.id==='G-LATERAL'&&x.status==='excluded'),'wind and seismic are listed as excluded');
 // A unified schedule never hides a failing member.
 const s=a.common.slab;
 if(s)for(const d of a.decks)assert(s.phiM>=Math.max(d.env.x.pos,d.env.y.pos,d.env.x.neg,d.env.y.neg)-1e-9&&s.phiV>=d.shear-1e-9,tag+' mesh covers every deck');
 for(const w of a.walls){
  const B=w.strap?.ok?w.strap.B:w.foot?.B;
  if(w.foot&&w.location)assert(w.location.from>=-1e-6&&w.location.to<=10*(w.axis==='x'?a.walls.W:a.walls.H)+1e-6,tag+' footing inside the plot');
  if(w.foot?.bar)assert(w.foot.phiM>=w.foot.M&&w.foot.phiV>=w.foot.V&&w.foot.q<=w.foot.qa+1e-9);
  for(const r of w.rows)if(r.beam){assert(r.beam.phiM>=r.beam.M);assert(r.beam.detail.top>=2)}
 }
}
for(const [W,L,beds] of cases)for(const floors of [1,2,3]){
 const tag=W/100+'×'+L/100+' م • '+floors+' ط';
 const g=E.generate({width:W,length:L,garage:false,beds,floors});
 assert(g.plans.length,tag+' no plan');
 const plan=g.plans[0],frozen=JSON.stringify(plan);
 for(const fc of [25,35]){
  const a=S.calculate(plan,{soil:150,fc});a.walls.W=W;a.walls.H=L;
  invariants(a,tag+' fc'+fc);
  if(fc===25){
   const s=a.common.slab,f={};for(const x of a.checks)if(x.status==='fail')f[x.id]=(f[x.id]||0)+1;
   rows.push(tag+' • شبكة Ø'+s.bar+'@'+s.pitch+' • ترخيم '+(s.ratio*100).toFixed(0)+'٪ • أشد حمل '+Math.max(...a.walls.map(w=>w.max||0)).toFixed(0)+' kN/m • أعرض أساس '+Math.max(...a.walls.map(w=>w.strap?.ok?w.strap.B:w.foot?.B||0))/10+' سم • أشد جدار '+(Math.max(...a.checks.filter(x=>x.id==='W-AXIAL').map(x=>x.ratio))*100).toFixed(0)+'٪ • '+a.status.verdict+' '+JSON.stringify(f));
  }
 }
 assert.equal(JSON.stringify(plan),frozen,tag+' the architectural plan is never modified');
 if(floors===2){
  const r=S.solve(plan,{soil:150});
  assert(r.result.status.fail<=r.base.status.fail,tag+' solver never makes it worse');
  for(const k of protectedKeys)assert.equal(r.result.c[k],r.base.c[k],tag+' solver changed protected input '+k);
  assert.equal(r.solved,r.remaining.length===0);
  for(const x of r.remaining)assert(x.note&&x.note.length>10,'every remaining failure names its constraint');
  a_log(tag,r);
  // Other stair layouts of the same plot: rotation, flip and position.
  const seen=new Set();
  for(const alt of g.plans){
   const st=alt.stair;if(!st)continue;const key=[st.type,st.axis,st.flip,st.swap,st.x,st.y].join('/');
   if(seen.has(key))continue;seen.add(key);
   const b=S.calculate(alt,{soil:150});b.walls.W=W;b.walls.H=L;invariants(b,tag+' stair '+key);
   const d=b.decks[0];assert(d.stair.top[0]>0&&Math.abs(d.stair.parts.top[0]+d.stair.parts.bottom[0]+d.stair.parts.mid[0]-d.stair.parts.total[0])<1e-9);
  }
  // Last storey closed over the stair, and weak soil.
  const closed=S.calculate(plan,{soil:150,roofStair:0});
  assert(!closed.decks.at(-1).st&&closed.decks[0].st,tag+' roof closed over the stair');
  const weak=S.calculate(plan,{soil:60});weak.walls.W=W;weak.walls.H=L;invariants(weak,tag+' weak soil');
  assert(Math.max(...weak.walls.map(w=>w.foot?.B||0))>Math.max(...r.base.walls.map(w=>w.foot?.B||0)));
 }
}
function a_log(tag,r){rows.push('  حل آلي '+tag+' • غير متحقق '+r.base.status.fail+' ← '+r.result.status.fail+' • '+(r.steps.map(s=>s.label).join(' ثم ')||'لا تغيير')+(r.remaining.length?' • يبقى '+r.remaining.length:''))}
// A case with no solution inside the constraints: bearing below footing and backfill weight.
{const plan=E.generate({width:1100,length:1100,garage:false,beds:1,floors:3}).plans[0];
 const r=S.solve(plan,{soil:15});
 assert(!r.solved&&r.remaining.length>0&&r.result.status.verdict==='يتطلب تغييراً');
 assert.equal(r.result.c.soil,15);
 rows.push('  حالة بلا حل • تحمل 15 kPa • يبقى '+r.remaining.length+' فحصاً غير متحقق دون تغيير التربة أو الأحمال');
 // Missing soil is "missing data", never a pass.
 const none=S.calculate(plan,{});
 assert(none.checks.some(x=>x.id==='F-SOIL'&&x.status==='missing')&&none.status.verdict!=='تحقق حسابياً ضمن النطاق');
 // Migration of a project stored by 1.9.6.
 const old=S.calculate(plan,{soil:150,slab:180,fc:30,sustained:25,damage:480});
 assert.equal(old.roofH,200);assert.equal(old.c.fc,25);assert.equal(old.migrated.length,2);
 assert(old.panels.every(p=>p.h===200));
 // Two concrete grades, each with its own design.
 const [c25,c35]=S.compare(plan,{soil:150});
 assert.equal(c25.c.fc,25);assert.equal(c35.c.fc,35);assert(c35.common.slab.phiV>c25.common.slab.phiV);
 // Balcony with no wall under its edge is a cantilever check at the root.
 const p2=E.generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0],b=S.calculate(p2,{soil:150});
 assert(b.decks[0].balconies.length&&b.checks.some(x=>x.id==='S-CANT')&&b.checks.some(x=>x.id==='S-ANCH'));
 // Roof tank brings a punching check and adds its weight to the walls.
 const tank=S.calculate(p2,{soil:150,tank:30,tankX:2.2,tankY:8.3,tankA:1.2});
 assert(tank.checks.some(x=>x.id==='S-PUNCH'&&x.demand===42));
 assert(Math.abs(tank.decks[1].total[0]-b.decks[1].total[0]-30)<1e-6);
 // Mesh refinement keeps the load and moves the governing span results by a bounded amount.
 const conv=S.convergence(E.generate({width:1000,length:1000,garage:false,beds:1,floors:1}).plans[0],{soil:150});
 for(const k of conv){assert(k.change.total<1e-9);assert(k.fine.dof>2*k.coarse.dof);assert(k.change.gross<.2,'gross deflection within 20% between 60 and 30 cm meshes');
  rows.push('  تقارب الشبكة • درجات الحرية '+k.coarse.dof+' ← '+k.fine.dof+' • ترخيم مرن '+k.coarse.gross.toFixed(2)+' ← '+k.fine.gross.toFixed(2)+' مم • عزم موجب '+k.coarse.pos.toFixed(1)+' ← '+k.fine.pos.toFixed(1)+' • سالب '+k.coarse.neg.toFixed(1)+' ← '+k.fine.neg.toFixed(1)+' kN·m/m')}
}
console.log(rows.join('\n'));
console.log('197 matrix: '+cases.length*3+' plans × 2 concrete grades, solver, stair layouts, weak soil, no-solution, migration, tank and mesh checks passed');

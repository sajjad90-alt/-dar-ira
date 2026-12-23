'use strict';
// 2.1.0: zoned slab reinforcement. Bottom mesh for the field sagging moments, top bars over
// the supports only, local bars at peaks, and the bar diameter chosen up front.
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
assert.equal(S.VERSION,'2.1.0');assert.equal(S.defaults.zoned,0);assert.equal(S.defaults.prefer,0);
const A=b=>Math.PI*b*b/4;
// Independent capacity of a singly reinforced metre strip. ACI 318M-14 22.2.2.4.1.
const phiMn=(bar,pitch,d,fc,fy=420)=>{const As=A(bar)*1000/pitch,a=As*fy/(.85*fc*1000);return .9*As*fy*(d-a/2)/1e6};
const inside=(r,x,y)=>x>=r.x-1&&x<=r.x+r.w+1&&y>=r.y-1&&y<=r.y+r.h+1;
const centre=m=>m.axis==='x'?[m.x+m.l/2,m.y+(m.hi-m.lo)*50]:[m.x+(m.hi-m.lo)*50,m.y+m.l/2];
let lines=[];
for(const [w,l,f,g] of [[1000,2000,2,false],[1250,2000,1,true],[1100,1100,2,false]]){
 const p=E.generate({width:w,length:l,garage:g,beds:w*l<1.3e6?1:2,floors:f}).plans[0];
 const old=S.solve(p,{soilKind:1,eco:1}).result,z=S.solve(p,{soilKind:1,eco:1,zoned:1,bar:12,prefer:1}).result;
 assert.equal(old.status.fail,0);assert.equal(z.status.fail,0,'zoned design verifies wherever the full meshes did');
 const s=z.common.slab,h=z.roofH,d=h-z.c.cover-1.5*s.bar;
 assert(s.zoned&&s.top&&Array.isArray(s.tops)&&s.tops.length>0);
 assert.equal(s.bar,12);
 // Hand check of both capacities and of the minimum steel 0.0018 b h.
 assert(Math.abs(s.phiM-phiMn(s.bar,s.pitch,d,z.c.fc))<1e-6);
 assert(Math.abs(s.top.phiM-phiMn(s.top.bar,s.top.pitch,d,z.c.fc))<1e-6);
 for(const q of [s,s.top]){assert(q.steel>=.0018*1000*h-1e-9);assert(q.pitch<=Math.min(q.spacingLimit,3*h,450)&&q.pitch>=75)}
 let over=0,area=0;
 for(const dk of z.decks){
  area+=dk.area;
  const local=s.local.filter(r=>r.i===dk.i),tops=s.tops.filter(r=>r.i===dk.i);
  for(const m of dk.field){
   const [x,y]=centre(m);
   // Sagging: the mesh or a bottom local zone of the same direction carries it.
   if(m.pos>s.phiM+1e-9){
    over+=(m.lo+m.hi)*m.l/100;
    const r=local.find(r=>r.face==='bottom'&&r.axis===m.axis&&inside(r,x,y));
    assert(r&&r.phiM>=m.pos-1e-9,'sagging peak above the mesh lies in a strengthened zone');
   }
   // Hogging: every member of the envelope lies under top bars of its own direction.
   if(m.neg>.5)assert(tops.some(r=>r.axis===m.axis&&inside(r,x,y)),'hogging member outside the top strips');
   if(m.neg>s.top.phiM+1e-9){
    const r=local.find(r=>r.face==='top'&&r.axis===m.axis&&inside(r,x,y));
    assert(r&&r.phiM>=m.neg-1e-9,'hogging peak above the top bars lies in a strengthened zone');
   }
  }
  // Balcony root. Top bars run over the whole cantilever and back into the span.
  for(const b of dk.balconies){
   assert(tops.some(r=>r.cant&&r.axis==='y'&&r.y<=b.y+1&&r.y+r.h>=b.root+150*b.l-6),'cantilever bars anchored 1.5 times the overhang');
   const cap=Math.max(s.top.phiM,...local.filter(r=>r.face==='top'&&r.axis==='y'&&r.M>=b.M-1e-9).map(r=>r.phiM));
   assert(cap>=b.M-1e-9);
  }
 }
 assert(over<=.04*area+1e-9,'local bottom bars stay local');
 // Deflection is checked with no compression steel and passes.
 assert(s.ratio<=1);for(const v of s.service)assert(v.lambda<=2+1e-9);
 const room=s.service.find(v=>!v.cant);assert(Math.abs(room.lambda-2)<1e-9,'no compression steel credit at midspan');
 for(const x of z.checks)if(x.id.startsWith('S-'))assert.notEqual(x.status,'fail',x.id+' '+x.name);
 assert.equal(z.checks.filter(x=>x.id==='S-MIN').length,2);assert.equal(z.checks.filter(x=>x.id==='S-SPACE').length,2);
 // The full double mesh of 2.0.0 was governed by one member beside the stair well.
 // Pitches move in 10 mm steps now, 5 mm before, so allow that one step.
 assert(s.pitch>=old.common.slab.pitch-10,'bottom mesh not tighter than the old double mesh');
 assert(z.quantities.steel<=old.quantities.steel*1.02,'never more steel than the two full meshes');
 lines.push(w/100+'×'+l/100+' م '+f+' ط • قبل Ø'+old.common.slab.bar+'@'+old.common.slab.pitch+' ×2 • بعد سفلي Ø'+s.bar+'@'+s.pitch+' علوي Ø'+s.top.bar+'@'+s.top.pitch+' • حديد '+old.quantities.steel.toFixed(0)+' → '+z.quantities.steel.toFixed(0)+' كغم');
 // Chosen diameter comes first everywhere. Another member may fall back, the slab does not.
 const z16=S.solve(p,{soilKind:1,eco:1,zoned:1,bar:16,prefer:1}).result;
 assert.equal(z16.status.fail,0);assert.equal(z16.common.slab.bar,16);
 assert(z16.quantities.steel>z.quantities.steel,'Ø16 in a 200 mm slab is governed by spacing and costs more steel');
}
// The 10 × 20 two-storey plan: the old mesh came from one member at the stair trimmer.
{
 const p=E.generate({width:1000,length:2000,garage:false,beds:2,floors:2}).plans[0];
 const old=S.solve(p,{soilKind:1,eco:1}).result,z=S.solve(p,{soilKind:1,eco:1,zoned:1,bar:12,prefer:1}).result;
 const d=old.decks[0],sorted=d.field.map(m=>m.pos).sort((a,b)=>a-b),p99=sorted[Math.floor(.99*(sorted.length-1))];
 assert(d.pos>3*p99,'one peak far above the field moments');
 assert(old.common.slab.pitch<=120&&z.common.slab.pitch>=250);
 assert(z.quantities.steel<.75*old.quantities.steel);
 // Strict diameter without prefer keeps its old meaning.
 const strict=S.calculate(p,{soilKind:1,eco:1,zoned:1,bar:16});assert.equal(strict.common.slab.bar,16);
 // Equilibrium of every deck is untouched by the new post-processing.
 for(const dk of z.decks)assert(Math.abs(dk.sum[0]+dk.sum[1]-dk.total[0]-dk.total[1])<1e-5*(dk.total[0]+dk.total[1]));
}
console.log('210 zoned slab: field mesh, top bars over supports, local peaks, chosen diameter OK\n'+lines.join('\n'));

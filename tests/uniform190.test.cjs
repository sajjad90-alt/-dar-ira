'use strict';
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
let tested=0;
for(const floors of [1,2,3]){
 const p=E.generate({width:1100,length:1100,garage:false,beds:1,floors}).plans[0];
 for(const fh of [300,400])for(const soil of [0,50,125,175])for(const bar of [0,12,16]){
  const a=S.calculate(p,{fh,soil,bar}),{beam,slab,foot}=a.common;
  const verify=(v,u)=>{
   assert.equal(v.bar,u.bar);assert.equal(v.pitch,u.pitch);
   if(bar)assert.equal(v.bar,bar);
   assert(v.steel>=v.req&&v.phiM>=v.M);
   if(!v.count)assert(v.phiV>=v.V);
   else assert.equal(v.count,u.count);
  };
  for(const w of a.walls){
   for(const r of w.rows)if(r.beam)verify(r.beam,beam);
   const q=w.foot;
   if(!soil)assert(!q);
   if(!q)continue;
   assert.equal(q.h,fh);
   assert(q.q<=soil);
   if(w.edge)assert(!q.bar);
   if(!w.edge&&!w.overlap&&!q.blocked){
    verify(q,foot);assert(q.spacing<=foot.second+1e-8);
    assert(q.n*Math.PI*q.bar**2/4>=.0018*q.B*fh);
   }
  }
  for(const p of a.panels)if(p.main&&!p.stair&&!p.irregular){
   verify(p.main,slab);assert.equal(p.secondary,slab.second);
  }
  tested++;
 }
}
assert.throws(()=>S.calculate({}, {fh:350}));
console.log(tested,'uniform schedules checked');

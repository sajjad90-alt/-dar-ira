'use strict';
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
const c={...S.defaults,soil:150};
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
const q=S.footing(c,250,110,25.2);
assert.equal(q.B,1050);
const u=Math.max(1.4*110,1.2*110+1.6*25.2)/1.05;
near(q.M,u*(.525-.0625)**2/2);
near(q.V,u*(.525-.0625-q.d/1000));
assert(!S.footing({...c,soil:15},250,110,25.2));
near(S.crackLimit(c,75),192.5);
const x=S.service196(c,{lengthMM:2000,D:5,L:2},12,150);
near(x.all,5*7*2000**4/(384*23500*(1000*200**3/12)));
near(x.Mcr,20.666666666666668);
near(x.postLimit,2000/480);
const p=E.generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0];
const a=S.calculate(p,{soil:150,slab:180});
assert.equal(a.roofH,200);assert.equal(a.bh,300);
assert(a.common.slab.ratio<=1);
assert(a.frames.some(t=>!t.beam));
// 1.9.7: the service check now uses the continuous two-way deck instead of an independent
// simple strip, so the 4.95 m span no longer fails under 5 kPa. The failure path is
// exercised on the 6.7 m span of the 7.5 x 20 m plan with a sustained-load-sensitive class.
const long=E.generate({width:750,length:2000,garage:false,beds:2,floors:1}).plans[0];
const heavy=S.calculate(long,{soil:150,extra:4});
assert(heavy.common.slab.ratio>1&&heavy.common.slab.trialLength>0);
assert(heavy.checks.some(x=>x.id==='S-DEFL'&&x.status==='fail'));
assert.throws(()=>S.calculate(p,{sustained:101}));
console.log('196: masonry sections, gross soil pressure, elastic reference, 20 cm lock, service limit and alternatives OK');

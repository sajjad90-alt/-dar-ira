'use strict';
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine');
const near=(x,y)=>assert(Math.abs(x-y)<1e-7);
const [left,right]=S.strip([4,4],[10,10]);
near(left.b,-20);near(right.a,-20);near(left.left,15);near(left.right+right.left,50);
for(const w of [[4,0,13],[1,2,9],[0,0,0]]){
 const l=[3,5,4],v=S.strip(l,w);
 near(v.reduce((s,t)=>s+t.left+t.right,0),l.reduce((s,x,i)=>s+x*w[i],0));
 near(v[0].a,0);near(v[2].b,0);near(v[1].a,v[0].b);
}
const p=E.generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0];
const a=S.calculate(p,{soil:150,slab:200});
assert.equal(a.longest,495);assert.equal(a.roofH,250);
assert(a.panels.every(t=>t.h===250&&t.main.pitch===a.common.slab.pitch&&t.main.phiM>=Math.max(t.neg,t.pos)&&t.main.phiV>=t.shear));
assert(a.panels.some(t=>t.neg>0));assert(a.walls[0].foot);
assert.equal(a.common.slab.used,a.panels.length);
const j=p.rooms.findIndex(r=>r.kind==='front');
const extra=S.calculate(p,{soil:150},undefined,{['0-'+j]:true});
assert.equal(extra.panels.length,a.panels.length+1);
assert(!extra.panels.some(t=>t.r.kind==='court'));
assert(!S.calculate(p,{soil:150,extra:500}).common.slab);
console.log('192 OK');

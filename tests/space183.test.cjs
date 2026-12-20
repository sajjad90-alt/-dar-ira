'use strict';
const assert=require('node:assert/strict');
const E=require('../www/engine'), I=require('../www/iraqi'), G=require('../www/orthogonal'),
  D=require('../www/design'), F=require('../www/floors'), A=require('../www/assistant167');
const W=require('../www/wall-edit'),free=require('../www/free-edit');
const room=(p,id)=>p.rooms.find(r=>r.id===id);
const uses=(o,id)=>o.a===id||o.b===id;
const link=(p,a,b,k='door')=>p.openings.find(z=>z.kind===k&&uses(z,a)&&uses(z,b));
let total=0;
function check(p){
 const v=E.validate(p);
 assert(v.ok,JSON.stringify([p.config,v.errors]));
 assert.equal(v.space,p.rooms.reduce((a,r)=>a+G.area(r),0));
 assert.equal(v.space+v.wall,p.config.width*p.config.length);
 if(room(p,'entry'))assert(room(p,'entry').w<=150&&room(p,'family182').w===room(p,'entry').w);
 for(const f of [p,...(p.levels||[])]){
  for(const r of f.rooms){
   if(r.kind==='bed')assert.equal(G.area(r),r.w*r.h,'the full bedroom must be rectangular');
   if(r.kind==='guest'||r.kind==='bath')assert.equal(f.openings.filter(z=>uses(z,r.id)&&z.kind==='door').length,1);
  }
  const doors=f.openings.filter(o=>o.kind==='door'&&uses(o,'bath'));
  assert.equal(doors.length,1);
  assert(!f.rooms.some(r=>r.kind==='court'&&uses(doors[0],r.id)));
  assert(f.openings.some(o=>uses(o,'bath')&&o.kind==='window'));
  for(const r of f.rooms.filter(r=>r.kind==='court')){
   const service=f.openings.filter(z=>uses(z,r.id)&&z.kind==='door');
   assert.equal(Boolean(service.length),!f.level);
   for(const z of service)assert(!uses(z,'bath'));
  }
  if(f.stair&&room(f,'hall').tiles){
   const h=room(f,'hall');
   for(const t of [f.stair,f.stair.entry,f.stair.exit,...F.parts(f.stair)])assert(G.contains(h,t));
   for(const z of f.openings.filter(z=>z.kind==='door'&&uses(z,h.id)))
    assert(!F.parts(f.stair).some(t=>G.over(F.openingZone(z,h),t)));
  }
  total++;
 }
}
const brief={width:1200,length:1200,beds:1,garage:false,floors:2};
for(const width of [1200,1250])for(const floors of [1,2,3])for(const inner of [12,25,30])for(const side of ['left','right','normal']){
 const c={...brief,width,floors,inner};
 const result=side==='normal'?E.generate(c):I.generate(c,'balanced',side);
 assert.equal(result.plans.length,5,JSON.stringify([side,c,result.errors]));
 for(const p of result.plans){
  check(p);
  const rec=room(p,'rec'),kit=room(p,'kit'),guest=room(p,'guest'),well=room(p,'cL'),bath=room(p,'bath'),h=room(p,'hall');
  assert((guest.x+guest.w/2<600)===(kit.x+kit.w/2<600)&&rec.h>400);
  assert(!p.rooms.some(r=>r.kind==='pass'&&r.id!=='entry'));
  assert.equal(kit.y+kit.h+inner,h.y);
  assert.equal(room(p,'b1').y,h.y);
  assert.equal(well.x,bath.x);
  assert.equal(well.w,bath.w);
  assert.equal(bath.y+bath.h+inner,well.y);
  // Front, back and outer side are single spans. Only the service side steps.
  assert.equal(G.faces(h,'y').filter(t=>t.at===h.y||t.at===h.y+h.h).length,2);
  assert.equal(G.faces(h,'x').filter(t=>t.hi-t.lo===h.h).length,1);
  assert.equal(G.faces(h,'x').length,3);
  assert.equal(G.faces(h,'y').length,3);
  assert(link(p,'hall','bath')&&link(p,'bath','cL','window')&&link(p,'hall','cL').courtGlazed183);
  assert(p.levels?.every(q=>link(q,'hall','cL','window'))??true);
  assert(link(p,'hall','cL')&&link(p,'b1','cL','window')&&link(p,'hall','b1'));
  assert.equal(room(p,'b1').y+room(p,'b1').h,1200-p.config.outer);
  assert(G.area(room(p,'b1'))>365*370);
  assert.equal(I.metrics(p).distribution,0);
 }
}
const p=E.generate(brief).plans[0];
assert.deepEqual(['rec','entry','bath'].map(id=>[room(p,id).w,room(p,id).h]),[[400,500],[150,255],[150,205]]);
assert.equal(G.area(room(p,'b1')),200000);
const notch=structuredClone(p);
G.remove(room(notch,'b1'),{x:25,y:1075,w:75,h:100});
assert(E.validate(notch).errors.some(t=>t.includes('مستطيلة')));
const backup=E.frontage.pool(E.normalize({...brief,floors:1}),E.candidate166,E.validate,true).plans;
assert(backup.length);
for(const candidate of backup){
 assert(candidate.distribution184&&room(candidate,'p').w<300&&link(candidate,'p','cL'));
 check(candidate);const attached=F.attach(candidate,2);assert(attached);check(attached)
}
assert(D.build(p).boxes.some(b=>b.kind==='stair'));
const upper=D.build(p.levels[0]).boxes;
assert(upper.some(b=>b.kind==='floor-landing'));
for(const b of upper.filter(t=>t.kind==='floor'))assert(!G.over({...b,h:b.d},p.stair));
check(A.handle(p,'اعكس البلان').plan);
const bad=structuredClone(p);
bad.openings.push({...link(bad,'bath','cL','window'),kind:'door'});
assert(E.validate(bad).errors.some(e=>e.includes('باب داخلي واحد')));
assert(W.validateManual(bad).errors.some(e=>e.includes('بابين')));
const cad=require('../www/cad-edit');
const reference=E.generate({...brief,width:1250}).plans[0],bathWall=room(reference,'bath');
assert.throws(()=>cad.place(reference,null,'door',75,{x:bathWall.x+bathWall.w+12,y:bathWall.y+45}),/بابين/);
check(reference);
const guestBad=E.generate({...brief,width:1300,floors:1}).plans[0];
assert(free.normalize(guestBad).validation.ok);
guestBad.openings.find(z=>uses(z,'guest')&&z.kind==='window').kind='door';
assert(!E.validate(guestBad).ok);
assert(!W.validateManual(guestBad).ok);
assert.throws(()=>free.normalize(guestBad),/بابين/);
for(const gen of [E,I]){
 const constrained=gen.generate({...brief,width:1251,length:1800,inner:55}).plans;
 assert(constrained.length);
 for(const q of constrained){assert(q.distribution184&&link(q,'p','cL'));check(q)}
 for(const width of [1250,1251,1300]){
  const matches=gen.generate({...brief,width,length:1250}).plans;
  assert(matches.length);
  for(const q of matches){assert(!room(q,'p'));check(q)}
 }
}
const wide=structuredClone(p);room(wide,'entry').w=151;assert(!E.frontage.matches(wide));
for(const [width,length,beds,garage] of [[500,2000,1,false],[600,2500,1,false],[750,2000,1,true],[1000,2000,2,true],
 [1100,1500,1,false],[1250,1800,1,true],[1251,1800,1,false],[1350,1800,0,false],[1500,2000,1,true],[1200,2500,2,false],
 [1200,2000,3,true],[1300,2500,4,false],[1500,2500,4,true]]){
 for(const gen of [E,I]){
  const a=gen.generate({width,length,beds,garage,floors:2});
  assert(a.plans.length,JSON.stringify({width,length,beds,garage,errors:a.errors}));
  for(const q of a.plans){check(q);if(width>=1100&&beds<=1)assert(!room(q,'p'));
   if(width>1250&&beds===1){
    const h=room(q,'hall');
    assert(!h.tiles);
    for(const id of ['cL','cR'])assert.equal(G.wallEdge(room(q,'bath'),room(q,id),'v',q.config.inner).length,1);
   }}
 }
}
console.log('Checked',total,'floor plans for access, bathroom privacy, entrance limits, floor area and stairs');

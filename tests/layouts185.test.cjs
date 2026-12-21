'use strict';
const assert=require('node:assert/strict');
const E=require('../www/engine'),I=require('../www/iraqi'),G=require('../www/orthogonal'),
 F=require('../www/floors'),D=require('../www/design');
const room=(p,id)=>p.rooms.find(r=>r.id===id);
const uses=(z,id)=>[z.a,z.b].includes(id);
const door=(p,id,other)=>p.openings.find(z=>z.kind==='door'&&uses(z,id)&&uses(z,other));
let count=0;
function check(p,n){
 const v=E.validate(p);
 assert(v.ok,JSON.stringify([p.variant,p.config,v.errors]));
 assert.equal(v.space+v.wall,p.config.width*p.config.length);
 assert.equal((p.levels?.length||0)+1,n);
 for(const f of [p,...p.levels||[]]){
  count++;
  assert(!f.rooms.some(r=>r.id==='p3'));
  for(const r of f.rooms){
   if(r.kind==='bed')assert.equal(G.area(r),r.w*r.h);
   const doors=f.openings.filter(z=>z.kind==='door'&&uses(z,r.id));
   if(['bath','guest'].includes(r.kind))assert.equal(doors.length,1);
   if(r.kind==='court')assert.equal(doors.length>0,!f.level);
  }
  if(f.stair){
   const s=f.stair,host=room(f,s.host||'hall'),parts=F.parts(s);
   assert.deepEqual([s.x,s.y,s.w,s.h],[p.stair.x,p.stair.y,p.stair.w,p.stair.h]);
   for(const a of [...parts,s.entry,s.exit])assert(G.contains(host,a));
   for(const z of f.openings.filter(z=>z.kind==='door'&&uses(z,host.id))){
    assert(!parts.some(t=>G.over(t,F.openingZone(z,host))),JSON.stringify([f.config,f.variant,z]));
   }
   if(s.host==='kit'){
    assert(host.w-s.w>=200);
    const model=D.build(f);
    assert(model.boxes.length);
    if(f.level)for(const a of model.boxes.filter(a=>a.kind==='floor'))assert(!G.over({...a,h:a.d},s));
   }
  }
 }
}
const basic={width:1000,length:1000,garage:false,beds:1,compact:true};
for(const gen of [E,I])for(const floors of [1,2,3])for(const inner of [15,25,30]){
 const ps=gen.generate({...basic,floors,inner}).plans;
 assert.equal(ps.length,5,JSON.stringify([gen===E,floors,inner,ps.map(p=>p.variant)]));
 assert.equal(new Set(ps.map(p=>p.small185)).size,5);
 assert(ps.some(p=>!room(p,'rec')&&room(p,'hall').y<room(p,'kit').y));
 const front=ps.filter(p=>room(p,'rec'));assert(front.length>=2);
 for(const p of front){
  const [r,k,h,b]=['rec','kit','hall','b1'].map(id=>room(p,id));
  assert(Math.max(r.y+r.h,k.y+k.h)<Math.min(h.y,b.y));
  assert(door(p,'rec','f1')&&door(p,'hall','b1'));
  if(room(p,'entry'))assert(room(p,'entry').w<=150&&door(p,'entry','hall')&&door(p,'entry','kit'));
  else assert(door(p,'kit','hall'));
 }
 if(floors>1&&inner===25)assert(front.some(p=>p.stair.host==='kit'));
 for(const p of ps)check(p,floors)
}
for(const width of [800,850,950,1000,1050])for(const length of [1000,1100,1200]){
 const ps=E.generate({...basic,width,length,floors:2}).plans;
 assert(ps.some(p=>room(p,'rec'))&&ps.some(p=>!room(p,'rec')));
 for(const p of ps)check(p,2)
}
for(const width of [1100,1250,1300])for(const floors of [1,2]){
 const ps=E.generate({width,length:2000,beds:3,garage:true,floors}).plans;
 assert.equal(new Set(ps.map(p=>JSON.stringify(E.variants.features(p).tags))).size,5);
 assert(ps.some(p=>door(p,'hall','bath'))&&ps.some(p=>door(p,'p','bath')));
 assert(ps.some(p=>(room(p,'rec').x<room(p,'kit').x)!==(room(p,'b3').x<width/2)));
 for(const p of ps){
  check(p,floors);
  for(const f of [p,...p.levels||[]]){
   const [a,b]=['b1','b2'].map(id=>room(f,id)).sort((a,b)=>a.x-b.x);
   assert.deepEqual([a.w,b.w].sort((x,y)=>x-y),[Math.floor((width-75)/2),Math.ceil((width-75)/2)]);
   const l=door(f,a.id,'p'),r=door(f,b.id,'p');
   assert.equal(a.x+a.w-l.start-l.size,15);
   assert.equal(r.start-b.x,15);
  }
 }
}
console.log(count,'floor layouts checked for program, access, diversity, openings and stair clearances');

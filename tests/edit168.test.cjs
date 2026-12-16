const assert=require('node:assert/strict'),D=require('../www/edit168'),E=require('../www/engine'),G=require('../www/orthogonal'),W=require('../www/wall-edit'),F=require('../www/floors');
const get=(p,id)=>p.rooms.find(r=>r.id===id),wall=(p,id)=>D.catalog(p).list.find(t=>t.code===id);
let tested=0,moved=0,blocked=0;
for(let floors of [1,2,3]){
 const p=E.generate({width:750,length:2000,beds:1,garage:true,floors}).plans[0],json=JSON.stringify(p);
 const cmd=s=>D.handle(p,s).plan;
 const check=q=>{assert(q.validation.ok);assert.equal(q.config.width,750);assert.equal(q.config.length,2000);assert.equal(q.levels?.length||0,floors-1);assert.equal(D.catalog(q).list.length,new Set(D.catalog(q).list.map(w=>w.code)).size);assert(!q.pendingOpenings?.length);tested++};
 for(let [kind,txt] of [['rec','الاستقبال'],['kit','المطبخ']]){
  let q=cmd('حرك الجدار الامامي ل'+txt+' باتجاه الامام ١ متر');check(q);
  assert.equal(get(q,kind).y,get(p,kind).y-100);assert.equal(get(q,kind).h,get(p,kind).h+100);
  assert.deepEqual(G.tiles(get(q,'b1')),G.tiles(get(p,'b1')));
  assert.deepEqual(q.stair,p.stair);
  assert.equal(p.openings.length,q.openings.length);
  for(let [i,z] of p.openings.entries()){let t=q.openings[i];assert.equal(t.at,z.at-([z.a,z.b].includes(kind)&&z.at===get(p,kind).y-z.gap?100:0));assert.equal(z.start,t.start);assert.equal(z.size,t.size)}
 }
 let cut=cmd('اقسم W12 على بعد ١ متر من اليمين');check(cut);assert.deepEqual(p.rooms,cut.rooms);assert.deepEqual(p.openings,cut.openings);assert.equal(wall(cut,'W35').lo,625);
 let mv=D.handle(JSON.parse(JSON.stringify(cut)),'حرك W35 للامام ٣٠ سم').plan;check(mv);
 assert.equal(mv.openings[2].at,495);assert.equal(mv.openings[3].at,525);assert.equal(wall(mv,'W35').at,495);
 assert.throws(()=>cmd('اقسم W12 على بعد ٥٠ سم من اليمين'),/داخل/);
 assert.throws(()=>cmd('حرك W02 يمين ٣٠ سم'),/شباك/);
 let part=D.handle(cut,'احذف W35');assert(part.review);check(part.plan);assert(wall(part.plan,'W12'));assert.equal(part.plan.openings.length,p.openings.length-1);
 let welded=cmd('احذف الجدار بين المطبخ والاستقبال');check(welded);assert.equal(welded.rooms.length,p.rooms.length-1);
 let renamed=cmd('غير اسم المجمع الصحي إلى حمام عائلي');assert.equal(get(renamed,'bath').name,'حمام عائلي');assert.equal(get(D.handle(renamed,'احذف اسم المجمع الصحي').plan,'bath').name,'');
 let dr=D.handle(p,'ارسم جدار بطول متر للخلف',null,{x:120,y:500}).plan;check(dr);assert.equal(wall(dr,'W35').hi-wall(dr,'W35').lo,100);
 let ex=cmd('طول W02 من الخلف ١ متر');check(ex);assert.equal(wall(ex,'W35').hi,925);
 let op=cmd('حرك شباك W12 يمين ١٠ سم');assert.equal(op.openings[3].start,431);
 if(floors>1){
  let left=cmd('حرك الدرج ملاصق للجدار W27');check(left);assert(D.attached(left.stair,wall(left,'W27')));assert.equal(left.stair.x,25);
  for(let f of left.levels)assert.equal(f.stair.x,left.stair.x);
  let turn=cmd('اعكس اتجاه الدرج');check(turn);assert.notEqual(D.ascending(p.stair),D.ascending(turn.stair));
  assert.throws(()=>cmd('حرك الدرج ملاصق للجدار W02'));
 }
 assert.equal(json,JSON.stringify(p))
}
for(let [width,length,beds,garage] of [[500,2000,1,false],[750,2000,1,true],[1000,2500,2,true],[1200,2500,2,false]])for(let floors of [1,2,3]){
 let p=E.generate({width,length,beds,garage,floors}).plans[0];assert(p);
 for(let w of D.catalog(p).list.filter(w=>!w.outer))for(let d of [-10,10]){
  let q;try{q=D.move(p,[w],d).plan}catch(e){if(e instanceof TypeError||e instanceof ReferenceError)throw e;blocked++;continue}
  assert.equal(q.openings.length,p.openings.length);assert(W.validateManual(q).ok);
  for(let z of p.openings)assert(q.openings.some(o=>o.at===z.at+(D.on(w,z)?d:0)&&o.kind===z.kind&&o.start===z.start&&o.a===z.a&&o.b===z.b));
  for(let r of p.rooms.filter(r=>![w.a,w.b].includes(r.id)&&r.kind!=='access'))assert.deepEqual(G.tiles(get(q,r.id)),G.tiles(r));
  moved++
 }
}
console.log('V168 wall, split, door, window, delete, rename, stair and drawing tests',{tested,moved,blocked})
{
 const p=E.generate({width:750,length:2000,beds:1,floors:2,garage:true}).plans[0];
 let cut=D.handle(p,'اقسم W12 على بعد متر من اليمين').plan;
 let forward=D.handle(cut,'حرك W35 للامام ٣٠ سم').plan;
 let again=D.handle(forward,'حرك W35 للامام ١٠ سم').plan;
 let back=D.handle(JSON.parse(JSON.stringify(again)),'حرك W35 للخلف ٤٠ سم').plan;
 assert.deepEqual(back,cut);
 let name=D.handle(forward,'غير اسم المطبخ الى مطبخ ثانوي').plan;
 assert.equal(get(D.handle(name,'حرك W35 للامام ١٠ سم').plan,'kit').name,'مطبخ ثانوي');
}

const assert=require('node:assert/strict'),E=require('../www/engine'),W=require('../www/wall-edit'),G=require('../www/orthogonal'),D=require('../www/design'),fs=require('node:fs'),vm=require('node:vm');
const by=(p,id)=>p.rooms.find(r=>r.id===id), clear=(p,strip)=>!p.rooms.some(r=>G.tiles(r).some(t=>G.over(t,strip)));
let n=0;
for(let floors of [1,2,3]){
 const plans=E.generate({width:750,length:2000,beds:1,garage:true,floors}).plans;
 assert(plans.length>0);
 for(let p of plans.filter(p=>by(p,'cross')&&W.groups(p).some(g=>g.id==='h:f1:rec'))){
  const old=by(p,'rec'),fore=by(p,'f1'),cross=by(p,'cross'),snap=JSON.stringify(p),delta=-60;
  if(fore.h<100)continue;
  const raw=W.geometry(p,['h:f1:rec'],{x:0,y:delta}).plan;
  // Reproduction of the old defect: the blue wall axis is covered by a stale open strip.
  assert.equal(by(raw,'cross').h,cross.h);
  const r=W.apply(p,['h:f1:rec'],{x:0,y:delta});assert(r.ok,r.message);
  const newFore=by(r.plan,'f1'),x=cross.x,y=newFore.y+newFore.h,strip={x,y,w:cross.w,h:old.y-y};
  assert(strip.h>0);assert(clear(r.plan,strip),'black wall must have real full thickness, including T-junction');
  assert.equal(by(r.plan,'cross').h,fore.h+delta);
  assert.equal(G.area(by(r.plan,'rec')),G.area(old)+fore.w*60);
  assert.deepEqual(by(r.plan,'kit'),by(p,'kit'));assert.equal(JSON.stringify(p),snap);
  for(let u of r.plan.levels)assert(clear(u,strip));
  let back=W.apply(r.plan,['h:f1:rec'],{x:0,y:30});assert(back.ok,back.message);assert.equal(by(back.plan,'cross').h,fore.h-30);
  let stale=W.finishManual(JSON.parse(JSON.stringify(raw)));assert(clear(stale,strip),'previously saved plan is repaired');
  const ex=W.extend(r.plan,'v:rec:car',-1);assert(ex.ok,ex.message);assert(clear(ex.plan,{x,y:0,w:cross.w,h:old.y}));assert(!by(ex.plan,'cross'));
  for(let u of ex.plan.levels)assert(clear(u,{x,y:0,w:cross.w,h:old.y}));
  const boxes=D.build(r.plan).boxes;assert(boxes.some(b=>b.kind==='wall'&&b.x<=x+cross.w/2&&b.x+b.w>x+cross.w/2&&b.y<=y+35&&b.y+b.d>y+35));
  const rear=W.apply(r.plan,['v:cL:p'],{x:5,y:0});assert(rear.ok,rear.message);assert(clear(rear.plan,strip));
  if(!n&&process.env.DAR_PREVIEWS){let src=fs.readFileSync('www/app.js','utf8'),ctx={HouseOrthogonal:G,HouseFloors:require('../www/floors'),m:v=>(v/100).toFixed(2),area:r=>(G.area(r)/10000).toFixed(2),esc:String};vm.createContext(ctx);vm.runInContext(src.slice(src.indexOf('const colors='),src.indexOf('function render')),ctx);for(let [name,plan] of [['before',raw],['after',r.plan],['extended',ex.plan]])fs.writeFileSync('/mnt/data/v112-'+name+'.svg',ctx.svg(plan,true));}
  n++;console.log('PASS '+floors+' floor(s), '+p.variant+': move 60 cm, continuous full-width wall, reverse movement, reload, extend, upper floors and unrelated rear edit.');
 }
}
assert(n>=3);console.log('PASS '+n+' actual 7.5×20 garage plans.');

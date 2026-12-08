const assert=require('node:assert/strict'),E=require('../www/engine'),F=require('../www/floors'),D=require('../www/design'),A=require('../www/architecture');
const cases=[[500,2000,1,false],[600,2500,1,false],[750,2000,1,true],[1000,2000,2,true],[1200,2500,3,true]];let asymmetric=0;
for(let floors of [2,3])for(let [width,length,beds,garage] of cases){for(let stairType of ['auto','spiral']){let {plans,errors}=E.generate({width,length,beds,garage,floors,stairType});assert.equal(plans.length,5,JSON.stringify(errors));for(let p of plans){let s=p.stair,h=p.rooms.find(r=>r.kind==='hall'),parts=F.parts(s);assert.equal(parts.length,17);assert(s.x>=h.x&&s.y>=h.y&&s.x+s.w<=h.x+h.w&&s.y+s.h<=h.y+h.h);assert(s.x===h.x||s.y===h.y||s.x+s.w===h.x+h.w||s.y+s.h===h.y+h.h,'stair must touch a hall wall');for(let f of p.levels){assert.deepEqual(f.rooms.map(r=>[r.id,r.x,r.y,r.w,r.h]),p.rooms.map(r=>[r.id,r.x,r.y,r.w,r.h]));assert.equal(f.rooms.find(r=>r.id===p.rooms.find(r=>r.kind==='rec').id).kind,'bed');assert.equal(f.rooms.find(r=>r.kind==='bath').ceiling.clear,284);assert.equal(f.rooms.find(r=>r.kind==='kit').kind,'kit');}
if(stairType==='spiral'){
  assert.equal(s.type,'spiral');assert(s.walkTread>=s.tread);assert(s.headroom>=210);assert.equal(s.outerRadius-s.innerRadius,s.width);
  assert(parts.slice(0,s.leadSteps||0).every(t=>!t.poly),'lead-in steps should be straight rectangles');
  assert(parts.slice(s.leadSteps||0).some(t=>t.poly&&t.poly.length===14),'spiral portion should still be curved');
  assert(F.svg(p).includes('مستقيم ثم دائري'));assert(D.build(p).boxes.some(b=>b.kind==='stair'));assert(D.build(p.levels[0]).boxes.some(b=>b.kind==='floor-landing'));assert(A.top(p,D).includes('درج دائري'));
}else if(s.type==='u'||s.type==='l'){
  let l=parts.find(t=>t.kind==='landing');assert(l.x===h.x||l.y===h.y||l.x+l.w===h.x+h.w||l.y+l.h===h.y+h.h);assert.equal(s.firstRises+s.secondRises,18);if(s.firstRises!==s.secondRises)asymmetric++;
}
}
console.log(`${width/100}×${length/100}, ${floors} floors, ${stairType}: ${plans.length} plans; ${stairType==='spiral'?'diameter '+plans[0].stair.w+' cm':'split '+plans[0].stair.firstRises+'+'+plans[0].stair.secondRises}`);
}}
assert(asymmetric>0);console.log('v1.0.3 stair wall-contact, straight-first spiral, asymmetry, upper alignment and render-model checks passed');

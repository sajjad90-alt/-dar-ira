const assert=require('node:assert/strict'),E=require('../www/engine'),W=require('../www/wall-edit'),G=require('../www/orthogonal'),D=require('../www/design'),A=require('../www/architecture'),fs=require('node:fs'),vm=require('node:vm');
const p=E.generate({width:1000,length:1500,beds:1,garage:false,compact:true}).plans[0],by=(p,id)=>p.rooms.find(r=>r.id===id);
assert(p.rooms.every(r=>!r.tiles));
let source=fs.readFileSync('www/app.js','utf8'),ctx={HouseOrthogonal:G,HouseFloors:require('../www/floors'),m:n=>(n/100).toFixed(2),area:r=>(G.area(r)/10000).toFixed(2),esc:String};vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('const colors='),source.indexOf('function render')),ctx);
for(let d of [{x:0,y:5},{x:0,y:10},{x:-5,y:10},{x:5,y:5}]){
 const q=W.apply(p,['v:cL:p','h:cL:b1'],d);assert(q.ok,q.message);let r=q.plan,bed=by(r,'b1'),old=by(p,'b1'),court=by(r,'cL');
 assert(bed.tiles);assert.equal(court.h,by(p,'cL').h+d.y);assert.equal(court.w,by(p,'cL').w+d.x);
 for(let a of p.rooms.filter(r=>!['cL','p','b1'].includes(r.id)))assert.deepEqual(by(r,a.id),a);
 assert.equal(r.openings.length,p.openings.length);assert(r.openings.every((z,i)=>z.size===p.openings[i].size));assert(E.validate(r).ok);
 assert.equal(r.validation.space+r.validation.wall,1500000);assert(G.area(bed)<old.w*old.h);let svg=ctx.svg(r,true);assert(svg.includes((G.area(bed)/10000).toFixed(2)+' m²'));
 for(let t of bed.tiles)assert(svg.includes(`x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}"`));
 let model=D.build(r);for(let t of bed.tiles)assert(model.boxes.some(z=>z.kind==='floor'&&z.x===t.x&&z.y===t.y&&z.w===t.w&&z.d===t.h));
 assert(A.top(r,D).includes('clip-path="url(#ortho'));assert(!svg.includes('NaN'));
 console.log('PASS: selected court corner '+JSON.stringify(d)+'; real nonrectangular bedroom, correct area, apertures and 2D/3D geometry.');
}
let ext=W.extend(p,'v:rec:fr',-1);assert(ext.ok,ext.message);let t=ext.extension,strip={x:t.at,y:0,w:t.gap,h:t.from};assert(!ext.plan.rooms.some(r=>G.tiles(r).some(a=>G.over(a,strip))));assert(!ctx.svg(ext.plan,true).includes(`x="${strip.x}" y="0" width="${strip.w}" height="300" fill="#e4e9e2"`));console.log('PASS: front extension removed clear-space strip; underlying black wall rendered, not just a selection line.');
let q=W.apply(p,['v:cL:p','h:cL:b1'],{x:0,y:10}).plan;let r=W.apply(q,['h:cL:b1'],{x:0,y:5});assert(r.ok,r.message);assert.equal(by(r.plan,'cL').h,215);console.log('PASS: repeated local edit on nonrectangular room and restored data validation.');
assert(!W.apply(p,['v:cL:p','h:cL:b1'],{x:0,y:1000}).ok);
assert(p.rooms.every(r=>!r.tiles));console.log('PASS: generation remains rectangular; infeasible edit rejected.');

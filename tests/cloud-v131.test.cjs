const assert=require('node:assert/strict'),E=require('../www/engine'),F=require('../www/facade-details'),P=require('../www/facade-parametric'),G=require('../www/facade-geometry'),C=require('../www/facade-cloud');
const fs=require('fs');let count=0,solidCount=0;
for(let [width,length,compact,garage,beds,floors] of [[400,1500,true,false,0,2],[500,1500,true,false,1,1],[750,2000,false,true,1,2],[1000,1500,false,false,1,1],[1200,2500,false,true,3,3]]){
 let p=E.generate({width,length,compact,garage,beds,floors}).plans[0];if(!p)continue;
 let m=F.model(p),base=JSON.stringify(m),opt={main:'travertine',accent:'gray',slat:'wood',gate:'dark'};
 for(let v=1;v<=5;v++){
  let full=P.attach(m,P.generate(m,v,0,opt));let fullBefore=JSON.stringify(full), j=C.job(full,opt,{high:v%2===0,power:1.2});
  assert.equal(JSON.stringify(m),base);assert.equal(JSON.stringify(full),fullBefore);
  assert.equal(j.solids.length,P.boxes(full,opt).length);assert.equal(j.width,width);assert.equal(j.length,length);
  for(let [i,b] of P.boxes(full,opt).entries())assert.deepEqual(j.solids[i].triangles.flat(),G.triangles(b));
  assert.equal(j.drawings['front.svg'],F.elevation(full));assert.equal(j.drawings['front.dxf'],P.dxf(full));assert.deepEqual(JSON.parse(j.drawings['facade-geometry.json']),full);
  for(let f of full.levels){assert.equal(j.drawings[`top-${f.index}.svg`],F.top(full,f.index));assert.equal(j.drawings[`top-${f.index}.dxf`],P.dxf(full,'top',f.index));}
  assert(j.solids.every(s=>s.triangles.flat(2).every(Number.isFinite)));let nb=C.notebook(j);assert.equal(nb.nbformat,4);let code=nb.cells[2].source.join('');let encoded=code.match(/base64\.b64decode\('([^']+)'\)/g);assert.equal(encoded.length,2);let decode=x=>Buffer.from(x.split("'")[1],'base64').toString('utf8');assert.deepEqual(JSON.parse(decode(encoded[0])),j);assert.equal(decode(encoded[1]),C.script);assert.equal(C.script,fs.readFileSync(require('path').join(__dirname,'../docs/dar_render.py'),'utf8'));count++;solidCount+=j.solids.length;
  if(width===750&&floors===2&&v===3&&process.env.DAR_SAMPLE){fs.writeFileSync(process.env.DAR_SAMPLE,JSON.stringify(nb));}
 }
}
assert(count===25);console.log(`PASS v1.3.1: ${count} render packages, ${solidCount} solids; exact triangle equality; SVG/DXF equality; embedded notebook round-trip; no geometry mutation.`);

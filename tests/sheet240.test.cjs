'use strict';
// 2.4.0: prompts of the presentation sheet are built from the plan itself.
const assert=require('node:assert/strict'),S=require('../www/sheet240'),E=require('../www/engine'),fs=require('node:fs');
assert.equal(require('../www/structure188').VERSION,'2.5.0');
const plans=[E.generate({width:1250,length:2500,garage:true,beds:2,floors:2}).plans[0],E.generate({width:1000,length:2000,garage:true,beds:2,floors:2}).plans[0],E.generate({width:750,length:2000,garage:false,beds:2,floors:1}).plans[0]];
for(const p of plans){
 const P=S.prompts(p);
 for(const t of ['strict orthographic top view','No tilt','no text','no dimensions','no watermark',(p.config.width/100).toFixed(2)+' x '+(p.config.length/100).toFixed(2)+' m'])assert(P.three.includes(t),t);
 for(const [k] of S.SLOTS){
  const r=p.rooms.find(q=>q.kind===k);
  if(!r){assert.equal(P[k],'');continue}
  // The room's own size is in its prompt and in the 3D plan prompt.
  const size=(r.w/100).toFixed(2)+' m wide x '+(r.h/100).toFixed(2)+' m deep';
  assert(P[k].includes(size),k+' '+size);assert(P.three.includes((r.w/100).toFixed(2)+' x '+(r.h/100).toFixed(2)+' m'));
  // Every opening of the room is listed once.
  const n=p.openings.filter(o=>o.a===r.id||o.b===r.id).length;
  assert.equal(S.openings(p,r).length,n);assert.equal((P[k].match(/^- (door|window) /gm)||[]).length,n);
  assert(P[k].includes('No people, no text'));
 }
}
// 2.4.1: one prompt for the four interiors carries every room's size and openings.
for(const p of plans){
 const A=S.prompts(p).all,rs=S.SLOTS.map(([k])=>p.rooms.find(q=>q.kind===k)).filter(Boolean);
 assert(A.includes('Generate '+rs.length+' SEPARATE'));assert(A.includes('Do not merge them into a collage'));
 assert.equal((A.match(/^IMAGE \d+ - /gm)||[]).length,rs.length);
 for(const r of rs)assert(A.includes('exactly '+(r.w/100).toFixed(2)+' m wide x '+(r.h/100).toFixed(2)+' m deep'));
 assert.equal((A.match(/^- (door|window) /gm)||[]).length,rs.reduce((n,r)=>n+S.openings(p,r).length,0));
}
// Sides are read as seen on the plan: a known room with one opening on each wall.
{
 const p={config:{width:600,length:700},rooms:[{id:'a',kind:'bed',x:100,y:100,w:400,h:500}],openings:[
  {axis:'h',at:75,start:150,size:90,kind:'door',a:'a',b:'x'},{axis:'h',at:600,start:200,size:150,kind:'window',a:'a',b:'y'},
  {axis:'v',at:75,start:300,size:80,kind:'door',a:'z',b:'a'},{axis:'v',at:500,start:100,size:100,kind:'window',a:'a',b:'w'}]};
 assert.deepEqual(S.openings(p,p.rooms[0]),[
  'door 0.90 m wide on the top (street-side) wall, starting 0.50 m from the left corner',
  'window 1.50 m wide on the bottom (rear) wall, starting 1.00 m from the left corner',
  'door 0.80 m wide on the left wall, starting 2.00 m from the top corner',
  'window 1.00 m wide on the right wall, starting 0.00 m from the top corner']);
}
// 2.4.3: the sheet plan keeps room names and loses every dimension, caption and note.
{
 const p={config:{width:1000,length:2000}},src='<svg xmlns="x" viewBox="-95 -110 1190 2200"><rect/><text y="-6.4" font-weight="600">استقبال</text><text y="28.8" direction="ltr" font-size="26.56">4.00 × 6.00</text><text x="5" y="26" font-size="32">كراج 2.75×5.25</text><path d="M37 885H413" marker-start="url(#ar)" marker-end="url(#ar)"/><path d="M1 1h5" stroke="#9a652c"/><text data-size181="window" direction="ltr" x="9">85 × 150</text><text x="500" y="-84">الشارع • الأرضي</text><text x="500" y="-49" direction="ltr">10.00 m</text><text x="500" y="2039" font-size="24">دار العراق | مخطط أولي غير تنفيذي</text><text x="500" y="2065">الجدران الخارجية 25 سم • الداخلية 25 سم</text><text y="5">درج — صعود</text></svg>';
 const out=S.bare(src,p);
 assert(out.includes('viewBox="0 0 1000 2000"'));assert(!/\d/.test(out.replace(/<[^>]*>/g,'')),'no digit left in any text');
 for(const t of ['direction="ltr"','marker-','دار العراق','الجدران','الشارع'])assert(!out.includes(t),t);
 for(const t of ['>استقبال<','>كراج<','>درج — صعود<','stroke="#9a652c"'])assert(out.includes(t),t);
}
// The sheet has a slot for every picture and loads the prompt module before its user.
const html=fs.readFileSync(__dirname+'/../www/index.html','utf8');
for(const id of ['project156Facade','project240Three','project240Rec','project156Interior','project240Bed','project240Kit','project240Tools','project240Image'])assert(html.includes('id="'+id+'"'),id);
assert(html.indexOf('sheet240.js')<html.indexOf('project156-ui.js'));
console.log('sheet240 OK');

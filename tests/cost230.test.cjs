'use strict';
// Structural quantities for the cost sheet and the facade dimension sheet.
const assert=require('node:assert/strict'),S=require('../www/structure188'),Q=require('../www/cost230'),D=require('../www/dims230'),E=require('../www/engine'),fs=require('node:fs');
assert.equal(S.VERSION,'2.4.3');
const NEW={soil:110,soilNet:1,brick:18,eco:1,zoned:1,bar:12,prefer:1,pattern:0,site:1,subbase:300,footClasses:3,lever:1};
const layers=()=>{const l=S.layers();l[6].roof=0;return l};
for(const [w,l,f] of [[1000,2000,2],[1000,2000,1]]){
 const p=E.generate({width:w,length:l,garage:true,beds:2,floors:f}).plans[0],a=S.solve(p,NEW,layers()).result;
 const P=a.quantities.parts,sum=k=>P.slab[k]+P.ring[k]+P.foot[k]+P.frame[k];
 assert(Math.abs(sum('concrete')-a.quantities.concrete)<1e-9&&Math.abs(sum('steel')-a.quantities.steel)<1e-9);
 const rows=Q.rows(p,a,{brick:400,waste:7,floor:100});
 for(const r of rows)assert(Number.isFinite(r[2])&&r[2]>0,r[0]+' '+r[2]);
 const get=n=>rows.find(r=>r[0]===n)[2];
 assert(Math.abs(get('حصى خابط محدول')-w*l/1e4*.3)<1e-9);
 assert(Math.abs(get('خرسانة السقوف')-P.slab.concrete)<1e-9);
 assert(get('حديد التسليح')*1000>a.quantities.steel*1.07);assert(get('خرسانة الأساسات')>=P.foot.concrete);
 const r0=Q.rows(p,a,{brick:400,waste:0,floor:0});
 assert(r0.find(r=>r[0]==='حديد التسليح')[2]<get('حديد التسليح'));assert.equal(r0.find(r=>r[0]==='صبة الأرضية')[2],0);
}
// ---- 4. Raster of a known plan: one 4 x 5 m room with 25 cm walls on a 4.5 x 5.5 m plot.
{
 const f={config:{width:450,length:550,outer:25,inner:25},rooms:[{id:'a',kind:'bed',x:25,y:25,w:400,h:500}]},r=Q.raster(f);
 assert(Math.abs(r.rooms-20)<1e-9);assert(Math.abs(r.mass-24.75)<1e-9);assert(Math.abs(r.wall-4.75)<1e-9);
 // Street side is free (4.5 m); the two sides and the rear lie on the plot line.
 assert(Math.abs(r.free-4.5)<1e-9,'free '+r.free);assert(Math.abs(r.party-15.5)<1e-9,'party '+r.party);
}
// Stair concrete by hand: 2 flights of 8 treads 30 x 18, 1 m wide, waist 0.15, landing 2.1 x 1.0.
{
 const st={width:100,tread:30,rise:18,firstTreads:8,secondTreads:8,run:240,type:'u',axis:'y',w:210,h:340};
 const flight=Math.hypot(2.4,1.62)*.15+8*.5*.3*.18;
 assert(Math.abs(Q.stairConcrete(st,.15)-(2*flight+2.1*1.0*.15))<1e-9);
}
// 2.4.2: the Claude plans tab is removed; print selects are labelled; upload opens the phone's file browser.
assert(fs.readFileSync(__dirname+'/../www/claude230.js','utf8').length<200);
for(const f of ['index.html','workspace.js','workbench177.js'])assert(!/claude230|claude177|مخططات كلود/.test(fs.readFileSync(__dirname+'/../www/'+f,'utf8')),f);
const wb=fs.readFileSync(__dirname+'/../www/workbench177.js','utf8');assert(wb.includes('<label>حجم الورقة<select id="paper177">')&&wb.includes('<label>مقياس الرسم 1 إلى<select id="scale177"'));
const html=fs.readFileSync(__dirname+'/../www/index.html','utf8');
for(const id of ['project156Facade','project240Three','project240Rec','project156Interior','project240Bed','project240Kit'])assert(html.includes('<input id="'+id+'" type="file"/>'),id);
// ---- 6. Facade dimension sheet.
{
 const g={width:1000,floorHeight:324,roofParapet:45,levels:[
  {z:0,strips:[{x:25,w:400,y:275,height:324},{x:450,w:525,y:525,height:324}],openings:[{x:100,w:200,y:275,z:45,height:210,kind:'window'},{x:330,w:80,y:275,z:0,height:220,kind:'door'}]},
  {z:324,strips:[{x:25,w:950,y:200,height:324}],openings:[{x:150,w:240,y:200,z:384,height:203,kind:'window'}]}]};
 const o=D.openings(g);assert.deepEqual(o.map(x=>x.tag),['ش1','ب1','ش2']);assert.equal(o[2].sill,60);
 assert.deepEqual(D.chain(g,0),[0,25,100,300,330,410,425,450,975,1000]);
 const s=D.svg(g);for(const t of ['± 0.00','+ 3.24','+ 6.48','+ 6.93','10.00 م','ش2','يرجع 2.75 م'])assert(s.includes(t),t);
 assert(D.table(g).includes('2.40 × 2.03'));
}
console.log('cost230 OK');

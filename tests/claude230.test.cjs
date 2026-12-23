'use strict';
// 2.3.0: Claude plans tab, structural quantities for the cost sheet, facade dimension sheet.
const assert=require('node:assert/strict'),C=require('../www/claude230'),S=require('../www/structure188'),Q=require('../www/cost230'),D=require('../www/dims230'),E=require('../www/engine');
assert.equal(S.VERSION,'2.3.0');
const NEW={soil:110,soilNet:1,brick:18,eco:1,zoned:1,bar:12,prefer:1,pattern:0,site:1,subbase:300,footClasses:3,lever:1};
const layers=()=>{const l=S.layers();l[6].roof=0;return l};
const open=k=>/^(court|garage|access|front)$/.test(k);
// ---- 1. Geometry of the plan: inside the plot, no overlaps, and the rules it claims.
for(const [w,l,f,g] of [[1000,2000,2,true],[900,1800,2,false],[1100,2200,3,true],[1300,2600,2,true],[1000,2000,1,true],[1250,2500,2,false]]){
 const out=C.generate({width:w,length:l,floors:f,garage:g,outer:25,inner:25});
 assert(!out.error,w+'x'+l+' '+out.error);
 const p=out.plan,rs=p.rooms;
 for(const r of rs)assert(r.w>0&&r.h>0&&r.x>=25&&r.y>=0&&r.x+r.w<=w-25&&r.y+r.h<=l-25,'room in plot '+r.id+' '+w+'x'+l);
 for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const A=rs[i],B=rs[j];assert(!(A.x<B.x+B.w&&B.x<A.x+A.w&&A.y<B.y+B.h&&B.y<A.y+A.h),'overlap '+A.id+'/'+B.id)}
 const by=id=>rs.find(r=>r.id===id),hall=by('hall'),bath=by('bath'),rg=by('rg');
 assert(hall.h<=430,'living depth limited');assert(bath.w>=150&&bath.h>=200,'bath at least 1.5 x 2 m');
 assert(rg.kind==='court'&&rg.h>=125,'rear garden');assert(by('st').kind==='pass','kitchen store');
 // Each bedroom has a window on the rear garden, and a door on the distributor, not on the living room.
 for(const b of ['b1','b2']){
  assert(p.openings.some(o=>o.kind==='window'&&[o.a,o.b].includes(b)&&[o.a,o.b].includes('rg')),b+' window');
  assert(p.openings.some(o=>o.kind==='door'&&[o.a,o.b].includes(b)&&[o.a,o.b].includes('p')),b+' door');
 }
 // Openings sit inside their wall run.
 for(const o of p.openings)assert(o.start>=o.lo-1e-9&&o.start+o.size<=o.hi+1e-9,'opening in wall '+o.a+'-'+o.b+' '+w+'x'+l);
 assert.equal((p.levels||[]).length,f-1);
 if(f>1){
  const s=p.stair;assert(s&&s.type==='u'&&s.axis==='y'&&s.x===hall.x&&s.y>=hall.y&&s.y+s.h<=hall.y+hall.h,'stair on the left wall inside the living room');
  for(const u of p.levels){assert(!u.rooms.some(r=>r.kind==='kit'),'no second kitchen');assert(u.rooms.filter(r=>r.kind==='bed').length>=4,'upper bedrooms')}
 }
 // ---- 2. The structural engine accepts it with no failed check.
 if(w<=1100){
  const a=S.solve(p,NEW,layers()).result;
  assert.equal(a.status.fail,0,'structure '+w+'x'+l+'x'+f);assert.equal(a.status.missing,0);
  // ---- 3. Quantities: parts add up to the totals and the rows are positive.
  const P=a.quantities.parts,sum=k=>P.slab[k]+P.ring[k]+P.foot[k]+P.frame[k];
  assert(Math.abs(sum('concrete')-a.quantities.concrete)<1e-9&&Math.abs(sum('steel')-a.quantities.steel)<1e-9);
  const rows=Q.rows(p,a,{brick:400,waste:7,floor:100});
  for(const r of rows)assert(Number.isFinite(r[2])&&r[2]>0,r[0]+' '+r[2]);
  const get=n=>rows.find(r=>r[0]===n)[2];
  assert(Math.abs(get('حصى خابط محدول')-w*l/1e4*.3)<1e-9);
  assert(Math.abs(get('خرسانة السقوف')-P.slab.concrete)<1e-9);
  assert(get('حديد التسليح')*1000>a.quantities.steel*1.07,'steel includes fence, stair and waste');
  assert(get('خرسانة الأساسات')>=P.foot.concrete);
  // Zero waste and no ground slab change only their own rows.
  const r0=Q.rows(p,a,{brick:400,waste:0,floor:0});
  assert(r0.find(r=>r[0]==='حديد التسليح')[2]<get('حديد التسليح'));assert.equal(r0.find(r=>r[0]==='صبة الأرضية')[2],0);
 }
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
// ---- 5. Limits are reported, not drawn.
assert(C.generate({width:750,length:2000,floors:2}).error);assert(C.generate({width:1500,length:3000,floors:2}).error);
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
console.log('claude230 OK');

'use strict';
// 2.5.0: Claude maps tab • models from the app engine, hot kitchen annex, corner plots.
const assert=require('node:assert/strict'),M=require('../www/maps250'),S=require('../www/structure188'),G=require('../www/orthogonal'),fs=require('node:fs');
assert.equal(S.VERSION,'2.5.0');
const NEW={soil:110,soilNet:1,brick:18,eco:1,zoned:1,bar:12,prefer:1,pattern:0,site:1,subbase:300,footClasses:3,lever:1};
const layers=()=>{const l=S.layers();l[6].roof=0;return l};
const OPEN=/^(court|garage|access|front)$/;
function geo(f,tag){
 const {width:W,length:L}=f.config;
 for(const r of f.rooms)assert(r.w>0&&r.h>0&&r.x>=0&&r.y>=0&&r.x+r.w<=W&&r.y+r.h<=L,'room in plot '+r.id+' '+tag);
 for(let i=0;i<f.rooms.length;i++)for(let j=i+1;j<f.rooms.length;j++)for(const A of G.tiles(f.rooms[i]))for(const B of G.tiles(f.rooms[j]))
  assert(!(A.x<B.x+B.w&&B.x<A.x+A.w&&A.y<B.y+B.h&&B.y<A.y+A.h),'overlap '+f.rooms[i].id+'/'+f.rooms[j].id+' '+tag);
 for(const o of f.openings){assert(o.start>=o.lo-1e-6&&o.start+o.size<=o.hi+1e-6,'opening in wall '+o.a+'-'+o.b+' '+tag);assert(f.rooms.some(r=>r.id===o.a)&&f.rooms.some(r=>r.id===o.b),'opening rooms exist '+tag)}
}
// ---- reference table covers every area and every row is complete
for(const a of [60,100,150,200,250,300,600])assert(M.programme(1000,a*10));
for(const d of M.DB){for(const k of ['rec','kit','bath'])assert(d[k].length===2&&d[k][0]>0);for(const s of d.src)assert(/^https:\/\//.test(s.u)&&s.t)}
assert.equal(M.programme(1000,2000).id,'a200');assert.equal(M.programme(1250,2000).id,'a250');
let models=0,runs=0;
for(const [w,l] of [[750,2000],[1000,2000],[1000,3000],[1250,2000],[1250,2500],[1400,2200],[1500,2000],[2000,3000]])
 for(const plot of ['mid','right','left'])for(const hot of [false,true]){
  const r=M.models({width:w,length:l,floors:2,garage:true,beds:w>=1250?3:2},{plot,hot}),tag=w+'x'+l+' '+plot+(hot?' hot':'');
  assert(r.models.length>=1,'has models '+tag+' '+r.skipped.join());
  for(const q of r.models){
   models++;const p=q.plan;geo(p,tag);for(const u of p.levels||[])geo(u,tag+' upper');
   assert.equal((p.levels||[]).length,1,'two floors '+tag);
   if(hot){
    const h=p.rooms.find(t=>t.id==='hot');assert(h&&h.kind==='kit'&&h.w>=160&&h.h>=150,'hot kitchen '+tag);
    // it is entered from the kitchen and is a ground-floor annex only
    assert(p.openings.some(o=>o.kind==='door'&&[o.a,o.b].includes('hot')&&[o.a,o.b].some(id=>id!=='hot'&&p.rooms.find(t=>t.id===id)?.kind==='kit')),'hot door from kitchen '+tag);
    if(!p.corner250?.gates)assert(!p.levels[0].rooms.some(t=>t.id==='hot'),'annex has one storey '+tag);
   }
   if(plot!=='mid'){
    const right=plot==='right',W=p.config.width;assert.equal(p.corner250.side,plot);
    if(p.corner250.gates){
     // family door and car gate reach the side street
     const car=p.rooms.find(t=>t.id==='car'),fam=p.rooms.find(t=>t.id==='fam');
     assert(right?car.x+car.w===W&&fam.x+fam.w===W:car.x===0&&fam.x===0,'side gates '+tag);
     assert(p.rooms.filter(t=>t.kind==='bed').length===3);
    }else{
     const edge=t=>right?t.x+t.w===W-25:t.x===25;
     assert(!p.rooms.some(t=>t.kind==='court'&&edge(t)&&p.rooms.some(n=>!n.tiles&&!OPEN.test(n.kind)&&n.y===t.y&&n.h===t.h&&(right?n.x+n.w+25===t.x:t.x+t.w+25===n.x))),'side light well merged '+tag);
     const win=p.openings.filter(o=>o.street250===plot);assert(win.length>=2,'side street windows '+tag);
     for(const o of win)assert(o.axis==='v'&&o.at===(right?W-25:0)&&o.kind==='window');
     for(const u of p.levels)assert(u.openings.some(o=>o.street250===plot),'upper side windows '+tag);
    }
   }
   if(w<=1250&&l===2000&&q===r.models[0]&&(hot||plot==='right')){const a=S.solve(p,NEW,layers()).result;runs++;assert.equal(a.status.fail,0,'structure '+tag);assert.equal(a.status.missing,0)}
  }
 }
assert(models>100&&runs>=8,[models,runs]);
// ---- the corner model exists only inside its stated range, in both hands
assert(M.cornerModel({width:1250,length:2000,floors:2},'right',true));assert(M.cornerModel({width:1600,length:2600,floors:1},'left',false));
assert.equal(M.cornerModel({width:1000,length:2000,floors:2},'right',true),null);assert.equal(M.cornerModel({width:1250,length:1800,floors:2},'right',true),null);
// mirror twice gives the plan back
{const p=M.models({width:1000,length:2000,floors:1,garage:true,beds:2},{}).models[0].plan,k=JSON.stringify([p.rooms,p.openings]);M.mirror(M.mirror(p));assert.equal(JSON.stringify([p.rooms,p.openings]),k)}
// ---- hot kitchen leaves the kitchen itself and the house rooms as they were
{const E=require('../www/engine'),b=E.generate({width:1250,length:2000,garage:true,beds:3,floors:2}).plans[0],h=M.addHot(b).plan;
 for(const r of b.rooms.filter(t=>!OPEN.test(t.kind)))assert.deepEqual(h.rooms.find(t=>t.id===r.id),r,r.id);
 const hot=h.rooms.find(t=>t.id==='hot'),K=b.rooms.find(t=>t.kind==='kit');assert.equal(hot.y+hot.h+25,K.y);assert.equal(hot.x+hot.w,K.x+K.w);
 assert.deepEqual([hot.w,hot.h],[240,160]);assert(M.addHot(h).plan.rooms.filter(t=>t.id==='hot').length===1);}
// ---- the tab is wired without touching the other tabs' lists
const ws=fs.readFileSync(__dirname+'/../www/workspace.js','utf8'),html=fs.readFileSync(__dirname+'/../www/index.html','utf8');
assert(ws.includes("['cmaps177','خرائط كلود']")&&ws.includes("'compact','cmaps177','edit','plan'"));
for(const t of ["['normal'","['iraqi'","['compact'","['edit'","['plan','البلان']"])assert(ws.includes(t),t);
assert(html.indexOf('maps250.js')>html.indexOf('engine.js')&&html.indexOf('maps250.js')<html.indexOf('workbench177.js'));
console.log('maps250 OK',models,'models',runs,'structural runs');

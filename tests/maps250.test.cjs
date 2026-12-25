'use strict';
// Claude maps tab • models from the app engine, hot kitchen annex; 2.6.0: corner plots with a side passage.
const assert=require('node:assert/strict'),M=require('../www/maps250'),S=require('../www/structure188'),G=require('../www/orthogonal'),fs=require('node:fs');
assert.equal(S.VERSION,'2.6.0');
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
const E=require('../www/engine');let models=0,runs=0,corners=0;
for(const [w,l] of [[750,2000],[1000,2000],[1000,3000],[1250,2000],[1250,2500],[1400,2200],[1500,2000],[2000,3000]])
 for(const plot of ['mid','right','left'])for(const hot of [false,true]){
  const cfg={width:w,length:l,floors:2,garage:true,beds:w>=1250?3:2},r=M.models(cfg,{plot,hot}),tag=w+'x'+l+' '+plot+(hot?' hot':'');
  if(plot!=='mid'&&w<1000){assert.equal(r.models.length,0);assert(r.skipped[0].includes('10 م'));continue}
  if(plot!=='mid'&&hot)assert(r.skipped.some(x=>x.includes('المطبخ الحار لا يُجمع')),'hot with corner is reported '+tag);
  assert(r.models.length>=1,'has models '+tag+' '+r.skipped.join());
  for(const q of r.models){
   models++;const p=q.plan;geo(p,tag);for(const u of p.levels||[])geo(u,tag+' upper');
   assert.equal((p.levels||[]).length,1,'two floors '+tag);
   if(hot&&plot==='mid'){
    const h=p.rooms.find(t=>t.id==='hot');assert(h&&h.kind==='kit'&&h.w>=160&&h.h>=150,'hot kitchen '+tag);
    // it is entered from the kitchen and is a ground-floor annex only
    assert(p.openings.some(o=>o.kind==='door'&&[o.a,o.b].includes('hot')&&[o.a,o.b].some(id=>id!=='hot'&&p.rooms.find(t=>t.id===id)?.kind==='kit')),'hot door from kitchen '+tag);
    assert(!p.levels[0].rooms.some(t=>t.id==='hot'),'annex has one storey '+tag);
   }
   if(plot!=='mid'){
    const right=plot==='right',W=p.config.width,L=p.config.length,s=p.rooms.find(t=>t.id==='side250'),tg=tag+' '+p.variant;
    assert.deepEqual(p.corner250,{side:plot,passage:125});assert(s&&s.kind==='court'&&s.w===125&&s.x===(right?W-150:25),'passage inside the plot '+tg);
    assert(!p.rooms.some(t=>t.id==='hot'),'no annex in the passage '+tg);
    // always on the kitchen side
    const kit=p.rooms.find(t=>t.id==='kit');assert(right?kit.x+kit.w/2>W/2:kit.x+kit.w/2<W/2,'kitchen side '+tg);
    // open to the front: an open room, not a wall, right above it
    assert(p.rooms.some(t=>/^(front|access|garage)$/.test(t.kind)&&t.y+t.h===s.y&&t.x<s.x+s.w&&s.x<t.x+t.w),'open to the front '+tg);
    // ends at the last room on that side, which keeps the full width and has a window on it
    const end=p.rooms.find(t=>t.y===s.y+s.h+25&&(right?t.x+t.w===W-25:t.x===25));assert(end&&end.y+end.h===L-25,'ends at the last room '+tg);
    assert(p.openings.some(o=>o.kind==='window'&&o.a===end.id&&o.b==='side250'&&o.axis==='h'&&o.at===s.y+s.h&&o.start>=s.x&&o.start+o.size<=s.x+s.w),'end room window on the passage '+tg);
    // nothing of the house sticks into it, and the light well on that side is gone
    for(const t of p.rooms)if(t!==s&&t.id!=='gate250')for(const A of G.tiles(t))assert(!(A.x<s.x+s.w+25&&s.x-25<A.x+A.w&&A.y<s.y+s.h&&s.y<A.y+A.h)||(right?A.x+A.w<=s.x-25:A.x>=s.x+s.w+25),'wall beside the passage '+t.id+' '+tg);
    // reception, bedrooms and length are those of the ordinary plan
    const src=E.generate({...cfg,floors:1}).plans.concat(E.generate({...cfg,floors:1,beds:M.programme(w,l).beds}).plans||[],E.generate({...cfg,floors:1,garage:false}).plans||[]).find(z=>z.variant+'-corner250'===p.variant&&z.rooms.filter(t=>t.kind==='bed').length===p.rooms.filter(t=>t.kind==='bed').length);
    assert(src,'source plan '+tg);
    for(const o of src.rooms.filter(t=>t.kind==='bed'||t.kind==='rec')){const n=p.rooms.find(t=>t.id===o.id);assert(n.w===o.w&&n.h===o.h&&n.y===o.y,'unchanged '+o.id+' '+tg)}
    const ar=(P,id)=>G.area(P.rooms.find(t=>t.id===id));if(kit!==end)assert(ar(src,'kit')+ar(src,'hall')>ar(p,'kit')+ar(p,'hall'),'width came out of the kitchen and hall '+tg);
    // windows on it, and a gate opposite the door when there is one
    const on=p.openings.filter(o=>o.b==='side250');assert(on.length>=2,'openings on the passage '+tg);
    for(const o of on.filter(o=>o.axis==='v'))assert.equal(o.at,right?W-175:150,'on the passage wall '+tg);
    const door=on.find(o=>o.kind==='door'),gate=p.rooms.find(t=>t.id==='gate250');assert.equal(!!door,!!gate,'gate with door '+tg);
    if(door){assert(gate.x===(right?W-25:0)&&gate.w===25&&gate.y<=door.start&&gate.y+gate.h>=door.start+door.size,'gate opposite the door '+tg);assert(['hall','pass'].includes(p.rooms.find(t=>t.id===door.a).kind))}
    for(const u of p.levels){assert(u.rooms.some(t=>t.id==='side250'),'passage stays open above '+tg);assert.equal(u.corner250.side,plot);assert(!u.openings.some(o=>o.kind==='door'&&o.b==='side250'),'no door to the void above '+tg)}
    corners++;
   }
   if(w<=1250&&l===2000&&q===r.models[0]&&(plot==='mid'?hot:!hot)){const a=S.solve(p,NEW,layers()).result;runs++;assert.equal(a.status.fail,0,'structure '+tag);assert.equal(a.status.missing,0)}
  }
 }
assert(models>90&&runs>=6&&corners>=40,[models,runs,corners]);
// ---- short plots: whatever closes the house on that side is treated as the bedroom is
{const r=M.models({width:1250,length:1500,floors:2,garage:true,beds:1},{plot:'right'});assert(r.models.length>=1);const p=r.models[0].plan,s=p.rooms.find(t=>t.id==='side250'),end=p.rooms.find(t=>t.y===s.y+s.h+25&&t.x+t.w===1225);assert(end&&end.kind!=='court');assert(p.openings.some(o=>o.a===end.id&&o.b==='side250'&&o.kind==='window'))}
// ---- one floor: no stair, the hall keeps a window on the passage
{const p=M.models({width:1000,length:2000,floors:1,garage:true,beds:2},{plot:'left'}).models[0].plan;assert(!p.levels&&!p.stair);assert(p.openings.filter(o=>o.b==='side250'&&o.a==='hall').length>=1);geo(p,'one floor')}
// flip twice gives the plan back
{const p=M.models({width:1000,length:2000,floors:1,garage:true,beds:2},{}).models[0].plan,k=JSON.stringify([p.rooms,p.openings]);M.flip(M.flip(p));assert.equal(JSON.stringify([p.rooms,p.openings]),k)}
// ---- hot kitchen leaves the kitchen itself and the house rooms as they were
{const b=E.generate({width:1250,length:2000,garage:true,beds:3,floors:2}).plans[0],h=M.addHot(b).plan;
 for(const r of b.rooms.filter(t=>!OPEN.test(t.kind)))assert.deepEqual(h.rooms.find(t=>t.id===r.id),r,r.id);
 const hot=h.rooms.find(t=>t.id==='hot'),K=b.rooms.find(t=>t.kind==='kit');assert.equal(hot.y+hot.h+25,K.y);assert.equal(hot.x+hot.w,K.x+K.w);
 assert.deepEqual([hot.w,hot.h],[240,160]);assert(M.addHot(h).plan.rooms.filter(t=>t.id==='hot').length===1);}
// ---- the tab is wired without touching the other tabs' lists
const ws=fs.readFileSync(__dirname+'/../www/workspace.js','utf8'),html=fs.readFileSync(__dirname+'/../www/index.html','utf8');
assert(ws.includes("['cmaps177','خرائط كلود']")&&ws.includes("'compact','cmaps177','edit','plan'"));
for(const t of ["['normal'","['iraqi'","['compact'","['edit'","['plan','البلان']"])assert(ws.includes(t),t);
assert(html.indexOf('maps250.js')>html.indexOf('engine.js')&&html.indexOf('maps250.js')<html.indexOf('workbench177.js'));
console.log('maps250 OK',models,'models',corners,'corner plans',runs,'structural runs');

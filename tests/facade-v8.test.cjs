/* V8 composer: mandatory geometric constraints over the generator's full size range.
   Not an aesthetic or similarity test. */
const A=require('node:assert/strict'),E=require('../www/engine'),F=require('../www/facade-details'),C=require('../www/facade-composer-v8'),U=require('../www/facade-upgrade'),B=require('../www/facade-massing-v5'),S=require('../www/facade-studio'),G=require('../www/facade-glb-v4'),D=require('../www/project156');
const sizes=[[350,1600],[400,1500],[500,1500],[600,2000],[750,2000],[1000,2000],[1200,2500],[1500,3000],[2000,4000],[3000,5000]];
const styles=process.env.ALL_STYLES?C.styles:C.styles.filter((s,i)=>i%4===0||['v8-7453','v8-7463','v8-7460','v8-7459','v8-7456'].includes(s.id));
let plans=0,builds=0,skips=[];
for(const [width,length] of sizes)for(const floors of [1,2,3]){let o={width,length,floors,beds:1,garage:width>=750};let p=E.generate(o).plans[0];if(!p){o.garage=false;p=E.generate(o).plans[0];}if(!p&&width<750){o.compact=true;o.beds=0;p=E.generate(o).plans[0];}if(!p){skips.push([width,length,floors]);continue;}plans++;const snap=JSON.stringify(p);
 for(const s of styles)for(const mode of ['reference','wall'])for(const allow of [false,true]){
  if(mode==='wall'&&!allow&&[p,...(p.levels||[])].some(f=>(f.balconies||[]).length))continue; // removal needs approval (same rule as V4.7)
  const q=C.prepare(p,s.id,mode,allow);A.equal(JSON.stringify(p),snap,'input plan mutated');if(!allow)A.equal(JSON.stringify(q.plan),snap,'locked plan changed');
  A(U.valid(q.plan)&&E.validate(q.plan).ok,'invalid plan');A.deepEqual([p,...(p.levels||[])].map(f=>f.openings.length),[q.plan,...(q.plan.levels||[])].map(f=>f.openings.length),'opening deleted');
  const m=F.model(q.plan),op=m.levels.flatMap(f=>f.openings.map(o=>({x:o.x,y:0,z:o.z,w:o.w,d:o.y+1,h:o.height}))),walk=m.levels.flatMap(f=>f.balconies.filter(b=>b.w>12&&b.h>7).map(b=>({x:b.x+6,y:b.y+7,z:f.z,w:b.w-12,d:b.h-7,h:220})));
  const gs=C.alternatives(q.plan,s.id,q.want);A.equal(gs.length,5);
  for(const g of gs){builds++;A.deepEqual(g.levels,m.levels);A.equal(g.referenceSimilarity,null);A(g.balconyParts.length>0);
   A(g.balconyParts.every(e=>[e.x,e.y,e.z,e.w,e.d,e.h].every(Number.isFinite)&&e.x>=0&&e.y>=0&&e.z>=0&&Math.min(e.w,e.d,e.h)>0&&e.x+e.w<=width+.011&&e.y+e.d<=length+.011),'part outside plot');
   const solids=g.balconyParts.filter(e=>!/guard|gate|plant/.test(e.kind));A(solids.every(e=>!op.some(o=>B.hit(e,o))),'opening covered');A(solids.every(e=>!walk.some(o=>B.hit(e,o))),'balcony walking area blocked');
   if(mode==='wall')A(!g.balconyParts.some(e=>/guard/.test(e.kind)));}
  if(s.id==='v8-7453'&&mode==='reference'){const g=gs[0],sc=S.scene(q.plan,g);A(m.levels.flatMap(f=>f.openings).every(o=>sc.openings.some(a=>a.x===o.x&&a.y===o.y&&a.z===o.z)),'opening missing in 3D');A.equal(new DataView(G.exportGLB(q.plan,g).buffer).getUint32(0,true),0x46546c67);A(D.sheets(g).length>=floors);}
 }}
console.log(JSON.stringify({plans,builds,styles:styles.length,skips,similarityMeasured:false}));A(plans>0);

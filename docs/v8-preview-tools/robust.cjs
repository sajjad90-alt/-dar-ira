// Robustness: every V8 style x 5 variants x 14 plans x {M1, M2} x {reference, wall}; checks the mandatory constraints.
const {plan,CASES}=require('./cases.cjs');const W=process.env.WWW||'/home/claude/dev/www';
const C=require(W+'/facade-composer-v8'),F=require(W+'/facade-details'),B=require(W+'/facade-massing-v5'),S=require(W+'/facade-studio'),E=require(W+'/engine'),U=require(W+'/facade-upgrade'),G=require(W+'/facade-glb-v4'),D=require(W+'/project156');
let st={plans:0,builds:0,errors:[],blocked:0,walkHits:0,missing:0,outOfPlot:0,openingCountChanged:0,invalidPlans:0,lockedChanged:0,glbOK:0,sheetsOK:0},t=Date.now();
for(const c of CASES){const p=plan(c[1],c[2],c[3],c[4],c[5]||1);if(!p)continue;st.plans++;const snap=JSON.stringify(p);
 for(const s of C.styles)for(const mode of ['reference','wall'])for(const allow of [false,true]){let q;try{q=C.prepare(p,s.id,mode,allow);}catch(e){st.errors.push(c[0]+' '+s.id+' prep '+e.message);continue;}
  if(JSON.stringify(p)!==snap)st.errors.push('input mutated');if(!allow&&JSON.stringify(q.plan)!==snap)st.lockedChanged++;
  if(!(U.valid(q.plan)&&E.validate(q.plan).ok))st.invalidPlans++;
  if([p,...(p.levels||[])].map(f=>f.openings.length).join()!==[q.plan,...(q.plan.levels||[])].map(f=>f.openings.length).join())st.openingCountChanged++;
  const m=F.model(q.plan),op=m.levels.flatMap(f=>f.openings.map(o=>({x:o.x,y:0,z:o.z,w:o.w,d:o.y+1,h:o.height}))),walk=m.levels.flatMap(f=>f.balconies.filter(b=>b.w>12&&b.h>7).map(b=>({x:b.x+6,y:b.y+7,z:f.z,w:b.w-12,d:b.h-7,h:220})));
  let gs;try{gs=C.alternatives(q.plan,s.id,q.want);}catch(e){st.errors.push(c[0]+' '+s.id+' '+mode+' '+e.message);continue;}
  for(const g of gs){st.builds++;const solids=g.balconyParts.filter(e=>!/guard|gate|plant/.test(e.kind));
   st.blocked+=solids.filter(e=>op.some(o=>B.hit(e,o))).length;st.walkHits+=solids.filter(e=>walk.some(o=>B.hit(e,o))).length;
   st.outOfPlot+=g.balconyParts.filter(e=>!(e.x>=0&&e.y>=0&&e.z>=0&&e.x+e.w<=m.width+.011&&e.y+e.d<=m.length+.011)).length;}
  const g=gs[0];if(s.id==='v8-7453'&&mode==='reference'){const sc=S.scene(q.plan,g);st.missing+=m.levels.flatMap(f=>f.openings).filter(o=>!sc.openings.some(a=>a.x===o.x&&a.y===o.y&&a.z===o.z)).length;
   if(new DataView(G.exportGLB(q.plan,g).buffer).getUint32(0,true)===0x46546c67)st.glbOK++;if(D.sheets(g).length>=c[3])st.sheetsOK++;}
 }}
st.seconds=(Date.now()-t)/1000;st.errorsCount=st.errors.length;st.errors=st.errors.slice(0,12);console.log(JSON.stringify(st,null,1));

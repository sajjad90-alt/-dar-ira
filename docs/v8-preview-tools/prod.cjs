// Production of the comparison set: same plan + same cameras for V4.7 (v163) and V8.
const fs=require('fs');const {plan}=require('./cases.cjs');
const W8='/home/claude/dev/www',W3='/home/claude/src163/www';
const C=require(W8+'/facade-composer-v8'),F=require(W8+'/facade-details'),B=require(W8+'/facade-massing-v5'),S8=require(W8+'/facade-studio'),G8=require(W8+'/facade-glb-v4'),E=require(W8+'/engine'),U=require(W8+'/facade-upgrade');
const H=require(W3+'/facade-hybrid-v47'),S3=require(W3+'/facade-studio');
const planSvg=require('./plansvg.cjs');
const OUT='/home/claude/out/prod';fs.mkdirSync(OUT,{recursive:true});
const SET=[
 ['01','A',400,1500,2,false,1,'7460',false],['02','N',500,1500,1,false,1,'7465',false],['03','B',500,2000,2,false,1,'7463',true],
 ['04','C',600,2000,2,false,1,'7457',true],['05','L',600,2000,3,false,1,'7470',false],['06','E',750,2000,1,true,1,'7456',false],
 ['07','D',750,2000,2,true,1,'7453',true],['08','J',750,2000,3,true,1,'7467',true],['09','G',1000,2000,1,true,2,'7454',false],
 ['10','F',1000,2000,2,true,2,'7466',true],['11','M',1000,2500,3,true,2,'7459',false],['12','H',1200,2500,2,true,2,'7469',true],
 ['13','I',1200,2500,3,true,2,'7464',true],['14','K',1500,3000,2,true,2,'7458',false]];
const index=[];
for(const [no,cid,w,l,fl,gar,beds,ref,m2] of SET){const p=plan(w,l,fl,gar,beds);const dir=`${OUT}/${no}`;fs.mkdirSync(dir,{recursive:true});
 const rec={no,case:cid,width:w,length:l,floors:fl,garage:p.config.garage,beds:p.config.beds,style:'v8-'+ref,method2:m2,checks:{}};
 fs.writeFileSync(`${dir}/plan-original.json`,JSON.stringify(p));planSvg(p).forEach(x=>fs.writeFileSync(`${dir}/plan-original-L${x.level}.svg`,x.svg));
 // v163 locked (Method 1) on the identical plan
 const q3=H.prepare(p,'v47-7453','reference',false),g3=H.build(q3.plan,'v47-7453',q3.want);fs.writeFileSync(`${dir}/v163-m1.g.json`,JSON.stringify(g3));fs.writeFileSync(`${dir}/v163-m1.plan.json`,JSON.stringify(q3.plan));
 let r=S3.render(q3.plan,g3,'center',900);fs.writeFileSync(`${dir}/v163-m1-oldrenderer.rgba`,r.maps.beauty);fs.writeFileSync(`${dir}/v163-m1-oldrenderer.json`,JSON.stringify({w:r.w,h:r.h}));
 for(const allow of m2?[false,true]:[false]){const tag=allow?'m2':'m1';const q=C.prepare(p,'v8-'+ref,'reference',allow);const g=C.build(q.plan,'v8-'+ref,q.want,0);
  fs.writeFileSync(`${dir}/v8-${tag}.plan.json`,JSON.stringify(q.plan));fs.writeFileSync(`${dir}/v8-${tag}.g.json`,JSON.stringify(g));fs.writeFileSync(`${dir}/v8-${tag}.glb`,Buffer.from(G8.exportGLB(q.plan,g)));
  if(allow)planSvg(q.plan).forEach(x=>fs.writeFileSync(`${dir}/plan-v8-m2-L${x.level}.svg`,x.svg));
  let rr=S8.render(q.plan,g,'center',900);fs.writeFileSync(`${dir}/v8-${tag}-oldrenderer.rgba`,rr.maps.beauty);fs.writeFileSync(`${dir}/v8-${tag}-oldrenderer.json`,JSON.stringify({w:rr.w,h:rr.h}));
  const m=F.model(q.plan),op=m.levels.flatMap(f=>f.openings.map(o=>({x:o.x,y:0,z:o.z,w:o.w,d:o.y+1,h:o.height}))),walk=m.levels.flatMap(f=>f.balconies.filter(b=>b.w>12&&b.h>7).map(b=>({x:b.x+6,y:b.y+7,z:f.z,w:b.w-12,d:b.h-7,h:220})));
  const solids=g.balconyParts.filter(e=>!/guard|gate|plant/.test(e.kind)),sc=S8.scene(q.plan,g);
  rec.checks[tag]={planValid:U.valid(q.plan)&&E.validate(q.plan).ok,openingsPerFloorBefore:[p,...(p.levels||[])].map(f=>f.openings.length),openingsPerFloorAfter:[q.plan,...(q.plan.levels||[])].map(f=>f.openings.length),
   openingsBlocked:solids.filter(e=>op.some(o=>B.hit(e,o))).length,balconyWalkBlocked:solids.filter(e=>walk.some(o=>B.hit(e,o))).length,openingsMissingIn3D:m.levels.flatMap(f=>f.openings).filter(o=>!sc.openings.some(a=>a.x===o.x&&a.y===o.y&&a.z===o.z)).length,
   partsOutsidePlot:g.balconyParts.filter(e=>!(e.x>=0&&e.y>=0&&e.x+e.w<=m.width+.011&&e.y+e.d<=m.length+.011)).length,planChanged:q.changed,planChanges:q.notes||[],parts:g.balconyParts.length,triangles:sc.triangles.length,roles:g.v8.roles};
 }
 index.push(rec);console.log(no,cid,ref,JSON.stringify(Object.fromEntries(Object.entries(rec.checks).map(([k,v])=>[k,[v.planValid,v.openingsBlocked,v.balconyWalkBlocked,v.openingsMissingIn3D,v.partsOutsidePlot,v.planChanges.length]]))));}
fs.writeFileSync(`${OUT}/index.json`,JSON.stringify(index,null,1));

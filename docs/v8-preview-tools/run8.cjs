const fs=require('fs');const {plan,CASES}=require('./cases.cjs');const W=process.env.WWW||'/home/claude/dev/www';
const C=require(W+'/facade-composer-v8'),F=require(W+'/facade-details'),B=require(W+'/facade-massing-v5'),S=require(W+'/facade-studio'),G=require(W+'/facade-glb-v4');
const out=process.argv[2],only=process.argv[3]?process.argv[3].split(','):null,style=process.argv[4]||'v8-7453',variant=+(process.argv[5]||0);fs.mkdirSync(out,{recursive:true});
for(const c of CASES){if(only&&!only.includes(c[0]))continue;const p=plan(c[1],c[2],c[3],c[4],c[5]||1);for(const allow of [false,true]){const tag=c[0]+(allow?'-m2':'-m1');const t=Date.now();
 try{const q=C.prepare(p,style,'reference',allow);const g=C.build(q.plan,style,q.want,variant);const m=F.model(q.plan);
  const op=m.levels.flatMap(f=>f.openings.map(o=>({x:o.x,y:0,z:o.z,w:o.w,d:o.y+1,h:o.height})));const bad=g.balconyParts.filter(e=>!/guard|gate/.test(e.kind)&&op.some(o=>B.hit(e,o)));
  const sc=S.scene(q.plan,g);const miss=m.levels.flatMap(f=>f.openings).filter(o=>!sc.openings.some(a=>a.x===o.x&&a.y===o.y&&a.z===o.z));
  const n0=[p,...(p.levels||[])].map(f=>f.openings.length).join(','),n1=[q.plan,...(q.plan.levels||[])].map(f=>f.openings.length).join(',');
  fs.writeFileSync(`${out}/${tag}.plan.json`,JSON.stringify(q.plan));fs.writeFileSync(`${out}/${tag}.g.json`,JSON.stringify(g));fs.writeFileSync(`${out}/${tag}.glb`,Buffer.from(G.exportGLB(q.plan,g)));
  console.log(tag,c.slice(1).join('/'),'parts',g.balconyParts.length,'blocked',bad.length,'missingOpenings',miss.length,'openings',n0,'->',n1,'changed',q.changed,(Date.now()-t)+'ms',bad.slice(0,2).map(e=>e.kind).join());
 }catch(e){console.log(tag,'ERR',e.stack.split('\n').slice(0,3).join(' | '));}}}

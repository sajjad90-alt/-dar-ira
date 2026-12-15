const fs=require('fs');const {plan}=require('./cases.cjs');const C=require('/home/claude/dev/www/facade-composer-v8');
const O='/home/claude/out/div';fs.mkdirSync(O,{recursive:true});const jobs=[];
const p=plan(750,2000,2,true,1);
for(const s of C.styles){const q=C.prepare(p,s.id,'reference',true);const g=C.build(q.plan,s.id,q.want,0);fs.writeFileSync(`${O}/${s.ref}.plan.json`,JSON.stringify(q.plan));fs.writeFileSync(`${O}/${s.ref}.g.json`,JSON.stringify(g));jobs.push({name:'styles/'+s.ref,planFile:`${O}/${s.ref}.plan.json`,gFile:`${O}/${s.ref}.g.json`,view:'persp',w:800,h:700});}
const q=C.prepare(p,'v8-7453','reference',false);for(let v=0;v<5;v++){const g=C.build(q.plan,'v8-7453',q.want,v);fs.writeFileSync(`${O}/var${v}.plan.json`,JSON.stringify(q.plan));fs.writeFileSync(`${O}/var${v}.g.json`,JSON.stringify(g));jobs.push({name:'variants/v'+v,planFile:`${O}/var${v}.plan.json`,gFile:`${O}/var${v}.g.json`,view:'front',w:800,h:700});}
fs.writeFileSync('/tmp/divjobs.json',JSON.stringify(jobs));

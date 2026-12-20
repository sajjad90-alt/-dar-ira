/* Street coordinates in cm. Existing floor geometry is read-only. */
(function(root){
'use strict';
const node=typeof module==='object', C=node?require('./facade-composer-v8'):root.HouseFacadeComposerV8,
 V=node?require('./facade-v9'):root.HouseFacadeV9,B=node?require('./facade-massing-v5'):root.HouseFacadeMassingV5;
// feature, preferred frame side, accent, frame reach, upper band height, fin pitch
const profiles={
7452:['wing',1,'stone',142,48,16],7453:['tower',1,'brick',155,66,13],
7454:['panel',-1,'travertine',110,54,17],7455:['blade',0,'white',168,60,10],
7456:['float',0,'wood',125,32,15],7457:['box',0,'travertine',182,65,10],
7458:['belt',-1,'travertine',115,43,13],7459:['step',1,'white',160,50,12],
7460:['portal',0,'brick',135,58,15],7461:['axis',1,'travertine',155,60,11],
7462:['corner',-1,'concrete',143,52,14],7463:['stonebox',0,'travertine',135,59,13],
7464:['twins',0,'travertine',130,57,16],7465:['woodroof',0,'wood',104,45,17],
7466:['wrap',1,'white',166,63,14],7467:['shaft',1,'stone',145,51,15],
7468:['plate',0,'travertine',150,35,14],7469:['screen',-1,'travertine',153,54,9],
7470:['deep',0,'brick',192,68,12],7471:['strata',0,'travertine',125,41,15]};
const titles=['صندوق غائر','جناح ممتد','محور رأسي'];
function alternatives(plan,id,want='both',prefs={},seed=Math.floor(Math.random()*4294967296)){
 const s=V.get(id),c=C.context(plan),{W,H,Z,N,Lg}=c,bs=C.bays(c).filter(b=>!b.guest);
 if(!bs.length)throw Error('لا يوجد جدار أمامي صالح');
 const special=s.ref==='7461',axis171=node?require('./axis171'):root.Axis171;
 const refs=node?require('./references172'):root.References172,profile=refs.designs[s.ref];
 const feature=profiles[s.ref][0],finish=profiles[s.ref][2];
 const fit=prefs.axisMode==='fit',twins=fit&&s.ref==='7454';
 const base=C.compose(plan,twins?{...s.recipe,gate:'vbar',accent:'white'}:special?{...s.recipe,guard:'bars',gate:'hslat'}:s.recipe,0,want),garage=c.paths.find(q=>q.kind==='garage');
 const cutters=[...c.clear,...c.walk,...c.mass,...c.paths.map(p=>({...p,y:c.ft,d:Math.max(0,p.d-c.ft)}))];
 return titles.map((title,v)=>{
 let rand=(seed^Number(s.ref)^(v<<24))>>>0;
 const jitter=k=>Math.floor(((rand=(Math.imul(1664525,rand)+1013904223)>>>0)/4294967296)*k);
 const accent=prefs.accent||finish, frame=prefs.main||'white';
 const solids=[],roles=[],balconies=[],guards=[];
 function add(kind,x,y,z,w,d,h,material){
   w=Math.min(W,x+w)-Math.max(0,x);d=Math.min(Lg,y+d)-Math.max(0,y);
   if(Math.min(w,d,h)<1.5||z<0)return;
   solids.push({kind,type:kind,x:Math.max(x,0),y:Math.max(y,0),z,w,d,h,material,level:Math.min(N-1,Math.floor((z+1)/H)),balcony:'BUILDING'});
 }
 function spots(x,y,z,w){
   for(let i=1;i<=3;i++){
    let a=x+Math.round(w*i/4);
    add('v8-downlight',a-6,y,z-4,12,12,4,'dark');add('v8-downlight-led',a-4,y+2,z-6,8,8,2,'led');
   }
 }
 const paint=twins?(node?require('./reference181'):root.Ref181).twins:(special?axis171:refs).build;
 const remarks=paint({ref:s.ref,c,v,want,add,spots,roles,guards,balconies,garage,jitter,mode:prefs.axisMode});
 const valid=t=>Math.min(t.w,t.h,t.d)>=1.5;
 const shell=B.union(solids.flatMap(e=>cutters.reduce((a,q)=>a.flatMap(t=>B.subtract(t,q)),[e]).filter(valid))).filter(valid);
 const parts=[...shell,...guards,...base.parts.filter(e=>/^v8-(gate|pier|plant|coping|plinth|wall-light)/.test(e.kind)).map(e=>({...e}))];
 const finalFence=JSON.parse(JSON.stringify(base.fence));
 if(fit){
  // Plant inside solid fence spans and outside the travel lanes.
  for(const wall of finalFence.walls){
   if(wall.w<120||wall.height>155)continue;
   const y=wall.h+2;
   let spans=[[wall.x+22,wall.x+wall.w-22]];
   for(const t of [...c.mass,...c.paths].filter(t=>t.z<H&&t.y<y+32))
    spans=spans.flatMap(([l,r])=>[[l,Math.min(r,t.x-2)],[Math.max(l,t.x+t.w+2),r]].filter(([a,b])=>b-a>49));
   if(!spans.length)continue;
   const [x,right]=spans.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0],w=right-x;
   if(parts.some(t=>t.kind==='v8-planter'&&t.x<x+w&&t.x+t.w>x))continue;
   parts.push({kind:'v8-planter',type:'v8-planter',x,y,z:0,w,d:32,h:wall.height-12,material:'white',level:0});
   parts.push({kind:'v8-plant',type:'v8-plant',x,y,z:wall.height-12,w,d:30,h:66,plant:'shrub',material:'leaf',level:0});
  }
 }
 if(twins){
   for(const w of finalFence.walls)w.material='white';
   for(const e of parts)if(e.kind==='v8-gate-bar')e.w=4;
   for(const t of finalFence.gates)for(const z of [30,72,155]){
    parts.push({kind:'v8-gate-rail',type:'v8-gate-rail',x:t.x,y:.5,z,w:t.w,h:3,d:4,material:'dark',level:0,balcony:'BUILDING'})
   }
 }
 if(special){
  axis171.garden(c,parts,finalFence);
  const column=parts.find(e=>e.kind==='axis-pier'&&e.z===0);
  for(const p of [...parts,...finalFence.walls]){
   if(column&&(!p.kind||p.kind==='v8-pier')&&p.x<column.x+column.w&&p.x+p.w>column.x)p.material='travertine';
   else if(!p.kind&&p.w>=100)p.material='beige'
  }
 }
 parts.forEach((p,i)=>p.id='VOL-'+(i+1));
 const g={...c.m,composition:id+'-layers-'+v,modernV9:true,modernV8:true,modernV4:true,modernV3:true,modern159:true,prototype149:true,reviewCamera:true,unifiedMaterial:true,
 finishes:{main:'white',accent,slat:'dark',gate:'dark'},wallAttached:want==='none',roofParapet:c.PAR,fence:finalFence,balconyParts:parts,decorativeProjections:[],lighting:{points:[],temperature:3000},referenceId:s.ref,referenceSimilarity:null,balconyCount:balconies.length,
 referenceNotes:[s.recipe.a.mass,'البروز الزخرفي لا يزيد أرضية الشرفة.'],optimization:{engine:'V10',variant:v},v9:{title,variant:v,family:feature,materials:[frame,accent,'concrete'],roles,added:shell.length}};
 if(special){
  g.optimization.engine='V11';g.optimization.mode=prefs.axisMode||'locked';
  g.referenceNotes=['7461 · محور حجري وسقف متدرج ومحجر معدني.',...remarks];
  g.v9.title=['المحور الأصلي','تاج مرتفع','إطار متدرج'][v];g.v9.materials=['white','travertine','dark','wood','beige'];
  g.optimization.checks=axis171.assess(g,c);
 }
 if(!special){
  g.optimization.engine='V11';g.optimization.mode=prefs.axisMode||'locked';
  g.referenceNotes=[s.ref+' · '+s.recipe.a.mass,...remarks];
  g.v9.title=profile.name+' · '+['الأصل','تراجع أعمق','تاج بارز'][v];
  g.v9.materials=[...new Set(parts.map(t=>t.material))];
  g.optimization.checks=refs.assess(g,c);
 }
 if(fit){
  g.fit181=true;
  g.sun173=twins?.78:-.68;g.alt177=twins?1.12:1.25;
 }
 g.v9.audit=V.audit(c,g);
 if(!g.v9.audit.ok)throw Error('تعارض هندسي '+JSON.stringify(g.v9.audit));
 const blocks=parts.map(({id,kind,x,y,z,w,d,h,material})=>({id,kind,x,y,z,w,d,h,material:material||'white'}));
 g.spec169={unit:'cm',reference:String(s.ref),seed,variant:v,feature,floors:N,widthCm:W,lengthCm:Lg,floorHeightCm:H,
 glazingRatio:c.ops.filter(o=>o.kind==='window'||o.glazed).reduce((a,o)=>a+o.w*o.height,0)/(W*Z),
 windowAreaRatio:c.ops.filter(o=>o.kind==='window').reduce((a,o)=>a+o.w*o.height,0)/(W*Z),
 balconies,planes:roles,blocks,levels:c.m.levels.map(f=>({floor:f.index,materials:[...new Set(blocks.filter(t=>t.z<(f.index===N-1?Infinity:f.z+H)&&t.z+t.h>f.z).map(t=>t.material))]}))};
 return g;
 });
}
const api={profiles,alternatives};if(node)module.exports=api;else root.DarLayers169=api;
})(globalThis);

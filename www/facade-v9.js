/* V9. Centimetres. V8 remains the CSG kernel for the primary masses. */
(function(root){
'use strict';
const node=typeof module==='object', C=node?require('./facade-composer-v8'):root.HouseFacadeComposerV8,
 B=node?require('./facade-massing-v5'):root.HouseFacadeMassingV5,
 G=node?require('./facade-geometry'):root.HouseFacadeGeometry;
const titles=['فخامة حديثة','شريط منحني','بساطة معمارية','إطار عائم','عراقي معاصر'];
const profiles={
 7453:{main:'travertine',accent:'white',spine:'travertine',screen:'wood',frameT:40,proj:85},
 7460:{main:'white',accent:'travertine',spine:'travertine',screen:null,guard:'glass',frameT:33,proj:98},
 7463:{main:'white',accent:'travertine',screen:null,frameT:36,proj:78}
};
const styles=C.styles.map(s=>({...s,id:'v9-'+s.ref,name:'V9 · '+({7453:'إطار وشرائح خشبية',7460:'بوابة ومحور حجري',7463:'صندوق الترافرتين'}[s.ref]||C.FAMILY[s.family])}));
const get=id=>{let s=styles.find(x=>x.id===id);if(!s)throw Error('مرجع غير معروف');return s};
function prepare(p,id,mode,allow,scope,preserveDepth=false){
 const s=get(id),q=C.prepare(p,'v8-'+s.ref,mode,allow&&scope!=='openings',preserveDepth);
 if(allow&&scope==='openings'){
   if(mode==='wall'&&C.context(p).walk.length)throw Error('إزالة الشرفات تحتاج صلاحية تعديل البلان.');
   const studio=node?require('./facade-studio'):root.HouseFacadeStudio;
   const {plan:a,changed}=studio.improveOpenings(p,'modern');
   const notes=changed.map(t=>'الطابق '+t.floor+' • توسيع نافذة '+t.room+' من '+t.from.size+' إلى '+t.to.size+' سم وتبدأ عند '+t.to.start+' سم');
   q.plan=a;q.notes=notes;q.changed=JSON.stringify(a)!==JSON.stringify(p);
 }
 return {...q,style:id,v9:true,source:JSON.stringify(p)};
}
const override=(s,v,c,prefs)=>{
 const a={...s.recipe,...profiles[s.ref],...prefs}, scale=Math.min(1.15,Math.max(.72,c.W/850));
 a.frameT=Math.round(Math.max(18,a.frameT*scale));a.proj=Math.round(Math.max(24,a.proj*scale));
 return Object.assign(a,[{}, {family:'frame',main:'white',accent:'travertine',proj:90,spine:null},
 {family:'band',main:'white',spine:null,screen:null,wood:false,accent:'gray',proj:34,gate:'panel'},
 {family:'frame',main:'white',screen:'dark',spine:'dark',frameT:42,proj:110,gate:'hslat'},
 {family:'portal',main:'travertine',spine:'brick',accent:'brick',screen:'wood',wood:true,gate:'vbar',proj:62}][v]);
};
function detail(c,r,parts,v){
 const avoid=[...c.clear,...c.walk,...c.mass,...c.paths],extras=[];
 const good=t=>t.x>=0&&t.y>=0&&t.z>=0&&t.x+t.w<=c.W+.001&&t.y+t.d<=c.Lg+.001&&!avoid.some(b=>B.hit(t,b))&&!parts.some(b=>B.hit(t,b))&&!extras.some(b=>B.hit(t,b));
 const add=(parent,kind,x,z,w,h,d,material)=>{
   const t={x,y:parent.y-d,z,w,h,d,kind:'v9-'+kind,type:'v9-'+kind,material,level:parent.level,balcony:'BUILDING'};
   if(Math.min(w,h,d)>0&&good(t))extras.push(t);
 };
 // Choose the largest unbroken vertical backing panel, so each fin is attached.
 let panels=parts.filter(e=>e.z>=c.H-50&&e.h>=185&&e.w>=54&&e.y>12&&/spine$|tower|box$|lining|clad$|accent-panel/.test(e.kind))
   .sort((a,b)=>b.w*b.h-a.w*a.h);
 if(v===0&&r.ref==='7463'&&panels.length){
   // Align the timber inset to the window head and sill, with a projecting stone surround.
   const p=panels.find(t=>t.kind==='v8-box');
   if(p){
     const o=c.ops.find(o=>o.kind==='window'&&o.z>p.z&&o.z+o.height<p.z+p.h&&Math.abs(o.x+o.w-p.x)<8);
     if(o){
       const w=Math.min(p.w-30,Math.max(65,p.w*.72)),h=o.height+6,z=o.z-3;
       add(p,'inset',p.x,z,w,h,5,'wood');
       for(let x=p.x+8;x<p.x+w-2;x+=10)add({...p,y:p.y-5},'flute',x,z,2,h,3,'dark');
       add(p,'inset-side',p.x+w,z,p.w-w,h,24,'travertine');
       for(const q of parts.filter(t=>t.kind==='v8-box'&&Math.abs(t.y-p.y)<1&&t.x<=p.x&&t.x+t.w>=o.x)){
         for(const [zz,hh] of [[q.z,Math.min(q.z+q.h,z)-q.z],[Math.max(q.z,z+h),q.z+q.h-Math.max(q.z,z+h)]])
           if(hh>0)add(q,'return',q.x,zz,q.w,hh,24,'travertine');
       }
     }
   }
 }
 if(v!==2&&panels.length&&!parts.some(t=>t.kind==='v8-screen-fin')&&!(v===0&&['7460','7463'].includes(r.ref))){
   const p=panels[0], width=Math.min(p.w-12,c.W*(v===4?.21:.145)),n=Math.floor(width/(v===4?9:12));
   const x=p.x+(p.x<c.W/2?p.w-width-6:6),z=p.z+6,h=Math.min(p.h-12,c.H+18);
   if(n>=3){
     for(let i=0;i<n;i++)add(p,'batten',x+width*i/n,z,4,h,7+Math.round(4*Math.sin(i*Math.PI/n)),r.screen||'wood');
   }
 }
 for(const p of parts){
   if(/frame-top|floating-roof|roof-overhang|floor-band|box-crown/.test(p.kind)&&p.w>100&&p.h>=18&&p.y>=5){
     if(v!==1&&p.kind!=='v8-box-crown')add(p,'reveal',p.x+3,p.z+3,p.w-6,4,2,v===4?'wood':'dark');
     if((v===0||v===3)&&p.kind!=='v8-box-crown')add({...p,y:p.y-2},'light',p.x+6,p.z+4,p.w-12,1,1,'led');
   }
   if(/tower|spine$|box$/.test(p.kind)&&p.h>150&&p.w>45&&v!==2){
     for(let z=p.z+75;z<p.z+p.h-5;z+=75)add(p,'joint',p.x,z,p.w,1,1,'gray');
   }
 }
 if(v===1){
   // A swept, bevel-free curved fascia. Check the true segment envelopes, not the empty centre.
   const tops=parts.filter(p=>/frame-top|floating-roof|roof-overhang|box-crown/.test(p.kind)&&p.w>=145&&p.y>=14).sort((a,b)=>b.w-a.w);
   for(const p of tops){
     const band=Math.min(24,p.h*.75),d=12,y=p.y-d,rad=Math.min(54,p.w*.23),top=p.z+p.h-band/2-1;
     const x=p.x+band/2+1,X=p.x+p.w-band/2-1;
     let made=false;
     for(const side of [1,-1])for(const drop of [Math.min(top-15,c.H*(c.N-1)+57),rad+20]){
       if(made||drop<rad)continue;
       const pts=[[x,top-drop,y],[x,top-rad,y]];
       for(let j=1;j<=16;j++){let a=Math.PI-j*Math.PI/32;pts.push([x+rad+rad*Math.cos(a),top-rad+rad*Math.sin(a),y])}
       pts.push([X,top,y]);if(side<0)pts.forEach(q=>q[0]=X+x-q[0]);
       const e={shape:'ribbon',points:pts,band,ribbonDepth:d,kind:'v9-curve',type:'v9-curve',material:'travertine',level:p.level,balcony:'BUILDING'};
       const verts=G.triangles(e),bounds=ps=>{let xs=ps.map(q=>q[0]),zs=ps.map(q=>q[2]),x=Math.min(...xs),z=Math.min(...zs);return {x,y,z,w:Math.max(...xs)-x,d,h:Math.max(...zs)-z}};
       const cells=[];for(let j=0;j<verts.length-12;j+=24)cells.push(bounds(verts.slice(j,j+24)));
       if(cells.every(good)){extras.push({...e,...bounds(verts),cells});made=true}
     }
     if(made)break;
   }
 }
 return extras.map((e,i)=>({...e,id:'V9-'+i}));
}
function audit(c,g){
 const test=g.balconyParts.filter(e=>!/guard|gate|plant/.test(e.kind)).flatMap(e=>e.cells||[e]);
 const hits=vs=>test.filter(e=>vs.some(b=>B.hit(e,b))).length;
 const invalid=test.filter(e=>![e.x,e.y,e.z,e.w,e.d,e.h].every(Number.isFinite)||e.x<-.01||e.y<-.01||e.z<-.01||e.x+e.w>c.W+.01||e.y+e.d>c.Lg+.01).length;
 const blocked=hits(c.ops.map(o=>({...o,y:0,d:o.y+1,h:o.height}))),walk=hits(c.walk),path=hits(c.paths.map(p=>({...p,y:c.ft,d:Math.max(0,p.d-c.ft)})));
 const unchanged=JSON.stringify(c.m.levels)===JSON.stringify(g.levels);
 return {openings:c.ops.length,unchanged,blocked,walk,path,invalid,ok:unchanged&&!blocked&&!walk&&!invalid&&!path};
}
function alternatives(p,id,want='both',prefs={}){
 const s=get(id),c=C.context(p);
 return titles.map((title,v)=>{
   const r=override(s,v,c,prefs),a=C.compose(p,r,v===3?1:0,want),extra=detail(c,r,a.parts,v);
   if(v===0&&s.ref==='7453')for(const e of a.parts)if(/^v8-box/.test(e.kind))e.material='white';
   if(v===0&&s.ref==='7460')for(const e of a.parts)if(e.kind==='v8-frame-lining')e.material='gray';
   const g={...c.m,composition:id+'-'+v,modernV9:true,modernV8:true,modernV4:true,modernV3:true,modern159:true,prototype149:true,reviewCamera:true,unifiedMaterial:true,
     finishes:{main:v===0?'white':r.main,accent:r.accent,slat:r.screen||'dark',gate:'dark'},wallAttached:want==='none',roofParapet:c.m.roofParapet||110,
     fence:a.fence,balconyParts:a.parts.concat(extra),decorativeProjections:[],lighting:{points:[],temperature:3000},referenceId:s.ref,referenceSimilarity:null,
     balconyCount:c.m.levels.flatMap(f=>f.balconies).length,referenceNotes:[...a.notes],optimization:{engine:'V9',variant:v},
     v9:{title,variant:v,family:r.family,materials:[r.main,r.accent,r.screen],roles:a.roles,added:extra.length}};
   if(v===1&&!extra.some(e=>e.cells)){g.v9.title='إطار مستقيم';g.referenceNotes.push('لا يتوفر حيز آمن للشريط المنحني.')}
   g.v9.audit=audit(c,g);if(!g.v9.audit.ok)throw Error('تعارض هندسي في '+title+' '+JSON.stringify(g.v9.audit));
   return g;
 });
}
const api={styles,get,prepare,alternatives,audit,titles,build:(p,id,want,v=0)=>alternatives(p,id,want)[v]};
if(node)module.exports=api;else root.HouseFacadeV9=api;
})(globalThis);

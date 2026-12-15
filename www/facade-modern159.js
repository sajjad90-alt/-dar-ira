/* Reference-specific orthogonal facade grammar. cm, X across, Y inward, Z up. No image generation. */
(function(root){'use strict';const node=typeof module==='object',F=node?require('./facade-details'):root.HouseFacadeDetails,G=node?require('./facade-geometry'):root.HouseFacadeGeometry,U=node?require('./facade-upgrade'):root.HouseFacadeUpgrade,B=()=>node?require('./balcony-layout'):root.HouseBalconyLayout,A=()=>node?require('./facade-wall154'):root.HouseFacadeWall154;
// Each record is individually traced as a composition brief from the numbered client photograph.
// bay = dominant frame's horizontal span, pier = preferred solid axis, roof = raised screen interval.
const raw=[
[7452,'محور حجري وشاشة رأسية',2,[.24,.59],.22,'travertine','white','dark','right','solid',[.24,.58],.25],
[7453,'إطار عريض فوق المدخل بالطابوق',2,[.27,.95],.14,'brick','white','wood','right','solid',[.10,.55],.23],
[7454,'كتلتان متداخلتان أبيض وحجر',2,[.49,.96],.72,'travertine','travertine','dark','none','frame',[.45,.93],.20],
[7455,'إطار أبيض عميق يميناً',2,[.30,.94],.57,'travertine','white','dark','right','portal',[.05,.56],.27],
[7456,'مظلة أفقية وحجر وخشب',1,[.15,.90],.45,'travertine','white','wood','none','band',[.13,.65],.22],
[7457,'كتلة بيضاء معلقة يميناً',2,[.34,.89],.84,'travertine','white','dark','right','portal',[.06,.48],.25],
[7458,'إطار مستطيل أفقي طويل',2,[.12,.89],.14,'travertine','white','wood','none','frame',[.10,.54],.21],
[7459,'محور رأسي وتراسات متراكبة',3,[.36,.95],.28,'travertine','white','dark','right','terrace',[.05,.53],.23],
[7460,'طابوق مركزي وشرائح ممتدة',2,[.05,.48],.55,'brick','white','dark','left','portal',[.04,.55],.22],
[7461,'حجر رأسي وبروزان متدرجان',2,[.48,.95],.52,'travertine','white','wood','both','terrace',[.03,.52],.24],
[7462,'نافذة صندوقية ومدخل طابوق',2,[.05,.55],.18,'brick','white','dark','right','frame',[.04,.58],.25],
[7463,'صندوق ترافرتين مركزي',2,[.29,.83],.56,'travertine','travertine','wood','none','solid',[.08,.53],.26],
[7464,'محور حجر بين شرفة ونافذة',2,[.04,.49],.52,'travertine','white','dark','left','portal',[.06,.51],.24],
[7465,'شريط خشبي أفقي وسور مزروع',1,[.15,.94],.18,'travertine','white','wood','none','band',[.48,.87],.24],
[7466,'بوابة وشرفة بيضاء ممتدة',2,[.24,.94],.76,'travertine','white','dark','both','portal',[.04,.49],.26],
[7467,'حجر خشن ومحور متصل بالمدخل',2,[.34,.94],.25,'travertine','white','dark','right','portal',[.16,.43],.22],
[7468,'أحزمة أفقية متداخلة',2,[.10,.90],.48,'travertine','white','wood','right','band',[.09,.55],.25],
[7469,'كتلة نافذة عميقة وتراس متدرج',3,[.12,.61],.69,'travertine','white','dark','right','terrace',[.45,.95],.25],
[7470,'واجهة بيج مع برج طابوق',2,[.06,.59],.69,'brick','white','dark','left','portal',[.13,.60],.18],
[7471,'حزام خشبي عابر ومحور حجري',2,[.10,.91],.55,'travertine','white','wood','left','band',[.06,.51],.25]
];const styles=raw.map(([id,name,floors,bay,pier,stone,frame,screen,balcony,form,roof,crown])=>({id:String(id),name,floors,bay,pier,stone,frame,screen,balcony,form,roof,crown,photo:'modern159/'+id+'.jpg'}));
const copy=p=>JSON.parse(JSON.stringify(p)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),over=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.z<b.z+b.h&&a.z+a.h>b.z;
function get(id){let s=styles.find(s=>s.id===String(id));if(!s)throw Error('طراز غير موجود');return s;}
function prepare(p,id,mode='reference',allow=false){let s=get(id),want=mode==='wall'?'none':mode==='balcony'?(s.balcony==='none'?'both':s.balcony):s.balcony,plan=copy(p),notes=[];
 const sideOK=(x,w)=>want==='both'||(want==='right')===(x+w/2>p.config.width/2);
 if(allow&&want==='none'){let q=A().prepare(plan);plan=q.plan;notes.push(...q.changes);}
 else if(allow&&want!=='none'){
 // When the photo calls for a single balcony, explicitly propose removal of only the opposite balcony. Keep its opening, changing it to a protected window.
 for(let f of plan.levels||[]){for(let b of [...(f.balconies||[])]){if(sideOK(b.x,b.w))continue;let doors=f.openings.filter(o=>o.kind==='door'&&o.axis==='h'&&o.at===b.y+b.h&&o.start>=b.x&&o.start+o.size<=b.x+b.w&&[o.a,o.b].includes(b.room));if(!doors.length)continue;let saved=copy(f);for(let o of doors){let top=(o.sill||0)+(o.height||220);if(top<180)continue;Object.assign(o,{kind:'window',sill:100,height:top-100,facadeType:'fixed',glazed:true});delete o.balconyAccess;delete o.facadeOriginal;}f.balconies=f.balconies.filter(k=>k!==b);if(!U.valid(plan)){Object.assign(f,saved);continue;}notes.push(`إزالة شرفة بعرض ${b.w} سم مع إبقاء فتحة الوصول كشباك محمي؛ بعد الموافقة.`);}}
 let q=B().expand(plan,{depth:95,convert:true,allow:r=>sideOK(r.x,r.w)});if(U.valid(q.plan)&&U.preservesOpenings(plan,q.plan)){plan=q.plan;notes.push(...q.added.map(b=>`الطابق ${b.floor}: شرفة ${b.w} × ${b.h} سم مع فتحة وصول`));}}
 if(want==='none'&&F.model(plan).levels.some(f=>f.balconies.length))throw Error('هذا الخيار دون شرفات. فعّل اقتراح التغييرات لإزالة الشرفات وتحويل أبوابها بأمان قبل الاعتماد.');
 // Photo-like opening proportions where the real wall permits. Keep every original opening and show all modifications before approval.
 if(allow){for(let f of F.model(plan).levels){let fp=[plan,...plan.levels||[]][f.index];for(let o of f.openings){if(o.kind!=='window')continue;let r=f.strips.find(r=>r.room===o.room&&r.y===o.y&&r.x<=o.x&&r.x+r.w>=o.x+o.w);if(!r||!['bed','hall','rec','kit'].includes(r.kind))continue;let a=fp.openings.find(a=>a.axis==='h'&&a.at===o.y&&a.start===o.x&&a.size===o.w&&[a.a,a.b].includes(o.room));if(!a)continue;let lo=Math.max(r.x+25,a.lo+25),hi=Math.min(r.x+r.w-25,a.hi-25);for(let b of fp.openings.filter(b=>b!==a&&b.axis===a.axis&&b.at===a.at)){if(b.start+b.size<=a.start)lo=Math.max(lo,b.start+b.size+25);if(b.start>=a.start+a.size)hi=Math.min(hi,b.start-25);}let width=Math.floor(Math.min(hi-lo,240,r.w*.65,Math.max(a.size,1.8*a.size)));if(width<a.size+15)continue;let start=Math.round(clamp(a.start+(a.size-width)/2,lo,hi-width));if(start>a.start||start+width<a.start+a.size)continue;let old={start:a.start,size:a.size,facadeType:a.facadeType};Object.assign(a,{start,size:width,facadeType:'sliding'});if(!U.valid(plan)){Object.assign(a,old);if(old.facadeType===undefined)delete a.facadeType;continue;}notes.push(`الطابق ${f.index}: توسيع شباك ${r.name} من ${old.size} إلى ${width} سم.`);}}}
 if(!U.valid(plan))throw Error('البلان لم يجتز فحص الملاءمة.');return {plan,source:JSON.stringify(p),changed:JSON.stringify(p)!==JSON.stringify(plan),notes,style:s.id,want};}
function build(p,id,want){let s=get(id),m=F.model(p),W=m.width,H=m.floorHeight,N=m.levels.length,roof=N*H,parts=[],serial=0,ops=m.levels.flatMap(f=>f.openings),base='white',missing=[],features=new Set();let wall=want==='none';if(wall&&m.levels.some(f=>f.balconies.length))throw Error('بلان يحتوي شرفات');
 function add(kind,x,y,z,w,d,h,mat,level=0,balcony='BUILDING',check=true){let e={id:'M159-'+(++serial),kind,type:kind,x,y,z,w,d,h,material:mat,level,balcony};if(![x,y,z,w,d,h].every(Number.isFinite)||x<-.01||x+w>W+.01||y<-.01||y+d>m.length+.01||z<-.01||w<1||d<1||h<1||!G.valid(e))return false;if(check&&ops.some(o=>y<o.y+1&&over(e,{x:o.x-3,w:o.w+6,z:o.z-3,h:o.height+6})))return false;parts.push(e);features.add(kind);return true;}
 const box=(kind,x,y,z,w,d,h,mat,level,balcony)=>add(kind,x,y,z,w,d,h,mat,level,balcony);
 // Large blank-wall panels: clip actual opening rectangles, not fake windows. Each fragment is anchored to its host face.
 function panel(kind,f,r,l,R,z,Z,depth,mat){l=Math.max(l,r.x);R=Math.min(R,r.x+r.w);z=Math.max(z,f.z);Z=Math.min(Z,f.z+r.height);depth=Math.min(depth,r.y);if(R-l<2||Z-z<2||depth<1)return false;let os=ops.filter(o=>r.y<=o.y+1&&o.x-3<R&&o.x+o.w+3>l&&o.z-3<Z&&o.z+o.height+3>z),xs=[l,R,...os.flatMap(o=>[clamp(o.x-4,l,R),clamp(o.x+o.w+4,l,R)])].sort((a,b)=>a-b),zs=[z,Z,...os.flatMap(o=>[clamp(o.z-4,z,Z),clamp(o.z+o.height+4,z,Z)])].sort((a,b)=>a-b);let ok=false;for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++)ok=box(kind,xs[i-1],r.y-depth,zs[j-1],xs[i]-xs[i-1],depth,zs[j]-zs[j-1],mat,f.index)||ok;return ok;}
 const useful=f=>f.strips.filter(r=>r.kind!=='guest'&&r.w>=35);
 // Select the closest feasible uninterrupted vertical axis across all floors, then apply thick solid cladding.
 let tw=clamp(W*.20,65,170),target=s.pier*W,best=null;
 for(let x=25;x+tw<=W-25;x+=5){let score=0,faces=[];for(let f of m.levels){let r=useful(f).find(r=>r.x<=x&&r.x+r.w>=x+tw&&r.y>=8&&!ops.some(o=>r.y<=o.y+1&&over({x,z:f.z,w:tw,h:r.height},{x:o.x-5,w:o.w+10,z:o.z,h:o.height})));if(r){score+=1;faces.push([f,r]);}}let rank=score*100-Math.abs(x+tw/2-target)/W*20;if(!best||rank>best.rank)best={x,faces,rank};}
 if(best?.faces.length){for(let [f,r] of best.faces)panel('modern-stone-spine',f,r,best.x,best.x+tw,f.z,f.z+r.height,wall?20:45,s.stone);}else missing.push('المحور الحجري الكامل غير متاح دون تغيير الفتحات.');
 for(let f of m.levels){let top=f.z+H,rs=useful(f),upper=f.index>0||N===1;for(let r of rs){let l=r.x,R=l+r.w,os=f.openings.filter(o=>o.y===r.y&&o.x<R&&o.x+o.w>l),inside=Math.max(0,Math.min(R,s.bay[1]*W)-Math.max(l,s.bay[0]*W))/r.w,dominant=inside>.38,depth=Math.min(r.y,wall?24:70),head=Math.max(f.z+80,...os.map(o=>o.z+o.height+4)),sill=Math.min(top-10,...os.map(o=>o.z-4));if(depth<2)continue;
 if(!upper){if(r.w>=95){panel('modern-entry-stone',f,r,l,R,f.z,top,8,s.stone);if(head<top-12)panel('modern-entry-canopy',f,r,l,R,Math.max(head,top-30),top,Math.min(r.y,65),base);}continue;}
 if(!dominant){panel('modern-secondary-plane',f,r,l,R,f.z,top,wall?8:16,base);}
 else {let b=f.balconies.find(b=>b.room===r.room&&b.wallY===r.y);let dep=b&&!wall?Math.min(r.y,b.h+12):depth,mat=s.frame;
  let h=Math.min(64,Math.max(18,top-head-5));if(top-h>=head)box('modern-deep-header',l,r.y-dep,top-h,r.w,dep,h,mat,f.index,b?.id);
  if(!b&&sill-f.z>24){let z=Math.max(f.z,sill-(s.form==='solid'?90:48));box('modern-solid-sill',l,r.y-depth,z,r.w,depth,sill-z,mat,f.index);}
  if(s.form!=='band'&&os.length){let a=Math.min(...os.map(o=>o.x)),c=Math.max(...os.map(o=>o.x+o.w));for(let [x,w] of [[l,Math.min(48,a-l-4)],[Math.max(l,c+4,R-48),Math.min(48,R-c-4)]]){if(w>=10)panel('modern-portal-jamb',f,r,x,x+w,f.z,top,dep,mat);}}
  if(s.form==='solid'||s.form==='frame')panel('modern-box-cladding',f,r,l,R,f.z,top,wall?12:25,s.stone);
 }
 // Fins in solid jambs only, not over glass or access. A restrained screen is placed toward the reference's axis.
 let cuts=[l+5,R-5,...os.flatMap(o=>[clamp(o.x-8,l+5,R-5),clamp(o.x+o.w+8,l+5,R-5)])].sort((a,b)=>a-b),gaps=[];for(let j=1;j<cuts.length;j++){let a=cuts[j-1],c=cuts[j];if(c-a>=38&&!os.some(o=>a<o.x+o.w+5&&c>o.x-5))gaps.push([a,c]);}let gap=gaps.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];if(gap&&r.w>100){let width=Math.min(gap[1]-gap[0],s.form==='band'?55:95),x=gap[0];if(s.screen==='wood'&&s.form==='band')panel('modern-hpl-plane',f,r,x,x+width,f.z+8,top-8,12,'wood');else for(let i=0;i<width-3;i+=11)box('modern-screen-fin',x+i,r.y-Math.min(r.y,wall?18:32),f.z+12,4,Math.min(r.y,wall?18:32),H-24,s.screen,f.index);}
 }
 // Real walkable balconies only; front guard + sides; slab fascia and ceiling aligned with access and plan.
 for(let b of f.balconies){let d=b.h,z=f.z,x=b.x,w=b.w,y=b.y,t=Math.min(20,w*.08),r=f.strips.find(r=>r.room===b.room&&r.y===b.wallY),Z=z+H-25;let fascia=s.form==='band'&&s.screen==='wood'?'wood':s.frame;
 box('modern-balcony-fascia',x,y,z-20,w,Math.min(10,d),20,fascia,f.index,b.id);
 // Rail is intentionally represented independently from decorative-wall clash check; the actual access is behind it.
 add('transparent-guard',x+2,y+2,z+3,w-4,3,100,'glass',f.index,b.id,false);add('modern-guard-top',x,y,z+103,w,5,4,'dark',f.index,b.id,false);
 for(let xx of [x,x+w-5]){add('transparent-guard',xx,y+5,z+3,3,Math.max(1,d-10),100,'glass',f.index,b.id,false);add('modern-guard-top',xx,y+5,z+103,5,Math.max(1,d-10),4,'dark',f.index,b.id,false);}
 if(r&&Z>Math.max(...f.openings.filter(o=>o.x<x+w&&o.x+o.w>x).map(o=>o.z+o.height+5))){box('modern-balcony-ceiling',x,y,Z,w,d,25,s.frame,f.index,b.id);for(let xx of [x,x+w-t])box('modern-balcony-side',xx,y,z,t,d,Z-z,s.frame,f.index,b.id);}
 }
 }
 // Roof guard follows actual footprint, not fictitious storey. A broad straight stepped screen above selected frontage.
 for(let r of m.roofEdges)box('modern-roof-guard',r.x,r.y,roof,r.w,r.d,110,base,N-1);
 let top=m.levels.at(-1);for(let r of useful(top)){let a=Math.max(r.x,s.roof[0]*W),b=Math.min(r.x+r.w,s.roof[1]*W);if(b-a<20)continue;let y=Math.max(0,r.y-10),d=r.y-y+r.thickness;box('modern-roof-raised-screen',a,y,roof+105,b-a,d,Math.round(H*s.crown),s.frame,N-1);box('modern-roof-coping',a,y,roof+105+Math.round(H*s.crown),b-a,d,5,s.frame,N-1);}
 // A connection in the upper solid band of each actual wall plane; return spans actual change of depth at jamb.
 for(let f of m.levels){let rs=useful(f).sort((a,b)=>a.x-b.x);for(let j=1;j<rs.length;j++){let a=rs[j-1],b=rs[j],x=a.x+a.w;if(Math.abs(x-b.x)>30)continue;let y=Math.min(a.y,b.y),Y=Math.max(a.y,b.y);if(Y-y>320)continue;let z=f.z+H-19;box('modern-linked-header',Math.max(0,x-20),Math.max(0,y-15),z,Math.min(W-x+20,40),Y-Math.max(0,y-15)+3,15,s.screen==='wood'&&s.form==='band'?'wood':s.frame,f.index);}}
 // A continuous architectural band made of linked real-depth segments, not a separate frame per room.
 for(let f of m.levels.filter(f=>f.index>0||N===1)){let rs=useful(f).filter(r=>r.w>=70),prev=null;for(let r of rs){let l=Math.max(r.x,s.bay[0]*W),R=Math.min(r.x+r.w,s.bay[1]*W);if(R-l<15)continue;let z=f.z+H-16,dep=Math.min(r.y,wall?24:75),mat=s.form==='band'&&s.screen==='wood'?'wood':s.frame;if(dep<2)continue;if(box('modern-main-continuous-band',l,r.y-dep,z,R-l,dep,32,mat,f.index)){if(prev&&l-prev.R<=45){let a=prev.R,b=l,y=Math.min(prev.y,r.y-dep),Y=Math.max(prev.y+prev.dep,r.y);box('modern-band-depth-return',a-5,y,z,b-a+10,Y-y,32,mat,f.index);}prev={R,y:r.y-dep,dep};}}}
 // Gates remain at actual plan coordinates, but use recorded rail/slat geometry instead of an opaque default slab.
 for(let gt of m.fence.gates){let x=gt.x,w=gt.w,h=gt.height,t=5;for(let [X,Z,ww,hh] of [[x,0,w,t],[x,h-t,w,t],[x,0,t,h],[x+w-t,0,t,h],...(gt.kind==='garage'?[[x+w/2-2,0,4,h]]:[])])add('modern-gate-frame',X,0,Z,ww,5,hh,'dark',0,'BUILDING',false);
 if(s.screen==='wood'||s.form==='band'){for(let z=10;z<h-5;z+=17)add('modern-gate-horizontal-slat',x+5,0,z,w-10,4,10,'dark',0,'BUILDING',false);}else{for(let i=10;i<w-5;i+=13)add('modern-gate-vertical-slat',x+i,0,5,4,5,h-10,'dark',0,'BUILDING',false);}}
 // Garden containers are recorded solids, on clear fence zones, within plot.
 for(let w of m.fence.walls){if(w.w>=80)box('ground-integrated-planter',w.x+8,w.h+4,0,w.w-16,30,30,'travertine',0);if(w.w>=120)box('modern-fence-cap',w.x,0,w.height-5,w.w,w.h+2,5,'white',0);}
 let balconyCount=m.levels.reduce((a,f)=>a+f.balconies.length,0);if(want!=='none'&&want!=='both'&&m.levels.some(f=>f.balconies.some(b=>(b.x+b.w/2>W/2)!==(want==='right'))))missing.push('بقيت شرفة مخالفة لجهة المرجع لحماية الوصول.');if(want!=='none'&&N>1&&!balconyCount)missing.push('لا توجد شرفة فعلية متاحة في هذا البلان.');if(N!==s.floors)missing.push('عدد طوابق البلان يختلف عن التكوين المرجعي التقديري؛ لم نضف طوابق وهمية.');if(!features.has('modern-deep-header')&&N>1)missing.push('تعذر تركيب الإطار العميق دون تعارض.');if(!features.has('modern-roof-raised-screen'))missing.push('تعذر تركيب تاج الصورة المرجعية ضمن المسقط.');
 return {...m,composition:'modern159-'+s.id,finishes:{main:base,accent:base,slat:s.screen,gate:'dark'},unifiedMaterial:true,prototype149:true,modern159:true,wallAttached:wall,roofParapet:110,balconyParts:parts,decorativeProjections:[],lighting:{points:[],temperature:3000},referenceId:s.id,referenceNotes:missing,referenceSimilarity:null,balconyCount};}
const api={styles,get,prepare,build};if(node)module.exports=api;else root.HouseFacadeModern159=api;})(globalThis);

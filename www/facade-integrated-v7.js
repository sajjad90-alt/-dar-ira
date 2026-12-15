/* Experimental single authored composition. Coordinates in cm, same model for plans,
   openings, render maps and GLB. Only the 2-storey scheme is eligible. */
(function(root){'use strict';const node=typeof module==='object',F=node?require('./facade-details'):root.HouseFacadeDetails,M=node?require('./facade-master-v6'):root.HouseFacadeMasterV6,U=node?require('./facade-upgrade'):root.HouseFacadeUpgrade,B=node?require('./facade-massing-v5'):root.HouseFacadeMassingV5,W=node?require('./wall-edit'):root.HouseWallEdit,O=node?require('./orthogonal'):root.HouseOrthogonal,E=node?require('./engine'):root.HouseEngine;
const clone=x=>JSON.parse(JSON.stringify(x)), id='7453',out=r=>r&&['front','garage','access','terrace','court'].includes(r.kind),ov=(a,b,c,d)=>a<d&&b>c;
const style={...M.get(id),id:'v7-integrated',name:'V7 — كتلة حجرية وبوابة شرفة متكاملة (تجريبي)'};
function eligible(p){return p?.levels?.length===1&&p.config.garage&&p.config.width>=600&&p.config.width<=1000&&p.levels[0].rooms.some(r=>r.id==='rec')&&p.levels[0].rooms.some(r=>r.id==='kit');}
function prepare(p,ignored,mode='reference',allow=false){if(!eligible(p))throw Error('القالب التجريبي V7 متاح حالياً لطابقين مع كراج وعرض 6–10 م.');if(mode==='wall')throw Error('القالب V7 الحالي مصمم لشرفة قابلة للاستخدام؛ استخدم النماذج السابقة بدون بلكونة.');let q=M.prepare(p,id,mode,allow),plan=q.plan;if(!allow)return q;
 // Design the upper wall line and the upper bedroom aperture TOGETHER with the portal.
 let f=F.model(plan).levels[1],old=plan.levels[0],rec=f.strips.find(s=>s.room==='rec'),kit=f.strips.find(s=>s.room==='kit');
 if(rec&&kit&&kit.y-rec.y>25){let delta=kit.y-rec.y-25;let gs=W.groups(old).filter(g=>g.axis==='h'&&g.sides[0].at===kit.y&&g.rooms.includes('kit')&&g.rooms.some(id=>out(old.rooms.find(r=>r.id===id))));if(gs.length)try{let a=W.geometry(old,gs.map(g=>g.id),{x:0,y:-delta}).plan;delete a.manualOrthogonal;delete a.pendingOpenings;for(let b of a.balconies||[])if(b.room==='kit')b.y-=delta;let cand=clone(plan);cand.levels[0]=a;if(U.valid(cand)&&U.preservesOpenings(p,cand)&&E.validate(cand).ok&&JSON.stringify(a.stair)===JSON.stringify(old.stair)){plan=cand;q.notes.push(`الطابق الأول: تقديم إضافي لجدار المطبخ ${delta} سم لتحقيق خط كتلي مشترك.`);}}catch(e){}}
 // Outdoor subdivision is not a structural wall. Shift its boundary only if a shared clear interval is validated.
 let cand=clone(plan),a=cand.levels[0],r=a.rooms.find(r=>r.id==='rec'),f1=a.rooms.find(r=>r.id==='f1'),f2=a.rooms.find(r=>r.id==='f2'),op=a.openings.find(o=>o.kind==='window'&&o.axis==='h'&&o.a==='rec'&&o.b==='f2');
 if(r&&f1&&f2&&op&&!f1.tiles&&!f2.tiles&&f2.x+f2.w===f1.x&&f2.y+f2.h===f1.y+f1.h){let transfer=Math.min(f1.w-65,Math.round(r.w*.24));if(transfer>15){let strip={x:f1.x,y:f2.y,w:transfer,h:f2.h};if(O.contains(f1,strip)){O.remove(f1,strip);O.add(f2,strip);let edge=O.wallEdge(r,f2,'h',op.gap).find(e=>e.at===op.at);if(edge){let before=op.size;Object.assign(op,{lo:edge.lo,hi:edge.hi,start:edge.lo+20,size:Math.min(210,edge.hi-edge.lo-40),height:180,sill:65,facadeType:'sliding'});if(op.size>before&&U.valid(cand)&&U.preservesOpenings(p,cand)&&E.validate(cand).ok){plan=cand;q.notes.push(`الطابق الأول: تعديل تقسيم الفراغ الخارجي غير المبني وتوسيع شباك النوم من ${before} إلى ${op.size} سم؛ دون تغيير الغرفة.`);}}}}}
 // The existing balcony can become deeper within the mapped outdoor room. Keep exact door access.
 cand=clone(plan);a=cand.levels[0];for(let b of a.balconies||[]){let room=a.rooms.find(r=>r.id===b.room),front=a.rooms.find(r=>r.id==='car');let add=Math.min(35,b.y-15);if(room&&front&&add>0&&O.contains(front,{x:b.x,y:b.y-add,w:b.w,h:b.h+add})){b.y-=add;b.h+=add;b.depth=b.h;}}
 if(U.valid(cand)&&U.preservesOpenings(p,cand)&&E.validate(cand).ok){if(JSON.stringify(cand)!==JSON.stringify(plan))q.notes.push('توسيع الشرفة ضمن الفراغ الأمامي 35 سم كحد أقصى، يحتاج تدقيق البلاطة.');plan=cand;}
 for(let o of plan.levels[0].openings.filter(o=>o.balconyAccess&&o.kind==='door')){if(!o.glazed){o.glazed=true;o.facadeType='casement';q.notes.push('تغيير باب الشرفة إلى باب زجاجي ضمن الفتحة نفسها.');}}
 return {...q,plan,source:JSON.stringify(p),changed:JSON.stringify(plan)!==JSON.stringify(p),style:id,want:'both'};}
function build(p){if(!eligible(p))throw Error('V7 غير متوافق مع هذا البلان');let m=F.model(p),base=M.build(p,id,'both'),[g,u]=m.levels,H=m.floorHeight,R=2*H,Wd=m.width;let L=u.strips.find(r=>r.room==='rec'),K=u.strips.find(r=>r.room==='kit'),b=u.balconies.find(b=>b.room==='kit');if(!L||!K||!b||b.h<60)throw Error('القالب يتطلب غرفة أمامية وشرفة حقيقية متصلة بالمطبخ.');let serial=0,parts=[],checks=[];const add=(kind,x,y,z,w,d,h,material,level=1,balcony='BUILDING')=>{let e={id:'V7-'+(++serial),kind:'v7-'+kind,type:'v7-'+kind,x,y,z,w,d,h,material,level,balcony};if(![x,y,z,w,d,h].every(Number.isFinite)||Math.min(x,y,z)<0||Math.min(w,d,h)<1||x+w>Wd+.001||y+d>m.length+.001)throw Error('Invalid V7 solid '+kind+' '+JSON.stringify(e));parts.push(e);return e;};
 // Three intentionally composed volumes: stone-clad left field, white right portal,
 // and a horizontal carport/entry canopy linking the ground and upper floor.
 let split=K.x, leftY=L.y, rightY=K.y, frontY=b.y, gap=rightY-leftY, frame=30, crown=113, roofHeight=R+110;
 let uops=u.openings, leftWin=uops.find(o=>o.room==='rec'&&o.kind==='window');if(!leftWin)throw Error('لا توجد نافذة أمامية لغرفة النوم');
 const stone=(x,y,z,w,d,h,kind='stone')=>add(kind,x,y,z,w,d,h,'travertine');
 // The dominant stone pier runs through the upper volume and continues to the entry below.
 // Its position is derived from the actual bedroom window's clear right jamb, not from a generic bay grid.
 let spineL=leftWin.x+leftWin.w+12,spineR=split-4;
 if(spineR-spineL<50)throw Error('لا توجد مساحة كافية للمحور الحجري في هذا البلان');
 let spineY=leftY-22,spineTop=R+137;
 stone(spineL,spineY,H-38,spineR-spineL,leftY-spineY+1,spineTop-(H-38),'vertical-stone-spine');
 // Left bedroom wing: a low white horizontal cap and full-height outside return.
 add('left-edge',0,Math.max(0,leftY-55),H-20,25,56,R+110-(H-20),'white');
 add('left-head',25,Math.max(0,leftY-55),R-43,spineL-25,56,43,'white');
 add('left-roof-field',25,leftY-10,R,spineL-25,35,110,'white');
 // Wide right balcony frame joins the same spine; canopy and outer wall are a real 3D return.
 let pr=Wd-25,pl=spineR,pY=Math.max(0,frontY-7),pD=rightY-pY+1;
 add('portal-head',pl,pY,R-43,Wd-pl,pD,43,'white');
 add('portal-right-return',pr,pY,H-38,25,pD,R+110-(H-38),'white');
 // A single fascia crosses both wings at floor level, and the stone pier intersects it.
 let bandY=Math.min(leftY-35,pY),bandDepth=Math.max(leftY,rightY)-bandY+1;
 add('floor-link',0,bandY,H-38,Wd,bandDepth,18,'white',0);
 add('balcony-fascia',pl,pY,H-38,Wd-pl,18,38,'white');
 // Thin parapet front, not a solid block filling the whole terrace canopy.
 add('roof-right-field',spineR,pY,R,Wd-spineR,25,110,'white');
 // The front stone pier is the tallest feature, while both white wings terminate lower.
 add('spine-top-cap',spineL-2,spineY-2,spineTop,spineR-spineL+4,26,4,'travertine');
 // Main entrance/carport canopy: explicit depth, above all opening heads, clear driveway and no ground footprint change.
 let k0=g.strips.find(r=>r.room==='kit'),door=g.openings.find(o=>o.room==='rec'&&o.kind==='door'),gHeads=Math.max(...g.openings.map(o=>o.z+o.height),220),cy=Math.max(35,Math.min(pY-45,190)),cz=Math.max(265,gHeads+18);if(cz<H-38){add('entry-carport-canopy',Math.max(0,split-90),cy,cz,Wd-Math.max(0,split-90),k0.y-cy+1,H-38-cz,'white',0);}
 // Ground entry is a continuation of the stone spine, with the ORIGINAL aperture subtracted.
 let lr=g.strips.find(r=>r.room==='rec');if(lr&&door){let x=Math.max(lr.x,spineL),end=Math.min(lr.x+lr.w,spineR),y=lr.y-12;if(end-x>10){let field={x,y,z:0,w:end-x,d:13,h:H-38};for(let cell of g.openings.reduce((a,o)=>a.flatMap(t=>B.subtract(t,{x:o.x-5,y:0,z:o.z-5,w:o.w+10,d:o.y+1,h:o.height+10})),[field]))stone(cell.x,cell.y,cell.z,cell.w,cell.d,cell.h,'entry-stone-spine');}}
 // Timber strips at the left end of the stone spine are subordinate to the stone, not a separate box.
 let finL=spineL+8,finR=Math.min(spineL+48,spineR-8);if(finR-finL>20)for(let x=finL;x+4<finR;x+=12)add('timber-fin',x,spineY-6,H+30,4,6,R-48-(H+30),'wood');
 // Rail/fence/roof details are inherited solely for functional elements; no V6 decorative geometry.
 let details=base.balconyParts.filter(e=>/guard|gate/.test(e.kind)&&!/^v[56]-/.test(e.kind));
 // Replace overlapping legacy fence cladding with the actual fence material; no coincident surfaces.
 let fence=clone(base.fence);fence.walls=fence.walls.map(w=>({...w,material:w.w>=100?'travertine':'white'}));
 // Planting only in free outdoor room tiles behind a solid fence, never inside guest WC or gate.
 for(let w of fence.walls){if(w.w<100)continue;for(let r of p.rooms.filter(r=>r.kind==='front'))for(let t of O.tiles(r)){let x=Math.max(t.x+3,w.x+5),X=Math.min(t.x+t.w-3,w.x+w.w-5),y=Math.max(t.y+3,w.h+4);if(X-x>=55&&y+34<=t.y+t.h){details.push({id:'V7-planter',kind:'ground-integrated-planter',type:'ground-integrated-planter',x,y,z:0,w:X-x,d:34,h:32,material:'travertine',level:0});break;}}}
 let roof=base.balconyParts.filter(e=>e.kind==='v4-safety-parapet');
 // Preserve actual front rail; ensure the upper roof safety parapet is retained at all perimeter edges.
 const openingVolumes=m.levels.flatMap(f=>f.openings.map(o=>({x:o.x,y:0,z:o.z,w:o.w,d:o.y+1,h:o.height})));
 const walking={x:b.x+2,y:b.y+6,z:H,w:b.w-4,d:b.h-6,h:220};
 // Reject authored layouts with clashes rather than slicing the architectural silhouette into pieces.
 for(let e of parts){if(openingVolumes.some(o=>B.hit(e,o)))throw Error('V7: تضارب كتلة مع فتحة '+e.kind);if(B.hit(e,walking))throw Error('V7: تضارب كتلة مع مساحة الشرفة '+e.kind);}
 let solids=B.union([...parts,...roof]);checks.push({name:'opening_clearance',pass:true},{name:'balcony_clearance',pass:true});
 return {...base,composition:'integrated-v7-single',modernV7:true,reviewCamera:true,fence,finishes:{...base.finishes,main:'white',accent:'white'},decorativeProjections:[],balconyParts:[...solids,...details].map((e,i)=>({...e,id:'V7-'+(i+1)})),referenceSimilarity:null,referenceNotes:['V7: تكوين واحد مؤلف هندسياً. المقترحات ليست معتمدة إنشائياً.'],optimization:{count:1,metrics:{authoredSolids:solids.length,checks,upperSetbackDifference:Math.abs(gap)}}};}
const api={eligible,style,prepare,build,alternatives:p=>[build(p)]};if(node)module.exports=api;else root.HouseFacadeIntegratedV7=api;})(globalThis);

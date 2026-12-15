/* V4.7: V7 transactional plan adaptation + actual V4 reference recipes.
   All dimensions cm. Generalized for all valid Dar Iraq plans; not a structural approval. */
(function(root){'use strict';const node=typeof module==='object',R=node?require('./facade-reference-v4'):root.HouseFacadeReferenceV4,V=node?require('./facade-integrated-v7'):root.HouseFacadeIntegratedV7,F=node?require('./facade-details'):root.HouseFacadeDetails,B=node?require('./facade-massing-v5'):root.HouseFacadeMassingV5,O=node?require('./orthogonal'):root.HouseOrthogonal;
const specs=[['7453','Frame Modern'],['7463','Box Stone'],['7460','Vertical Screen'],['7459','Terrace Modern']];
const styles=specs.map(([ref,name])=>({...R.get(ref),id:'v47-'+ref,ref,name:'V4.7 — '+name}));const get=id=>{let s=styles.find(s=>s.id===id);if(!s)throw Error('Unknown hybrid style');return s;};
function prepare(p,id,mode='reference',allow=false){let s=get(id),q=R.prepare(p,s.ref,mode,allow),adapted=false;
// V7 is an optional specialized adapter, never a prerequisite for the facade.
if(allow&&mode!=='wall'&&V.eligible(p)){try{let t=V.prepare(p,V.style.id,mode,true);if(t.plan&&t.want===q.want){q=t;adapted=true;}}catch(e){/* validated reference adapter remains available */}}
return {...q,style:id,notes:[...q.notes],hybridRef:s.ref,v7Adapted:adapted};}
function alternatives(p,id,want='both'){let s=get(id),m=F.model(p),H=m.floorHeight,W=m.width,N=m.levels.length,wall=want==='none';if(wall&&m.levels.some(f=>f.balconies.length))throw Error('اعتمد إزالة البلكونات أولاً');let upper=m.levels[1],b=upper?.balconies.find(b=>b.room==='kit');let clear=m.levels.flatMap(f=>f.openings.map(o=>({x:o.x,y:0,z:o.z,w:o.w,d:o.y+1,h:o.height}))),walk=m.levels.flatMap(f=>f.balconies.filter(b=>b.w>12&&b.h>7).map(b=>({x:b.x+6,y:b.y+7,z:f.z,w:b.w-12,d:b.h-7,h:220})));
let v7=null;if(!wall&&V.eligible(p)&&b)try{v7=V.build(p);}catch(e){/* compatible V4 variants still fit locked plan */}
return R.alternatives(p,s.ref,want).map(g=>{let parts=[];let keep=g.balconyParts.filter(e=>!/v4-fence-cladding|v4-fence-coping|ground-integrated-planter/.test(e.kind));let ground=v7?v7.balconyParts.filter(e=>/^v7-(entry|floor-link)/.test(e.kind)):[];
// Retain V4 full architectural recipe; replace redundant ground trim with V7's integrated entry where possible.
if(ground.length)keep=keep.filter(e=>!(e.level===0&&/^v4-(entry|ground-upper-link)/.test(e.kind)));
let functional=keep.filter(e=>/guard|gate/.test(e.kind));let solid=keep.filter(e=>!/guard|gate/.test(e.kind));
// Remove decor that occupies walking area rather than trimming functional balcony rails.
for(let e of [...solid,...ground]){let a=[e];for(let c of [...clear,...walk])a=a.flatMap(t=>B.subtract(t,c));parts.push(...a.filter(t=>Math.min(t.w,t.d,t.h)>=1));}
// Actual shared fascia follows the upper floor and is anchored at the two actual wall planes.
// Preserve the original hybrid fascia for the compatible V7 case. Otherwise link
// adjacent real facade strips at actual slab level, not across unmapped gaps.
function addLink(link){if(link.y>=0&&link.d>=1&&link.w>=1&&link.x>=0&&link.x+link.w<=W+.001&&link.y+link.d<=m.length+.001&&!clear.some(c=>B.hit(link,c))&&!walk.some(c=>B.hit(link,c)))parts.unshift(link);}
let faces=upper?.strips.filter(t=>['rec','kit'].includes(t.room))||[];
if(!wall&&b&&faces.length===2&&N===2){let x=Math.min(...faces.map(t=>t.x)),X=Math.max(...faces.map(t=>t.x+t.w)),y=Math.min(b.y-4,...faces.map(t=>t.y-30)),Y=Math.max(...faces.map(t=>t.y));addLink({kind:'hybrid-shared-slab-fascia',type:'hybrid-shared-slab-fascia',x,y,z:H-20,w:X-x,d:Y-y,h:20,level:1,material:'white',balcony:'BUILDING'});}
else if(!wall){for(let f of m.levels){if(N>1&&f.index===0)continue;let fs=f.strips.filter(t=>t.kind!=='guest'&&t.w>=40).sort((a,b)=>a.x-b.x),z=N===1?H-20:f.z-20;for(let j=1;j<fs.length;j++){let a=fs[j-1],b=fs[j];if(b.x-a.x-a.w>40||Math.abs(a.y-b.y)>300)continue;let x=Math.max(a.x,a.x+a.w-Math.min(100,a.w)),X=Math.min(b.x+b.w,b.x+Math.min(100,b.w)),y=Math.max(0,Math.min(a.y,b.y)-Math.min(30,W*.04)),Y=Math.max(a.y,b.y);addLink({kind:'hybrid-shared-slab-fascia',type:'hybrid-shared-slab-fascia',x,y,z,w:X-x,d:Y-y,h:20,level:f.index,material:'white',balcony:'BUILDING'});}}}
// Union with deterministic material precedence. Preserve transparent guard and all gate pieces separately.
parts=B.union(parts).filter(t=>Math.min(t.w,t.d,t.h)>=1e-5);let fence={...g.fence,walls:g.fence.walls.map(w=>({...w,material:w.w>=100?'travertine':'white'}))};
// Plant only inside mapped outdoor space and never across a gate.
for(let w of fence.walls.filter(w=>w.w>=100)){let placed=false;for(let r of p.rooms.filter(r=>r.kind==='front')){for(let t of O.tiles(r)){let x=Math.max(t.x+3,w.x+8),X=Math.min(t.x+t.w-3,w.x+w.w-8),y=Math.max(t.y+3,w.h+4);if(X-x>=55&&y+34<=t.y+t.h){let planter={kind:'ground-integrated-planter',type:'ground-integrated-planter',x,y,z:0,w:X-x,d:34,h:32,material:'travertine',level:0};if(!clear.some(c=>B.hit(planter,c))&&!walk.some(c=>B.hit(planter,c))){parts.push(planter);placed=true;break;}}}if(placed)break;}}
return {...g,composition:'hybrid-v47-'+s.ref,modernV47:true,reviewCamera:true,fence,balconyParts:[...parts,...functional].map((e,i)=>({...e,id:'V47-'+(i+1)})),referenceNotes:['V4.7: تكوين V4 المرجعي '+s.ref+' مع تكييف الفتحات والكتل حسب البلان. '+(ground.length?'تكوين المدخل V7.':'تكييف عام للأبعاد والطوابق.')],referenceSimilarity:null,optimization:{...g.optimization,hybrid:true,v7Entry:!!ground.length}};});}
function build(p,id,want='both',variant=0){return alternatives(p,id,want)[variant];}const api={styles,get,prepare,alternatives,build};if(node)module.exports=api;else root.HouseFacadeHybridV47=api;})(globalThis);

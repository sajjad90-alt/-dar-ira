/* V4 reference-led dimensional recipes, cm. Local geometry only. No similarity claim.
   Templates transcribed visually from modern159/7452–7471; dimensions are estimates.
   Every element is checked against real openings. Actual walking slabs belong to plan. */
(function(root){'use strict';const node=typeof module==='object',F=node?require('./facade-details'):root.HouseFacadeDetails,G=node?require('./facade-geometry'):root.HouseFacadeGeometry,V=node?require('./facade-grammar-v3'):root.HouseFacadeGrammarV3;
const clamp=(a,l,h)=>Math.min(h,Math.max(l,a)),ov=(a,b,c,d)=>a<d&&b>c;
// [major span, stone-axis span, crown span, header cm, base cm, depth cm, topology, accent, side jambs]
const data={
7452:[[.24,.58],[.14,.28],[.10,.53],78,48,72,'tower','travertine','left'],
7453:[[.24,.95],[.05,.28],[.05,.72],46,53,108,'portal','brick','both'],
7454:[[.48,.96],[.51,.94],[.38,.89],76,69,58,'paired','travertine','both'],
7455:[[.36,.95],[.48,.62],[.05,.57],42,48,110,'portal','travertine','right'],
7456:[[.16,.85],[.33,.55],[.12,.64],55,0,102,'band','travertine','none'],
7457:[[.30,.94],[.10,.30],[.03,.47],52,45,116,'portal','travertine','right'],
7458:[[.12,.90],[.29,.61],[.07,.53],30,34,47,'ribbon','travertine','both'],
7459:[[.35,.97],[.27,.46],[.03,.48],41,46,104,'terrace','travertine','right'],
7460:[[.05,.48],[.42,.71],[.06,.53],33,55,89,'tower','brick','left'],
7461:[[.04,.48],[.46,.63],[.02,.55],66,53,100,'paired','travertine','left'],
7462:[[.04,.54],[.05,.46],[.02,.58],36,43,57,'paired','brick','left'],
7463:[[.28,.84],[.30,.82],[.09,.52],92,82,51,'solid','travertine','both'],
7464:[[.04,.50],[.46,.64],[.05,.52],46,49,93,'paired','travertine','left'],
7465:[[.15,.95],[.06,.24],[.48,.86],54,0,93,'band','travertine','none'],
7466:[[.20,.94],[.75,.90],[.04,.52],47,48,110,'portal','travertine','right'],
7467:[[.32,.94],[.16,.37],[.13,.42],46,49,104,'portal','travertine','right'],
7468:[[.13,.93],[.36,.54],[.08,.53],56,49,100,'band','travertine','none'],
7469:[[.10,.61],[.53,.84],[.45,.95],68,55,89,'terrace','travertine','left'],
7470:[[.06,.60],[.59,.82],[.13,.60],72,55,94,'tower','brick','left'],
7471:[[.10,.89],[.39,.73],[.07,.52],45,58,85,'band','travertine','left']};
const styles=V.styles.map(s=>({...s,recipe:data[s.id]})),get=id=>{let s=styles.find(s=>s.id===String(id));if(!s)throw Error('Unknown reference');return s;};
function prepare(...a){return V.prepare(...a);}
function alternatives(plan,id,want){const s=get(id),[bay,axis,crown,hh,bh,dep,topology,stone,jambs]=s.recipe,m=F.model(plan),W=m.width,H=m.floorHeight,N=m.levels.length,R=H*N,wall=want==='none',ops=m.levels.flatMap(f=>f.openings),bal=m.levels.flatMap(f=>f.balconies);if(wall&&bal.length)throw Error('Approve removal of balconies first');
const faces=f=>f.strips.filter(r=>r.kind!=='guest'&&r.w>=40),safe=(x,X,y,z,Z,pad=4)=>!ops.some(o=>y<o.y+1&&ov(x,X,o.x-pad,o.x+o.w+pad)&&ov(z,Z,o.z-pad,o.z+o.height+pad));
function make(mirror,shift,scale){let parts=[],serial=0,stats={header:0,axis:0,returns:0,links:0,screen:0,roof:0};const rect=([a,b])=>mirror?[W*(1-b),W*(1-a)]:[W*a,W*b];let [l,r]=rect(bay),[a,A]=rect(axis),[c,C]=rect(crown);l=clamp(l+shift*W,0,W-40);r=clamp(r+shift*W,l+40,W);a=clamp(a+shift*W,0,W-30);A=clamp(A+shift*W,a+30,W);let d0=dep*scale,main=topology==='solid'?stone:'white';
function add(kind,x,y,z,w,d,h,material,level=0,balcony='BUILDING',exempt=false){let e={id:'V4-'+(++serial),kind,type:kind,x,y,z,w,d,h,material,level,balcony};if(![x,y,z,w,d,h].every(Number.isFinite)||x<0||y<0||z<0||x+w>W+.01||y+d>m.length+.01||Math.min(w,d,h)<1||!G.valid(e)||(!exempt&&!safe(x,x+w,y,z,z+h)))return false;parts.push(e);return true;}
function depth(r,d){return Math.min(r.y,wall?Math.min(d,24):d);}
// Exact rectangular subtraction of opening clearance zones from an architectural field (CSG-like 2D section, extruded).
function field(kind,f,b,x,X,z,Z,d,mat){x=Math.max(x,b.x);X=Math.min(X,b.x+b.w);z=Math.max(z,f.z);Z=Math.min(Z,f.z+b.height);d=depth(b,d);if(X-x<2||Z-z<2||d<1)return 0;let y=b.y-d,obs=ops.filter(o=>y<o.y+1&&ov(x,X,o.x-4,o.x+o.w+4)&&ov(z,Z,o.z-4,o.z+o.height+4));let xs=[...new Set([x,X,...obs.flatMap(o=>[clamp(o.x-4,x,X),clamp(o.x+o.w+4,x,X)])])].sort((a,b)=>a-b),zs=[...new Set([z,Z,...obs.flatMap(o=>[clamp(o.z-4,z,Z),clamp(o.z+o.height+4,z,Z)])])].sort((a,b)=>a-b),area=0;for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++)if(add(kind,xs[i-1],y,zs[j-1],xs[i]-xs[i-1],d,zs[j]-zs[j-1],mat,f.index))area+=(xs[i]-xs[i-1])*(zs[j]-zs[j-1]);return area;}
// Continuous overhead beam follows bay setbacks; shared depth-return connects neighboring segments.
function band(kind,f,x,X,z,Z,d,mat,connect=true){let last=null,total=0;for(let b of faces(f).sort((u,v)=>u.x-v.x)){let L=Math.max(x,b.x),U=Math.min(X,b.x+b.w),dd=depth(b,d),y=b.y-dd;if(U-L<4||dd<1||!add(kind,L,y,z,U-L,dd,Z-z,mat,f.index))continue;total+=U-L;if(!wall&&connect&&last&&L-last.U<=40&&Math.abs(y-last.y)<=300){let j=Math.max(0,last.U-12),k=Math.min(W,L+12),Y=Math.max(last.back,b.y),v=Math.min(last.y,y);if(add(kind+'-fold-return',j,v,z,k-j,Y-v,Z-z,mat,f.index))stats.links++;}last={U,y,back:b.y};}return total;}
for(let f of m.levels){let top=f.z+H,upper=f.index>0||N===1,rs=faces(f),fl=f.openings; if(!rs.length)continue;
// One architectural field per reference, projected onto actual facade, not one frame per opening.
if(upper){let selected=rs.filter(b=>ov(b.x,b.x+b.w,l,r)),head=Math.max(top-hh*scale,...fl.filter(o=>ov(o.x,o.x+o.w,l,r)).map(o=>o.z+o.height+5));if(head<top-4)stats.header+=band('v4-dominant-'+topology+'-lintel',f,l,r,head,top,d0,topology==='band'&&s.screen==='wood'?'wood':main)/W;
let sill=Math.min(f.z+bh*scale,...fl.filter(o=>ov(o.x,o.x+o.w,l,r)).map(o=>o.z-5));if(bh&&sill>f.z+6)stats.header+=band('v4-major-spandrel',f,l,r,f.z,sill,d0,main)/W;
// Anchor solid sides to the perimeter of the whole reference bay; do not put a frame around every opening.
let jw=clamp((r-l)*.12,26,82)*scale;let js=jambs==='both'?[[l,l+jw],[r-jw,r]]:jambs==='none'?[]:(jambs==='left')!==mirror?[[l,l+jw]]:[[r-jw,r]];for(let [x,X] of js)for(let b of selected){let area=field('v4-major-side-return',f,b,x,X,f.z,top,d0,main);stats.returns+=area/Math.max(1,(X-x)*H);}
if(topology==='solid'||topology==='ribbon'||topology==='paired'){for(let b of selected){let base=topology==='solid'?stone:topology==='ribbon'?stone:main;field('v4-solid-window-mass',f,b,l,r,f.z,top,topology==='solid'?d0:Math.min(d0*.5,32),base);}}
// Secondary bay is a different depth and material, not a duplicated balcony frame.
if(topology==='paired'){let side=l>W-r?[0,l]:[r,W];for(let b of rs){field('v4-secondary-mass',f,b,...side,f.z,top,d0*.55,main==='white'?stone:'white');}}
if(topology==='band'||topology==='terrace'||topology==='offset'){let z=top-24;stats.header+=band('v4-cross-house-roof-line',f,Math.max(0,l-W*.10),Math.min(W,r+W*.10),z,top,d0*.65,'white')/W;}
}else{ // Ground floor: portal and shared canopy; no new wall in garage passage.
for(let b of rs){let os=fl.filter(o=>o.kind==='door'&&o.y===b.y&&ov(o.x,o.x+o.w,b.x,b.x+b.w));for(let o of os){let L=Math.max(b.x,o.x-35),U=Math.min(b.x+b.w,o.x+o.w+35);field('v4-entry-cladding',f,b,L,U,0,top,12,stone);let z=o.z+o.height+6;if(z+22<top)band('v4-entry-head',f,L,U,z,z+24,Math.min(75,d0),'white',false);}}
if(topology!=='tower'){let z=Math.max(top-42,...fl.map(o=>o.z+o.height+5));if(z<top-5)stats.header+=band('v4-ground-upper-link',f,l,r,z,top,d0*.8,main)/W;}}
// Continuous stone spine, clipped around real openings; deeper face only where there is no walking balcony.
for(let b of rs){let L=Math.max(a,b.x),U=Math.min(A,b.x+b.w);if(U-L<5)continue;let onBal=f.balconies.some(v=>ov(L,U,v.x,v.x+v.w)&&v.wallY===b.y),dd=onBal?6:Math.min(65,d0*.72);stats.axis+=field('v4-stone-spine',f,b,L,U,f.z,top,dd,stone)/((A-a)*H);if(f.index===N-1){let dy=depth(b,dd);if(dy>0&&add('v4-spine-parapet',L,b.y-dy,R,U-L,dy+b.thickness,110+(topology==='tower'?48:15),stone,f.index))stats.roof++;}}
// Return veneer wraps the real setback transition. Connect the spine with the dominant band in depth.
if(!wall){let ordered=rs.slice().sort((u,v)=>u.x-v.x);for(let i=1;i<ordered.length;i++){let u=ordered[i-1],v=ordered[i],joint=(u.x+u.w+v.x)/2;if(v.x-u.x-u.w>40||Math.abs(u.y-v.y)>325||Math.abs(u.y-v.y)<12||joint<a-45||joint>A+45)continue;let x=Math.max(0,Math.min(W-14,joint-7)),y=Math.min(u.y,v.y),Y=Math.max(u.y,v.y);if(add('v4-wrapped-stone-return',x,y,f.z,14,Y-y,H,stone,f.index))stats.links++;}}
// Slats fit a clear solid zone on the facade; no screen covering an opening.
if(upper&&topology!=='band'){let gaps=[];for(let b of rs){let d=depth(b,20);if(d<3)continue;let intervals=[[b.x+8,b.x+b.w-8]];for(let o of ops.filter(o=>b.y-d<o.y+1&&ov(f.z+12,top-20,o.z-8,o.z+o.height+8)))intervals=intervals.flatMap(([u,v])=>ov(u,v,o.x-8,o.x+o.w+8)?[[u,Math.min(v,o.x-8)],[Math.max(u,o.x+o.w+8),v]].filter(k=>k[1]-k[0]>20):[[u,v]]);for(let [u,v] of intervals){for(let [x,X] of [[u,Math.min(v,a-6)],[Math.max(u,A+6),v]])if(X-x>=42)gaps.push({b,d,x,X});}}let target=mirror?W*.22:W*.78;gaps.sort((a,b)=>Math.abs((a.x+a.X)/2-target)-Math.abs((b.x+b.X)/2-target));let q=gaps[0];if(q){let w=Math.min(q.X-q.x,W*.15),x=mirror?q.x:q.X-w;for(let u=x;u+4<=x+w;u+=10)if(add('v4-privacy-louver',u,q.b.y-q.d,f.z+15,4,q.d,H-35,s.screen,f.index))stats.screen++;}}
// Balconies from the plan: glass safety guard, thick fascia, overhead volume and side returns when feasible.
for(let b of f.balconies){let {x,y,w}=b,z=f.z,d=b.h,header=Math.max(top-Math.min(65,hh),...fl.filter(o=>o.y===b.wallY&&ov(o.x,o.x+o.w,x,x+w)).map(o=>o.z+o.height+5));add('v4-balcony-fascia',x,Math.max(0,y-4),z-b.slab,w,8,b.slab,main,f.index,b.id);add('transparent-guard',x+2,y+2,z+3,w-4,3,100,'glass',f.index,b.id,true);add('v4-guard-top',x,y,z+103,w,5,4,'dark',f.index,b.id,true);for(let xx of [x,x+w-5]){add('transparent-guard',xx,y+5,z+3,3,Math.max(1,d-10),100,'glass',f.index,b.id,true);add('v4-guard-top',xx,y+5,z+103,5,Math.max(1,d-10),4,'dark',f.index,b.id,true);}if(top-header>=5)add('v4-balcony-overhead',x,y,header,w,d,top-header,main,f.index,b.id);let jw=Math.min(40,w*.1);for(let xx of [x,x+w-jw])add('v4-balcony-box-return',xx,y,z,jw,d,header-z,main,f.index,b.id);}
}
for(let b of m.roofEdges)add('v4-safety-parapet',b.x,b.y,R,b.w,b.d,110,'white',N-1);
let rf=m.levels.at(-1);for(let b of faces(rf)){let L=Math.max(c,b.x),U=Math.min(C,b.x+b.w),d=depth(b,wall?20:55);if(U-L>15&&d>0){let h=topology==='terrace'?150:135; if(add('v4-reference-stepped-crown',L,b.y-d,R,U-L,d+b.thickness,h,'white',N-1))stats.roof++;add('v4-crown-coping',L,b.y-d,R+h,U-L,d+b.thickness,3,'white',N-1);}}
for(let g of m.fence.gates){let {x,w,height:h}=g;for(let [X,z,ww,hh] of [[x,0,w,5],[x,h-5,w,5],[x,0,5,h],[x+w-5,0,5,h],...(g.kind==='garage'?[[x+w/2-2,0,4,h]]:[])])add('v4-gate-frame',X,0,z,ww,5,hh,'dark',0,'BUILDING',true);if(s.screen==='wood'||topology==='band'){for(let z=10;z<h-6;z+=14)add('v4-gate-horizontal',x+5,0,z,w-10,4,9,'dark',0,'BUILDING',true);}else for(let i=10;i<w-6;i+=11)add('v4-gate-vertical',x+i,0,5,4,5,h-10,'dark',0,'BUILDING',true);}
for(let b of m.fence.walls)if(b.w>=90){add('v4-fence-cladding',b.x+5,0,12,b.w-10,3,b.height-22,stone,0,'BUILDING',true);add('v4-fence-coping',b.x,0,b.height-4,b.w,b.h+2,4,'white',0,'BUILDING',true);if(b.w>=115)add('ground-integrated-planter',b.x+10,b.h+4,0,b.w-20,34,32,stone,0,'BUILDING',true);}
// A score of fit to the traced recipe, not a percentage of aesthetic similarity.
let score=32*Math.min(1,stats.header/Math.max(1,N-1))+25*Math.min(1,stats.axis/N)+10*Math.min(1,stats.returns/Math.max(1,N-1))+10*Math.min(1,stats.links/Math.max(1,N-1))+8*Math.min(1,stats.screen/8)+10*Math.min(1,stats.roof/2)-5*Math.abs(shift)-4*Math.abs(scale-1);return {parts,score,stats,params:{mirror,shift,scale},topology};}
let candidates=[];for(let mirror of [false,true])for(let shift of [-.12,-.06,0,.06,.12])for(let scale of [.82,1,1.18])candidates.push(make(mirror,shift,scale));candidates.sort((a,b)=>b.score-a.score);let picks=[];for(let g of candidates){if(picks.every(p=>p.params.mirror!==g.params.mirror||Math.abs(p.params.shift-g.params.shift)>=.06||Math.abs(p.params.scale-g.params.scale)>.1)){picks.push(g);if(picks.length===5)break;}}return picks.map(g=>({...m,composition:'architectural-v4-'+topology+'-'+id,finishes:{main:'white',accent:'white',slat:s.screen,gate:'dark'},unifiedMaterial:true,prototype149:true,modern159:true,modernV3:true,modernV4:true,wallAttached:wall,roofParapet:110,balconyParts:g.parts,decorativeProjections:[],lighting:{points:[],temperature:3000},referenceId:s.id,referenceNotes:['V4: قالب هندسي مرجعي مستقل '+id+'؛ '+candidates.length+' تكويناً بارامترياً.'],referenceSimilarity:null,balconyCount:bal.length,optimization:{count:candidates.length,score:g.score,metrics:g.stats,params:g.params,family:topology}}));}
function build(p,id,want,variant=0){let a=alternatives(p,id,want);return a[clamp(variant,0,a.length-1)];}const api={styles,get,prepare,alternatives,build,recipes:data};if(node)module.exports=api;else root.HouseFacadeReferenceV4=api;})(globalThis);

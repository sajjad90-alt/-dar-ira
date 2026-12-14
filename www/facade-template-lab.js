/* Whole-elevation architectural prototype 149-D. All coordinates cm. */
(function(root){'use strict';
const F=typeof module==='object'?require('./facade-details'):root.HouseFacadeDetails,G=typeof module==='object'?require('./facade-geometry'):root.HouseFacadeGeometry;
const P=()=>typeof module==='object'?require('./facade-parametric'):root.HouseFacadeParametric;
const names={HYBRID:'Hybrid — curved, folded and stepped',S:'Compound curves with slanted spine',BOX:'Asymmetric folded portals',STEP:'Terraces with angled frames and folds'};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));const copy=x=>JSON.parse(JSON.stringify(x));
function smooth(p,r){let q=[p[0]];for(let i=1;i<p.length-1;i++){let a=p[i-1],b=p[i],c=p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),R=Math.hypot(c[0]-b[0],c[1]-b[1]);if(!r||L<1||R<1){q.push(b);continue}let d=Math.min(r,L*.47,R*.47),l=b.map((v,k)=>v+(a[k]-v)*d/L),u=b.map((v,k)=>v+(c[k]-v)*d/R);q.push(l);for(let j=1;j<=16;j++){let t=j/16;q.push(l.map((v,k)=>(1-t)**2*v+2*t*(1-t)*b[k]+t*t*u[k]));}}q.push(p.at(-1));return q;}
function proposePlan(original,base,key,U){let p=copy(base),O=typeof module==='object'?require('./orthogonal'):root.HouseOrthogonal,model=F.model(p),W=model.width;
 for(let f of model.levels.slice(1)){let fp=p.levels[f.index-1];for(let b of fp.balconies||[]){let right=b.x+b.w/2>W/2,edge=b.y+b.h,old={...b},tiles=fp.rooms.filter(r=>['front','garage','access','terrace'].includes(r.kind)).flatMap(r=>O.tiles(r)).filter(t=>t.y+t.h===edge&&t.x<=b.x&&t.x+t.w>=b.x+b.w);if(!tiles.length)continue;let target=key==='HYBRID'?(right?f.index%2?205:145:f.index%2?135:180):key==='S'?(right?175:135):key==='BOX'?(right?f.index%2?205:135:f.index%2?110:165):(right?f.index%2?220:140:f.index%2?125:185);let dep=Math.min(target,Math.max(...tiles.map(t=>t.h)),edge);if(dep<90)continue;Object.assign(b,{y:edge-dep,h:dep,depth:dep});if(!U.valid(p)||!U.preservesOpenings(original,p)||fp.rooms.filter(r=>!['front','garage','access','terrace'].includes(r.kind)).some(r=>O.tiles(r).some(t=>O.over(t,b)))||fp.balconies.some(a=>a!==b&&O.over(a,b)))Object.assign(b,old);}}
 // STEP has a distinct architectural massing: suppress one optional upper balcony only when its door was a converted window. Preserve the opening, and leave other access doors alone.
 if(key==='STEP'&&model.levels.length>=3){let f=model.levels.at(-1),fp=p.levels[f.index-1];let left=f.balconies.filter(b=>b.x+b.w/2<W/2).sort((a,b)=>b.w-a.w)[0];if(left){let b=(fp.balconies||[]).find(b=>b.room===left.room&&b.x===left.x&&b.y===left.y);let doors=fp.openings.filter(o=>o.kind==='door'&&o.axis==='h'&&o.at===left.wallY&&o.start>=left.x&&o.start+o.size<=left.x+left.w&&[o.a,o.b].includes(left.room));if(b?.proposed&&doors.length&&doors.every(o=>o.balconyAccess&&o.facadeOriginal?.kind==='window')){let old=copy(fp);fp.balconies=fp.balconies.filter(a=>a!==b);for(let o of doors){Object.assign(o,{kind:'window',sill:65,height:175,glazed:true,balconyAccess:false,facadeType:'sliding'});delete o.facadeOriginal;}if(!U.valid(p)||!U.preservesOpenings(original,p))p.levels[f.index-1]=old;}}}
 // Widen existing real exterior openings within their own host walls; never remove them.
 model=F.model(p);for(let f of model.levels.slice(1)){let fp=p.levels[f.index-1];for(let o of f.openings){let a=fp.openings.find(a=>a.axis==='h'&&a.at===o.y&&a.start===o.x&&a.size===o.w&&[a.a,a.b].includes(o.room));if(!a)continue;let old={...a},lo=a.lo+22,hi=a.hi-22;for(let b of fp.openings){if(b===a||b.axis!==a.axis||b.at!==a.at)continue;if(b.start+b.size<=a.start)lo=Math.max(lo,b.start+b.size+25);else if(b.start>=a.start+a.size)hi=Math.min(hi,b.start-25);}let target=Math.min(230,hi-lo,Math.round(a.size*1.8));if(target>a.size){a.start=clamp(Math.round(a.start+(a.size-target)/2),lo,hi-target);a.size=target;}a.glazed=true;a.facadeType=a.size>=140?'sliding':'casement';if(a.kind==='window'){a.sill=65;a.height=175;}if(!U.valid(p)||!U.preservesOpenings(original,p))Object.assign(a,old);}}
 // Distinct balcony proportions, derived from actual access openings.
 model=F.model(p);for(let f of model.levels.slice(1)){let fp=p.levels[f.index-1];for(let b of fp.balconies||[]){let right=b.x+b.w/2>W/2,old={...b},edge=b.y+b.h;
 let ratio=key==='HYBRID'?(right?f.index%2?1:.81:f.index%2?.78:1):key==='S'?(right?1:f.index%2?.64:.90):key==='BOX'?(right?f.index%2?1:.70:f.index%2?.67:1):(right?f.index%2?1:.79:.72);
 if(ratio>=.99)continue;let os=fp.openings.filter(o=>o.axis==='h'&&o.at===edge&&[o.a,o.b].includes(b.room)&&o.start<b.x+b.w&&o.start+o.size>b.x);if(!os.length)continue;
 let a=Math.min(...os.map(o=>o.start)),z=Math.max(...os.map(o=>o.start+o.size)),ww=Math.min(b.w,Math.max(125,Math.round(b.w*ratio),z-a+40));let x=clamp(right?z+20-ww:a-20,b.x,b.x+b.w-ww);if(x>a||x+ww<z)continue;Object.assign(b,{x,w:ww});if(!U.valid(p)||!U.preservesOpenings(original,p))Object.assign(b,old);
 }}
 return U.valid(p)&&U.preservesOpenings(original,p)?p:base;}
function build(plan,key,v=0){return buildModel(F.model(plan),key,v);}
function buildModel(m,key,v=0,style=null,opt={}){const family=key,hybrid=key==='HYBRID';if(hybrid)key='S';let W=m.width,H=m.floorHeight,roof=m.levels.length*H,parts=[],ops=m.levels.flatMap(f=>f.openings),n=0,band=clamp(Math.round(W*[.075,.085,.06,.09,.065][v%5]),30,68),D=[92,105,78,115,85][v%5],rad=clamp(W*.13,48,115),top=m.levels.at(-1),lim=roof+m.roofParapet+145, rejected=[];
 const safe=(e,check)=>G.regions(e).every(r=>r.x>=-.01&&r.x+r.w<=W+.01&&r.y>=-.01&&r.y+r.d<=m.length+.01&&r.z>=-.01&&r.z+r.h<=lim+.01&&(!check||!ops.some(o=>r.y<o.y+2&&r.x<o.x+o.w+3&&r.x+r.w>o.x-3&&r.z<o.z+o.height+3&&r.z+r.h>o.z-3)));
 function add(e,check=true){if(!G.valid(e)||!safe(e,check)){rejected.push(e.kind);return false;}parts.push({...e,id:'153-'+(++n),type:e.kind,level:e.level??0,balcony:e.balcony||'BUILDING'});return true;}
 function box(kind,x,y,z,w,d,h,material,level=0,balcony='BUILDING',check=true){return Math.min(w,d,h)>0&&add({kind,x,y,z,w,d,h,material,level,balcony},check);}
 function rib(kind,p,t,d,material,r=0,light=false){let e={kind,shape:'ribbon',points:smooth(p,r),band:t,ribbonDepth:d,material,level:1};let rr=G.regions(e);for(let [a,b] of [['x','w'],['y','d'],['z','h']]){e[a]=Math.min(...rr.map(r=>r[a]));e[b]=Math.max(...rr.map(r=>r[a]+r[b]))-e[a];}if(!add(e))return false;if(light){let l={...e,kind:kind+'-light',points:e.points.map(p=>[p[0],p[1],p[2]-1.3]),band:2.2,ribbonDepth:2,material:'led'};let R=G.regions(l);for(let [a,b] of [['x','w'],['y','d'],['z','h']]){l[a]=Math.min(...R.map(r=>r[a]));l[b]=Math.max(...R.map(r=>r[a]+r[b]))-l[a];}add(l);}return true;}
 const pairs=m.levels.slice(1).map(f=>({f,b:[...f.balconies].sort((a,b)=>a.x-b.x)})).filter(t=>t.b.length>=2), all=m.levels.slice(1).flatMap(f=>f.balconies.map(b=>({f,b})));let main=false,outer=false;
 // A single architectural shell grammar, anchored to the balcony footprints.
 const shells=[];let enclosureOK=true;
 const styleSpec=style&&P().profiles[style]?opt:null;
 const previousShellMat=(f,b)=>style==='refclassic'||style==='neo'?'foam':style==='refblue'?(b.x+b.w/2<W/2?'blue':'white'):style==='refcurve'?'marble':key==='BOX'&&b.x+b.w/2>W/2?'dark':'white';
 const primary=style?(opt.main||'travertine'):family==='BOX'?'marble':family==='STEP'?'porcelain':'travertine';
 const shellMat=()=>primary;
 const classic=style==='refneo152';
 const integrated=[]; let requiredLinks=0;
 // A full-depth transfer band has positive overlap at both shell ends, not just touching lines.
 function connect(a,b,z,kind,mode=0){
   let L=a.x+a.w-Math.min(95,a.w*.37),R=b.x+Math.min(95,b.w*.37);
   if(R<=L+10)return false;
   let y0=Math.max(0,a.y-5),y1=Math.max(0,b.y-5),span=R-L;
   let depth=Math.min(72,Math.max(28,Math.min(a.d,b.d)*.68));
   let p=[[L,z,y0],[L+Math.min(34,span*.16),z,y0],[R-Math.min(34,span*.16),z,y1],[R,z,y1]];
   // Common street-facing plane, with a deep return reaching both actual balcony fronts.
   // At slab level this is an architectural canopy/transfer volume, not added walkable floor.
   let fy=Math.min(y0,y1),fullDepth=Math.max(a.y,b.y)-fy+Math.min(30,a.d,b.d);
   if(kind!=='unified-cross-floor-transfer'&&fullDepth<=260){
     for(let t of [38,30,24,18,12])if(box(kind,L,fy,z-t/2,span,fullDepth,t,primary,1)){
       let e=parts.at(-1);e.connects=[a.b.id,b.b.id];integrated.push(e.id);
       box(kind+'-shadow',L+4,Math.max(0,fy-1),z-t/2+3,span-8,2,3,'dark',1);
       return true;
     }
   }
   for(let t of [38,30,24,18,12]){
     if(rib(kind,p,t,depth,primary,mode===0?30:0,false)){
       let e=parts.at(-1);e.connects=[a.b.id,b.b.id]; integrated.push(e.id);
       rib(kind+'-shadow',p.map(q=>[q[0],q[1]-t/2-2,Math.max(0,q[2]-1)]),3,Math.min(12,depth), 'dark',mode===0?30:0,false);
       return true;
     }
   }return false;
 }
 for(let {f,b} of all){
  let {x,y,w,wallY,id}=b,z=f.z,d=wallY-y,head=z+H-28,mat=shellMat(f,b),right=x+w/2>W/2;
  let os=f.openings.filter(o=>o.y===wallY&&o.x<x+w&&o.x+o.w>x),leftClear=Math.min(w/3,...os.map(o=>o.x-x-4)),rightClear=Math.min(w/3,...os.map(o=>x+w-o.x-o.w-4));
  // Architectural cladding returns can straddle the slab edge (not enlarge the walking slab); record their full extents.
  // If a window crosses an edge, no enclosure is accepted.
  const sideFit=(right)=>{let clear=right?rightClear:leftClear;if(clear<0)return null;for(let t of [[25,22,20,25,18][v%5],15,12,10]){let inset=Math.min(t,Math.max(0,Math.floor(clear))),xx=right?x+w-inset:x+inset-t;if(inset<1)continue;let e={x:xx,y,z,w:t,d,h:head-z};if(safe(e,true)&&!f.balconies.some(q=>q!==b&&xx<q.x+q.w&&xx+t>q.x&&y<q.wallY&&wallY>q.y))return {xx,t,inset};}return null;};
  let left=sideFit(false),rightSide=sideFit(true);if(!left||!rightSide||w-left.inset-rightSide.inset<65||d<30){enclosureOK=false;rejected.push('enclosure-clearance-'+id);continue;}
  let tL=left.inset,tR=rightSide.inset,L=box('shell-left-solid',left.xx,y,z,left.t,d,head-z,mat,f.index,id),R=box('shell-right-solid',rightSide.xx,y,z,rightSide.t,d,head-z,mat,f.index,id),C=box('shell-ceiling-solid',left.xx,y,head,rightSide.xx+rightSide.t-left.xx,d,24,mat,f.index,id);
  if(!(L&&R&&C)){enclosureOK=false;continue;}
  shells.push({f,b,x,y,w,d,z,head,tL,tR,mat,left,rightSide});
  // Sculpt the actual front edge of the shell, using only clear jamb space; the solid cheek remains continuous behind it.
  let side=right?'left':'right',t=side==='left'?tL:tR,ex=side==='left'?x:x+w-t,edge=ex+t/2,sg=side==='left'?1:-1;
  let spare=side==='left'?leftClear:rightClear,extra=Math.max(0,Math.min([65,46,58,72,38][v%5],spare-t-2,w*.19)),frontY=Math.max(0,y-12),dep=Math.min(d+12,Math.max(24,d*.62));
  let mode=hybrid?((f.index+(right?1:0)+v)%3):key==='S'?0:key==='BOX'?1:2;
  // Solid variable-width shell wing, connected to its original full-depth side wall along every section.
  // All three types share the same envelope, yet differ in the actual silhouette and depth, not only material.
  if(extra>=8&&!classic&&style!=='refmono152'){let sh=side==='left'?left:rightSide,tt=sh.t,xx=sh.xx,amount=Math.min(extra,Math.max(0,(w-tL-tR-80)*.65));
   if(amount>=8){let samples=mode===0?Array.from({length:19},(_,i)=>i/18):mode===1?[0,.29,.72,1]:[0,.24,.49,.76,1];let rows=samples.map(u=>{let k=mode===0?Math.sin(Math.PI*u)**2:mode===1?(u<=.29?u/.29:(1-u)/.71):u===0||u===1?0:u<.76?1:.42;let a=amount*k,fy=Math.max(0,y-10-15*k),lo=side==='left'?xx:xx-a,hi=side==='left'?xx+tt+a:xx+tt;return [z+u*(head-z),lo,hi,fy,wallY];});let e={kind:'shell-'+(mode===0?'compound-curved':mode===1?'inclined-fold':'stepped-fold')+'-edge',shape:'loft',rows,material:mat,level:f.index,balcony:id};let rr=G.regions(e);for(let [a,b] of [['x','w'],['y','d'],['z','h']]){e[a]=Math.min(...rr.map(r=>r[a]));e[b]=Math.max(...rr.map(r=>r[a]+r[b]))-e[a];}if(add(e)){let pts=rows.map(r=>[side==='left'?r[2]-2:r[1]+2,r[0]+1,Math.max(0,r[3]-.6)]);rib('shell-contour-light',pts,2,2,'led',0,false);}}
  }
  // Deep header and sill form one closed box visually. A shaped header fascia changes silhouette without tilting the ceiling/floor.
  let h0=head+8,h1=head+Math.min(14,8+extra*.09),hx=x+Math.max(tL,16),HX=x+w-Math.max(tR,16);
  if(HX>hx+20){let pts=mode===0?[[hx,h0,frontY],[hx+(HX-hx)*.44,h0,frontY],[HX,h1,frontY]]:mode===1?[[hx,h0,frontY],[HX,h1,frontY]]:[[hx,h1,frontY],[hx+(HX-hx)*.54,h0,frontY],[HX,h0,frontY]];rib('shell-shaped-header',pts,17,Math.min(35,d+12),mat,mode===0?42:0,true);}
  box('shell-ceiling-timber-lining',x+tL,y+4,head-3,w-tL-tR,d-4,3,'wood',f.index,id);
  // Inner side wall material and ribs follow the envelope; no free-standing railing on the side.
  let inset=side==='left'?x+tL:x+w-tR-3;
  for(let yy=y+16;yy<wallY-12;yy+=18)box('shell-side-rib',inset,yy,z+12,3,5,head-z-24,'wood',f.index,id);
  if(style==='refclassic'||style==='neo'){let arcX=x+tL+12,arcR=x+w-tR-12,az=head-12;if(arcR-arcX>70){let r=Math.min(32,(arcR-arcX)/4);rib('shell-classic-shallow-arch',[[arcX,az-24,frontY],[arcX+r,az,frontY],[arcR-r,az,frontY],[arcR,az-24,frontY]],12,Math.min(d,28),'foam',r,false);}for(let k=0;k<3;k++){box('shell-classic-stepped-cap',x,y,head+5+k*5,w,Math.min(d,16+k*5),5,k===2?'terracotta':'foam',f.index,id);}}
  if(style==='refcurve'||style==='vertical'||style==='refnight'){for(let yy=y+10;yy<wallY-10;yy+=14)box('shell-sculpted-side-rib',side==='left'?x:x+w-5,yy,z+6,5,6,head-z-12,mat,f.index,id);}
  // 153: sculpt the actual upper corners of every enclosed balcony. Each solid
  // overlaps its full-depth cheek and ceiling; no floating decorative objects.
  const classic153=['neo','refclassic','refneo152'].includes(style);
  const pattern=classic153?'arch':family==='BOX'?'triangle':family==='STEP'?'fold':hybrid?['curve','triangle','arch','fold'][(f.index+(right?1:0)+v)%4]:'curve';
  for(const side153 of ['left','right']){
   const isL=side153==='left', sh=isL?left:rightSide, anchor=isL?sh.xx:sh.xx+sh.t, sign=isL?1:-1;
   const other=isL?rightSide.inset:left.inset;
   // Keep the aperture and the clear front route. Check the whole extrusion in elevation.
   const maxW=Math.min(w*.44, w-other-90, 155), bottom=head-(classic153?102:pattern==='triangle'?142:126), upper=head+9;
   if(maxW<sh.t+8||bottom<z+120)continue;
   const samples=pattern==='triangle'?[0,.25,.5,.75,1]:pattern==='fold'?[0,.25,.48,.72,1]:Array.from({length:21},(_,i)=>i/20);
   const Y=Math.max(0,y-7), depth=Math.min(d+7,Math.max(32,d*.40));
   function cap(z0,z1){let limit=maxW;for(const o of ops){if(Y>=o.y+2||z1<=o.z-5||z0>=o.z+o.height+5)continue;let l=isL?o.x-5-anchor:anchor-(o.x+o.w+5);if(l>0)limit=Math.min(limit,l);else if(isL?o.x+o.w+5>anchor:o.x-5<anchor)limit=0;}return limit;}
   const heights=samples.map(u=>bottom+(upper-bottom)*u);
   const rows=samples.map((u,i)=>{let curve=pattern==='arch'?1-Math.sqrt(Math.max(0,1-u*u)):pattern==='curve'?u*u*(3-2*u):pattern==='fold'?(u<.48?u*.30:.144+(u-.48)*.856/.52):u;
    let target=sh.t+Math.max(0,maxW-sh.t)*curve;
    let safeW=Math.min(target,heights[Math.max(0,i-1)]<z+220?Math.max(sh.t,(w-90)/2):maxW,cap(heights[Math.max(0,i-1)],heights[Math.min(heights.length-1,i+1)]));
    if(safeW<sh.t-1)return null;let X=anchor+sign*safeW;
    return [heights[i],Math.min(anchor,X),Math.max(anchor,X),Y,Math.min(wallY,Y+depth)];});
   if(rows.some(r=>!r)||Math.max(...rows.map(r=>r[2]-r[1]))<sh.t+12)continue;
   let e={kind:'shell-153-corner-'+pattern+'-'+side153,shape:'loft',rows,material:mat,level:f.index,balcony:id};
   let rr=G.regions(e);for(let [aa,bb] of [['x','w'],['y','d'],['z','h']]){e[aa]=Math.min(...rr.map(r=>r[aa]));e[bb]=Math.max(...rr.map(r=>r[aa]+r[bb]))-e[aa];}
   if(add(e)) {const pts=rows.map(r=>[isL?r[2]-1:r[1]+1,r[0],Math.max(0,Y-1)]);rib('shell-153-corner-light',pts,1.8,2,'led',0,false);}
  }
  // 153: a larger tapered wing from the side shell, spanning actual unoccupied jamb space.
  for(const isL of [true,false]){
   const sh=isL?left:rightSide, clear=isL?leftClear:rightClear, anchor=isL?sh.xx:sh.xx+sh.t, sign=isL?1:-1;
   const maxW=Math.min(sh.t+Math.max(0,clear-sh.inset-7), w*.34,120);
   if(maxW<sh.t+18)continue;
   const Y=Math.max(0,y-8),depth=Math.min(d+8,Math.max(35,d*.52));
   const mode153=classic153?'arch':pattern, samples=mode153==='triangle'?[0,.23,.66,1]:mode153==='fold'?[0,.28,.55,.78,1]:Array.from({length:19},(_,i)=>i/18);
   const rows=samples.map(u=>{let a=mode153==='triangle'?1-u:mode153==='fold'?(u<.28?1:u<.55?.78:u<.78?.48:0):mode153==='arch'?Math.sqrt(Math.max(0,1-u*u)): .5+.5*Math.cos(Math.PI*u);let width=sh.t+(maxW-sh.t)*a;let X=anchor+sign*width;return [z+u*(head-z),Math.min(anchor,X),Math.max(anchor,X),Y,Math.min(wallY,Y+depth)];});
   let e={kind:'shell-153-side-'+mode153+'-'+(isL?'left':'right'),shape:'loft',rows,material:mat,level:f.index,balcony:id};let rr=G.regions(e);for(let [aa,bb] of [['x','w'],['y','d'],['z','h']]){e[aa]=Math.min(...rr.map(r=>r[aa]));e[bb]=Math.max(...rr.map(r=>r[aa]+r[bb]))-e[aa];}add(e);
  }

 }
 // Compose a single elevation across every neighbouring pair. Bands occupy slab/header zones and overlap each shell.
 for(let {f,b:bs} of pairs)for(let i=1;i<bs.length;i++){
   let a=shells.find(s=>s.b===bs[i-1]),b=shells.find(s=>s.b===bs[i]);if(!a||!b)continue;
   requiredLinks++;
   let lower=connect(a,b,f.z-12,'unified-transfer-sill',key==='S'?0:1);
   let upper=connect(a,b,a.head+12,'unified-transfer-header',key==='S'?0:1);
   if(!lower&&!upper)rejected.push('unified-link-missing-'+f.index);
 }
 // Inter-storey crossover on the shared slab zone, joining opposite balcony shells.
 for(let i=1;i<pairs.length;i++){
   let lo=pairs[i-1],hi=pairs[i];if(hi.f.index!==lo.f.index+1)continue;
   let a=shells.find(s=>s.b===lo.b[0]),b=shells.find(s=>s.b===hi.b.at(-1));
   if(a&&b)connect(a,b,hi.f.z-13,'unified-cross-floor-transfer',key==='S'?0:1);
 }
 // Continuous multi-storey central edge connected to each real shell. Curved/diagonal path follows available slab/cheek space.
 if(shells.length){let columns=[false,true].map(right=>shells.filter(s=>(s.x+s.w/2>W/2)===right).sort((a,b)=>a.z-b.z));
 for(let [i,col] of columns.entries()){if(!col.length)continue;let side=i===0?'right':'left',pts=[];for(let sh of col){let x=side==='right'?sh.x+sh.w-sh.tR/2:sh.x+sh.tL/2;pts.push([x,sh.z-8,sh.y],[x,sh.head+12,sh.y]);}let sh=col.at(-1),xx=pts.at(-1)[0];pts.push([xx,roof+m.roofParapet+18,sh.y]);let ok=false;
  for(let t of [Math.min(28,side==='right'?sh.tR:sh.tL),12,8])if(rib('shell-continuous-'+(i?'right':'left')+'-spine',pts,t,Math.min(40,sh.d),sh.mat,key==='S'?35:key==='STEP'?10:0,true)){ok=true;break;}
  if(i===0)main=ok;else outer=ok;
 }
 // Enclosure itself is the principal element; one-bay designs require no artificial second portal.
 main=main||shells.length>0;outer=outer||shells.length>0;
 }else if(!all.length){main=outer=true;}
 // Each balcony is detailed according to its role in the composition: alternating solid bands, glazing and shade.
 for(let {f,b} of all){let {x,y,w,wallY,parapet:h,id}=b,d=wallY-y,z=f.z,rt=4,right=x+w/2>W/2,dominant=key==='S'?right:key==='BOX'?right!==Boolean(f.index%2):right===Boolean(f.index%2),mat=key==='BOX'&&right?'dark':'white',base=dominant?43:17,head=z+H-28;
  let sh=shells.find(s=>s.b===b);if(!sh)continue;mat=sh.mat; if(d<20)continue;box('designed-balcony-fascia',x,Math.max(0,y-5),z-b.slab,w,13,b.slab+base,mat,f.index,id,false);box('shadow-reveal',x+5,Math.max(0,y-7),z-b.slab+3,w-10,3,5,'dark',f.index,id,false);box('linear-fascia-light',x+8,Math.max(0,y-8),z-b.slab+9,w-16,2,2,'led',f.index,id,false);
  for(let [xx,yy,ww,dd] of [[x+sh.tL,y,w-sh.tL-sh.tR,rt]]){box('guard-base',xx,yy,z,ww,dd,base,mat,f.index,id,false);box('transparent-guard',xx,yy,z+base,ww,dd,h-base-4,'glass',f.index,id,false);box('slim-guard-cap',xx,yy,z+h-4,ww,dd,4,'dark',f.index,id,false);}if(dominant&&w>170&&f.index%2===1){let ww=Math.min(w*.32,100),xx=right?x+w-ww:x;box('sculpted-solid-guard-end',xx,y-2,z+base,ww,9,h-base,mat,f.index,id,false);box('guard-end-shadow-reveal',xx+6,y-3,z+base+9,ww-12,2,3,'dark',f.index,id,false);}for(let xx=x+Math.min(95,w/2);xx<x+w-10;xx+=100)box('guard-joint',xx,y-1,z+base,1.5,2,h-base-4,'dark',f.index,id,false);
  // Solid ceiling was generated by the shared enclosure shell above.
  box('canopy-light-reveal',x+12,y+4,head-3,w-24,3,3,'led',f.index,id);
  // Deliberate secondary wall planes in the available solid jamb zones; no covered openings.
  let gaps=[[x+8,x+w-8]];for(let o of f.openings.filter(o=>o.y===wallY)){gaps=gaps.flatMap(([a,b])=>o.x-9<b&&o.x+o.w+9>a?[[a,Math.min(b,o.x-9)],[Math.max(a,o.x+o.w+9),b]].filter(t=>t[1]>t[0]):[[a,b]]);}gaps.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));let gap=gaps[0];if(gap&&gap[1]-gap[0]>=24){let w0=Math.min(key==='STEP'?125:88,gap[1]-gap[0]),xx=dominant?gap[1]-w0:gap[0];box('recessed-timber-panel',xx,wallY-6,z+8,w0,6,H-40,'wood',f.index,id);for(let a=xx+3;a<xx+w0-3;a+=10)box('deep-timber-fin',a,wallY-20,z+12,4,14,H-48,'wood',f.index,id);}
  // Planters in physically available corners, reserving the door's projected access strip.
  let pw=Math.min(135,Math.floor((w-sh.tL-sh.tR)*.40)),pd=Math.min(30,Math.floor(d*.28));if(d>=105&&pw>=30&&pd>=24){let xx=[x+w-sh.tR-pw-8,x+sh.tL+8].find(xx=>!f.openings.some(o=>o.kind==='door'&&o.x<xx+pw+15&&o.x+o.w>xx-15));if(xx!==undefined)box('integrated-planter',xx,y+10,z,pw,pd,Math.min(50,base+22),'granite',f.index,id);}
 }
 // Non-balcony front rooms participate in the same composition rather than remaining bare walls.
 for(let f of m.levels.slice(1))for(let r of f.strips.filter(r=>r.kind!=='guest'&&r.w>=100&&!f.balconies.some(b=>b.room===r.room&&b.wallY===r.y))){let os=f.openings.filter(o=>o.y===r.y&&o.room===r.room);if(!os.length||r.y<30)continue;let a=Math.min(...os.map(o=>o.x)),b=Math.max(...os.map(o=>o.x+o.w)),z=Math.min(...os.map(o=>o.z)),Z=Math.max(...os.map(o=>o.z+o.height)),x=Math.max(r.x+2,a-32),X=Math.min(r.x+r.w-2,b+32),y=r.y-35,t=20;box('window-deep-lintel',x,y,Z+8,X-x,35,t,key==='STEP'?'dark':'white',f.index);if(z-f.z>t+8)box('window-projecting-sill',x,y,z-t-5,X-x,35,t,'white',f.index);if(a-x>=t+5)box('window-vertical-return',x,y,z-5,t,35,Z-z+13,'white',f.index);if(X-b>=t+5)box('window-vertical-return',X-t,y,z-5,t,35,Z-z+13,'white',f.index);
 let gaps=[[r.x+5,r.x+r.w-5]];for(let o of os)gaps=gaps.flatMap(([a,b])=>o.x-10<b&&o.x+o.w+10>a?[[a,Math.min(b,o.x-10)],[Math.max(a,o.x+o.w+10),b]].filter(t=>t[1]>t[0]):[[a,b]]);gaps.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));if(gaps[0]&&gaps[0][1]-gaps[0][0]>40){let [a,b]=gaps[0];box('sculpted-vertical-solid',a,r.y-18,f.z+4,b-a,18,H-8,key==='STEP'?'gray':'wood',f.index);for(let x=a+5;x<b-5;x+=14)box('sculpted-vertical-fin',x,r.y-30,f.z+12,5,12,H-24,'wood',f.index);}}
 // Positive architectural volume in remaining solid bay, never across an opening or a balcony.
 for(let f of m.levels.slice(1))for(let r of f.strips.filter(s=>s.kind!=='guest'&&s.w>=140&&s.y>=65)){
   let gaps=[[r.x+6,r.x+r.w-6]];for(let o of f.openings.filter(o=>o.y===r.y)){gaps=gaps.flatMap(([a,b])=>o.x-16<b&&o.x+o.w+16>a?[[a,Math.min(b,o.x-16)],[Math.max(a,o.x+o.w+16),b]].filter(t=>t[1]>t[0]):[[a,b]]);}
   for(let b of f.balconies.filter(b=>b.room===r.room&&b.wallY===r.y))gaps=gaps.flatMap(([a,z])=>b.x-6<z&&b.x+b.w+6>a?[[a,Math.min(z,b.x-6)],[Math.max(a,b.x+b.w+6),z]].filter(t=>t[1]>t[0]):[[a,z]]);
   gaps.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));let gap=gaps[0];if(!gap||gap[1]-gap[0]<48)continue;
   let [x,X]=gap,ww=X-x,dep=Math.min(r.y-7,key==='BOX'?58:key==='STEP'?45:35),y=r.y-dep,z=f.z+5,h=H-10,mat=key==='S'?'travertine':key==='BOX'?'dark':'white';
   box('solid-bay-projecting-volume',x,y,z,ww,dep,h,mat,f.index);
   let t=Math.min(14,ww*.15);box('solid-bay-shadow-inlay',x+t,y-2,z+18,ww-2*t,2,h-36,key==='BOX'?'wood':'dark',f.index);
   for(let k=x+t+5;k<X-t-3;k+=key==='STEP'?13:20)box('solid-bay-sculpted-rib',k,y-5,z+22,5,5,h-44,key==='BOX'?'wood':'white',f.index);
 }
 // Roof architecture rises from the top shell and existing safety parapet. No detached crown.
 let folded=false;
 for(let r of m.roofEdges)box('roof-safety-wall',r.x,r.y,roof,r.w,r.d,m.roofParapet,'travertine',top.index);
 for(let r of top.strips.filter(r=>r.kind!=='guest'&&r.w>=90&&r.y>=40)){
   let sh=shells.find(s=>s.f===top&&s.b.room===r.room&&s.b.wallY===r.y),x=sh?sh.left.xx:r.x+4,X=sh?sh.rightSide.xx+sh.rightSide.t:r.x+r.w-4,y=sh?sh.y:Math.max(0,r.y-24),dep=r.y+r.thickness-y,w=X-x,right=(x+X)/2>W/2,mat=sh?.mat||(key==='BOX'&&right?'dark':'white');
   if(w<72||dep<20)continue;let t=Math.min(28,Math.max(12,w*.08)),z=roof,lo=roof+m.roofParapet+18,hi=roof+m.roofParapet+[86,100,64,92,75][v%5],mode=classic?3:style==='refmono152'?3:hybrid?(right?1:0):key==='S'?0:key==='BOX'?1:2;
   // 154: multiple roof silhouettes, integrated into the end returns, not a repeated sloping fence.
   let A=x+t/2,B=X-t/2,span=B-A,mid=(A+B)/2,base=Math.min(m.roofParapet,65);
   let form=classic||style==='neo'||style==='refclassic'?3:(mode+v+(right?2:0))%5;
   let paths=[[[A,lo+12,y],[A+span*.25,lo+12,y],[mid,hi-7,y],[B-span*.18,hi-7,y],[B,lo+24,y]],[[A,hi-8,y],[A+span*.30,hi-8,y],[B-span*.22,lo+5,y],[B,lo+5,y]],[[A,lo+5,y],[A+span*.34,lo+5,y],[A+span*.34+3,hi-8,y],[B-span*.13,hi-8,y],[B,hi-25,y]],[[A,lo+35,y],[B,lo+35,y]],[[A,lo+8,y],[A+span*.22,hi-10,y],[A+span*.64,hi-10,y],[B,lo+8,y]]];
   let path=paths[form],za=path[0][1],zb=path.at(-1)[1];
   let L=box('roof-crown-left-return',x,y,z,t,dep,za-z,mat,top.index),R=box('roof-crown-right-return',X-t,y,z,t,dep,zb-z,mat,top.index);
   if(L&&R){let ok=rib('roof-integrated-folded-canopy',path,22,dep,mat,form===0?38:0,true);folded=folded||ok;}
   box('roof-crown-base-band',x,y,z,w,15,base,mat,top.index);box('roof-crown-shadow-line',x+t,y,z+base-5,w-2*t,3,3,'dark',top.index);
   // Solid sculptural panels grow from the existing lower band; selective slots rather than uniform rail-like fins.
   const topAt=xx=>{for(let j=1;j<path.length;j++)if(xx<=path[j][0]){let a=path[j-1],b=path[j];return a[1]+(b[1]-a[1])*(xx-a[0])/Math.max(.01,b[0]-a[0]);}return path.at(-1)[1];};
   for(let xx=x+t;xx<X-t-3;){let u=(xx-x)/w,solid=form===3||form===2?u<.42||u>.73:form===1?u>.52:form===4?u<.27||u>.70:u<.36;
    let pw=Math.min(X-t-xx,solid?Math.max(9,w*.055):6),height=Math.min(topAt(xx),topAt(xx+pw))-11-(z+base);
    if(height>8&&pw>2)box(solid?'roof-154-solid-crown-panel':'roof-crown-connected-fin',xx,y+7,z+base,pw,solid?Math.min(19,dep-7):Math.min(12,dep-7),height,solid?mat:'wood',top.index);
    xx+=pw+(solid?0.05:Math.min(20,Math.max(8,w*.045)));
   }
   if(w>160)box('roof-integrated-planter',r.x+12,r.y+r.thickness+8,roof,Math.min(r.w-24,120),35,32,'granite',top.index);
 }
 // Connect the two roof crowns at their bases using the actual top shells.
 let roofShells=shells.filter(s=>s.f===top).sort((a,b)=>a.x-b.x);
 for(let i=1;i<roofShells.length;i++)connect(roofShells[i-1],roofShells[i],roof+20,'unified-roof-transfer',key==='S'?0:1);
 // Reference-derived geometry: pilasters and arched surrounds, or horizontal stone bands, or slender white blades.
 if(classic){
  for(let sh of shells){let {f,b,left,rightSide,y,z,head,d}=sh;
   for(let side of [left,rightSide]){let xx=side.xx,t=side.t,fy=Math.max(0,y-7);
    for(let j=0;j<3;j++){let w=Math.min(4,t/5);box('neo-fluted-pilaster',xx+2+j*(t-4)/3,fy,z,w,7,head-z,primary,f.index,b.id);}
    for(let j=0;j<3;j++)box('neo-capital-moulding',Math.max(0,xx-2-j),Math.max(0,y-8-j*2),head-4+j*5,Math.min(W-Math.max(0,xx-2-j),t+4+2*j),Math.min(d,12+j*3),5,primary,f.index,b.id);
   }
   // Arch surrounds around each preserved opening, on the actual host wall; no false glazing.
   for(let o of f.openings.filter(o=>o.y===b.wallY&&o.x>=b.x&&o.x+o.w<=b.x+b.w)){
     let a=o.x-9,B=o.x+o.w+9,R=(B-a)/2,Z=o.z+o.height+9,rise=Math.min(42,head-Z-9,R*.55);
     if(rise>12&&a>=b.x&&B<=b.x+b.w){let pts=Array.from({length:25},(_,j)=>{let th=Math.PI-j*Math.PI/24;return [(a+B)/2+R*Math.cos(th),Z+rise*Math.sin(th),b.wallY-10];});rib('neo-opening-arch',pts,10,10,primary,0,false);}
   }
   // Arched stone surround above the actual rectangular opening: no false double-height glazing.
   let x=b.x+sh.tL+10,X=b.x+b.w-sh.tR-10,R=(X-x)/2,az=head-14;
   if(R>40){let rise=Math.min(64,R*.55),pts=Array.from({length:25},(_,j)=>{let a=Math.PI-j*Math.PI/24;return [(x+X)/2+R*Math.cos(a),az-rise+rise*Math.sin(a),Math.max(0,y-8)];});rib('neo-arched-shell-lintel',pts,14,Math.min(34,d),primary,0,false);}
  }
  for(let r of m.roofEdges.filter(r=>r.y<600))for(let j=0;j<3;j++)box('neo-continuous-cornice',r.x,Math.max(0,r.y-4-j*3),roof+m.roofParapet-10+j*6,r.w,r.d+4+j*3,6,primary,top.index);
 }
 if(style==='refstone152'||style==='refmono152')for(let sh of shells){let {f,b,y,z,head,d,left,rightSide}=sh;
   let x=left.xx,X=rightSide.xx+rightSide.t;
   if(style==='refstone152'){
    box('stone-granite-inset',x+5,Math.max(0,y-7),head+5,X-x-10,6,10,'granite',f.index,b.id);
    box('stone-granite-inset',x+5,Math.max(0,y-7),z-b.slab+2,X-x-10,6,8,'granite',f.index,b.id);
   }else for(let side of [left,rightSide])for(let j=0;j<2;j++)box('mono-vertical-blade',side.xx+2+j*side.t/2,Math.max(0,y-12),z+3,Math.min(5,side.t/3),12,head-z-6,primary,f.index,b.id);
 }
 // Full-height ground-entry design follows the same geometry and palette. Only clear solid zones are used.
 for(let r of m.levels[0].strips.filter(r=>r.kind!=='guest'&&r.w>=115&&r.y>=65)){
   let os=m.levels[0].openings.filter(o=>o.y===r.y&&o.room===r.room);if(!os.length)continue;
   let a=Math.min(...os.map(o=>o.x)),b=Math.max(...os.map(o=>o.x+o.w)),Z=Math.max(...os.map(o=>o.z+o.height)),x=Math.max(r.x+3,a-25),X=Math.min(r.x+r.w-3,b+25),y=r.y-40;
   if(Z+28<H)box('entry-architectural-canopy',x,y,Z+8,X-x,40,20,key==='BOX'?'dark':'white',0);
   if(Z+28<H)box('entry-canopy-light',x+4,y+2,Z+6,X-x-8,2,2,'led',0);
   let gaps=[[r.x+5,r.x+r.w-5]];for(let o of os)gaps=gaps.flatMap(([a,b])=>o.x-12<b&&o.x+o.w+12>a?[[a,Math.min(b,o.x-12)],[Math.max(a,o.x+o.w+12),b]].filter(t=>t[1]>t[0]):[[a,b]]);
   gaps.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));if(gaps[0]&&gaps[0][1]-gaps[0][0]>40){let [a,b]=gaps[0],w=Math.min(95,b-a);box('entry-sculpted-pier',a,r.y-24,3,w,24,H-6,key==='BOX'?'gray':'travertine');for(let xx=a+5;xx<a+w-4;xx+=12)box('entry-pier-fin',xx,r.y-32,8,5,8,H-16,'wood');}
 }
 // Ground-level family uses the same color, groove and lighting language as upper storeys.
 for(let w of m.fence.walls){box('boundary-cap',w.x,0,w.height-6,w.w,w.h,6,'white');if(w.w>=85){box('boundary-design-panel',w.x+8,0,12,w.w-16,4,w.height-34,key==='BOX'?'gray':key==='STEP'?'porcelain':'marble');for(let zz=32;zz<w.height-38;zz+=32)box('boundary-rib',w.x+12,0,zz,w.w-24,2,3,key==='BOX'?'wood':'white');box('boundary-recess',w.x+12,0,Math.min(w.height-20,142),w.w-24,3,13,'dark');box('boundary-led',w.x+14,0,Math.min(w.height-18,148),w.w-28,2,2,'led');for(let r of m.levels[0].strips.filter(r=>r.y>w.h+75)){let x=Math.max(w.x+10,r.x+8),X=Math.min(w.x+w.w-10,r.x+r.w-8);if(X-x>=65)box('ground-integrated-planter',x,w.h+5,0,X-x,35,38,'travertine');}}if(w.w>=24)box('wall-sconce',w.x+w.w/2-5,0,Math.min(120,w.height-25),10,3,18,'dark');}
 for(let gt of m.fence.gates){let x=gt.x,w=gt.w,h=gt.height;for(let z=18;z<h-18;z+=17)box('gate-horizontal-reveal',x+4,0,z,w-8,2,1.7,key==='BOX'?'wood':'blackgranite',0,'BUILDING',false);box('gate-handle',x+w*.47,0,h*.35,4,3,h*.30,'wood',0,'BUILDING',false);}

 let bold=parts.some(e=>e.shape==='loft');
 // Model-based fit: requires principal elements and finite geometry; no architectural score claimed.
 const finishes=style?{main:opt.main||'travertine',accent:opt.accent||'gray',gate:opt.gate||'dark',slat:opt.slat||'wood'}:{main:family==='BOX'?'marble':family==='STEP'?'porcelain':'travertine',accent:family==='BOX'?'gray':family==='STEP'?'dark':'gray',gate:'dark',slat:'wood'};
 // Apply old-style material identity to the actual integrated composition. Keep the glazing, light and shadows unchanged.
 if(style){const U=typeof module==='object'?require('./facade-upgrade'):root.HouseFacadeUpgrade,sp=U.styles[style],frame=sp?.frame||(style==='neo'?'foam':style==='brick'?'travertine':style==='box'?'blackgranite':'white');for(let e of parts){if(e.material==='white'&&/shell-|roof-|facade|boundary-cap/.test(e.kind))e.material=frame;if(e.material==='wood'&&sp?.slat)e.material=sp.slat;if(e.material==='gray'&&sp?.accent)e.material=sp.accent;}}
 // One base cladding on all major geometry. Only deliberately secondary inserts retain a contrasting finish.
 for(let e of parts){
  const accent=/light|led|shadow|reveal|transparent-guard|guard-joint|slim-guard-cap|timber|fin$|side-rib|planter|gate-|sconce|inlay|granite-inset/.test(e.kind);
  if(!accent || /unified-transfer-(sill|header)$|unified-cross-floor-transfer$|unified-roof-transfer$|shell-(left|right|ceiling)-solid/.test(e.kind))e.material=primary;
 }
 finishes.main=primary;
 const linkedFloors=pairs.filter(({f,b})=>b.slice(1).every((q,i)=>parts.some(e=>e.connects?.includes(q.id)&&e.connects?.includes(b[i].id)&&e.level===1&&Math.abs(e.z-f.z)<H))).length;
 const linksOK=pairs.every(({b})=>b.slice(1).every((q,i)=>parts.some(e=>e.connects?.includes(q.id)&&e.connects?.includes(b[i].id))));
 return {g:{...m,composition:style||'template-'+family,designVariant:v,finishes,balconyParts:parts,decorativeProjections:[],lighting:{points:P().defaultLights(m),temperature:3000},prototype149:true,prototype150:true,prototype151:true,prototype152:true,prototype153:true,unifiedMaterial:true,linksOK,linkedFloors,requiredLinks,integratedLinks:integrated.length,bold,folded,enclosureFit:enclosureOK&&shells.length===all.length,enclosureCount:shells.length,balconyCount:all.length},main,outer,accepted:enclosureOK&&shells.length===all.length&&main&&outer&&linksOK,variant:v,rejected};}


const api={build,buildModel,proposePlan,names};if(typeof module==='object')module.exports=api;else root.HouseFacadeTemplates=api;})(globalThis);

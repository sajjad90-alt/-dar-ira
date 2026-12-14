/* v1.3.4 — oblique (cavalier) massing view and setback table built from the SAME plan + facade model.
   Pure functions, no DOM, no external dependency. All coordinates are centimetres.
   Projection: screen X = x + s*KX*y ; screen Y = -z - KY*y   (s=+1 recedes to the upper right, s=-1 to the upper left). */
(function(root){'use strict';
const KX=.36,KY=.26;
const INDOOR=new Set(['rec','kit','hall','bath','guest','bed','pass','stair']);
const rectsOf=r=>(r.tiles&&r.tiles.length?r.tiles:[r]).map(t=>({x:t.x,y:t.y,w:t.w,h:t.h}));
const uniq=a=>[...new Set(a)].sort((p,q)=>p-q);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* Solid building mass of one floor: indoor rooms grown by their enclosing walls. Returns [{x0,x1,y0,y1,h}] rectangles (h = height). */
function floorRects(plan,floorPlan,g,level){
  const c=plan.config,W=c.width,L=c.length,o=c.outer,t=c.inner,out=[];
  for(const r of floorPlan.rooms||[]){
    if(!INDOOR.has(r.kind))continue;
    if(r.kind==='guest'&&level>0)continue;
    for(const q of rectsOf(r)){
      const x0=q.x<=o?0:q.x-t,x1=q.x+q.w>=W-o?W:q.x+q.w+t,y0=q.y<=o?0:q.y-t,y1=q.y+q.h>=L-o?L:q.y+q.h+t;
      out.push({x0:Math.max(0,x0),x1:Math.min(W,x1),y0:Math.max(0,y0),y1:Math.min(L,y1),h:r.kind==='guest'?g.guestRoofTop:g.floorHeight});
    }
  }
  return out;
}
/* Cell grid over all floors so that exposed faces can be extracted exactly. */
function mass(plan,g){
  const floors=[plan,...(plan.levels||[])].slice(0,g.levels.length);
  const per=floors.map((f,i)=>floorRects(plan,f,g,i));
  const xs=uniq(per.flat().flatMap(r=>[r.x0,r.x1])),ys=uniq(per.flat().flatMap(r=>[r.y0,r.y1]));
  const nx=xs.length-1,ny=ys.length-1;
  const grid=per.map(rs=>{const a=Array.from({length:ny},()=>new Array(nx).fill(0));rs.forEach(r=>{for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(xs[i]>=r.x0&&xs[i+1]<=r.x1&&ys[j]>=r.y0&&ys[j+1]<=r.y1)a[j][i]=Math.max(a[j][i],r.h);});return a;});
  return {xs,ys,nx,ny,grid,levels:g.levels.map(l=>l.z)};
}
/* Faces of the mass. type F=front (plane y), S=side (plane x), T=top (plane z). */
function faces(m,side){
  const {xs,ys,nx,ny,grid,levels}=m,out=[],hAt=(L,j,i)=>j<0||j>=ny||i<0||i>=nx?0:grid[L][j][i];
  for(let L=0;L<grid.length;L++){
    const z=levels[L];
    // front faces: neighbour toward the street (j-1) lower or empty
    for(let j=0;j<ny;j++){let run=null;const flush=()=>{if(run){out.push(run);run=null;}};
      for(let i=0;i<nx;i++){const h=hAt(L,j,i),nh=hAt(L,j-1,i),lo=z+nh,hi=z+h;
        if(h>0&&lo<hi){if(run&&run.z0===lo&&run.z1===hi)run.x1=xs[i+1];else{flush();run={t:'F',L,x0:xs[i],x1:xs[i+1],y:ys[j],z0:lo,z1:hi};}}else flush();}
      flush();}
    // side faces on the visible side (right for side>0, left for side<0)
    for(let i=0;i<nx;i++){let run=null;const flush=()=>{if(run){out.push(run);run=null;}};
      for(let j=0;j<ny;j++){const h=hAt(L,j,i),nh=hAt(L,j,i+(side>0?1:-1)),lo=z+nh,hi=z+h;
        if(h>0&&lo<hi){if(run&&run.z0===lo&&run.z1===hi)run.y1=ys[j+1];else{flush();run={t:'S',L,x:side>0?xs[i+1]:xs[i],y0:ys[j],y1:ys[j+1],z0:lo,z1:hi};}}else flush();}
      flush();}
    // top faces: no taller cell on the next floor above the same cell
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const h=hAt(L,j,i);if(!h)continue;const up=L+1<grid.length?hAt(L+1,j,i):0;if(up>0)continue;out.push({t:'T',L,x0:xs[i],x1:xs[i+1],y0:ys[j],y1:ys[j+1],z:z+h});}
  }
  // merge top-face cells: rows then identical-width vertical neighbours
  const tops=out.filter(f=>f.t==='T'),rest=out.filter(f=>f.t!=='T'),rows=[];
  for(const f of tops.sort((a,b)=>a.L-b.L||a.z-b.z||a.y0-b.y0||a.x0-b.x0)){const r=rows[rows.length-1];if(r&&r.L===f.L&&r.z===f.z&&r.y0===f.y0&&r.x1===f.x0)r.x1=f.x1;else rows.push({...f});}
  const merged=[];for(const r of rows){const p=merged.find(q=>q.L===r.L&&q.z===r.z&&q.x0===r.x0&&q.x1===r.x1&&q.y1===r.y0);if(p)p.y1=r.y1;else merged.push(r);}
  return [...rest,...merged];
}
const boxFaces=(x0,x1,y0,y1,z0,z1,tag,side)=>[{t:'F',tag,x0,x1,y:y0,z0,z1},{t:'S',tag,x:side>0?x1:x0,y0,y1,z0,z1},{t:'T',tag,x0,x1,y0,y1,z:z1}];

function build(plan,g,opt={}){
  const side=opt.side<0?-1:1,m=mass(plan,g),list=faces(m,side).map(f=>({...f,kind:'mass'})),W=g.width,L=g.length;
  const px=(x,y)=>x+side*KX*y,py=(y,z)=>-z-KY*y;
  // balconies
  for(const [i,lv] of g.levels.entries())for(const b of lv.balconies||[]){const z1=lv.z,z0=z1-g.slab;list.push(...boxFaces(b.x,b.x+b.w,b.y,b.wallY,z0,z1,'balcony',side).map(f=>({...f,kind:'balcony',L:i})));
    list.push({t:'F',kind:'rail',L:i,x0:b.x,x1:b.x+b.w,y:b.y,z0:z1,z1:z1+b.parapet});
    list.push({t:'S',kind:'rail',L:i,x:side>0?b.x+b.w:b.x,y0:b.y,y1:b.wallY,z0:z1,z1:z1+b.parapet});}
  // fence
  for(const w of g.fence.walls)list.push(...boxFaces(w.x,w.x+w.w,w.y,w.y+w.h,0,w.height,'fence',side).map(f=>({...f,kind:'fence',L:-1})));
  for(const w of g.fence.sides||[])list.push(...boxFaces(w.x,w.x+w.w,w.y,w.y+w.h,0,w.height,'fence',side).map(f=>({...f,kind:'fence',L:-1})));
  const far=f=>f.t==='F'?f.y:f.t==='S'?f.y1:f.y1;
  const near=f=>f.t==='F'?f.y:f.y0;
  list.sort((a,b)=>far(b)-far(a)||(a.t==='T'?1:0)-(b.t==='T'?1:0)||(near(b)-near(a))||(a.z0??a.z)-(b.z0??b.z));
  // projected polygons
  const poly=f=>{if(f.t==='F')return[[px(f.x0,f.y),py(f.y,f.z0)],[px(f.x1,f.y),py(f.y,f.z0)],[px(f.x1,f.y),py(f.y,f.z1)],[px(f.x0,f.y),py(f.y,f.z1)]];
    if(f.t==='S')return[[px(f.x,f.y0),py(f.y0,f.z0)],[px(f.x,f.y1),py(f.y1,f.z0)],[px(f.x,f.y1),py(f.y1,f.z1)],[px(f.x,f.y0),py(f.y0,f.z1)]];
    return[[px(f.x0,f.y0),py(f.y0,f.z)],[px(f.x1,f.y0),py(f.y0,f.z)],[px(f.x1,f.y1),py(f.y1,f.z)],[px(f.x0,f.y1),py(f.y1,f.z)]];};
  return {side,list,poly,px,py,mass:m};
}
const palette={F:'#e9dcc3',S:'#cdb995',T:'#f6efe0',balconyF:'#9ec2ca',balconyS:'#7ea5ae',balconyT:'#c7dee2',fenceF:'#d8d1c3',fenceS:'#b9b1a1',fenceT:'#ece7dc',ink:'#33454c'};
function frontRows(g){
  const rows=[];
  for(const [i,lv] of g.levels.entries()){
    const main=lv.strips.filter(s=>s.kind!=='guest'),ref=main.length?Math.min(...main.map(s=>s.y)):0;
    for(const s of [...lv.strips].sort((a,b)=>a.x-b.x))rows.push({floor:i,x0:s.x,x1:s.x+s.w,y:s.y,room:s.room,kind:s.kind,height:s.height,behindFront:s.kind==='guest'?null:s.y-ref,wallReturn:s.w<=s.thickness});
  }
  return rows;
}
/* Selectable text summary for the PDF (ASCII only). */
function setbackLines(g){
  const out=['SETBACK / DEPTH SUMMARY - every value is copied from the current model, centimetres, Y measured from the street line (Y=0), Z from ground floor level.',
   'Purpose: the front facade is NOT one flat plane. Different volumes sit at different depths. Reproduce these depth differences visibly in any image; do not flatten them.',
   'behindFront = how far a face sits behind the foremost MAIN volume of the same floor (the low guest WC block is excluded from this reference).'];
  for(const [i,lv] of g.levels.entries()){
    const rows=frontRows(g).filter(r=>r.floor===i);
    out.push('',`FLOOR ${i} (Z=${lv.z}..${lv.z+g.floorHeight}) front faces, left to right:`);
    for(const r of rows)out.push(`  X ${r.x0}-${r.x1} (w=${r.x1-r.x0}) | face Y=${r.y} | ${r.kind} ${r.room} | h ${r.height}${r.behindFront==null?' | low street-side block':` | behindFront=${r.behindFront}`}${r.wallReturn?' | 25 cm wall return':''}`);
    const main=rows.filter(r=>r.kind!=='guest'&&!r.wallReturn).sort((a,b)=>a.x0-b.x0);
    const steps=[];for(let k=1;k<main.length;k++)if(main[k].y!==main[k-1].y)steps.push(`  step X=${main[k-1].x1}|${main[k].x0}: Y ${main[k-1].y} -> ${main[k].y} (difference ${Math.abs(main[k].y-main[k-1].y)}; ${main[k].y>main[k-1].y?'right':'left'} volume set back)`);
    out.push(steps.length?'Depth steps on this floor:':'Depth steps on this floor: none (flat front).',...steps);
    for(const b of lv.balconies||[])out.push(`  BALCONY ${b.id}: X ${b.x}-${b.x+b.w} (w=${b.w}) | front edge Y=${b.y} | wall face Y=${b.wallY}`,`    projection=${b.projection} (=wallY-frontY=${b.wallY-b.y}) | slab ${b.slab} | rail ${b.parapet} | underside Z=${lv.z-b.slab}`);
    if(i>0){const below=frontRows(g).filter(r=>r.floor===i-1&&r.kind!=='guest'&&!r.wallReturn),mine=main;const ch=[];for(const a of mine){const hit=below.find(q=>q.x0<a.x1&&q.x1>a.x0);if(!hit)ch.push(`  X ${a.x0}-${a.x1}: no main volume directly below (face Y=${a.y})`);else if(hit.y!==a.y)ch.push(`  X ${a.x0}-${a.x1}: face Y=${a.y} vs floor ${i-1} Y=${hit.y} (difference ${a.y-hit.y})`);}out.push(ch.length?`Changes against floor ${i-1}:`:`Changes against floor ${i-1}: none (front faces stacked).`,...ch);}
  }
  out.push('',`FENCE height=${g.fence.height} thickness=${g.fence.thickness}; gates: ${g.fence.gates.map(x=>`${x.kind} X ${x.x}-${x.x+x.w} (w=${x.w})`).join('; ')}.`,
   `ROOF top Z=${g.levels.length*g.floorHeight} (+ parapet ${g.roofParapet}). Guest WC roof Z=${g.guestRoofTop}.`);
  return out;
}
function svg(plan,g,opt={}){
  const v=build(plan,g,opt),{list,poly,px,py}=v,side=v.side,W=g.width,L=g.length,H=g.levels.length*g.floorHeight+g.roofParapet;
  const pts=[];for(const f of list)for(const q of poly(f))pts.push(q);
  for(const x of [0,W])for(const y of [0,L])pts.push([px(x,y),py(y,0)]);
  const minx=Math.min(...pts.map(p=>p[0]))-80,maxx=Math.max(...pts.map(p=>p[0]))+80,miny=Math.min(...pts.map(p=>p[1]))-170,maxy=Math.max(...pts.map(p=>p[1]))+80+(opt.table===false?0:0);
  const rows=frontRows(g),tableRows=[];
  for(const [i,lv] of g.levels.entries()){const rs=rows.filter(r=>r.floor===i&&r.kind!=='guest'&&!r.wallReturn);const y=rs.map(r=>r.y);tableRows.push({t:`F${i}`,v:rs.map(r=>`X${r.x0}-${r.x1}: Y=${r.y}`).join('  |  ')+(y.length&&Math.max(...y)!==Math.min(...y)?`   (step ${Math.max(...y)-Math.min(...y)})`:'')});for(const b of lv.balconies||[])tableRows.push({t:`F${i}`,v:`balcony ${b.id}: X${b.x}-${b.x+b.w}, front Y=${b.y}, wall Y=${b.wallY}, projection ${b.projection}`});}
  const tw=Math.max(maxx-minx,1500),th=26*(tableRows.length+2)+40,vbH=maxy-miny+th;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minx} ${miny} ${tw} ${vbH}" font-family="Arial, Helvetica, sans-serif"><rect x="${minx}" y="${miny}" width="${tw}" height="${vbH}" fill="#fff"/>`;
  // ground plane
  s+=`<polygon points="${[[0,0],[W,0],[W,L],[0,L]].map(([x,y])=>px(x,y).toFixed(1)+','+py(y,0).toFixed(1)).join(' ')}" fill="#eef2ee" stroke="#9aa9a1" stroke-width="2"/>`;
  s+=`<text x="${px(0,0).toFixed(1)}" y="${(py(0,0)+46).toFixed(1)}" font-size="30" fill="${palette.ink}">STREET LINE Y=0 | depth recedes to the ${side>0?'right':'left'}</text>`;
  for(const f of list){
    const pg=poly(f).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' '),k=f.kind;
    const fill=k==='balcony'?palette['balcony'+f.t]:k==='fence'?palette['fence'+f.t]:k==='rail'?'rgba(255,255,255,.35)':palette[f.t];
    s+=`<polygon points="${pg}" fill="${fill}" stroke="${palette.ink}" stroke-width="${k==='rail'?2.2:1.6}" stroke-linejoin="round"${k==='rail'?' stroke-dasharray="10 6"':''}/>`;
    if(f.t==='F'&&k==='mass'){
      for(const o of g.levels[f.L].openings||[]){if(o.y!==f.y||o.x<f.x0-.5||o.x+o.w>f.x1+.5||o.z<f.z0-.5&&o.z+o.height<=f.z0)continue;const z0=Math.max(o.z,f.z0),z1=Math.min(o.z+o.height,f.z1);if(z1<=z0)continue;s+=`<polygon points="${[[o.x,z0],[o.x+o.w,z0],[o.x+o.w,z1],[o.x,z1]].map(([x,z])=>px(x,f.y).toFixed(1)+','+py(f.y,z).toFixed(1)).join(' ')}" fill="${o.kind==='door'?'#6d5a47':'#8fb3c2'}" stroke="${palette.ink}" stroke-width="1.2"/>`;}
    }
  }
  // depth labels in a final pass (never hidden): only faces that belong to the model's front-face table
  const keyY=new Set(rows.filter(r=>r.kind!=='guest'&&!r.wallReturn).map(r=>r.y));
  for(const f of list){if(f.t!=='F'||f.kind!=='mass'||!keyY.has(f.y)||f.x1-f.x0<60||f.z1-f.z0<100)continue;const cx=px((f.x0+f.x1)/2,f.y),cy=py(f.y,f.z0+(f.z1-f.z0)*.28);s+=`<rect x="${(cx-50).toFixed(1)}" y="${(cy-24).toFixed(1)}" width="100" height="32" rx="6" fill="#fff" fill-opacity=".9" stroke="${palette.ink}" stroke-width="1"/><text x="${cx.toFixed(1)}" y="${(cy-1).toFixed(1)}" font-size="23" text-anchor="middle" fill="${palette.ink}" font-weight="bold">Y=${f.y}</text>`;}
  for(const [i,lv] of g.levels.entries())for(const b of lv.balconies||[]){const cx=px(b.x+b.w/2,b.y),cy=py(b.y,lv.z-g.slab)+44;s+=`<rect x="${(cx-120).toFixed(1)}" y="${(cy-24).toFixed(1)}" width="240" height="32" rx="6" fill="#fff" fill-opacity=".92" stroke="#2c6b78" stroke-width="1.2"/><text x="${cx.toFixed(1)}" y="${(cy-1).toFixed(1)}" font-size="22" text-anchor="middle" fill="#2c6b78" font-weight="bold">balcony ${esc(b.id)}: projection ${b.projection}</text>`;}
  // gate openings marker on the fence
  for(const gt of g.fence.gates){const x0=gt.x,x1=gt.x+gt.w;s+=`<text x="${px((x0+x1)/2,0).toFixed(1)}" y="${(py(0,0)+84).toFixed(1)}" font-size="24" text-anchor="middle" fill="#7b5b2e">${esc(gt.kind)} gate ${gt.w}</text>`;}
  // setback arrows on the ground between the main face planes of floor 0
  const r0=rows.filter(r=>r.floor===0&&r.kind!=='guest'&&!r.wallReturn).sort((a,b)=>a.x0-b.x0);
  for(let k=1;k<r0.length;k++){const a=r0[k-1],b=r0[k];if(a.y===b.y)continue;const near=Math.min(a.y,b.y),far=Math.max(a.y,b.y),x=(far===b.y?b.x0:a.x1)+(far===b.y?-14:14),x1=px(x,near),x2=px(x,far);s+=`<line x1="${x1.toFixed(1)}" y1="${py(near,0).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${py(far,0).toFixed(1)}" stroke="#b3261e" stroke-width="5" marker-end="url(#arr)"/><text x="${((x1+x2)/2+10).toFixed(1)}" y="${(py((near+far)/2,0)+30).toFixed(1)}" font-size="30" fill="#b3261e" font-weight="bold">${far-near} cm</text>`;}
  s+=`<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#b3261e"/></marker></defs>`;
  s+=`<text x="${minx+30}" y="${miny+54}" font-size="44" font-weight="bold" fill="${palette.ink}">Oblique massing view - setbacks and projections (${g.width/100} x ${g.length/100} m, ${g.levels.length} floor(s))</text>`;
  s+=`<text x="${minx+30}" y="${miny+92}" font-size="26" fill="#52646b">Base building mass from the current plan model (decorative facade elements not drawn). Cavalier projection, not perspective.</text><text x="${minx+30}" y="${miny+124}" font-size="26" fill="#52646b">Floor height ${g.floorHeight}, roof Z=${g.levels.length*g.floorHeight}, parapet ${g.roofParapet}. Red arrow = depth step between volumes.</text>`;
  let ty=maxy+34;s+=`<text x="${minx+30}" y="${ty}" font-size="28" font-weight="bold" fill="${palette.ink}">Front-face depth table (cm, Y from street line)</text>`;
  for(const r of tableRows){ty+=26;s+=`<text x="${minx+30}" y="${ty}" font-size="22" fill="${palette.ink}"><tspan font-weight="bold">${r.t}</tspan>  ${esc(r.v)}</text>`;}
  return s+'</svg>';
}

/* v1.3.6 — flat-colour oblique view for AI material texturing (no text, no table). Every material = one flat colour; the building depth steps, side walls, balconies, fence, open garage gate and a parked car stay visible.
   opt: {side:1|-1, flat:{key:'#hex'}, main,accent,gate,band (flat keys), decor:[decorativeProjections]} */
function shade(hex,k){const n=parseInt(hex.slice(1),16),c=[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k))));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');}
function flatSvg(plan,g,opt={}){
  const F=opt.flat||{},col=k=>F[k]||'#cccccc',v=build(plan,g,{side:opt.side}),{poly,px,py,side}=v,W=g.width,L=g.length;
  const wall0=col(opt.main||'travertine'),wallUp=col(opt.accent||'white'),gateC=col(opt.gate||'dark'),roofC=col('concrete'),glassC='#4FA3D9',railC='#9FC3D0',carC='#C0392B',groundC='#D9D9D9',yardC='#BDBDBD';
  const list=v.list.filter(f=>f.kind!=='rail'||!(g.balconyParts||[]).some(e=>e.level===f.L&&e.kind==='handrail'&& (f.t==='F'?e.x===f.x0&&e.y===f.y:e.y===f.y0&&(e.x===f.x||e.x+e.w===f.x))));
  // decorative parts as boxes (front face at the element's y, depth d away from the street)
  const extra=[];
  for(const e of [...(opt.decor||[]),...(g.balconyParts||[])]){if(!(e.w>0&&e.d>0&&e.h>0))continue;const c=col(e.material||'concrete');extra.push(...boxFaces(e.x,e.x+e.w,e.y,e.y+e.d,e.z,e.z+e.h,'decor',side).map(f=>({...f,kind:'decor',color:c,L:e.level||0,part:e.kind})));}
  // parked car in the garage strip (open gate)
  const gate=(g.fence.gates||[]).find(x=>x.kind==='garage');
  if(gate){const cw=Math.min(190,gate.w-60),cx=gate.x+(gate.w-cw)/2,cy=90,cl=Math.min(450,Math.max(300,L*.2));
    extra.push(...boxFaces(cx,cx+cw,cy,cy+cl,15,80,'car',side).map(f=>({...f,kind:'car',color:carC,L:-1})),...boxFaces(cx+12,cx+cw-12,cy+cl*.28,cy+cl*.72,80,135,'car',side).map(f=>({...f,kind:'car',color:glassC,L:-1})));}
  const all=[...list.filter(f=>!(gate&&f.kind==='gateX')),...extra];
  const far=f=>f.t==='F'?f.y:f.y1,near=f=>f.t==='F'?f.y:f.y0;
  all.sort((a,b)=>far(b)-far(a)||(a.t==='T'?1:0)-(b.t==='T'?1:0)||(near(b)-near(a))||(a.z0??a.z)-(b.z0??b.z));
  const pts=[];for(const f of all)for(const q of poly(f))pts.push(q);for(const x of [0,W])for(const y of [0,L])pts.push([px(x,y),py(y,0)]);
  const minx=Math.min(...pts.map(q=>q[0]))-120,maxx=Math.max(...pts.map(q=>q[0]))+120,miny=Math.min(...pts.map(q=>q[1]))-120,maxy=Math.max(...pts.map(q=>q[1]))+160;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minx} ${miny} ${maxx-minx} ${maxy-miny}"><rect x="${minx}" y="${miny}" width="${maxx-minx}" height="${maxy-miny}" fill="#DCEBF5"/>`;
  const gp=[[-120,-160],[W+120,-160],[W+120,L],[-120,L]];
  s+=`<polygon points="${gp.map(([x,y])=>px(x,y).toFixed(1)+','+py(y,0).toFixed(1)).join(' ')}" fill="${groundC}"/>`;
  s+=`<polygon points="${[[0,0],[W,0],[W,L],[0,L]].map(([x,y])=>px(x,y).toFixed(1)+','+py(y,0).toFixed(1)).join(' ')}" fill="${yardC}"/>`;
  const stroke=` stroke="#2b2b2b" stroke-width="1.6" stroke-linejoin="round"`;
  for(const f of all){
    const pg=poly(f).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' '),k=f.kind;
    let base=k==='mass'&&g.unifiedMaterial?wall0:k==='mass'?((opt.panels||[]).some(q=>q.L===f.L&&f.x0>=q.x-1&&f.x1<=q.x+q.w+1)?col('granite'):g.composition&&f.t==='S'?wall0:f.L>0?(f.t==='F'&&g.finishes&&(g.levels[f.L]?.strips||[]).some(r=>r.y===f.y&&r.x+r.w/2<=W/2&&r.x<f.x1&&f.x0<r.x+r.w)?wall0:wallUp):wall0):k==='balcony'?roofC:k==='rail'?railC:k==='fence'?wall0:f.color||roofC;
    const fill=f.t==='T'?(k==='mass'?roofC:base):(f.t==='S'?shade(base,.86):base);
    s+=`<polygon points="${pg}" fill="${fill}"${['rounded-canopy','rounded-frame','folded-frame'].includes(f.part)?' stroke="none"':stroke}/>`;
    if(f.t==='F'&&k==='mass'){for(const o of g.levels[f.L].openings||[]){if(o.y!==f.y||o.x<f.x0-.5||o.x+o.w>f.x1+.5)continue;const z0=Math.max(o.z,f.z0),z1=Math.min(o.z+o.height,f.z1);if(z1<=z0)continue;
      const quad=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]].map(([x,z])=>px(x,f.y).toFixed(1)+','+py(f.y,z).toFixed(1)).join(' ');
      if(o.kind==='door'&&!o.glazed)s+=`<polygon points="${quad(o.x,o.x+o.w,z0,z1)}" fill="${gateC}"${stroke}/>`;
      else{const t=Math.min(7,o.w/6,(z1-z0)/6);s+=`<polygon points="${quad(o.x,o.x+o.w,z0,z1)}" fill="#1E1E1E"${stroke}/><polygon points="${quad(o.x+t,o.x+o.w-t,z0+t,z1-t)}" fill="${glassC}" stroke="#1E1E1E" stroke-width="1"/>`;}}}
  }
  // gates: pedestrian gate closed (dark); garage gate left OPEN (nothing drawn) so the car is visible
  for(const gt of g.fence.gates||[]){if(gt.kind==='garage')continue;const z1=gt.height;s+=`<polygon points="${[[gt.x,0],[gt.x+gt.w,0],[gt.x+gt.w,z1],[gt.x,z1]].map(([x,z])=>px(x,0).toFixed(1)+','+py(0,z).toFixed(1)).join(' ')}" fill="${gateC}"${stroke}/>`;}
  return s+'</svg>';
}
const api={mass,faces,build,svg,setbackLines,frontRows,floorRects,flatSvg};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HouseFacadeIso=api;
})(globalThis);

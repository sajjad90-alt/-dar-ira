/* Dar Iraq 2.2.0 shop drawings.
   Every line is drawn from the verified design returned by Structure188. Nothing is drawn
   for a member that has no verified section, and the file is not issued while a check fails.
   Plan coordinates cm, member sizes mm. Pure string builders first, DOM wiring last. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const S=node?require('./structure188'):root.Structure188,G=node?require('./orthogonal'):root.HouseOrthogonal;
const esc=x=>String(x).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';');
const FL=['الأرضي','الأول','الثاني'],m2=cm=>(cm/100).toFixed(2),ltr=x=>'<bdi dir="ltr">'+x+'</bdi>';
const SIT='رباط جالس على جدار',OVER='رباط فوق فتحة',HUNG='رباط معلّق';
const CSS='.shop210{--bg:#000;--ink:#fff;--mute:#a9b4b2;--room:#151b1a;--wall:#7f918e;--cx:#ff8a3d;--cy:#5aa2ff;--ct:#ffd84d;--hot:#ff5d5d;--foot:#57d39b;--hung:#c79bff;--line:#555;background:var(--bg);color:var(--ink);font-family:"Times New Roman",serif;padding:10px;border-radius:10px}'+
'.shop210 h2,.shop210 h3,.shop210 h4,.shop210 p,.shop210 small,.shop210 b,.shop210 td,.shop210 th,.shop210 summary,.shop210 label{color:var(--ink)}.shop210 h3{margin:14px 0 6px;font-size:1.15em;border-bottom:1px solid var(--line);padding-bottom:4px}'+
'.shop210{max-width:100%;box-sizing:border-box;overflow:hidden}.shop210 .tw{overflow-x:auto;max-width:100%}.shop210 table{border-collapse:collapse;width:100%;margin:6px 0}.shop210 td,.shop210 th{border:1px solid var(--line);padding:4px 6px;font-size:.9em;text-align:center}.shop210 th{font-weight:700}'+
'.shop210 svg{display:block;width:100%;height:auto;background:var(--bg)}.shop210 svg text{fill:var(--ink);font-family:"Times New Roman",serif}'+
'.shop210 .sheet{border:1px solid var(--line);border-radius:8px;padding:8px;margin:12px 0;page-break-after:always;break-after:page}.shop210 .title{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:space-between;border:1px solid var(--line);padding:6px 8px;font-size:.9em}'+
'.shop210 .key span{display:inline-block;margin:2px 8px;white-space:nowrap}.shop210 .key i{display:inline-block;width:20px;height:6px;border-radius:3px;margin-inline-end:5px;vertical-align:middle}'+
'.shop210 .zoom198>div button{color:#000;background:#fff;border:1px solid #888}.shop210 [data-pick]{cursor:pointer}.shop210 .sel{stroke:#fff!important;stroke-width:14!important;stroke-opacity:1!important}'+
'.shop210 .bar210{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.shop210 .bar210 button{flex:1 1 30%;margin:0}.shop210 .bar210 button.on{outline:3px solid var(--ct)}'+
'@media print{body *{visibility:hidden!important}.shop210.print,.shop210.print *{visibility:visible!important}.shop210.print{position:absolute;top:0;right:0;left:0;--bg:#fff;--ink:#000;--mute:#444;--room:#f1f1f1;--wall:#666;--cx:#c2410c;--cy:#1d4ed8;--ct:#8a6d00;--hot:#c81e1e;--foot:#0b7a4b;--hung:#6d28d9;--line:#999;border-radius:0}.shop210 .noprint{display:none!important}}';
const v=k=>'var(--'+k+')';
const kindOf=w=>w.strap?.ok?[w.strap.lever?'طرفي':'طرفي مع شدّاد',w.strap.B]:w.combined?.ok?['مشترك تحت جدارين',w.combined.B]:w.foot?.bar&&!w.foot.blocked?['وسطي',w.foot.B]:null;
// ---------------------------------------------------------------- tagged model
function model(plan,a){
 const m=S.summary(a),c=a.c,floors=[plan,...plan.levels||[]],{width:W,length:H}=plan.config;
 const footTypes=[];
 if(m.unifiedFoot)for(const k of m.unifiedFoot.kinds)for(const cl of k.classes)
  footTypes.push({tag:'أ'+(footTypes.length+1),kind:k.kind,B:cl.B,h:m.unifiedFoot.h,cover:m.unifiedFoot.cover,bar:k.bar,tiePitch:k.tiePitch,bottom:cl.bottom,top:cl.top,tie:cl.tie,length:cl.length,wall:m.unifiedFoot.wall});
 const beamTypes=m.beams.map((b,k)=>({...b,tag:'ر'+(k+1)}));
 const typeOf=kind=>beamTypes.find(b=>b.kind.startsWith(kind))||null;
 const walls=[...a.walls].sort((p,q)=>(p.axis===q.axis?0:p.axis<q.axis?-1:1)||p.at-q.at||p.lo-q.lo).map((w,k)=>{
  const kind=kindOf(w),half=w.rows.at(-1).b/20;
  let strip=null,type=null;
  if(kind){
   type=footTypes.find(t=>t.kind===kind[0]&&t.B===kind[1])||null;
   let from,to;
   if(w.combined?.ok){from=w.combined.from;to=w.combined.to}
   else if(w.strap?.ok){if(w.location.offset>0){from=w.location.from;to=from+w.strap.B}else{to=w.location.to;from=to-w.strap.B}}
   else{from=w.location.from;to=w.location.to}
   const lo=Math.max(0,w.lo-half),hi=Math.min(w.axis==='x'?H:W,w.hi+half);
   strip=w.axis==='x'?{x:from/10,y:lo,w:(to-from)/10,h:hi-lo}:{x:lo,y:from/10,w:hi-lo,h:(to-from)/10};
   strip.left=w.at*10-w.rows.at(-1).b/2-from; // mm from the strip edge to the wall face
  }
  const rows=w.rows.map(r=>({i:r.i,b:r.b,rooms:r.rooms,clear:r.clear,openings:r.openings||[],type:r.beam?typeOf(r.clear||r.openings?.length?OVER:SIT):null}));
  return {tag:'ج'+(k+1),axis:w.axis,at:w.at,lo:w.lo,hi:w.hi,b:w.rows.at(-1).b,rooms:[...new Set(w.rows.flatMap(r=>r.rooms))],type,strip,rows,strap:w.strap?.ok?w.strap:null,load:w.max};
 });
 const straps=[];
 for(const w of walls)if(w.strap)for(const l of w.strap.lines||[])if(!straps.some(s=>s.axis===l.axis&&s.at===l.at&&s.lo===l.lo&&s.hi===l.hi))straps.push({...l,beam:w.strap.beam||null,lever:w.strap.lever||null});
 const strap=m.unifiedFoot?.strap||null,lever=m.unifiedFoot?.lever||null;
 const hung=a.frames.map((t,k)=>({k,i:t.i,axis:t.axis,at:t.g??t.at,lo:t.lo,hi:t.hi,arm:!!t.arm,added:!!t.added,clear:t.clear,b:t.b,ok:!!t.beam,type:t.beam?typeOf(HUNG):null}));
 const g=a.common.slab,ld=g?S.develop(c,g.bar):null;
 const decks=a.decks.map((d,i)=>({i,d,tops:g?.zoned?g.tops.filter(r=>r.i===i):null,
  local:(g?.local||[]).filter(r=>r.i===i).map(r=>({...r,face:r.face||'top'}))}));
 let n=0;for(const dk of decks)for(const r of dk.local)r.tag='ض'+(++n);
 const fence=a.fence?.ok?{...a.fence,type:footTypes.find(t=>t.kind==='سياج خارجي')||null}:null;
 const missing=[];
 if(!g)missing.push('شبكة السقف');
 if(!m.unifiedFoot)missing.push('الأسس');
 const noFoot=walls.filter(w=>!w.type).length,noBeam=walls.reduce((s,w)=>s+w.rows.filter(r=>!r.type).length,0)+hung.filter(t=>!t.ok).length;
 if(noFoot)missing.push(noFoot+' محور بلا أساس متحقق');
 if(noBeam)missing.push(noBeam+' رباط بلا مقطع متحقق');
 if(a.status.fail)missing.push(a.status.fail+' فحصاً غير متحقق');
 return {plan,a,c,m,floors,W,H,walls,footTypes,beamTypes,hung,straps,strap,lever,decks,grid:g,ld,fence,ready:!missing.length,missing,
  date:new Date().toISOString().slice(0,10)};
}
// ---------------------------------------------------------------- drawing kit
function kit(M){
 const u=Math.max(M.W,M.H)/100,fs=Math.max(26,2.3*u),pad=6.5*fs;
 const P=[];
 const k={u,fs,pad,
  push:s=>{P.push(s);return k},
  line:(x1,y1,x2,y2,color,w,o='')=>k.push('<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" '+o+'/>'),
  rect:(r,fill,stroke,w,o='')=>k.push('<rect x="'+r.x+'" y="'+r.y+'" width="'+Math.max(0,r.w)+'" height="'+Math.max(0,r.h)+'" fill="'+fill+'" stroke="'+(stroke||'none')+'" stroke-width="'+(w||0)+'" '+o+'/>'),
  text:(x,y,t,size=fs,o='')=>k.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" dominant-baseline="central" '+o+'>'+esc(t)+'</text>'),
  tag:(x,y,t,color,o='')=>{const w=Math.max(2.2,String(t).length*.72+1)*fs*.8,h=fs*1.25;return k.push('<g '+o+'><rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+h/2+'" fill="'+v('bg')+'" stroke="'+color+'" stroke-width="'+fs*.09+'"/><text x="'+x+'" y="'+y+'" font-size="'+fs*.8+'" font-weight="700" text-anchor="middle" dominant-baseline="central">'+esc(t)+'</text></g>')},
  // Chain of dimensions in metres along one side of the plot.
  chain:(vals,side)=>{
   const list=[...new Set(vals.map(q=>Math.round(q*10)/10))].sort((a,b)=>a-b),at=-1.6*fs,far=-3.9*fs,tick=fs*.35;
   const seg=(p,q,level,label)=>{
    if(side==='top'){k.line(p,level,q,level,v('mute'),fs*.06);k.line(p,level-tick,p,level+tick,v('mute'),fs*.06);k.line(q,level-tick,q,level+tick,v('mute'),fs*.06);k.text((p+q)/2,level-fs*.55,label,fs*.72)}
    else{k.line(level,p,level,q,v('mute'),fs*.06);k.line(level-tick,p,level+tick,p,v('mute'),fs*.06);k.line(level-tick,q,level+tick,q,v('mute'),fs*.06);k.push('<text font-size="'+fs*.72+'" text-anchor="middle" dominant-baseline="central" transform="translate('+(level-fs*.55)+' '+(p+q)/2+') rotate(-90)">'+label+'</text>')}
   };
   for(let j=1;j<list.length;j++)if(list[j]-list[j-1]>=3.2*fs*.72)seg(list[j-1],list[j],at,m2(list[j]-list[j-1]));
   seg(list[0],list.at(-1),far,m2(list.at(-1)-list[0]));
   return k;
  },
  svg:(label,o='')=>'<svg viewBox="'+(-pad)+' '+(-pad)+' '+(M.W+2*pad)+' '+(M.H+1.6*pad)+'" role="img" aria-label="'+esc(label)+'" '+o+'>'+P.join('')+'</svg>'
 };
 return k;
}
const mid=w=>w.axis==='x'?[w.at,(w.lo+w.hi)/2]:[(w.lo+w.hi)/2,w.at];
const seg=(k,t,color,w,o='')=>t.axis==='x'?k.line(t.at,t.lo,t.at,t.hi,color,w,o):k.line(t.lo,t.at,t.hi,t.at,color,w,o);
// Rooms and plot outline shared by every sheet.
function base(M,k,i,names=true){
 const f=M.floors[i]||M.floors[0];
 k.rect({x:0,y:0,w:M.W,h:M.H},'none',v('line'),k.fs*.08,'stroke-dasharray="'+k.fs*.5+' '+k.fs*.3+'"');
 for(const r of f.rooms){
  const open=['front','garage','access','court','yard'].includes(r.kind);
  for(const t of G.tiles(r))k.rect(t,open?'none':v('room'));
  if(names&&!open&&r.w>3.2*k.fs&&r.h>1.6*k.fs)k.text(r.x+r.w/2,r.y+r.h/2,r.name,k.fs*.8,'fill-opacity=".75"');
 }
 k.text(M.W/2,-5.2*k.fs,'الشارع',k.fs*.8,'fill-opacity=".8"');
 return f;
}
const chains=(M,k)=>k.chain([0,M.W,...M.walls.filter(w=>w.axis==='x').map(w=>w.at)],'top').chain([0,M.H,...M.walls.filter(w=>w.axis==='y').map(w=>w.at)],'left');
const onFloor=(w,i)=>w.rows.find(r=>r.i===i);
// ---------------------------------------------------------------- sheets
function keyPlan(M,i,pick){
 const k=kit(M);base(M,k,i);
 for(const w of M.walls)if(onFloor(w,i))seg(k,w,v('wall'),w.b/10);
 for(const w of M.walls)if(onFloor(w,i)){const [x,y]=mid(w);k.tag(x,y,w.tag,v('ink'),pick?'data-pick="wall:'+w.tag+'"':'')}
 chains(M,k);
 return k.svg('مخطط المحاور والرموز • '+FL[i]);
}
function footPlan(M,pick){
 const k=kit(M);base(M,k,0,false);
 for(const w of M.walls)if(w.strip&&w.type)k.rect(w.strip,v('foot'),v('foot'),k.fs*.08,'fill-opacity=".22"'+(pick?' data-pick="foot:'+w.tag+'"':''));
 for(const s of M.straps)seg(k,s,v('hung'),s.beam?Math.max(12,s.beam.b/10):k.fs*.28,'stroke-opacity=".85"'+(s.beam?'':' stroke-dasharray="'+k.fs*.8+' '+k.fs*.4+'"')+(pick?' data-pick="'+(s.beam?'strap':'lever')+'"':''));
 if(M.fence)for(const side of M.fence.sides)for(const [lo,hi] of side.open)if(hi-lo>=50){
  const B=M.fence.B/10,at=side.far?(side.axis==='x'?M.W:M.H)-B:0;
  k.rect(side.axis==='x'?{x:at,y:lo,w:B,h:hi-lo}:{x:lo,y:at,w:hi-lo,h:B},v('ct'),v('ct'),k.fs*.08,'fill-opacity=".25"'+(pick?' data-pick="fence"':''));
 }
 for(const w of M.walls)seg(k,w,v('wall'),w.b/10,'stroke-opacity=".9"');
 const seen=[];
 for(const w of M.walls)if(w.strip&&w.type){
  const [x,y]=mid(w),s=w.strip,cx=w.axis==='x'?s.x+s.w/2:x,cy=w.axis==='x'?y:s.y+s.h/2;
  // One tag per run of the same type on the same line. Wall tags stay on the key plan.
  if(seen.some(q=>q.t===w.type.tag&&q.axis===w.axis&&Math.abs(q.at-w.at)<1&&Math.abs((q.c)-(w.axis==='x'?cy:cx))<12*k.fs))continue;
  seen.push({t:w.type.tag,axis:w.axis,at:w.at,c:w.axis==='x'?cy:cx});
  k.tag(cx,cy,w.type.tag,v('foot'),pick?'data-pick="foot:'+w.tag+'"':'');
 }
 for(const beam of [true,false]){const s=M.straps.find(q=>!!q.beam===beam);if(s){const [x,y]=mid(s);k.tag(x,y,beam?'شد':'ع',v('hung'),pick?'data-pick="'+(beam?'strap':'lever')+'"':'')}}
 chains(M,k);
 return k.svg('مخطط الأسس');
}
function beamPlan(M,i,pick){
 const k=kit(M);base(M,k,i);
 const color=t=>t.kind.startsWith(SIT)?v('cy'):t.kind.startsWith(OVER)?v('cx'):v('hung');
 const seen=[];
 for(const w of M.walls){
  const r=onFloor(w,i);if(!r||!r.type)continue;
  seg(k,w,color(r.type),w.b/10,pick?'data-pick="beam:'+w.tag+':'+i+'"':'');
 }
 for(const t of M.hung)if(t.i===i&&t.type)seg(k,t,v('hung'),t.b/10,pick?'data-pick="hung:'+t.k+'"':'');
 for(const w of M.walls){
  const r=onFloor(w,i);if(!r||!r.type)continue;
  const [x,y]=mid(w),c0=w.axis==='x'?y:x;
  if(seen.some(q=>q.t===r.type.tag&&q.axis===w.axis&&Math.abs(q.at-w.at)<1&&Math.abs(q.c-c0)<10*k.fs))continue;
  seen.push({t:r.type.tag,axis:w.axis,at:w.at,c:c0});
  k.tag(x,y,r.type.tag,color(r.type),pick?'data-pick="beam:'+w.tag+':'+i+'"':'');
 }
 for(const t of M.hung)if(t.i===i&&t.type){const [x,y]=mid(t);k.tag(x,y,t.type.tag,v('hung'),pick?'data-pick="hung:'+t.k+'"':'')}
 chains(M,k);
 return k.svg('مخطط الرباطات • '+FL[i]);
}
const deckPath=d=>d.cells.map(t=>'M'+t.x+' '+t.y+'h'+t.w+'v'+t.h+'h-'+t.w+'Z').join('');
let clipId=0;
// face: 'bottom' or 'top'
function slabPlan(M,i,face,pick){
 const k=kit(M),dk=M.decks[i],d=dk.d,g=M.grid,id='c210'+(++clipId);base(M,k,i,false);
 k.push('<defs><clipPath id="'+id+'"><path d="'+deckPath(d)+'"/></clipPath></defs><g clip-path="url(#'+id+')">');
 k.rect({x:0,y:0,w:M.W,h:M.H},v('room'));
 const bars=(r,axis,pitch,color,w)=>{
  const p=pitch/10,out=[];
  if(axis==='x')for(let y=r.y+p/2;y<r.y+r.h;y+=p)out.push('M'+r.x+' '+y+'h'+r.w);
  else for(let x=r.x+p/2;x<r.x+r.w;x+=p)out.push('M'+x+' '+r.y+'v'+r.h);
  k.push('<path d="'+out.join('')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>');
 };
 const all={x:0,y:0,w:M.W,h:M.H},lw=Math.max(1.6,k.fs*.07);
 if(face==='bottom'||!dk.tops){bars(all,'x',g.pitch,v('cx'),lw);bars(all,'y',g.pitch,v('cy'),lw)}
 else for(const r of dk.tops)bars(r,r.axis,g.top.pitch,r.axis==='x'?v('cx'):v('cy'),lw);
 k.push('</g>');
 for(const s of d.supports)seg(k,{...s,at:s.g??s.at},v('wall'),k.fs*.1,'stroke-dasharray="'+k.fs*.45+' '+k.fs*.3+'"');
 for(const t of d.trimmers||[])seg(k,{...t,at:t.g??t.at},v('hung'),k.fs*.22);
 if(d.st){k.rect(d.st,'none',v('mute'),k.fs*.08);k.line(d.st.x,d.st.y,d.st.x+d.st.w,d.st.y+d.st.h,v('mute'),k.fs*.06);k.line(d.st.x+d.st.w,d.st.y,d.st.x,d.st.y+d.st.h,v('mute'),k.fs*.06);k.text(d.st.x+d.st.w/2,d.st.y+d.st.h/2,'فتحة الدرج',k.fs*.75)}
 for(const r of dk.local)if(r.face===face){
  k.rect(r,v('hot'),v('hot'),k.fs*.12,'fill-opacity=".28"'+(pick?' data-pick="local:'+r.tag+'"':''));
  k.tag(r.x+r.w/2,r.y+r.h/2,r.tag,v('hot'),pick?'data-pick="local:'+r.tag+'"':'');
 }
 if(face==='top'&&dk.tops)for(const r of dk.tops)if(r.reach){
  // Reach of the top bars from the wall face, written once inside each strip.
  const cx=r.x+r.w/2,cy=r.y+r.h/2;
  k.push('<text x="'+cx+'" y="'+cy+'" font-size="'+k.fs*.68+'" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="'+v('bg')+'" stroke-width="'+k.fs*.22+'">'+m2(r.reach)+'</text>');
 }
 if(pick){
  const f=M.floors[i];
  f.rooms.forEach((r,j)=>{if(d.zones.some(z=>z.kind==='room'&&z.panel.r===r))k.rect(r,'#fff',null,0,'fill-opacity="0" data-pick="room:'+i+':'+j+'"')});
  for(const b of d.balconies)k.rect(b,'#fff',null,0,'fill-opacity="0" data-pick="bal:'+i+'"');
 }
 chains(M,k);
 return k.svg((face==='bottom'?'تسليح السقف السفلي • ':'تسليح السقف العلوي • ')+FL[i]);
}
// ---------------------------------------------------------------- 3D details
function iso(build,height=360){
 const parts=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 const Q=(x,y,z)=>{const a=(x-y)*.866,b=(x+y)*.5-z;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);return [a,b]};
 const P=(x,y,z)=>{const q=Q(x,y,z);return q[0].toFixed(1)+' '+q[1].toFixed(1)};
 const g={
  line:(a,b,c,w,o='')=>parts.push('<path d="M'+P(...a)+'L'+P(...b)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none" '+o+'/>'),
  face:(pts,fill,op=1)=>parts.push('<path d="M'+pts.map(p=>P(...p)).join('L')+'Z" fill="'+fill+'" fill-opacity="'+op+'" stroke="'+v('mute')+'" stroke-width="3"/>'),
  box:(a,b,fill,op)=>{const [x,y,z]=a,[X,Y,Z]=b;g.face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],fill,op);g.face([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],fill,op);g.face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],fill,op)},
  loop:(x,a,b,c,w)=>parts.push('<path d="M'+[[x,a[0],a[1]],[x,b[0],a[1]],[x,b[0],b[1]],[x,a[0],b[1]]].map(p=>P(...p)).join('L')+'Z" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'),
  text:(p,t,size=92,o='')=>{const q=Q(...p);x0=Math.min(x0,q[0]-size*t.length*.3);x1=Math.max(x1,q[0]+size*t.length*.3);y0=Math.min(y0,q[1]-size);y1=Math.max(y1,q[1]+size);
   parts.push('<text x="'+q[0].toFixed(1)+'" y="'+q[1].toFixed(1)+'" font-size="'+size+'" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="'+v('bg')+'" stroke-width="'+size*.28+'" '+o+'>'+esc(t)+'</text>')},
  // Dimension between two points, pushed sideways by off, with its value written beside it.
  dim:(a,b,off,label)=>{
   const A=a.map((q,j)=>q+off[j]),B=b.map((q,j)=>q+off[j]);
   g.line(a,A,v('mute'),3);g.line(b,B,v('mute'),3);g.line(A,B,v('ink'),5);
   g.text(A.map((q,j)=>(q+B[j])/2+off[j]*.55),label,92,'font-weight="700"');
  }
 };
 build(g);
 const mg=50;
 return '<svg viewBox="'+(x0-mg)+' '+(y0-mg)+' '+(x1-x0+2*mg)+' '+(y1-y0+2*mg)+'" style="max-height:'+height+'px" role="img">'+parts.join('')+'</svg>';
}
const spread=(n,lo,hi)=>Array.from({length:n},(_,k)=>n>1?lo+(hi-lo)*k/(n-1):(lo+hi)/2);
function foot3d(t,left){
 const L=1500,c=t.cover,w=Math.max(8,t.bar*.8),B=t.B,h=t.h,wl=left??(B-t.wall)/2;
 return iso(g=>{
  for(const y of spread(t.bottom,c+t.bar,B-c-t.bar))g.line([0,y,c+t.bar*1.5],[L,y,c+t.bar*1.5],v('cy'),w);
  for(const y of spread(t.top,c+t.bar,B-c-t.bar))g.line([0,y,h-c-t.bar*1.5],[L,y,h-c-t.bar*1.5],v('cx'),w);
  const xs=[];for(let x=t.tiePitch/2;x<L;x+=t.tiePitch)xs.push(x);
  for(const x of xs)g.loop(x,[c,c],[B-c,h-c],v('ct'),6);
  g.box([0,0,0],[L,B,h],v('foot'),.16);
  g.box([0,wl,h],[L,wl+t.wall,h+380],v('wall'),.45);
  g.dim([L,0,0],[L,B,0],[260,0,0],'العرض '+B/10+' سم');
  g.dim([L,B,0],[L,B,h],[170,170,0],'الارتفاع '+h/10+' سم');
  if(xs.length>1)g.dim([xs[0],0,h],[xs[1],0,h],[0,-230,0],'الأتاري كل '+t.tiePitch+' مم');
  g.dim([0,wl,h+380],[0,wl+t.wall,h+380],[-200,0,0],'الجدار '+t.wall/10+' سم');
 });
}
function beam3d(t,slab){
 const L=1400,c=t.cover+5,w=Math.max(8,t.bar*.8),H=t.depth||t.total,wing=350,ys=n=>spread(n,c+10,t.b-c-10);
 return iso(g=>{
  for(const y of ys(t.bottom))g.line([0,y,c+10],[L,y,c+10],v('cy'),w);
  for(const y of ys(t.top))g.line([0,y,H-c-10],[L,y,H-c-10],v('cx'),w);
  if(t.side)for(const z of spread(2,H*.36,H*.64))for(const y of [c+10,t.b-c-10])g.line([0,y,z],[L,y,z],v('hung'),w*.8);
  const xs=[];for(let x=t.stirrup/2;x<L;x+=t.stirrup)xs.push(x);
  for(const x of xs)g.loop(x,[c,c],[t.b-c,H-c],v('ct'),5);
  g.box([0,0,0],[L,t.b,t.down],v('mute'),.18);
  g.box([0,-wing,t.down],[L,t.b+wing,t.total],v('mute'),.12);
  g.dim([L,0,0],[L,t.b,0],[260,0,0],'العرض '+t.b/10+' سم');
  g.dim([L,t.b+wing,0],[L,t.b+wing,t.down],[190,190,0],'النازل '+t.down/10+' سم');
  g.dim([L,t.b+wing,t.down],[L,t.b+wing,t.total],[190,190,0],'السقف '+slab/10+' سم');
  if(xs.length>1)g.dim([xs[0],-wing,t.total],[xs[1],-wing,t.total],[0,-220,0],'الأتاري كل '+t.stirrup+' مم');
 });
}
function strap3d(s,cover){
 const L=1400,c=cover+5,w=Math.max(8,s.bar*.8),ys=n=>spread(n,c+10,s.b-c-10);
 return iso(g=>{
  for(const y of ys(2))g.line([0,y,c+10],[L,y,c+10],v('cy'),w);
  for(const y of ys(Math.min(s.count,Math.max(2,Math.floor((s.b-2*c)/60)))))g.line([0,y,s.h-c-10],[L,y,s.h-c-10],v('cx'),w);
  const xs=[];for(let x=s.pitch/2;x<L;x+=s.pitch)xs.push(x);
  for(const x of xs)g.loop(x,[c,c],[s.b-c,s.h-c],v('ct'),5);
  g.box([0,0,0],[L,s.b,s.h],v('hung'),.14);
  g.dim([L,0,0],[L,s.b,0],[260,0,0],'العرض '+s.b/10+' سم');
  g.dim([L,s.b,0],[L,s.b,s.h],[190,190,0],'الارتفاع '+s.h/10+' سم');
  if(xs.length>1)g.dim([xs[0],0,s.h],[xs[1],0,s.h],[0,-220,0],'الأتاري كل '+s.pitch+' مم');
 });
}
// Corner of the slab at a support. Bottom mesh, top bars reaching into the span, tie bars.
function slab3d(M,reach){
 const g0=M.grid,h=M.a.roofH,c=M.c.cover,b=g0.bar,L=1800,w=Math.max(7,b*.75),top=g0.top||{pitch:g0.pitch,tie:g0.pitch},R=Math.min(L,reach?reach*10:L);
 return iso(g=>{
  const at=(p,len)=>{const n=Math.floor(len/p),o=[];for(let k=0;k<=n;k++)o.push((len-n*p)/2+k*p);return o};
  for(const t of at(g0.pitch,L))g.line([0,t,c+b/2],[L,t,c+b/2],v('cx'),w);
  for(const t of at(g0.pitch,L))g.line([t,0,c+b*1.5],[t,L,c+b*1.5],v('cy'),w);
  for(const t of at(top.pitch,L))g.line([0,t,h-c-b/2],[R,t,h-c-b/2],v('hot'),w);
  for(const t of at(top.tie,R))g.line([t,0,h-c-b*1.5],[t,L,h-c-b*1.5],v('ct'),w*.8);
  g.box([0,0,0],[L,L,h],v('mute'),.15);
  g.dim([L,L,0],[L,L,h],[190,190,0],'السمك '+h/10+' سم');
  const ys=at(g0.pitch,L);
  if(ys.length>1)g.dim([L,ys[0],0],[L,ys[1],0],[280,0,0],'السفلي كل '+g0.pitch+' مم');
  const ts=at(top.pitch,L);
  if(g0.top&&ts.length>1)g.dim([0,ts[0],h],[0,ts[1],h],[-260,0,0],'العلوي كل '+top.pitch+' مم');
  if(reach)g.dim([0,0,h],[R,0,h],[0,-240,0],'امتداد العلوي '+m2(reach)+' م من وجه الجدار');
 },340);
}
// ---------------------------------------------------------------- tables
const key=list=>'<p class="key">'+list.map(([c,t])=>'<span><i style="background:'+c+'"></i>'+t+'</span>').join('')+'</p>';
const footKey=t=>key([[v('cx'),'طولي علوي '+ltr(t.top+'Ø'+t.bar)],[v('cy'),'طولي سفلي '+ltr(t.bottom+'Ø'+t.bar)],[v('ct'),'أتاري مغلقة '+ltr('Ø'+t.bar+' @ '+t.tiePitch)]]);
const beamKey=t=>key([[v('cx'),'علوي '+ltr(t.top+'Ø'+t.bar)],[v('cy'),'سفلي '+ltr(t.bottom+'Ø'+t.bar)],[v('ct'),'أتاري '+ltr('Ø10 @ '+t.stirrup)],...(t.side?[[v('hung'),'جانبي '+ltr(t.side+'Ø'+t.bar)]]:[])]);
const strapKey=s=>key([[v('cx'),'علوي '+ltr(s.count+'Ø'+s.bar)],[v('cy'),'سفلي '+ltr('2Ø'+s.bar)],[v('ct'),'أتاري '+ltr('Ø10 @ '+s.pitch)]]);
const slabKey=M=>key([[v('cx'),'سفلي عرضي'],[v('cy'),'سفلي طولي'],...(M.grid.top?[[v('hot'),'علوي فوق المسند'],[v('ct'),'قضبان ربط']]:[[v('hot'),'علوي'],[v('ct'),'علوي متعامد']])]);
const table=(head,rows)=>'<div class="tw"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function footTable(M){
 return table(['الرمز','النوع','العرض × الارتفاع سم','طولي سفلي','طولي علوي','الأتاري المغلقة','طول الأتري مم','الطول م'],
  M.footTypes.map(t=>[t.tag,esc(t.kind),ltr(t.B/10+' × '+t.h/10),ltr(t.bottom+'Ø'+t.bar),ltr(t.top+'Ø'+t.bar),ltr('Ø'+t.bar+' @ '+t.tiePitch),t.tie,t.length.toFixed(1)]));
}
function beamTable(M){
 return table(['الرمز','النوع','العرض × الكلي سم','النازل سم','سفلي','علوي','جانبي','الأتاري','طول الأتري مم'],
  M.beamTypes.map(t=>[t.tag,esc(t.kind),ltr(t.b/10+' × '+t.total/10),t.down/10,ltr(t.bottom+'Ø'+t.bar),ltr(t.top+'Ø'+t.bar),t.side?ltr(t.side+'Ø'+t.bar):'—',ltr('Ø10 @ '+t.stirrup),t.tie]));
}
function wallTable(M){
 return table(['رمز الجدار','الموضع م','من – إلى م','الغرف','السمك سم','أساسه','رباطه'],
  M.walls.map(w=>[w.tag,(w.axis==='x'?'من اليسار ':'من الشارع ')+m2(w.at),ltr(m2(w.lo)+' – '+m2(w.hi)),esc(w.rooms.join(' / ')),w.b/10,w.type?w.type.tag:'—',[...new Set(w.rows.map(r=>r.type?.tag).filter(Boolean))].join(' ، ')||'—']));
}
function localTable(M,i,face){
 const list=M.decks[i].local.filter(r=>r.face===face);
 if(!list.length)return '';
 return '<h4>حديد إضافي موضعي • يوضع بين قضبان '+(face==='top'?'الحديد العلوي':'الشبكة السفلية')+'</h4>'+table(['الرمز','الحديد','الاتجاه','طول القضيب م','عرض المنطقة م','مركزها من اليسار م','مركزها من الشارع م'],
  list.map(r=>[r.tag,ltr('Ø'+r.bar+' @ '+r.pitch),r.axis==='x'?'عرضي':'طولي',m2(r.axis==='x'?r.w:r.h),m2(r.axis==='x'?r.h:r.w),m2(r.x+r.w/2),m2(r.y+r.h/2)]));
}
function slabText(M){
 const g=M.grid;
 return '<p><b>الشبكة السفلية</b> على كامل السقف • '+ltr('Ø'+g.bar+' @ '+g.pitch+' mm')+' بالاتجاهين</p>'+
  (g.top?'<p><b>الحديد العلوي</b> فوق الجدران والحافات • '+ltr('Ø'+g.top.bar+' @ '+g.top.pitch+' mm')+' • يمتد من وجه الجدار بالطول المكتوب داخل كل شريط بالمتر، ويمر مستمراً فوق الجدار<br><b>قضبان الربط</b> تحت الحديد العلوي وعمودية عليه حيث لا يتقاطع مع علوي آخر • '+ltr('Ø'+g.top.bar+' @ '+g.top.tie+' mm')+'</p>':
  '<p><b>الشبكة العلوية</b> على كامل السقف • '+ltr('Ø'+g.bar+' @ '+g.pitch+' mm')+' بالاتجاهين</p>');
}
function notes(M){
 const c=M.c,g=M.grid,ld=M.ld,b=M.beamTypes[0],bl=b?S.develop(c,b.bar):null,f=M.footTypes[0],fl=f?S.develop(c,f.bar):null;
 const rows=[['مقاومة الخرسانة الأسطوانية',ltr(c.fc+' MPa')],['حديد التسليح مضلّع • إجهاد الخضوع',ltr(c.fy+' MPa')],['سمك السقف',M.a.roofH/10+' سم'],
  ['الغطاء الخرساني • السقف',c.cover+' مم'],['الغطاء الخرساني • الرباط',c.bc+' مم'],['الغطاء الخرساني • الأساس',c.fcov+' مم']];
 if(M.m.soil)rows.push(['تحمل التربة المعتمد في تصميم الأسس',M.m.soil.toFixed(0)+' كيلوباسكال']);
 if(ld)rows.push(['حديد السقف '+ltr('Ø'+g.bar)+' • وصلة التراكب',ld.splice+' مم'],['حديد السقف • طول التثبيت المستقيم',ld.ld+' مم'],['حديد السقف • طول التثبيت بخطاف قياسي',ld.ldh+' مم']);
 if(bl)rows.push(['حديد الرباط '+ltr('Ø'+b.bar)+' • وصلة التراكب',bl.splice+' مم'],['حديد الرباط • طول التثبيت',bl.ld+' مم']);
 if(fl)rows.push(['حديد الأساس '+ltr('Ø'+f.bar)+' • وصلة التراكب',fl.splice+' مم']);
 if(g?.openings?.length)for(const o of g.openings)rows.push(['قضبان تعويض حول فتحة الدرج • سقف '+FL[o.i],ltr(o.alongX+'Ø'+o.bar)+' عرضي و'+ltr(o.alongY+'Ø'+o.bar)+' طولي على كل جانب • تمتد '+o.extend+' مم بعد حافة الفتحة']);
 return table(['البند','القيمة'],rows);
}
const title=(M,n,total,name)=>'<div class="title"><span><b>دار العراق</b> • مخططات تنفيذية إنشائية</span><span>'+esc(name)+'</span><span>الأرض '+ltr(m2(M.W)+' × '+m2(M.H))+' م • '+M.floors.length+' طابق</span><span>لوحة '+n+' من '+total+'</span><span>'+M.date+'</span></div>';
const FOOTKEY=[[v('foot'),'شريط الأساس'],[v('wall'),'الجدار'],[v('hung'),'ربط الأساس الطرفي'],[v('ct'),'أساس السياج']];
const leverText=M=>M.lever?'<p><b>ربط الأساس الطرفي • ع</b> على الخطوط المتقطعة يُضاف في أعلى أساس الجدار المتعامد حديد '+ltr('Ø'+M.lever.bar+' @ '+M.lever.pitch+' mm')+' على كامل عرضه، يمتد من حد الأرض حتى الأساس الداخلي الموازي ويُثبَّت فيهما'+(M.lever.h>M.c.fh?' • سمك هذا الأساس '+M.lever.h/10+' سم':'')+'</p>':'';
const BEAMKEY=[[v('cy'),SIT],[v('cx'),OVER],[v('hung'),HUNG]];
const BARKEY=[[v('cx'),'قضبان عرضية'],[v('cy'),'قضبان طولية'],[v('hot'),'إضافي موضعي'],[v('hung'),'رباط معلّق']];
// The whole set as one printable block.
function document210(M){
 if(!M.ready)return '';
 const sheets=[];
 const add=(name,body)=>sheets.push({name,body});
 M.floors.forEach((f,i)=>add('مخطط المحاور والرموز • الطابق '+FL[i],keyPlan(M,i)));
 add('جدول الجدران ورموزها',wallTable(M));
 add('مخطط الأسس',footPlan(M)+key(FOOTKEY)+footTable(M)+leverText(M)+(M.strap?'<p><b>الشدّاد</b> يربط الأساس الطرفي بالأساس الداخلي على خط كل جدار متعامد • '+ltr(M.strap.b/10+' × '+M.strap.h/10+' cm')+' • علوي '+ltr(M.strap.count+'Ø'+M.strap.bar)+' • سفلي '+ltr('2Ø'+M.strap.bar)+' • أتاري '+ltr('Ø10 @ '+M.strap.pitch+' mm')+'</p>':'')+
  (M.fence?'<p><b>أساس السياج</b> '+(M.fence.type?M.fence.type.tag+' • ':'')+'تحت سياج بارتفاع '+M.fence.H.toFixed(1)+' م وسمك '+M.fence.b/10+' سم • الجدار عند طرف الأساس من جهة الحد</p>':''));
 M.footTypes.forEach(t=>add('تفصيل الأساس '+t.tag+' • '+t.kind,foot3d(t,t.kind==='وسطي'?null:0)+footKey(t)+table(['العرض','الارتفاع','سفلي','علوي','الأتاري','طول الأتري','الغطاء'],[[t.B/10+' سم',t.h/10+' سم',ltr(t.bottom+'Ø'+t.bar),ltr(t.top+'Ø'+t.bar),ltr('Ø'+t.bar+' @ '+t.tiePitch+' mm'),t.tie+' مم',t.cover+' مم']])));
 if(M.strap)add('تفصيل الشدّاد',strap3d(M.strap,M.c.fcov)+strapKey(M.strap));
 M.floors.forEach((f,i)=>add('مخطط الرباطات • سقف الطابق '+FL[i],beamPlan(M,i)+key(BEAMKEY)+beamTable(M)));
 M.beamTypes.forEach(t=>add('تفصيل الرباط '+t.tag+' • '+t.kind,beam3d(t,M.a.roofH)+beamKey(t)));
 M.floors.forEach((f,i)=>{
  add('تسليح السقف السفلي • الطابق '+FL[i],slabPlan(M,i,'bottom')+key(BARKEY)+'<p><b>الشبكة السفلية</b> على كامل السقف • '+ltr('Ø'+M.grid.bar+' @ '+M.grid.pitch+' mm')+' بالاتجاهين</p>'+localTable(M,i,'bottom'));
  add('تسليح السقف العلوي • الطابق '+FL[i],slabPlan(M,i,'top')+key(BARKEY)+slabText(M).split('</p>').slice(1).join('</p>')+localTable(M,i,'top'));
 });
 add('تفصيل السقف عند المسند',slab3d(M,M.grid.tops?.find(r=>r.reach)?.reach||0)+slabKey(M)+slabText(M));
 add('المواد والأغطية والتثبيت',notes(M)+'<div class="title" style="margin-top:14px"><span>المهندس المصمم</span><span>المهندس المدقق</span><span>التوقيع والتاريخ</span></div>');
 return sheets.map((s,k)=>'<section class="sheet">'+title(M,k+1,sheets.length,s.name)+'<h3>'+esc(s.name)+'</h3>'+s.body+'</section>').join('');
}
const standalone=M=>'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>دار العراق • مخططات تنفيذية</title><style>body{margin:0;background:#000}'+CSS+'@media print{body{background:#fff}}</style></head><body><div class="shop210 print">'+document210(M)+'</div></body></html>';
// ---------------------------------------------------------------- picked element
function detail(M,pick){
 const [kind,p1,p2]=pick.split(':'),L=ltr;
 const info=rows=>table(['البند','القيمة'],rows);
 if(kind==='foot'||kind==='wall'||kind==='beam'){
  const w=M.walls.find(w=>w.tag===p1);if(!w)return '';
  const place='<p>الجدار <b>'+w.tag+'</b> • '+esc(w.rooms.join(' / '))+' • '+(w.axis==='x'?'على بعد '+m2(w.at)+' م من اليسار':'على بعد '+m2(w.at)+' م من الشارع')+' • طوله '+m2(w.hi-w.lo)+' م • سمكه '+w.b/10+' سم</p>';
  let out='';
  if(kind!=='beam'){
   const t=w.type;
   out+='<h4>الأساس '+(t?t.tag+' • '+esc(t.kind):'')+'</h4>'+place+(t?foot3d(t,w.strip.left)+footKey(t)+info([['عرض الأساس',t.B/10+' سم'],['ارتفاع الأساس',t.h/10+' سم'],['بروز الأساس عن وجه الجدار',L((w.strip.left/10).toFixed(0)+' / '+((t.B-w.strip.left-w.b)/10).toFixed(0))+' سم'],['الحديد الطولي السفلي',L(t.bottom+'Ø'+t.bar)],['الحديد الطولي العلوي',L(t.top+'Ø'+t.bar)],['الأتاري المغلقة',L('Ø'+t.bar+' @ '+t.tiePitch+' mm')],['طول قضيب الأتري',t.tie+' مم'],['الغطاء الخرساني',t.cover+' مم'],['وصلة تراكب الطولي',S.develop(M.c,t.bar).splice+' مم'],['الخرسانة',L(M.c.fc+' MPa')]])+
    (w.strap?.lever?'<p>هذا أساس طرفي يمسكه أساس كل جدار متعامد معه بحديد علوي '+L('Ø'+w.strap.lever.bar+' @ '+w.strap.lever.pitch+' mm')+'.</p>':w.strap?'<p>هذا أساس طرفي يُربط بشدّاد '+L(w.strap.beam.b/10+' × '+w.strap.beam.h/10+' cm')+' على خط كل جدار متعامد.</p>':''):'<p class="warn177">لم يتحقق أساس لهذا الجدار. راجع نتائج التصميم.</p>');
  }
  if(kind!=='foot'){
   const rows=kind==='beam'?w.rows.filter(r=>r.i===+p2):w.rows;
   for(const r of rows){
    const t=r.type;
    out+='<h4>الرباط فوق الجدار • سقف الطابق '+FL[r.i]+(t?' • '+t.tag:'')+'</h4>'+(kind==='beam'?place:'')+(t?beam3d(t,M.a.roofH)+beamKey(t)+info([['النوع',esc(t.kind)],['عرض الرباط',t.b/10+' سم'],['النازل تحت السقف',t.down/10+' سم'],['الارتفاع الكلي مع السقف',t.total/10+' سم'],['الحديد السفلي',L(t.bottom+'Ø'+t.bar)],['الحديد العلوي',L(t.top+'Ø'+t.bar)],['الأتاري',L('Ø10 @ '+t.stirrup+' mm')],['طول قضيب الأتري',t.tie+' مم'],['الغطاء الخرساني',t.cover+' مم'],
     ...(r.openings.length?[['الفتحات تحته',r.openings.map(o=>(o.kind==='door'?'باب ':'شباك ')+L((o.size/100).toFixed(2))+' م').join(' • ')]]:[]),['وصلة التراكب',S.develop(M.c,t.bar).splice+' مم']]):'<p class="warn177">لم يتحقق مقطع لهذا الرباط. راجع نتائج التصميم.</p>');
   }
  }
  return out;
 }
 if(kind==='hung'){
  const t=M.hung[+p1];if(!t)return '';
  const y=t.type;
  return '<h4>'+(t.arm?'رباط حافة الشرفة':t.added?'جسر مضاف':'رباط الدرج المعلّق')+(y?' • '+y.tag:'')+' • سقف الطابق '+FL[t.i]+'</h4><p>طوله '+t.clear.toFixed(2)+' م • '+(t.axis==='x'?'على بعد '+m2(t.at)+' م من اليسار':'على بعد '+m2(t.at)+' م من الشارع')+' • بلا جدار تحته</p>'+
   (y?beam3d(y,M.a.roofH)+beamKey(y)+info([['عرض الرباط',y.b/10+' سم'],['الارتفاع الكلي مع السقف',y.total/10+' سم'],['الحديد السفلي',L(y.bottom+'Ø'+y.bar)],['الحديد العلوي',L(y.top+'Ø'+y.bar)],['الحديد الجانبي',y.side?L(y.side+'Ø'+y.bar):'—'],['الأتاري المغلقة',L('Ø10 @ '+y.stirrup+' mm')],['طول قضيب الأتري',y.tie+' مم'],['الغطاء الخرساني',y.cover+' مم']]):'<p class="warn177">لم يتحقق مقطع لهذا الرباط. راجع نتائج التصميم.</p>');
 }
 if(kind==='lever'&&M.lever){
  const q=M.lever;
  return '<h4>ربط الأساس الطرفي بأساس الجدار المتعامد</h4><p>أساس الجدار المتعامد يمسك الأساس الطرفي من الدوران. يُضاف له حديد علوي ويبقى تسليحه الأصلي كما في جدوله.</p>'+info([['الحديد العلوي الإضافي',L('Ø'+q.bar+' @ '+q.pitch+' mm')+' على كامل عرض الأساس'],['امتداده','من حد الأرض حتى الأساس الداخلي الموازي'],['سمك أساس الجدار المتعامد',q.h/10+' سم'],['التثبيت في الأساسين',S.develop(M.c,q.bar,true).ld+' مم'],['الغطاء الخرساني',M.c.fcov+' مم']]);
 }
 if(kind==='strap'&&M.strap){
  const s=M.strap;
  return '<h4>الشدّاد</h4><p>يربط الأساس الطرفي بالأساس الداخلي على خط الجدار المتعامد.</p>'+strap3d(s,M.c.fcov)+strapKey(s)+info([['المقطع',L(s.b/10+' × '+s.h/10+' cm')],['الحديد العلوي',L(s.count+'Ø'+s.bar)],['الحديد السفلي',L('2Ø'+s.bar)],['الأتاري',L('Ø10 @ '+s.pitch+' mm')],['الغطاء الخرساني',M.c.fcov+' مم']]);
 }
 if(kind==='fence'&&M.fence?.type){
  const t=M.fence.type;
  return '<h4>أساس السياج الخارجي • '+t.tag+'</h4>'+foot3d({...t,wall:M.fence.b},0)+footKey(t)+info([['طول السياج',M.fence.length.toFixed(1)+' م'],['ارتفاع السياج',M.fence.H.toFixed(1)+' م'],['عرض الأساس',t.B/10+' سم'],['ارتفاع الأساس',t.h/10+' سم'],['الحديد الطولي السفلي',L(t.bottom+'Ø'+t.bar)],['الحديد الطولي العلوي',L(t.top+'Ø'+t.bar)],['الأتاري المغلقة',L('Ø'+t.bar+' @ '+t.tiePitch+' mm')]]);
 }
 if(kind==='local'){
  const r=M.decks.flatMap(d=>d.local).find(r=>r.tag===p1);if(!r)return '';
  return '<h4>حديد إضافي موضعي '+r.tag+' • سقف الطابق '+FL[r.i]+'</h4>'+info([['الوجه',r.face==='top'?'علوي':'سفلي'],['الحديد',L('Ø'+r.bar+' @ '+r.pitch+' mm')+' بين قضبان '+(r.face==='top'?'الحديد العلوي':'الشبكة السفلية')],['اتجاه القضبان',r.axis==='x'?'عرضي':'طولي'],['طول القضيب',m2(r.axis==='x'?r.w:r.h)+' م'],['عرض المنطقة',m2(r.axis==='x'?r.h:r.w)+' م'],['مركز المنطقة','على بعد '+m2(r.x+r.w/2)+' م من اليسار و'+m2(r.y+r.h/2)+' م من الشارع']]);
 }
 if(kind==='room'||kind==='bal'){
  const i=+p1,dk=M.decks[i],g=M.grid,f=M.floors[i];
  const r=kind==='room'?f.rooms[+p2]:dk.d.balconies[0];if(!r||!g)return '';
  const name=kind==='room'?r.name:'شرفة';
  const hit=q=>q.x<r.x+r.w+1&&q.x+q.w>r.x-1&&q.y<r.y+r.h+1&&q.y+q.h>r.y-1;
  const mine=(dk.tops||[]).filter(q=>(q.name===name||q.added)&&hit(q)),local=dk.local.filter(hit);
  // The room alone at a larger scale with its own top strips.
  const pad=60,fs=Math.max(r.w,r.h)/16,P=[];
  const clip=q=>{const x=Math.max(q.x,r.x-25),y=Math.max(q.y,r.y-25),X=Math.min(q.x+q.w,r.x+r.w+25),Y=Math.min(q.y+q.h,r.y+r.h+25);return {x,y,w:X-x,h:Y-y}};
  P.push('<rect x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" fill="'+v('room')+'" stroke="'+v('wall')+'" stroke-width="'+fs*.5+'"/>');
  const lines=(q,axis,pitch,color)=>{const p=pitch/10,o=[];if(q.w<=0||q.h<=0)return;if(axis==='x')for(let y=q.y+p/2;y<q.y+q.h;y+=p)o.push('M'+q.x+' '+y+'h'+q.w);else for(let x=q.x+p/2;x<q.x+q.w;x+=p)o.push('M'+x+' '+q.y+'v'+q.h);P.push('<path d="'+o.join('')+'" fill="none" stroke="'+color+'" stroke-width="'+fs*.09+'"/>')};
  if(dk.tops)for(const q of mine)lines(clip(q),q.axis,g.top.pitch,q.axis==='x'?v('cx'):v('cy'));
  else{lines(r,'x',g.pitch,v('cx'));lines(r,'y',g.pitch,v('cy'))}
  for(const q of mine)if(q.reach){const c=clip(q);P.push('<text x="'+(c.x+c.w/2)+'" y="'+(c.y+c.h/2)+'" font-size="'+fs*.8+'" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="'+v('bg')+'" stroke-width="'+fs*.3+'">'+m2(q.reach)+' م</text>')}
  for(const q of local){const c=clip(q);P.push('<rect x="'+c.x+'" y="'+c.y+'" width="'+Math.max(0,c.w)+'" height="'+Math.max(0,c.h)+'" fill="'+v('hot')+'" fill-opacity=".3" stroke="'+v('hot')+'" stroke-width="'+fs*.15+'"/><text x="'+(c.x+c.w/2)+'" y="'+(c.y+c.h/2)+'" font-size="'+fs+'" font-weight="700" text-anchor="middle" dominant-baseline="central">'+q.tag+'</text>')}
  P.push('<text x="'+(r.x+r.w/2)+'" y="'+(r.y-fs*1.6)+'" font-size="'+fs+'" text-anchor="middle">'+m2(r.w)+' م</text><text font-size="'+fs+'" text-anchor="middle" transform="translate('+(r.x-fs*1.6)+' '+(r.y+r.h/2)+') rotate(-90)">'+m2(r.h)+' م</text>');
  const svg='<svg viewBox="'+(r.x-pad-fs*2)+' '+(r.y-pad-fs*2)+' '+(r.w+2*pad+fs*3)+' '+(r.h+2*pad+fs*3)+'" style="max-height:420px" role="img">'+P.join('')+'</svg>';
  const reach=mine.find(q=>q.reach)?.reach||0;
  const edges=mine.filter(q=>q.reach).map(q=>{const c=clip(q);const side=q.axis==='x'?(c.x+c.w/2<r.x+r.w/2?'اليسار':'اليمين'):(c.y+c.h/2<r.y+r.h/2?'جهة الشارع':'الجهة الخلفية');return ['علوي من جدار '+side,L(m2(q.reach))+' م من وجه الجدار']});
  const fulls=[...new Set(mine.filter(q=>q.full||q.cant).map(q=>q.axis==='x'?'العرضي':'الطولي'))];
  return '<h4>سقف '+esc(name)+' • الطابق '+FL[i]+'</h4><p>'+L(m2(r.w)+' × '+m2(r.h))+' م • سمك السقف '+M.a.roofH/10+' سم</p><p><b>مسقط الحديد العلوي لهذه الغرفة</b></p>'+svg+key([[v('cx'),'علوي عرضي'],[v('cy'),'علوي طولي'],[v('hot'),'إضافي موضعي']])+
   '<p><b>مجسّم السقف عند المسند</b></p>'+slab3d(M,reach)+slabKey(M)+
   info([['الشبكة السفلية • كامل الغرفة',L('Ø'+g.bar+' @ '+g.pitch+' mm')+' بالاتجاهين'],
    ...(g.top?[['الحديد العلوي فوق الجدران',L('Ø'+g.top.bar+' @ '+g.top.pitch+' mm')],...edges,...(fulls.length?[['علوي مستمر على كامل الغرفة','الاتجاه '+fulls.join(' و')]]:[]),['قضبان الربط تحت العلوي',L('Ø'+g.top.bar+' @ '+g.top.tie+' mm')]]:[['الشبكة العلوية • كامل الغرفة',L('Ø'+g.bar+' @ '+g.pitch+' mm')+' بالاتجاهين']]),
    ...local.map(q=>['إضافي موضعي '+q.tag+' • '+(q.face==='top'?'علوي':'سفلي'),L('Ø'+q.bar+' @ '+q.pitch+' mm')+' '+(q.axis==='x'?'عرضي':'طولي')+' بطول '+m2(q.axis==='x'?q.w:q.h)+' م']),
    ['الغطاء الخرساني',M.c.cover+' مم'],['وصلة التراكب',M.ld.splice+' مم'],['طول التثبيت داخل الرباط',M.ld.ldh+' مم بخطاف قياسي']]);
 }
 return '';
}
// ---------------------------------------------------------------- app panel
function mount(host,plan,a,zoom){
 if(!document.getElementById('style210')){const st=document.createElement('style');st.id='style210';st.textContent=CSS;document.head.appendChild(st)}
 const M=model(plan,a);
 let layer='foot',floor=0;
 host.className='shop210';
 host.innerHTML='<h3>مخططات التنفيذ • اختر العنصر من المخطط</h3><div class="bar210">'+[['key','المحاور والرموز'],['foot','الأسس'],['beam','الرباطات'],['bottom','السقف • سفلي'],['top','السقف • علوي']].map(([k,t])=>'<button type="button" data-layer="'+k+'">'+t+'</button>').join('')+'</div>'+
  (M.floors.length>1?'<label id="floor210wrap">الطابق<select id="floor210">'+M.floors.map((f,i)=>'<option value="'+i+'">'+FL[i]+'</option>').join('')+'</select></label>':'')+
  '<div id="plan210"></div><div id="key210"></div><div id="detail210"><p>اضغط على أي جدار أو رباط أو غرفة أو منطقة في المخطط لعرض تفاصيل تسليحه وأبعاده.</p></div>'+
  '<h3>ملف مخططات الشوب درونك</h3>'+(M.ready?'<div class="bar210 noprint"><button type="button" class="hot" id="open210">عرض الملف الكامل</button><button type="button" id="print210">طباعة أو حفظ PDF</button><button type="button" id="save210">تنزيل الملف</button></div><div id="doc210"></div>':
   '<p class="warn177">لا يصدر ملف التنفيذ قبل تحقق كل الفحوص • '+M.missing.map(esc).join(' • ')+'. عالجها من نتائج التصميم ثم أعد الحساب.</p>');
 const $=q=>host.querySelector(q);
 const draw=()=>{
  host.querySelectorAll('[data-layer]').forEach(b=>b.classList.toggle('on',b.dataset.layer===layer));
  const wrap=$('#floor210wrap');if(wrap)wrap.hidden=layer==='foot';
  const i=layer==='foot'?0:floor;
  let svg='',k='';
  if(layer==='key'){svg=keyPlan(M,i,true);k='<p>كل جدار يحمل رمزاً يبدأ بحرف ج. الرمز نفسه يظهر في جدول الجدران مع رمز أساسه ورباطه.</p>'}
  else if(layer==='foot'){svg=footPlan(M,true);k=key(FOOTKEY)+footTable(M)}
  else if(layer==='beam'){svg=beamPlan(M,i,true);k=key(BEAMKEY)+beamTable(M)}
  else if(M.grid){svg=slabPlan(M,i,layer,true);k=key(BARKEY)+slabText(M)+localTable(M,i,layer)}
  else svg='<p class="warn177">لم تتحقق شبكة للسقف.</p>';
  $('#plan210').innerHTML='<div class="zoom198">'+svg+'</div>';$('#key210').innerHTML=k;
  if(zoom)zoom($('#plan210'));
  host.querySelectorAll('#plan210 [data-pick]').forEach(el=>el.addEventListener('click',()=>{
   host.querySelectorAll('#plan210 .sel').forEach(x=>x.classList.remove('sel'));
   if(el.tagName==='path'||el.tagName==='rect')el.classList.add('sel');
   const box=$('#detail210');box.innerHTML=detail(M,el.dataset.pick)||'<p>لا تفاصيل لهذا العنصر.</p>';
   box.innerHTML=box.innerHTML.replace(/<svg viewBox/g,'<div class="zoom198"><svg viewBox').replace(/<\/svg>/g,'</svg></div>');
   if(zoom)zoom(box);
   box.scrollIntoView({block:'start',behavior:'smooth'});
  }));
 };
 host.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{layer=b.dataset.layer;draw()});
 const fsel=$('#floor210');if(fsel)fsel.onchange=()=>{floor=+fsel.value;draw()};
 draw();
 if(M.ready){
  const show=()=>{const d=$('#doc210');if(!d.innerHTML)d.innerHTML=document210(M);return d};
  $('#open210').onclick=()=>show().scrollIntoView({block:'start'});
  $('#print210').onclick=()=>{show();host.classList.add('print');const done=()=>{host.classList.remove('print');window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);if(typeof window.print==='function')window.print();else alert('الطباعة غير متاحة في هذا الجهاز. استعمل «تنزيل الملف» وافتحه من المتصفح.')};
  $('#save210').onclick=async()=>{
   const blob=new Blob([standalone(M)],{type:'text/html'}),name='dar-iraq-shop-drawings.html';
   try{if(typeof root.exportFile==='function')await root.exportFile(blob,name);else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}}catch(e){alert(e.message)}
  };
 }
 return M;
}
const api={model,keyPlan,footPlan,beamPlan,slabPlan,foot3d,beam3d,slab3d,strap3d,slabKey,detail,document:document210,standalone,mount,CSS};
if(node)module.exports=api;else root.Shop210=api;
})(globalThis);

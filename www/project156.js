// V166 • centimetres. Single scene catalog shared by screen, SVG and PDF.
(function(root){
'use strict';
const G=typeof module==='object'?require('./facade-geometry'):root.HouseFacadeGeometry;
const parts=g=>[...(g.decorativeProjections||[]),...(g.balconyParts||[])];
const esc=x=>String(x).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';'),n=x=>String(Math.round(x*100)/100);
const blue='#124861',green='#007868',orange='#ae4a15',ink='#183642';
function bounds(e){const v=G.triangles(e);if(!v.length)throw Error('تعذر قياس '+e.id);return [0,1,2].map(i=>[Math.min(...v.map(p=>p[i])),Math.max(...v.map(p=>p[i]))])}
function code(i){let a='';for(i++;i;i=Math.floor((i-1)/26))a=String.fromCharCode(65+(i-1)%26)+a;return a}
function datum(g,a,index,site,roof){
 const H=g.floorHeight||324;
   const level=g.levels[index],mid=a.x+a.w/2;
   const gap=r=>Math.max(0,r.x-mid,mid-r.x-r.w);
   const nearest=rows=>[...(rows||[])].sort((u,v)=>gap(u)-gap(v)||Math.abs(u.y-a.y)-Math.abs(v.y-a.y))[0];
   const wall=nearest(level.strips),bal=nearest(level.balconies);
   const slab=(roof||index>0)&&!site,edge=slab&&!roof&&bal&&gap(bal)===0?bal:wall;
   const ref=site||!edge?0:edge.y;
   const fromLand=site||slab||!wall||a.x<wall.x-.01||a.x+a.w>wall.x+wall.w+.01;
   return {name:site?'حد الشارع':roof?'صبّة السطح':slab?(edge===bal?'صبّة الشرفة':'الصبّة عند الجدار'):'جدار '+(wall?.name||wall?.kind||'أمامي'),fromLand,x:a.x-(fromLand?0:wall.x),z:a.z-(site?0:roof?g.levels.length*H:level.z),out:ref-a.y,slab,site,ref};
}
function spans(g,a,site){
 const rows=[],H=g.floorHeight||324,N=g.levels.length,roofZ=N*H;
 for(let i=0;i<=N;i++){
  const roof=i===N,base=roof?roofZ:g.levels[i].z,
   end=roof?Infinity:g.levels[i+1]?.z??roofZ,
   lo=Math.max(base,a.z),hi=Math.min(end,a.z+a.h);
  if(hi<=lo+.00001)continue;
  rows.push({i,base,lo,hi,height:hi-lo,start:lo-base,end:hi-base,...datum(g,a,Math.min(i,N-1),site,roof)})
 }
 if(!rows.length||a.name==='بلاطة شرفة')return [{i:a.l,base:g.levels[a.l].z,lo:a.z,hi:a.z+a.h,height:a.h,start:a.datum.z,end:a.datum.z+a.h,...a.datum}];
 return rows
}
function walls175(f,H,d){
 const walls=[];
 for(const r of [...(f.strips||[])].sort((a,b)=>a.x-b.x)){
  const prev=walls.at(-1),depth=r.thickness||d||0,h=r.height||H;
  if(prev&&Math.abs(prev.x+prev.w-r.x)<.001&&prev.y===r.y&&prev.d===depth&&prev.h===h){
   prev.w=r.x+r.w-prev.x;prev.keys178.push(r.unit178);if(JSON.stringify(prev.coat178)!==JSON.stringify(r.coat178))prev.mixed178=true;
   if(r.name&&!prev.names.includes(r.name))prev.names.push(r.name)
  }else walls.push({keys178:[r.unit178],coat178:r.coat178,core178:r.unit178?25:null,x:r.x,y:r.y,z:f.z,w:r.w,h,d:depth,openings:[],names:r.name?[r.name]:[],room:r.room})
 }
 for(const o of f.openings||[]){
  const options=walls.filter(w=>o.x>=w.x-.01&&o.x+o.w<=w.x+w.w+.01&&o.z>=w.z-.01&&o.z+o.height<=w.z+w.h+.01);
  const wall=options.find(w=>w.y===o.y)||options.find(w=>o.room&&o.room===w.room&&Math.abs(o.y-w.y)<=w.d);
  if(wall)wall.openings.push({...o,offset:o.x-wall.x,sill:o.z-wall.z})
 }
 for(const w of walls){
  if(!w.openings.length)continue;
  w.openings.sort((a,b)=>a.x-b.x);
  const xs=[...new Set([w.x,w.x+w.w,...w.openings.flatMap(o=>[o.x,o.x+o.w])])].sort((a,b)=>a-b);
  const solids=[];
  for(let i=1;i<xs.length;i++){
   const x=xs[i-1],end=xs[i];let z=w.z;
   const fill=Z=>{if(Z>z+.001)solids.push({x,y:w.y,z,w:end-x,d:w.d,h:Z-z})};
   for(const o of w.openings.filter(o=>o.x<end&&o.x+o.w>x).sort((a,b)=>a.z-b.z)){fill(o.z);z=Math.max(z,o.z+o.height)}
   fill(w.z+w.h)
  }
  if(solids.length){w.sections175=solids;w.shape='assembly'}
 }
 return walls
}
function openings175(a,x,y,W,H,size=16){
 return (a.openings||[]).map(o=>{
   const l=x+W*o.offset/a.w,t=y+H*(1-(o.sill+o.height)/a.h),w=W*o.w/a.w,h=H*o.height/a.h;
   const col=o.kind==='door'?'#8b4519':'#135677';
   const label=n(o.w)+' × '+n(o.height),rot=h>w,fs=Math.min(size,Math.max(7,(rot?h:w)/(label.length*.55)));
   return rect(l,t,w,h,o.kind==='door'?'#fff1dac9':'#e1f8ffce',col,1.6)+'<g transform="translate('+(l+w/2)+' '+(t+h/2)+') rotate('+(rot?-90:0)+')" font-weight="bold" stroke="white" paint-order="stroke" stroke-width="3">'+text(0,fs*.32,label,fs,col)+'</g>'
 }).join('')
}
// Front planes are measured in model cm from the street. Back depth, level,
// finish and the source used by boolean operations never split a plane.
function connected178(rows){
 const todo=new Set(rows),out=[];
 for(const seed of todo){
  const group=[seed];todo.delete(seed);
  for(const a of group)for(const b of todo){
   if([a,b].some(t=>t.e.angle177||t.e.shape&&!['box','assembly'].includes(t.e.shape)))continue;
   const dx=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
   const dz=Math.min(a.z+a.h,b.z+b.h)-Math.max(a.z,b.z);
   if(Math.min(dx,dz)>=-1e-6&&Math.max(dx,dz)>1e-6){todo.delete(b);group.push(b)}
  }
  out.push(group)
 }
 return out
}
function description178(a){
 const e=a.source178,c=e.coat178;
 if(e.lateral178)return 'سمك الجدار 25 سم • طول الرجعة '+n(a.d)+' سم';
 if(e.plate178||a.name==='بلاطة شرفة')return 'سمك البلاطة '+n(a.h)+' سم • الامتداد '+n(a.d)+' سم';
 if(!c)return 'العمق '+n(a.d)+' سم';
 if(a.mixed178)return 'جدار 25 سم • إكساءات مختلفة حسب الجزء';
 return 'جدار 25 + إكساء '+n(c.mm/10)+' + تثبيت وتهيئة '+n(c.fix/10)+' = '+n(25+(c.mm+c.fix)/10)+' سم'
}
function planes176(rows,g){
 const planes=new Map();
 // A rear boolean remnant sharing its entire face with the block in
 // front is internal thickness, not another facade elevation.
 const origins=new Map();
 for(const a of rows)if(a.e.origin175){
  if(!origins.has(a.e.origin175))origins.set(a.e.origin175,[]);
  origins.get(a.e.origin175).push(a)
 }
 for(const group of origins.values()){
  for(const a of group.sort((u,v)=>u.y-v.y)){
   const front=group.find(b=>b.y<a.y&&b.y+b.d>=a.y-.0001&&b.x<=a.x&&b.x+b.w>=a.x+a.w&&b.z<=a.z&&b.z+b.h>=a.z+a.h);
   if(front){
    front.e={...front.e,shape:'assembly',sections175:[...(front.e.sections175||[front.e]),a.e]};
    front.d=Math.max(front.d,a.y+a.d-front.y);
    front.variable=true;
    a.internal=true
   }
  }
 }
 for(const a of rows){
  if(a.internal)continue;
  const site=/سور|بوابة/.test(a.name)||/fence|gate|pier/.test(a.e.kind||'');
  const key=(site?'site':'house')+Math.round(a.y*1e5)+':'+(a.e.unit178||a.e.kind||a.name);
  if(!planes.has(key))planes.set(key,[]);
  planes.get(key).push(a)
 }
 return [...planes.values()].flatMap(connected178).map((group,i)=>{
  const walls=group.filter(t=>t.name==='جدار'),first=walls[0]||group[0];
  const a={...first,code:code(i)},sections=group.flatMap(t=>t.e.sections175||[t.e]);
  if(group.length>1){
   for(const [p,s] of [['x','w'],['y','d'],['z','h']]){
    a[p]=Math.min(...group.map(t=>t[p]));
    a[s]=Math.max(...group.map(t=>t[p]+t[s]))-a[p]
   }
   a.e={shape:'assembly',sections175:sections,x:a.x,y:a.y,z:a.z,w:a.w,h:a.h,d:a.d,kind:first.e.kind};
   a.l=Math.min(...group.map(t=>t.l));
   a.base=group.some(t=>t.base);
   if(!walls.length&&!/سور|بوابة/.test(first.name))a.name='وجه الواجهة';
   a.variable=group.some(t=>t.variable)||sections.some(e=>Math.abs(e.d-a.d)>.001);
  }
  a.source178=first.e;
  a.keys178=[...new Set(group.flatMap(t=>t.e.keys178||[t.e.unit178]).filter(Boolean))];
  a.mixed178=group.some(t=>t.e.mixed178||JSON.stringify(t.e.coat178)!==JSON.stringify(first.e.coat178));
  if(first.e.title178)a.name=first.e.title178;
  a.room=[...new Set(walls.map(t=>t.room).filter(Boolean))].join(' / ');
  a.openings=walls.flatMap(t=>t.openings.map(o=>({...o,offset:o.x-a.x,sill:o.z-a.z,level:t.l,localSill:o.z-t.z}))).sort((u,v)=>u.z-v.z||u.x-v.x);
  a.slabs=[...g.levels.map(f=>f.z),g.levels.length*(g.floorHeight||324)].filter(z=>z>=a.z-.001&&z<=a.z+a.h+.001);
  a.tiles=group.map(t=>({x:t.x,z:t.z,w:t.w,h:t.h}));
  a.detail=!!(walls.length||group.length>1||a.slabs.some(z=>z>a.z&&z<a.z+a.h));
  if(sections.every(e=>!e.angle177&&(!e.shape||e.shape==='box'))){
   a.edges=outline176(sections);
   a.runs=outline176(group).filter(([x,z,X,Z])=>!(x===X&&Z-z===a.h||z===Z&&X-x===a.w));
  }
  return a
 })
}
// Sweep in both directions. Only transitions between solid and void survive.
function outline176(boxes){
 const result=[];
 for(const vertical of [false,true]){
  const [p,s,q,t]=vertical?['x','w','z','h']:['z','h','x','w'];
  const coords=[...new Set(boxes.flatMap(e=>[e[p],e[p]+e[s]]))];
  for(const c of coords){
   const events=new Map();
   for(const e of boxes){
    if(e[p]>c||e[p]+e[s]<c)continue;
    for(const sign of [1,-1]){
     const v=e[q]+(sign<0?e[t]:0),r=events.get(v)||[0,0];
     if(e[p]<c)r[0]+=sign;
     if(e[p]+e[s]>c)r[1]+=sign;
     events.set(v,r)
    }
   }
   let left=0,right=0,start,side=0;
   for(const [v,[l,r]] of [...events].sort((a,b)=>a[0]-b[0])){
    left+=l;right+=r;
    const next=Number(left>0)-Number(right>0);
    if(side===next)continue;
    if(side)result.push(vertical?[c,start,c,v]:[start,c,v,c]);
    start=v;side=next
   }
  }
 }
 return result
}
function levels176(a,x,y,w,h,labels=false){
 return (a.slabs||[]).map(z=>{
  const Y=y+h*(1-(z-a.z)/a.h);
  return line(x-6,Y,x+w+6,Y,green,1.7,'8 5')+(labels?text(x-10,Y+5,n(z),15,green,'end'):'')
 }).join('')
}
function wall175(a){
 const k=Math.min(390/a.w,418/a.h),w=a.w*k,h=a.h*k,x=276-w/2,y=264-h/2;
 let b=text(265,29,a.code+'   •   '+n(a.w)+' × '+n(a.h)+' سم',24,blue)+shape(a,false,x,y,w,h,'#d1e2df',blue)+levels176(a,x,y,w,h,true)+openings175(a,x,y,w,h,21);
 b+=dim(x,y+h+37,x+w,y+h+37,n(a.w),blue)+dim(x+w+36,y+h,x+w+36,y,n(a.h),blue);
 const occupied=[];
 for(const [u,v,U,V] of a.runs||[]){
  const vertical=u===U,len=vertical?V-v:U-u;
  const X=x+((u+U)/2-a.x)*k+(vertical?(u===a.x?11:u===a.x+a.w?-11:0):0),Y=y+h-((v+V)/2-a.z)*k+(vertical?0:v===a.z?-11:v===a.z+a.h?11:0);
  if(a.runs.length>20||len*k<26||occupied.some(([xx,yy])=>Math.abs(xx-X)<34&&Math.abs(yy-Y)<24))continue;
  occupied.push([X,Y]);
  b+='<g transform="translate('+X+' '+Y+') rotate('+(vertical?-90:0)+')" stroke="white" stroke-width="4" paint-order="stroke">'+text(0,5,n(len),15,orange)+'</g>'
 }
 a.openings.forEach((o,i)=>{
   const type=o.kind==='door'?'باب':'شباك';
   b+=text(265,548+32*i,type+' '+n(o.w)+' × '+n(o.height)+'   •   من اليسار '+n(o.offset)+'   •   عن أرضية طابق '+o.level+' بمقدار '+n(o.localSill),17,ink);
 });
 return b
}
function pages175(g,photo=null){
 if(g.front178)return sheets(g,photo);
 const c=catalog(g,photo),pages=sheets(g,photo);
 for(const a of c.list.filter(t=>t.openings?.length||t.runs?.length&&t.runs.length<=20)){
  const h=572+a.openings.length*32,k=Math.min(1.62,870/h);
  pages.push({id:'wall-'+a.code,level:a.l,title:a.code,get svg(){return svg(1800,1100,text(900,63,a.name+' '+a.room+'  •  '+a.code+'  •  الأبعاد بالسم',33,ink)+location(c,a,45,120,810,820,32)+'<g transform="translate(900 130) scale('+k+')">'+wall175(a)+'</g>')}})
 }
 return pages
}
function catalog(g,photo=null){
 let list=[],H=g.floorHeight||324;
 function add(e,name,l,base=false){
   const b=base?[[e.x,e.x+e.w],[e.y,e.y+e.d],[e.z,e.z+e.h]]:bounds(e);
   if(!b.flat().every(Number.isFinite))throw Error('أبعاد غير صالحة '+(e.id||name));
   const [x,y,z]=b.map(k=>k[0]),[w,d,h]=b.map(k=>k[1]-k[0]);
   list.push({e,name,l:Math.min(g.levels.length-1,Math.max(0,l??Math.floor((z+.01)/H))),base,x,y,z,w,d,h,code:code(list.length)})
 }
 for(const f of g.levels){
   for(const wall of walls175(f,H,g.fence?.thickness)){
    add(wall,'جدار',f.index,true);
    list.at(-1).openings=wall.openings;
    list.at(-1).room=wall.names.join(' / ')
   }
   for(const b of f.balconies||[])add({...b,z:f.z-b.slab,d:b.h,h:b.slab},'بلاطة شرفة',f.index,true)
 }
 for(const a of g.fence?.walls||[])add({...a,y:a.y||0,z:0,h:a.height||g.fence.height,d:a.h||g.fence.thickness},'سور',0,true);
 for(const a of g.fence?.gates||[])add({...a,y:a.y||0,z:0,h:a.height||g.fence.height,d:g.fence.thickness},'فتحة بوابة',0,true);
 for(const e of parts(g)){
   if(e.aux178||/plant$|foliage|tree$/.test(e.kind||''))continue;
   const k=e.kind||e.type||'',name=/guard|rail/.test(k)?'درابزين':/gate/.test(k)?'بوابة':/led|lamp|light/.test(k)?'إنارة':/fin|batten|slat|flute/.test(k)?'شريحة':/frame|ribbon|curve/.test(k)?'إطار':/planter/.test(k)?'حوض':/clad|panel|lining/.test(k)?'كسوة':'قطعة';
   add(e,name,e.level)
 }
 list=planes176(list,g);
 for(const a of list){
   const site=/سور|بوابة/.test(a.name)||/fence|gate|pier/.test(a.e.kind||'');
   if(!site)a.l=Math.min(g.levels.length-1,Math.max(a.l,Math.floor((a.z+.01)/H)));
   const roof=!site&&a.z>=g.levels.length*H-.01;
   a.datum=datum(g,a,a.l,site,roof);
   a.spans=spans(g,a,site);
 }
 return {g,photo,list,top:Math.max(H*g.levels.length,...list.map(a=>a.z+a.h)),W:g.width};
}
const text=(x,y,t,size=21,col=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" font-size="'+size+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';
const line=(x,y,X,Y,col=blue,w=1.6,dash='')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
const rect=(x,y,w,h,c,s='none',sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
const svg=(w,h,b)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" direction="ltr" font-family="Arial,DejaVu Sans,sans-serif">'+rect(0,0,w,h,'#fff')+b+'</svg>';
function dim(x,y,X,Y,t,col){
 const vertical=x===X,len=vertical?Math.abs(Y-y):Math.abs(X-x);
 return '<g transform="translate('+x+' '+y+') rotate('+(vertical?-90:0)+')">'+line(0,0,len,0,col,1.8)+[0,len].map(a=>line(a-5,6,a+5,-6,col,2.3)).join('')+text(len/2,-9,t,22,col)+'</g>'
}
// Orthographic silhouettes. Union of consistent-winding projected triangles preserves voids and real curves.
function shape(a,top,x,y,w,h,color,stroke){
 const {e}=a;
 if(!top&&a.edges?.length&&a.w&&a.h){
  const path=a.edges.map(([u,v,U,V])=>'M'+n(x+w*(u-a.x)/a.w)+' '+n(y+h*(1-(v-a.z)/a.h))+'L'+n(x+w*(U-a.x)/a.w)+' '+n(y+h*(1-(V-a.z)/a.h))).join('');
  const tiles=(e.sections175||[e]).map(t=>'M'+n(x+w*(t.x-a.x)/a.w)+' '+n(y+h*(1-(t.z+t.h-a.z)/a.h))+'h'+n(w*t.w/a.w)+'v'+n(h*t.h/a.h)+'h-'+n(w*t.w/a.w)+'Z').join('');
  return '<path d="'+tiles+'" fill="'+color+'"/><path d="'+path+'" fill="none" stroke="'+stroke+'" stroke-width="2"/>'
 }
 if(!e.angle177&&((a.base&&!e.sections175)||!e.shape||e.shape==='box'))return rect(x,y,w,h,color,stroke,1.6);
 const verts=G.triangles(e),pt=p=>[x+w*(p[0]-a.x)/(a.w||1),y+h*(1-(top?(p[1]-a.y)/(a.d||1):(p[2]-a.z)/(a.h||1)))];
 let path='';
 for(let i=0;i<verts.length;i+=3){let [A,B,C]=verts.slice(i,i+3).map(pt),s=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(Math.abs(s)<.00001)continue;if(s<0)[B,C]=[C,B];path+='M'+[A,B,C].map(q=>q.map(n).join(' ')).join('L')+'Z'}
 return '<path d="'+path+'" fill="'+color+'"/>'
}
function label167(cx,cy,w,h,label,color,size=21){
 const rot=h>w*1.35&&h>label.length*size*.58;
 const fs=Math.min(size,Math.max(size>30?32:15,Math.max(w,rot?h:0)/(label.length*.6)));
 return '<g pointer-events="none" transform="translate('+cx+' '+cy+') rotate('+(rot?-90:0)+')" font-weight="700" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" paint-order="stroke">'+text(0,fs*.34,label,fs,color)+'</g>'
}
// The render supplies pixels only. Coordinates below are fractions of the original image.
function photoFrame(c,x,y,w,h,full=false){
 const p=c.photo,b=p.bounds,ar=p.aspect;
 const margin=.035,L=full?0:Math.max(0,b[0]-margin),T=full?0:Math.max(0,b[1]-margin);
 const R=full?1:Math.min(1,b[2]+margin),B=full?1:Math.min(1,b[3]+margin);
 const H=Math.min(w/((R-L)*ar),h/(B-T)),W=H*ar;
 const X=x+(w-W*(R-L))/2-L*W,Y=y+(h-H*(B-T))/2-T*H;
 const pt=(u,v)=>[X+W*u,Y+H*v];
 const pos=a=>{
  const r=p.pieces[a.code]||[b[0]+a.x/c.W*(b[2]-b[0]),b[3]-(a.z+a.h)/c.top*(b[3]-b[1]),b[0]+(a.x+a.w)/c.W*(b[2]-b[0]),b[3]-a.z/c.top*(b[3]-b[1])];
  return [...pt(r[0],r[1]),Math.max(1,W*(r[2]-r[0])),Math.max(1,H*(r[3]-r[1]))]
 };
 const image='<svg x="'+(X+L*W)+'" y="'+(Y+T*H)+'" width="'+(R-L)*W+'" height="'+(B-T)*H+'" overflow="hidden"><image href="'+(full?p.src:p.small)+'" x="'+(-L*W)+'" y="'+(-T*H)+'" width="'+W+'" height="'+H+'"/></svg>';
 return {image,pos,pt,X,Y,W,H}
}
function photoLabel(c,a,f,size){
 const [x,y,w,h]=f.pos(a),label=n(a.w)+' × '+n(a.h);
 const cx=Math.max(f.X+size*2,Math.min(f.X+f.W-size*2,x+w/2));
 return '<g data-letter="'+a.code+'" data-in-place="'+a.code+'">'+shape(a,false,x,y,w,h,'#ffae4e55','#ffad35')+levels176(a,x,y,w,h)+label167(cx,y+h/2,w,h,label,'#502200',size)+'</g>'
}
function photoOverview(c,items,active){
 const f=photoFrame(c,96,55,948,670,true),b=c.photo.bounds,[l,t]=f.pt(b[0],b[1]),[r,d]=f.pt(b[2],b[3]);
 const left=f.X-72,width=f.W+144;
 let out=f.image+'<g stroke="#fff" stroke-width="4" paint-order="stroke">'+dim(l,39,r,39,n(c.W),blue)+dim(f.X-18,d,f.X-18,t,n(c.top),blue)+'</g>';
 for(const a of [...c.list].sort((a,b)=>b.w*b.h-a.w*a.h)){
  out+='<g data-letter="'+a.code+'">'+rect(...f.pos(a),'transparent')+'</g>'
 }
 const occupied=[];
 for(const a of [active,...items.filter(a=>a!==active)]){
   if(!a)continue;
   const [x,y,w,h]=f.pos(a);
   if(a!==active&&(w<145||h<38||occupied.some(b=>x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y)))continue;
   occupied.push({x,y,w,h});
   if(a!==active)out+=label167(x+w/2,y+h/2,w,h,n(a.w)+' × '+n(a.h),blue,23);
 }
 if(active)out+='<g pointer-events="none">'+photoLabel(c,active,f,34)+'</g>'+text(570,769,active.code+'    '+n(active.w)+' × '+n(active.h)+' × '+n(active.d)+' cm',29,orange);
 return svg(width,792,'<g transform="translate('+(-left)+' 0)">'+out+'</g>')
}
function location(c,a,x,y,w,h,size){
 if(!c.photo)return locator(c,null,x,y,w,h)+insitu(c,a,x,y,w,h,size);
 const f=photoFrame(c,x,y,w,h);
 return f.image+photoLabel(c,a,f,size)
}
function insitu(c,a,x,y,w,h,size){
 let k=Math.min(w/c.W,h/c.top),px=x+(w-c.W*k)/2+a.x*k,py=y+(h+c.top*k)/2-(a.z+a.h)*k,pw=Math.max(2,a.w*k),ph=Math.max(2,a.h*k);
 let label=n(a.w)+' × '+n(a.h),pad=size*label.length*.32;
 let cx=px+pw/2,cy=py+ph/2;
 const tiny=pw<pad*1.7&&ph<pad*1.7;
 let tx=tiny?Math.max(x+pad,Math.min(x+w-pad,cx)):cx;
 return '<g data-letter="'+a.code+'" data-in-place="'+a.code+'">'+shape(a,false,px,py,pw,ph,'#ffac58','#a44c15')+label167(tx,cy,pw,ph,label,'#572706',size)+'</g>'
}
function section(a){
 const r=a.datum,lo=Math.min(0,-r.out),hi=Math.max(0,a.d-r.out),k=320/Math.max(hi-lo,1),ref=208-(hi+lo)*k/2,x=ref-r.out*k;
 return text(208,25,'مقطع جانبي • الشارع يساراً',20,blue)+rect(ref,48,14,120,'#cad6d6')+line(ref,39,ref,179,orange,2,'6 4')+rect(x,85,Math.max(1,a.d*k),43,'#599c92')+dim(x,77,x+a.d*k,77,n(a.d),green)+text(208,158,(r.out<0?'تراجع ':'بروز ')+n(Math.abs(r.out)),19,orange)+text(208,204,r.name,20,ink)+text(208,236,(r.slab?'عن سطح الصبّة ':'عن الأرضي ')+n(r.z),19,orange)+text(208,268,(r.fromLand?'من يسار الأرض ':'من يسار الجدار ')+n(r.x),19,orange);
}
function view(a,top){
 const h=top?a.d:a.h,k=Math.min(312/Math.max(.1,a.w),152/Math.max(.1,h)),W=Math.max(2,a.w*k),H=Math.max(2,h*k);
 const x=285-W/2,y=172-H/2,X=x+W,Y=y+H,c=top?green:blue;
 // Orange offset dimensions have a break mark. The component is drawn to its own scale.
 let out=text(280,30,a.code+'   '+(top?'مسقط علوي':'واجهة أمامية'),23,c);
 out+=shape(a,top,x,y,W,H,top?'#5bb7a9':'#83b3d0',c);
 if(!top)out+=levels176(a,x,y,W,H);
 if(!top&&a.openings?.length)out+=openings175(a,x,y,W,H);else out+=label167(x+W/2,y+H/2,W,H,n(a.w)+' × '+n(h),c,21);
 out+=line(x,y,x,64,c,1)+line(X,y,X,64,c,1)+dim(x,70,X,70,n(a.w),c);
 out+=line(X,y,496,y,c,1)+line(X,Y,496,Y,c,1)+dim(489,Y,489,y,n(h),c);
 out+=line(77,275,77,315,orange,2)+line(x,Y,x,310,orange,1,'4 3')+dim(77,301,x,301,n(a.datum.x),orange)+text(80,332,a.datum.fromLand?'يسار الأرض':'يسار الجدار',17,orange,'start');
 out+=line(17,319,83,319,orange,1.5)+line(54,Y,x,Y,orange,1,'4 3')+dim(54,319,54,Y,n(top?a.datum.out:a.datum.z),orange);
 if(top)out+=text(314,272,(a.name.startsWith('فتحة')?'عمق الفتحة  ':'السُمك / العمق  ')+n(a.d),18,green);
 out+=text(315,329,top?'بروز (+) أو تراجع (−)':a.datum.slab?'سطح الصبّة':'منسوب الأرضي',18,orange);
 return out
}
function locator(c,a,x,y,w,h,click=false){
 const k=Math.min(w/c.W,h/c.top),X=x+(w-c.W*k)/2,Y=y+(h+c.top*k)/2;
 const box=(t,hi)=>{let px=X+t.x*k,py=Y-(t.z+t.h)*k,pw=Math.max(1,t.w*k),ph=Math.max(1,t.h*k);
 return '<g data-letter="'+t.code+'">'+shape(t,false,px,py,pw,ph,hi?'#f49346':t.name.startsWith('فتحة')?'#91a9b9':t.base?'#ecf1f4':'#c7d6db',hi?'#a13b09':'#879ca3',hi?2:.55)+'</g>'};
 const key=[x,y,w,h].join(',');
 const locators=c.locators||(c.locators=new Map());
 let body=locators.get(key);
 if(!body){
 body=c.list.filter(t=>t.base).map(t=>box(t,false)).join('');
 body+=c.list.filter(t=>!t.base).sort((a,b)=>b.y-a.y).map(t=>box(t,false)).join('');
 locators.set(key,body);
 }
 if(a){let cx=X+(a.x+a.w/2)*k,cy=Y-(a.z+a.h/2)*k;body+=box(a,true)+line(cx,cy,x+w+17,cy,orange,2)+text(x+w+23,cy+7,a.code,20,orange,'start')}
 return body+line(X,Y,X+c.W*k,Y,ink,2);
}
function iso167(a,bare=false){
 const e=a.base&&!a.e.sections175?{x:a.x,y:a.y,z:a.z,w:a.w,d:a.d,h:a.h}:a.e;
 const v=G.triangles(e),faces=[];
 const k=Math.min(230/Math.max(1,a.w+.54*a.d),186/Math.max(1,a.h+.36*a.d));
 const ox=152-(a.w+.54*a.d)*k/2,oy=153+(a.h+.36*a.d)*k/2;
 const pt=([x,y,z])=>[ox+(x-a.x+.54*(y-a.y))*k,oy-(z-a.z+.36*(y-a.y))*k];
 if(!e.shape||e.shape==='box'){
  const poly=(color,points)=>faces.push({order:0,tag:'<polygon fill="'+color+'" points="'+points.map(([x,y,z])=>pt([a.x+x*a.w,a.y+y*a.d,a.z+z*a.h]).map(n).join(',')).join(' ')+'"/>'});
  poly('#95bdcf',[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]);
  poly('#31596c',[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]);
  poly('#4ca899',[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]);
 }else for(let j=0;j<v.length;j+=3){
   let tri=v.slice(j,j+3),[p,q,r]=tri.map(pt);
   if(Math.abs((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))<.0001)continue;
   let color=tri.every(t=>t[1]===tri[0][1])?'#95bdcf':tri.every(t=>t[2]===tri[0][2])?'#4ca899':'#31596c';
   let order=tri.reduce((s,t)=>s+t[1]-.54*t[0]-.36*t[2],0);
   faces.push({order,tag:'<polygon points="'+[p,q,r].map(t=>t.map(n).join(',')).join(' ')+'" fill="'+color+'" stroke="'+color+'" stroke-width=".55"/>'})
 }
 if(bare)return faces.sort((a,b)=>b.order-a.order).map(x=>x.tag).join('');
 let title=a.variable?'أقصى عمق':a.name.startsWith('فتحة')?'عمق الفتحة':'العمق';
 return text(152,29,a.code+'   منظور القطعة',22,ink)+faces.sort((a,b)=>b.order-a.order).map(x=>x.tag).join('')+
 label167(152,153,245,45,n(a.w)+' × '+n(a.h)+' × '+n(a.d),blue,21)+text(152,280,title+'  '+n(a.d)+' سم',21,green)+text(152,322,'عرض × ارتفاع × عمق',18,ink)
}
function strip(c,a){
 return '<g data-code="'+a.code+'">'+(a.e.sections175||[]).filter(e=>e.id).map(e=>'<title>'+esc(e.id)+' | '+a.code+'</title>').join('')+'<title>'+esc(a.e.id||a.name)+' | '+a.code+'</title>'+text(210,29,a.name+'   '+a.code,23,ink)+location(c,a,33,54,354,238,20)+text(210,316,a.datum.name+(a.datum.out<0?' • تراجع ':' • بروز ')+n(Math.abs(a.datum.out)),17,orange)+text(210,339,'الارتفاع الكلي '+n(a.h)+' سم',16,green)+
 '<g transform="translate(407 0)">'+iso167(a)+'</g><g transform="translate(720 0)">'+view(a,false)+'</g><g transform="translate(1256 0)">'+view(a,true)+'</g></g>'
}
const pair=(c,a)=>svg(1110,768,text(555,32,a.name+'   '+a.code+'   •   سم',26)+location(c,a,55,67,434,277,25)+text(272,379,'العرض × الارتفاع',23,orange)+'<g transform="translate(35 410) scale(1.13)">'+section(a)+'</g>'+line(535,48,535,741,'#d9e2e4')+'<g transform="translate(551 48)">'+view(a,false)+'</g><g transform="translate(551 415)">'+view(a,true)+'</g>');
function overview(c,items,active){
 if(c.photo)return photoOverview(c,items,active);
 const k=Math.min(860/c.W,670/c.top),X=570-c.W*k/2,Y=390+c.top*k/2;
 let out=locator(c,null,140,55,860,670,true)+dim(X,42,X+c.W*k,42,n(c.W),blue)+dim(129,Y,129,Y-c.top*k,n(c.top),blue);
 const occupied=[];
 for(let a of [active,...items.filter(a=>a!==active)]){
  if(!a)continue;
  let w=a.w*k,h=a.h*k,x=X+a.x*k,y=Y-(a.z+a.h)*k;
  if(a!==active&&(Math.max(w,h)<140||Math.min(w,h)<38||occupied.some(b=>x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y)))continue;
  occupied.push({x,y,w,h});
  if(a!==active)out+='<g data-letter="'+a.code+'">'+label167(x+w/2,y+h/2,w,h,n(a.w)+' × '+n(a.h),blue,24)+'</g>'
 }
 if(active){
  const r=active.datum,u=X+active.x*k,v=Y-active.z*k,x=u-r.x*k,y=v+r.z*k;
  out+='<g pointer-events="none" stroke="#fff" stroke-width="4" paint-order="stroke">'+line(X,y,X+c.W*k,y,orange,2,'10 6')+line(u,v,x,v,orange,3)+line(1050,y,1050,v,orange,3)+line(u,v,1050,v,orange,1,'5 6')+text(1050,(v+y)/2,n(r.z),28,orange)+text(Math.max(190,(u+x)/2),v+28,n(r.x),28,orange)+'</g>'
 }
 if(active)out+=insitu(c,active,140,55,860,670,43)+text(570,768,active.code+'    '+n(active.w)+' × '+n(active.h)+' × '+n(active.d)+' cm',29,orange);
 return svg(1140,792,out)
}
function sheets(g,photo=null){
 const c=catalog(g,photo),result=[];
 if(g.front178)return c.list.map(a=>({id:'face-'+a.code,title:a.name+' '+a.code,level:a.l,get svg(){
  const k=Math.min(1.55,850/(572+32*a.openings.length));
  return svg(1800,1100,text(900,55,a.name+' '+a.room+' • '+a.code+' • سم',32,ink)+location(c,a,45,120,810,820,32)+'<g transform="translate(910 105) scale('+k+')">'+wall175(a)+'</g>'+text(900,1040,description178(a),30,blue))
 }}));
 for(let i=0;i<c.list.length;i+=3){
   const arr=c.list.slice(i,i+3);
   function draw(){let b=text(1750,37,'دار العراق   /   أبعاد الواجهة بالسنتمتر',25,ink,'end')+text(36,36,'القياس من الصبّة أو الجدار • السالب تراجع في المسقط',21,orange,'start');
   for(let [j,a] of arr.entries())b+=line(24,54+346*j,1776,54+346*j,'#ccdade')+'<g transform="translate(0 '+(58+346*j)+')">'+strip(c,a)+'</g>';
   return svg(1800,1100,b)}
   result.push({id:'pieces-'+i,title:arr.map(t=>t.code).join(' · '),level:arr[0].l,get svg(){return draw()}})
 }
 return result
}
const api={description178,levels176,wall175,openings175,pages175,shape,view,iso167,section,sheets,parts,bounds,code,catalog,pair,overview};
if(typeof module==='object')module.exports=api;else root.DarProject156=root.HouseFacadeDims=api;
})(globalThis);

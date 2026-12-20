(function(root){
'use strict';
const F=typeof module==='object'?require('./fronts178'):root.Fronts178;
const names=['كلاسيك • عقد مركزي وتاج مرتفع','كلاسيك • عقد جانبي وإفريز مزخرف','نيو كلاسيك • أخاديد وبوابة مقوّسة','نيو كلاسيك • عقود متكررة','كلاسيك • رواق بأربعة أعمدة','نيو كلاسيك • محور رأسي وبوابة متموجة'];
function build(plan,v=0){
 const g=F.build(plan,'7452',1),W=g.width,H=g.floorHeight,N=g.levels.length,Z=H*N;
 const coat=F.layer(0,['e3d8c9','eadfcf','d5c9b9','eee6da','dfcfb9','ddcfbd'][v]),ivory='white__f4e9d6',iron=v===1?'gray__263c36':'gray__25272a';
 const P=g.balconyParts=[],ops=g.levels.flatMap(f=>f.openings),top=g.levels.at(-1),lights=[];
 const y0=Math.max(28,Math.min(180,...top.strips.filter(r=>r.w>75).map(r=>r.y-47),...top.balconies.map(b=>b.y-12)));
 const clear=(x,w,z,h)=>!ops.some(o=>o.x<x+w&&o.x+o.w>x&&o.z<z+h&&o.z+o.height>z);
 function box(key,name,x,y,z,w,d,h,material=ivory,flags={}){
  if(Math.min(w,h,d)<=.01)return;
  const e={id:'K'+P.length,kind:key,unit178:key,title178:name,x,y,z,w,d,h,level:Math.max(0,Math.min(N-1,Math.floor(z/H))),material,aux178:true,...flags};
  P.push(e);return e
 }
 function curve(id,label,c,y,z,r,rise,t,d,m,full=false){
  const points=Array.from({length:full?33:25},(_,i)=>{const a=Math.PI*i/(full?16:24);return [c+r*Math.cos(a),z+rise*Math.sin(a),y]});
  box(id,label,c-r-t/2,y,z-(full?rise:0)-t/2,2*r+t,d,(full?2:1)*rise+t,m,{shape:'ribbon',points,band:t,ribbonDepth:d})
 }
 function cornice(key,x,y,z,w,large=false){
  const k=large?1.35:1;
  for(const [s,h,d] of [[0,5,6],[5,9,9],[14,4,15],[18,5,12],[23,6,19]])
   box(key,'كورنيش متدرج',x-d*.35,y-d,z+s*k,w+d*.7,d+3,h*k);
  if(v===4||v===1)for(let i=7;i<w-5;i+=13)box(key,'أسنان الكورنيش',x+i,y-10,z-7,6,10,7)
 }
 function lamp(x,y,z){
  lights.push([x,y,z]);
  box('lantern','فانوس',x-6,y-6,z-21,12,8,42,iron);
  box('bulb','إنارة',x-4,y-9,z-16,8,3,32,'led')
 }
 function rail(key,x,y,z,w,h,arch=0){
  const count=Math.ceil(w/12);
  for(let j=0;j<=count;j++){
   const t=j/count,X=x+(w-2.5)*t,hh=h+arch*Math.sin(Math.PI*t);
   box(key,'حديد مشغول',X,y,z,2.5,4,hh,iron);
   if(j%2&&v!==2)curve(key,'حلية حديد',X,y-1,z+hh-18,8,8,1.6,3,iron,true)
  }
  for(const dz of [6,h-31,h-3])box(key,'حديد مشغول',x,y-1,z+dz,w,6,3,iron);
  if(arch)curve(key,'قوس البوابة',x+w/2,y,z+h,w/2,arch,5,5,iron)
 }
 function pilaster(key,x,y,w,height){
  box(key,'عمود مخدد',x,y,0,w,24,height,ivory,{aux178:false});
  for(let j=0;j<6;j++)box(key,'أخاديد',x+2+j*(w-6)/5,y-3,40,2.2,3,height-80);
  for(const [z,h,s] of [[0,22,5],[22,10,3],[32,6,2],[height-36,5,3],[height-31,14,5],[height-17,8,7],[height-9,9,10]])
   box(key,'تاج وقاعدة',x-s,y-s,z,w+2*s,24+s,h);
  if(v===4)for(let j=0;j<3;j++)curve(key,'وردة التاج',x+w*(j+.5)/3,y-10,height-24,w/7,6,3,4,ivory,true);
  lamp(x+w/2,y-4,168)
 }
 for(const f of g.levels){
  for(const r of f.strips)r.coat178={...coat};
  for(const b of f.balconies){
   const id='balustrade'+b.id;
   rail(id,b.x,b.y,f.z,b.w,b.parapet);
   for(const e of P.filter(t=>t.kind===id))e.balcony=b.id;
   box('bal'+b.id,'حافة الشرفة',b.x,b.y-6,f.z-31,b.w,16,31,ivory,{aux178:false});
   cornice('trim'+b.id,b.x,b.y-4,f.z-29,b.w)
  }
  for(const [i,o] of f.openings.entries()){
   const key='surround'+f.index+'-'+i,x=o.x,w=o.w,y=o.y-9,z=o.z,h=o.height;
   for(const s of [0,7]){
    for(const X of [x-s-5,x+w+s])if(X>=0&&X+5<=W&&clear(X,5,z,h))
     box(key,'برواز الفتحة',X,y+s*.4,z,5,10,h+s);
    box(key,'عتبة علوية',x-s-4,y+s*.4,z+h+s,w+8+2*s,10,5)
   }
   if(o.kind==='window'||o.glazed){
    for(const frac of [.34,.73])box('muntin'+key,'تقسيم الزجاج',x,y+12,z+h*frac,w,3,2.6,iron);
    if(f.index&&v!==3&&!f.balconies.some(b=>b.x<x+w&&b.x+b.w>x)){
     rail('juliet'+key,x-7,y-18,z-2,w+14,62);
     box(key,'جلسة الشباك',x-10,y-18,z-13,w+20,29,11)
    }
   }
  }
 }
 // Group a glazed door and its adjoining light under one continuous arched fan.
 const bays=[];
 for(const o of [...top.openings].sort((a,b)=>a.x-b.x)){
  const p=bays.at(-1);
  if(p&&p.room===o.room&&p.y===o.y&&o.x-p.x-p.w<16&&(p.glazed||o.glazed)){
   p.w=o.x+o.w-p.x;p.height=Math.max(o.height+o.z,p.z+p.height)-Math.min(o.z,p.z);p.z=Math.min(p.z,o.z)
  }else bays.push({...o})
 }
 const pos=v===1||v===2?.23:.5;
 const focus=[...bays].sort((a,b)=>Math.abs(a.x+a.w/2-W*pos)-Math.abs(b.x+b.w/2-W*pos))[0];
 const center=focus?focus.x+focus.w/2:W*pos;
 const axes=v===3?bays.map(o=>o.x+o.w/2):[center];
 const want=Math.max(Math.min(125,W*(v===5?.075:v===2?.104:.13)),(focus?.w||0)/2+13),pil=Math.min(39,W*.046);
 const used=[];
 function find(target,w){
  return Array.from({length:Math.ceil(W-w)},(_,i)=>i).filter(x=>x>=7&&x+w<=W-7&&clear(x-5,w+10,0,Z)&&!used.some(u=>x<u+w+9&&x+w+9>u)&&!g.fence.gates.some(t=>t.kind==='garage'&&x<t.x+t.w&&x+w>t.x)).sort((x,y)=>Math.abs(x-target)-Math.abs(y-target))[0]
 }
 const crown=Z+56;
 // Return soffit spans the setback between the order and the roof.
 const head=Z+35;
 box('soffit','سقف الرواق',5,y0+23,head,W-10,Math.max(30,...top.strips.map(r=>r.y-y0)),16);
 box('frieze','الإفريز',5,y0+18,head,W-10,25,Z+50-head,coat.material);
 for(const r of top.strips)if(r.w>40)box('atticBack','جدار خلف التاج',r.x,r.y,Z,r.w,25,48,coat.material);
 for(const x of [7,W-32])if(clear(x,25,0,Z))
  box('wing'+x,'ردّة جانبية',x,y0+10,0,25,Math.max(25,...top.strips.filter(a=>a.x<=x+25&&a.x+a.w>=x).map(a=>a.y-y0)),Z);
 if(v===1)for(let i=0;i<8;i++)curve('relief','تفاصيل الإفريز',W*(.58+i*.05),y0+12,Z+43,.024*W,13,4,8,ivory,true);
 
 box('roof','ستارة السطح',5,y0+34,Z,W-10,25,54,coat.material,{core178:25,coat178:{...coat},aux178:false});
 cornice('crown',5,y0+34,crown-4,W-10,v===4);
 for(const [i,c] of axes.entries()){
  const o=bays.find(a=>a.x+a.w/2===c);
  const rad=Math.max(24,Math.min(Math.max(want,(o?.w||0)/2+11),c-18,W-c-18,...axes.filter(a=>a!==c).map(a=>Math.abs(a-c)/2-13)));
  const spring=Math.max(Z-105,...top.openings.filter(a=>a.x<c+rad+16&&a.x+a.w>c-rad-16).map(a=>a.z+a.height+4)),rise=Math.min(rad,Z+26-spring);
  if(rise<10)continue;
  const y=y0+(v===3?10:0),key='arch'+i;
  if(o){
   const r1=Math.min(rad-5,o.w/2),h1=Math.min(r1,rise-4);
   for(const side of [-1,1]){
    const rows=Array.from({length:20},(_,j)=>{
     const a=j*Math.PI/38,inner=c+side*r1*Math.cos(a),edge=c+side*(rad+8);
     return [spring+Math.sin(a)*h1,Math.min(edge,inner),Math.max(edge,inner),o.y-10,o.y+15]
    });
    if(h1>5)box(key,'ردة العقد',side===1?c:c-rad-8,o.y-10,spring,rad+8,25,h1,ivory,{shape:'loft',rows})
   }
  }
  for(const side of [-1,1]){
   const edge=c+side*(rad+13);
   const rows=Array.from({length:25},(_,j)=>{
    const a=j*Math.PI/48,inner=c+side*rad*Math.cos(a);
    return [spring+rise*Math.sin(a),Math.min(inner,edge),Math.max(inner,edge),y,y+35]
   });
   box(key,'كتف العقد',Math.min(c,edge),y,spring,rad+13,35,rise,ivory,{shape:'loft',rows})
  }
  box(key,'جبهة العقد',c-rad-13,y,spring+rise,2*rad+26,35,Z+50-spring-rise);
  for(const [delta,t,d] of [[0,6,18],[8,7,12],[15,3,20]]){
   curve(key,'العقد الحجري',c,y-d,spring,rad+delta,rise+delta,t,d+26,ivory);
   for(const X of [c-rad-delta-t/2,c+rad+delta-t/2])if(clear(X,t,Z-H,spring-Z+H)){
    const base=clear(X,t,0,spring)&&!g.fence.gates.some(a=>a.x<X+t&&a.x+a.w>X)?0:Z-H;
    box(key,'قائم العقد',X,y-d,base,t,d+26,spring-base)
   }
  }
  if(N>1&&clear(c-rad-19,2*rad+38,Z-H-20,20))cornice('archBase'+i,c-rad-19,y-9,Z-H-29,2*rad+38);
  box(key,'مفتاح العقد',c-9,y-25,spring+rise-5,18,27,26);
  if(o){
   const r=Math.min(rad-5,o.w/2),h=Math.min(r,rise-4);
   if(h>5){
    const rows=Array.from({length:17},(_,j)=>{const half=r*Math.sqrt(1-(j/16.01)**2);return [spring+j*h/16,c-half,c+half,o.y-13,o.y-10]});
    box('fan'+i,'حشوة زجاجية علوية',c-r,o.y-13,spring,2*r,3,h,'glass',{shape:'loft',rows});
    for(const sign of [-1,1])box('fanFrame'+i,'شعاع العقد',c-r,o.y-16,spring,2*r,4,h,iron,{shape:'ribbon',points:[[c,spring,o.y-16],[c+sign*.707*r,spring+.707*h,o.y-16]],band:2,ribbonDepth:4});
    curve('fanFrame'+i,'تقسيم العقد',c,o.y-16,spring,r,h,4,4,iron);
    box('fanFrame'+i,'تقسيم العقد',c-1.5,o.y-16,spring,3,4,h,iron)
   }
  }
  if(v!==3){
   const x=Math.max(6,c-rad-pil-20),R=Math.min(W-6,c+rad+pil+20);
   box('attic','التاج البارز',x,y,Z+43,R-x,25,53,coat.material,{core178:25,coat178:{...coat},aux178:false});
   cornice('frontCrown',x,y,Z+90,R-x,true)
  }
 }
 const targets=v===4?[center-want-pil-15,center+want+15,center-want-pil*3-22,center+want+pil*2+22]:[center-want-pil-17,center+want+17,9,W-pil-9];
 for(const target of targets){
  const x=find(target,pil);if(x===undefined||Math.abs(x-target)>W*.2)continue;
  used.push(x);pilaster('order'+used.length,x,y0-10,pil,crown-5)
 }
 for(const [i,t] of g.fence.gates.entries()){
  const arched=v===5||v===2&&t.kind!=='garage';
  rail('gate'+i,t.x,6,0,t.w,t.height-8,arched?(v===5?68:44):0);
  if(arched)for(const d of [0,11])curve('gateArch'+i,'عقد المدخل',t.x+t.w/2,1,t.height,t.w/2+d,(v===5?79:55)+d,10,20,ivory)
 }
 for(const [i,t] of g.fence.walls.entries()){
  const h=t.height;t.height=t.w>64?43:h;t.material=coat.material;
  if(t.w>64)rail('garden'+i,t.x,9,43,t.w,105);
  for(const x of t.w>64?[t.x,t.x+t.w-32]:[t.x]){
   const w=Math.min(32,t.w);
   box('pier'+i+'-'+x,'عمود السياج',x,0,0,w,25,h,ivory,{aux178:false});
   cornice('fenceCap'+i,x,8,h-23,w);lamp(x+w/2,0,h-56)
  }
 }
 g.classic180={variant:v,lights,center};g.v9.title=names[v];g.v9.variant=v;g.composition='classic180-'+v;
 g.referenceId='classic-'+v;g.optimization.engine='180';g.spec169.reference=g.referenceId;g.spec169.variant=v;
 g.spec169.planes=[{role:'frame',recessCm:Math.max(0,(focus?.y||y0)-y0)}];g.referenceNotes=[names[v]];g.unifiedMaterial=false;
 return F.refresh(g)
}
const api={names,build};if(typeof module==='object')module.exports=api;else root.Classic180=api
})(globalThis)

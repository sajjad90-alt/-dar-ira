(function(root){
'use strict';
const F=typeof module==='object'?require('./fronts178'):root.Fronts178;
const names=['إطار مفتوح فوق الحجر','ركن بارز ومحور حجري','جناحان متدرّجان وطابوق','حجر خشن يخترقه الإطار','إطاران متعاكسان','جسر أبيض فوق محور خشب'];
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
function extend(draft,extra){
 const plan=JSON.parse(JSON.stringify(draft.plan));
 for(const [i,f] of (plan.levels||[]).entries())for(const b of f.balconies||[]){
  const delta=Math.max(0,Math.min(b.y-10,extra));
  if(!delta)continue;
  const old=b.h;b.y-=delta;b.h+=delta;b.depth=b.h;
  draft.notes.push('الطابق '+(i+1)+' • تقديم الشرفة '+delta+' سم، العمق من '+old+' إلى '+b.h+' سم');
  draft.changed=true
 }
 draft.plan=plan
}
function build(plan,v=0,pos=45,along=53){
 const g=F.build(plan,['7457','7461','7462','7467','7469','7468'][v],1);
 const H=g.floorHeight,W=g.width,N=g.levels.length,Z=N*H,top=g.levels.at(-1);
 const white=F.layer(0),accent=F.layer([10,12,24,11,10,33][v]),inner=F.layer([5,2,0,4,2,10][v],['68625b','ae9379','f6f1e7','b7ac98','dedad0','ddd1bb'][v]);
 g.optimization.engine='179';
 const parts=g.balconyParts=g.balconyParts.filter(e=>/^(gate-|ground-integrated)/.test(e.kind));
 const ops=g.levels.flatMap(f=>f.openings),depths=[];
 const add=(id,name,x,y,z,w,d,h,m,flags={})=>{
  if(Math.min(w,d,h)<.01)return;
  if(![x,y,z,w,d,h].every(Number.isFinite))throw Error('خطأ بأبعاد الواجهة');
  const e={id:'X'+parts.length,kind:id,type:id,unit178:id,title178:name,x,y,z,w,d,h,material:m,level:clamp(Math.floor(z/H),0,N-1),...flags};
  parts.push(e);return e
 };
 const wall=(id,title,x,y,z,w,h,c)=>add(id,title,x,y,z,w,25,h,c.material,{core178:25,coat178:{...c}});
 const plate=(id,x,y,z,w,d,h=20)=>add(id,'بلاطة أفقية',x,y,z,w,d,h,'white',{plate178:true});
 const side=(id,x,y,z,d,h,m='white')=>add(id,'رجعة جانبية',x,y,z,25,d,h,m,{lateral178:true,core178:25});
 function free(lo,hi,z,h,y,want,target){
  let bands=[[lo,hi]];
  for(const o of ops)if(o.y>=y&&o.z<z+h&&o.z+o.height>z)
   bands=bands.flatMap(([a,b])=>[[a,Math.min(o.x-5,b)],[Math.max(a,o.x+o.w+5),b]]).filter(([a,b])=>b-a>=25);
  return bands.filter(([a,b])=>b-a>=25).map(([a,b])=>{const w=Math.min(want,b-a),x=clamp(target-w/2,a,b-w);return {x,w,err:Math.abs(x+w/2-target)}}).sort((a,b)=>a.err-b.err)[0]
 }
 const guards=(b,z,id,metal)=>{
  const h=b.parapet;
  if(metal){const n=Math.ceil(b.w/14);for(let j=0;j<=n;j++)add('rail-pin','قائم',b.x+(b.w-3)*j/n,b.y,z,3,4,h,'dark',{aux178:true,balcony:b.id})}
  else add('transparent-guard','محجر زجاج',b.x,b.y,z,b.w,3,h,'glass',{balcony:b.id});
  add('guard-top'+id,'مسكة المحجر',b.x,b.y,z+h,b.w,5,4,'dark',{balcony:b.id});
  for(const x of [b.x,b.x+b.w-3])add('transparent-guard','رجعة زجاج',x,b.y+3,z,3,b.h-3,h,'glass',{balcony:b.id})
 };
 for(const f of g.levels){
  const z=f.z,upper=z+H,idx=f.index;
  const bays=f.strips.filter(r=>r.kind!=='guest'&&r.w>=90).sort((a,b)=>b.w-a.w);
  const b=[...f.balconies].sort((a,b)=>b.w-a.w)[0];
  const host=bays.find(r=>r.room===b?.room)||bays[0];if(!host)continue;
  const left=(b?b.x+b.w/2:host.x+host.w/2)<W/2;
  const a=b?.x??host.x,A=a+(b?.w??host.w),edge=left?A:a;
  for(const r of f.strips)r.coat178={...(idx===0&&N>1?white:r===host?inner:v===5?F.layer(10):accent)};
  for(const t of f.balconies)guards(t,z,t.id,v===1||v===2||v===5);
  if(!idx&&N>1)continue;
  const y=Math.max(8,b?b.y:host.y-74),back=b?.wallY??host.y;
  if(back-y<30)continue;
  const gap=back-y,front=Math.max(6,y-5);
  const frameZ=upper-(idx===N-1?[17,44,27,26,36,21][v]:20);
  const high=idx===N-1?upper+[36,51,10,28,68,31][v]:upper;
  const endAt=idx===N-1?high:upper;
  const reach=[.22,.09,.025,.23,.14,.5][v]*W;
  const hand=v===4||v===1?1:0;
  const l=Math.max(6,a-(left?12:reach)),r=Math.min(W-6,A+(left?reach:12));
  const cut=ops.filter(o=>o.y>=front&&o.x<r&&o.x+o.w>l&&o.z<upper&&o.z>=z).reduce((u,o)=>Math.max(u,o.z+o.height+4),frameZ);
  const frame='cross'+idx;
  wall(frame,'الإطار العابر',l,front,cut,r-l,endAt-cut,white);
  plate('canopy'+idx,l,front+25,cut,r-l,back-front-25,Math.min(20,endAt-cut));
  const post=free(l,r,z,cut-z,front,v===4?68:v===3?38:30,hand?(left?l:r):(left?r:l));
  const hasPost=post&&v!==5&&v!==2;
  if(idx){
   const x=hasPost?Math.min(a,post.x):a,X=hasPost?Math.max(A,post.x+post.w):A;
   const under=ops.filter(o=>o.y>=front&&o.x<X&&o.x+o.w>x&&o.z<z).reduce((h,o)=>Math.min(h,z-o.z-o.height-3),v===4?58:36);
   // A continuous C-shaped face stays one measured element.
   if(under>0){
    wall(frame,'الإطار العابر',x,front,z-under,X-x,under,white);
    if(!b)plate('sill'+idx,x,front+25,z-20,X-x,back-front-25);
    else if(x<a||X>A)plate('sill'+idx,x<a?x:A,front+25,z-20,x<a?a-x:X-A,back-front-25)
   }
  }
  if(hasPost){
   wall(frame,'الإطار العابر',post.x,front,z,post.w,cut-z,white);
   side('return'+idx,post.x+(post.x+post.w/2>W/2?post.w-25:0),front+25,z,back-front-25,cut-z)
  }
  // The inner wall stands on the slab. Its front offset and its X position are independent.
  const inset=Math.min(gap-25,Math.round(15+Math.max(0,gap-40)*pos/100));
  const plane=y+inset;
  const lo=hasPost&&post.x+post.w/2<(a+A)/2?Math.max(a+6,post.x+post.w+5):a+6;
  const hi=hasPost&&post.x+post.w/2>=(a+A)/2?Math.min(A-6,post.x-5):A-6;
  const target=Math.round(a+(A-a)*along/100);
  const pier=free(lo,hi,z,cut-z,plane,Math.min((A-a)*.26,[65,88,53,83,59,116][v]),target);
  if(pier&&gap>=55){
   const c=v===5?accent:v===3?white:inner;
   wall('inset'+idx,'جدار على البلاطة',pier.x,plane,z,pier.w,cut-z,c);
   side('insetReturn'+idx,left?pier.x:pier.x+pier.w-25,plane+25,z,back-plane-25,cut-z,c.material)
  }
  const other=left?[A+2,hasPost&&post.x>=A?Math.max(A,post.x-3):W-8]:[hasPost&&post.x+post.w<=a?Math.min(a,post.x+post.w+3):8,a-2];
  const mid=Math.max(front+34,Math.min(back-28,front+gap*.55));
  const column=free(...other,z,cut-z,mid,Math.min(162,.19*W),edge+(left?1:-1)*W*.105);
  if(column){
   const {x,w}=column;
   wall('pillar'+idx,'محور خلف العارضة',x,mid,z,w,cut-z,accent);
   if(idx===N-1)wall('pillarTop'+idx,'امتداد المحور فوق العارضة',x,mid,cut+20,w,Z+94-cut-20,accent);
   const ext=left?x+w-25:x;
   side('flank'+idx,ext,mid+25,z,back-mid-25,cut-z,accent.material)
  }
  const screen=free(lo,hi,z,cut-z,y+8,Math.min(72,(A-a)*.16),left?a:A);
  if(screen&&(!pier||plane>=y+24||screen.x>=pier.x+pier.w||screen.x+screen.w<=pier.x))for(let j=0;j<Math.floor(screen.w/9);j++)
   add('fin'+idx,'شريحة معدنية',screen.x+j*9,y+8,z,3.4,9,cut-z,'dark');
  for(let j=1;j<=3;j++)add('v8-downlight-led','سبوت',l+(r-l)*j/4-4,front+30,cut-3,8,8,3,'led',{aux178:true});
  const far=bays.find(t=>t!==host&&t.w>130);
  // Continue the slab and lintel onto the opposite bay at a different depth.
  if(far&&far.y>back+50){
   const step=Math.min(far.y-31,back+34+[18,60,30,0,76,24][v]);
   const x=left?A:far.x,w=left?far.x+far.w-A:a-far.x;
   const lintel=ops.filter(o=>o.y>=step&&o.z>=z&&o.z<upper&&o.x<x+w&&o.x+o.w>x).reduce((h,o)=>Math.max(h,o.z+o.height+4),upper-[42,20,56,32,35,65][v]);
   const mat=v===2?white:v===5?F.layer(10):accent;
   wall('link'+idx,'عارضة الجناح الخلفي',x,step,lintel,w,upper-lintel,mat);
   plate('linkTop'+idx,x,step+25,lintel,w,far.y-step-25,Math.min(20,upper-lintel));
   const end=left?x+w-25:x;
   if(free(end,end+25,z,lintel-z,step,25,end)){
    wall('edge'+idx,'حد الجناح',end,step,z,25,lintel-z,white);
    side('edgeSide'+idx,end,step+25,z,far.y-step-25,lintel-z)
   }
   if(idx&&!ops.some(o=>o.y>=step&&o.z<z&&o.z+o.height>z-32&&o.x<x+w&&o.x+o.w>x)){
    wall('linkBase'+idx,'امتداد الصبّة',x,step,z-32,w,32,v===3?F.layer(33):white);
    plate('linkSlab'+idx,x,step+25,z-20,w,far.y-step-25)
   }
   if(idx===N-1)wall('stepRoof','ستارة الجناح',x,step,upper,w,v===4?125:v===2?54:88,mat)
  }
  if(far&&far.y<=back+50&&[1,2,4,5].includes(v)){
   const fy=Math.max(10,far.y-(v===2?94:72)),x=far.x+6,w=far.w-12;
   const cap=ops.filter(o=>o.y>=fy&&o.z>=z&&o.z<upper&&o.x<x+w&&o.x+o.w>x).reduce((m,o)=>Math.max(m,o.z+o.height+5),upper-44);
   wall('farCap'+idx,'مظلة الجناح المقابل',x,fy,cap,w,upper-cap,white);
   plate('farRoof'+idx,x,fy+25,cap,w,far.y-fy-25);
   if(idx&&!f.balconies.some(t=>t.room===far.room)&&!ops.some(o=>o.y>=fy&&o.z<z&&o.z+o.height>z-36&&o.x<x+w&&o.x+o.w>x)){
    wall('farBase'+idx,'حافة الجناح المقابل',x,fy,z-36,w,36,white);
    plate('farSill'+idx,x,fy+25,z-20,w,far.y-fy-25)
   }
  }
  depths.push({level:idx,left,start:a,width:A-a,front,wall:back,slab:b?.y,projection:b?.h,inner:pier&&gap>=55?{x:pier.x,w:pier.w,y:plane,offset:inset,core:25}:null,mid:column?mid:null});
 }
 for(const [j,r] of top.strips.entries()){
  if(r.w<76||r.kind==='guest')continue;
  const back=r.y+18,high=r.x+r.w/2<W*.5;
  wall('roof'+j,'ستارة متراجعة',r.x,back,Z,r.w,(high!==(v===4))?128:79,v===5&&high?F.layer(10):white);
  if(v===5||v===0)wall('cap'+j,'تاج الستارة',r.x,back-31,Z+((high!==(v===4))?99:50),r.w,29,white)
 }
 g.v9.title=names[v];g.v9.variant=v;g.composition='cross179-'+v;g.cross179=depths;
 Object.assign(g.spec169,{variant:v,sections179:depths,planes:[{role:'frame',recessCm:Math.max(0,...depths.map(t=>t.wall-t.front))}]});
 return F.refresh(g)
}
const api={names,build,extend};if(typeof module==='object')module.exports=api;else root.Cross179=api
})(globalThis)

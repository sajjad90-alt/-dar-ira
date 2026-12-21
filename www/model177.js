(function(root){
'use strict';
const node=typeof module==='object',D=node?require('./design'):root.HouseDesign,G=node?require('./orthogonal'):root.HouseOrthogonal,
 F=node?require('./project156'):root.DarProject156,Geo=node?require('./facade-geometry'):root.HouseFacadeGeometry;
const sum=(rows,fn)=>rows.reduce((n,r,i)=>n+fn(r,i),0),cap=x=>Math.max(0,Math.min(100,x)),inside=r=>!/^(court|garage|access|front|terrace|yard|balcony)$/.test(r.kind);
const names=['استغلال المساحة','الخصوصية','الإنارة والتهوية','سهولة الحركة','نسب الغرف','توافق الجدران','تكوين الواجهة','اقتصاد المحيط'];
function score(p,b={}){
 const rooms=p.rooms.filter(inside),hab=rooms.filter(t=>/^(rec|kit|bed|hall)$/.test(t.kind)),os=p.openings,c=p.config;
 const area=sum(rooms,G.area),lit=hab.filter(r=>os.some(o=>(o.kind==='window'||o.courtGlazed183)&&[o.a,o.b].includes(r.id))).length;
 const privateEntry=os.some(o=>o.kind==='door'&&[o.a,o.b].some(id=>p.rooms.some(r=>r.id===id&&r.kind==='rec'))&&[o.a,o.b].some(id=>p.rooms.some(r=>r.id===id&&!inside(r))));
 const upper=p.levels?.[0]?.rooms||[],faces=rooms.flatMap(t=>[t.x,t.x+t.w]),front=hab.filter(r=>r.y<c.length*.45);
 const values=[area*132/(c.width*c.length),privateEntry?100:52,100*lit/Math.max(hab.length,1),100-400*sum(rooms.filter(r=>r.kind==='pass'),G.area)/area,
 sum(hab,t=>Math.min(100,145*Math.min(t.w,t.h)/Math.max(t.w,t.h)))/Math.max(1,hab.length),
 upper.length?100*upper.filter(t=>faces.includes(t.x)&&faces.includes(t.x+t.w)).length/upper.length:100,
 45+front.length*16+(front.some(t=>t.kind==='kit')?15:0),135-3*sum(rooms,r=>2*(r.w+r.h))/Math.sqrt(area)].map(x=>Math.round(cap(x||0)));
 const weights=(b.weights||[20,15,15,15,10,10,10,5]).slice();
 if(b.privacy)weights[1]+=18;
 if(b.senior)weights[3]+=12;
 if(b.future)weights[5]+=15;
 if(b.budget)weights[7]+=10;
 const notes=[],beds=rooms.filter(t=>t.kind==='bed').length;
 let minus=0;
 if(b.senior&&!beds){minus+=16;notes.push('لا توجد غرفة نوم أرضية')}
 if(b.family>2*([p,...(p.levels||[])].flatMap(f=>f.rooms).filter(t=>t.kind==='bed').length+1)){minus+=6;notes.push('راجع سعة غرف النوم')}
 if(b.cars>Number(c.garage)){minus+=8;notes.push('عدد المواقف المطلوب غير مضمون')}
 if(b.privacy&&!privateEntry)notes.push('راجع استقلال مدخل الضيوف');
 if(lit<hab.length)notes.push('تحقق من إنارة الفراغات الداخلية');
 if(b.orientation==='غرب'&&front.length)notes.push('راجع تظليل الغرب');
 if(b.street&&b.street<6&&c.garage)notes.push('تحقق من مناورة السيارة في الشارع الضيق');
 return {values,notes,total:Math.round(cap(sum(values,(v,i)=>v*weights[i])/Math.max(1,sum(weights,v=>v))-minus))}
}
function rank(plans,b){
 const seen=new Map();
 for(const p of plans){const key=JSON.stringify([p.rooms,p.openings,p.levels?.map(f=>f.rooms),p.stair&&[p.stair.type,p.stair.host,p.stair.x,p.stair.y,p.stair.axis,p.stair.flip]]);if(!seen.has(key))seen.set(key,{p,score:score(p,b)})}
 return [...seen.values()].sort((a,b)=>b.score.total-a.score.total)
}
function model(plan,facade){
 const H=plan.stair?.height||facade?.floorHeight||324,levels=[plan,...(plan.levels||[])].map((p,i)=>{
 const rooms=p.rooms.map(r=>({...r,key:i+'/'+r.id,area:G.area(r)/1e4}));
 const openings=p.openings.map((o,j)=>({...o,key:i+'/opening/'+j,hosts:[o.a,o.b].map(id=>i+'/'+id),height:o.height||(o.kind==='door'?220:150)}));
 const solids=D.build(p,{mode:'full',height:H}).boxes.filter(b=>['wall','door','glass','stair','roof','fence'].includes(b.kind)).map((b,j)=>({...b,key:i+'/'+b.kind+'/'+j,z:b.z+i*H}));
 return {i,z:i*H,rooms,openings,solids,stair:p.stair}
 });
 return {unit:'cm',H,levels,width:plan.config.width,length:plan.config.length,faces:facade?F.catalog(facade).list:[],facade}
}
function review(m,limit=500,projection=150){
 const checks=[],axes=[],columns=[];
 for(const f of m.levels){
  const walls=f.solids.filter(t=>t.kind==='wall'),points=[];
  const aligned=(x,y,s)=>s.some(w=>x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.d);
  const near=(x,y)=>f.openings.some(o=>{const [u,v]=o.axis==='h'?[x,y]:[y,x];return u>=o.start-15&&u<=o.start+o.size+15&&v>=o.at-15&&v<=o.at+o.gap+15});
  const flag=(msg,x,y)=>checks.push({level:f.i,msg,x,y});
  for(const r of f.rooms.filter(inside)){
   if(Math.max(r.w,r.h)>limit)flag(r.name+' • امتداد صافٍ '+Math.max(r.w,r.h)+' سم، راجع اتجاه الحمل',r.x+r.w/2,r.y+r.h/2);
   for(const x of [r.x,r.x+r.w])for(const y of [r.y,r.y+r.h]){
    if(!aligned(x,y,walls)||points.some(p=>Math.hypot(p.x-x,p.y-y)<55))continue;
    if(near(x,y)){flag('ركن قريب من فتحة، استُبعد من نقاط الأعمدة',x,y);continue}
    if(f.stair&&x>f.stair.x&&x<f.stair.x+f.stair.w&&y>f.stair.y&&y<f.stair.y+f.stair.h){flag('تداخل مع الدرج',x,y);continue}
    points.push({x,y});
    if(f.i&&!columns[f.i-1].some(p=>Math.hypot(p.x-x,p.y-y)<30))flag('راجع استمرارية الارتكاز مع الطابق الأدنى',x,y)
   }
  }
  columns.push(points);
  axes.push(['x','y'].map(key=>[...new Set(points.map(p=>p[key]))].filter(v=>points.filter(p=>p[key]===v).length>=2)));
  const s=f.stair,t=m.levels[f.i+1]?.stair;
  if(s&&t&&(s.x!==t.x||s.y!==t.y||s.w!==t.w||s.h!==t.h))flag('راجع تطابق فتحة الدرج',s.x,s.y)
 }
 for(const a of m.faces)if(!a.datum.site&&a.datum.out>projection)checks.push({level:a.l,msg:'بروز '+a.code+' عن مرجعه '+Math.round(a.datum.out)+' سم، تحقق من الإسناد',x:a.x,y:a.y});
 return {checks,axes,columns}
}
function quantities(m,brick=400){
 const rooms=m.levels.flatMap(f=>f.rooms.filter(inside)),boxes=m.levels.flatMap(f=>f.solids),os=m.levels.flatMap(f=>f.openings);
 const volume=k=>sum(boxes.filter(t=>t.kind===k),t=>t.w*t.h*t.d)/1e6;
 const rows=[['طابوق الجدران حسب معامل المتر المكعب','قطعة',Math.ceil(volume('wall')*brick)],['خرسانة بلاطات الغرف الصافية دون الجسور','م³',volume('roof')],['أرضيات جافة','م²',sum(rooms.filter(r=>!['bath','guest','kit'].includes(r.kind)),r=>r.area)],['أرضيات مطبخ وصحيات','م²',sum(rooms.filter(r=>['bath','guest','kit'].includes(r.kind)),r=>r.area)],['أبواب','عدد',os.filter(o=>o.kind==='door').length],['شبابيك مع الإطار','م²',sum(os.filter(o=>o.kind==='window'),o=>o.size*o.height)/1e4]];
 let plaster=0;
 for(const f of m.levels)for(const r of f.rooms.filter(inside)){
  const edges=G.tiles(r);let per=sum(edges,t=>2*(t.w+t.h));
  for(const a of edges)for(const b of edges){
   if(a.x+a.w===b.x)per-=2*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
   if(a.y+a.h===b.y)per-=2*Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))
  }
  plaster+=Math.max(0,per*(r.kind==='guest'?250:m.H-20)-sum(f.openings.filter(o=>o.hosts.includes(r.key)),o=>o.size*o.height))/1e4
 }
 rows.push(['لبخ داخلي','م²',plaster],['صبغ داخلي','م²',plaster]);
 if(m.facade){
  const mats=new Map();
  for(const e of F.parts(m.facade)){
   if(/light|lamp|foliage|plant$|tree|glass|led/.test(e.kind))continue;
   if(m.facade.front178){
    if(e.kind==='finish178'&&e.id.endsWith('-1'))mats.set(e.finishName,(mats.get(e.finishName)||0)+e.w*e.h/1e4);
    continue
   }
   let a=0;const v=Geo.triangles(e);
   for(let i=0;i<v.length;i+=3){let [p,q,r]=v.slice(i,i+3);a+=Math.abs((q[0]-p[0])*(r[2]-p[2])-(r[0]-p[0])*(q[2]-p[2]))/4e4}
   mats.set(e.material,(mats.get(e.material)||0)+a)
  }
  for(const [k,v] of mats)if(v>.01)rows.push(['مسقط قطع '+k,'م²',v]);
  rows.push(['وجه الجدران الأمامية قبل التكسية بعد خصم الفتحات','م²',sum(m.facade.levels,f=>sum(f.strips,r=>r.w*(r.height||m.H))-sum(f.openings,o=>o.w*o.height))/1e4])
 }
 return rows.map(([a,b,c])=>[a,b,+c.toFixed(2)])
}
const api={model,review,score,rank,names,quantities};
if(node)module.exports=api;else root.Dar177=api
})(globalThis);

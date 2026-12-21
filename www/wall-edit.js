/* Local orthogonal wall editor. One selectable segment per pair of room faces. cm. */
(function(root){'use strict';const E=typeof module!=='undefined'&&module.exports?require('./engine'):root.HouseEngine,F=typeof module!=='undefined'&&module.exports?require('./floors'):root.HouseFloors,V=typeof module!=='undefined'&&module.exports?require('./vertical'):root.HouseVertical;
const G=typeof module!=='undefined'&&module.exports?require('./orthogonal'):root.HouseOrthogonal;
const copy=o=>JSON.parse(JSON.stringify(o)),end=(r,k)=>r[k]+r[k==='x'?'w':'h'],overlap=(a,b,c,d)=>Math.min(b,d)>Math.max(a,c),out=r=>['front','access','garage'].includes(r.kind);
function groups(p){let result=[];for(let axis of ['v','h']){let k=axis==='v'?'x':'y',j=k==='x'?'y':'x',sides=p.rooms.flatMap(r=>G.faces(r,k));for(let a of sides.filter(s=>s.sign))for(let b of sides.filter(s=>!s.sign)){let gap=b.at-a.at,lo=Math.max(a.lo,b.lo),hi=Math.min(a.hi,b.hi);if(a.id===b.id||![p.config.inner,p.config.outer].includes(gap)||hi<=lo)continue;let virtual=out(p.rooms.find(r=>r.id===a.id))&&out(p.rooms.find(r=>r.id===b.id))&&p.rooms.some(r=>r.kind==='access'&&r[k]===a.at&&end(r,k)===b.at&&r[j]<=lo&&end(r,j)>=hi);result.push({id:`${axis}:${a.id}:${b.id}`,axis,k,sides:[a,b],segments:[{at:a.at+gap/2,lo,hi,gap}],rooms:[a.id,b.id],virtual});}}
let seen=new Set();for(let g of result){if(seen.has(g.id))g.id+=`:${g.segments[0].at}:${g.segments[0].lo}`;seen.add(g.id);}return result;}
function edge(a,b,gap,axis){let k=axis==='v'?'x':'y',j=k==='x'?'y':'x',at=Math.min(end(a,k),end(b,k)),lo=Math.max(a[j],b[j]),hi=Math.min(end(a,j),end(b,j));if(Math.max(a[k],b[k])-at===gap&&hi>lo)return {axis,at,lo,hi,gap};return null;}
// Preserve opening widths and room connections. Slide along the wall only if required.
// Dynamic programming: minimum total displacement with fixed order and nonoverlap.
function fitOpenings(items,margin=5){let sorted=items.slice().sort((a,b)=>a.original.start-b.original.start||a.index-b.index),prev=null,rows=[];for(let item of sorted){let {e,original:z}=item,lo=e.lo+margin,hi=e.hi-z.size-margin;if(lo>hi)return null;let costs=new Float64Array(hi-lo+1).fill(Infinity),parents=new Int32Array(costs.length).fill(-1),best=Infinity,bestIndex=-1,j=0;for(let k=lo;k<=hi;k++){if(prev){let limit=k-prev.item.original.size-margin;while(j<prev.costs.length&&prev.lo+j<=limit){if(prev.costs[j]<best){best=prev.costs[j];bestIndex=j;}j++;}}else best=0;if(Number.isFinite(best)){costs[k-lo]=best+Math.abs(k-(item.target??z.start))*(item.weight??1);parents[k-lo]=bestIndex;}}let row={item,lo,costs,parents};rows.push(row);prev=row;}if(!prev)return [];let idx=-1,best=Infinity;for(let i=0;i<prev.costs.length;i++)if(prev.costs[i]<best){best=prev.costs[i];idx=i;}if(idx<0)return null;let result=[];for(let i=rows.length-1;i>=0;i--){let r=rows[i];result.push({item:r.item,start:r.lo+idx});idx=r.parents[idx];}return result;}
// Doors anchor to their nearest original corner when the available wall length changes.
function doorTarget(z,e){let room=e.hi-e.lo-z.size,margin=Math.min(15,Math.floor(room/2));return z.start-z.lo<=z.hi-z.start-z.size?e.lo+margin:e.hi-z.size-margin;}
function reflowOpenings(p,q,relaxed=false){let by=id=>q.rooms.find(r=>r.id===id),lines=new Map(),shifts=[];let source=[...p.openings,...(relaxed?p.pendingOpenings||[]:[])];let pending=[];for(let [index,z] of source.entries()){let a=by(z.a),b=by(z.b),e=a&&b&&G.wallEdge(a,b,z.axis,z.gap).filter(e=>e.hi-e.lo>=z.size).sort((a,b)=>Math.abs(a.at-z.at)-Math.abs(b.at-z.at)||Math.abs(a.lo-z.lo)-Math.abs(b.lo-z.lo))[0];if(!e){if(relaxed){pending.push(z);continue;}throw Error('تعذر بقاء '+(z.kind==='door'?'الباب':'الشباك')+' على الجدار نفسه.');}if(e.hi-e.lo<z.size)throw Error('الجدار المتبقي لا يتسع للفتحة بعرض '+z.size+' سم.');let changed=e.lo!==z.lo||e.hi!==z.hi, target=changed&&z.kind==='door'?doorTarget(z,e):z.start;let key=e.axis+':'+e.at;if(!lines.has(key))lines.set(key,[]);lines.get(key).push({e,original:z,index,target,weight:changed?1:100});}
q.openings=[];for(let line of lines.values()){let valid=line.every(({e,original:z,target})=>target===z.start&&z.start>=e.lo+Math.min(5,Math.max(0,z.start-z.lo))&&z.start+z.size<=e.hi-Math.min(5,Math.max(0,z.hi-z.start-z.size)))&&line.every((a,i)=>line.slice(i+1).every(b=>!overlap(a.original.start,a.original.start+a.original.size,b.original.start,b.original.start+b.original.size)));let fitted=valid?line.map(item=>({item,start:item.original.start})):fitOpenings(line,5)||fitOpenings(line,0);if(!fitted){if(!relaxed)throw Error('لا توجد مساحة كافية لتزحيف الأبواب والشبابيك دون تداخل أو تقليل عرضها.');let keep=[];for(let item of line){if(fitOpenings([...keep,item],0))keep.push(item);else pending.push(item.original);}fitted=fitOpenings(keep,5)||fitOpenings(keep,0)||[];}for(let {item:{e,original:z,index},start} of fitted){q.openings[index]={...z,...e,start};if(start!==z.start||e.at!==z.at)shifts.push({index,kind:z.kind,a:z.a,b:z.b,along:start-z.start,normal:e.at-z.at});}}q.openings=q.openings.filter(Boolean);if(relaxed)q.pendingOpenings=pending;return shifts;}
// Extend a selected wall along its own axis. The first room crossed defines the next boundary.
function extensionTarget(p,id,sign){let g=groups(p).find(g=>g.id===id);if(!g||![1,-1].includes(sign))return null;let t=g.segments[0],k=g.k,j=k==='x'?'y':'x',at=g.sides[0].at,from=sign<0?t.lo:t.hi,max=Math.max(p.config.inner,p.config.outer);let candidates=p.rooms.filter(r=>!g.rooms.includes(r.id)).flatMap(r=>G.tiles(r).filter(a=>a[k]<=at&&end(a,k)>=at+t.gap).map(a=>({r,a,near:sign<0?end(a,j):a[j],far:sign<0?a[j]:end(a,j)}))).filter(a=>sign*(a.near-from)>=0&&sign*(a.near-from)<=max&&sign*(a.far-from)>0).sort((a,b)=>Math.abs(a.near-from)-Math.abs(b.near-from));let a=candidates[0];if(!a)return null;return {id,sign,axis:g.axis,k,j,at,from,to:a.far,gap:t.gap,room:a.r.id,strip:a.a[k]===at&&end(a.a,k)===at+t.gap,exterior:out(a.r),offset:at-a.r[k]};}
function strictExtend(p,id,sign,firstKind,secondKind){try{if(p.rooms.some(r=>r.tiles))throw Error('تطويل جدار في فراغ غير مستطيل غير مدعوم بعد؛ يمكن تحريك قطعه منفردة.');let t=extensionTarget(p,id,sign);if(!t)throw Error('لا يوجد فراغ قابل للتمديد في هذا الاتجاه قبل الجدار التالي، أو أن الخط مستمر أصلاً.');let r=p.rooms.find(r=>r.id===t.room),q=copy(p),n=p.config.floors,shifts=[],changed=[];
if(t.strip&&r.kind==='access'){if(p.openings.some(z=>z.a===r.id||z.b===r.id))throw Error('يمر بالخط باب أو شباك؛ لا يمكن إغلاق المسار دون مراجعة الوصول.');q.rooms=q.rooms.filter(a=>a.id!==r.id);changed=[r.id];}
else if(t.exterior){let sz=t.k==='x'?'w':'h',second=r[sz]-t.offset-t.gap;if(r.kind==='garage')throw Error('لا يُقسّم الكراج بجدار دون تعديل برنامج الكراج.');if(t.offset<75||second<75)throw Error('التطويل يترك جزءاً خارجياً أقل من 75 سم.');let a=q.rooms.find(a=>a.id===r.id),newId=r.id+'-امتداد';while(q.rooms.some(a=>a.id===newId))newId+='-2';let b={...r,id:newId,[t.k]:t.at+t.gap,[sz]:second};a[sz]=t.offset;q.rooms.push(b);changed=[a.id,b.id];let src=copy(p);for(let z of src.openings.filter(z=>z.a===r.id||z.b===r.id)){let other=q.rooms.find(a=>a.id===(z.a===r.id?z.b:z.a)),choices=[a,b].map(x=>({x,e:edge(x,other,z.gap,z.axis)})).filter(x=>x.e&&x.e.hi-x.e.lo>=z.size).sort((x,y)=>Math.min(y.e.hi,z.start+z.size)-Math.max(y.e.lo,z.start)-Math.min(x.e.hi,z.start+z.size)+Math.max(x.e.lo,z.start));if(!choices.length)throw Error('لا يمكن الحفاظ على عرض فتحة عند التطويل.');if(z.a===r.id)z.a=choices[0].x.id;else z.b=choices[0].x.id;}shifts=reflowOpenings(src,q);}
else{if(t.strip||r.kind==='court')throw Error('التطويل هنا يتعارض مع المنور أو عرض الفراغ.');if(t.gap!==p.config.inner)throw Error('سمك هذا الجدار يختلف عن القاطع الداخلي؛ لا يمكن تمديده داخل الغرفة تلقائياً.');let R=typeof module!=='undefined'&&module.exports?require('./room-edit'):root.HouseRoomEdit;if(!R||!firstKind||!secondKind)throw Error('حدد وظيفة كل جزء قبل تقسيم الغرفة.');let res=R.split(p,r.id,t.k,t.offset,firstKind,secondKind,true);if(!res.exact||!res.plans.length)throw Error('التطويل عند المحور المطلوب لا يحقق شروط الفراغات والفتحات؛ لم تُحرّك أي جدران أخرى.');q=res.plans[0];for(let a of p.rooms.filter(a=>a.id!==r.id)){let b=q.rooms.find(b=>b.id===a.id);if(!b||['x','y','w','h','kind'].some(k=>a[k]!==b[k]))throw Error('التقسيم يتطلب تحريك جدار آخر؛ ألغيت العملية الموضعية.');}let newWall=groups(q).some(g=>g.axis===t.axis&&g.sides[0].at===t.at&&g.segments[0].lo===Math.min(r[t.j],end(r,t.j))&&g.segments[0].hi===end(r,t.j));if(!newWall)throw Error('لم يتكون الجدار المطلوب على المحور نفسه.');changed=[r.id,...q.rooms.filter(a=>!p.rooms.some(b=>b.id===a.id)).map(a=>a.id)];if(n>1&&JSON.stringify(p.stair)!==JSON.stringify(q.stair))throw Error('يتطلب التطويل تغيير الدرج؛ لم يُعتمد.');
// Retain every existing opening, including its size and original corner reference.
// Newly introduced openings are only those needed to serve the newly split space.
let consumed=new Set(),originals=[];for(let z of p.openings){let involved=z.a===r.id||z.b===r.id,other=z.a===r.id?z.b:z.a;let match=q.openings.findIndex((v,i)=>!consumed.has(i)&&v.kind===z.kind&&v.size===z.size&&(involved?[v.a,v.b].includes(other)&&[v.a,v.b].some(a=>changed.includes(a)): [v.a,v.b].includes(z.a)&&[v.a,v.b].includes(z.b)));if(match<0)throw Error('لا يمكن الحفاظ على جميع الفتحات الأصلية بعرضها عند هذا التطويل.');consumed.add(match);let v=q.openings[match];originals.push(involved?{...z,a:v.a,b:v.b}:z);}
let src={...p,openings:[...originals,...q.openings.filter((_,i)=>!consumed.has(i))]};shifts=reflowOpenings(src,q);}
let lo=Math.min(t.from,t.to),hi=Math.max(t.from,t.to),strip=t.axis==='v'?{x:t.at,y:lo,w:t.gap,h:hi-lo}:{x:lo,y:t.at,w:hi-lo,h:t.gap};if(q.rooms.some(r=>G.tiles(r).some(a=>G.over(a,strip)))||q.openings.filter(z=>z.axis===t.axis&&z.at===t.at&&z.gap===t.gap).reduce((sum,z)=>sum+Math.max(0,Math.min(hi,z.start+z.size)-Math.max(lo,z.start)),0)>=hi-lo)throw Error('الامتداد لم يتحول إلى جدار فعلي متصل؛ أُلغي التعديل.');q.validation=E.validate(q);if(!q.validation.ok)throw Error(q.validation.errors.join('؛ '));if(n>1){q.levels=[];for(let i=1;i<n;i++){let u=F.upper(q,i,n);if(!u)throw Error('تعذر استمرار الوصول والتهوية في الطوابق العليا');q.levels.push(u);}}V.annotateSanitary(q);q.notes=[...(q.notes||[]),'تم تطويل الجدار على محوره حتى الحد المقابل دون تحريك الغرف البعيدة.'];return {ok:true,plan:q,changed,shifts,extension:t,message:'تم حساب التطويل حتى الحد المقابل. راجع المعاينة قبل الاعتماد.'};}catch(e){return {ok:false,message:e.message};}}

// Physical wall extension: subtract the exact wall band from clear-space tiles.
// A split is kept as two independently named rooms; a local notch stays one room.
function extend(p,id,sign,firstKind,secondKind){
 let legacy=strictExtend(p,id,sign,firstKind,secondKind);
 if(legacy.ok){try{legacy.plan=finishManual(legacy.plan);return legacy;}catch{}}
 try{let t=extensionTarget(p,id,sign);if(!t)throw Error('لا يوجد امتداد إلى حد مقابل في هذا الاتجاه.');let q=copy(p),r=q.rooms.find(a=>a.id===t.room),original=copy(r),lo=Math.min(t.from,t.to),hi=Math.max(t.from,t.to),strip=t.axis==='v'?{x:t.at,y:lo,w:t.gap,h:hi-lo}:{x:lo,y:t.at,w:hi-lo,h:t.gap};
 let pieces=G.tiles(r).flatMap(a=>G.subtract(a,strip));if(G.area(r)===pieces.reduce((s,a)=>s+a.w*a.h,0))throw Error('الجدار مستمر أصلاً؛ لا يوجد جزء إضافي.');let changed=[r.id],map=[r.id];
 if(!pieces.length){q.rooms=q.rooms.filter(a=>a.id!==r.id);map=[];}
 else{let low=pieces.filter(a=>end(a,t.k)<=t.at),high=pieces.filter(a=>a[t.k]>=t.at+t.gap);let a=low.length?{...r}:null,b=high.length?{...r}:null;if(a)G.set(a,low);if(b)G.set(b,high);
 if(a&&b&&low.length+high.length===pieces.length&&G.connected(a)&&G.connected(b)){let id2=r.id+'-امتداد';while(q.rooms.some(a=>a.id===id2))id2+='-2';let names={hall:'هول',rec:'استقبال',bed:'غرفة نوم',kit:'مطبخ',bath:'مجمع صحي داخلي',guest:'صحيات ضيوف',pass:'ممر توزيع',other:'غرفة متعددة الاستخدام'};a.kind=firstKind||r.kind;b.kind=secondKind||r.kind;a.name=names[a.kind]||r.name;b.name=names[b.kind]||r.name;b.id=id2;q.rooms[q.rooms.indexOf(r)]=a;q.rooms.push(b);map=[a.id,b.id];changed.push(b.id);}else G.set(r,pieces);}
 let src=copy(p);src.openings=[...src.openings,...(src.pendingOpenings||[])];src.pendingOpenings=[];for(let z of src.openings){if(z.a!==original.id&&z.b!==original.id)continue;let other=q.rooms.find(a=>a.id===(z.a===original.id?z.b:z.a)),choices=map.flatMap(id=>{let a=q.rooms.find(a=>a.id===id);return other?G.wallEdge(a,other,z.axis,z.gap).filter(e=>e.hi-e.lo>=z.size).map(e=>({id,e})):[];}).sort((a,b)=>Math.abs(a.e.at-z.at)-Math.abs(b.e.at-z.at)||Math.abs(a.e.lo-z.lo)-Math.abs(b.e.lo-z.lo));if(choices.length){if(z.a===original.id)z.a=choices[0].id;else z.b=choices[0].id;}}
 let shifts=reflowOpenings(src,q,true);if(q.rooms.some(a=>G.tiles(a).some(b=>G.over(b,strip))))throw Error('امتداد الجدار يتداخل مع فراغ آخر؛ لم يُعتمد.');q=finishManual(q);return {ok:true,plan:q,changed,shifts,extension:t,message:'تم إنشاء جدار فعلي بسمك '+t.gap+' سم حتى الحد المقابل. '+(q.validation.advisory||[]).join('؛ ')};
 }catch(e){return {ok:false,message:e.message||legacy.message};}}
// Shift only the selected clear faces. The transverse wall at a T-junction
// extends to the new corner; the unselected collinear wall stays put.
function manualGeometry(p,ids,d){
 let q=copy(p),changed=new Set(),all=groups(p);
 for(let k of ['x','y']){
  if(!d[k])continue;
  let targets=all.filter(g=>g.k===k&&ids.includes(g.id));
  // Resolve all selected pieces against the same geometry for this axis.
  // Joined spans on one clear face move as one band, including the old
  // transverse junction thickness; otherwise it remains as a black stub.
  let available=groups(q),bands=new Map();
  for(let old of targets){
   let g=available.filter(t=>t.axis===old.axis&&t.rooms.join('|')===old.rooms.join('|')).sort((a,b)=>Math.abs(a.segments[0].at-old.segments[0].at)-Math.abs(b.segments[0].at-old.segments[0].at)||Math.abs(a.segments[0].lo-old.segments[0].lo)-Math.abs(b.segments[0].lo-old.segments[0].lo))[0];
   if(!g)throw Error('اختفى التقاطع المطلوب بعد الإزاحة الأولى');
   let t=g.segments[0],amount=d[k];
   for(let side of g.sides){
    let expand=side.sign?amount>0:amount<0,key=[side.id,side.sign,side.at].join('|');
    if(!bands.has(key))bands.set(key,{side,expand,spans:[],gap:t.gap});
    bands.get(key).spans.push([t.lo,t.hi]);
   }
  }
  for(let {side,expand,spans,gap} of bands.values()){
   let r=q.rooms.find(r=>r.id===side.id),a=Math.min(side.at,side.at+d[k]),b=Math.max(side.at,side.at+d[k]);
   let intervals=[];for(let [lo,hi] of spans.sort((a,b)=>a[0]-b[0])){let prev=intervals.at(-1);
    // Join only selected spans across a wall-width junction on this room's face.
    if(prev&&lo-prev[1]<=gap&&lo<=side.hi&&prev[1]>=side.lo)prev[1]=Math.max(prev[1],hi);else intervals.push([lo,hi]);}
   for(let [lo,hi] of intervals){
    if(!expand){if(side.lo<lo)lo=Math.max(side.lo,lo-gap);if(side.hi>hi)hi=Math.min(side.hi,hi+gap);}
    let rect=k==='x'?{x:a,y:lo,w:b-a,h:hi-lo}:{x:lo,y:a,w:hi-lo,h:b-a};
    if(expand)G.add(r,rect);else G.remove(r,rect);changed.add(r.id);
   }
  }
 }
 let shifts=reflowOpenings(p,q,true);q.manualOrthogonal=true;
 return {plan:q,changed:[...changed],groups:all.filter(g=>ids.includes(g.id)),shifts,delta:d};
}
function validateManual(p){
 let c=p.config,rs=p.rooms,errors=[],checks=[],test=(ok,msg)=>{checks.push({ok:!!ok,msg});if(!ok)errors.push(msg);},by=id=>rs.find(r=>r.id===id),external=r=>r&&['front','access','garage','court','terrace'].includes(r.kind),ts=rs.flatMap(r=>G.tiles(r).map(t=>({...t,id:r.id})));
 test(rs.every(r=>G.connected(r))&&ts.every(t=>[t.x,t.y,t.w,t.h].every(Number.isInteger)&&t.w>0&&t.h>0&&t.x>=0&&t.y>=0&&t.x+t.w<=c.width&&t.y+t.h<=c.length),'اتصال الفراغات وحدود الأرض والأبعاد الصحيحة');
 test(ts.every((a,i)=>ts.slice(i+1).every(b=>!G.over(a,b))),'عدم تداخل أجزاء الفراغات');
 test(rs.every((a,i)=>rs.slice(i+1).every(b=>['x','y'].every(k=>G.faces(a,k).every(s=>G.faces(b,k).every(t=>{let gap=s.sign?t.at-s.at:s.at-t.at;return s.sign===t.sign||gap<0||Math.min(s.hi,t.hi)<=Math.max(s.lo,t.lo)||gap>=Math.min(c.inner,c.outer)||gap===0&&external(a)&&external(b)&&a.kind!=='court'&&b.kind!=='court';}))))),'عدم ترقيق الجدران بين الفراغات');
 let op=p.openings;test(op.every(z=>by(z.a)&&by(z.b)&&G.wallEdge(by(z.a),by(z.b),z.axis,z.gap).some(e=>e.at===z.at&&z.start>=e.lo&&z.start+z.size<=e.hi))&&op.every((a,i)=>op.slice(i+1).every(b=>a.axis!==b.axis||a.at!==b.at||!overlap(a.start,a.start+a.size,b.start,b.start+b.size))),'الفتحات على الجدران الفعلية دون تداخل');
 test(rs.filter(r=>r.kind==='bath').every(r=>op.filter(z=>z.kind==='door'&&[z.a,z.b].includes(r.id)).length===1),'للصحيات الداخلية باب واحد');
 test(rs.filter(r=>r.id==='entry').every(r=>r.w<=150),'عرض مدخل العائلة لا يتجاوز ١٫٥ م');
 test(rs.filter(r=>!external(r)&&r.kind!=='pass').every(r=>op.some(z=>(z.kind==='window'||z.courtGlazed183)&&(z.a===r.id&&external(by(z.b))||z.b===r.id&&external(by(z.a))))),'تهوية الغرف إلى فراغ خارجي');
 test(rs.filter(r=>r.kind==='court').every(r=>op.some(z=>z.kind==='door'&&(z.a===r.id||z.b===r.id))&&op.some(z=>z.kind==='window'&&(z.a===r.id||z.b===r.id))),'استمرار أبواب المناور وشبابيكها');
 let seen=new Set(rs.filter(r=>external(r)&&r.kind!=='court'&&r.y===0).map(r=>r.id));
 for(let i=0;i<rs.length;i++)for(let a of rs.filter(r=>seen.has(r.id)&&!['bed','rec','guest'].includes(r.kind)))for(let b of rs){if(op.some(z=>z.kind==='door'&&[z.a,z.b].includes(a.id)&&[z.a,z.b].includes(b.id))||external(a)&&external(b)&&a.kind!=='court'&&b.kind!=='court'&&['v','h'].some(axis=>G.wallEdge(a,b,axis,0).length))seen.add(b.id);}
 test(rs.every(r=>seen.has(r.id)||r.kind==='access'&&r.w<c.inner+1),'إمكانية الوصول دون المرور بغرفة نوم أو استقبال');
 let xs=[...new Set([0,c.width,...ts.flatMap(t=>[t.x,t.x+t.w])])].sort((a,b)=>a-b),ys=[...new Set([0,c.length,...ts.flatMap(t=>[t.y,t.y+t.h])])].sort((a,b)=>a-b),big=[],space=0,wall=0;
 for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){let x=xs[i-1],y=ys[j-1],w=xs[i]-x,h=ys[j]-y;if(ts.some(t=>G.at(t,x+w/2,y+h/2)))space+=w*h;else{wall+=w*h;if(w>Math.max(c.outer,c.inner)&&h>Math.max(c.outer,c.inner))big.push({x,y,w,h});}}
 test(!big.length&&space+wall===c.width*c.length&&space===rs.reduce((s,r)=>s+G.area(r),0),'ميزان المساحات وعدم ترك فراغ كبير غير مصنف');
 let hard=checks.filter((x,i)=>!x.ok&&[0,1,3].includes(i)).map(x=>x.msg);if(E.multipleSanitaryDoors(rs,op))hard.push('لا يمكن وضع بابين للصحيات.');let advisory=[...checks.filter((x,i)=>!x.ok&&![0,1,3].includes(i)).map(x=>x.msg),...rs.filter(r=>r.kind==='court'&&!E.courtSize(r)).map(r=>'راجع قياسات المنور بعد التعديل: '+r.name)];if(p.pendingOpenings?.length)advisory.push('فتحات مؤجلة تحتاج إعادة تموضع: '+p.pendingOpenings.length);if(p.stair){let h=rs.find(r=>r.kind===(p.stair.host||'hall'));if(!h||![p.stair,p.stair.entry,p.stair.exit].every(a=>a&&G.contains(h,a)))advisory.push('الدرج أو مساحة الوصول تتعارض مع الجدران الجديدة؛ عدّل الجدران قبل التنفيذ.');}
 return {ok:!hard.length,errors:hard,checks,space,wall,unassigned:big,advisory};
}
function geometry(p,ids,delta){let d=typeof delta==='number'?{x:delta,y:delta}:delta;if(!d||!Number.isInteger(d.x)||!Number.isInteger(d.y))throw Error('الإزاحة بالسنتيمتر الصحيح');let all=groups(p),gs=all.filter(g=>ids.includes(g.id));if(!gs.length||gs.length!==new Set(ids).size)throw Error('اختر قطع جدار صالحة');let active=gs.filter(g=>d[g.k]!==0),selected=new Set(active.map(g=>g.id)),q=copy(p),moves=new Map(),changed=new Set();
// No silent extension along the same axis. A rectangle side may have several incident segments.
// Virtual exterior divisions can follow as geometry (not visible physical walls) only if required;
// here they remain explicit, so no extra room or wall is shifted silently.
let missing=new Set();for(let g of active)for(let s of g.sides){let peers=all.filter(a=>a.axis===g.axis&&a.sides.some(t=>t.id===s.id&&t.sign===s.sign));for(let a of peers)if(!selected.has(a.id))missing.add(a.id);}
if(missing.size||p.manualOrthogonal||p.rooms.some(r=>r.tiles)){return manualGeometry(p,ids,d);}
for(let g of active)for(let s of g.sides){if(!moves.has(s.id))moves.set(s.id,{x:new Set(),y:new Set()});moves.get(s.id)[g.k].add(s.sign);}
for(let r of q.rooms){let ss=moves.get(r.id);if(!ss)continue;for(let k of ['x','y']){let set=ss[k],size=k==='x'?'w':'h',lo=r[k]+(set.has(0)?d[k]:0),hi=end(r,k)+(set.has(1)?d[k]:0);r[k]=lo;r[size]=hi-lo;}changed.add(r.id);}
if(q.rooms.some(r=>r.w<1||r.h<1||r.x<0||r.y<0||end(r,'x')>q.config.width||end(r,'y')>q.config.length))throw Error('تجاوز حدود الأرض أو أصبح أحد الأبعاد غير صالح');if(q.rooms.some((a,i)=>q.rooms.slice(i+1).some(b=>overlap(a.x,end(a,'x'),b.x,end(b,'x'))&&overlap(a.y,end(a,'y'),b.y,end(b,'y')))))throw Error('تداخل الفراغات؛ قلّل الإزاحة أو حدّد القطع المتصلة اللازمة');
let shifts=reflowOpenings(p,q,true);q.manualOrthogonal=true;return {plan:q,changed:[...changed],groups:gs,shifts,delta:d};}
// Open circulation strips are clear space, not walls. After moving an adjacent
// facade, remove any stale part occupying the full-thickness wall or its T-junction.
// A fully open strip follows its two outside neighbours when their common
// boundary becomes longer. A partially closed strip is intentional: do not reopen it.
function followOpenStrips(p,q){
 const before=groups(p),after=groups(q),lookup=(plan,id)=>plan.rooms.find(r=>r.id===id),changed=[];
 for(const r of p.rooms.filter(r=>r.kind==='access'&&!r.tiles)){
  const a=lookup(q,r.id);if(!a||['x','y','w','h'].some(k=>a[k]!==r[k])||a.tiles)continue;
  for(const g of before){if(!g.virtual||!g.rooms.every(id=>lookup(p,id).kind!=='access'))continue;
   const t=g.segments[0],k=g.k,j=k==='x'?'y':'x';
   if(r[k]!==t.at-t.gap/2||end(r,k)!==t.at+t.gap/2||r[j]!==t.lo||end(r,j)!==t.hi)continue;
   const next=after.find(v=>v.id===g.id&&v.segments[0].at===t.at&&v.segments[0].gap===t.gap);if(!next)continue;
   const u=next.segments[0];if(u.lo===t.lo&&u.hi===t.hi)continue;
   const rect=g.axis==='v'?{x:r.x,y:u.lo,w:r.w,h:u.hi-u.lo}:{x:u.lo,y:r.y,w:u.hi-u.lo,h:r.h};
   if(q.rooms.some(b=>b.id!==r.id&&G.tiles(b).some(tile=>G.over(tile,rect))))continue;
   Object.assign(a,rect);changed.push(r.id);break;
  }
 }
 return changed;
}
function repairWallJunctions(q){
 const all=groups(q),by=id=>q.rooms.find(r=>r.id===id),blocks=[];
 for(const g of all){if(g.virtual||g.rooms.every(id=>out(by(id))))continue;
  const t=g.segments[0],at=t.at-t.gap/2;let lo=t.lo,hi=t.hi;
  for(const other of all){if(other.axis===g.axis||other.virtual||other.rooms.every(id=>out(by(id))))continue;
   const u=other.segments[0],a=u.at-u.gap/2,b=u.at+u.gap/2;
   if(u.hi<at||u.lo>at+t.gap)continue;
   if(b===lo)lo=Math.min(lo,a);if(a===hi)hi=Math.max(hi,b);
  }
  blocks.push(g.axis==='v'?{x:at,y:lo,w:t.gap,h:hi-lo}:{x:lo,y:at,w:hi-lo,h:t.gap});
 }
 const changed=[];
 for(const r of q.rooms.filter(r=>r.kind==='access')){let before=G.area(r),pieces=G.tiles(r);for(const b of blocks)pieces=pieces.flatMap(t=>G.subtract(t,b));if(pieces.reduce((a,t)=>a+t.w*t.h,0)===before)continue;
  changed.push(r.id);if(!pieces.length)q.rooms=q.rooms.filter(a=>a.id!==r.id);else G.set(r,pieces);
 }
 return changed;
}
function finishManual(q){let original=copy(q),repaired=repairWallJunctions(q);if(repaired.length)reflowOpenings(original,q,true);q.manualOrthogonal=true;q.free=true;q.validation=validateManual(q);if(!q.validation.ok)throw Error(q.validation.errors.join('؛ '));q.levels=[];let n=q.config.floors;for(let i=1;i<n;i++){let u=F.upper(q,i,n,true);if(!u)throw Error('تعذر تكوين نسخة الطابق العلوي');q.levels.push(u);}V.annotateSanitary(q);q.notes=[...(q.notes||[]).filter(n=>!n.startsWith('تنبيه تعديل يدوي:')&&n!=='مخطط تعديل يدوي غير تنفيذي؛ راجع التنبيهات وأكمل التعديل قبل التنفيذ.'),'مخطط تعديل يدوي غير تنفيذي؛ راجع التنبيهات وأكمل التعديل قبل التنفيذ.',...(q.validation.advisory||[]).map(n=>'تنبيه تعديل يدوي: '+n)];return q;}
// A bounded, serializable checkpoint makes consecutive +/- edits on the same
// selection reversible, even after accepting them. Other edits invalidate it.
function cleanMove(p){let q=copy(p);delete q.wallMove;return q;}
function moveFingerprint(p){let q=cleanMove(p);return JSON.stringify(q);}
function apply(p,ids,delta){try{
 let d=typeof delta==='number'?{x:delta,y:delta}:delta;
 if(!d||!Number.isInteger(d.x)||!Number.isInteger(d.y))throw Error('الإزاحة بالسنتيمتر الصحيح');
 let all=groups(p),chosen=all.filter(g=>ids.includes(g.id));if(!chosen.length||chosen.length!==new Set(ids).size)throw Error('اختر قطع جدار صالحة');
 d={x:chosen.some(g=>g.k==='x')?d.x:0,y:chosen.some(g=>g.k==='y')?d.y:0};let active=chosen.filter(g=>d[g.k]!==0).map(g=>g.id).sort();
 if(!active.length)return {ok:true,plan:copy(p),changed:[],shifts:[],message:'لا توجد إزاحة.'};
 let key=active.join('|'),checkpoint=p.wallMove,origin=cleanMove(p),total={...d};
 if(checkpoint&&checkpoint.key===key&&checkpoint.fingerprint===moveFingerprint(p)){
  origin=checkpoint.origin;total={x:checkpoint.delta.x+d.x,y:checkpoint.delta.y+d.y};
 }
 if(!total.x&&!total.y){let q=cleanMove(origin);return {ok:true,plan:q,changed:q.rooms.filter(a=>JSON.stringify(a)!==JSON.stringify(p.rooms.find(b=>b.id===a.id))).map(a=>a.id),shifts:[],message:'تم إرجاع الجدران والفتحات إلى هندستها الأصلية بالكامل.'};}
 let r=geometry(origin,active,total),followed=followOpenStrips(origin,r.plan),q=finishManual(r.plan);
 r.changed=[...new Set([...r.changed,...followed,...p.rooms.filter(a=>JSON.stringify(a)!==JSON.stringify(q.rooms.find(b=>b.id===a.id))).map(a=>a.id)])];
 q.wallMove={key,origin:cleanMove(origin),delta:total,fingerprint:moveFingerprint(q)};
 let warns=q.validation.advisory||[];return {...r,plan:q,ok:true,message:'تم التحريك الموضعي وتحديث الطوابق تلقائياً.'+(r.shifts.length?' تم تحديث '+r.shifts.length+' فتحة.':'')+(warns.length?' تنبيهات للمراجعة: '+warns.join('؛ '):'')};
 }catch(e){return {ok:false,message:e.message,required:e.required||[]};}}

const api={groups,geometry,apply,fitOpenings,reflowOpenings,extensionTarget,extend,doorTarget,validateManual,repairWallJunctions,finishManual};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HouseWallEdit=api;})(globalThis);

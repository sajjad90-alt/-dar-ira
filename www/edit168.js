(function(root){
'use strict';
const load=(n,g)=>typeof module==='object'?require('./'+n):root[g];
const G=load('orthogonal','HouseOrthogonal'),W=load('wall-edit','HouseWallEdit'),F=load('floors','HouseFloors'),A=load('assistant167','DarChat167'),E=load('engine','HouseEngine'),C=load('cad-edit','HouseCadEdit');
const clone=o=>JSON.parse(JSON.stringify(o)),fail=s=>{throw Error(s)},room=(p,id)=>p.rooms.find(r=>r.id===id),over=(a,b,c,d)=>Math.min(b,d)-Math.max(a,c),names={rec:'الاستقبال',kit:'المطبخ',bath:'المجمع الصحي',guest:'مجمع الضيوف',hall:'الهول',bed:'غرفة النوم',front:'الفناء',garage:'الكراج',court:'المنور',pass:'الممر',access:'المسار'};
const title=r=>r?.name||names[r?.kind]||'بدون اسم',code=i=>'W'+String(i).padStart(2,'0'),edge=(w,lo=w.lo,hi=w.hi,at=w.at,t=w.gap)=>w.axis==='v'?{x:at,y:lo,w:t,h:hi-lo}:{x:lo,y:at,w:hi-lo,h:t};
const on=(w,z)=>z.axis===w.axis&&z.at===w.at&&z.gap===w.gap&&over(w.lo,w.hi,z.start,z.start+z.size)>0&&[z.a,z.b].includes(w.a)&&[z.a,z.b].includes(w.b);
function raw(p){
 let list=C.edges(p).filter(w=>!p.rooms.some(r=>G.tiles(r).some(t=>G.over(edge(w),t))));
 for(let r of p.rooms)for(let k of ['x','y']){
  let fs=G.faces(r,k),axis=k==='x'?'v':'h',L=k==='x'?p.config.width:p.config.length;
  for(let f of fs){
   if((!f.sign&&f.at===p.config.outer)||(f.sign&&f.at===L-p.config.outer)){
    let w={a:f.sign?r.id:null,b:f.sign?null:r.id,at:f.sign?f.at:0,axis,gap:p.config.outer,lo:f.lo,hi:f.hi,outer:true};
    if(!p.rooms.some(a=>G.tiles(a).some(t=>G.over(edge(w),t))))list.push(w)
   }
   if(!f.sign)continue;
   for(let g of fs.filter(x=>!x.sign&&x.at-f.at===p.config.inner)){
    let lo=Math.max(f.lo,g.lo),hi=Math.min(f.hi,g.hi);
    let w={axis,at:f.at,lo,hi,gap:p.config.inner,a:r.id,b:r.id};
    if(hi>lo&&!p.rooms.some(a=>G.tiles(a).some(t=>G.over(edge(w),t))))list.push(w)
   }
  }
 }
 return list
}
function catalog(p,old=p.wall168?.list||[],seq=p.wall168?.seq||1){
 let list=[],used=new Set();
 for(let w of raw(p)){
  const prior=old.filter(t=>t.a===w.a&&t.b===w.b&&t.axis===w.axis&&t.at===w.at&&over(t.lo,t.hi,w.lo,w.hi)>0);
  const cuts=[...new Set([w.lo,w.hi,...prior.flatMap(t=>[t.lo,t.hi]).filter(v=>v>w.lo&&v<w.hi&&prior.some(a=>a.lo===v)&&prior.some(a=>a.hi===v))])].sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
   let lo=cuts[i-1],hi=cuts[i],match=prior.filter(t=>!used.has(t.code)&&over(t.lo,t.hi,lo,hi)>0).sort((a,b)=>over(b.lo,b.hi,lo,hi)-over(a.lo,a.hi,lo,hi))[0];
   let id=match?.code||code(seq++);used.add(id);list.push({...w,lo,hi,code:id})
  }
 }
 return {list:list.sort((a,b)=>+a.code.slice(1)- +b.code.slice(1)),seq}
}
function update(p,q,prior){
 q.wall168=catalog(q,prior.list,prior.seq);
 delete q.wallMove;delete q.lastMove168;return q
}
function attached(s,w){
 let t=F.parts(s),axis=w.axis==='v'?'x':'y',j=axis==='x'?'y':'x';
 return t.some(r=>(Math.abs(G.end(r,axis)-w.at)<.01||Math.abs(r[axis]-w.at-w.gap)<.01)&&over(w.lo,w.hi,r[j],G.end(r,j))>0.01)
}
function clearStair(q,s,ops=q.openings){
 const h=q.rooms.find(r=>r.kind===(s.host||'hall')&&[s.entry,s.exit,...F.parts(s)].every(t=>G.contains(r,t)));
 if(!h)return false;
 return !ops.some(o=>o.kind==='door'&&[o.a,o.b].includes(h.id)&&F.parts(s).some(t=>F.over(t,F.openingZone(o,h))))
}
function finish(p,q,prior,message,review=false){
 if(q.stair&&!clearStair(q,q.stair))fail('التعديل يتعارض مع الدرج أو مدخله. انقل الدرج أو الفتحة أولاً.');
 delete q.lastMove168;delete q.wall168;q=W.finishManual(q);update(p,q,prior);
 for(let w of prior.list)if(w.moved&&!q.wall168.list.some(t=>t.code===w.code&&t.at===w.at))fail('لم يبقَ الجدار المطلوب متصلاً. جرّب إزاحة أصغر.');
 let was=W.validateManual(p).advisory;
 let warnings=q.validation.advisory.filter(t=>!was.includes(t)||t!=='عدم ترقيق الجدران بين الفراغات');
 let l=E.limits(q.config);
 for(let r of q.rooms){
  if(r.kind==='garage'&&(r.h<500||r.w<275))warnings.push('راجع مساحة الكراج بعد التعديل');
  if(r.kind==='rec'&&(r.w<l.rw||r.h<l.rl))warnings.push('الاستقبال دون الأبعاد المفضلة');
  if(r.kind==='kit'&&r.w<200)warnings.push('عرض المطبخ أقل من مترين');
 }
 for(let f of q.levels||[])for(let c of f.validation.checks)if(!c.ok)warnings.push('الطابق العلوي يحتاج مراجعة '+c.msg);
 q.validation.advisory=[...new Set([...q.validation.advisory,...warnings])];
 return {plan:q,message:message+(warnings.length?' • تنبيه '+[...new Set(warnings)].slice(0,3).join('، '):''),review}
}
function fixOpenings(p,q,targets=[],d=0){
 for(let z of q.openings){
  let a=room(q,z.a),b=room(q,z.b);if(!a||!b)fail('فقدت فتحة اتصالها بأحد الفراغات.');
  let at=z.at+(targets.some(w=>on(w,z))?d:0);
  let e=G.wallEdge(a,b,z.axis,z.gap).find(t=>t.at===at&&t.lo<=z.start&&t.hi>=z.start+z.size);
  if(!e)fail('سيقطع التعديل '+(z.kind==='door'?'باباً':'شباكاً')+' بين '+title(a)+' و'+title(b)+'. حرّك الفتحة أولاً أو غيّر المسافة.');
  Object.assign(z,e)
 }
}
function fingerprint(p){
 const x=JSON.stringify([p.rooms,p.openings,p.stair,p.config,p.wall168?.list,p.pendingOpenings]);
 let h=2166136261;for(let i=0;i<x.length;i++)h=Math.imul(h^x.charCodeAt(i),16777619);
 return x.length+'-'+(h>>>0)
}
function move(p,ws,d){
 const ids=ws.map(t=>t.code).sort().join(','),memo=p.lastMove168;
 if(memo&&memo.ids===ids&&memo.after===fingerprint(p)){
  let total=memo.delta+d,base=clone(memo.base);
  if(!total)return {plan:base,focus:ws.length===1?ws[0].code:null,message:'عاد الجدار وفتحاته إلى موضعها السابق.'};
  let endpoints=catalog(base).list.filter(t=>ids.split(',').includes(t.code));
  let result=move(base,endpoints,total);
  result.message='الإزاحة الإضافية '+Math.abs(d)+' سم. إجمالي الإزاحة '+result.message;
  return result
 }
 if(!Number.isInteger(d)||!d)fail('أدخل مسافة صحيحة بالسنتيمتر.');
 if(ws.some(w=>w.outer))fail('حد الأرض ثابت. اختر جداراً يفصل فراغين داخل حدودها.');
 let q=clone(p),prior=catalog(p),bands=new Map();
 for(let w of ws){
  let t=prior.list.find(t=>t.code===w.code);t.at+=d;t.moved=true;
  for(let [id,sign] of [[w.a,1],[w.b,0]]){
   let at=w.at+(sign?0:w.gap),k=w.axis==='v'?'x':'y';
   let face=G.faces(room(p,id),k).find(f=>f.at===at&&f.sign===sign&&f.lo<=w.lo&&f.hi>=w.hi);
   if(!face)fail('تغير هذا المقطع، أعد اختياره.');
   let key=[id,sign,at,face.lo].join('|');
   if(!bands.has(key))bands.set(key,{face,expand:sign?d>0:d<0,w,spans:[]});
   bands.get(key).spans.push([w.lo,w.hi])
  }
 }
 for(let expand of [false,true])for(let b of bands.values()){
  if(b.expand!==expand)continue;
  let {w,face:f}=b,r=room(q,f.id),spans=[];
  for(let [lo,hi] of b.spans.sort((a,b)=>a[0]-b[0])){
   let prev=spans.at(-1);if(prev&&lo-prev[1]<=w.gap)prev[1]=hi;else spans.push([lo,hi])
  }
  for(let [lo,hi] of spans){
   if(!expand){if(lo>f.lo)lo=Math.max(f.lo,lo-w.gap);if(hi<f.hi)hi=Math.min(f.hi,hi+w.gap)}
   let rect=edge(w,lo,hi,Math.min(f.at,f.at+d),Math.abs(d));
   if(!expand&&!G.contains(r,rect))fail('المسافة تتجاوز حدود '+title(r)+' أو تقطع جداراً آخر.');
   if(expand)G.add(r,rect);else G.remove(r,rect)
  }
 }
 fixOpenings(p,q,ws,d);
 let num=p.openings.filter(z=>ws.some(w=>on(w,z))).length;
 let result=finish(p,q,prior,ws.map(w=>w.code).join(' + ')+' بمقدار '+Math.abs(d)+' سم. عدد الفتحات المنقولة معه '+num+'.');
 if(result.plan.openings.length!==p.openings.length||p.openings.some(z=>!result.plan.openings.some(o=>o.a===z.a&&o.b===z.b&&o.start===z.start&&o.kind===z.kind&&o.size===z.size&&o.at===z.at+(ws.some(w=>on(w,z))?d:0))))fail('لم يمكن تثبيت جميع الفتحات دون تغيير موضع إحداها.');
 result.focus=ws.length===1?ws[0].code:null;
 let base=clone(p);delete base.lastMove168;delete base.wallMove;
 result.plan.lastMove168={base,ids,delta:d,after:fingerprint(result.plan)};
 return result
}
function split(p,w,pos){
 if(pos<=w.lo||pos>=w.hi||!Number.isInteger(pos))fail('طول المقطع '+(w.hi-w.lo)+' سم. اختر نقطة داخل طوله.');
 for(let z of p.openings)if(on(w,z)&&pos>z.start&&pos<z.start+z.size)fail('النقطة داخل '+(z.kind==='door'?'باب':'شباك')+' من '+(z.start-w.lo)+' إلى '+(z.start+z.size-w.lo)+' سم من '+(w.axis==='v'?'الأمام':'اليسار')+'. اختر نقطة خارج الفتحة.');
 if(w.outer)fail('اختر مقطعاً داخل الأرض للتقسيم.');let q=clone(p),c=catalog(p),other=code(c.seq++);
 c.list.find(t=>t.code===w.code).hi=pos;c.list.push({...w,lo:pos,code:other});q.wall168=c;delete q.lastMove168;
 return {plan:q,focus:w.code,split:true,message:'أصبح '+w.code+' بطول '+(pos-w.lo)+' سم و'+other+' بطول '+(w.hi-pos)+' سم. اختر أحدهما لتحريكه منفرداً.'}
}
function erase(p,w,lo=w.lo,hi=w.hi,shorten=false){
 if(w.outer)fail('هذا حد خارجي للأرض. اختر جداراً داخل الحدود.');
 let q=clone(p),c=catalog(p),r=room(q,w.a),b=room(q,w.b);
 let gone=p.openings.filter(z=>on(w,z)&&over(lo,hi,z.start,z.start+z.size)>0);
 if(gone.some(z=>shorten||z.start<lo||z.start+z.size>hi))fail('المقطع يتقاطع مع فتحة. انقلها قبل التقصير أو الحذف.');
 q.openings=q.openings.filter(z=>!gone.some(u=>u.axis===z.axis&&u.at===z.at&&u.start===z.start));
 let contiguous=c.list.some(t=>t.code!==w.code&&t.a===w.a&&t.b===w.b);
 let exterior=['front','access','court','garage','terrace'];
 if(r===b||shorten||contiguous||exterior.includes(r.kind)!==exterior.includes(b.kind)){
   G.add(r,edge(w,lo,hi));
 }else{
   if(['front','access','court','garage','terrace'].includes(r.kind)!==['front','access','court','garage','terrace'].includes(b.kind))fail('هذا جدار يفصل البيت عن الخارج. استخدم فتحة أو قصّر الجدار بدل دمج الداخل بالخارج.');
   if(b.kind==='hall'||r.kind==='pass')[r,b]=[b,r];
   G.set(r,[...G.tiles(r),...G.tiles(b),edge(w,lo,hi)]);q.rooms=q.rooms.filter(t=>t!==b);
   for(let z of [...q.openings,...(q.pendingOpenings||[])])for(let k of ['a','b'])if(z[k]===b.id)z[k]=r.id;
   q.config.beds=q.rooms.filter(t=>t.kind==='bed').length;
   r.name=[title(r),title(b)].join(' + ');r.customName=true
 }
 fixOpenings(p,q);
 return finish(p,q,c,(shorten?'تقصير ':'حذف ')+w.code+' بطول '+(hi-lo)+' سم.'+(gone.length?' ستُحذف معه '+gone.length+' من الفتحات التابعة له.':'')+(b!==r&&!room(q,b.id)?' دمج الفراغين في '+title(r)+'.':''),true)
}
function draw(p,point,side,n){
 if(!point||!side||!Number.isInteger(n)||n<10)fail('اختر نقطة البداية والاتجاه والطول بالسنتيمتر.');
 let h=['left','right'].includes(side),k=h?'x':'y',j=h?'y':'x',end={...point};
 end[k]+=(side==='left'||side==='front'?-1:1)*n;
 let w={axis:h?'h':'v',at:Math.round(point[j]-p.config.inner/2),gap:p.config.inner,lo:Math.min(point[k],end[k]),hi:Math.max(point[k],end[k])};
 if(!p.rooms.some(r=>G.contains(r,edge(w))))fail('ارسم القاطع داخل غرفة واحدة من دون تجاوز الجدران.');
 let {plan:q}=C.draw(p,point,end,0);
 freeze(p,q);return finish(p,q,catalog(p),'قاطع جديد بطول '+n+' سم وسماكة '+w.gap+' سم.',true)
}
function freeze(p,q){
 if(q.openings.length!==p.openings.length)fail('يقطع هذا المسار باباً أو شباكاً.');
 for(let z of p.openings){
  let t=q.openings.find(o=>o.axis===z.axis&&o.at===z.at&&o.kind===z.kind&&o.size===z.size&&z.start>=o.lo&&z.start+z.size<=o.hi&&!o.keep168);
  if(!t)fail('سيتعارض المسار مع فتحة موجودة.');
  t.keep168=true;t.start=z.start
 }
 q.openings.forEach(o=>delete o.keep168)
}
function extend(p,w,sign,n){
 if(w.outer)fail('اختر قاطعاً داخلياً.');
 let from=sign===1?w.hi:w.lo,rect=edge(w,Math.min(from,from+sign*n),Math.max(from,from+sign*n));
 let q=clone(p),c=catalog(p),rs=q.rooms.filter(r=>G.tiles(r).some(t=>G.over(t,rect)));
 if(!rs.length||rs.length>1||rs.some(r=>['front','access','garage'].includes(r.kind)))fail('المسار يصطدم بجدار أو لا يصل إلى فراغ داخلي. حدّد نهاية أخرى.');
 let r=rs[0],k=w.axis==='h'?'x':'y',to=from+sign*n,start=from;
 for(;Math.abs(start-from)<=w.gap&&start!==to;start+=sign)if(G.contains(r,edge(w,Math.min(start,to),Math.max(start,to))))break;
 if(start===to||Math.abs(start-from)>w.gap)fail('لا يمكن تجاوز جدار آخر. أدخل طولاً أقصر.');
 let cut=edge(w,Math.min(start,to),Math.max(start,to));G.remove(r,cut);
 if(!G.connected(r)){
  let a={x:w.axis==='v'?w.at+Math.floor(w.gap/2):start,y:w.axis==='v'?start:w.at+Math.floor(w.gap/2)},b={...a,[k]:to};
  let out=C.draw(p,a,b,1);q=out.plan||out;freeze(p,q);
 }else fixOpenings(p,q);
 if(q.openings.length!==p.openings.length)fail('سيؤثر التطويل على فتحة قائمة.');
 return finish(p,q,c,'تمديد '+w.code+' بمقدار '+n+' سم من الطرف المحدد.',true)
}
const norm=s=>A.norm(s).replace(/[إأآ]/g,'ا').replace(/گ/g,'ك').replace(/\s+/g,' ').trim();
function direction(s){
 let a=[...s.matchAll(/(?:ال)?(يمين|ايمن|يسار|ايسر|امام|قدام|جدام|فوك|فوق|اعلى|الاعلى|شارع|خلف|ورا|جوه|اسفل|تحت)/g)].at(-1)?.[1];
 return !a?null:/يمين|ايمن/.test(a)?'right':/يسار|ايسر/.test(a)?'left':/خلف|ورا|جوه|اسفل|تحت/.test(a)?'rear':'front'
}
function ascending(s){
 let [a,b]=F.parts(s).slice(0,2);if(!a||!b)return null;
 return Math.abs(b.x-a.x)>Math.abs(b.y-a.y)?b.x>a.x?'right':'left':b.y>a.y?'rear':'front'
}
function stairs(p,w,side,turn){
 if(!p.stair)fail('اختر مخططاً فيه درج أولاً.');
 const h=p.rooms.find(r=>r.kind===(p.stair?.host||'hall'));
 if(!h||w&&![w.a,w.b].includes(h.id))fail('اختر جداراً يحدّ الفراغ الذي يحتوي الدرج.');
 const order=['front','right','rear','left'],dir=ascending(p.stair),target=turn==='reverse'?order[(order.indexOf(dir)+2)%4]:turn==='cw'?order[(order.indexOf(dir)+1)%4]:turn==='ccw'?order[(order.indexOf(dir)+3)%4]:turn;
 if(!side&&!w&&!target)fail('حدّد رمز الجدار أو جهة الالتصاق أو اتجاه الصعود.');
 let q=clone(p);
 let s=F.findStair({...q,config:{...q.config,stairType:q.stair.type}},t=>{
  if(w&&!attached(t,w))return false;
  if(side&&t.firstWall!==side&&t.contact!==side)return false;
  if(target&&ascending(t)!==target)return false;
  return clearStair(q,t,t.openings)
 });
 if(!s)fail('لم أجد وضعاً ملاصقاً يحقق الطلب مع الخلوص والفتحات. جرّب جداراً آخر أو اتجاهاً آخر.');
 q.openings=s.openings;delete s.openings;q.stair=s;
 const dirs={front:'الأمام',rear:'الخلف',left:'اليسار',right:'اليمين'};
 let dz=s.doorMoves.map(t=>'نقل باب '+title(room(p,t.a))+' / '+title(room(p,t.b))+' بمقدار '+Math.abs(t.to-t.from)+' سم');
 return finish(p,q,catalog(p),'اتجاه الصعود الأول نحو '+dirs[ascending(s)]+(w?' مع ملامسة '+w.code:'')+'. '+dz.join('، '),true)
}
function rename(p,id,name){
 let q=clone(p),r=room(q,id);if(!r)fail('اختر غرفة أو مجمعاً صحياً.');
 if(name.length>50||/[<>\x00-\x1F]/.test(name))fail('أدخل اسماً نصياً لا يتجاوز ٥٠ حرفاً.');
 let old=title(r);r.name=name;r.customName=true;
 q.wall168=catalog(p);delete q.lastMove168;
 return {plan:q,message:name?'تغيير اسم '+old+' إلى '+name+'.':'حذف اسم '+old+' فقط. بقي الفراغ وأبعاده ووظيفته.'}
}
function nameMatch(p,s){
 let clean=t=>norm(t).replace(/^(?:ال|لل)/,'');
 let specific=p.rooms.filter(r=>r.name&&clean(r.name).length>=3&&s.includes(clean(r.name))&&r.kind!=='front');
 let kind=/مجمع|حمام|صحيات/.test(s)?/ضيوف|خارجي/.test(s)?'guest':'bath':/مطبخ/.test(s)?'kit':/استقبال|مجلس/.test(s)?'rec':/هول|صاله/.test(s)?'hall':/نوم/.test(s)?'bed':/كراج/.test(s)?'garage':/منور/.test(s)?'court':/ممر/.test(s)?'pass':null;
 let arr=kind?p.rooms.filter(r=>r.kind===kind):specific;
 if(arr.length>1){let i=/الثاني/.test(s)?1:/الثالث/.test(s)?2:/الاول/.test(s)?0:+(s.match(/(?:نوم|منور)\s*(\d+)/)?.[1]||0)-1;if(i<0)fail('هناك أكثر من فراغ بهذا الاسم. اختره من قائمة الأسماء أو حدّد رقمه.');return arr[i]}
 return arr[0]
}
function opening(p,s,w){
 let kind=/باب/.test(s)?'door':'window',r=nameMatch(p,s);
 let ix=p.openings.map((z,i)=>({z,i})).filter(({z})=>z.kind===kind&&(!w||on(w,z))&&(!r||[z.a,z.b].includes(r.id)));
 if(ix.length!==1)fail('حدّد مقطعاً فيه فتحة واحدة من هذا النوع، مثلاً حرك شباك W12 يمين ١٠ سم.');
 let q=clone(p),z=q.openings[ix[0].i];
 let dir=direction(s),v=z.axis==='v',n=A.quantity(s),lo=Math.max(z.lo,w?.lo??z.lo),hi=Math.min(z.hi,w?.hi??z.hi);
 if(/منتصف|وسط|لنص|بالنص/.test(s)){z.start=Math.round((lo+hi-z.size)/2)}
 else if(/عرض|وسع|كبر|صغر|ضيق/.test(s)){
  if(!n)fail('اكتب العرض والقياس بالسم أو المتر.');
  let size=/الى|خلي|اجعل/.test(s)?n:/صغر|ضيق/.test(s)?z.size-n:/وسع|كبر/.test(s)?z.size+n:n;
  if(size<20||size>hi-lo)fail('العرض خارج طول المقطع المتاح للفتحة.');
  z.size=size;z.start=Math.min(z.start,hi-size)
 }else if(/حرك|انقل|ازح/.test(s)){
   if(!(v?['front','rear']:['left','right']).includes(dir))fail(v?'حدد الأمام أو الخلف.':'حدد اليمين أو اليسار.');
   let sign=['rear','right'].includes(dir)?1:-1;
   if(/نهايه|طرف/.test(s))z.start=sign===1?hi-z.size:lo;
   else {if(!n)fail('أدخل مسافة الحركة.');z.start+=n*sign}
 }else fail('اكتب تحريك الفتحة أو تغيير عرضها.');
 if(q.openings.some(t=>t!==z&&t.axis===z.axis&&t.at===z.at&&t.start<z.start+z.size&&t.start+t.size>z.start))fail('هناك فتحة أخرى في الموضع المطلوب.');
 if(z.start<lo||z.start+z.size>hi)fail('تتجاوز الفتحة نهاية المقطع.');
 return finish(p,q,catalog(p),'عرض الفتحة '+z.size+' سم. بدايتها بعد '+(z.start-lo)+' سم من '+(v?'الأمام':'اليسار')+'.')
}
function localSize(p,s,ids,selected){
 let r=nameMatch(p,s),n=A.quantity(s);if(!r||!n)fail('حدّد الغرفة والمقدار بالمتر أو السنتيمتر.');
 let all=catalog(p).list,axis=/طول|عمق/.test(s)?'h':'v',dir=direction(s),sides=all.filter(w=>!w.outer&&w.axis===axis&&[w.a,w.b].includes(r.id));
 let match=/مطبخ/.test(s)&&/استقبال/.test(s);
 if(match){r=room(p,p.rooms.find(t=>t.kind===(s.indexOf('مطبخ')<s.indexOf('استقبال')?'kit':'rec'))?.id);sides=sides.filter(w=>[room(p,w.a).kind,room(p,w.b).kind].includes('kit')&&[room(p,w.a).kind,room(p,w.b).kind].includes('rec'))}
 else if(dir){if(['front','rear'].includes(dir))axis='h';let high=['right','rear'].includes(dir);sides=all.filter(w=>!w.outer&&w.axis===axis&&(high?w.a===r.id:w.b===r.id))}
 else if(ids.length||selected&&sides.some(w=>w.code===selected))sides=sides.filter(w=>w.code===(ids[0]||selected));
 if(!sides.length)fail('لا يوجد مقطع حر في الجهة المطلوبة. حدّد رمز الجدار.');
 if(new Set(sides.map(w=>w.at)).size>1||!dir&&sides.length>1)fail('اختر المقطع المطلوب كي لا يتغير جدار آخر. الخيارات '+sides.map(t=>t.code).join('، '));
 let cut=/صغر|قلل|نقص|ضيق/.test(s.split(/ و(?=صغر|كبر|وسع|قلل|نقص|زيد)/)[0]);
 let step=/الى|اجعل|خلي/.test(s)?n-r[axis==='v'?'w':'h']:cut?-n:n;
 return move(p,sides,sides[0].a===r.id?step:-step)
}
function handle(p,input,selected,point){
 let s=norm(input).replace(/دبليو|دبل يو/g,'w'),c=catalog(p),ids=[...s.matchAll(/w\s*0*(\d+)/gi)].map(m=>code(+m[1])),find=id=>c.list.find(w=>w.code===id),one=find(ids[0]||selected);
 if(ids.length>1&&!/حتى|لحد|يلتقي/.test(s))fail('اختر مقطعاً واحداً أو حدّد جدار التقاء.');
 if(ids.some(id=>!find(id)))fail('رمز الجدار غير موجود في المخطط الحالي.');
 if(/^(لا |هل |شنو|تراجع|ارجع خطوتين|راجع|حلل|كم |ليش|ممكن |اقترح)/.test(s))return A.handle(p,input);
 if(/ثم|بعدها|ولا |بدون تغيير|و(?:حرك|اقسم|احذف|طول)/.test(s))fail('أرسل عملية واحدة لكل خطوة.');
 if(/ارسم|انشئ قاطع/.test(s))return draw(p,point,direction(s),A.quantity(s));
 if(/اسم|^سم[ي ]|تسميه/.test(s)){
  let parts=input.trim().split(/\s+(?:إلى|الى|إلي|الي|باسم|ليصبح|لـ|بـ)\s+/),r=nameMatch(p,norm(parts[0]));
  if(!r)fail('حدّد الغرفة من قائمة الأسماء أو اكتب اسمها الحالي.');
  if(/حذف|امسح|شيل|الغ /.test(s))return rename(p,r.id,'');
  if(parts.length!==2||!parts[1].trim())fail('مثال، غير اسم المطبخ إلى مطبخ تحضيري.');
  return rename(p,r.id,parts[1].trim())
 }
 if(/درج|سلم/.test(s)&&!/حمام|مجمع|صحيات/.test(s)){
  let dir=direction(s),turn=/اعكس|عكس|١٨٠|180/.test(s)?'reverse':/90|دور/.test(s)?/يسار|عقارب الساعه عكس/.test(s)?'ccw':'cw':/اتجاه|صعود/.test(s)?dir||'reverse':null;
  let w=ids.length||/هذا|المحدد/.test(s)?one:null;
  return stairs(p,w,!w&&!turn?dir:null,turn)
 }
 let bare=s.replace(/w\s*\d+/ig,'');
 if(/باب|شباك|نافذه/.test(s)&&!/احذف الجدار/.test(s))return opening(p,bare,ids.length||/هذا|المحدد/.test(s)?one:null);
 if(!/جدار|حايط|حائط|قاطع|مقطع/.test(s)&&/كبر|صغر|وسع|قلل|ضيق|زيد|زود|عرض|عمق/.test(s)&&!/ما يمكن|مايمكن/.test(s))return localSize(p,bare,ids,selected);
 if(!/جدار|حايط|حائط|قاطع|حايط|مقطع|هذا الجزء/.test(s)&&!ids.length)return A.handle(p,input);
 if(/ثم|بعدها|ولا |بدون |و(?:حرك|اقسم|احذف|طول)/.test(s))fail('أرسل عملية واحدة لكل خطوة.');
 let moveCmd=/حرك|قدم|رجع|ازح|انقل|زحزح|اسحب|ادفع/.test(s),walls=[];
 if(ids.length)walls=[one];
 else{
  let r=nameMatch(p,s);
  if(/بين/.test(s)&&s.split(/بين/)[1].includes(' و')){
    let [a,b]=s.split(/بين/)[1].split(/ و/).map(t=>nameMatch(p,t));
    if(!a||!b||a===b)fail('اذكر فراغين مختلفين.');
    walls=c.list.filter(w=>[w.a,w.b].includes(a.id)&&[w.a,w.b].includes(b.id));
    if(walls.length>1)fail('اختر مقطعاً بالرمز من '+walls.map(t=>t.code).join('، '));
  }else if(r){
    let wallSide=direction(s.split(/باتجاه|نحو|بمقدار|للامام|للخلف|لليمين|لليسار/)[0]);
    if(!wallSide)fail('حدّد الجدار الأمامي أو الخلفي أو الأيمن أو الأيسر للغرفة.');
    let k=['left','right'].includes(wallSide)?'x':'y',last=['rear','right'].includes(wallSide);
    walls=c.list.filter(w=>w.axis===(k==='x'?'v':'h')&&(last?w.a===r.id&&w.at===G.end(r,k):w.b===r.id&&w.at+w.gap===r[k]));
  }else if(one)walls=[one]
 }
 if(!walls.length)fail('اضغط على الجدار في الرسم أو اكتب رمزه مثل W02.');
 let w=walls[0];
 if(moveCmd&&walls.length>1&&walls.some(t=>t.at!==w.at||t.axis!==w.axis))fail('حدّد جداراً واحداً أو وجهاً مستقيماً.');
 if(!moveCmd&&walls.length>1)fail('هذا الوجه فيه عدة مقاطع. اختر رمزاً واحداً من '+walls.map(t=>t.code).join('، '));
 let plain=s.replace(/w\s*\d+/ig,''),dir=direction(plain);
 if(/احذف|امسح|الغ |شيل/.test(s))return erase(p,w);
 if(/حتى|لحد|يلتقي/.test(s)&&ids.length===2){
   let b=find(ids[1]);if(b.axis===w.axis)fail('اختر جداراً متعامداً.');
   if(over(b.lo,b.hi,w.at,w.at+w.gap)<=0)fail('امتداد المقطع لا يمر بالجدار الثاني.');
   let n=b.at>=w.hi?b.at-w.hi:w.lo-b.at-b.gap;if(n<=0)fail('الجداران متصلان أو متقاطعان بالفعل.');
   return extend(p,w,b.at>=w.hi?1:-1,n)
 }
 let n=A.quantity(plain);if(!n||n>5000)fail('اكتب المسافة مع الوحدة مثل متر أو ٣٠ سم.');
 if(moveCmd){
  if(/قدم/.test(s)&&!dir)dir='front';if(/رجع/.test(s)&&!dir)dir='rear';
  if(!(w.axis==='h'?['front','rear']:['left','right']).includes(dir))fail(w.axis==='h'?'حرّك الجدار للأمام أو الخلف.':'حرّك الجدار يميناً أو يساراً.');
  return move(p,walls,['front','left'].includes(dir)?-n:n)
 }
 if(!(w.axis==='v'?['front','rear']:['left','right']).includes(dir))fail(w.axis==='v'?'اختر الطرف الأمامي أو الخلفي.':'اختر الطرف الأيسر أو الأيمن.');
 let high=['right','rear'].includes(dir);
 if(/قسم|جزئ|شطر|تقسيم/.test(s))return split(p,w,high?w.hi-n:w.lo+n);
 if(/قصر|قص |اختصر/.test(s)){if(n>=w.hi-w.lo)fail('المسافة تزيل الجدار كله. استخدم حذف الجدار.');return erase(p,w,high?w.hi-n:w.lo,high?w.hi:w.lo+n,true)}
 if(/مد|طول|اطل/.test(s))return extend(p,w,high?1:-1,n);
 fail('اختر تحريكاً أو تقسيماً أو تمديداً أو تقصيراً أو حذفاً.')
}
const api={catalog,handle,draw,move,split,erase,extend,stairs,rename,attached,ascending,edge,title,on};
if(typeof module==='object')module.exports=api;else root.Dar168=api
})(globalThis);

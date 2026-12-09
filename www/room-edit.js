/* Explicit program changes, rectangular reallocation, validated preview. cm. */
(function(root){'use strict';const E=typeof module!=='undefined'&&module.exports?require('./engine'):root.HouseEngine,F=typeof module!=='undefined'&&module.exports?require('./floors'):root.HouseFloors,S=typeof module!=='undefined'&&module.exports?require('./smart-edit'):root.SmartEdit;
const clone=x=>JSON.parse(JSON.stringify(x)),end=(r,k)=>r[k]+r[k==='x'?'w':'h'],outside=r=>['front','access','garage','court'].includes(r.kind),over=(a,b,c,d)=>Math.min(b,d)>Math.max(a,c);
function edge(a,b,c){for(let axis of ['v','h']){let k=axis==='v'?'x':'y',q=axis==='v'?'y':'x',gap=Math.max(a[k],b[k])-Math.min(end(a,k),end(b,k)),lo=Math.max(a[q],b[q]),hi=Math.min(end(a,q),end(b,q));if([c.inner,c.outer].includes(gap)&&hi>lo)return {axis,at:Math.min(end(a,k),end(b,k)),lo,hi,gap};}return null;}
function base(p){let q=clone(p);delete q.levels;delete q.stair;delete q.level;q.config.floors=1;return q;}
function finish(q,n){q.validation=E.validate(q);if(!q.validation.ok)return null;if(n>1)return F.attach(q,n);let V=typeof module!=='undefined'&&module.exports?require('./vertical'):root.HouseVertical;return V.annotateSanitary(F.annotate(q));}
function rewire(p,q,map){let by=id=>q.rooms.find(r=>r.id===id),old=[];q.openings=[];for(let z of p.openings){let a=map[z.a]||z.a,b=map[z.b]||z.b;if(a===b||!by(a)||!by(b))continue;old.push({...z,a,b});}
function add(a,b,kind,size,start){let A=by(a),B=by(b),e=edge(A,B,q.config);if(!e||kind==='window'&&outside(A)===outside(B)||kind==='door'&&outside(A)&&outside(B)&&A.kind!=='court'&&B.kind!=='court')return false;if(q.openings.some(z=>z.kind===kind&&((z.a===a&&z.b===b)||(z.a===b&&z.b===a))))return true;let starts=[start,e.lo+10,e.hi-size-10];for(let k=e.lo+5;k+size<=e.hi-5;k+=5)starts.push(k);for(let k of starts){if(!Number.isInteger(k)||k<e.lo+5||k+size>e.hi-5||q.openings.some(z=>z.axis===e.axis&&z.at===e.at&&over(k-5,k+size+5,z.start,z.start+z.size)))continue;q.openings.push({...e,a,b,kind,size,start:k});return true;}return false;}
for(let z of old.sort((a,b)=>a.kind==='door'?-1:1))add(z.a,z.b,z.kind,z.size,z.start);
// Add missing access/ventilation only where there is a valid common wall; never invent exterior windows.
for(let r of q.rooms.filter(r=>!outside(r)&&r.kind!=='pass'))if(!q.openings.some(z=>z.kind==='window'&&(z.a===r.id&&outside(by(z.b))||z.b===r.id&&outside(by(z.a)))))for(let a of q.rooms.filter(outside)){if(add(r.id,a.id,'window',r.kind==='bath'||r.kind==='guest'?35:70))break;}
for(let r of q.rooms.filter(r=>r.kind==='court'))if(!q.openings.some(z=>z.kind==='door'&&(z.a===r.id||z.b===r.id)))for(let a of q.rooms.filter(a=>['hall','pass','bath','kit'].includes(a.kind))){if(add(r.id,a.id,'door',70))break;}
return q;}
function remove(p,id){let n=p.config.floors,r=p.rooms.find(r=>r.id===id);if(!r)return {plans:[],message:'اختر فراغاً في الأرضي'};let plans=[],seen=new Set(),q0=base(p);function put(q){try{let f=finish(q,n);if(!f)return;let key=JSON.stringify(f.rooms.map(x=>[x.id,x.x,x.y,x.w,x.h]));if(seen.has(key))return;seen.add(key);plans.push(f);}catch{}}
// First try re-solving the program (no hidden room deletion).
if(['bed','garage'].includes(r.kind)&&!p.config.omitted?.length){let c={...p.config,beds:p.config.beds-(r.kind==='bed'?1:0),garage:r.kind==='garage'?false:p.config.garage};if(c.beds>0){for(let a of E.generate(c).plans)put(base(a));}}
// Expand a neighbouring room over the removed rectangle + partition, preserving rectangular geometry.
for(let a of q0.rooms.filter(a=>a.id!==id)){
 let k=['x','y'].find(k=>{let q=k==='x'?'y':'x';return a[q]===r[q]&&end(a,q)===end(r,q)&&[0,p.config.inner,p.config.outer].includes(Math.max(a[k],r[k])-Math.min(end(a,k),end(r,k)));});if(!k)continue;
 if(a.kind==='court'||a.kind==='garage'&&r.kind!=='access'||outside(a)&&!outside(r)&&r.kind!=='guest')continue;
 let q=clone(q0),dest=q.rooms.find(x=>x.id===a.id),sz=k==='x'?'w':'h';dest[k]=Math.min(a[k],r[k]);dest[sz]=Math.max(end(a,k),end(r,k))-dest[k];q.rooms=q.rooms.filter(x=>x.id!==id);q.config.beds=q.rooms.filter(x=>x.kind==='bed').length;q.config.garage=q.rooms.some(x=>x.kind==='garage');if(['rec','kit','bath','guest'].includes(r.kind))q.config.omitted=[...new Set([...(q.config.omitted||[]),r.kind])];if(r.kind==='hall'&&n>1)continue;rewire(q0,q,{[id]:a.id});q.notes=[...q.notes,`حُذف ${r.name} وأضيفت مساحته والجدار الفاصل إلى ${dest.name}.`];if(['bath','kit'].includes(r.kind))q.notes.push('حُذف مرفق أساسي بطلب المستخدم؛ يلزم استكمال برنامج السكن قبل البناء.');put(q);
}
// Multi-room absorption across a complete edge. Extend existing partitions through the vacated band.
for(let k of ['x','y'])for(let sign of [-1,1]){
 let qaxis=k==='x'?'y':'x',sz=k==='x'?'w':'h',qs=qaxis==='x'?'w':'h',c=p.config;
 let ns=q0.rooms.filter(a=>a.id!==id&&!outside(a)&&a.kind!=='bed'&&a[qaxis]>=r[qaxis]&&end(a,qaxis)<=end(r,qaxis)&&[c.inner,c.outer].includes(sign<0?r[k]-end(a,k):a[k]-end(r,k))).sort((a,b)=>a[qaxis]-b[qaxis]);
 if(ns.length<2||ns[0][qaxis]!==r[qaxis]||end(ns.at(-1),qaxis)!==end(r,qaxis)||ns.slice(1).some((a,i)=>![c.inner,c.outer].includes(a[qaxis]-end(ns[i],qaxis))))continue;
 let q=clone(q0);for(let a of ns){let z=q.rooms.find(x=>x.id===a.id);if(sign<0)z[sz]=end(r,k)-z[k];else{let e=end(z,k);z[k]=r[k];z[sz]=e-z[k];}}
 q.rooms=q.rooms.filter(x=>x.id!==id);q.config.beds=q.rooms.filter(x=>x.kind==='bed').length;q.config.garage=q.rooms.some(x=>x.kind==='garage');if(['rec','kit','bath','guest'].includes(r.kind))q.config.omitted=[...new Set([...(q.config.omitted||[]),r.kind])];if(r.kind==='hall'&&n>1)continue;
 rewire(q0,q,{});q.notes.push(`حُذف ${r.name} وتوزعت مساحته على ${ns.map(a=>a.name).join('، ')}.`);put(q);
}
// Explicit alternatives for removal of a last bedroom: compact ground + bedroom upstairs; not silently applied.
if(r.kind==='bed'&&p.config.beds===1&&p.config.width-2*p.config.outer<=725){let c={...p.config,beds:0,garage:false,compact:true,floors:n};if(!p.config.garage&&!p.config.omitted?.length)for(let a of E.generate(c).plans)plans.push(a);}
return {plans:plans.slice(0,5),message:plans.length?'تمت إعادة توزيع الفراغ المحذوف، اختر المعاينة المناسبة.':'لم يجد المحرك دمجاً مستطيلاً يحافظ على الوصول والتهوية والدرج. جرّب حذف فراغ آخر، أو تغيير البرنامج. لم يُحذف شيء.'};}
function resize(p,cmd){let n=p.config.floors;let q=base(p);let r=S.execute(q,cmd,false);let plans=[],exact=null;for(let a of [r.plan,...(r.options||[]).map(o=>o.plan)].filter(Boolean)){try{let f=finish(a,n);if(f){plans.push(f);if(a===r.plan)exact=f;}}catch{}}return {plan:exact,plans,options:plans.filter(a=>a!==exact).map(a=>({label:'معاينة بديل محسوب',plan:a})),message:r.message};}
// Split at a clear dimension from the left or front edge; partition thickness is deducted once.
function split(p,id,axis,offset,firstKind,secondKind,exactOnly=false){
 const original=p.rooms.find(r=>r.id===id),allowed=['hall','rec','bed','kit','bath','guest','pass','other'];
 const fail=message=>({plans:[],message});if(!original||outside(original)||!['x','y'].includes(axis)||!allowed.includes(firstKind)||!allowed.includes(secondKind))return fail('اختر فراغاً داخلياً ونوعَي الجزأين.');
 if(firstKind===secondKind&&firstKind!=='bed'&&firstKind!=='other')return fail('اختر وظيفتين مختلفتين أو غرفتي نوم.');
 const sz=axis==='x'?'w':'h',t=p.config.inner,limit=original[sz]-t;
 if(!Number.isInteger(offset)||offset<80||limit-offset<80)return fail('يجب أن تتسع المساحة للجزأين والقاطع، وكل جزء لا يقل عن 80 سم قبل فحص وظيفته.');
 const names={hall:'هول',rec:'استقبال',bed:'غرفة نوم',kit:'مطبخ',bath:'صحيات داخلية',guest:'صحيات ضيوف',pass:'ممر توزيع',other:'غرفة متعددة الاستخدام'};
 function tryAt(d){let q0=base(p),q=clone(q0),a={...original,kind:firstKind,name:names[firstKind],[sz]:d},b={...original,kind:secondKind,name:names[secondKind],[axis]:original[axis]+d+t,[sz]:limit-d};delete a.ceiling;delete b.ceiling;delete a.floorDrop;delete b.floorDrop;
 let newId=id+'-قسم';while(q.rooms.some(r=>r.id===newId))newId+='-2';
 if(secondKind===original.kind&&firstKind!==original.kind){a.id=newId;b.id=id;}else{a.id=id;b.id=newId;}
 if(original.id==='hall'&&![firstKind,secondKind].includes('hall')&&p.config.floors>1)return null;
 q.rooms=q.rooms.filter(r=>r.id!==id);q.rooms.push(a,b);
 // Splitting a common front hall into reception and family hall: step the reception forward
 // into its own forecourt by 50 cm, and preserve a separate exterior approach to each part.
 if(axis==='x'&&[a,b].some(r=>r.kind==='rec')&&[a,b].some(r=>r.kind==='hall')&&!q0.rooms.some(r=>r.kind==='rec')){let rec=[a,b].find(r=>r.kind==='rec'),hall=[a,b].find(r=>r.kind==='hall'),front=q.rooms.find(r=>r.kind==='front'&&r.y===0&&r.x===original.x&&r.w===original.w&&r.y+r.h+t===original.y);if(front&&front.h>=125){let oldH=front.h;front.x=hall.x;front.w=hall.w;let rid=front.id+'-استقبال';q.rooms.push({id:rid,kind:'front',name:'فناء أمامي للاستقبال',x:rec.x,y:0,w:rec.w,h:oldH-50});rec.y-=50;rec.h+=50;q.notes.push('قُدّم الاستقبال 50 سم في الفناء الأمامي مع مدخلين مستقلين.');}}
 for(let k of ['hall','rec','kit','bath','guest'])if(q.rooms.filter(r=>r.kind===k).length>1)return null;
 // Existing primary IDs are important for stair and facade consumers.
 for(let r of [a,b])if(r.kind==='hall'&&r.id!=='hall'){if(q.rooms.some(x=>x!==r&&x.id==='hall'))return null;r.id='hall';}
 q.config.beds=q.rooms.filter(r=>r.kind==='bed').length;q.config.omitted=(q.config.omitted||[]).filter(k=>!q.rooms.some(r=>r.kind===k));for(let k of ['rec','kit','bath','guest'])if(!q.rooms.some(r=>r.kind===k))q.config.omitted.push(k);
 // Keep old openings on their original wall and coordinate whenever possible.
 q.openings=q0.openings.filter(z=>z.a!==id&&z.b!==id).map(z=>({...z}));let by=i=>q.rooms.find(r=>r.id===i);
 function add(A,B,kind,size,preferred){let e=edge(A,B,q.config);if(!e||kind==='window'&&outside(A)===outside(B)||kind==='door'&&(A.kind==='rec'||B.kind==='rec')&&!outside(A)&&!outside(B))return false;
 if(q.openings.some(z=>z.kind===kind&&[z.a,z.b].includes(A.id)&&[z.a,z.b].includes(B.id)))return true;
 let starts=[preferred,e.lo+15,e.hi-size-15];for(let k=e.lo+5;k+size<=e.hi-5;k+=5)starts.push(k);
 for(let k of starts){if(!Number.isInteger(k)||k<e.lo+5||k+size>e.hi-5||q.openings.some(z=>z.axis===e.axis&&z.at===e.at&&over(k-5,k+size+5,z.start,z.start+z.size)))continue;q.openings.push({...e,a:A.id,b:B.id,kind,size,start:k});return true;}return false;}
 for(let z of q0.openings.filter(z=>z.a===id||z.b===id)){let other=by(z.a===id?z.b:z.a);if(!other)continue;let candidates=[a,b].sort((r,s)=>{let fit=r=>{let e=edge(r,other,q.config);return e?Math.min(e.hi,z.start+z.size)-Math.max(e.lo,z.start):-1e9;};return fit(s)-fit(r);});for(let r of candidates)if(add(r,other,z.kind,z.size,z.start))break;}
 for(let r of [a,b])if(r.kind!=='pass'&&!q.openings.some(z=>z.kind==='window'&&[z.a,z.b].includes(r.id)&&outside(by(z.a===r.id?z.b:z.a))))for(let other of q.rooms.filter(outside))if(add(r,other,'window',r.kind==='bath'||r.kind==='guest'?35:70))break;
 for(let r of [a,b])if(r.kind==='rec'){q.openings=q.openings.filter(z=>z.kind!=='door'||![z.a,z.b].includes(r.id)||outside(by(z.a===r.id?z.b:z.a)));for(let other of q.rooms.filter(x=>outside(x)&&x.kind!=='court'&&x.y===0))if(add(r,other,'door',80))break;}
 // Preserve service court access if its old doorway fell on the new reception side.
 for(let court of q.rooms.filter(r=>r.kind==='court'))if(!q.openings.some(z=>z.kind==='door'&&[z.a,z.b].includes(court.id)))for(let other of q.rooms.filter(r=>['hall','pass','bath','kit'].includes(r.kind)))if(add(court,other,'door',70))break;
 // Search door placements, without making bedrooms or guest reception a transit path.
 let links=[];for(let r of [a,b])for(let other of q.rooms){if(r===other||!edge(r,other,q.config)||r.kind==='rec'&&!outside(other)||other.kind==='rec'&&!outside(r)||outside(other)&&other.kind==='court'||['bed','bath','guest'].includes(r.kind)&&['bed','bath','guest'].includes(other.kind))continue;if(!links.some(([x,y])=>x===other&&y===r))links.push([r,other]);}
 links=links.filter(([r,s])=>!q.openings.some(z=>z.kind==='door'&&[z.a,z.b].includes(r.id)&&[z.a,z.b].includes(s.id))).slice(0,10);
 // Try minimal additional doors first, up to three, then run the full validator and stair layout.
 function check(){try{let f=finish(clone(q),p.config.floors);if(f){f.notes.push(`قُسّم ${original.name} بقاطع ${t} سم: ${a.name} ${a.w}×${a.h} سم، ${b.name} ${b.w}×${b.h} سم.`);return f;}}catch{}return null;}
 function search(start,left){if(left===0)return check();for(let i=start;i<links.length;i++){let [r,s]=links[i],n=q.openings.length;if(add(r,s,'door',['bath','guest'].includes(r.kind)||['bath','guest'].includes(s.kind)?70:80)){let f=search(i+1,left-1);if(f)return f;}q.openings.length=n;}return null;}
 for(let n=0;n<=3;n++){let f=search(0,n);if(f)return f;}return null;
 }
 let exact=tryAt(offset);if(exact)return {plans:[exact],exact:true,message:'تم التقسيم عند الخط المطلوب مع احتساب سمك القاطع. راجع المعاينة.'};
 if(exactOnly)return fail("تعذر التقسيم على المحور المحدد");let plans=[];for(let delta of [25,-25,50,-50,75,-75,100,-100]){let d=offset+delta;if(d<80||limit-d<80)continue;let f=tryAt(d);if(f){plans.push(f);if(plans.length===2)break;}}
 if(!plans.length&&original.kind==='hall'&&[firstKind,secondKind].includes('rec')&&[firstKind,secondKind].includes('hall')&&!p.rooms.some(r=>r.kind==='rec')){let generated=E.generate(p.config).plans.filter(q=>q.rooms.some(r=>r.kind==='rec'));if(generated.length)return {plans:generated.slice(0,5),exact:false,message:'التقسيم المباشر لا يحقق شروط الاستقبال. هذه بدائل بإعادة تصميم المخطط كاملاً مع استقبال مستقل ومتقدم؛ اختر للمعاينة.'};}
 return {plans,exact:false,message:plans.length?'تعذر التقسيم عند الخط المحدد؛ توجد بدائل قريبة محسوبة، اخترها للمعاينة.':'لم يجد المحرك تقسيماً يحقق الأبعاد والوصول والتهوية والدرج. جرّب اتجاه الخط الآخر أو وظيفة مختلفة. بقي المخطط الأصلي.'};
}

const api={remove,resize,split};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HouseRoomEdit=api;})(globalThis);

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
const api={remove,resize};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HouseRoomEdit=api;})(globalThis);

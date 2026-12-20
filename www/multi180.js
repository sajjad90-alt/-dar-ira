(function(root){
'use strict';
const F=typeof module==='object'?require('./fronts178'):root.Fronts178;
function groups(g){
 const rows=new Map(),ids=new Map();
 function bind(key,name,e,id,field='material'){
  if(!rows.has(key))rows.set(key,{key,name,objects:[]});
  rows.get(key).objects.push({e,field});ids.set(id,key)
 }
 for(const f of g.levels)for(const [j,r] of f.strips.entries()){
  const id='surface-'+f.index+'-'+j;
  bind(r.unit178||id,'جدار '+(r.name||r.room||'')+' • '+(f.index?'طابق '+f.index:'الأرضي'),r,id,g.front178?'material':'manual180')
 }
 for(const [i,e] of g.fence.walls.entries())bind('site-'+i,'السياج '+(i+1),e,'site-'+i);
 for(const e of [...g.balconyParts||[],...g.decorativeProjections||[]]){
  if(e.kind==='finish178'){ids.set(e.id,e.unit178);continue}
  if(!e.id||!e.material||['glass','led','foliage'].includes(e.material)||/lamp|light|tree|foliage/.test(e.kind))continue;
  const key=e.unit178||'part-'+e.id;
  bind(key,e.title178||('عنصر '+e.id),e,e.id)
 }
 return {rows,ids}
}
function apply(g,keys,c){
 const q=JSON.parse(JSON.stringify(g)),{rows}=groups(q);
 for(const key of keys){
  if(!rows.has(key))throw Error('تغيّر التصميم. أعد التحديد');
  for(const {e,field} of rows.get(key).objects){
   if(e.coat178)e.coat178={...c};
   e[field]=c.material;e.finish180=c.name
  }
 }
 q.unifiedMaterial=false;
 if(q.spec169&&!q.front178)for(const b of q.spec169.blocks||[]){
  const obj=[...q.balconyParts||[],...q.decorativeProjections||[]].find(e=>e.id===b.id);
  if(obj)b.material=obj.material
 }
 return F.refresh(q)
}
if(typeof module==='object'){module.exports={groups,apply};return}
const el=id=>document.getElementById(id),img=el('modern159Image'),box=document.createElement('details');
box.className='card177';img.parentElement.parentElement.after(box);
box.innerHTML=`<summary>تحديد متعدد وتغيير الإكساء</summary>
<p>المس الأجزاء على الصورة. اللمسة الثانية تلغي اختيار الجزء. التظليل الأزرق للتحديد فقط.</p>
<div class="actions"><button type="button" id="clear180">مسح التحديد</button><button type="button" id="undo180">تراجع</button></div>
<strong id="count180" role="status"></strong>
<details><summary>اختيار من القائمة</summary><div id="list180" style="max-height:220px;overflow:auto"></div></details>
<label>المادة<select id="mat180"></select></label>
<input id="custom180" placeholder="اسم المادة" maxlength="48" hidden>
<label>اللون<input type="color" id="color180" style="width:100%;height:45px"></label>
<div class="grid177" id="layers180"><label>إكساء ملم<input type="number" id="mm180" min="0" max="250" step="0.1"></label><label>تهيئة ملم<input type="number" id="fix180" min="0" max="250" step="0.1"></label></div>
<small>السماكة تخص الجدران ذات طبقات الإكساء. يبقى شكل الحليات والعناصر الأخرى ثابتاً.</small>
<button id="apply180" type="button">تطبيق على المحدد</button><p role="status" id="msg180"></p>`;
el('mat180').replaceChildren(...F.finishes.map(([n],i)=>new Option(n,i)));
el('mat180').onchange=()=>{
 const c=F.layer(+el('mat180').value);el('color180').value='#'+c.material.split('__')[1];el('mm180').value=c.mm;el('fix180').value=c.fix;
 el('custom180').hidden=c.index!==F.finishes.length-1
};el('mat180').onchange();
let active,scene,all,map,original,previous,changing=false;
const selected=new Set();
function paint(){
 el('count180').textContent='الأجزاء المحددة • '+selected.size;
 el('apply180').disabled=!selected.size;el('undo180').disabled=!previous;
 for(const input of el('list180').querySelectorAll('input'))input.checked=selected.has(input.value);
 if(!box.open||!selected.size){if(original)img.src=original;return}
 const {w,h,visible,maps}=scene,cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const bytes=new Uint8ClampedArray(maps.beauty),on=map.map(k=>selected.has(k));
 for(let i=0;i<visible.length;i++)if(on[visible[i]]){
  bytes[i*4]*=.36;bytes[i*4+1]=bytes[i*4+1]*.4+68;bytes[i*4+2]=bytes[i*4+2]*.35+160
 }
 cv.getContext('2d').putImageData(new ImageData(bytes,w,h),0,0);img.src=cv.toDataURL()
}
function toggle(key){if(selected.has(key))selected.delete(key);else selected.add(key);el('msg180').textContent='';paint()}
img.addEventListener('click',ev=>{
 if(!box.open)return;
 ev.stopImmediatePropagation();
 const b=img.getBoundingClientRect(),s=Math.min(b.width/scene.w,b.height/scene.h);
 const x=Math.floor((ev.clientX-b.left-b.width/2)/s+scene.w/2),y=Math.floor((ev.clientY-b.top-b.height/2)/s+scene.h/2);
 const key=map[scene.visible[y*scene.w+x]];
 if(key&&all.rows.has(key))toggle(key);else el('msg180').textContent='اختر سطحاً قابلاً للإكساء أو استخدم القائمة.'
},true);
box.ontoggle=paint;
el('clear180').onclick=()=>{selected.clear();paint()};
function commit(q){changing=true;try{modern173.set(q)}finally{changing=false}}
el('apply180').onclick=()=>{
 if(!selected.size)return;
 for(const id of ['mm180','fix180'])if(el(id).value===''||!el(id).reportValidity()){el('msg180').textContent='تحقق من السماكة';return}
 const c=F.layer(+el('mat180').value,el('color180').value.slice(1),+el('mm180').value,+el('fix180').value);
 if(!el('custom180').hidden)c.name=el('custom180').value.trim()||c.name;
 const n=selected.size,q=apply(active,selected,c);
 previous=active;selected.clear();commit(q);el('msg180').textContent='تم تطبيق '+c.name+' على '+n+' أجزاء'
};
el('undo180').onclick=()=>{if(previous){const q=previous;previous=null;selected.clear();commit(q);el('msg180').textContent='تم التراجع عن المجموعة'}};
root.multi180=(g,r)=>{
 if(g!==active&&!changing){selected.clear();previous=null}
 active=g;scene=r;all=groups(g);original=img.src;map=r.scene.triangles.map(t=>all.ids.get(t.id));
 el('layers180').style.display=g.front178?'':'none';
 el('msg180').textContent='';let i=0;
 el('list180').replaceChildren(...Array.from(all.rows.values(),row=>{
  const l=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.value=row.key;input.style.width='auto';input.onchange=()=>toggle(row.key);l.style.display='block';l.append(input,' '+(++i)+' · '+row.name);return l
 }));paint()
}
})(globalThis)

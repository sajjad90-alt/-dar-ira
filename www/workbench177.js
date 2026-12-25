(()=>{
'use strict';
const K=Dar177,formats=Formats177,copy=o=>JSON.parse(JSON.stringify(o)),fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
const panel=document.createElement('section');panel.className='panel bench177';panel.id='bench177';$('editTabs').after(panel);
const fields=(id,title,val,min=0,max=999999999,step=1)=>`<label>${title}<input type="number" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const check=(id,title)=>`<label><input type="checkbox" id="${id}"> ${title}</label>`;
const num=id=>Math.max(+$(id).min,Math.min(+$(id).max,+$(id).value||0));
const act=(id,fn)=>$(id).onclick=async()=>{try{await fn()}catch(e){notify(e.message)}};
const btn=(id,name)=>'<button type="button" id="'+id+'">'+name+'</button>';
const out=(blob,name)=>exportFile(blob,'dar-177-'+name);
$('iraqOptions').insertAdjacentHTML('beforeend',`<div class="bench177"><details><summary>برنامج العائلة وترتيب أفضل خمسة بدائل</summary>
<label><input type="checkbox" id="rank177" checked> وسّع البحث عبر أولويات التصميم العراقي</label>
<div class="grid177">${fields('family177','أفراد العائلة',5,1,50)}${fields('cars177','السيارات المطلوبة',1,0,6)}
${fields('street177','عرض الشارع بالمتر',10,1,100)}
<label>اتجاه الواجهة<select id="orient177"><option>شمال</option><option>جنوب</option><option>شرق</option><option>غرب</option></select></label>
${fields('budget177','الميزانية بالدينار • صفر للتجاهل',0,0,1e12)}
${check('senior177','كبار السن')}${check('privacy177','استقلال الضيوف')}${check('future177','توسع رأسي لاحق')}</div>
<p>الأولويات تؤثر بالترتيب والتنبيهات. يبقى عدد الغرف والكراج حسب مدخلات الخريطة.</p>
<details><summary>أوزان المفاضلة</summary><div class="grid177">${K.names.map((v,i)=>fields('weight177'+i,v,[20,15,15,15,10,10,10,5][i],0,100)).join('')}</div></details></details></div>`);
const brief=()=>({weights:K.names.map((_,i)=>num('weight177'+i)),family:num('family177'),cars:num('cars177'),street:num('street177'),orientation:$('orient177').value,budget:num('budget177'),senior:$('senior177').checked,privacy:$('privacy177').checked,future:$('future177').checked});
window.rank177=c=>{
 let candidates=[],first=Iraqi166.generate(c,$('iraqPriority').value,$('iraqSide').value);
 if(first.plans[0]?.small185)return first;
 candidates.push(...first.plans);
 for(const priority of Object.keys(Iraqi166.methods))for(const side of $('iraqSide').value==='auto'?['left','right']:[$('iraqSide').value]){
  try{candidates.push(...Iraqi166.generate(c,priority,side).plans)}catch{}
 }
 let ranked=K.rank(candidates,brief());
 return {...first,plans:HouseEngine.variants.pick(ranked.map(row=>row.p)).map(p=>({...p,selection177:{tried:candidates.length,unique:ranked.length}}))}
};
$('resultSubtitle').parentElement.parentElement.insertAdjacentHTML('afterend','<div class="bench177" id="reason177"></div>');
let rates={},city='ذي قار',brick=400,waste230=7,floor230=100,redo=[],prev=null,travel=false,dispose=()=>{},lastKey='',savedAt=0;
const pref=()=>Object.fromEntries([...$('iraqOptions').querySelectorAll('input,select')].filter(t=>t.id).map(t=>[t.id,t.type==='checkbox'?t.checked:t.value]));
const snap=()=>({format:'dar177',state,facade:modern173.snapshot(),rates,city,brick,prefs:pref()});
const db=new Promise((ok,no)=>{let r=indexedDB.open('dar-projects-177',1);r.onupgradeneeded=()=>r.result.createObjectStore('projects');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function storage(mode,key,value){
 let d=await db;return new Promise((ok,no)=>{const tx=d.transaction('projects',mode==='put'?'readwrite':'readonly'),s=tx.objectStore('projects'),r=mode==='put'?s.put(value,key):mode==='get'?s.get(key):s.getAll();tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error)})
}
async function save(name,auto=false){
 if(!current())return;
 const key=auto?'auto':Date.now()+'-'+Math.random();
 const record={key,time:Date.now(),name,data:copy(snap())};
 await storage('put',key,record);savedAt=record.time;
 if(!auto)notify('حُفظت نسخة مستقلة')
}
let timer;const auto=()=>{clearTimeout(timer);if(current())timer=setTimeout(()=>save('آخر حفظ تلقائي',true).catch(()=>notify('تعذّر الحفظ المحلي، صدّر نسخة')),450)};
window.autosave177=auto;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&current())save('آخر حفظ تلقائي',true).catch(()=>{})});
function openProject(d){
 if(d?.format!=='dar177'||!Array.isArray(d.state?.plans)||!d.state.plans[d.state.index]||d.state.plans.length>50)throw Error('ملف مشروع غير صالح');
 if(JSON.stringify(d).match(/[<>]|__proto__|\u0000/))throw Error('تحتوي البيانات رموزاً غير مسموحة');
 const next=copy(d.state);
 const extra=next.originals186??[],alternatives=next.options186??[];
 if(![extra,alternatives].every(a=>Array.isArray(a)&&a.length<=50))throw Error('مجموعة مقترحات غير صالحة');
 const all=[...next.plans,...extra,...alternatives];
 for(const p of all.concat(all.map(x=>x.before186).filter(Boolean))){
  if(!p.validation||!p.rooms?.length||!p.config||!Array.isArray(p.openings)||!Array.isArray(p.notes)||!Number.isFinite(p.config.width)||!Number.isFinite(p.config.length))throw Error('بيانات الخريطة غير مكتملة');
  K.model(p)
 }
 if(current())history.push(state);
 state=next;rates=d.rates||{};city=d.city||'ذي قار';brick=d.brick||400;
 for(const t of $('iraqOptions').querySelectorAll('input,select'))if(Object.hasOwn(d.prefs||{},t.id))t[t.type==='checkbox'?'checked':'value']=d.prefs[t.id];
 fill(state.config);resetView();$('result').hidden=false;render();go177('plan');
 try{modern173.restore(d.facade)}catch{modern173.restore(null);notify('تم فتح البلان وتعذّر استعادة الواجهة')}
 auto()
}
async function library(){
 panel.innerHTML='<h2>مشاريعي</h2><p>النسخ محفوظة على هذا الجهاز. صدّر ملف المشروع قبل تغيير الهاتف أو حذف التطبيق. الحفظ يشمل الخريطة والواجهة الحديثة المعتمدة والأسعار، دون الصور الخارجية.</p><div class="grid177">'+btn('new177','تصميم جديد')+btn('old177','المحفوظات السابقة')+btn('save177','حفظ نسخة باسم')+btn('file177','تصدير مشروع')+'<label>استيراد مشروع<input type="file" accept=".json" id="import177"></label></div><div id="records177"></div>';
 act('old177',()=>$('savedBtn').click());act('new177',()=>go177('iraqi'));
 act('save177',async()=>{let s=prompt('اسم النسخة');if(s?.trim()){await save(s);library()}});
 act('file177',()=>out(new Blob([JSON.stringify(snap())],{type:'application/json'}),'project.json'));
 $('file177').disabled=$('save177').disabled=!current();
 $('import177').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>16e6)throw Error('ملف كبير');openProject(JSON.parse(await f.text()))}catch(e){notify(e.message)}};
 let list=(await storage('all')).sort((a,b)=>b.time-a.time);
 if(!$('records177'))return;
 for(const row of list){
  let b=document.createElement('button');b.textContent=row.name+' · '+new Date(row.time).toLocaleString('ar-IQ');b.onclick=()=>openProject(row.data);$('records177').append(b)
 }
}
function compare(){
 const parent=$('reason177');
 parent.hidden=!current();parent.replaceChildren();
 if(!current())return;
 const opt=state.plans.map((p,i)=>'<option value="'+i+'">بديل '+(i+1)+' • '+K.score(p,brief()).total+'/100</option>').join('');
 parent.innerHTML='<details><summary>تقييم البديل '+(state.index+1)+' ومقارنة المخططات · '+K.score(current(),brief()).total+'/100</summary><div id="criteria177"></div><div id="compare177"></div></details>';
 const r=K.score(current(),brief()),s=current().selection177;
 $('criteria177').textContent=(s?'دُرس '+s.tried+' احتمالاً، منها '+s.unique+' مختلفاً. ':'')+K.names.map((v,i)=>v+' '+r.values[i]).join(' · ')+' — '+r.notes.join('، ')+' تقدير للمقارنة وفق هندسة الفراغات والفتحات.';
 const plans=state.plans;
 for(const [i,id] of ['left177','right177'].slice(0,plans.length).entries()){
  const card=document.createElement('div'),sel=document.createElement('select'),open=document.createElement('button');
  sel.id=id;sel.setAttribute('aria-label',i?'المخطط الثاني':'المخطط الأول');sel.innerHTML=opt;
  sel.value=String((state.index+i)%plans.length);
  open.type='button';open.className='choice187';
  const update=()=>{
   const index=+sel.value;
   open.innerHTML=svg(plans[index],false)+'<span>اعتماد وفتح البديل '+(index+1)+'</span>';
   open.setAttribute('aria-label','اعتماد وفتح البديل '+(index+1));
  };
  sel.onchange=update;
  open.onclick=()=>{
   if(state.plans!==plans)return;
   const index=+sel.value;
   state={...state,index,config:plans[index].config};
   fill(state.config);focusPlan187();
  };
  card.append(sel,open);$('compare177').append(card);update();
 }
}
function cost(m){
 const live=window.last188&&window.last188.plan===current()&&window.last188.result;
 panel.innerHTML='<h2>الكميات والكلفة • دينار عراقي</h2><p>بنود الهيكل تُؤخذ من نتيجة التصميم الإنشائي لهذا المخطط: الحفر والحصى الخابط والخرسانة حسب العنصر والحديد والطابوق الصافي واللبخ الخارجي. أدخل أسعارك المحلية. لا تشمل الكلفة الكهرباء والماء والمجاري والأبواب الخارجية وأجور الإشراف.</p>'+(live?'':'<p class="warn177" id="need230">بنود الهيكل غير معروضة لأن التصميم الإنشائي لم يُحسب لهذا المخطط في هذه الجلسة. افتح «تصميم إنشائي» واضغط «احسب» ثم عد إلى هنا.</p>'+btn('go230','فتح التصميم الإنشائي'))+'<div class="grid177"><label>المحافظة<input id="city177"></label>'+fields('brick177','عدد الطابوق في المتر المكعب',brick,1,2000)+fields('waste230','تراكب وهدر الحديد ٪',waste230,0,30)+fields('floor230','سمك صبة الأرضية (ملم)',floor230,0,300)+'</div><div id="items177"></div><div id="sum177"></div>'+btn('xls177','حفظ Excel');
 if(!live)act('go230',()=>go177('structure177'));
 $('city177').value=city;$('city177').onchange=e=>{city=e.target.value;auto()};
 $('brick177').onchange=()=>{brick=num('brick177');cost(m);auto()};
 $('waste230').onchange=()=>{waste230=num('waste230');cost(m)};$('floor230').onchange=()=>{floor230=num('floor230');cost(m)};
 // The two old rows measured from the 3D model are replaced by the structural rows.
 const finish=K.quantities(m,brick).slice(live?2:0).map(r=>[...r,'']);
 const rows=[...(live?Cost230.rows(current(),live,{brick,waste:waste230,floor:floor230}):[]),...finish],rate=k=>rates[city+'|'+k]||0;
 const table=()=>rows.map(([k,u,q,n])=>[k,u,q,rate(k),Math.round(q*rate(k)),n]);
 const total=()=>table().reduce((s,r)=>s+r[4],0);
 const update=()=>{$('sum177').textContent='المسعّر '+fmt(total())+' د.ع • '+rows.filter(([k])=>!rate(k)).length+' بنود بلا سعر '+(brief().budget?' • الرصيد مقابل الميزانية '+fmt(brief().budget-total()):'');auto()};
 $('items177').innerHTML=rows.map(([k,u,q,n],i)=>'<div class="grid177"><strong>'+esc(k)+'<br>'+fmt(q)+' '+u+(n?'<br><small style="font-weight:400">'+esc(n)+'</small>':'')+'</strong>'+fields('price177'+i,'سعر الوحدة',rate(k))+'</div>').join('');
 rows.forEach(([k],i)=>$('price177'+i).oninput=()=>{rates[city+'|'+k]=num('price177'+i);update()});update();
 act('xls177',()=>out(formats.xlsx([['البند • '+city,'الوحدة','الكمية','سعر الوحدة','د.ع','ملاحظة'],...table(),['مجموع المسعّر','','','',total(),'']]),'cost.xlsx'))
}
function audit(m){
 panel.innerHTML='<h2>فحص هندسي مبدئي</h2><p class="warn177">نقاط تقريبية قرب أركان الغرف ومحاور مشتركة باللون الأخضر. العلامات البرتقالية للمراجعة. لا تمثّل تصميماً إنشائياً أو تحققاً من السلامة. حدود الفحص أدناه من اختيارك.</p><div class="grid177">'+fields('span177','تنبيه امتداد صافٍ فوق (سم)',500,100,5000)+fields('cant177','تنبيه بروز فوق (سم)',150,0,2000)+'</div><div id="axes177"></div><div id="checks177"></div>';
 function draw(){
 let r=K.review(m,num('span177'),num('cant177')),i=activeLevel,notes=r.checks.filter(x=>x.level===i);
 let lines=r.axes[i].flatMap((arr,j)=>arr.map(v=>'<line x1="'+(j?0:v)+'" y1="'+(j?v:0)+'" x2="'+(j?m.width:v)+'" y2="'+(j?v:m.length)+'" stroke="#027363" stroke-width="4" stroke-dasharray="14 8"/>')).join('');
 $('axes177').innerHTML=svg(shown(),false).replace('</svg>',lines+r.columns[i].map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="12" fill="#05766d" stroke="white" stroke-width="3"/>').join('')+notes.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="17" stroke="#b0460c" fill="none" stroke-width="5"/>').join('')+'</svg>');
 $('checks177').innerHTML='<strong>'+r.columns[i].length+' نقطة مرشّحة • '+notes.length+' ملاحظة</strong>'+notes.map(p=>'<p>'+esc(p.msg)+' ('+Math.round(p.x)+'، '+Math.round(p.y)+')</p>').join('')
 }
 $('cant177').onchange=$('span177').onchange=draw;draw()
}
function measure(m){
 panel.innerHTML='<h2>القياس بين نقطتين</h2><div class="grid177"><select id="kind177"><option>البلان</option><option '+(m.facade?'':'disabled')+'>مستويات الواجهة الحديثة</option></select>'+btn('reset177','مسح القياس')+'</div><p>اضغط نقطتين على الرسم. المسافة بالسنتيمتر على مستوى الرسم. في الواجهة يتغيّر اللون حسب العمق.</p><div id="pick177"></div><strong class="big177" id="dist177"></strong>';
 const reset=()=>{
  const host=$('pick177'),face=$('kind177').selectedIndex===1,H=Math.max(m.H*m.levels.length,...m.faces.map(a=>a.z+a.h)),W=m.width;
  host.innerHTML=face?'<svg viewBox="-40 -40 '+(W+80)+' '+(H+80)+'">'+m.faces.slice().sort((a,b)=>b.y-a.y).map(a=>DarProject156.shape(a,false,a.x,H-a.z-a.h,a.w,a.h,'hsl('+Math.abs(a.y*7%360)+' 42% 77%)','#194557')).join('')+'</svg>':svg(shown(),true);
  let el=host.firstChild,points=[];$('dist177').textContent='';
  el.onclick=e=>{
   if(points.length===2){points=[];el.querySelectorAll('.pin177').forEach(n=>n.remove());$('dist177').textContent=''}
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());points.push(p);
   const r=W/80;
   el.insertAdjacentHTML('beforeend','<circle class="pin177" cx="'+p.x+'" cy="'+p.y+'" r="'+r+'" fill="#ad3500" stroke="white" stroke-width="3"/>');
   if(points.length===2){let a=points[0],x=Math.abs(p.x-a.x),y=Math.abs(p.y-a.y);
    el.insertAdjacentHTML('beforeend','<line class="pin177" x1="'+a.x+'" y1="'+a.y+'" x2="'+p.x+'" y2="'+p.y+'" stroke="#ad3500" stroke-width="'+r/2+'"/>');
    $('dist177').textContent=fmt(Math.hypot(x,y))+' سم • أفقي '+fmt(x)+' • عمودي '+fmt(y)
   }
  }
 };$('kind177').onchange=$('reset177').onclick=reset;reset()
}
async function walk(m){
 panel.innerHTML='<h2>استكشاف المبنى</h2><p>اسحب للدوران، وقرّب بإصبعين. اختر الطابق من الأعلى أو اعرض كامل المبنى.</p><div class="grid177">'+check('full177','المبنى والواجهة')+fields('cut177','مستوى القص فوق الطابق (سم)',140,20,m.H)+'</div><div id="model177"></div>'+btn('home177','إعادة المنظور');
 const host=$('model177'),T=await import('./vendor/three.module.js');if(!host.isConnected)return;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,host.clientWidth/host.clientHeight,1,50000),ren=new T.WebGLRenderer({antialias:true});
 ren.setSize(host.clientWidth,host.clientHeight,false);host.append(ren.domElement);ren.setClearColor(0xeef3ef);scene.add(new T.HemisphereLight(0xffffff,0xc5b7a0,1.9));let light=new T.DirectionalLight(0xfff8ee,2);light.position.set(-3,6,4);scene.add(light);
 const box=new T.BoxGeometry(),group=new T.Group(),mats=new Map();scene.add(group);
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));return mats.get(c)}
 let az=-.4,alt=.95,zoom=1,target=0;
 function draw(){
  const d=Math.max(m.width/camera.aspect,m.length,m.H*m.levels.length)*1.85/zoom;
  camera.position.set(d*Math.cos(alt)*Math.sin(az),target+d*Math.sin(alt),d*Math.cos(alt)*Math.cos(az));camera.lookAt(0,target,0);ren.render(scene,camera)
 }
 function clean(){for(const b of group.children)if(b.geometry!==box)b.geometry.dispose();group.clear()}
 function rebuild(){
  clean();let all=$('full177').checked;target=all?m.H*m.levels.length/2:0;
  for(const l of all?m.levels:[m.levels[activeLevel]||m.levels[0]]){
   for(const b of [...l.solids,...l.rooms.flatMap(r=>HouseOrthogonal.tiles(r).map(t=>({...t,z:l.z-4,d:t.h,h:4,c:colors[r.kind]||'#ddd5c8'})))]){
    const z=b.z-(all?0:l.z),h=all?b.h:Math.min(b.h,num('cut177')-z);if(h<=0)continue;
    const block=new T.Mesh(box,mat(b.c));block.scale.set(b.w,h,b.d);block.position.set(b.x+b.w/2-m.width/2,z+h/2,m.length/2-b.y-b.d/2);group.add(block)
   }
  }
  if(all&&m.facade)for(const b of DarProject156.parts(m.facade)){
   const geo=new T.BufferGeometry(),verts=HouseFacadeGeometry.triangles(b).flatMap(([x,y,z])=>[x-m.width/2,z,m.length/2-y]);
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
   const k=b.material?.split('__')||[];group.add(new T.Mesh(geo,mat(k[1]?'#'+k[1]:HouseArchitecture.materials[k[0]]?.[0]||'#998c7d')))
  }
  draw()
 }
 $('full177').onchange=$('cut177').onchange=rebuild;rebuild();
 const pts=new Map(),dist=()=>{let [a,b]=pts.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1};
 host.onpointerdown=e=>{host.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)};
 host.onpointermove=e=>{let a=pts.get(e.pointerId);if(!a)return;let d=pts.size===2?dist():0;pts.set(e.pointerId,e);if(d)zoom=Math.max(.35,Math.min(9,zoom*dist()/d));else{az-=(e.clientX-a.clientX)*.01;alt=Math.max(.04,Math.min(1.57,alt+(e.clientY-a.clientY)*.01))}draw()};
 host.onpointerup=host.onpointercancel=e=>pts.delete(e.pointerId);
 host.onwheel=e=>{e.preventDefault();zoom=Math.max(.35,Math.min(9,zoom*Math.exp(-e.deltaY*.002)));draw()};
 act('home177',()=>{az=-.4;alt=.95;zoom=1;draw()});
 const observer=new ResizeObserver(()=>{if(!host.clientWidth)return;camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();ren.setSize(host.clientWidth,host.clientHeight,false);draw()});observer.observe(host);
 dispose=()=>{observer.disconnect();clean();box.dispose();mats.forEach(t=>t.dispose());ren.dispose()}
}
function output(m){
 panel.innerHTML='<h2>ملفات المشروع</h2><p>ملفات تبادل أولية. DXF ثنائي الأبعاد بالسنتيمتر، الطوابق جنباً إلى جنب. IFC4 بالمليمتر من مجسّم الجدران والفتحات والبلاطات. القطع الزخرفية مجسّمات إضافية. افتح الواجهة الحديثة واعتمدها لتضمينها.</p><div class="grid177">'+btn('dxf177','AutoCAD · DXF')+btn('ifc177','BIM · IFC4')+btn('glb177','الواجهة · GLB')+btn('sheet177','الكميات · Excel')+'</div><h3>طباعة البلانات بالمقياس</h3><div class="grid177"><label>حجم الورقة<select id="paper177"><option>A3</option><option>A2</option><option>A1</option></select></label><label>مقياس الرسم 1 إلى<select id="scale177" dir="ltr"><option>100</option><option>50</option><option>75</option><option>150</option><option>200</option></select></label></div><p>اطبع بالحجم الفعلي 100% دون ملاءمة الورق. خط الاختبار ٥ سم.</p>'+btn('pdf177','تصدير كل الطوابق PDF')+'<p id="message177" role="status"></p><p id="open242"></p>';
 for(const ext of ['dxf','ifc'])act(ext+'177',()=>out(new Blob([formats[ext](m)],{type:'application/octet-stream'}),'model.'+ext));
 act('sheet177',()=>go177('cost177'));$('glb177').disabled=!m.facade;
 act('glb177',()=>out(new Blob([HouseFacadeGLBV4.exportGLB(modern173.snapshot().plan,m.facade)],{type:'model/gltf-binary'}),'facade.glb'));
 act('pdf177',async()=>{
 const paper=[[297,420],[420,594],[594,841]][$('paper177').selectedIndex],scale=+$('scale177').value,[w,h]=paper,dx=(m.width+190)*10/scale,dy=(m.length+200)*10/scale;
 if(dx>w-20||dy>h-50){$('message177').textContent='المخطط أكبر من الورقة. اختر ورقة أكبر أو مقياساً أصغر.';return}
 $('message177').textContent='جارٍ تجهيز الرسم…';$('open242').replaceChildren();$('pdf177').disabled=true;
 try{
 const jobs=[current(),...(current().levels||[])].map((p,i)=>async()=>{
 const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(p,true).replace('<svg ','<svg width="'+(m.width+190)*2+'" height="'+(m.length+200)*2+'" '));await im.decode();
 const c=document.createElement('canvas');c.width=w*5;c.height=h*5;const ctx=c.getContext('2d');ctx.scale(5,5);ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(im,(w-dx)/2,(h-dy)/2,dx,dy);ctx.fillStyle='#163e46';ctx.font='6px Arial';ctx.textAlign='right';ctx.fillText('دار العراق  •  الطابق '+i+'  •  1/'+scale,w-14,14);ctx.fillRect(14,h-15,50,.5);ctx.font='4px Arial';ctx.fillText('50 mm',64,h-17);return c
 });
 const blob=await print177pdf(jobs,paper);
 // Some in-app browsers ignore a scripted download, so the file also gets a link to tap.
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='plans.pdf';link.target='_blank';link.textContent='فتح ملف PDF • '+Math.round(blob.size/1024)+' KB';link.className='hot';$('open242').replaceChildren(link);
 $('message177').textContent='تم تجهيز الملف: '+jobs.length+' صفحة. إن لم يبدأ التنزيل فاضغط الرابط.';
 await out(blob,'plans.pdf')
 }catch(e){$('message177').textContent='تعذر تصدير PDF • '+(e&&(e.name||'')+' '+(e.message||e))}
 finally{$('pdf177').disabled=false}
 })
}
window.commands177=(p,s,selected,point)=>{
 let commands=s.split(/(?:[،;؛\n]|\s+ثم\s+|\s+و(?=حرك|كبر|صغر|انقل|غير|بدل|احذف|اقسم))\s*/).map(t=>t.trim().replace(/^و(?=حرك|كبر|صغر|انقل|غير|بدل|احذف|اقسم)/,'')).filter(Boolean);
 if(commands.length<2)return Dar168.handle(p,s,selected,point);
 if(commands.length>12)throw Error('قسّم الطلب إلى مجموعات أقصر لمراجعتها.');
 let q=copy(p),notes=[];
 for(const [i,t] of commands.entries()){
  let a=Dar168.handle(q,t,i?null:selected,i?null:point);if(!a.plan||a.undo)throw Error('لم يُطبّق أي أمر. راجع الطلب '+(i+1)+' • '+a.message);
  q=a.plan;notes.push(a.message)
 }
 return {plan:q,message:notes.join(' • '),review:true}
};
$('mode167').value='preview';
$('workspaceSave').onclick=async()=>{let name=prompt('اسم نسخة المشروع');if(name?.trim())try{await save(name)}catch{notify('تعذّر حفظ النسخة')}};
const back=$('undo').onclick;
$('undo').onclick=()=>{if(history.length){redo.push(state);travel=true;try{back()}finally{travel=false}}};
$('workspaceUndo').insertAdjacentHTML('afterend',btn('redo177','إعادة'));
act('redo177',()=>{if(!redo.length)return;history.push(state);state=redo.pop();travel=true;try{fill(state.config);resetView();render()}finally{travel=false}});
window.addEventListener('dar-plan-changed',()=>{
 if(current()){
  if(!travel&&prev!==state&&prev&&prev.plans!==state.plans)redo=[];
  prev=state;$('redo177').disabled=!redo.length;compare();auto()
 }else compare();
});
window.work177=async id=>{
 dispose();dispose=()=>{};panel.hidden=!id.endsWith('177');panel.replaceChildren();
 if(panel.hidden)return;
 try{
  if(id==='library177')return await library();
  if(id==='cmaps177')return ClaudeMaps250.mount(panel,config(),p=>{commitSmart(p);go177('plan')},p=>svg(p,true));
  if(!current()){panel.hidden=true;return}
  if(id==='structure177')return window.showStructure188(panel,current(),state);
  const m=K.model(current(),modern173.snapshot()?.g);
  await ({cost177:cost,audit177:audit,measure177:measure,walk177:walk,print177:output})[id](m)
 }catch(e){panel.textContent='تعذّر العرض • '+e.message;console.error(e)}
};
work177(window.tab177||'normal');
if(current())compare();
})()

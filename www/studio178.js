(()=>{
'use strict';
const by=id=>document.getElementById(id),F=Fronts178,D=DarProject156,p=by('modern159Panel'),output=by('modern159Output'),generate=by('modern159Generate');
const hide=(e,on=true)=>e.style.setProperty('display',on?'none':'',on?'important':'');
const fold=(title,...nodes)=>{
 const box=document.createElement('details');box.className='card177';
 const h=document.createElement('summary');h.textContent=title;
 nodes[0].before(box);box.append(h,...nodes);return box
};
const title=p.querySelector('h2'),hints=p.children[1],axis=by('axisBox'),layer=by('layer169').parentElement,config=by('modern159Mode').closest('div'),gallery=by('modern159Gallery');
title.textContent='تصميم الواجهة';
title.insertAdjacentHTML('afterend',`<label>طريقة التصميم<select id="engine179">
<option value="modern">الواجهات الحديثة • المراجع الأصلية</option>
<option value="classic">كلاسيك ونيو كلاسيك • ٦ تصاميم</option><option value="cross">تداخل الجدران وعبور الكتل • ٦ تصاميم</option>
<option value="basic">الإطار والمحور • بدائل 178</option></select></label>
<div id="controls179" class="card177">
<label>تقديم الشرفة الموجودة باتجاه الشارع (سم)<input id="extra179" type="number" min="0" max="250" step="1" value="50"></label>
<label>مركز الجدار من يسار الشرفة <output id="xread179">53%</output><input type="range" id="along179" value="53"></label>
<label>رجعة الجدار ضمن العمق المتاح <output id="yread179">45%</output><input type="range" id="pos179" value="45"></label>
<small>السمك 25 سم قبل الإكساء. نختار أقرب موضع خالٍ من الفتحات. التقديم يخص الشرفات الموجودة ويتطلب اعتماد البلان.</small></div>
<label id="basic179">تعديل بروز الإطار <output id="read178">0 سم</output><input type="range" min="-50" max="50" step="5" value="0" id="depth178"></label>`);
by('depth178').oninput=e=>by('read178').textContent=e.target.value+' سم';
by('along179').oninput=e=>by('xread179').textContent=e.target.value+'%';
by('pos179').oninput=e=>by('yread179').textContent=e.target.value+'%';
const engine=by('engine179');
function switchMode(){
 const modern=engine.value==='modern';
 for(const t of [hints,layer,config,gallery])hide(t,!modern);
 axis.hidden=false;
 by('axisMode').querySelector('[value=free]').disabled=!modern;
 if(!modern&&by('axisMode').value==='free')by('axisMode').value='locked';
 by('modern159Mode').options[0].textContent=by('axisMode').value==='fit'?'تكييف الشرفات الموجودة':'حسب البلان الحالي';
 by('advanceLabel').hidden=by('fitInfo181').hidden=by('axisMode').value!=='fit';
 by('extra179').parentElement.hidden=by('axisMode').value==='locked';
 hide(by('controls179'),engine.value!=='cross');hide(by('basic179'),engine.value!=='basic');
 generate.textContent=engine.value==='classic'?'توليد التصاميم الكلاسيكية':modern?'توليد من المرجع المختار':engine.value==='cross'?'معاينة التداخل والعبور':'توليد ثلاثة تصاميم';
}
by('axisMode').addEventListener('change',switchMode);
engine.onchange=()=>{switchMode();by('modern159Mode').onchange()};
for(const id of ['pos179','along179','extra179','depth178'])by(id).onchange=()=>by('modern159Mode').onchange();
switchMode();
const ref=by('modern159Ref').parentElement,img=by('modern159Image'),frame=img.parentElement.parentElement;
const solo=document.createElement('button');solo.type='button';frame.before(solo);
let enlarged=false;
function layout(q){
 solo.hidden=!!q?.front178;
 const single=solo.hidden||enlarged;hide(ref,single);
 frame.style.display=single?'block':'';
 solo.textContent=enlarged?'مقارنة مع المرجع':'تكبير الواجهة وحدها';
 solo.setAttribute('aria-pressed',String(enlarged))
}
solo.onclick=()=>{enlarged=!enlarged;layout(g)};
hide(ref);frame.style.display='block';img.style.width='100%';img.style.maxHeight='none';
const dim=by('modern159DimFold');
dim.querySelector('summary').textContent='أبعاد الجدران والفتحات';
frame.after(by('modern159Review'),dim);
const planView=document.createElement('details');planView.className='card177';dim.before(planView);
const turn=document.createElement('button');turn.type='button';by('modern159Center').after(turn);
turn.onclick=()=>modern173.set({...g,oblique179:g.oblique179===false});
function showDepth(q){
 planView.hidden=turn.hidden=!q.cross179;
 by('modern159Center').textContent=q.cross179?'منظور الشارع':'من منتصف المنزل';
 turn.textContent=q.oblique179===false?'زاوية مائلة':'توسيط المنظور';
 if(!q.cross179)return;
 planView.innerHTML='<summary>مسقط الشرفة وموقع الجدار</summary>';
 for(const t of q.cross179){
  const L=55,k=450/t.width,Y=76+t.wall*k-t.front*k,wall=t.inner;
  const body=document.createElement('div');
  body.innerHTML='<p>الطابق '+t.level+' • '+(t.projection?'عمق الشرفة '+t.projection+' سم':'بروز دون شرفة')+'</p>';
  const panel=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="#164746" stroke-width="1.6"/>';
  const X=x=>L+(x-t.start)*k,T=y=>76+(t.wall-y)*k;
  let s=panel(L,76,450,(t.wall-(t.slab??t.front))*k,'#d8edea')+panel(L,76-25*k,450,25*k,'#527471');
  if(wall){
   s+=panel(X(wall.x),T(wall.y+25),wall.w*k,25*k,'#f8a443');
   body.innerHTML+='<p>الجدار البرتقالي • سمك 25 سم • عرض '+Math.round(wall.w)+' سم • بداية '+Math.round(wall.x-t.start)+' سم من اليسار • رجعة '+Math.round(wall.offset)+' سم من الحافة</p>'
  }
  s+='<text x="280" y="31">جدار الغرفة</text><text x="280" y="'+(Y+39)+'">جهة الشارع</text>';
  body.innerHTML+='<svg viewBox="0 0 560 '+(Y+58)+'" style="width:100%" text-anchor="middle" fill="#123e40" font-size="23">'+s+'</svg>';planView.append(body)
 }
}
const advanced=fold('الحفظ والرندر والتصدير',by('panel169'),by('modern159Save').parentElement,by('nineTools'),by('modern159Prompt').parentElement);
output.append(advanced);
const editor=document.createElement('details');editor.className='card177';dim.before(editor);
editor.innerHTML=`<summary>تغيير الإكساء واللون</summary>
<label>العنصر<select id="target178"></select></label>
<small id="was178"></small>
<label>المادة البديلة<select id="mat178"></select></label>
<input id="custom178" maxlength="48" placeholder="اسم المادة" aria-label="اسم المادة">
<label>اللون<input type="color" id="color178" style="width:100%;height:46px"></label>
<div class="grid177"><label>الإكساء بالملم<input type="number" id="coat178" min="0" max="250" step="0.1"></label>
<label>تهيئة وتثبيت بالملم<input type="number" id="fix178" min="0" max="250" step="0.1"></label></div>
<p id="total178" role="status"></p><small>السماكات افتراضية للتصميم. عدّلها حسب نظام التركيب ونشرة المنتج.</small>
<div class="actions"><button type="button" id="apply178">تطبيق على العنصر</button><button type="button" id="undo178">تراجع</button></div>
<p role="status" id="warn178"></p>`;
by('mat178').replaceChildren(...F.finishes.map(([name],i)=>new Option(name,i)));
const night=document.createElement('button');night.type='button';night.textContent='ليلي';by('modern159Front').parentElement.append(night);
let rows=[],g,prior=null;
const faces=g=>[...g.levels.flatMap(f=>f.strips),...g.balconyParts].filter(e=>e.coat178);
const target=()=>rows[by('target178').selectedIndex];
function total(){
 const a=by('coat178'),b=by('fix178'),v=(+a.value + +b.value)/10;
 const ok=a.value!==''&&b.value!==''&&a.checkValidity()&&b.checkValidity();
 by('total178').textContent=ok?'الجدار 25 سم + الطبقات '+Number(v.toFixed(2))+' سم = '+Number((25+v).toFixed(2))+' سم':'أدخل سماكة صحيحة لكل طبقة';
 by('apply178').disabled=!ok;
}
function load(c){
 by('mat178').value=c.index;by('color178').value='#'+c.material.split('__')[1];by('coat178').value=c.mm;by('fix178').value=c.fix;
 by('custom178').hidden=c.index!==F.finishes.length-1;by('custom178').value=c.name;total()
}
function select(){
 const a=target();if(!a)return;
 const all=faces(g).filter(e=>a.keys178.includes(e.unit178));
 by('was178').textContent='الحالي • '+[...new Set(all.map(e=>e.coat178.name))].join(' / ');
 load(all[0].coat178)
}
by('target178').onchange=select;by('mat178').onchange=e=>load(F.layer(+e.target.value));
by('coat178').oninput=by('fix178').oninput=total;
function commit(q){prior=g;modern173.set(q)}
by('apply178').onclick=()=>{
 const a=target(),c=F.layer(+by('mat178').value,by('color178').value.slice(1),+by('coat178').value,+by('fix178').value);
 if(!by('custom178').hidden)c.name=by('custom178').value.trim()||c.name;
 const q=JSON.parse(JSON.stringify(g));
 for(const e of faces(q))if(a.keys178.includes(e.unit178)){e.coat178={...c};e.material=c.material}
 commit(q);by('warn178').textContent='تم تغيير إكساء '+a.code
};
by('undo178').onclick=()=>{if(prior){let v=prior;prior=null;modern173.set(v);by('warn178').textContent='تم التراجع'}};
night.onclick=()=>commit({...g,night177:!g.night177});
img.addEventListener('click',ev=>{
 if(!g?.front178)return;
 const b=img.getBoundingClientRect(),id=modern173.pick((ev.clientX-b.left)/b.width,(ev.clientY-b.top)/b.height);
 const e=D.parts(g).find(e=>e.id===id),i=rows.findIndex(a=>a.keys178.includes(e?.unit178));
 if(i<0)return;
 editor.open=true;by('target178').selectedIndex=i;select();editor.scrollIntoView({block:'nearest'})
});
window.setup178=(q,pending)=>{
 const on=!!q.front178;showDepth(q);
 engine.value=q.classic180?'classic':q.cross179?'cross':on?'basic':'modern';switchMode();
 layout(q);
 if(!on)dim.querySelector('summary').textContent='أبعاد الواجهة والفتحات';
 else dim.querySelector('summary').textContent='أبعاد الجدران والفتحات';
 for(const id of ['modernArtist177','modernDesign173','finishes170','nineCompare'])hide(by(id),on);
 editor.hidden=night.hidden=!on;
 if(g!==prior&&q!==g)prior=null;
 g=q;if(!on)return;
 by('undo178').disabled=!prior;
 night.textContent=g.night177?'نهاري':'ليلي';
 const old=target()?.code;
 rows=D.catalog(g).list.filter(a=>a.source178.coat178);
 by('target178').replaceChildren(...rows.map(a=>new Option(a.code+' · '+a.name+' '+a.room,a.code)));
 if(rows.some(a=>a.code===old))by('target178').value=old;
 select();by('warn178').textContent='';
 by('nineAudit').textContent=g.v9.audit.openings+' فتحات في البلان • راجع الصورة بعد الرندر.';
 by('metrics169').textContent='جدار 25 سم قبل الإكساء • عمق الإطار '+Math.round(g.spec169.planes[0].recessCm)+' سم';
 if(q.classic180){
  by('modern159Status').textContent=q.v9.title+' • الفتحات حسب البلان. العقود والحشوات تفاصيل خارجية.';
  by('modern159Prompt').value+=' '+q.v9.title+' • Preserve the exact classical arches, dark wrought iron, warm ivory mouldings, fluted pilasters, capitals, layered cornices and lanterns. Do not add openings.';
  return
 }
 if(q.cross179){
  const faces=q.cross179.map(t=>'طابق '+t.level+' • '+(t.projection?'عمق الشرفة '+t.projection+' سم':'بروز واجهة بلا شرفة وقوف')+(t.inner?' • بداية الجدار من يسار الأرض '+Math.round(t.inner.x)+' سم ورجعته '+Math.round(t.inner.offset)+' سم':' • لا فراغ مناسب لجدار إضافي'));
  by('modern159Status').textContent=(pending?'راجع البلان واعتمده للحفظ. ':'')+(faces.join(' / ')||'المساحة المتاحة لا تكفي لإطار بارز.');
  return
 }
 by('modern159Status').textContent='سمك الجدار 25 سم قبل الإكساء. '+(g.spec169.planes[0].recessCm?'عمق الإطار '+Math.round(g.spec169.planes[0].recessCm)+' سم.':'البروز محدود بموقع الجدار.')
};
})();

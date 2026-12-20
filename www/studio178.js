(()=>{
'use strict';
const by=id=>document.getElementById(id),F=Fronts178,D=DarProject156,p=by('modern159Panel'),output=by('modern159Output'),generate=by('modern159Generate');
const hide=(e,on=true)=>e.style.setProperty('display',on?'none':'',on?'important':'');
const fold=(title,...nodes)=>{
 const box=document.createElement('details');box.className='card177';
 const h=document.createElement('summary');h.textContent=title;
 nodes[0].before(box);box.append(h,...nodes);return box
};
p.querySelector('h2').textContent='تصميم الواجهة';
const hints=p.children[1];hide(hints);hide(by('layer169').parentElement);hide(by('axisBox'));
by('layer169').checked=true;by('axisMode').value='locked';
fold('إعدادات البلان ومراجع اللون والتفاصيل',by('modern159Mode').closest('div'),by('modern159Gallery'));
generate.insertAdjacentHTML('beforebegin','<label>تعديل بروز الإطار قبل التوليد <output id="read178">0 سم</output><input type="range" min="-50" max="50" step="5" value="0" id="depth178"></label>');
by('depth178').oninput=e=>by('read178').textContent=e.target.value+' سم';
generate.textContent='توليد ثلاثة تصاميم';
const ref=by('modern159Ref').parentElement,img=by('modern159Image'),frame=img.parentElement.parentElement;
hide(ref);frame.style.display='block';img.style.width='100%';img.style.maxHeight='none';
const dim=by('modern159DimFold');
dim.querySelector('summary').textContent='أبعاد الجدران والفتحات';
frame.after(dim);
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
window.setup178=q=>{
 const on=!!q.front178;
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
 by('modern159Status').textContent='سمك الجدار 25 سم قبل الإكساء. '+(g.spec169.planes[0].recessCm?'عمق الإطار '+Math.round(g.spec169.planes[0].recessCm)+' سم.':'البروز محدود بموقع الجدار.')
};
})();

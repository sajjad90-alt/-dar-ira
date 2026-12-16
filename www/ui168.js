(()=>{
'use strict';
const D=Dar168,pick=document.createElement('div'),controls=document.createElement('div');
pick.id='picker168';controls.id='tools168';pick.dir=controls.dir='rtl';
pick.innerHTML=`<div class="grid168"><button id="codes168" aria-pressed="false">إظهار رموز الجدران</button><button id="names168">أسماء الغرف والمجاميع</button></div><div id="hint168" hidden>المس مقطعاً أو اختر رمزه أدناه. جهة الشارع هي الأمام.</div>`;
controls.innerHTML=`<div id="wallBox168" hidden>
<select id="wall168" aria-label="الجدار المحدد"></select>
<div id="wallInfo168" role="status"></div>
<div class="grid168"><select aria-label="العملية" id="op168"><option value="move">تحريك المقطع</option><option value="split">تقسيم من طرف</option><option value="long">تطويل</option><option value="short">تقصير</option><option value="to">تمديد حتى جدار</option><option value="draw">رسم من نقطة</option><option value="erase">حذف الجدار</option><option value="stick">إلصاق الدرج بالجدار</option><option value="turn">تغيير اتجاه الصعود</option><option value="reverse">عكس اتجاه الصعود</option></select><select id="side168" aria-label="الاتجاه أو الطرف"></select>
<label id="amountBox168">المسافة بالسم<input id="amount168" value="100" inputmode="numeric" maxlength="5"></label><button class="action168" id="do168">معاينة العملية</button></div>
<p id="detail168"></p></div>
<div id="nameBox168" hidden><label>اختر الغرفة أو المجمع<select id="room168"></select></label><label>الاسم الجديد<input id="name168" maxlength="50"></label><div class="grid168"><button class="action168" id="rename168">تغيير الاسم</button><button id="removeName168">حذف الاسم فقط</button></div></div>`;
$('viewport').before(pick);$('viewport').after(controls);
let id='',list=[],last,active=false,ptr=null,point=null;
const rect=(w,col,fill='none',stroke=6)=>{
 const r=D.edge(w);return '<rect x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" fill="'+fill+'" stroke="'+col+'" stroke-width="'+stroke+'"/>'
};
const label=(w,p=current())=>w.code+' · '+[...new Set([w.a,w.b].map(i=>i?D.title(p.rooms.find(r=>r.id===i)):'حد الأرض'))].join(' / ')+' · '+(w.hi-w.lo)+' سم';
function paint(){
 let svg=$('drawing').querySelector('svg');if(!svg)return;svg.querySelector('#wallMarkers168')?.remove();
 if(!active||activeLevel){$('dot168')?.remove();return;}
 const n=Math.max(22,Math.min(40,current().config.width*.032)),tag=w=>{
  const r=D.edge(w),a=w.code===id;
  let x=r.x+r.w/2,y=r.y+r.h/2,v=w.axis==='v',fs=Math.min(n,Math.max(16,(w.hi-w.lo)/2.4));
  return rect(w,a?'#c65000':'#157981',a?'#fb8b384d':'#0ea59622',a?7:2)+'<g transform="translate('+x+' '+y+') rotate('+(v?-90:0)+')"><rect x="'+(-fs*1.19)+'" y="'+(-fs*.63)+'" width="'+fs*2.38+'" height="'+fs*1.26+'" rx="5" fill="'+(a?'#b94805':'#103b50')+'"/><text fill="white" font-size="'+fs+'" font-family="Arial" direction="ltr" font-weight="bold" text-anchor="middle" y="'+fs*.35+'">'+w.code+'</text></g>'
 };
 svg.insertAdjacentHTML('beforeend','<g pointer-events="none" id="wallMarkers168">'+list.filter(w=>w.code!==id).map(tag).join('')+list.filter(w=>w.code===id).map(tag).join('')+'</g>')
}
function options(){
 const w=list.find(t=>t.code===id),op=$('op168').value;if(!w)return;
 let choices=['الأمام','الخلف'],axis=w.axis==='v',move=op==='move';
 if(op==='turn'||op==='draw')choices.push('اليمين','اليسار');
 else if(axis===move)choices=['اليسار','اليمين'];
 let side=$('side168');side.hidden=['erase','stick','reverse'].includes(op);
 side.replaceChildren(...(op==='to'?list.filter(t=>t.axis!==w.axis).map(t=>new Option(label(t),t.code)):choices.map(t=>new Option((move||op==='turn'?'نحو ':'من ')+t,t))));
 $('amountBox168').hidden=!['move','split','long','short','draw'].includes(op);
 $('detail168').textContent=({draw:'المس نقطة داخل الغرفة على الرسم، ثم اختر الاتجاه والطول.',split:'التقسيم يضع نقطة تحرير، ويبقى الجدار في مكانه حتى تحرّك أحد الجزأين.',move:'ينتقل الباب والشباك مع المقطع. تبقى الفتحات الأخرى ثابتة.',erase:'راجع حدود الدمج والفتحات التي ستزول قبل الاعتماد.',stick:'اختر جداراً من حدود الهول. ستظهر أي حركة مطلوبة لأبوابه.',turn:'الاتجاه لأول قلبة من الدرج.',long:'تُقاس الزيادة من نهاية المقطع، وتشمل سماكة التقاطع.',short:'يُفتح الجزء المقصوص بين الجانبين.'})[op]||'راجع الشكل قبل الاعتماد.';
 const ops=current().openings.filter(z=>D.on(w,z));
 $('wallInfo168').textContent=w.code+'  •  '+(w.hi-w.lo)+' سم  •  '+(w.outer?'حد أرض ثابت':ops.length?ops.map(z=>(z.kind==='door'?'باب':'شباك')+' من '+(z.start-w.lo)+' إلى '+(z.start+z.size-w.lo)).join('، ')+' سم من '+(axis?'الأمام':'اليسار'):'بلا فتحات');
}
function choose(key){id=key;$('wall168').value=id;options();paint()}
function enable(x){
 active=x;$('wallBox168').hidden=$('hint168').hidden=!x;$('codes168').textContent=x?'إخفاء رموز الجدران':'إظهار رموز الجدران';$('codes168').setAttribute('aria-pressed',x);if(x)$('nameBox168').hidden=true;paint()
}
function sync(){
 let p=current();pick.hidden=controls.hidden=!p||!!activeLevel;if(!p||activeLevel)return;
 if(p!==last){last=p;point=null;list=D.catalog(p).list;
 $('wall168').replaceChildren(...list.map(w=>new Option(label(w),w.code)));
 let ri=$('room168').value;
 $('room168').replaceChildren(...p.rooms.map(r=>new Option(D.title(r)+' · '+r.id,r.id)));
 if(p.rooms.some(r=>r.id===ri))$('room168').value=ri;
 $('room168').onchange();choose(list.some(w=>w.code===id)?id:list.find(w=>!w.outer)?.code||list[0]?.code)
 }else paint()
}
$('room168').onchange=()=>{$('name168').value=current().rooms.find(r=>r.id===$('room168').value)?.name||''};
$('names168').onclick=()=>{enable(false);$('nameBox168').hidden=!$('nameBox168').hidden;if(!$('nameBox168').hidden)$('nameBox168').scrollIntoView({block:'center'})};
$('codes168').onclick=()=>enable(!active);
$('wall168').onchange=()=>choose($('wall168').value);$('op168').onchange=()=>{point=null;$('dot168')?.remove();options()};
$('viewport').addEventListener('pointerdown',e=>{ptr=e.isPrimary?[e.clientX,e.clientY]:null});
$('viewport').addEventListener('pointerup',e=>{
 if(!active||activeLevel||!ptr||Math.hypot(e.clientX-ptr[0],e.clientY-ptr[1])>9)return;
 ptr=null;let svg=$('drawing').querySelector('svg'),m=svg.getScreenCTM(),pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
 if($('op168').value==='draw'){
  point={x:Math.round(pt.x),y:Math.round(pt.y)};
  svg.querySelector('#dot168')?.remove();
  svg.insertAdjacentHTML('beforeend','<circle id="dot168" cx="'+point.x+'" cy="'+point.y+'" r="15" fill="#eb6412" stroke="white" stroke-width="5"/>');
  $('detail168').textContent='البداية من اليسار '+point.x+' سم ومن الشارع '+point.y+' سم.';return
 }
 let scores=list.map(w=>{let r=D.edge(w);return {w,d:Math.hypot(Math.max(0,r.x-pt.x,pt.x-r.x-r.w),Math.max(0,r.y-pt.y,pt.y-r.y-r.h))}}).sort((a,b)=>a.d-b.d);
 if(scores[0]?.d*m.a<13){choose(scores[0].w.code)}
});
function preview(s,fn){window.DarSend168(s,fn);setTimeout(()=>($('compare167').hidden?$('stream167'):$('compare167')).scrollIntoView({block:'center'}),60)}
$('rename168').onclick=()=>{let name=$('name168').value.trim();if(!name)return notify('اكتب اسماً أو اختر حذف الاسم فقط.');let rid=$('room168').value;preview('تسمية الفراغ '+name,p=>D.rename(p,rid,name))};
$('removeName168').onclick=()=>{let rid=$('room168').value;preview('حذف اسم '+D.title(current().rooms.find(r=>r.id===rid)),p=>D.rename(p,rid,''))};
$('do168').onclick=()=>{
 let op=$('op168').value,side=$('side168').value,n=DarChat167.norm($('amount168').value);
 if(!$('amountBox168').hidden&&!/^\d+$/.test(n))return notify('أدخل عدداً صحيحاً بالسنتيمتر');
 let s=({draw:'ارسم جدار بطول '+n+' سم نحو '+side,move:'حرك '+id+' نحو '+side+' '+n+' سم',split:'اقسم '+id+' على بعد '+n+' سم من '+side,long:'طول '+id+' من '+side+' '+n+' سم',short:'قصر '+id+' من '+side+' '+n+' سم',to:'مد '+id+' حتى '+side,erase:'احذف الجدار '+id,stick:'حرك الدرج ملاصق للجدار '+id,turn:'غير اتجاه صعود الدرج نحو '+side,reverse:'اعكس اتجاه الدرج'})[op];
 preview(s,p=>D.handle(p,s,id,point))
};
function marks(before,after,z){
 let old=D.catalog(before).list,now=D.catalog(after).list,changed=(a,b)=>a.filter(w=>!b.some(t=>w.code===t.code&&['at','hi','lo','axis'].every(k=>t[k]===w[k])));
 let a=changed(old,now),b=changed(now,old);
 if(z.split){return b.map(w=>{let r=D.edge(w);return rect(w,'#007865','#0b9d8d44',6)+'<text x="'+(r.x+r.w/2)+'" y="'+(r.y+r.h/2)+'" font-weight="bold" font-size="26" stroke="#fff" stroke-width="5" paint-order="stroke" text-anchor="middle" fill="#00473c">'+w.code+'</text>'}).join('')}
 return a.map(w=>rect(w,'#b72d27','#da332229',3)).join('')+b.map(w=>rect(w,'#007455','#05aa832b',4)).join('')
}
window.DarPick168={point:()=>active?point:null,selected:()=>active?id:null,marks,focus:key=>{enable(true);choose(key)}};
window.addEventListener('dar-plan-changed',sync);sync()
})();

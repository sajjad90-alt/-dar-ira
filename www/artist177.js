(()=>{
'use strict';
const styles=[['هادئ',0,'white','lightgray'],['فاخر',1,'marble','dark'],['معاصر',2,'white','travertine'],['عضوي',2,'beige','wood'],['خرساني',0,'concrete','gray'],['بارامتري',3,'white','dark'],['جاباندي',2,'beige','wood'],['تفكيكي',1,'concrete','dark'],['نيو كلاسيك',1,'white','marble'],['عراقي أصيل',3,'brick','wood'],['أوروبي',4,'beige','marble'],['كلاسيك مبسّط',1,'white','beige'],['بغدادي',3,'brick','dark'],['إسلامي معاصر',4,'white','kashi'],['متوسطي',4,'white','stone'],['تراث عراقي',4,'brick','ornament']];
const clone=x=>JSON.parse(JSON.stringify(x)),parts=DarProject156.parts,plain=e=>!e.shape||['box','round'].includes(e.shape);
const editable=e=>plain(e)&&e.id&&!/guard|rail|gate|fence|pier|light|led|plant|tree|foliage|cheek|stair|slab|glass/.test(e.kind);
const group=e=>e.origin175||e.id;
function bounds(arr){
 const b={};for(const [k,s] of [['x','w'],['y','d'],['z','h']]){b[k]=Math.min(...arr.map(t=>t[k]));b[s]=Math.max(...arr.map(t=>t[k]+t[s]))-b[k]}return b
}
function check(g,e){
 const [[x,X],[y,Y],[z,Z]]=DarProject156.bounds(e);
 if(![x,X,y,Y,z,Z].every(Number.isFinite)||x<-.01||X>g.width+.01||y<-.01||z<-.01||Z>g.floorHeight*g.levels.length+350||Y>g.length)throw Error('التعديل يتجاوز حدود المشروع.');
 for(const l of g.levels)for(const o of l.openings)if(x<o.x+o.w-.1&&X>o.x+.1&&z<o.z+o.height-.1&&Z>o.z+.1&&y<o.y-.1)throw Error('قد يحجب العنصر فتحة. غيّر الموضع أو القياس.')
}
function sync(g){
 if(g.spec169){
  g.spec169.blocks=parts(g).map(({id,kind,x,y,z,w,h,d,material,angle177,radius,shape,points,rows,band})=>({id,kind,x,y,z,w,h,d,material,angle177,radius,shape,points,rows,band}));
  g.spec169.edited177=true
 }
 g.edited177=true;return g
}
let locked=null;
window.preserve177=(g,source)=>{
 if(!locked||source!==locked.source||locked.ref!==g.referenceId)return g;
 const q=clone(g),keep=clone(locked.set);
 for(const k of ['balconyParts','decorativeProjections'])q[k]=(q[k]||[]).filter(e=>!keep.some(t=>t.kind===e.kind&&t.level===e.level&&Math.min(t.x+t.w,e.x+e.w)>Math.max(t.x,e.x)&&Math.min(t.z+t.h,e.z+e.h)>Math.max(t.z,e.z)));
 try{keep.forEach(e=>check(q,e))}catch{notify('تعذّر تثبيت القطعة بسبب الفتحات');return g}
 for(const t of keep)if(parts(q).some(e=>e.id===t.id))t.id='FIXED-'+t.id;q.balconyParts.push(...keep);return sync(q)
};
for(const [type,host,img,bridge] of [['modern','modern159Output','modern159Image',modern173],['old','facadePreviewWrap','facadeOnePreview',old173],['attached','attachedOutput','attachedImage',attached173]]){
 const panel=document.createElement('details');panel.className='bench177 card177';panel.id=type+'Artist177';
 const el=k=>panel.querySelector('[data-k="'+k+'"]'),button=(k,title)=>'<button type="button" data-k="'+k+'">'+title+'</button>';
 const slider=(id,name,min,max,v)=>'<label>'+name+' <output>'+v+'</output><input type="range" data-k="'+id+'" min="'+min+'" max="'+max+'" value="'+v+'"></label>';
 panel.innerHTML='<summary>استوديو الواجهة • التحرير باللمس والإضاءة</summary><p>اختر كتلة من صورة المحرك أو من القائمة. القياسات بالسم. الفتحات والدرابزين والسياج مستثناة من تحرير الكتل.</p><select data-k="part"></select><div class="grid177">'+
 [['w','العرض'],['h','الارتفاع'],['d','العمق'],['x','من اليسار'],['z','المنسوب'],['y','عن الشارع'],['radius','تدوير الحواف'],['angle','ميل بالدرجات']].map(([id,t])=>'<label>'+t+'<input type="number" step="any" data-k="'+id+'"></label>').join('')+
 '<label>الإكساء<select data-k="material"></select></label><label>لون المادة<input type="color" data-k="tint"></label></div><div class="grid177">'+button('apply','اعتماد القيم')+button('duplicate','نسخ بالقيم الجديدة')+button('remove','حذف العنصر')+(type==='modern'?button('lock','تثبيت عند إعادة توليد المرجع'):'')+button('undo','تراجع')+button('redo','إعادة')+'</div><p data-k="locked"></p><div class="grid177"><input data-k="cmd" placeholder="قدّم ٢٠ سم، زِد العرض ١٠ سم">'+button('parse','ترجمة الأمر للحقول')+button('voice','إملاء صوتي')+'</div><details><summary>الطابع والتفاصيل</summary><p>تنويعات للإكساء وإطارات الشبابيك على هندسة المرجع. لا تغيّر الفتحات.</p><select data-k="style">'+styles.map((s,i)=>'<option value="'+i+'">'+s[0]+'</option>').join('')+'</select><div class="grid177">'+slider('relief','عمق التفصيل',5,55,22)+slider('bold','الجرأة',0,100,50)+slider('orn','كثافة الزخارف',0,100,50)+slider('curve','استدارة الإطارات',0,35,0)+slider('sym','توازن الجانبين',0,100,80)+slider('layers','التداخل الحجمي',0,40,10)+slider('lux','الفخامة',0,100,50)+slider('palette','عدد خامات الكتل',1,3,2)+slider('economy','تقليل التفاصيل',0,90,0)+'</div>'+'<label><input data-k="guard" type="checkbox"> تخصيص زجاج ألواح درابزين الشرفة المتاحة فقط</label>'+slider('glass','نسبة الألواح الزجاجية ٪',0,100,75)+button('dress','تطبيق الطابع')+'</details><div class="grid177">'+slider('sun','اتجاه الشمس',-100,100,-60)+slider('alt','ارتفاع الضوء',10,180,110)+'<label><input type="checkbox" data-k="night"> إظهار ليلي</label>'+button('light','تطبيق الإضاءة')+'</div><p class="warn177" data-k="msg">أي تعديل يستلزم مراجعة التثبيت والتعارض قبل التنفيذ.</p>';
 $(host).prepend(panel);
 let undo=[],redo=[],set=[],id='',key='',source=null,custom=false;
 const msg=t=>el('msg').textContent=t,val=k=>Number(el(k).value);
 const options=DarMaterials170.names||HouseArchitecture.materials;
 const paint=()=>{for(const a of panel.querySelectorAll('[type=range]'))a.previousElementSibling.textContent=a.value};
 panel.oninput=e=>{if(e.target.type==='color')custom=true;paint()};
 function choose(){
  id=el('part').value;const g=bridge.get(),first=parts(g).find(e=>e.id===id&&editable(e));
  set=first?parts(g).filter(e=>editable(e)&&group(e)===group(first)):[];
  if(!first)return;
  const b=bounds(set);for(const k of ['x','y','z','w','h','d'])el(k).value=+b[k].toFixed(3);
  el('radius').value=first.radius||0;el('angle').value=first.angle177||0;
  const [mat,color]=first.material.split('__');
  el('material').replaceChildren(...[...new Set([mat,...Object.keys(options)])].map(k=>new Option(typeof options[k]==='string'?options[k]:HouseArchitecture.materials[k]?.[2]||k,k)));
  el('tint').value=color?'#'+color:HouseArchitecture.materials[mat]?.[0]||'#e4dece';custom=!!color
 }
 function refresh(g,changed){
  if(source!==current()||key!==g.referenceId){key=g.referenceId;undo=[];redo=[];source=current();id=''}
  const groups=new Map();
  for(const e of parts(g).filter(editable))if(!groups.has(group(e)))groups.set(group(e),e);
  el('part').replaceChildren(...Array.from(groups.values()).map(e=>new Option(e.id+' · '+e.kind,e.id)));
  if([...el('part').options].some(t=>t.value===id))el('part').value=id;
  choose();el('night').checked=!!g.night177;el('sun').value=(g.sun173??-.6)*100;el('alt').value=(g.alt177??1.1)*100;paint();
  panel.hidden=!!changed;el('undo').disabled=!undo.length;el('redo').disabled=!redo.length;
  if(!changed)window.autosave177?.()
 }
 if(type==='modern')window.artist177=refresh;
 else window[type+'Refresh177']=refresh;
 el('part').onchange=choose;el('material').onchange=()=>custom=false;
 $(img).addEventListener('click',ev=>{
  if(bridge.get().front178)return;
  const r=ev.currentTarget.getBoundingClientRect(),a=ev.currentTarget,scale=Math.min(r.width/a.naturalWidth,r.height/a.naturalHeight),w=a.naturalWidth*scale,h=a.naturalHeight*scale;
  const hit=bridge.pick((ev.clientX-r.left-(r.width-w)/2)/w,(ev.clientY-r.top-(r.height-h)/2)/h);
  let p=parts(bridge.get()).find(t=>t.id===hit&&editable(t));panel.open=true;
  if(!p)return msg('لمست سطحاً محمياً أو خلفية. اختر من القائمة.');
  el('part').value=parts(bridge.get()).find(t=>editable(t)&&group(t)===group(p)).id;choose();msg('تم اختيار '+id);panel.scrollIntoView({block:'start'})
 });
 const act=(name,fn)=>el(name).onclick=async()=>{try{await fn()}catch(e){msg(e.message)}};
 function commit(q,note){
  if(q.spec169){for(const l of q.spec169.levels||[])l.materials=[...new Set([q.finishes.main,...parts(q).filter(e=>e.z<(l.floor+1)*q.floorHeight&&e.z+e.h>l.floor*q.floorHeight).map(e=>e.material)])]}
  const original=bridge.get();undo.push(original);redo=[];
  try{bridge.set(sync(q));msg(note||'تم التعديل. أعد تصدير الرندر وراجع الفتحات.')}catch(e){bridge.set(undo.pop());throw e}
 }
 act('undo',()=>{if(undo.length){redo.push(bridge.get());bridge.set(undo.pop())}});
 act('redo',()=>{if(redo.length){undo.push(bridge.get());bridge.set(redo.pop())}});
 if(type==='modern')act('lock',()=>{
  if(!set.length)return;
  locked=locked?.set[0].id===id?null:{source:JSON.stringify(current()),set:clone(set),ref:bridge.get().referenceId};
  el('locked').textContent=locked?'مثبّت '+id+' عند إعادة توليد المرجع نفسه على هذه الخريطة.':'أُلغي التثبيت'
 });
 function edit(op){
  if(!set.length)throw Error('اختر كتلة أولاً');
  const q=clone(bridge.get()),b=bounds(set),ids=new Set(set.map(t=>t.id)),fresh=Date.now();
  if(op!=='copy')for(const k of ['balconyParts','decorativeProjections'])q[k]=(q[k]||[]).filter(t=>!ids.has(t.id));
  if(op!=='remove'){
   if(['x','y','z','w','h','d','angle','radius'].some(k=>el(k).value===''||!Number.isFinite(val(k)))||Math.min(val('w'),val('h'),val('d'))<1||Math.abs(val('angle'))>60||val('radius')<0)throw Error('راجع الأبعاد الموجبة. أقصى ميل ٦٠ درجة.');
   if(set.length>1&&(val('angle')||val('radius')))throw Error('التقويس والميل للكتلة المفردة فقط');
   if(op==='copy'&&['x','y','z'].every(k=>val(k)===b[k]))throw Error('غيّر موضع النسخة أولاً');
   const next=set.map((old,i)=>{
    const e=clone(old);
    for(const [k,s] of [['x','w'],['y','d'],['z','h']]){e[k]=val(k)+(old[k]-b[k])*val(s)/b[s];e[s]=old[s]*val(s)/b[s]}
    if(op==='copy'){e.id='COPY-'+fresh+'-'+i;e.origin175='COPY-'+fresh}
    e.material=el('material').value+(custom?'__'+el('tint').value.slice(1):'');
    e.radius=Math.min(val('radius'),Math.min(e.w,e.h)/2);e.angle177=val('angle');e.shape=e.radius?'round':'box';
    check(q,e);return e
   });
   q.balconyParts=q.balconyParts||[];q.balconyParts.push(...next);id=next[0].id
  }
  commit(q)
 }
 act('apply',()=>edit('apply'));act('duplicate',()=>edit('copy'));act('remove',()=>edit('remove'));
 act('light',()=>{let q=clone(bridge.get());q.night177=el('night').checked;q.alt177=val('alt')/100;q.sun173=val('sun')/100;commit(q)});
 el('style').onchange=()=>{let i=val('style');el('curve').value=[3,10,12,14].includes(i)?18:0;el('orn').value=[5,9,12,13,15].includes(i)?95:40;el('lux').value=[1,8,10].includes(i)?90:40;el('bold').value=i===7?98:50;paint()};
 act('dress',()=>{
  let [name,s,main,accent]=styles[val('style')],depth=Math.round(val('relief')*(.6+val('bold')/125)*(1-val('economy')/200));
  let q=Dar173.detail(bridge.get(),val('orn')<10?0:s,depth,val('sun')/100);
  const colors=[main,accent,val('lux')>70?'marble':'wood'].slice(0,val('palette'));
  q.finishes.main=main;
  let k=0;const panes=parts(q).filter(e=>/guard/.test(e.kind)&&e.w>40&&e.h>35&&!/post|rail|cap/.test(e.kind));
  if(el('guard').checked)panes.forEach((e,i)=>e.material=(i+.5)*100/panes.length<=val('glass')?'glass':main);
  for(const e of parts(q)){
   if(!editable(e))continue;
   if((!e.origin175||!parts(q).some(t=>t!==e&&t.origin175===e.origin175))&&/frame|cap|panel|tower/.test(e.kind)){
    const shift=Math.min(e.y,Math.round(val('layers')*(e.x<q.width/2?1:val('sym')/100)));
    const candidate={...e,y:e.y-shift,d:e.d+shift};
    if(val('curve')){candidate.shape='round';candidate.radius=Math.min(e.w/2,e.h/2,val('curve'))}
    try{check(q,candidate);Object.assign(e,candidate)}catch{}
   }
   e.material=colors[/fin|screen|slat/.test(e.kind)?colors.length-1:/tower|clad|panel|cap/.test(e.kind)?1%colors.length:0];k++
  }
  q.balconyParts=(q.balconyParts||[]).filter((e,i)=>!e.detail173||i%100<100-val('economy'));
  commit(q,(el('guard').checked?'ألواح قابلة للتخصيص '+panes.length+' • ':'')+name+' • عُدّلت '+k+' قطعة، راجع تداخل التفاصيل قبل الاعتماد.')
 });
 function parse(){
  const changes=[];
  for(const raw of el('cmd').value.split(/[،,؛]|\s+و(?=قدم|رجع|زد|كبر|صغر|ارفع|نزل)/)){
   const s=DarChat167.norm(raw),n=DarChat167.quantity(s);
   const k=/عرض/.test(s)?'w':/ارتفاع/.test(s)?'h':/سمك|عمق/.test(s)?'d':/يمين|يسار/.test(s)?'x':/ارفع|نزل/.test(s)?'z':/قدم|رجع|ارجع|امام/.test(s)?'y':'';
   if(!n||!k)throw Error('مثال للأمر • قدم ٢٠ سم، كبر العرض ١٠ سم');
   changes.push([k,n*(/صغر|قلل|يسار|نزل|قدم|امام/.test(s)?-1:1)])
  }
  for(const [k,n] of changes)el(k).value=val(k)+n;msg('راجع القيم ثم اضغط اعتماد القيم.')
 }
 act('parse',parse);act('voice',async()=>{
  const C=window.Capacitor,R=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(C?.isPluginAvailable('PlanVoice'))el('cmd').value=(await C.Plugins.PlanVoice.listen()).text;
  else if(R)el('cmd').value=await new Promise((ok,no)=>{const r=new R();r.lang='ar-IQ';r.onresult=e=>ok(e.results[0][0].transcript);r.onerror=()=>no(Error('تعذّر سماع الطلب'));r.start()});
  else throw Error('استخدم الإملاء من لوحة المفاتيح');
  parse()
 })
}
})()

(function(root){
'use strict';
const D=typeof module==='object'?require('./project156'):root.DarProject156;
const names={ornament:'خشب مزخرف',kashi:'كاشي هندسي',white:'مصيص أبيض',travertine:'ترافرتين فاتح',stone:'حجر مشذّب',concrete:'خرسانة رمادية',wood:'كسوة خشبية',brick:'طابوق',marble:'رخام أبيض',granite:'غرانيت رمادي',blackgranite:'غرانيت أسود',porcelain:'بورسلين',beige:'مصيص بيج',gray:'معدن رصاصي',dark:'معدن فحمي',foam:'فوم أبيض',lightgray:'خرسانة فاتحة'};
const base=k=>k.split('__')[0],label=k=>(names[base(k)]||base(k))+(k.includes('__')?' #'+k.split('__')[1]:'');
const groups={all:'جميع مواضع المادة',wall:'جدران المبنى',frame:'الإطارات والكتل',fin:'الشرائح',fence:'السياج والأحواض',gate:'البوابات'};
function targets(g){
 const rows=[],cat=D.catalog(g),codes=new Map(cat.list.flatMap(a=>(a.e.sections175||[a.e]).map(e=>[e,a.code])));
 function add(obj,key,group,code){
  const material=obj?.[key];
  if(typeof material==="string"&&Object.hasOwn(names,base(material)))rows.push({obj,key,group,code,material})
 }
 add(g.finishes,'main','wall');add(g.finishes,'accent','wall');if(!g.modern159)add(g.finishes,'gate','gate');
 for(const e of D.parts(g)){
  const k=e.kind||e.type||'';
  if(/light|lamp|led|tree|foliage|plant$|transparent/.test(k))continue;
  add(e,'material',/gate/.test(k)?'gate':/pier|planter|fence/.test(k)?'fence':/fin|screen|slat|batten/.test(k)?'fin':'frame',codes.get(e))
 }
 for(const e of [...(g.fence?.walls||[]),...(g.fence?.sides||[])]){
  if(!e.material)rows.push({obj:e,key:'material',group:'fence',material:g.finishes.main});
  else add(e,'material','fence')
 }
 return rows
}
function replace(g,from,to,scope='all'){
 if(!Object.hasOwn(names,base(to))||!/^[a-z]+(?:__[a-f0-9]{6})?$/i.test(to)||from===to)throw Error('اختر مادة بديلة مختلفة');
 const out=JSON.parse(JSON.stringify(g)),rows=targets(out);
 let count=0;
 for(const t of rows){
  if(t.material===from&&(scope==='all'||scope===t.group||scope==='piece-'+t.code)){t.obj[t.key]=to;count++}
  else if(!t.obj[t.key])t.obj[t.key]=t.material;
 }
 if(!count)throw Error('لا توجد قطع مطابقة في هذا النطاق');
 const q=out.spec169;
 if(q){
  const byId=new Map(D.parts(out).map(t=>[t.id,t.material]));
  for(const b of q.blocks)if(byId.get(b.id))b.material=byId.get(b.id);
  q.wallMaterial=out.finishes.main;
  q.fenceMaterials=out.fence.walls.map(t=>t.material);
  for(const f of q.levels)f.materials=[...new Set([q.wallMaterial,...(f.floor===0?q.fenceMaterials:[]),...q.blocks.filter(b=>b.z<(f.floor===q.floors-1?Infinity:(f.floor+1)*q.floorHeightCm)&&b.z+b.h>f.floor*q.floorHeightCm).map(b=>b.material)])]
 }
 if(scope==='all')for(const k of ['accent','slat','gate'])if(out.finishes[k]===from)out.finishes[k]=to;
 if(out.v9)out.v9.materials=[...new Set(targets(out).map(t=>t.material))];
 const change={from,to,scope,count:scope.startsWith('piece-')?1:count};
 out.finishChanges=[...(out.finishChanges||[]),change];
 return out
}
function mount(el,get,commit){
 let undo=new WeakMap();
 const from=el('from170'),to=el('to170'),scope=el('scope170'),log=el('log170');
 const color=document.createElement('div');
 scope.parentElement.after(color);
 color.innerHTML='<label><input type="checkbox"> تخصيص اللون مع حفظ النقشة</label><div style="display:flex;align-items:center;gap:8px"><input type="color" style="width:65px;height:46px;padding:2px"><input type="range" min="0" max="360" style="flex:1;width:60%;background:linear-gradient(to left,red,yellow,lime,cyan,blue,magenta,red);height:18px;appearance:none;border-radius:12px"></div><label>درجة الفاتح والغامق<input type="range" min="5" max="95"></label><div style="display:flex;gap:6px;flex-wrap:wrap"></div><p></p>';
 const [use,pick,hue,light]=color.querySelectorAll('input'),note=color.querySelector('p');
 let sat=.4;
 function show(){note.textContent=use.checked?pick.value+' • '+names[to.value]:'اللون الأصلي للمادة';to.style.borderInlineStart='16px solid '+(use.checked?pick.value:root.HouseFacadeParametric.palette[to.value])}
 function setColor(hex,enable=true){
  pick.value=hex;use.checked=enable;
  let [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255),m=Math.max(r,g,b),d=m-Math.min(r,g,b),l=m-d/2;
  sat=d?d/(1-Math.abs(2*l-1)):0;light.value=l*100;hue.value=d?((m===r?(g-b)/d:m===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:0;show()
 }
 for(let hex of ['#F4EFE4','#D0B991','#AD7854','#74472E','#993C30','#76857A','#415364','#292A2B']){
  let b=document.createElement('button');b.type='button';b.title=hex;b.style.cssText='min-width:28px;height:32px;padding:0;flex:1;background:'+hex;b.onclick=()=>setColor(hex);color.lastElementChild.previousElementSibling.append(b)
 }
 pick.oninput=()=>setColor(pick.value);use.onchange=show;
 hue.oninput=light.oninput=e=>{
  if(e.target===hue)sat=Math.max(.45,sat);
  let l=light.value/100,a=sat*Math.min(l,1-l);
  pick.value='#'+[0,8,4].map(n=>{let k=(n+hue.value/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}).join('');use.checked=true;show()
 };
 const swatch=()=>{for(const sel of [from,to])sel.style.borderInlineStart='16px solid '+(sel.value.includes('__')?'#'+sel.value.split('__')[1]:root.HouseFacadeParametric?.palette?.[sel.value]||'#ccc')};
 function refresh(){
  const g=get(),rows=targets(g),prev=from.value;
  from.replaceChildren(...[...new Set(rows.map(t=>t.material))].map(m=>new Option(label(m),m)));
  if([...from.options].some(o=>o.value===prev))from.value=prev;
  from.onchange=()=>{
    const match=rows.filter(t=>t.material===from.value);
    to.replaceChildren(...Object.keys(names).map(m=>new Option(label(m),m)));
    to.value=base(from.value);
    scope.replaceChildren(...['all',...new Set(match.map(t=>t.group))].map(k=>new Option(groups[k],k)),...match.filter((t,i)=>t.code&&match.findIndex(v=>v.code===t.code)===i).map(t=>new Option('قطعة '+t.code+' · '+groups[t.group],'piece-'+t.code)));
    swatch();setColor(from.value.includes('__')?'#'+from.value.split('__')[1]:root.HouseFacadeParametric.palette[to.value]||'#eeeeee',from.value.includes('__'))
  };
  to.onchange=()=>{swatch();setColor(root.HouseFacadeParametric.palette[to.value]||'#dddddd',false)};from.onchange();
  el('undo170').disabled=!undo.has(g);
  log.textContent=(g.finishChanges||[]).map(t=>label(t.from)+' ← '+label(t.to)+' ('+(groups[t.scope]||'قطعة '+t.scope.slice(6))+')').join(' • ');
  if(g.finishChanges?.length&&el('modern159Prompt'))el('modern159Prompt').value+='\nApply the final material ID map. Finish changes in order, keeping geometry fixed: '+JSON.stringify(g.finishChanges);
 }
 el('apply170').textContent='اعتماد المادة واللون';el('apply170').onclick=()=>{try{
   const old=get(),g=replace(old,from.value,to.value+(use.checked?'__'+pick.value.slice(1):''),scope.value);
   undo.set(g,old);commit(g)
 }catch(e){log.textContent=e.message}};
 el('undo170').onclick=()=>{try{const g=get();if(undo.has(g))commit(undo.get(g))}catch(e){log.textContent=e.message}};
 return {refresh,clear:()=>{undo=new WeakMap()}}
}
const api={targets,replace,mount,names};if(typeof module==='object')module.exports=api;else root.DarMaterials170=api;
})(globalThis);

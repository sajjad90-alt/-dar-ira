(function(root){
'use strict';
const D=typeof module==='object'?require('./project156'):root.DarProject156;
const names={white:'مصيص أبيض',travertine:'ترافرتين فاتح',stone:'حجر مشذّب',concrete:'خرسانة رمادية',wood:'كسوة خشبية',brick:'طابوق',marble:'رخام أبيض',granite:'غرانيت رمادي',blackgranite:'غرانيت أسود',porcelain:'بورسلين',beige:'مصيص بيج',gray:'معدن رصاصي',dark:'معدن فحمي',foam:'فوم أبيض',lightgray:'خرسانة فاتحة'};
const groups={all:'جميع مواضع المادة',wall:'جدران المبنى',frame:'الإطارات والكتل',fin:'الشرائح',fence:'السياج والأحواض',gate:'البوابات'};
function targets(g){
 const rows=[],cat=D.catalog(g),codes=new Map(cat.list.map(a=>[a.e,a.code]));
 function add(obj,key,group,code){
  const material=obj?.[key];
  if(Object.hasOwn(names,material))rows.push({obj,key,group,code,material})
 }
 add(g.finishes,'main','wall');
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
 if(!Object.hasOwn(names,to)||from===to)throw Error('اختر مادة بديلة مختلفة');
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
 const change={from,to,scope,count};
 out.finishChanges=[...(out.finishChanges||[]),change];
 return out
}
function mount(el,get,commit){
 let undo=new WeakMap();
 const from=el('from170'),to=el('to170'),scope=el('scope170'),log=el('log170');
 const swatch=()=>{for(const sel of [from,to])sel.style.borderInlineStart='16px solid '+(root.HouseFacadeParametric?.palette?.[sel.value]||'#ccc')};
 function refresh(){
  const g=get(),rows=targets(g),prev=from.value;
  from.replaceChildren(...[...new Set(rows.map(t=>t.material))].map(m=>new Option(names[m],m)));
  if([...from.options].some(o=>o.value===prev))from.value=prev;
  from.onchange=()=>{
    const old=to.value,match=rows.filter(t=>t.material===from.value);
    to.replaceChildren(...Object.keys(names).filter(m=>m!==from.value).map(m=>new Option(names[m],m)));
    if(old&&old!==from.value)to.value=old;
    scope.replaceChildren(...['all',...new Set(match.map(t=>t.group))].map(k=>new Option(groups[k],k)),...match.filter(t=>t.code).map(t=>new Option('قطعة '+t.code+' · '+groups[t.group],'piece-'+t.code)));
    swatch()
  };
  to.onchange=swatch;from.onchange();
  el('undo170').disabled=!undo.has(g);
  log.textContent=(g.finishChanges||[]).map(t=>names[t.from]+' ← '+names[t.to]+' ('+(groups[t.scope]||'قطعة '+t.scope.slice(6))+')').join(' • ');
  if(g.finishChanges?.length)el('modern159Prompt').value+='\nApply the final material ID map. Finish changes in order, keeping geometry fixed: '+JSON.stringify(g.finishChanges);
 }
 el('apply170').onclick=()=>{try{
   const old=get(),g=replace(old,from.value,to.value,scope.value);
   undo.set(g,old);commit(g)
 }catch(e){log.textContent=e.message}};
 el('undo170').onclick=()=>{try{const g=get();if(undo.has(g))commit(undo.get(g))}catch(e){log.textContent=e.message}};
 return {refresh,clear:()=>{undo=new WeakMap()}}
}
const api={targets,replace,mount,names};if(typeof module==='object')module.exports=api;else root.DarMaterials170=api;
})(globalThis);

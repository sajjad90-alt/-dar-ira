/* Workspace tabs hide via data attributes, independently of each tool's availability. */
'use strict';(()=>{const el=$,tabs=[['structure177','تصميم إنشائي'],['library177','مشاريعي'],['cost177','الكميات والكلفة'],['audit177','مراجعة هندسية'],['print177','تصدير هندسي'],['measure177','قياس حر'],['walk177','المجسّم'],['normal','تصميم اعتيادي'],['iraqi','التصميم العراقي الذكي'],['compact','أراضٍ صغيرة'],['edit','تعديل الخريطة'],['plan','البلان'],['claude177','مخططات كلود'],['pair','البلان + 3D'],['modern159','تصميم الواجهة'],['facade','الواجهات القديمة'],['attachedFacade','القديمة بدون بلكونات'],['facadePlan','البلان بعد التعديل'],['project156','الملف المعماري الكامل'],['interior','التصميم الداخلي'],['vertical','المقاطع والمناسيب'],['ai','الذكاء الاصطناعي']];const editors=[['wallPanel','تحريك وتطويل الجدران'],['cadPanel','الأبواب والشبابيك ورسم الجدران'],['spacePanel','تغيير الوظائف وضم المساحات'],['editPanel','الأبعاد والتقسيم والحذف'],['freePanel','تحرير متقدم'],['buildingEdit','برنامج الطوابق']];let active='normal',edit='wallPanel';let panels=[...document.querySelectorAll('main > section.panel')];let groups={normal:['inputs'],iraqi:['inputs'],compact:['inputs'],edit:editors.map(x=>x[0]),plan:['result'],pair:['architecturePanel'],modern159:['modern159Panel'],facade:['facadePanel'],attachedFacade:['attachedFacadePanel'],facadePlan:['facadePlanPanel'],project156:['project156Panel'],interior:['designPanel'],vertical:['verticalPanel'],ai:['aiPanel']};function buttons(parent,items,click,chosen){parent.replaceChildren();for(let [id,title] of items){let b=document.createElement('button');b.type='button';b.textContent=title;b.dataset.tab=id;b.classList.toggle('active',chosen===id);b.setAttribute('aria-pressed',chosen===id?'true':'false');b.onclick=()=>click(id);parent.append(b);}}
function showAlternatives(p,visible){
 const all=state.plans,group=el('families185'),idea=el('idea185');
 const bar=el('program186'),old=!!state.showOld186;
 bar.hidden=!visible||!state.originals186?.length;
 if(!bar.hidden)buttons(bar,[['new','توزيعات المدخل'],['old','المقترحات الأصلية']],id=>{
  if((id==='old')===old)return;
  const base=old?all:state.originals186,options=old?(state.options186||E.entrances.group(base)):all;
  const plans=old?options:base;
  state={...state,originals186:base,options186:old?undefined:options,showOld186:!old,plans,index:0,config:plans[0].config};
  resetView();render();
 },old?'old':'new');
 let foyer=el('corridor186');
 if(!foyer){foyer=document.createElement('button');foyer.type='button';foyer.id='corridor186';idea.after(foyer)}
 foyer.hidden=!visible||!!(p.free||p.manualOrthogonal||p.entry186?.target&&!p.before186)||!p.rooms.some(a=>a.kind==='kit');
 if(!foyer.hidden){
  foyer.textContent=p.before186?'الرجوع إلى التوزيع قبل الكيليدور':p.rooms.some(a=>a.id==='entry')?'جرّب كيليدور للمدخل والاستقبال':'جرّب كيليدور للمطبخ والاستقبال';
  foyer.onclick=()=>{
   const q=p.before186||E.entrances.corridor(p);
   if(!q){notify('تعذّر إضافة كيليدور لهذا المخطط مع الحفاظ على الفتحات وموقع الدرج.');return}
   history.push(state);
   const plans=all.slice();plans[state.index]=p.before186?q:{...q,before186:p};
   state={...state,plans};resetView();render();
  };
 }
 const key=q=>q.rooms.some(r=>r.kind==='rec')?'separate':'shared';
 const select=i=>{if(i<0||i===state.index)return;state={...state,index:i};resetView();render()};
 group.hidden=!visible||!p.small185||new Set(all.map(key)).size<2;
 if(!group.hidden)buttons(group,[['separate','استقبال مستقل'],['shared','هول واستقبال مشترك']],id=>{
   if(id!==key(p))select(all.findIndex(q=>key(q)===id));
 },key(p));
 buttons(el('workspaceAlternatives'),all.map((_,i)=>[String(i),'مقترح '+(i+1)]),id=>select(+id),String(state.index));
 idea.textContent=p.free||p.manualOrthogonal?'':E.entrances.describe(p)||((!old&&state.originals186&&state.index===0?'المخطط الأصلي • ':'')+E.variants.describe(p));
 idea.hidden=!visible||!idea.textContent||all.length<2&&!p.entry186;
}
function draw(){let p=current(),design=['normal','compact','iraqi'].includes(active),chosen=active==='edit'?[edit]:groups[active]||[];for(let s of panels)s.dataset.workspaceVisible=(!s.id?s.classList.contains('caution')&&active==='vertical':chosen.includes(s.id))?'yes':'no';el('workspaceHint').hidden=active==='library177'||active==='claude177'||!!p||design||active==='plan'&&!el('result').hidden;el('projectBar').hidden=!p||design||active==='library177'||active==='claude177'||active==='project156';el('editTabs').hidden=active!=='edit'||!p;const clusters=[['مشاريعي','library177'],['المخططات','normal','iraqi','compact','claude177','edit','plan','ai'],['الواجهة','modern159','facadePlan','interior'],['النموذج 3D','walk177','pair','vertical'],['الهندسة','structure177','cost177','measure177'],['الإخراج','print177','project156']];
 const family=clusters.find(c=>c.includes(active))||clusters[1],nav=el('mainTabs');
 let sub=el('sub177');if(!sub){sub=document.createElement('div');sub.id='sub177';nav.after(sub)}
 buttons(nav,clusters.map(c=>[c[1],c[0]]),go,family[1]);
 buttons(sub,family.slice(1).map(key=>tabs.find(t=>t[0]===key)),go,active);
 sub.hidden=family.length===2;
 window.tab177=active;window.go177=go;
 if(window.work177)work177(active);
 buttons(el('editTabs'),editors,id=>{edit=id;draw();},edit);let inputTitle=el('inputs').querySelector('h2');window.iraqiDesignMode=active==='iraqi';$('iraqOptions').hidden=!window.iraqiDesignMode;$('form').querySelector('[type=submit]').textContent=window.iraqiDesignMode?'صمّم لي البيت العراقي':'توليد البدائل وفحصها';inputTitle.textContent=active==='iraqi'?'تصميم عراقي حسب أرضك':active==='compact'?'تصميم الأراضي الصغيرة والقصيرة':'تصميم الخارطة الاعتيادية';el('program').closest('label').hidden=true;if(design)presets();if(p){el('result').hidden=false;el('projectContext').textContent=`${m(p.config.width)} × ${m(p.config.length)} م • ${p.config.floors} طابق • ${p.free?'تعديل يدوي':'المقترح '+(state.index+1)}`;el('workspaceUndo').disabled=!history.length;showAlternatives(p,design||active==='plan');let levels=[p,...(p.levels||[])];el('workspaceFloors').hidden=levels.length<2||active==='edit'||active==='modern159'||active==='facade'||active==='attachedFacade'||active==='facadePlan';buttons(el('workspaceFloors'),levels.map((_,i)=>[String(i),['الأرضي','الأول','الثاني'][i]]),id=>{activeLevel=+id;resetView();render();},String(activeLevel));}el('workspaceAlternatives').hidden=!(p&&state.plans.length>1);}
function go(id){let was=active;active=id;if(['normal','compact','iraqi'].includes(id)&&el('program').value!==(id==='compact'?'compact':'normal')){el('program').value=id==='compact'?'compact':'normal';el('program').dispatchEvent(new Event('change'));}draw();if(id==='facade')window.DarParamFacade?.redraw();if(was!==id)window.scrollTo({top:0,behavior:'instant'});}
// Existing preset buttons explicitly inherit the chosen design mode.
function presets(){let iraq=active==="iraqi",compact=active==='compact',list=iraq?[[11,10],[11,11],[10,10],[5,20],[6,25],[7.5,20],[10,20],[11,20],[12,12],[12.5,12],[12,25],[12.5,20],[13,20],[5,10],[6.25,20],[7,20],[8,20],[10,25],[12,30]]:compact?[[3.5,10],[4,15],[5,10],[6,12],[10,10],[11,10]]:[[11,10],[11,11],[10,10],[5,20],[6,25],[7.5,20],[10,20],[11,20],[12,12],[12.5,12],[12,25],[12.5,20],[13,20]];el('quick').replaceChildren();for(let [w,l] of list){let b=document.createElement('button');b.type='button';b.textContent=w+'×'+l;b.onclick=()=>{if(w===11&&(l===10||l===11)){fill({...E.defaults,width:1100,length:l*100,beds:1,garage:false,compact,floors:2});run(config());return}
if(w===10&&l===10){fill({...E.defaults,width:1000,length:1000,beds:1,garage:false,compact:true,floors:2});run(config());return}
if((w===11||w===12.5)&&l===20){fill({...E.defaults,width:w*100,length:2000,beds:3,garage:true,compact:false,floors:2});run(config());return}
if((w===12||w===12.5)&&l===12){fill({...E.defaults,width:w*100,length:1200,beds:1,garage:false,floors:2});run(config());return}if(iraq){fill({...E.defaults,width:w*100,length:l*100,beds:l<15?0:w<9?1:w<12?2:3,garage:w>=7.5,floors:l<15?2:1,compact:false});run(config());return}fill({...E.defaults,width:w*100,length:l*100,beds:compact?(w<6.75?0:1):w<=7.5?1:w<11?2:3,garage:!compact&&w>=7.5,floors:compact&&w<6.75?2:1,compact});run(config());};el('quick').append(b);}}el('workspaceSave').onclick=()=>el('save').click();el('workspaceUndo').onclick=()=>el('undo').click();let last=current();window.addEventListener('dar-plan-changed',()=>{if(['normal','compact','iraqi'].includes(active)&&(!current()&&!el('result').hidden||current()&&current()!==last)){active='plan';window.scrollTo({top:0,behavior:'instant'});}last=current();draw();if(active==='facade')window.DarParamFacade?.redraw();});go('normal');})();

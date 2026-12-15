(()=>{
 const sourceCard=r=>{
  const li=document.createElement('li'),a=document.createElement('a');a.href=r.link;a.target='_blank';a.rel='noopener noreferrer';
  a.textContent=r.source+' · '+r.area+' م²'+(r.w?' · واجهة '+r.w+' م':'')+' · '+r.id;
  li.append(a,document.createTextNode(' — '+r.tags.map(k=>({خلفي:'نوم خلفي',وسط:'توزيع مركزي'}[k]||k)).join('، ')));return li
 };
 const listing=rows=>{const ul=document.createElement('ul');ul.append(...rows.map(sourceCard));return ul};
 $('iraqPriority').replaceChildren(...Object.entries(Iraqi166.methods).map(([k,v])=>new Option(v,k)));
 $('iqLibraryTitle').textContent='مكتبة التصميم · '+IraqCases.length+' مرجعاً عراقياً';
 $('iqLibSummary').textContent=IraqLibrary.recipes.length+' توزيعاً حسابياً على '+IraqLibrary.sizes+' قياساً للأرض، إضافةً إلى ملاحظات من الخرائط والمنشورات المرتبطة أدناه. التصنيفات قراءة بصرية، ولا تعني توثيق موقع البناء. قد تتشابه بعض الرسومات. لفتح المصادر يلزم الإنترنت.';
 $('iqArea').replaceChildren(new Option('الكل','all'),...[...new Set(IraqCases.map(t=>t.area))].sort((a,b)=>a-b).map(a=>new Option(a+' م²',a)));
 $('iqArea').onchange=()=>{$('iqSources').replaceChildren(listing(IraqCases.filter(r=>$('iqArea').value==='all'||r.area===+$('iqArea').value)))};
 $('iqArea').onchange();
 window.iraqExplain=p=>{
  const box=$('iraqWhy'),info=p?.iraq166;box.hidden=!info;if(!info)return;
  const title=document.createElement('strong'),reason=document.createElement('p'),more=document.createElement('details'),summary=document.createElement('summary');
  title.textContent='أساس الاقتراح • '+info.priority+' · '+info.origin;reason.textContent=info.reason;
  summary.textContent='المراجع القريبة من قياس الأرض';more.append(summary,listing(info.refs.map(i=>IraqCases.find(r=>r.id===i)).filter(Boolean)));
  box.replaceChildren(title,reason,more);
 };
})();

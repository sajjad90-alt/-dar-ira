'use strict';
window.DarPieces=(()=>{
 const D=DarProject156,cache=new Map(),views=new Map();
 let geometry='',photo=null;
 const forModel=g=>photo&&JSON.stringify(g)===geometry?photo:null;
 function attach(g,p){
  photo=p;geometry=p&&g?JSON.stringify(g):'';
  for(const update of views.values())update()
 }
 function set(key,g){
  const host=document.getElementById(key+'Pieces');if(!host)return;
  if(!g){views.delete(key);cache.delete(key);host.textContent='اعتمد الواجهة أولاً لعرض أبعادها.';return}
  if(cache.get(key)===g)return;
  cache.set(key,g);
  host.innerHTML='<p>اضغط على العنصر. المكتوب عليه عرض × ارتفاع، وفي المسقط العلوي عرض × عمق. الأبعاد بالسم. القياس من يسار الجدار وأرضية الغرفة في الأرضي، ومن يسار الأرض وسطح الصبّة في العلوي. البروز من حافة الصبّة المحلية أو وجه الجدار.</p><div class="pcPick"><select aria-label="الطابق"></select><select dir="ltr" aria-label="حرف القطعة"></select></div><div class="pcMap"></div><div class="pcPick"><button>السابق</button><button>التالي</button></div><div class="pcPair"></div><div class="pcPick"><button>تكبير الرسم</button><button>حفظ SVG</button><button>PDF القطع</button></div><p role="status"></p>';
  const [floor,item]=host.querySelectorAll('select'),[prev,next,zoom,save,pdf]=host.querySelectorAll('button'),map=host.querySelector('.pcMap'),pair=host.querySelector('.pcPair'),msg=host.lastChild;
  host.querySelectorAll('button').forEach(b=>b.type='button');
  const c=D.catalog(g);let a=c.list[0],list=c.list,diagram='';
  floor.replaceChildren(new Option('كل الطوابق','*'),...g.levels.map((f,i)=>new Option(['الأرضي','الأول','الثاني'][i]||i,i)));
  function select(i){
    a=list[i];if(!a)return;item.value=a.code;
    prev.disabled=i===0;next.disabled=i===list.length-1;
    const j=Math.floor(i/8)*8;
    map.innerHTML=D.overview(c,[a],a);
    let r=a.datum,n=x=>Math.round(x*100)/100;
    let hint=document.createElement('div');hint.className='nine';hint.textContent=a.code+' • '+r.name+' | البداية الأفقية '+n(r.x)+' سم، المنسوب '+n(r.z)+' سم، '+(r.out<0?'تراجع ':'بروز ')+n(Math.abs(r.out))+' سم، العمق '+n(a.d)+' سم';
    map.append(hint);
    diagram=D.pair(c,a);pair.innerHTML=diagram;msg.textContent='';
  }
  function filter(code){list=c.list.filter(t=>floor.value==='*'||t.l===+floor.value);item.replaceChildren(...list.map(t=>new Option(t.code+' · '+t.name,t.code)));select(Math.max(0,list.findIndex(t=>t.code===code)))}
  floor.onchange=()=>filter();item.onchange=()=>select(item.selectedIndex);
  prev.onclick=()=>select(item.selectedIndex-1);next.onclick=()=>select(item.selectedIndex+1);
  map.onclick=e=>{let code=e.target.closest('[data-letter]')?.dataset.letter;if(!code)return;let i=list.findIndex(t=>t.code===code);if(i<0){floor.value='*';filter(code)}else select(i)};
  zoom.onclick=()=>{pair.classList.toggle('zoomed');zoom.textContent=pair.classList.contains('zoomed')?'تصغير الرسم':'تكبير الرسم'};
  save.onclick=()=>exportFile(new Blob([diagram],{type:'image/svg+xml'}),'Dar-Iraq-'+a.code+'.svg');
  pdf.onclick=async()=>{pdf.disabled=true;msg.textContent='يجري رسم القطع…';try{await window.exportPieces166(g);msg.textContent='تم إعداد ملف الأبعاد.'}catch(e){msg.textContent=e.message}finally{pdf.disabled=false}};
  const tools=document.createElement('div');tools.className='pcPick';host.prepend(tools);
  function update(){
   c.photo=forModel(g);
   tools.replaceChildren();
   function button(t,fn){let b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;tools.append(b)}
   button(c.photo?'استبدال ريندر Gemini':'رفع ريندر Gemini للأبعاد',()=>DarProjectUI156.pick(key));
   if(c.photo){
    button('ضبط حدود الواجهة',()=>DarProjectUI156.align());
    button('ضبط موضع القطعة',()=>DarProjectUI156.align(a.code));
    button('حفظ الواجهة بالأبعاد PNG',async()=>{
     try{
      const image=new Image(),src=D.overview(c,[a],a);
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
      await image.decode();
      const cv=document.createElement('canvas');cv.width=image.width*2;cv.height=image.height*2;
      cv.getContext('2d').drawImage(image,0,0,cv.width,cv.height);
      const file=await new Promise(ok=>cv.toBlob(ok,'image/png'));
      await exportFile(file,'Dar-Iraq-render-'+a.code+'.png')
     }catch(e){msg.textContent=e.message}
    });
    button('إزالة الصورة',()=>DarProjectUI156.removePhoto());
   }
   if(item.options.length)select(item.selectedIndex);
  }
  views.set(key,update);update();filter()
 }
 return {set,attach,forModel,clear:()=>['modern159','attached','old','project'].forEach(k=>set(k,null))};
})();

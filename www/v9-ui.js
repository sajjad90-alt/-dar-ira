'use strict';
const Nine=(()=>{
 const el=id=>document.getElementById('nine'+id),C=HouseFacadeComposerV8,V=HouseFacadeV9,S=HouseFacadeStudio;
 let photo='',prefs={},pick,epoch=0,job=0,save=null;
 const filter=s=>el('Lib').value==='old'?!/^v[89]-/.test(s.id):s.id.startsWith(el('Lib').value+'-');
 function reset(){epoch++;save=null;el('Tools').hidden=true;el('Old').hidden=el('Overlay').hidden=el('Save').hidden=true;el('Review').value='';el('Msg').textContent=el('Report').textContent='';el('Compare').textContent='مقارنة مع V8'}
 function remove(){job++;photo='';prefs={};el('Upload').value='';el('Info').textContent=''}
 function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
 function mapped(r,key){const a=canvas(r.w,r.h);a.getContext('2d').putImageData(new ImageData(r.maps[key],r.w,r.h),0,0);return a}
 async function load(src){
   let i=new Image(),url=typeof src==='string'?src:URL.createObjectURL(src);
   try{i.src=url;await i.decode();return i}finally{if(typeof src!=='string')URL.revokeObjectURL(url)}
 }
 function feature(im){
   const x=canvas(64,64).getContext('2d');x.drawImage(im,0,0,64,64);
   let d=x.getImageData(0,0,64,64).data,f=Array(36).fill(0);
   for(let i=0;i<4096;i++){
     let j=i*4,u=i%64,v=i>>6,k=(v>>4)*4+(u>>4),l=(d[j]+d[j+1]+d[j+2])/765;
     f[k]+=l/256;f[k+16]+=(d[j]-d[j+2])/32640;
     if(u)f[32]+=Math.abs(d[j]-d[j-4])/130560;
     if(v)f[33]+=Math.abs(d[j]-d[j-256])/130560;
     if(l<.32)f[34]+=1/2048;if(d[j]-d[j+2]>25)f[35]+=1/2048;
   }return f
 }
 async function match(file){
   remove();let n=job;pick();el('Info').textContent='جارٍ فحص الصور المحلية…';
   const im=await load(file),f=feature(im),scale=Math.min(1,1200/Math.max(im.width,im.height)),a=canvas(im.width*scale,im.height*scale);
   a.getContext('2d').drawImage(im,0,0,a.width,a.height);
   let best=null,min=Infinity;
   for(const s of V.styles){if(n!==job)return;try{let b=feature(await load(s.photo)),score=f.reduce((t,y,i)=>t+(y-b[i])**2,0);if(score<min){min=score;best=s}}catch{}}
   if(n!==job)return;if(!best)throw Error('لم تتوفر الصور المرجعية محلياً');
   photo=a.toDataURL('image/jpeg',.9);prefs={accent:f[35]>.48?'travertine':f[34]>.5?'gray':'white',screen:f[32]>f[33]?'wood':'dark'};
   pick(best.id);el('Info').textContent='أقرب مرجع محلي '+best.ref+' · اضغط إنشاء الواجهة. لا تُرسل الصورة تلقائياً.';
 }
 async function paid(task,images,prompt){
   if(!$('aiEnable').checked)throw Error('فعّل الوسيط الاختياري من تبويب الذكاء الاصطناعي أولاً.');
   const token=$('aiToken').value,url=new URL($('aiEndpoint').value);
   if(token.length<32||token.startsWith('sk-')||url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error('تحقق من رابط الوسيط الخاص ورمزه.');
   if(!confirm('إرسال '+images.length+' صورة إلى الوسيط الخاص وOpenAI؟ الطلب مدفوع من حساب API.'))throw Error('أُلغي الإرسال');
   let r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({task,images,prompt})});
   let a=await r.json();if(!r.ok||a.error)throw Error(a.error||'تعذر تنفيذ الطلب');return a
 }
 function init(fn){
   pick=fn;
   el('Lib').onchange=()=>{remove();el('Custom').hidden=el('Lib').value!=='v9';el('Scope').options[1].disabled=el('Custom').hidden;el('Scope').value='locked';$('modern159Allow').checked=false;pick()};
   el('Scope').onchange=()=>{$('modern159Allow').checked=el('Scope').value!=='locked';$('modern159Allow').onchange()};
   el('Upload').onchange=e=>{const f=e.target.files[0];if(f)match(f).catch(e=>el('Info').textContent=e.message)};
   el('Remove').onclick=()=>{remove();pick()};
   el('Analyze').onclick=async()=>{
     try{if(!photo)throw Error('اختر صورة من جهازك أولاً.');let n=job;el('Analyze').disabled=true;
     const a=await paid('astra9',[photo],'Analyze architectural composition only.');
     if(n!==job)return;
     const s=V.styles.find(s=>s.ref===String(a.ref));if(!s)throw Error('لم يصل مرجع صالح');
     prefs=a.recipe;pick(s.id);el('Info').textContent='تحليل Astra · '+s.ref+' · '+a.summary;
     }catch(e){el('Info').textContent=e.message}finally{el('Analyze').disabled=false}
   }
 }
 // Compare the actually visible opening silhouettes to nearby gradients in a returned image.
 function review(im,r){
   const w=r.w,h=r.h,a=canvas(w,h),x=a.getContext('2d');x.drawImage(im,0,0,w,h);
   const d=x.getImageData(0,0,w,h).data,L=i=>.299*d[4*i]+.587*d[4*i+1]+.114*d[4*i+2];
   const ids=r.scene.triangles.map(t=>/^O\d+-/.test(t.id)?t.id:null),owner=i=>ids[r.visible[i]],edges=new Map();
   for(let j=w+1;j<w*h-w-1;j++){
     const id=owner(j);if(!id||[1,-1,w,-w].every(k=>owner(j+k)===id))continue;
     if(!edges.has(id))edges.set(id,[]);edges.get(id).push(j)
   }
   let warn=0,seen=0;
   for(const points of edges.values()){
     if(points.length<30)continue;seen++;let found=0;
     for(let j of points){
       let ok=false;for(let t=-4;t<=4&&!ok;t++)for(let step of [1,w]){
         const i=j+t*step;if(Math.abs(L(i+step)-L(i-step))>30){ok=true;break}
       }if(ok)found++
     }
     const bad=found/points.length<.55;if(bad)warn++;
     x.fillStyle=bad?'#fa2c38':'#00c995';for(const i of points)x.fillRect(i%w-1,Math.floor(i/w)-1,3,3);
   }
   el('Report').textContent=(Math.abs((im.width/im.height)/(w/h)-1)>.02?'نسبة الصورة مختلفة، المقارنة غير موثوقة. ':'')+'فتحات ظاهرة قابلة للفحص '+seen+' · تحتاج مراجعة '+warn+' · الفحص تقريبي ولا يؤكد التطابق أو يكشف كل فتحة مضافة.';
   el('Overlay').src=a.toDataURL();el('Overlay').hidden=false;el('Check').open=true;
   const raw=canvas(im.width,im.height);raw.getContext('2d').drawImage(im,0,0);save=raw;el('Save').hidden=false
 }
 function draw(d,r,view,check){
   reset();let n=epoch,g=d.g;if(!g.v9)return;
   const valid=()=>{check();if(epoch!==n)throw Error('تغيرت المعاينة')};
   el('Tools').hidden=false;el('Render').disabled=el('Review').disabled=d.changed;
   el('Audit').textContent=g.v9.title+' · '+g.v9.audit.openings+' فتحات مطابقة للنموذج المعروض · لا تعارضات مرصودة للكسوة مع الفتحات ومسارات الحركة.'+(d.changed?' المقترح بانتظار اعتمادك.':'');
   $('modern159Prompt').value=S.prompt(g,view,'Use image 1 for camera, then clay, depth, edges and material ID. Retain every visible opening. Optional last photo is finish inspiration only.')+'\nOpening schedule in cm: '+JSON.stringify(g.levels.map(f=>f.openings));
   el('Compare').onclick=()=>{try{valid();const im=el('Old');if(im.hidden){const b=C.build(d.plan,'v8-'+g.referenceId,d.want,0);im.src=mapped(S.render(d.plan,b,view,850),'beauty').toDataURL()}im.hidden=!im.hidden;el('Compare').textContent=im.hidden?'مقارنة مع V8':'إخفاء صورة V8 · البديل الأول'}catch(e){el('Msg').textContent=e.message}};
   el('Review').onchange=async e=>{try{const file=e.target.files[0];if(file){let im=await load(file);valid();review(im,r)}}catch(e){el('Msg').textContent=e.message}};
   el('Save').onclick=async()=>{valid();if(save)await exportFile(await new Promise(ok=>save.toBlob(ok)),'dar-v9-render.png')};
   el('Render').onclick=async()=>{
     try{valid();if(d.changed)return;el('Render').disabled=true;el('Msg').textContent='جارٍ تجهيز الخرائط…';
       const imgs=['beauty','clay','depth','edge','material'].map(k=>mapped(r,k).toDataURL('image/png'));
       if(photo)imgs.push(photo);
       let a=await paid('sun9',imgs,$('modern159Prompt').value),im=await load('data:image/png;base64,'+a.image);valid();review(im,r);el('Msg').textContent='اكتمل الرندر. راجع الحواف قبل الحفظ.';
     }catch(e){if(epoch===n)el('Msg').textContent=e.message}finally{if(epoch===n)el('Render').disabled=false}
   }
 }
 return {init,remove,reset,draw,filter,photo:()=>photo,preferences:()=>prefs};
})();

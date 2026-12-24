(()=>{'use strict';
const el=$,D=DarProject156,entries={};let selected=null,source='',images={},pending={},rev=0,boardCache=null,planCache=null,busy=false,sequence=0;
const status=t=>el('project156Status').textContent=t;
const sig=p=>JSON.stringify(p||null),floors=p=>[p,...(p.levels||[])];
const svgUrl=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const visible=()=>el('project156Panel').dataset.workspaceVisible==='yes';
function load(src){return new Promise((ok,no)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('تعذر قراءة الصورة. احفظها بصيغة JPG أو PNG أو WebP.'));im.src=src;});}
// Android document providers do not always return a usable blob URL or MIME type.
function readFile(f,method){return new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error||Error('FileReader'));r.onabort=()=>no(Error('FileReader aborted'));r[method](f);});}
async function importPhoto(f,early){
 if(!f.size)throw Error('الملف فارغ أو غير متاح محلياً. نزّل الصورة إلى الهاتف ثم اخترها.');
 if(f.size>30*1024*1024)throw Error('حجم الصورة أكبر من 30 MB.');
 let failures=[],bytes;
 const attempt=async(fn)=>{try{return await fn();}catch(e){failures.push(e);return null;}};
 const why=()=>{const e=failures.find(x=>x&&x.name&&x.name!=='Error')||failures[0];return ' ['+(e?(e.name||'Error')+(e.message?': '+String(e.message).slice(0,70):''):'no error')+' • '+(f.type||'no type')+' • '+Math.round(f.size/1024)+' KB]'};
 // Read bytes once where possible and identify the real format, independent of extension/MIME.
 // The read started inside the change event itself, before any other work.
 if(early){const r=await early;if(r instanceof Uint8Array)bytes=r;else failures.push(r)}
 if(!bytes)bytes=await attempt(async()=>new Uint8Array(typeof f.arrayBuffer==='function'?await f.arrayBuffer():await readFile(f,'readAsArrayBuffer')));
 if(!bytes){await new Promise(r=>setTimeout(r,500));bytes=await attempt(async()=>new Uint8Array(await readFile(f,'readAsArrayBuffer')));}
 if(!bytes)bytes=await attempt(async()=>{const u=URL.createObjectURL(f);try{return new Uint8Array(await (await fetch(u)).arrayBuffer())}finally{URL.revokeObjectURL(u)}});
 let mime=bytes&&bytes.length>=12?(bytes[0]===255&&bytes[1]===216&&bytes[2]===255?'image/jpeg':bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71?'image/png':String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP'?'image/webp':null):null;
 let normalized=bytes&&mime?new Blob([bytes],{type:mime}):f;
 // FileReader data URLs work even in WebViews where blob URLs cannot be decoded.
 let im=await attempt(async()=>load(await readFile(normalized,'readAsDataURL')));
 if(!im&&typeof createImageBitmap==='function')im=await attempt(()=>createImageBitmap(normalized));
 if(!im)im=await attempt(async()=>{let u=URL.createObjectURL(normalized);try{return await load(u);}finally{URL.revokeObjectURL(u);}});
 if(!im&&normalized!==f)im=await attempt(async()=>load(await readFile(f,'readAsDataURL')));
 if(!im){if(!bytes)throw Error('تعذر الوصول إلى بيانات الملف. إن ظهر معرض المتصفح فاضغط «تصفح» واختر الصورة من ملفات الهاتف.'+why());if(!mime)throw Error('تعذر فك ترميز الملف؛ محتواه لا يطابق JPG أو PNG أو WebP معروفاً. افتحه في المعرض واحفظ نسخة جديدة.');throw Error('تمت قراءة ملف '+mime.split('/')[1].toUpperCase()+' لكن تعذر فك الصورة. احفظ نسخة جديدة من المعرض.');}
 try{let w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)throw Error('أبعاد الصورة غير صالحة.');let k=Math.min(1,2000/Math.max(w,h)),c=canvas(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c;}finally{if(typeof im.close==='function')im.close();}
}
function fit(ctx,im,x,y,w,h){let k=Math.min(w/im.width,h/im.height);ctx.drawImage(im,x+(w-im.width*k)/2,y+(h-im.height*k)/2,im.width*k,im.height*k);}
function label(ctx,t,x,y,size=26){ctx.fillStyle='#203943';ctx.font=`${size}px Arial`;ctx.textAlign='right';ctx.fillText(t,x,y);}
const SLOT={facade:['project156Facade','project157FacadeName'],three:['project240Three','project240ThreeName'],rec:['project240Rec','project240RecName'],interior:['project156Interior','project157InteriorName'],bed:['project240Bed','project240BedName'],kit:['project240Kit','project240KitName']},KEYS=Object.keys(SLOT),waiting=()=>KEYS.some(k=>pending[k]);
// Sheet cells under the facade, right to left: reception, living room, bedroom, kitchen.
const CELLS=[['rec','rec','الاستقبال'],['interior','hall','الصالة'],['bed','bed','غرفة النوم'],['kit','kit','المطبخ']];
function clearImage(k){if(k==='facade')reset170();delete images[k];delete pending[k];el(SLOT[k][0]).value='';el(SLOT[k][1]).textContent='';}
function entry(){let e=entries[selected];return e&&e.source===source?e:null;}
function sync(){let s=sig(current());if(s!==source){DarPieces.clear();source=s;rev++;sequence++;planCache=boardCache=null;for(let k of Object.keys(entries))if(entries[k].source!==s)delete entries[k];KEYS.forEach(clearImage);el('project156Board').hidden=true;}if(!entry())selected=Object.keys(entries).reverse().find(k=>entries[k].source===source)||null;}
function buttons(){el('project156Pdf').disabled=busy||waiting()||!current()||!entry()||!images.facade||!images.interior;el('project240Image').disabled=busy||waiting()||!current();}
el('fillLocal166').onclick=async()=>{
 sync();let e=entry(),n=rev;if(!e){status('اعتمد إحدى الواجهات أولاً.');return}
 if(waiting()||busy)return;
 const need=CELLS.filter(([k,kind])=>!images[k]&&e.p.rooms.some(t=>t.kind===kind));
 if(images.facade&&!need.length){status('الصور مكتملة. يمكنك استبدال كل صورة من خانتها.');return}
 const btn=el('fillLocal166');btn.disabled=true;status('جارٍ إعداد الصور من النموذج المحلي…');
 try{
   let front;const made={};
   if(!images.facade){
    try{const m=await import('./facade-render-v8.mjs'),r=await m.render(e.p,e.g,{width:1080,height:1080,quality:'fast',view:'front'});
     front=canvas(1080,1080);front.getContext('2d').drawImage(r.canvas,0,0);r.dispose()}
    catch{const r=HouseFacadeStudio.render(e.p,e.g,'center',1100);front=canvas(r.w,r.h);front.getContext('2d').putImageData(new ImageData(r.maps.beauty,r.w,r.h),0,0)}
   }
   for(const [k,kind] of need){
     const room=e.p.rooms.find(t=>t.kind===kind);
     const model=HouseDesign.build(e.p,{mode:'room',room:room.id,style:el('designStyle').value||'modern',height:e.g.floorHeight});
     const raw=canvas(1200,920);HouseDesign.draw(raw,model,{yaw:-.42,pitch:1.05,zoom:1.05});
     made[k]=canvas(1200,920);made[k].getContext('2d').drawImage(raw,0,0);
   }
   if(n!==rev||entry()!==e||waiting())return;
   if(front&&!images.facade){images.facade=front;el('project157FacadeName').textContent='واجهة محلية من الهندسة المعتمدة'}
   for(const [k,,name] of need)if(made[k]&&!images[k]){images[k]=made[k];el(SLOT[k][1]).textContent=name+' من النموذج المحلي'}
   change();
 }catch(err){status(err.message)}finally{btn.disabled=false}
};
function message(){if(!current())return 'أنشئ البلان أولاً.';if(waiting())return 'جارٍ قراءة الصورة…';if(!entry())return 'اعتمد إحدى الواجهات لإضافة مخططاتها الهندسية إلى الملف. يمكنك استيراد الصور ومعاينتها الآن.';if(!images.facade||!images.interior)return 'ارفع صورة الواجهة وصورة الصالة، أو أكمل الصور الناقصة محلياً.';const miss=KEYS.filter(k=>!images[k]).length;return miss?'يمكنك حفظ الملف. خانات بلا صورة: '+miss+(images.three?'':'، والبلان 3D المعروض هو الناتج من التطبيق')+'.':'كل الصور جاهزة. يمكنك حفظ الملف الكامل.';}
function change(){DarPieces.set("project",entry()?.g);rev++;boardCache=null;buttons();if(visible())repaint();}
function register(k,p,g,view){sync();let old=entries[k],s=sig(p),geometry=JSON.stringify(g);if(s!==source)return;DarPieces.set(k==="balcony"?"old":k,g);let previous=entry();if(old&&old.source===s&&old.geometry===geometry){old.view=view;selected=k;if(previous&&previous!==old)clearImage('facade');change();return;}entries[k]={p:JSON.parse(s),g:JSON.parse(geometry),source:s,geometry,view};selected=k;if(previous&&previous.geometry!==geometry)clearImage('facade');change();}
function invalidate(k){DarPieces.set(k==="balcony"?"old":k,null);sync();let was=entry();delete entries[k];if(was&&selected===k){selected=null;clearImage('facade');}sync();change();}
let photo170=null,dialog170=null;
const controls170=el('align170');
function reset170(){
 if(dialog170)dialog170.close();
 photo170=null;controls170.hidden=true;DarPieces.attach(null,null)
}
function receive170(c){
 const small=canvas(Math.round(c.width*Math.min(1,580/Math.max(c.width,c.height)))||1,Math.round(c.height*Math.min(1,580/Math.max(c.width,c.height)))||1);
 small.getContext('2d').drawImage(c,0,0,small.width,small.height);
 photo170={aspect:c.width/c.height,src:c.toDataURL('image/jpeg',.93),small:small.toDataURL('image/jpeg',.9),bounds:[0,0,1,1],pieces:{},ready:false};
 controls170.hidden=false;
 controls170.innerHTML='<p>حدّد حدود المبنى على الريندر لاعتماد مواضع الأبعاد. القياسات من النموذج، والمحاذاة تقريبية للصور المنظورية.</p><button type="button">ضبط حدود الواجهة</button> <button type="button">إزالة الصورة</button>';
 controls170.children[1].onclick=()=>align();controls170.children[2].onclick=removePhoto;
 if(entry())align()
}
function removePhoto(){clearImage('facade');change()}
function align(code){
 if(!photo170||!entry()){status('اعتمد واجهة وارفع ريندرها أولاً.');return}
 const p=photo170,model=entry().g,cat=D.catalog(model,p),a=code&&cat.list.find(t=>t.code===code);
 if(dialog170)dialog170.close();
 const modal=dialog170=document.createElement('dialog');
 modal.dir='rtl';modal.style.cssText='width:min(94vw,650px);max-height:95dvh;overflow:auto;border:0;padding:14px;border-radius:16px;color:#173f40;background:#fff';
 modal.innerHTML='<strong></strong><p style="margin:6px 0" aria-live="polite"></p><canvas style="display:block;margin:auto;max-width:100%;max-height:55dvh;width:auto;height:auto;cursor:crosshair;touch-action:manipulation"></canvas><p style="font-size:13px;margin:6px 0">استخدم ريندر أمامي لنفس التصميم. راجع مواضع الفتحات بعد الضبط. تغيير حدود المبنى يمسح الضبط الفردي.</p><div class="pcPick"><button type="button" class="primary">اعتماد</button><button type="button">إعادة التحديد</button><button type="button">إلغاء</button></div>';
 document.body.append(modal);
 modal.onclose=()=>{modal.remove();if(modal===dialog170)dialog170=null};
 const [ok,again,back]=modal.querySelectorAll('button'),tip=modal.querySelector('p'),cv=modal.querySelector('canvas'),im=images.facade;
 modal.querySelector('strong').textContent=a?'تحديد '+a.name+' '+code+' على الريندر':'مطابقة ريندر Gemini مع الواجهة';
 cv.width=im.width;cv.height=im.height;
 const w=cv.width,h=cv.height,ctx=cv.getContext('2d'),points=[];
 let box=a?p.pieces[code]:p.ready?p.bounds:null;
 function draw(){
  ctx.drawImage(im,0,0,w,h);ctx.lineWidth=Math.max(3,w/240);ctx.strokeStyle='#ffad27';
  if(box){const [l,t,r,b]=box;ctx.fillStyle='#f8a91d22';ctx.fillRect(l*w,t*h,(r-l)*w,(b-t)*h);ctx.strokeRect(l*w,t*h,(r-l)*w,(b-t)*h)}
  if(points.length===1){ctx.beginPath();ctx.arc(points[0][0]*w,points[0][1]*h,w*.014,0,Math.PI*2);ctx.stroke()}
  tip.textContent=box?'راجع المستطيل ثم اضغط اعتماد، أو انقر لبدء تحديد جديد.':points.length?'٢. اضغط الزاوية السفلية اليمنى '+(a?'للقطعة.':'عند منسوب الأرض.'):'١. اضغط الزاوية العلوية اليسرى '+(a?'للقطعة.':'لمستطيل المبنى عند أعلى مستوى، دون السماء والجيران.');
  ok.disabled=!box;
 }
 cv.onclick=e=>{
  const r=cv.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
  if(box){points.length=0;box=null}
  points.push([u,v]);
  if(points.length===2){
   const [x,y]=points[0];
   if(u<=x||v<=y){points.length=0;draw();tip.textContent='ابدأ من أعلى اليسار ثم أسفل اليمين.';return}
   box=[x,y,u,v]
  }
  draw()
 };
 again.onclick=()=>{points.length=0;box=null;draw()};
 back.onclick=()=>modal.close();
 ok.onclick=()=>{
  if(!box||photo170!==p||entry()?.g!==model)return modal.close();
  if(a)p.pieces[code]=box;
  else {if(p.bounds.join()!==box.join())p.pieces={};p.bounds=box;p.ready=true}
  DarPieces.attach(model,p);controls170.firstChild.textContent='اعتمد ريندر Gemini للأبعاد. افتح أبعاد الواجهة لمراجعة القطع وضبط أي قطعة يدوياً.';modal.close();change();
  if(!a&&visible())el('projectDimFold').open=true
 };
 draw();modal.showModal()
}
function pick(key){
 const k=key==='old'?'balcony':key;
 if(key!=='project'&&entries[k]&&selected!==k){if(entry()?.geometry!==entries[k].geometry)clearImage('facade');selected=k;change()}
 el('project156Facade').click()
}
window.DarProjectUI156={register,invalidate,pick,align,removePhoto};
function jump(k){sync();if(entries[k]&&selected!==k){if(entry()&&entry().geometry!==entries[k].geometry)clearImage('facade');selected=k;change();}go177('print177');document.querySelector('[data-tab="project156"]')?.click();}
el('attachedDocs156').onclick=()=>jump('attached');el('balconyDocs156').onclick=()=>jump('balcony');
window.addEventListener('dar-plan-changed',()=>{sync();buttons();if(visible())repaint();});
document.addEventListener('click',e=>{if(e.target.closest('[data-tab="project156"]')){sync();repaint();}});
for(let [id,k,name] of KEYS.map(k=>[SLOT[k][0],k,SLOT[k][1]]))el(id).onchange=async()=>{let f=el(id).files[0];const early=f&&typeof f.arrayBuffer==='function'?f.arrayBuffer().then(b=>new Uint8Array(b),e=>e):null;sync();let n=++sequence,s=source;if(k==='facade')reset170();delete images[k];delete pending[k];el(name).textContent='';if(!f){change();return;}pending[k]=n;change();status('جارٍ قراءة الصورة…');try{let c=await importPhoto(f,early);if(source!==s||pending[k]!==n)return;images[k]=c;if(k==='facade')receive170(c);el(name).textContent='تم استيراد: '+f.name;}catch(e){if(source===s&&pending[k]===n){el(name).textContent=e.message||String(e);el(id).value='';}}finally{if(source===s&&pending[k]===n){delete pending[k];change();}}};
async function svgCanvas(s){let im=await load(svgUrl(s));let c=canvas(2160,1320),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);fit(x,im,0,0,c.width,c.height);return c;}
async function planImage(p){let s=svg(p,true),v=s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);return load(svgUrl(s.replace('<svg ',`<svg width="${v[2]}" height="${v[3]}" `)));}
// Match the 2D and 3D plot scales and margins in world centimetres. The 3D camera is straight overhead.
async function plans(p){let key=sig(p);if(planCache?.key===key)return planCache.promise;let promise=(async()=>{let plan=await planImage(p),s=svg(p,true),clean=Sheet240.bare(s,p),bare=await load(svgUrl(clean.replace('<svg ',`<svg width="${p.config.width}" height="${p.config.length}" `))),v=s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number),r=DarPlanRender.render(p,{size:1800,angle:90}),raw=canvas(r.w,r.h);raw.getContext('2d').putImageData(new ImageData(r.rgba,r.w,r.h),0,0);let k=Math.min(1,1800/Math.max(v[2],v[3])),three=canvas(Math.round(v[2]*k),Math.round(v[3]*k)),ctx=three.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,three.width,three.height);let a=r.camera.project([v[0],v[1],0]),scale=r.camera.s;ctx.drawImage(raw,-a[0]*k/scale,-a[1]*k/scale,r.w*k/scale,r.h*k/scale);return {plan,three,bare};})();planCache={key,promise};try{return await promise;}catch(e){if(planCache?.promise===promise)planCache=null;throw e;}}
// Strip only blank margins. Preserve the complete drawing, ratio and all annotations.
function trim(im){
 if(!im)return null;
 const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,c=canvas(w,h),x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
 const d=x.getImageData(0,0,w,h).data;let L=w,T=h,R=-1,B=-1;
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){let j=(y*w+i)*4;if(Math.min(d[j],d[j+1],d[j+2])<242){L=Math.min(i,L);R=Math.max(i,R);T=Math.min(y,T);B=Math.max(y,B)}}
 if(R<=L||B<=T)return c;
 const o=canvas(R-L+1,B-T+1);o.getContext('2d').drawImage(c,-L,-T);return o;
}
// Centre crop into a cell, or the whole picture inside a box.
function cover(ctx,im,x,y,w,h){const k=Math.max(w/im.width,h/im.height),sw=w/k,sh=h/k;ctx.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h)}
function hole(ctx,t,x,y,w,h){ctx.fillStyle='#e7efef';ctx.fillRect(x,y,w,h);ctx.fillStyle='#203943';ctx.font='34px Arial';ctx.textAlign='center';ctx.fillText(t,x+w/2,y+h/2);ctx.textAlign='right'}
// One sheet. Right column: the app plan, and under it the 3D plan in a box of the same size.
// Left column: the facade, and under it four interiors in a block of the facade's size.
const TITLE242='مخططات منزل (واجهة وخارطة 3D وديكور داخلي وخارطة)';
// The app's overhead 3D plan cut to the plot, to sit under the bare plan at the same size.
function plot3d(three,p){const k=three.width/(p.config.width+190),c=canvas(Math.round(p.config.width*k),Math.round(p.config.length*k));c.getContext('2d').drawImage(three,-95*k,-110*k);return c}
// One sheet with a title and pictures only, always 2160 x 2700 (4:5): the tallest picture a
// Facebook post shows whole. Right column: the plan without dimensions and the 3D plan under
// it, each as large as the height allows. Left column: the facade, and the four interiors down
// to the foot of the sheet.
const SHEET244=[2160,2700];
async function board(p,im){
 const {three,bare}=await plans(p),F=im.facade?trim(im.facade):null,[width,height]=SHEET244,gap=6,Y=128,X0=27;
 const cw=width-2*X0,col=height-Y-X0,ph=Math.floor((col-gap)/2);
 // The plan column is exactly as wide as the plot's shape needs, so a narrow plot leaves no
 // empty band beside it and the facade column takes all the rest. Only a wide plot is fitted.
 const W1=Math.round(Math.max(.14*cw,Math.min(.5*cw,ph*p.config.width/p.config.length))),W0=cw-gap-W1,X1=X0+W0+gap;
 // The facade always spans its column. A tall facade is trimmed evenly at top and bottom.
 const fh=Math.round(Math.min(W0*(F?F.height/F.width:.75),col*.62));
 const c=canvas(width,height),x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,width,height);x.imageSmoothingQuality='high';
 x.fillStyle='#203943';x.font='bold 54px Arial';x.direction='rtl';x.textAlign='center';x.fillText(TITLE242,width/2,82,cw);x.textAlign='right';
 if(F)cover(x,F,X0,Y,W0,fh);else hole(x,'صورة الواجهة',X0,Y,W0,fh);
 const Y2=Y+fh+gap,cw2=Math.floor((W0-gap)/2),ch=Math.floor((Y+col-Y2-gap)/2);
 CELLS.forEach(([k,,name],i)=>{const cx=X0+(i%2?0:cw2+gap),cy=Y2+(i>1?ch+gap:0);if(im[k])cover(x,im[k],cx,cy,cw2,ch);else hole(x,'ديكور '+name,cx,cy,cw2,ch)});
 // A picture within 12% of its box's shape fills the box; any other is shown whole inside it.
 const place=(pic,py)=>{const q=(pic.height/pic.width)/(ph/W1);if(q>.88&&q<1.14)x.drawImage(pic,X1,py,W1,ph);else fit(x,pic,X1,py,W1,ph)};
 place(bare,Y);place(im.three?trim(im.three):plot3d(three,p),Y+ph+gap);
 return c
}
// Prompts and the pictures to attach to them in Gemini.
let toolsKey=null;
function tools(){
 const host=el('project240Tools'),p=current(),key=p?source:'';if(key===toolsKey)return;toolsKey=key;host.replaceChildren();if(!p)return;
 const P=Sheet240.prompts(p),add=(tag,text,where=host)=>{const n=document.createElement(tag);if(text)n.textContent=text;where.append(n);return n};
 add('p','١. احفظ الصورتين المرافقتين. ٢. انسخ البرومبت والصقه في Gemini مع الصورة المذكورة عنده. ٣. ارفع الناتج في خانته أعلاه. مقاسات الغرف ومواضع الأبواب والشبابيك مكتوبة داخل كل برومبت من البلان الحالي.');
 const row=add('div');row.className='pcPick';
 const save=(text,name,get)=>{const b=add('button',text,row);b.type='button';b.onclick=async()=>{b.disabled=true;try{const c=await get(),blob=await new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(Error('تعذر حفظ الصورة')),'image/png'));await exportFile(blob,name)}catch(e){status(e.message||String(e))}finally{b.disabled=false}}};
 save('حفظ البلان 3D من التطبيق (يُرفع مع برومبت البلان 3D)','dar-iraq-plan-3d.png',async()=>trim((await plans(JSON.parse(source))).three));
 save('حفظ البلان (يُرفع مع برومبتات الديكور)','dar-iraq-plan.png',async()=>trim((await plans(JSON.parse(source))).plan));
 for(const [k,name,attach] of [['three','برومبت البلان 3D','البلان 3D من التطبيق'],['all','برومبت الديكور الموحّد • ٤ صور في رد واحد','البلان'],['rec','برومبت ديكور الاستقبال','البلان'],['hall','برومبت ديكور الصالة أو الهول','البلان'],['bed','برومبت ديكور غرفة النوم','البلان'],['kit','برومبت ديكور المطبخ','البلان']]){
  if(!P[k])continue;
  const d=add('details');add('summary',name+' • يُرفع معه: '+attach,d);
  const ta=add('textarea','',d);ta.readOnly=true;ta.dir='ltr';ta.rows=9;ta.value=P[k];ta.dataset.prompt=k;ta.style.cssText='width:100%;box-sizing:border-box;font-size:13px';
  const b=add('button','نسخ البرومبت',d);b.type='button';
  b.onclick=async()=>{try{await navigator.clipboard.writeText(P[k])}catch{ta.focus();ta.select();try{document.execCommand('copy')}catch{}}b.textContent='تم النسخ';setTimeout(()=>b.textContent='نسخ البرومبت',1500)};
 }
}
el('project240Image').onclick=async()=>{sync();if(busy||waiting()||!current())return;busy=true;buttons();try{const c=await board(JSON.parse(source),{...images}),blob=await new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(Error('تعذر حفظ الصورة')),'image/jpeg',.94));await exportFile(blob,'dar-iraq-sheet.jpg');status('تم حفظ اللوحة صورة.')}catch(e){status(e.message||String(e))}finally{busy=false;buttons()}};
async function repaint(){sync();buttons();tools();status(message());if(!current()){el('project156Board').hidden=true;return;}let n=rev,p=JSON.parse(source);try{let c=await board(p,{...images});if(n!==rev||sig(current())!==source)return;boardCache={rev:n,canvas:c};el('project156Board').src=c.toDataURL('image/jpeg',.94);el('project156Board').hidden=false;buttons();status(message());}catch(e){if(n===rev)status('تعذر تحديث اللوحة: '+e.message);}}
window.print177pdf=makePdf;async function makePdf(pages,paper=null){const enc=new TextEncoder(),chunks=[],offsets=[0];let pos=0;const push=v=>{if(typeof v==='string')v=enc.encode(v);chunks.push(v);pos+=v.length;};const obj=(i,fn)=>{offsets[i]=pos;push(i+' 0 obj\n');fn();push('\nendobj\n');};push('%PDF-1.4\n');let N=pages.length;obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));obj(2,()=>push(`<< /Type /Pages /Count ${N} /Kids [${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}] >>`));for(let i=0;i<N;i++){let c=await pages[i](),w=c.width,h=c.height,jpg=new Uint8Array(await (await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('PDF image failed')),'image/jpeg',.89))).arrayBuffer()),id=3+i*3,pw=paper?paper[0]*72/25.4:w>h?842:595,ph=paper?paper[1]*72/25.4:w>h?595:842,s=paper?Math.min(pw/w,ph/h):Math.min((pw-24)/w,(ph-24)/h),dw=w*s,dh=h*s,cmd=`q ${dw} 0 0 ${dh} ${(pw-dw)/2} ${(ph-dh)/2} cm /Im0 Do Q\n`;obj(id,()=>push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`));obj(id+1,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);push(jpg);push('\nendstream');});obj(id+2,()=>push(`<< /Length ${enc.encode(cmd).length} >>\nstream\n${cmd}endstream`));c.width=c.height=1;}let off=pos;push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);for(let i=1;i<offsets.length;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${off}\n%%EOF\n`);return new Blob(chunks,{type:'application/pdf'});}
async function floorPage(p,i){let c=canvas(1800,2200),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);label(x,`دار العراق | مخطط الطابق ${i}`,1720,80,42);fit(x,await planImage(p),60,130,1680,2000);return c;}
window.exportPieces166=async (g,cover)=>{if(photo170&&!photo170.ready&&entry()?.geometry===JSON.stringify(g)){align();throw Error("اعتمد حدود الريندر أولاً ثم أعد الحفظ.")}const docs=D.pages175(g,DarPieces.forModel(g));if(!docs.length)return;if(cover)docs.unshift({svg:cover});const b=await makePdf(docs.map(d=>()=>svgCanvas(d.svg)));return exportFile(b,'dar-iraq-176-pieces.pdf')};
el('project156Pdf').onclick=async()=>{sync();let e=entry();if(photo170&&!photo170.ready){align();return}if(busy||!e||!images.facade||!images.interior||waiting())return;busy=true;buttons();let n=rev,p=e.p,shot={...images};try{let docs=D.pages175(e.g,DarPieces.forModel(e.g)),pages=[()=>board(p,shot)];floors(p).forEach((f,i)=>pages.push(()=>floorPage(f,i)));let cover=DarPieces.cover(e.g);if(cover)pages.push(()=>svgCanvas(cover));docs.forEach(d=>pages.push(()=>svgCanvas(d.svg)));status('جارٍ تجهيز '+pages.length+' صفحة PDF…');let b=await makePdf(pages);if(n!==rev||source!==sig(current()))throw Error('تغير المشروع أثناء التصدير؛ أعد الحفظ.');await exportFile(b,'dar-iraq-176-complete.pdf');status('تم تجهيز الملف المعماري: '+pages.length+' صفحة.');}catch(e){status(e.message||String(e));}finally{busy=false;buttons();}};sync();buttons();})();

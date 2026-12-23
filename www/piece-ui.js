'use strict';
window.DarPieces=(()=>{
 const D=DarProject156,views=new Map(),renders=new WeakMap(),n=x=>Math.round(x*100)/100;
 let geometry='',photo=null,latest=null;
 const forModel=g=>photo&&JSON.stringify(g)===geometry?photo:null;
 function attach(g,p){photo=p;geometry=p&&g?JSON.stringify(g):'';for(const v of views.values())v.update()}
 const svg=(w,h,s)=>'<svg xmlns="http://www.w3.org/2000/svg" direction="ltr" font-family="Arial,sans-serif" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>';
 const line=(x,y,X,Y,col='#006e68',d='')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+col+'" stroke-width="3" stroke-dasharray="'+d+'"/>';
 const tag=(x,y,t,size=23,color='#123b40')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="bold" stroke="white" stroke-width="6" paint-order="stroke" stroke-linejoin="round" fill="'+color+'">'+t+'</text>';
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
 function local(g,p,hide){
  let r=renders.get(g)||{};if(r[+hide])return r[+hide];
  const mask=e=>!/gate|fence|pier|ground-plant|ground-integrated-planter|v8-wall-light/.test(e.kind||e.type||'')&&!(e.z<210&&e.y<40&&/plant/.test(e.kind));
  const m=hide?{...g,fence:{...g.fence,walls:[],gates:[],sides:[]},balconyParts:(g.balconyParts||[]).filter(mask),decorativeProjections:(g.decorativeProjections||[]).filter(mask)}:g;
  const {cam,w,h,maps}=HouseFacadeStudio.render(p,m,'front',1050);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  cv.getContext('2d').putImageData(new ImageData(maps.beauty,w,h),0,0);
  let [x,y]=cam.project([0,0,0]);r[+hide]={src:cv.toDataURL('image/jpeg',.93),x,y,w,h,k:cam.s};renders.set(g,r);return r[+hide]
 }
 function touch(box,tap){
  let points=new Map(),start=null,drag=false,scale=1,x=0,y=0;
  const distance=()=>{let [a,b]=points.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0};
  function apply(){
   x=clamp(x,box.clientWidth*(1-scale),0);y=clamp(y,box.clientHeight*(1-scale),0);
   if(box.firstChild)box.firstChild.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
  }
  function zoom(s,cx=box.clientWidth/2,cy=box.clientHeight/2){let k=clamp(s,1,5);x=cx-(cx-x)*k/scale;y=cy-(cy-y)*k/scale;scale=k;apply()}
  box.onpointerdown=e=>{points.set(e.pointerId,e);box.setPointerCapture(e.pointerId);if(points.size===1){start=e;drag=false}else drag=true};
  box.onpointermove=e=>{
   let a=points.get(e.pointerId);if(!a)return;let d=distance();points.set(e.pointerId,e);
   if(d){let [u,v]=points.values(),b=box.getBoundingClientRect();zoom(scale*distance()/d,(u.x+v.x)/2-b.left,(u.y+v.y)/2-b.top)}
   else if(drag||Math.hypot(e.x-start.x,e.y-start.y)>6){drag=true;x+=e.x-a.x;y+=e.y-a.y;apply()}
  };
  box.onpointercancel=e=>points.delete(e.pointerId);
  box.onpointerup=e=>{if(!points.delete(e.pointerId)||drag)return;let b=box.firstChild.getBoundingClientRect();tap((e.x-b.left)/b.width,(e.y-b.top)/b.height)};
  return {zoom:k=>zoom(scale*k),reset:()=>zoom(1),apply}
 }
 function set(key,g){
  const host=document.getElementById(key+'Pieces');if(!host)return;
  const last=views.get(key);if(last?.g===g&&g)return;
  last?.dispose();views.delete(key);
  if(!g){host.classList.remove('measure174');host.textContent='اعتمد الواجهة أولاً لعرض أبعادها.';return}
  const c=D.catalog(g),plan=current(),fold=host.closest('details'),N=g.levels.length,H=g.floorHeight||324;
  if(!c.list.length){host.textContent='لا توجد قطع قابلة للقياس';return}
  const title=i=>i===N?'السطح':['الأرضي','الأول','الثاني'][i]||'طابق '+i;
  const el=(tag,where=host,t='')=>{let e=document.createElement(tag);where.append(e);e.textContent=t;if(tag==='button')e.type='button';return e};
  const row=(p=host,cls='pcPick')=>{let e=el('div',p);e.className=cls;return e};
  const button=(p,t,fn)=>{let b=el('button',p,t);b.onclick=fn;return b};
  host.replaceChildren();host.classList.add('measure174');
  if(window.Dims230){try{const sheet=el('div');sheet.className='dims230';Dims230.mount(sheet,g);el('h3',host,'أبعاد القطع والتفاصيل الزخرفية')}catch(e){console.error(e)}}
  const pick=row(),floor=el('select',pick),item=el('select',pick);
  floor.setAttribute('aria-label','الطابق');item.setAttribute('aria-label','القطعة');
  floor.add(new Option('كل الطوابق','*'));
  for(let i=0;i<=N;i++)if(c.list.some(t=>t.spans.some(s=>s.i===i)))floor.add(new Option(title(i),i));
  let a=c.list.filter(t=>t.openings?.length||!t.base&&!t.datum.site).sort((u,v)=>(v.openings?.length||0)-(u.openings?.length||0)||v.h*v.w-u.h*u.w)[0]||c.list[0],list=[],usePhoto=!!forModel(g),diagram='',hit=[],height=0,dirty=true;
  const primary=el('label',host);
  const simple=el('input',primary);simple.type='checkbox';simple.style.width='auto';simple.checked=!!g.front178;
  primary.append(' الجدران والإطارات فقط');primary.hidden=!g.front178;
  simple.onchange=()=>filter(a.code);
  const mode=row(),explode=button(mode,'تفكيك القطعة',()=>{pull.value=+pull.value?0:86;draw()}),switcher=button(mode,'',()=>{usePhoto=!usePhoto;draw()});
  const strip=row(host,'pull174');el('small',strip,'اسحب لفصل القطعة عن الواجهة');const pull=el('input',strip);pull.type='range';pull.min=0;pull.max=100;pull.value=0;pull.setAttribute('aria-label','سحب القطعة خارج الواجهة');pull.oninput=()=>draw();
  const scene=row(host,'map174'),map=row(scene,'stage174'),iso=row(scene,'solid174');
  const nav=row(),prev=button(nav,'السابق',()=>choose(item.selectedIndex-1)),next=button(nav,'التالي',()=>choose(item.selectedIndex+1));
  const controls=touch(map,(u,v)=>{
   const x=u*600,y=v*height;
   const matches=hit.filter(b=>x>=b.x-3&&x<=b.x+b.w+3&&y>=b.y-3&&y<=b.y+b.h+3&&b.t.tiles.some(t=>{
    const k=b.w/b.t.w,j=b.h/b.t.h,px=b.x+(t.x-b.t.x)*k,py=b.y+b.h-(t.z+t.h-b.t.z)*j;
    return x>=px-3&&x<=px+t.w*k+3&&y>=py-3&&y<=py+t.h*j+3
   })).sort((l,r)=>l.w*l.h-r.w*r.h);
   if(matches.length){let i=matches.findIndex(b=>b.t===a);choose(list.indexOf(matches[(i+1)%matches.length].t))}
  });
  button(nav,'＋',()=>controls.zoom(1.45));button(nav,'−',()=>controls.zoom(1/1.45));button(nav,'١×',controls.reset);
  const wallPanel=row(host,'wall175'),note=el('small'),facts=row(host,'facts174'),details=el('details'),views2=row(details,'views174');
  details.prepend(Object.assign(document.createElement('summary'),{textContent:'المقطع الجانبي والمسقط العلوي'}));details.open=!g.front178;
  if(g.front178){
   for(const t of [strip,explode,iso])t.style.display='none';
   scene.style.display='block';map.style.width='100%'
  }
  const photos=row(),files=row(),msg=el('p');msg.setAttribute('role','status');
  const src=()=>floor.value==='0'?null:usePhoto&&forModel(g);
  function draw(force=false){
   dirty=true;if(fold&&!fold.open&&!force)return;
   try{
    const f=floor.value==='*'?-1:+floor.value,active={...a.datum,base:a.z-a.datum.z,start:a.datum.z,lo:a.z,hi:a.z+a.h,height:a.h},p=src(),hide=f===0||(!p&&a.name==='جدار'&&a.l===0);
    let m=p?null:local(g,plan,hide),lo=f<0?0:active.base,hi=f<0?c.top:f===N?Math.max(c.top,lo+75):lo+H;
    if(f>=0){lo=Math.min(lo,active.lo);hi=Math.max(hi,active.hi)}
    const dist=+pull.value/100,W=486-190*dist,k=Math.min(W/c.W,535/Math.max(1,hi-lo)),X=52+(W-k*c.W)/2,Y=54+(hi-lo)*k;
    height=Math.ceil(Y+99);const imageW=p?c.W*k/(p.bounds[2]-p.bounds[0]):m.w*k/m.k,imageH=p?c.top*k/(p.bounds[3]-p.bounds[1]):m.h*k/m.k;
    const left=p?X-p.bounds[0]*imageW:X-m.x*k/m.k,top=p?Y+lo*k-p.bounds[3]*imageH:Y+lo*k-m.y*k/m.k;
    const pos=t=>{let v=p?.pieces?.[t.code];return v?{t,x:left+v[0]*imageW,y:top+v[1]*imageH,w:(v[2]-v[0])*imageW,h:(v[3]-v[1])*imageH}:{t,x:X+t.x*k,y:Y-(t.z+t.h-lo)*k,w:Math.max(1,t.w*k),h:Math.max(1,t.h*k)}};
    hit=list.map(pos);const b=pos(a),u=clamp(b.y,54,Y),v=clamp(b.y+b.h,54,Y),center=(u+v)/2;
    let body=rect(0,0,600,height,'#f8f8f4')+'<svg x="'+X+'" y="54" width="'+c.W*k+'" height="'+(Y-54)+'" overflow="hidden"><image href="'+(p?p.src:m.src)+'" x="'+(left-X)+'" y="'+(top-54)+'" width="'+imageW+'" height="'+imageH+'" preserveAspectRatio="none"/>'+D.shape(a,false,b.x-X,b.y-54,b.w,b.h,'#fc9d3866','#b24e08')+'</svg>';
    const right=X+c.W*k;
    for(let j=0;j<=N;j++){
     const z=j*H;if(z<lo||z>hi)continue;let y=Y-(z-lo)*k;
     body+=line(X-7,y,right+8,y,'#007c77','10 5')+tag(25,y+6,z,23,'#006b63')
    }
    for(const s of [active]){
     const t=u,B=v,x=right+14;
     body+=line(x,t,x,B)+line(x-6,t,x+6,t)+line(x-6,B,x+6,B)+tag(x+20,(t+B)/2+7,n(s.height),23)
    }
    let start=X+(a.x-active.x)*k,end=b.x;
    const dimY=Y+24;
    if(Math.abs(start-end)>17)for(let [at,sign] of [[start,Math.sign(end-start)],[end,Math.sign(start-end)]])body+='<path fill="#af5119" d="M'+at+' '+dimY+'l'+(sign*10)+' -6v12Z"/>';
    const baseY=Y-(active.base-lo)*k;
    if(Math.abs(active.start*k)>14){
     const x=clamp(end-18,X+8,right-8),bottom=v;
     body+=line(x,baseY,x,bottom,'#af5119')+line(x-7,baseY,x+7,baseY,'#af5119')+line(x-7,bottom,x+7,bottom,'#af5119')+tag(clamp(x,85,right-35),(baseY+bottom)/2+6,n(active.start),23,'#af5119')
    }
    body+=line(start,dimY,end,dimY,'#af5119')+line(start,dimY-8,start,dimY+8,'#af5119')+line(end,dimY-8,end,dimY+8,'#af5119')+line(end,v,end,dimY,'#af5119','4 4')+tag(clamp((start+end)/2,60,right),dimY+23,n(active.x),25,'#a54712');
    body+=tag(300,30,a.code+'   ·   '+n(a.w)+' × '+n(a.h)+'   سم',29)+tag(300,height-15,active.fromLand?'البداية من يسار الأرض':active.site?'البداية من حد الأرض':'البداية من يسار الجدار',20);
    if(dist){
     let x=600-110*dist,y=(Y+54)/2,scale=Math.min(.65*dist,(Y-55)/220);
     for(const [j,t] of [[u,-78],[v,78]])body+=line(b.x+b.w,j,x-42*scale,y+t*scale,'#be651f','6 6');
     body+='<g transform="translate('+x+' '+y+') scale('+scale+') translate(-152 -153)">'+D.iso167(a,true)+'</g>'+tag(x,y+105*scale+16,a.code,22)
    }else if(a.openings?.length){
     body+=D.openings175(a,b.x,b.y,b.w,b.h,21)
    }else if(a.runs?.length){
     const t=a.tiles.reduce((u,v)=>v.w*v.h>u.w*u.h?v:u);
     const cx=b.x+(t.x+t.w/2-a.x)*b.w/a.w,cy=b.y+b.h-(t.z+t.h/2-a.z)*b.h/a.h;
     body+='<g transform="translate('+cx+' '+cy+') rotate('+(t.h>t.w?-90:0)+')">'+tag(0,6,n(a.w)+' × '+n(a.h),19)+'</g>'
    }else{
     const label=n(a.w)+' × '+n(a.h);
     if(v-u>145&&b.w<115)body+='<g transform="translate('+clamp(b.x+b.w/2,65,515)+' '+center+') rotate(-90)">'+tag(0,7,label,27)+'</g>';
     else body+=tag(clamp(b.x+b.w/2,125,460),center+6,label,27)
    }
    map.innerHTML=svg(600,height,body);controls.apply();
    const r={...a,datum:active};
    wallPanel.hidden=!a.detail;
    wallPanel.innerHTML=wallPanel.hidden?'':svg(530,572+a.openings.length*32,D.wall175(a));
    const info=tag(152,350,(active.out<0?'تراجع ':'بروز ')+n(Math.abs(active.out))+' سم',19);
    iso.innerHTML=svg(304,368,D.iso167(a)+info);
    views2.innerHTML=svg(416,292,D.section(r))+svg(530,350,D.view(r,true));
    facts.replaceChildren();
    const chip=el('div',facts);chip.className='one175';
    el('strong',chip,(a.name==='جدار'?'جدار '+a.room:a.name)+' • '+a.code+'   |   '+n(a.w)+' × '+n(a.h)+' سم');
    el('span',chip,'البداية '+n(active.x)+(active.fromLand?' سم من يسار الأرض، ':' سم من يسار الجدار، ')+n(active.z)+' سم عن '+(active.slab?'سطح الصبّة':'الأرضية')+' • '+active.name);
    switcher.hidden=!forModel(g)||hide;switcher.textContent=p?'الرندر المحلي':'عرض Gemini';
    explode.textContent=dist?'إرجاع القطعة':'تفكيك القطعة';
    note.textContent=(hide?'رندر محلي بلا سياج. ':p?'صورة Gemini المعايرة. ':'رندر محلي. ')+'الأبعاد كلية بالسم. الخطوط المتقطعة مناسيب الصبّات من الأرضي. العمق المعروض هو الأكبر على الوجه. كبّر بإصبعين واسحب للتحريك.';
    const sheetHeight=a.detail?Math.max(1000,990+34*a.openings.length):850;
    diagram=svg(1300,sheetHeight,rect(0,0,1300,sheetHeight,'white')+'<g transform="translate(10 25)">'+body+'</g><g transform="translate(618 20)">'+D.iso167(a)+info+'</g><g transform="translate(910 60) scale(.91)">'+D.section(r)+'</g><g transform="translate(695 405)">'+(a.detail?D.wall175(a):D.view(r,true))+'</g>'+tag(310,755,active.name+'   •   '+n(a.w)+' × '+n(a.h)+' × '+n(a.d),22));
    if(g.front178){
     el('strong',chip,D.description178(a));
     note.textContent='القياسات بالسم • الخطوط المتقطعة لمناسيب الصبّات. اضغط على الشكل لاختياره.';
     diagram=svg(1230,sheetHeight,rect(0,0,1230,sheetHeight,'white')+'<g transform="translate(10 25)">'+body+'</g><g transform="translate(645 60)">'+D.wall175(a)+'</g>'+tag(615,sheetHeight-55,D.description178(a),24))
    }
    msg.textContent='';dirty=false;latest=key
   }catch(e){msg.textContent='تعذّر عرض القياسات. '+e.message;console.error(e)}
  }
  function choose(i){if(!list[i])return;a=list[i];item.selectedIndex=i;prev.disabled=!i;next.disabled=i===list.length-1;draw()}
  function filter(code){
   list=c.list.filter(t=>floor.value==='*'||(!(+floor.value===0&&t.datum.site)&&t.spans.some(s=>s.i===+floor.value)));
   if(simple.checked){
    const main=list.filter(t=>t.source178.core178||t.name==='جدار');
    if(main.length)list=main;else simple.checked=false
   }
   item.replaceChildren(...list.map(t=>new Option(t.code+' · '+t.name+' · من الشارع '+n(t.y)+' سم '+(t.room?' '+t.room:''),t.code)));
   controls.reset();choose(Math.max(0,list.findIndex(t=>t.code===code)))
  }
  item.onchange=()=>choose(item.selectedIndex);floor.onchange=()=>filter(a.code);
  button(files,'حفظ SVG',()=>exportFile(new Blob([diagram],{type:'image/svg+xml'}),'Dar-'+a.code+'.svg'));
  button(files,'حفظ PNG',async()=>{try{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(diagram);await im.decode();const cv=document.createElement('canvas');cv.width=2600;cv.height=im.height*2;cv.getContext('2d').drawImage(im,0,0,2600,1700);await exportFile(await new Promise(ok=>cv.toBlob(ok)),'Dar-'+a.code+'.png')}catch(e){msg.textContent=e.message}});
  const pdf=button(files,'PDF القطع',async()=>{try{pdf.disabled=true;await window.exportPieces166(g,diagram)}catch(e){msg.textContent=e.message}finally{pdf.disabled=false}});
  function update(){
   usePhoto=!!forModel(g);photos.replaceChildren();button(photos,usePhoto?'استبدال Gemini':'رفع ريندر Gemini',()=>DarProjectUI156.pick(key));
   if(usePhoto){button(photos,'ضبط الحدود',()=>DarProjectUI156.align());button(photos,'ضبط القطعة',()=>DarProjectUI156.align(a.code));button(photos,'إزالة الصورة',()=>DarProjectUI156.removePhoto())}
   filter(a.code)
  }
  const open=()=>{if(dirty)draw()};fold?.addEventListener('toggle',open);
  views.set(key,{update,g,dispose:()=>fold?.removeEventListener('toggle',open),cover:()=>{if(dirty)draw(true);return diagram}});update()
 }
 return {set,attach,forModel,cover:g=>[views.get(latest),...views.values()].find(v=>v&&JSON.stringify(v.g)===JSON.stringify(g))?.cover(),clear:()=>['modern159','attached','old','project'].forEach(k=>set(k,null))}
})();

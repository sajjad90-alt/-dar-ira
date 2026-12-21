'use strict';
const E=HouseEngine,$=id=>document.getElementById(id),m=n=>(n/100).toFixed(2),area=r=>(HouseOrthogonal.area(r)/10000).toFixed(2),esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let state={config:null,plans:[],index:0},history=[],view={z:1,x:0,y:0},activePointers=new Map();const current=()=>state.plans[state.index];
let activeLevel=0,lastBuilding=null;const shown=()=>activeLevel?current()?.levels?.[activeLevel-1]||current():current();
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(notify.t);notify.t=setTimeout(()=>$('toast').classList.remove('show'),3200);}
function fillBeds(force=false){let w=Number($('width').value),prior=+$('beds').value,max=Math.max(w<=7.5?2:8,prior),def=w<=7.5?1:w<11?2:3;$('beds').innerHTML=Array.from({length:max+1},(_,i)=>`<option value="${i}">${i===0?"0 — النوم في الأعلى":i}</option>`).join('');$('beds').value=force||prior>max?def:prior;}
function config(){return {width:Math.round(+$('width').value*100),length:Math.round(+$('length').value*100),outer:25,inner:+$('inner').value,beds:+$('beds').value,compact:$('program').value==='compact',floors:+$('floors').value,garage:$('garage').value==='yes',stair:$('stair').value,balcony:+$('balcony').value,structure:$('structure').value,stairType:$('stairType').value};}
function updateSummary(){let c=config(),l=E.limits(c);if(E.frontage.mode(c.width)){
 const detail=E.frontage.description(c.width);
 $('landSummary').textContent='مساحة الأرض '+(c.width*c.length/10000).toFixed(2)+' م² • '+detail;
 return
}
$('landSummary').textContent=c.compact?`النمط المدمج: استقبال منفصل أو مشترك مع الهول؛ لا كراج ولا صحيات ضيوف مستقلة. مساحة الأرض ${(c.width*c.length/10000).toFixed(2)} م²`:`مساحة الأرض: ${(c.width*c.length/10000).toFixed(2)} م² | الاستقبال الأدنى: ${m(l.rw)} × ${m(l.rl)} م | المطبخ: 2 م فأكثر`;}
function fill(c){$('width').value=c.width/100;$('length').value=c.length/100;$('outer').value=25;$('inner').value=c.inner;fillBeds();if(![...$('beds').options].some(o=>+o.value===c.beds)){let o=document.createElement('option');o.value=c.beds;o.textContent=c.beds;$('beds').append(o);}$('beds').value=c.beds;$('program').value=c.compact?'compact':'normal';$('floors').value=c.floors;$('stair').value=c.stair||'مؤخرة';$('stair').disabled=c.floors===1;$('upperFields').hidden=c.floors===1;$('balcony').value=c.balcony??75;$('structure').value=c.structure||'masonry';$('stairType').value=c.stairType||'auto';$('garage').value=c.garage?'yes':'no';updateSummary();}
$('width').addEventListener('input',updateSummary);$('width').addEventListener('change',()=>{fillBeds(true);updateSummary()});$('length').addEventListener('input',updateSummary);$('program').onchange=()=>{if($('program').value==='compact'){$('garage').value='no';$('beds').value=Number($('width').value)-2*Number($('outer').value)/100<6.25?'0':'1';if(+$('beds').value===0&&+$('floors').value===1){$('floors').value=2;$('floors').dispatchEvent(new Event('change'));}}updateSummary();};$('floors').addEventListener('change',()=>{$('stair').disabled=+$('floors').value===1;$('upperFields').hidden=+$('floors').value===1});fillBeds(true);updateSummary();
const presets=[[500,2000,1,false],[600,2500,1,false],[750,2000,1,true],[1000,2000,2,true],[1100,2000,3,true],[1200,1200,1,false],[1250,1200,1,false],[1200,2500,3,true],[1250,2000,3,true],[1300,2000,3,true]];for(const [width,length,beds,garage] of presets){let b=document.createElement('button');b.type='button';b.textContent=`${width/100}×${length/100}`;b.onclick=()=>{fill({...E.defaults,width,length,beds,garage,floors:length===1200?2:1});run(config());};$('quick').append(b);}
let previous187=null;
function focusPlan187(){
 resetView();render();
 if(window.go177&&window.tab177!=='plan')go177('plan');
 requestAnimationFrame(()=>$('viewport').scrollIntoView({block:'center'}));
}
function showAdvisor(c){
 let box=$('advisor');
 if(!box){box=document.createElement('div');box.id='advisor';box.className='bench177';$('errors').before(box)}
 box.replaceChildren();box.hidden=false;
 const previous=previous187,iraqi=window.iraqiDesignMode;
 const add=(caption,action,css='hot')=>{
  const b=document.createElement('button');b.type='button';b.textContent=caption;b.className=css;
  b.onclick=action;box.append(b);
 };
 const sg=window.DarAdvisor?.suggest(c,E)||[];
 if(sg.length){
  const title=document.createElement('h3');
  title.textContent='بدائل متاحة لنفس الأرض';box.append(title);
  const tip=document.createElement('p');
  tip.textContent=(window.iraqiDesignMode?'جرّبنا هذه البدائل بالمحرك الاعتيادي. ':'')+'اختيار البديل يطبّق التغييرات المذكورة ويفتح المخطط.';
  box.append(tip);
  for(const item of sg){
   const plans=item.candidates;
   add('فتح البديل • '+item.text,()=>{
    if(previous)history.push(previous);
    state=E.entrances.initial(plans);fill(state.config);focusPlan187();
   });
  }
 }
 add('تعديل متطلبات التصميم',()=>go177(iraqi?'iraqi':c.compact?'compact':'normal'),'edit187');
 if(previous){
  const cfg=previous.config;
  add('استرجاع آخر مخطط ناجح • '+m(cfg.width)+' × '+m(cfg.length)+' م',()=>{
   state=previous;fill(state.config);focusPlan187();
  },'restore187');
 }
}
function run(c,keep=false){if($('advisor'))$('advisor').hidden=true;const r=window.iraqiDesignMode&&window.rank177&&$('rank177').checked?rank177(c):window.iraqiDesignMode?Iraqi166.generate(c,$('iraqPriority').value,$('iraqSide').value):E.generate(c);$('result').hidden=false;if(!r.plans.length){if(keep){say('لم أطبّق التعديل: '+r.errors.join('؛ ')+' حاول تعديل المقاس أو عدد الغرف أو إلغاء الكراج.');return false;}if(current())previous187=state;
 $('valid').hidden=true;$('errors').hidden=false;$('errors').className='err';
 $('drawing').replaceChildren();$('tabs').replaceChildren();
 $('resultSubtitle').textContent='لم نجد مخططاً يطابق كل المتطلبات لأرض '+m(c.width)+' × '+m(c.length)+' م';
 $('errors').innerHTML='<b>سبب عدم توليد المخطط المطلوب</b><p>'+[...new Set(r.errors)].map(esc).join('<br>')+'</p>';
 state={config:c,plans:[],index:0};
 showAdvisor(c);window.dispatchEvent(new Event('dar-plan-changed'));return false;}if(state.plans.length)history.push(state);state=E.entrances.initial(r.plans);resetView();render();return true;}
$('form').onsubmit=e=>{e.preventDefault();run(config());};
const colors={rec:'#ead4b4',kit:'#c7dde8',hall:'#f3e7ce',bath:'#b7dce2',guest:'#b7dce2',bed:'#dfd3e6',court:'#a8d1aa',front:'#e2ebd8',garage:'#d5dfe0',access:'#e4e9e2',pass:'#e4e3de',terrace:'#d9e6e2'};
function svg(p,dims=true){const W=p.config.width,L=p.config.length,margin=95,top=110,bot=90,fs=Math.max(21,Math.min(32,W/26));let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-margin} ${-top} ${W+margin*2} ${L+top+bot}" role="img" aria-label="مخطط دار العراق" font-family="Tahoma, Arial, sans-serif"><rect x="${-margin}" y="${-top}" width="${W+margin*2}" height="${L+top+bot}" fill="#fff"/><defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.4" fill="#689e76"/></pattern><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#465b66"/></marker></defs><rect x="0" y="0" width="${W}" height="${L}" fill="#263a44"/>`;
for(const r of p.rooms){for(let t of HouseOrthogonal.tiles(r)){s+=`<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="${colors[r.kind]||'#fff'}" shape-rendering="crispEdges"/>`;if(r.kind==='court')s+=`<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="url(#dots)"/>`;}if(r.kind==='garage'&&!r.tiles&&r.w>=185&&r.h>=450){let x=r.x+(r.w-185)/2,y=r.y+Math.max(15,(r.h-450)/2);s+=`<rect x="${x}" y="${y}" width="185" height="450" rx="39" fill="#96a9b1" stroke="#657d87" stroke-width="4"/><rect x="${x+15}" y="${y+65}" width="155" height="78" rx="12" fill="#d2e0e4"/><rect x="${x+15}" y="${y+325}" width="155" height="56" rx="10" fill="#d2e0e4"/>`;}}
if(typeof HouseFacadeDetails!=="undefined")s+=HouseFacadeDetails.planFence(p);
for(const z of p.openings){let x=z.axis==='v'?z.at:z.start,y=z.axis==='v'?z.start:z.at,w=z.axis==='v'?z.gap:z.size,h=z.axis==='v'?z.size:z.gap;s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;if(z.kind==='window'){s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8ed4ed" stroke="#078bbd" stroke-width="3"/><path d="${z.axis==='v'?`M${x+w/2} ${y}v${h}`:`M${x} ${y+h/2}h${w}`}" stroke="#078bbd" stroke-width="2"/>`;}else if(z.facadeType==='sliding'){s+=`<path d="${z.axis==='v'?`M${x+w*.35} ${y}v${h*.65} M${x+w*.65} ${y+h*.35}v${h*.65}`:`M${x} ${y+h*.35}h${w*.65} M${x+w*.35} ${y+h*.65}h${w*.65}`}" stroke="#078bbd" stroke-width="3" fill="none"/>`;}else if(z.balconyAccess&&z.facadeType==='sliding'&&z.axis==='h'){
 s+='<path d="M'+x+' '+(y+h*.34)+'h'+w*.58+' M'+(x+w*.42)+' '+(y+h*.68)+'h'+w*.58+'" stroke="#805032" stroke-width="5" fill="none"/>';
}else{let a=p.rooms.find(r=>r.id===z.a),b=p.rooms.find(r=>r.id===z.b),ind=r=>!['front','court','garage','access'].includes(r.kind),r=b.kind==='court'||a.kind==='rec'&&b.kind==='hall'? (b.kind==='court'?b:a):ind(b)?b:a;let sign=HouseOrthogonal.faces(r,z.axis==='v'?'x':'y').some(t=>t.sign===0&&t.at===z.at+z.gap&&t.lo<=z.start&&t.hi>=z.start+z.size)?1:-1,n=z.size,ax=z.axis==='v'?(sign>0?x+w:x):x,ay=z.axis==='v'?y:(sign>0?y+h:y);let high=(z.hi-z.start-z.size)<(z.start-z.lo),dir=high?-1:1;if(high){if(z.axis==='v')ay+=n;else ax+=n;}let d=z.axis==='v'?`M${ax} ${ay}l${sign*n} 0 A${n} ${n} 0 0 ${sign*dir>0?1:0} ${ax} ${ay+dir*n}`:`M${ax} ${ay}l0 ${sign*n} A${n} ${n} 0 0 ${sign*dir>0?0:1} ${ax+dir*n} ${ay}`;s+=`<path d="${d}" fill="none" stroke="${z.courtGlazed183?'#078bbd':'#9a652c'}" stroke-width="3"/>`;}}
for(const r of p.rooms){if(['access','front'].includes(r.kind)&&Math.min(r.w,r.h)<70)continue;let narrow=r.w<180&&r.h>r.w, label=r.customName?r.name:r.kind==='bath'?'صحيات داخلية':r.kind==='guest'?'صحيات ضيوف':r.name;let f=Math.min(fs,Math.max(15,(narrow?r.h:r.w)/(Math.max(label.length,8)*.60)));if(r.kind==='garage'){let y=r.y+26;s+=`<text x="${r.x+r.w/2}" y="${y}" font-size="${f}" text-anchor="middle" fill="#253740">${esc(label)} ${m(r.w)}×${m(r.h)}</text>`;continue;}let t=HouseOrthogonal.tiles(r).slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0],cx=t.x+t.w/2,cy=t.y+t.h/2;
 // Keep text in a clear part of the room, away from the door swing and stairs.
 if(r.kind==='front'&&p.balconies?.some(b=>HouseOrthogonal.over(r,b)))continue;
 if(r.id==='entry'&&p.openings.some(z=>z.a==='hall'&&z.b==='entry')){
  narrow=false;f=Math.min(f,18)
 }else if(r.id==='entry'&&!p.level){cy+=Math.min(50,Math.max(0,(r.h-130)/2));f=Math.min(f,22)}
 if(r.kind==='bath'&&r.w<160&&r.h>=140){
  const d=p.openings.find(o=>o.kind==='door'&&o.axis==='v'&&[o.a,o.b].includes(r.id));
  if(!d&&r.h>=215){cy+=40;f=Math.min(f,20)}
  if(d){cx=r.x+(d.at<r.x?r.w-(r.w-d.size)/2:(r.w-d.size)/2);narrow=true;f=Math.min(f,19)}
 }
 if(r.kind==='bath'&&r.w>=160&&r.h>=145){cy+=r.h*.21;f=Math.min(f,22)}
 if(r.kind==='guest'||r.kind==='court'){
  f=Math.min(f,Math.max(13,Math.min(r.w,r.h)*.16));
  const z=p.openings.find(d=>d.kind==='door'&&[d.a,d.b].includes(r.id));
  if(z&&z.axis==='h'&&r.h>=130){cy+=z.at<r.y?31:-31;narrow=false}
  if(z&&z.axis==='v'&&r.kind==='court'&&r.h<=100&&r.w>=135){
   cx=r.x+(z.at<r.x?r.w-(r.w-z.size)/2:(r.w-z.size)/2);narrow=true;f=15
  }
  if(z&&z.axis==='v'&&r.h>=115){
   if(r.kind==='court'){narrow=false;cy=z.start-r.y<r.h-(z.start-r.y)-z.size?r.y+r.h-19:r.y+21;f=Math.min(f,15)}
   else{cx+=z.at<r.x?r.w*.22:-r.w*.22;narrow=true}
  }
 }
 if(r.id==='foyer186'&&r.h<210){
  narrow=false;f=Math.min(19,r.w/6);cy=r.y+r.h-31;
 }
 if(p.stair&&r.kind===(p.stair.host||'hall')){
  const usable=HouseOrthogonal.tiles(r).flatMap(tile=>HouseOrthogonal.subtract(tile,p.stair))
    .sort((a,b)=>b.w*b.h-a.w*a.h)[0];
  if(usable){cx=usable.x+usable.w/2;cy=usable.y+usable.h/2}
 }
 s+=`<g transform="translate(${cx} ${cy}) ${narrow?'rotate(-90)':''}" text-anchor="middle" fill="#263a44" font-size="${f}"><text y="${-f*.2}" font-weight="600">${esc(label)}</text>${dims?`<text y="${f*.9}" direction="ltr" font-size="${f*.83}">${r.tiles?area(r)+' m²':m(r.w)+' × '+m(r.h)}</text>`:''}</g>`;
if(dims&&r.tiles){for(let k of ['x','y'])for(let t of HouseOrthogonal.faces(r,k)){let x=k==='x'?t.at+(t.sign?-12:12):(t.lo+t.hi)/2,y=k==='x'?(t.lo+t.hi)/2:t.at+(t.sign?-12:18);if(p.stair&&r.kind===(p.stair.host||'hall')&&x>=p.stair.x-12&&x<=p.stair.x+p.stair.w+12&&y>=p.stair.y-12&&y<=p.stair.y+p.stair.h+12){
  if(k==='y')x=(t.lo+p.stair.x)/2<=t.lo+26?(p.stair.x+p.stair.w+t.hi)/2:(t.lo+p.stair.x)/2;
  else y=(t.lo+p.stair.y)/2;
 }if(t.hi-t.lo>=28)s+=`<text x="${x}" y="${y}" font-size="16" text-anchor="middle" fill="#465b66" paint-order="stroke" stroke="#fff" stroke-opacity=".75" stroke-width="3" ${k==='x'?`transform="rotate(-90 ${x} ${y})"`:''}>${m(t.hi-t.lo)}</text>`;}}if(dims&&!r.tiles&&!['front','access','court','garage','pass'].includes(r.kind)&&r.w>=200&&r.h>=200){let yy=r.y+r.h-15,xx=r.x+13;s+=`<g stroke="#63727b" stroke-width="1.3" opacity=".68"><path d="M${r.x+12} ${yy}H${r.x+r.w-12}" marker-start="url(#ar)" marker-end="url(#ar)"/><path d="M${xx} ${r.y+12}V${r.y+r.h-12}" marker-start="url(#ar)" marker-end="url(#ar)"/></g>`;}}
for(let b of p.balconies||[])s+=`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="#c8d9d7" stroke="#527a80" stroke-width="3"/><text x="${b.x+b.w/2}" y="${b.y+b.h/2}" font-size="18" text-anchor="middle"><tspan direction="ltr">${b.w} × ${b.h}</tspan> سم</text>`;if(dims)for(const o of p.openings.filter(o=>o.axis==='h'&&o.kind==='window'&&o.size>=65&&o.height&&p.rooms.some(r=>[o.a,o.b].includes(r.id)&&['front','garage','access','terrace'].includes(r.kind)))){
 const fs=Math.min(18,Math.floor(o.size/5.5));
 s+='<text data-size181="window" direction="ltr" text-anchor="middle" font-size="'+fs+'" font-weight="bold" x="'+(o.start+o.size/2)+'" y="'+(o.at+o.gap/2+fs*.34)+'" fill="#103646" stroke="#ecffff" stroke-width="3" paint-order="stroke">'+o.size+' × '+o.height+'</text>'
}
s+=HouseFloors.svg(p);s+=`<g stroke="#465b66" stroke-width="2" fill="none"><path d="M0 -42H${W}" marker-start="url(#ar)" marker-end="url(#ar)"/><path d="M0 -56V-8 M${W} -56V-8 M-45 0V${L}"/><path d="M-45 0V${L}" marker-start="url(#ar)" marker-end="url(#ar)"/><path d="M-56 0H-5 M-56 ${L}H-5"/></g><g fill="#253740" font-size="${fs}" text-anchor="middle"><text x="${W/2}" y="-84">الشارع • ${['الأرضي','الأول','الثاني'][p.level||0]}</text><text x="${W/2}" y="-49" direction="ltr">${m(W)} m</text><text transform="translate(-58 ${L/2}) rotate(-90)" direction="ltr">${m(L)} m</text><text x="${W/2}" y="${L+39}" font-size="${fs*.75}">${p.free?'تعديل حر | غير تنفيذي — راجع التحذيرات':'دار العراق | مخطط أولي غير تنفيذي'}</text><text x="${W/2}" y="${L+65}" font-size="${fs*.65}">الجدران الخارجية ${p.config.outer} سم • الداخلية ${p.config.inner} سم</text></g></svg>`;return s;}
function render(){let building=current();
 if(building){
  previous187=null;
  if($('advisor')){$('advisor').hidden=true;$('advisor').replaceChildren()}
 }window.iraqExplain?.(building);if(!building)return;if(lastBuilding!==building){activeLevel=0;lastBuilding=building;}let p=shown();let ft=$('floorTabs');ft.hidden=!building.levels?.length;ft.replaceChildren();if(building.levels?.length){[building,...building.levels].forEach((f,i)=>{let b=document.createElement('button');b.textContent=['الأرضي','الأول','الثاني'][i];b.className=i===activeLevel?'active':'';b.onclick=()=>{activeLevel=i;resetView();render();};ft.append(b);});}$('stairSummary').hidden=!p.stair;if(p.stair){let q=p.stair;$('stairSummary').textContent=`درج ${q.host==='kit'?'المطبخ':'الهول'} ${q.width} سم • نائمة ${q.type==='spiral'?q.walkTread.toFixed(1)+' على خط السير (بداية مستقيمة ثم التفاف)':q.tread} سم • قائمة ${q.rise.toFixed(2)} سم • ${q.rises} قائمة • ارتفاع الطابق ${q.height} سم • ${q.type==='l'?'مساحة القلبتين والبسطة':'المساحة المحجوزة'} ${((q.type==='l'?HouseFloors.parts(q).reduce((a,t)=>a+t.w*t.h,0):q.w*q.h)/10000).toFixed(2)} م²${q.type==='spiral'?` • ${q.leadSteps} نائمات مستقيمة + ${q.curveSteps} منحنية`:q.type==='straight'?'':` • ${q.firstRises}+${q.secondRises} باية`}`;}$('valid').hidden=false;$('errors').hidden=true;$('resultSubtitle').textContent=p.free?`مخطط حر غير تنفيذي • ${(p.validation.advisory?.length??p.validation.checks.filter(c=>!c.ok).length)} تحذيرات • ${m(p.config.width)} × ${m(p.config.length)} م`:`${state.plans.length} بدائل اجتازت الفحوص المبرمجة • ${m(p.config.width)} × ${m(p.config.length)} م`;$('tabs').innerHTML='';state.plans.forEach((plan,i)=>{let b=document.createElement('button');b.textContent=`المقترح ${i+1}`;b.className=i===state.index?'active':'';b.onclick=()=>{state={...state,index:i};resetView();render();};$('tabs').append(b);});$('drawing').innerHTML=svg(p,$('dims').checked);$('areas').innerHTML=(p.stair&&p.rooms.some(r=>r.kind===(p.stair.host||'hall'))?`<p>حيّز الدرج في ${p.stair.host==='kit'?'المطبخ':'الهول'} ${(p.stair.w*p.stair.h/10000).toFixed(2)} م² • المساحة المتبقية خارجه ${((HouseOrthogonal.area(p.rooms.find(r=>r.kind===(p.stair.host||'hall')))-p.stair.w*p.stair.h)/10000).toFixed(2)} م²</p>`:'')+'<table><thead><tr><th>الفراغ</th><th>العرض × الطول (م)</th><th>م²</th></tr></thead><tbody>'+p.rooms.filter(r=>!['front','access'].includes(r.kind)).map(r=>`<tr><td>${esc(r.name)}</td><td dir="ltr">${r.tiles?m(r.w)+' × '+m(r.h)+' (حدود كلية)':m(r.w)+' × '+m(r.h)}</td><td>${area(r)}</td></tr>`).join('')+`<tr><td>جميع الفراغات الخارجية والداخلية</td><td></td><td>${(p.validation.space/10000).toFixed(2)}</td></tr><tr><td>المتبقي (جدران وفراغات غير مصنفة)</td><td></td><td>${(p.validation.wall/10000).toFixed(2)}</td></tr><tr><td><b>مساحة الأرض</b></td><td></td><td><b>${(p.config.width*p.config.length/10000).toFixed(2)}</b></td></tr></tbody></table>`;$('checks').innerHTML=p.validation.checks.map(x=>`<p>${x.ok?'✓':'✕'} ${esc(x.msg)}</p>`).join('');$('notes').innerHTML=p.notes.map(x=>`<p>• ${esc(x)}</p>`).join('');$('undo').disabled=!history.length;window.dispatchEvent(new Event('dar-plan-changed'));}
function applyView(){$('drawing').style.transform=`translate(${view.x}px,${view.y}px) scale(${view.z})`;}
function resetView(){view={z:1,x:0,y:0};applyView();}function zoom(f){view.z=Math.max(1,Math.min(7,view.z*f));if(view.z===1)view.x=view.y=0;applyView();}$('zoomIn').onclick=()=>zoom(1.25);$('zoomOut').onclick=()=>zoom(.8);$('resetZoom').onclick=resetView;$('dims').onchange=()=>render();let vp=$('viewport');vp.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.12:.89)};vp.onpointerdown=e=>{vp.setPointerCapture(e.pointerId);activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});};vp.onpointermove=e=>{if(!activePointers.has(e.pointerId))return;let prev=activePointers.get(e.pointerId);if(activePointers.size===2){let other=[...activePointers].find(([id])=>id!==e.pointerId)[1];let d0=Math.hypot(prev.x-other.x,prev.y-other.y),d1=Math.hypot(e.clientX-other.x,e.clientY-other.y);if(d0>5)zoom(d1/d0);}else if(view.z>1){view.x+=e.clientX-prev.x;view.y+=e.clientY-prev.y;applyView();}activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});};vp.onpointerup=vp.onpointercancel=e=>activePointers.delete(e.pointerId);
$('undo').onclick=()=>{if(history.length){state=history.pop();fill(state.config);resetView();render();notify('تم التراجع');}};
function say(s){let el=$('editStatus');if(el)el.textContent=s;notify(s);}
function commitSmart(p){history.push(state);state={config:p.config,plans:[p],index:0};fill(p.config);resetView();render();notify('تم تحديث المخطط والواجهات والنموذج الثلاثي');}
const storeKey='iraqi-house-projects-v02';function readStore(){try{return JSON.parse(localStorage.getItem(storeKey)||'[]')}catch{return []}}function writeStore(a){localStorage.setItem(storeKey,JSON.stringify(a));}function showProjects(){let list=$('projectList');list.innerHTML='';for(const p of readStore()){let d=document.createElement('div');d.className='project';let s=document.createElement('span');s.textContent=p.name;let b=document.createElement('button');b.textContent='فتح';b.onclick=()=>{fill(p.config);if(p.plan){try{const restoreFacade=q=>{if(p.facade&&window.DarParamFacade)DarParamFacade.restoreState(HouseFacadeDetails.model(q),p.facade);};if(p.plan.wall168&&!p.plan.manualOrthogonal){let q=JSON.parse(JSON.stringify(p.plan));restoreFacade(q);commitSmart(q);$('projects').close();return;}if(p.plan.manualOrthogonal){let q=HouseWallEdit.finishManual(JSON.parse(JSON.stringify(p.plan)));if(!q.validation.ok)throw Error(q.validation.errors.join('؛ '));restoreFacade(q);commitSmart(q);$('projects').close();return;}if(p.plan.config.floors>1){let q=HouseFloors.attach({...p.plan,config:{...p.plan.config,floors:1},levels:undefined,stair:undefined},p.plan.config.floors);if(!q||!E.validate(q).ok)throw Error('تعذر التحقق من المشروع متعدد الطوابق');restoreFacade(q);commitSmart(q);$('projects').close();return;}let q=FreeEdit.normalize(p.plan);if(q.validation.checks.some(x=>!x.ok&&/منور|مناور/.test(x.msg))){if(!confirm('المشروع محفوظ بإصدار سابق ومناوره تخالف الضوابط الحالية. هل تريد توليد بدائل جديدة بنفس بيانات الأرض؟ النسخة المحفوظة لا تتغير.'))return;if(run(p.config))$('projects').close();return;}restoreFacade(q);commitFree(q);$('projects').close();}catch(e){notify(e.message);}return;}if(run(p.config)){state={...state,index:Math.min(p.index||0,state.plans.length-1)};render();$('projects').close();}};let del=document.createElement('button');del.textContent='حذف';del.onclick=()=>{writeStore(readStore().filter(x=>x.id!==p.id));showProjects();};d.append(s,b,del);list.append(d);}if(!list.children.length)list.textContent='لا توجد مشاريع محفوظة.';}
$('savedBtn').onclick=()=>{showProjects();$('projects').showModal();};$('closeProjects').onclick=()=>$('projects').close();$('save').onclick=()=>{let p=current();if(!p)return;try{let name=prompt('اسم المشروع',`بيت ${m(p.config.width)} × ${m(p.config.length)}`);if(!name)return;writeStore([...readStore(),{id:Date.now(),name,config:state.config,index:state.index,plan:p,facade:window.DarParamFacade?.exportState?.()||null}]);notify('تم الحفظ على هذا الجهاز');}catch(e){notify('تعذر الحفظ: '+e.message);}};
function base64(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s);}
async function exportFile(blob,name){let C=window.Capacitor,plugins=C?.Plugins;if(C?.isNativePlatform?.()&&plugins?.Filesystem&&plugins?.Share){let bytes=new Uint8Array(await blob.arrayBuffer());let r=await plugins.Filesystem.writeFile({path:name,directory:'CACHE',data:base64(bytes)});await plugins.Share.share({title:name,files:[r.uri]});return;}let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
$('backup').onclick=()=>exportFile(new Blob([JSON.stringify(readStore(),null,2)],{type:'application/json'}),'iraqi-house-projects.json').catch(e=>notify(e.message));$('restore').onchange=async e=>{try{let a=JSON.parse(await e.target.files[0].text());if(!Array.isArray(a)||a.some(p=>!p.config||typeof p.name!=='string'))throw Error('ملف غير صالح');writeStore([...readStore(),...a.map((p,i)=>({...p,id:Date.now()+i}))]);showProjects();notify('تم الاستيراد');}catch(e){notify(e.message);}e.target.value='';};
async function planCanvas(){let p=shown(),W=p.config.width+190,L=p.config.length+200,scale=Math.min(3,3300/Math.max(W,L));let c=document.createElement('canvas');c.width=Math.round(W*scale);c.height=Math.round(L*scale);let source=svg(p,true).replace('<svg ','<svg width="'+c.width+'" height="'+c.height+'" ');let url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml;charset=utf-8'}));try{let im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=url;});c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;}finally{URL.revokeObjectURL(url);}}
function canvasBlob(c,type,q){return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('تعذر تصدير الصورة')),type,q));}
function pdfFromJpeg(jpg,w,h){let enc=new TextEncoder(),parts=[],off=0,offsets=[0];function push(a){if(typeof a==='string')a=enc.encode(a);parts.push(a);off+=a.length;}function obj(id,content){offsets[id]=off;push(`${id} 0 obj\n`);content();push('\nendobj\n');}push('%PDF-1.4\n');let scale=Math.min(550/w,790/h),dw=w*scale,dh=h*scale,cmd=`q ${dw.toFixed(3)} 0 0 ${dh.toFixed(3)} ${((595-dw)/2).toFixed(3)} ${((842-dh)/2).toFixed(3)} cm /Im0 Do Q\n`;obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));obj(2,()=>push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));obj(3,()=>push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>'));obj(4,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);push(jpg);push('\nendstream');});obj(5,()=>push(`<< /Length ${enc.encode(cmd).length} >>\nstream\n${cmd}endstream`));let xref=off;push('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'});}
$('png').onclick=async()=>{try{await exportFile(await canvasBlob(await planCanvas(),'image/png'),'iraqi-house-plan.png');notify('تم تجهيز PNG');}catch(e){notify('تعذر التصدير: '+e.message);}};$('pdf').onclick=async()=>{try{let c=await planCanvas(),jpg=new Uint8Array(await (await canvasBlob(c,'image/jpeg',.95)).arrayBuffer());await exportFile(pdfFromJpeg(jpg,c.width,c.height),'iraqi-house-plan.pdf');notify('تم تجهيز PDF');}catch(e){notify('تعذر التصدير: '+e.message);}};
run(config());

window.DarRenderPlan=render;

(function(root){
'use strict';
const node=typeof module==='object',E=node?require('./edit168'):root.Dar168,F=node?require('./facade-details'):root.HouseFacadeDetails,G=node?require('./orthogonal'):root.HouseOrthogonal;
const copy=o=>JSON.parse(JSON.stringify(o)),fail=t=>{throw Error(t)};
function fronts(p){
 const strips=F.model(p).levels[0].strips;
 return E.catalog(p).list.filter(w=>!w.outer&&w.axis==='h'&&w.at>0&&['garage','access','front','terrace'].includes(p.rooms.find(r=>r.id===w.a)?.kind)&&strips.some(r=>r.room===w.b&&r.y===w.at&&r.x<=w.lo&&r.x+r.w>=w.hi))
}
function modify(p,id,shape,move,depth){
 let w=fronts(p).find(x=>x.code===id),q=copy(p);
 if(!w)fail('اختر مقطعاً أمامياً متاحاً.');
 if(!Number.isInteger(move)||Math.abs(move)>100||!Number.isInteger(depth)||depth<5||depth>60||![0,1,2,3].includes(shape))fail('راجع مسافة التحريك وعمق التشكيل.');
 if(!shape&&!move)fail('حدد إزاحة أو اختر تشكيلاً.');
 delete q.lastMove168;
 const room=t=>t.rooms.find(r=>r.id===w.b);
 const find=x=>E.catalog(q).list.find(t=>t.axis==='h'&&t.b===w.b&&t.a===w.a&&t.at===w.at-move&&t.lo<=x&&t.hi>x);
 if(move)q=E.move(q,[w],-move).plan;
 let x=w.lo,X=w.hi,shoulders=[];
 if(shape){
  const os=p.openings.filter(o=>E.on(w,o)),win=os.filter(o=>o.kind==='window').sort((a,b)=>b.size-a.size)[0];
  if(!win)fail('اختر مقطعاً فيه شباك، أو استعمل التحريك المستقيم.');
  x=Math.max(w.lo,win.start-20);X=Math.min(w.hi,win.start+win.size+20);
  for(const o of os)if(o!==win){if(o.start<win.start)x=Math.max(x,o.start+o.size+w.gap);else X=Math.min(X,o.start-w.gap)}
  if(x>win.start||X<win.start+win.size)fail('لا يكفي الفراغ بين الفتحات للكتف. حرّك المقطع مستقيماً.');
  if(x-w.lo<=w.gap)x=w.lo;if(w.hi-X<=w.gap)X=w.hi;
  if(x===w.lo&&X===w.hi)fail('لا يتسع المقطع لتشكيل منفصل.');
  for(let cut of [x,X])if(cut>w.lo&&cut<w.hi){let part=find(cut);if(!part)fail('تعذر تحديد طرف الشباك.');q=E.split(q,part,cut).plan}
  const mid=find(win.start);if(!mid||mid.lo!==x||mid.hi!==X)fail('تعذر عزل الشباك.');
  q=E.move(q,[mid],shape===3?depth:-depth).plan;
  if(shape===2){
   for(let [edge,sign] of [[x,-1],[X,1]]){
    let span=Math.min(35,sign<0?x-w.lo:w.hi-X);
    for(const o of os)if(o!==win)span=Math.min(span,sign<0&&o.start<x?x-o.start-o.size-2:sign>0&&o.start>X?o.start-X-2:span);
    if(span>=8)shoulders.push({edge,sign,span,y:w.at-move-depth,d:depth,h:p.stair?.height||324,room:w.b})
   }
   if(!shoulders.length)fail('لا تتوفر مساحة للكسوة المائلة.');
  }
 }
 const fence=F.boundary(p),after=F.boundary(q);if(JSON.stringify([fence.walls,fence.gates])!==JSON.stringify([after.walls,after.gates]))fail('التعديل يمس السياج أو البوابة، اختر إزاحة أصغر.');
 if(p.openings.length!==q.openings.length||p.openings.some(o=>!q.openings.some(t=>t.a===o.a&&t.b===o.b&&t.axis===o.axis&&t.kind===o.kind&&t.size===o.size&&t.start===o.start&&t.at===o.at-(E.on(w,o)?move+(shape&&o.start>=x&&o.start+o.size<=X?(shape===3?-depth:depth):0):0))))fail('تعذر الحفاظ على الفتحات.');
 q.fixedSides173=copy(fence.sides);q.levels=copy(p.levels||[]);delete q.lastMove168;
 q.cheeks173=[...(p.cheeks173||[]).filter(t=>t.room!==w.b),...shoulders];
 return {plan:q,w,x,X,area:(G.area(room(q))-G.area(room(p)))/10000};
}
const block=({id,kind,x,y,z,w,d,h,material})=>({id,kind,x,y,z,w,d,h,material});
function detail(g,style,d,sun){
 const out=copy(g),added=[];out.sun173=sun;out.detail173={style,d};
 out.balconyParts=(out.balconyParts||[]).filter(t=>!t.detail173);
 const add=(f,o,x,z,w,h,depth,m,kind,extra={})=>{
  if(x<0||x+w>g.width||w<1||h<1||depth<1||depth>o.y||z<f.z||z+h>f.z+g.floorHeight||f.openings.some(t=>x<t.x+t.w&&x+w>t.x&&z<t.z+t.height&&z+h>t.z&&o.y-depth<t.y+8&&o.y>=t.y))return;
  added.push({id:'D173-'+added.length,detail173:true,kind:'173-'+kind,level:f.index,x,y:o.y-depth,z,w,d:depth,h,material:m,...extra})
 };
 if(style)for(const f of out.levels)for(const o of f.openings){
  if(o.kind!=='window'||o.y<12||o.w<35)continue;
  const r=f.strips.find(t=>t.y===o.y&&t.x<=o.x&&t.x+t.w>=o.x+o.w);if(!r)continue;
  const x=o.x,z=o.z+o.height,W=o.w,D=Math.min(d,o.y-5),t=Math.min(10,x-r.x,r.x+r.w-x-W),m=style===3?'wood':style===4?'brick':style===1?'stone':'white';
  const top=Math.min(f.z+(r.height||g.floorHeight)-z,65);
  if(top<12||o.z-f.z<9)continue;
  add(f,o,x-t,o.z-8,W+2*t,8,D,m,'sill');
  for(const xx of [x-t,x+W])add(f,o,xx,o.z,t,o.height,style===2?D*.62:D,m,'frame');
  if(f.index&&top>=36){
   // Use the available solid head and reveal. Never alter the rough opening.
   const margin=Math.min(60,x-r.x,r.x+r.w-x-W),reach=Math.min(o.y-5,D+Math.round(d*.5));
   if(style<=2){
    const left=style===1?margin:t,right=style===1?t:margin;
    add(f,o,x-left,z+15,W+left+right,top-15,reach,m,'floating-header');
    if(margin>=30)for(let j=0;j<3;j++)add(f,o,style===1?x-margin+j*6:x+W+margin-3-j*6,o.z,3,o.height+15,D+2,style===1?'wood':'dark','fin')
   }else if(style===3){
    add(f,o,x-margin,o.z-17,W+2*margin,9,reach,'wood','ledge');
    for(let j=0;j<3;j++)add(f,o,x+W*(j+.5)/3-4,o.z-32,8,15,D,'ornament','bracket')
   }else{
    for(const xx of [x-t,x+W])add(f,o,xx,z-10,t,10,reach,'stone','capital')
   }
  }
  if(style===4){
   const rise=Math.min(top-10,W*.35);
   const points=Array.from({length:17},(_,i)=>[x+W*i/16,z+4+rise*Math.sin(i*Math.PI/16),o.y-D]);
   add(f,o,x,z,W,rise+8,D,m,'arch',{shape:'ribbon',band:8,ribbonDepth:D,points})
  }else{
   add(f,o,x-t,z,W+2*t,10,D,m,'frame');
   if(style===3&&top>25)add(f,o,x-t,z+10,W+2*t,top-10,D,'wood','screen',{shape:'screen',band:2,rows:2,cols:Math.min(9,Math.floor(W/12))});
   if(style===2||style===1)add(f,o,x-t,z+10,W+2*t,5,Math.min(D+8,o.y-2),style===1?'dark':'wood','cap')
  }
 }
 out.balconyParts.push(...added);
 if(out.spec169){const q=out.spec169;q.blocks=q.blocks.filter(t=>!t.id.startsWith('D173-')).concat(added.map(block));for(const l of q.levels)l.materials=[...new Set([out.finishes.main,...(l.floor===0?(q.fenceMaterials||out.fence.walls.map(w=>w.material||out.finishes.main)):[]),...q.blocks.filter(t=>t.z<(l.floor+1)*q.floorHeightCm&&t.z+t.h>l.floor*q.floorHeightCm).map(t=>t.material)])]}
 return out
}
function dress(p,g){
 if(!p.cheeks173?.length||g.balconyParts?.some(e=>e.shape==='cheek173'))return g;
 g.balconyParts=g.balconyParts||[];
 for(const [i,s] of p.cheeks173.entries()){
  if(!g.levels[0].strips.some(r=>r.room===s.room&&r.y===s.y&&s.edge>=r.x&&s.edge<=r.x+r.w))continue;
  const piece={...s,shape:'cheek173',x:Math.min(s.edge,s.edge+s.sign*s.span),z:0,w:s.span,level:0,kind:'frame-cheek',id:'J173-'+i,material:g.finishes.main};
  g.balconyParts.push(piece);g.spec169?.blocks.push(block(piece))
 }
 return g
}
const api={modify,fronts,detail,dress};if(node){module.exports=api;return}root.Dar173=api;
const by=id=>document.getElementById(id);
for(const [prefix,host,bridge] of [['old','facadePreviewWrap',root.old173],['attached','attachedOutput',root.attached173],['modern','modern159Output',root.modern173]]){
 const box=document.createElement('details');box.className='nine';box.id=prefix+'Design173';
 box.innerHTML='<summary>تفاصيل التصميم والإضاءة</summary><label>تشكيل حول الشبابيك<select><option>المرجع الأصلي</option><option>إطار حجري بظل علوي</option><option>تدرّج أبيض وخشب</option><option>تاج شناشيل خشبي</option><option>عقد طابوق</option></select></label><label>عمق التشكيل <output></output><input type="range" min="6" max="60"></label><label>اتجاه الشمس<input type="range" min="-140" max="140"></label><button type="button" class="primary">تطبيق على المعاينة</button> <button type="button">تراجع</button><p role="status"></p>';
 by(host).prepend(box);
 const sel=box.querySelector('select'),[depth,sun]=box.querySelectorAll('input'),[apply,back]=box.querySelectorAll('button'),msg=box.querySelector('p'),undo=new WeakMap();
 let finishes;
 if(prefix!=='modern'){
  const panel=by('finishes170').cloneNode(true);
  panel.id=prefix+'Finishes173';panel.querySelectorAll('[id]').forEach(e=>e.id=prefix+e.id);
  panel.querySelector('[id$="scope170"]').parentElement.nextElementSibling.remove();
  box.after(panel);
  finishes=DarMaterials170.mount(k=>by(prefix+k),bridge.get,bridge.set)
 }
 depth.oninput=()=>box.querySelector('output').textContent=depth.value+' سم';
 bridge.refresh=()=>{const g=dress(current(),bridge.get());sel.selectedIndex=g.detail173?.style||0;depth.value=g.detail173?.d||25;depth.oninput();sun.value=(g.sun173??-.6)*100;back.disabled=!undo.has(g);msg.textContent='تُضاف التفاصيل حول الفتحات المتاحة فقط. راجع تداخلها مع زخارف المرجع.';finishes?.refresh()};
 apply.onclick=()=>{try{const g=bridge.get(),q=detail(g,sel.selectedIndex,+depth.value,sun.value/100);undo.set(q,g);bridge.set(q);if(sel.selectedIndex&&!q.balconyParts.some(t=>t.detail173))msg.textContent='لا توجد مساحة كافية حول الشبابيك.'}catch(e){msg.textContent=e.message}};
 back.onclick=()=>{const g=bridge.get();if(undo.has(g))bridge.set(undo.get(g))};
}
const panel=document.createElement('details');panel.className='nine';panel.id='front173';
panel.innerHTML='<summary>تشكيل الجدار الأمامي للأرضي</summary><p>اختر مقطعاً يطل على الفناء أو الكراج. السياج والطوابق العليا ثابتة. الأبعاد بالسم.</p><label>الجدار<select></select></label><label>التشكيل<select><option>مستقيم</option><option>بروز صندوقي للشباك</option><option>بروز مع كسوة كتفين مائلين</option><option>تجويف الشباك</option></select></label><label>تقديم نحو الشارع (+) أو تأخير (−) <output></output><input type="range" min="-100" max="100" step="5" value="0"></label><label>عمق التشكيل <output></output><input type="range" min="5" max="60" step="5" value="35"></label><div></div><p role="status"></p><button type="button" class="primary">اعتماد التعديل في البلان</button> <button type="button">إلغاء المعاينة</button>';
by('viewport').before(panel);
const [wall,shape]=panel.querySelectorAll('select'),[move,depth]=panel.querySelectorAll('input'),[mv,dp]=panel.querySelectorAll('output'),[ok,cancel]=panel.querySelectorAll('button'),info=panel.querySelector('[role]'),map=panel.querySelector('div');
let source=null,pending=null;
function preview(){
 ok.disabled=true;pending=null;map.replaceChildren();mv.value=move.value;dp.value=depth.value;depth.parentElement.hidden=!shape.selectedIndex;
 try{
  if(!source||!wall.value)fail('لا يوجد مقطع أمامي متاح في هذا البلان.');
  let {plan:q,w,x,X,area}=modify(source,wall.value,shape.selectedIndex,+move.value,+depth.value);
  let Y=w.at-move.value,D=Y+(shape.selectedIndex===3?+depth.value:shape.selectedIndex?-depth.value:0),L=w.lo,R=w.hi;
  const px=a=>20+(a-L)*360/(R-L),py=a=>120+(a-w.at)*.55;
  let pts=[[L,Y],[x,Y],[x,D],[X,D],[X,Y],[R,Y]];
  let s='<path d="M20 120H380" stroke="#bb6a28" stroke-dasharray="6 4"/><polyline fill="none" stroke="#155f55" stroke-width="8" points="'+pts.map(([a,b])=>px(a)+','+py(b)).join(' ')+'"/>';
  for(const t of q.cheeks173)if(t.room===w.b)s+='<path d="M'+px(t.edge)+' '+py(t.y)+'L'+px(t.edge+t.sign*t.span)+' '+py(t.y+t.d)+'" stroke="#987147" stroke-width="5"/>';
  for(const o of q.openings)if(o.axis==='h'&&[o.a,o.b].includes(w.b)&&[o.a,o.b].includes(w.a)&&o.start>=L&&o.start+o.size<=R)s+='<path d="M'+px(o.start)+' '+py(o.at)+'H'+px(o.start+o.size)+'" stroke="'+(o.kind==='window'?'#60cef5':'#b78851')+'" stroke-width="6"/>';
  map.innerHTML='<svg viewBox="0 0 400 246" style="width:100%;max-width:600px"><text x="200" y="20" text-anchor="middle">↑ الشارع</text>'+s+'<text x="200" y="242" text-anchor="middle" font-size="13">المتقطّع قبل التعديل • الأزرق شباك • البني باب</text></svg>';
  info.textContent='فرق مساحة الغرفة '+(area>0?'+':'')+area.toFixed(2)+' م². بُعد الجدار '+Y+' سم وعند التشكيل '+D+' سم. '+(q.validation.advisory||[]).join(' • ')+' راجع الإسناد والارتدادات قبل التنفيذ. أعد توليد الواجهة بعد الاعتماد.';
  pending=q;ok.disabled=false
 }catch(e){info.textContent=e.message}
}
function sync(){
 const p=current();panel.hidden=!p||shown()!==p;
 if(panel.hidden)return;
 if(source===p)return;source=p;
 wall.replaceChildren(...fronts(p).map(w=>new Option(p.rooms.find(t=>t.id===w.b).name+' • '+w.code+' • '+(w.hi-w.lo)+' سم',w.code)));
 move.value=0;shape.selectedIndex=0;preview()
}
wall.onchange=shape.onchange=move.oninput=depth.oninput=preview;
cancel.onclick=()=>{move.value=0;shape.selectedIndex=0;preview()};
ok.onclick=()=>{if(!pending||source!==current())return;history.push(state);let plans=state.plans.slice();plans[state.index]=pending;state={...state,plans};resetView();render();notify('تم تعديل الجدار. أعد توليد الواجهة.')};
window.addEventListener('dar-plan-changed',sync);sync()
})(globalThis);

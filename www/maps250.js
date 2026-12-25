/* Dar Iraq 2.5.0 • Claude maps. A separate tab that offers, for the size typed in the form:
   - models from the app's own plan engine, ranked against a small reference table of
     Iraqi house programmes by plot area,
   - a hot kitchen annex in the yard,
   - corner-plot versions: windows on the side street, and for 12.5 m plots and wider a
     model with the family door and the car gate on the side street.
   Every plan stays in the app's plan format, so the drawing, facade, 3D, structure and
   export tools read it unchanged. Other tabs are not touched. Coordinates cm, street at y = 0. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const E=node?require('./engine'):root.HouseEngine,F=node?require('./floors'):root.HouseFloors;
const OPEN=/^(court|garage|access|front)$/,clone=o=>JSON.parse(JSON.stringify(o));
const m=v=>(v/100).toFixed(2);
// ---------------------------------------------------------------- reference table
// Programme by plot area. Sizes in metres. `src` names where a figure was published;
// rows without one are the app's own working sizes, not a published standard.
const DB=[
 {id:'a100',max:125,name:'حتى 125 م²',beds:1,rec:[3.5,4.5],kit:[3.0,3.0],bath:[1.2,1.8],hot:false,
  note:'واجهة ضيقة، غرفة نوم واحدة في الأرضي والبقية في الأول.',
  src:[{t:'إعلان دار 100 م² بواجهة 7.5 م: غرفتا نوم وحمامان وصالة ومطبخ وهول',u:'https://iq.opensooq.com/en/search/289034718'}]},
 {id:'a150',max:175,name:'126 إلى 175 م²',beds:2,rec:[4.0,5.0],kit:[3.25,3.0],bath:[1.5,1.8],hot:false,
  note:'استقبال وهول ومطبخ، وغرفتا نوم في الأرضي إن سمح الطول.',src:[]},
 {id:'a200',max:225,name:'176 إلى 225 م²',beds:2,rec:[4.0,6.0],kit:[3.5,4.0],bath:[2.0,2.5],hot:true,hotSize:[2.0,2.0],
  note:'فصل الضيوف عن العائلة، مطبخ بارد ومطبخ حار صغير.',
  src:[{t:'مخطط منشور 10 × 18 م: استقبال 4.5 × 5.5، صالة 5 × 6، مطبخ بارد 3.5 × 4، مطبخ حار 2 × 2، حمام 2 × 2.5',u:'https://mostaql.com/portfolio/3683198-بغداد'},
       {t:'إعلان هيكل 200 م²: استقبال 6 × 4 وثلاث غرف نوم وأربعة حمامات',u:'https://iq.opensooq.com/en/search/290370194'}]},
 {id:'a250',max:275,name:'226 إلى 275 م²',beds:3,rec:[4.0,6.35],kit:[6.0,3.65],bath:[2.2,1.8],hot:true,hotSize:[2.4,1.6],
  note:'ثلاث غرف نوم في الأرضي ومدخل عائلة مستقل.',src:[]},
 {id:'a300',max:1e9,name:'أكثر من 275 م²',beds:3,rec:[4.5,6.5],kit:[4.5,4.5],bath:[2.4,2.0],hot:true,hotSize:[2.4,2.0],
  note:'برنامج واسع، ويصلح له مدخل جانبي في قطعة الركن.',src:[]}
];
const programme=(w,l)=>DB.find(d=>w*l/1e4<=d.max);
function score(p,d){
 const a=k=>{const r=p.rooms.find(q=>q.kind===k);return r?r.w*r.h/1e4:0},rel=(v,t)=>Math.abs(v-t)/t;
 return rel(a('rec'),d.rec[0]*d.rec[1])+rel(a('kit'),d.kit[0]*d.kit[1])+.5*rel(a('bath'),d.bath[0]*d.bath[1])+.3*Math.abs(p.rooms.filter(q=>q.kind==='bed').length-d.beds);
}
// ---------------------------------------------------------------- hot kitchen
// A small cooking room in the yard, against the kitchen's street-side wall and the boundary.
function addHot(plan,size){
 const p=clone(plan),{width:W,outer:o=25,inner:t=25}=p.config,K=p.rooms.find(r=>r.kind==='kit'&&r.id!=='hot');
 if(p.rooms.some(r=>r.id==='hot'))return {plan:p};
 if(!K)return {error:'لا يوجد مطبخ في هذا النموذج.'};
 const right=K.x+K.w===W-o;if(!right&&K.x!==o)return {error:'المطبخ في هذا النموذج ليس على جدار الحد، فلا مكان ملاصق له في الفناء.'};
 let w=Math.min(size?.w||(W>1000?240:220),K.w-150),h=size?.h||160,x=right?K.x+K.w-w:K.x,y=K.y-t-h;
 if(w<160||y<120)return {error:'الفناء أمام المطبخ لا يكفي لمطبخ حار.'};
 const yards=p.rooms.filter(r=>OPEN.test(r.kind)&&r.y<K.y&&r.y+r.h>=K.y-t-1);
 if(!yards.length)return {error:'لا يوجد فناء أمام المطبخ في هذا النموذج.'};
 // Snap the free side wall to a yard piece edge when only a sliver would be left.
 for(const r of yards){const edge=right?r.x:r.x+r.w,wall=right?x-t:x+w+t;if(Math.abs(edge-wall)<60){if(right){w+=x-t-edge;x=edge+t}else w+=edge-wall}}
 const X={x:right?x-t:x,y:y-t,w:w+t,h:h+t},cut=[];           // the room plus its two new walls
 if(p.rooms.some(r=>!OPEN.test(r.kind)&&r.x<X.x+X.w&&X.x<r.x+r.w&&r.y<X.y+X.h&&X.y<r.y+r.h))return {error:'مكان المطبخ الحار تشغله غرفة أخرى في هذا النموذج.'};
 for(const r of [...p.rooms]){
  if(!OPEN.test(r.kind)||r.x>=X.x+X.w||X.x>=r.x+r.w||r.y>=X.y+X.h||X.y>=r.y+r.h)continue;
  const side=right?X.x-r.x:r.x+r.w-(X.x+X.w);
  if(side>=60)p.rooms.push({...r,id:r.id+'_s',x:right?r.x:X.x+X.w,w:side,y:X.y,h:r.y+r.h-X.y});
  r.h=X.y-r.y;cut.push(r.id);
  if(r.h<=0)p.rooms.splice(p.rooms.indexOf(r),1);
 }
 p.rooms.push({id:'hot',kind:'kit',name:'مطبخ حار',customName:true,x,y,w,h});
 p.openings=p.openings.filter(z=>!(z.axis==='h'&&z.at===K.y-t&&z.start<X.x+X.w&&z.start+z.size>X.x&&[z.a,z.b].includes(K.id)));
 p.openings=p.openings.filter(z=>p.rooms.some(r=>r.id===z.a)&&p.rooms.some(r=>r.id===z.b));
 for(const z of p.openings)if(z.axis==='v'&&cut.some(id=>[z.a,z.b].includes(id))&&z.hi>X.y){z.hi=Math.min(z.hi,X.y);if(z.start+z.size>z.hi)z.start=Math.max(z.lo,z.hi-z.size)}
 p.openings.push({axis:'h',at:K.y-t,lo:x,hi:x+w,gap:t,start:right?x+w-110:x+20,size:90,kind:'door',a:K.id,b:'hot'});
 const above=p.rooms.filter(r=>OPEN.test(r.kind)&&r.y+r.h===X.y).map(r=>({r,lo:Math.max(r.x,x),hi:Math.min(r.x+r.w,x+w)})).filter(q=>q.hi-q.lo>=90).sort((a,b)=>(b.hi-b.lo)-(a.hi-a.lo))[0];
 if(above)p.openings.push({axis:'h',at:y-t,lo:above.lo,hi:above.hi,gap:t,start:Math.round((above.lo+above.hi)/2-45),size:90,kind:'window',a:'hot',b:above.r.id});
 p.notes=[...(p.notes||[]),'مطبخ حار '+m(w)+' × '+m(h)+' م في الفناء، بابه من المطبخ وشباكه على الفناء. سقفه طابق واحد.'];
 p.hot250=true;return {plan:p};
}
// ---------------------------------------------------------------- corner plot
// Side street on one side: a light well on that side joins the room beside it, and every
// main room on that wall gets a window to the street. Applied to the ground and upper floors.
function sideStreet(f,side){
 const {width:W,outer:o=25,inner:t=25}=f.config,right=side==='right',edge=r=>right?r.x+r.w===W-o:r.x===o;
 for(const c of f.rooms.filter(r=>r.kind==='court'&&edge(r))){
  const n=f.rooms.find(r=>r!==c&&!r.tiles&&!OPEN.test(r.kind)&&r.y===c.y&&r.h===c.h&&(right?r.x+r.w+t===c.x:c.x+c.w+t===r.x));
  if(!n)continue;
  if(!right)n.x=c.x;n.w+=t+c.w;
  f.rooms.splice(f.rooms.indexOf(c),1);f.openings=f.openings.filter(z=>z.a!==c.id&&z.b!==c.id);
 }
 const size={rec:200,hall:180,bed:150,kit:120,bath:60},st=f.stair;
 for(const r of f.rooms.filter(r=>size[r.kind]&&edge(r))){
  const s=Math.min(size[r.kind],r.h-60);if(s<50)continue;
  let start=Math.round(r.y+(r.h-s)/2);
  // keep the window clear of a stair standing against this wall
  if(st&&Number.isFinite(st.x)&&r.kind==='hall'&&(right?st.x+st.w>=W-o-1:st.x<=o+1)){if(st.y-r.y>=s+40)start=r.y+20;else if(r.y+r.h-(st.y+st.h)>=s+40)start=st.y+st.h+20;else continue}
  f.openings.push({axis:'v',at:right?W-o:0,lo:r.y,hi:r.y+r.h,gap:o,start,size:s,kind:'window',a:r.id,b:r.id,street250:side});
 }
 f.corner250={side};
}
function mirror(p){
 const W=p.config.width;
 for(const r of p.rooms)r.x=W-r.x-r.w;
 for(const z of p.openings){if(z.axis==='h'){z.start=W-z.start-z.size;[z.lo,z.hi]=[W-z.hi,W-z.lo]}else z.at=W-z.at-z.gap}
 return p;
}
const TEMPLATE={minW:1250,maxW:1600,minL:1950,maxL:2600};
// Guests enter from the front; the family door and the car gate are on the side street.
function cornerModel(c,side,hot){
 const W=c.width,L=c.length;
 if(W<TEMPLATE.minW||W>TEMPLATE.maxW||L<TEMPLATE.minL||L>TEMPLATE.maxL)return null;
 const xr=W-150,sx=W-125,bed=Math.min(450,L-1600),d=L-1600-bed;       // d: extra length goes to the front yard
 const R=(id,kind,name,x,y,w,h,x2={})=>({id,kind,name,x,y:y?y+d:0,w,h:y?h:h+d,...x2});
 const rooms=[
  R('f1','front','حديقة أمامية',25,0,425,250),R('family182','access','مدخل الضيوف',450,0,150,250),R('fk','front','فناء المطبخ',600,0,sx-600,250),
  R('s1','front','حديقة جانبية',sx,0,100,1100),R('fam','access','مدخل العائلة',sx,1100,125,125),R('s2','front','حديقة جانبية',sx,1575,100,bed),
  R('rec','rec','استقبال',25,275,400,600),R('foyer','pass','بهو',450,275,125,150,{customName:true}),R('guest','guest','صحيات الضيوف',600,275,210,160),
  R('hot',hot?'kit':'pass',hot?'مطبخ حار':'مخزن',835,275,xr-835,160,{customName:true}),R('entry','pass','مدخل',450,450,125,350,{customName:true}),R('kit','kit','مطبخ رئيسي',600,460,xr-600,340,{customName:true}),
  R('hall','hall','هول',450,825,xr-450,400),R('b3','bed','غرفة نوم 3',25,900,400,400),
  R('cL','court','منور',25,1325,160,225),R('bath','bath','حمّام',210,1325,215,225),R('p','pass','توزيع',450,1250,240,300,{customName:true}),
  R('car','garage','كراج',715,1250,W-715,300),R('b1','bed','غرفة نوم 1',25,1575,537,bed),R('b2','bed','غرفة نوم 2',587,1575,xr-587,bed)];
 const H=(at,lo,hi,start,size,kind,a,b)=>({axis:'h',at:at+d,lo,hi,gap:25,start,size,kind,a,b}),V=(at,lo,hi,start,size,kind,a,b)=>({axis:'v',at,lo:lo+d,hi:hi+d,gap:25,start:start+d,size,kind,a,b});
 const openings=[
  H(250,25,425,80,200,'window','rec','f1'),H(250,450,575,470,90,'door','foyer','family182'),V(425,275,425,300,90,'door','rec','foyer'),
  V(575,275,425,320,70,'door','foyer','guest'),H(250,600,810,640,60,'window','guest','fk'),H(250,835,xr,900,100,'window','hot','fk'),
  H(435,835,xr,xr-110,90,'door','kit','hot'),H(425,450,575,465,90,'door','foyer','entry'),V(575,460,800,690,90,'door','entry','kit'),
  H(800,450,575,465,90,'door','entry','hall'),V(xr,460,800,540,150,'window','kit','s1'),V(xr,825,1075,850,120,'window','hall','s1'),
  V(xr,1100,1225,1115,95,'door','hall','fam'),V(425,900,1225,920,85,'door','hall','b3'),H(1225,450,690,470,110,'door','hall','p'),
  V(425,1325,1550,1400,75,'door','p','bath'),V(185,1325,1550,1360,60,'window','bath','cL'),H(1300,25,185,50,100,'window','b3','cL'),
  H(1550,25,185,40,90,'window','b1','cL'),H(1550,450,562,465,85,'door','p','b1'),H(1550,587,690,597,85,'door','p','b2'),
  V(xr,1575,1575+bed,1575+Math.round((bed-150)/2),150,'window','b2','s2')];
 const area=rooms.reduce((s,r)=>s+r.w*r.h,0);
 let p={config:{width:W,length:L,outer:25,inner:25,floors:1,beds:3,garage:true,stair:'وسط',stairType:'u',balcony:c.balcony??75},rooms,openings,variant:'corner250-'+side,
  notes:['قطعة ركن: الضيف يدخل من الأمام، ومدخل العائلة وبوابة السيارة على الشارع الجانبي.'],
  validation:{ok:true,errors:[],checks:[{ok:true,msg:'نموذج ركن • قواعد خرائط كلود'}],space:area,wall:W*L-area,unassigned:[]},level:0,corner250:{side,gates:true}};
 if(side==='left')mirror(p);
 const floors=Math.max(1,Math.min(3,c.floors||1));
 if(floors>1){const q=F.attach(p,floors);if(!q)return null;p=q;p.corner250={side,gates:true};for(const u of p.levels||[]){u.corner250={side};for(const r of u.rooms){if(r.id==='rec'){r.kind='bed';r.name='غرفة نوم رئيسية'}else if(r.id==='kit'){r.kind='bed';r.name='غرفة نوم 4';r.customName=false}else if(r.id==='hot'){r.kind='pass';r.name='خزانة'}else if(r.id==='guest'){r.kind='bath';r.name='حمّام'}}}}
 return F.annotate(p);
}
// ---------------------------------------------------------------- models for one size
function models(cfg,opt={}){
 const c={...cfg,outer:cfg.outer||25,inner:cfg.inner||25},plot=opt.plot||'mid',hot=!!opt.hot,d=programme(c.width,c.length),out=[],skipped=[];
 if(plot!=='mid'){const t=cornerModel(c,plot,hot);if(t)out.push({title:'نموذج ركن • مدخل العائلة والكراج على الشارع الجانبي',tags:['ركن','ثلاث غرف نوم'].concat(hot?['مطبخ حار']:[]),plan:t})}
 let r=E.generate(c);
 if(!r.plans?.length&&c.garage)r=E.generate({...c,garage:false});
 // The reference table may call for more ground-floor bedrooms than the form asks: offer both.
 const more=d.beds!==c.beds?(E.generate({...c,beds:d.beds}).plans||[]):[];
 const base=[...(r.plans||[]),...more].map(p=>({p,s:score(p,d)})).sort((a,b)=>a.s-b.s),seen=new Set();
 for(const {p} of base){
  if(out.length>=(plot==='mid'?3:4))break;
  let q=clone(p),tags=[];
  if(hot){const h=addHot(q,d.hotSize&&{w:Math.round(d.hotSize[0]*100),h:Math.round(Math.min(d.hotSize[1],1.6)*100)});if(h.error){skipped.push(h.error);continue}q=h.plan;tags.push('مطبخ حار')}
  if(plot!=='mid'){sideStreet(q,plot);for(const u of q.levels||[])sideStreet(u,plot);tags.push('ركن • شبابيك على الشارع الجانبي');q.notes=[...(q.notes||[]),'قطعة ركن: شبابيك مباشرة على الشارع الجانبي، والمنور من جهته أُلغي.']}
  const key=JSON.stringify(q.rooms.map(t=>[t.kind,t.x,t.y,t.w,t.h]).sort());if(seen.has(key))continue;seen.add(key);
  F.annotate(q);q.maps250=true;
  const k=x=>{const t=q.rooms.find(z=>z.kind===x&&z.id!=='hot');return t?m(t.w)+' × '+m(t.h):'—'};
  out.push({title:'نموذج '+(out.length+1)+' • استقبال '+k('rec')+' • مطبخ '+k('kit'),tags:tags.concat([q.rooms.filter(z=>z.kind==='bed').length+' غرف نوم في الأرضي']),plan:q});
 }
 return {programme:d,models:out,skipped:[...new Set(skipped)],none:!base.length};
}
// ---------------------------------------------------------------- tab
const esc=x=>String(x).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';');
let state={plot:'mid',hot:false};
function mount(panel,cfg,adopt,draw){
 const res=models(cfg,state),d=res.programme,sel=(id,label,opts,val)=>'<label>'+label+'<select id="'+id+'">'+opts.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(val)?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 panel.innerHTML='<h2>خرائط كلود</h2><p>نماذج إضافية بمحرك التطبيق نفسه. المقاس والطوابق وغرف النوم والكراج تُقرأ من خانات «تصميم اعتيادي». اعتماد أي نموذج يجعله البلان الأساسي في بقية التطبيق.</p>'+
  '<div class="grid177">'+sel('plot250','نوع القطعة',[['mid','وسطية (شارع واحد)'],['right','ركن • الشارع الجانبي يميناً'],['left','ركن • الشارع الجانبي يساراً']],state.plot)+sel('hot250','المطبخ الحار',[['0','بدون'],['1','مطبخ حار في الفناء']],state.hot?1:0)+'</div>'+
  '<details class="pieceFold"><summary>البرنامج المرجعي لهذه المساحة • '+esc(d.name)+'</summary><p>'+esc(d.note)+'</p><p>استقبال '+d.rec[0]+' × '+d.rec[1]+' م • مطبخ '+d.kit[0]+' × '+d.kit[1]+' م • حمام '+d.bath[0]+' × '+d.bath[1]+' م • غرف النوم في الأرضي: '+d.beds+(d.hot?' • يُنصح بمطبخ حار':'')+'</p>'+
  (d.src.length?'<p>المصادر المنشورة:</p><ul>'+d.src.map(s=>'<li><a href="'+esc(s.u)+'" target="_blank" rel="noopener">'+esc(s.t)+'</a></li>').join('')+'</ul>':'<p>لا يوجد مصدر منشور موثّق لهذه الفئة بعد. الأرقام هي مقاسات عمل التطبيق.</p>')+'</details><div id="maps250"></div>';
 const box=panel.querySelector('#maps250'),again=()=>mount(panel,cfg,adopt,draw);
 panel.querySelector('#plot250').onchange=e=>{state.plot=e.target.value;again()};panel.querySelector('#hot250').onchange=e=>{state.hot=e.target.value==='1';again()};
 let html='<p><b>'+(cfg.width/100)+' × '+(cfg.length/100)+' م • '+(cfg.width*cfg.length/1e4)+' م²</b></p>';
 if(res.none)html+='<p class="warn177">محرك التطبيق لا يولّد خريطة لهذا المقاس من هذا التبويب. جرّب تبويب «أراضٍ صغيرة» أو غيّر المقاس.</p>';
 if(state.plot!=='mid'&&!res.models.some(q=>q.plan.corner250?.gates))html+='<p>نموذج «مدخل العائلة والكراج على الشارع الجانبي» متاح لعرض 12.5 إلى 16 م وطول 19.5 إلى 26 م. لهذا المقاس تُعرض نماذج الركن بشبابيك على الشارع الجانبي.</p>';
 for(const t of res.skipped)html+='<p class="warn177">'+esc(t)+'</p>';
 res.models.forEach((q,i)=>{html+='<h3>'+esc(q.title)+'</h3><p>'+q.tags.map(esc).join(' • ')+'</p><div class="zoom198">'+(draw?draw(q.plan):'')+'</div><ul>'+(q.plan.notes||[]).slice(-2).map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul><button type="button" class="hot" data-adopt250="'+i+'">اعتماد هذا النموذج كبلان أساسي</button>'});
 box.innerHTML=html+'<p id="msg250" role="status"></p>';
 box.querySelectorAll('[data-adopt250]').forEach(b=>b.onclick=()=>{try{adopt(clone(res.models[+b.dataset.adopt250].plan))}catch(e){box.querySelector('#msg250').textContent='تعذّر الاعتماد • '+e.message}});
 return res;
}
const api={DB,programme,score,addHot,sideStreet,cornerModel,mirror,models,mount,TEMPLATE,reset(){state={plot:'mid',hot:false}}};
if(node)module.exports=api;else root.ClaudeMaps250=api;
})(globalThis);

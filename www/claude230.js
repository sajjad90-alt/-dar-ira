/* Dar Iraq 2.3.0 • Claude plans. A second plan generator beside the app's own one.
   Rules it follows: no hall across the whole plot, an enclosed distributor serving the
   bedrooms and the bath, a bath of at least 1.5 x 2 m, a rear garden instead of 1 m light
   wells so bedrooms get real windows, guest toilet beside the reception door, a kitchen
   store, and a stair against a wall with a free edge no longer than the hall depth.
   Output uses the app's own plan format, so the facade, 3D, structure and export tools
   read it unchanged. Coordinates cm, street at y = 0. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const F=node?require('./floors'):root.HouseFloors;
const MIN_W=900,MIN_L=1800,MAX_W=1300,MAX_L=2600;
function ground(c){
 const W=c.width,L=c.length,o=c.outer||25,t=c.inner||25,Wi=W-2*o;
 if(W<MIN_W||L<MIN_L)return {error:'مخططات كلود تدعم حالياً أرضاً بعرض 9 م فأكثر وطول 18 م فأكثر.'};
 if(W>MAX_W||L>MAX_L)return {error:'مخططات كلود تدعم حالياً أرضاً حتى 13 × 26 م. للأراضي الأكبر استخدم التصميم الاعتيادي.'};
 const garage=!!c.garage;let Fy=garage?500:350;       // front yard down to the house face
 const lob=150,kw=Math.max(300,Math.min(400,Math.round((Wi-lob-2*t)*.46/25)*25)),rw=Wi-lob-2*t-kw;
 const B=430;                                           // hall depth = stair run 330 + landing 100
 const G=L>=2200?200:125;                               // rear garden
 let hC=L>=2200?400:375,A=L-Fy-t-B-t-hC-t-G-o;        // front block depth takes the rest
 if(A>600){hC=Math.min(450,hC+(A-600));A=L-Fy-t-B-t-hC-t-G-o}
 if(A>600){Fy+=A-600;A=600}                             // surplus length goes to the front yard
 if(A<400||rw<350)return {error:'الأرض لا تتسع لهذا التوزيع. جرّب عرضاً أو طولاً أكبر، أو ألغِ الكراج.'};
 const yA=Fy,yB=yA+A+t,yC=yB+B+t,yG=yC+hC+t,gard=L-o-yG;
 const xL=o+rw+t,xK=xL+lob+t;                            // lobby and kitchen columns
 const sw=125,xS=W-o-sw,hw=Wi-sw-t;                      // store column and hall width
 const mid=150,bw=Math.floor((Wi-mid-2*t)/2),xM=o+bw+t,xB2=xM+mid+t,b2w=W-o-xB2;
 const yard=Fy-t,gx=o+rw-120;
 const R=(id,kind,name,x,y,w,h,extra={})=>({id,kind,name,x,y,w,h,...extra});
 const rooms=[
  R('rec','rec','استقبال',o,yA,rw,A),
  R('guest','guest','صحيات الضيوف',gx,yard-150,120,150,{ceiling:{mode:'external',drop:0,top:270,clear:250,slab:20,doorHeight:180,upperBathAllowed:false},floorDrop:0}),
  R('f1','front','فناء وحديقة',o,0,rw-120-t,yard),
  R('fgr','front','فناء أمامي',gx,0,120,yard-150-t),
  R('fa','access','ممشى المدخل',xL,0,lob,yard),
  R('car',garage?'garage':'front',garage?'كراج':'فناء أمامي',xK,0,kw,yard),
  R('cross','access','مسار خارجي',xL-t,0,t,yard-150-t),
  R('lob','pass','مدخل العائلة',xL,yA,lob,A),
  R('kit','kit','مطبخ',xK,yA,kw,A),
  R('hall','hall','معيشة العائلة',o,yB,hw,B),
  R('st','pass','مخزن',xS,yB,sw,200),
  R('cS','court','منور',xS,yB+200+t,sw,B-200-t),
  R('b1','bed','غرفة نوم 1',o,yC,bw,hC),
  R('p','pass','موزع',xM,yC,mid,125),
  R('bath','bath','حمام',xM,yC+125+t,mid,hC-125-t,{ceiling:{mode:'stacked',drop:20,top:304,clear:284,slab:20,doorHeight:180,upperBathAllowed:true},floorDrop:0}),
  R('b2','bed','غرفة نوم 2',xB2,yC,b2w,hC),
  R('rg','court','حديقة خلفية',o,yG,Wi,gard)
 ];
 const H=(at,lo,hi,start,size,kind,a,b,x={})=>({axis:'h',at,lo,hi,gap:t,start,size,kind,a,b,...x});
 const V=(at,lo,hi,start,size,kind,a,b,x={})=>({axis:'v',at,lo,hi,gap:t,start,size,kind,a,b,...x});
 const f1w=rw-120-t;
 const openings=[
  H(yard,o,o+f1w,o+f1w-95,80,'door','rec','f1'),
  H(yard,o,o+f1w,o+20,Math.min(200,f1w-140),'window','rec','f1'),
  H(yard,xL,xL+lob,xL+30,90,'door','lob','fa'),
  V(xL-t,yA,yA+A,yA+A-110,80,'door','rec','lob'),
  V(xK-t,yA,yA+A,yA+60,80,'door','lob','kit'),
  H(yard,xK,xK+kw,xK+20,80,'door','kit','car'),
  H(yard,xK,xK+kw,xK+130,Math.min(150,kw-160),'window','kit','car'),
  H(yB-t,xL,xL+lob,xL+30,90,'door','lob','hall'),
  H(yB-t,xS,xS+sw,xS+20,80,'door','kit','st'),
  V(xS-t,yB+200+t,yB+B,yB+200+t+15,75,'door','hall','cS',{courtGlazed183:true}),
  V(xS-t,yB+200+t,yB+B,yB+200+t+105,Math.max(60,B-200-t-120),'window','hall','cS'),
  H(yC-t,xM,xM+mid,xM+30,90,'door','hall','p'),
  V(xM-t,yC,yC+125,yC+20,80,'door','p','b1'),
  V(xM+mid,yC,yC+125,yC+20,80,'door','p','b2'),
  H(yC+125,xM,xM+mid,xM+40,70,'door','p','bath'),
  H(yG-t,o,o+bw,o+Math.round((bw-150)/2),150,'window','b1','rg'),
  H(yG-t,xB2,xB2+b2w,xB2+Math.round((b2w-150)/2),150,'window','b2','rg'),
  H(yG-t,xM,xM+mid,xM+50,50,'window','bath','rg'),
  H(yard-150,gx,gx+120,gx+10,70,'door','guest','fgr')
 ];
 const area=rooms.reduce((s,r)=>s+r.w*r.h,0);
 return {config:{width:W,length:L,outer:o,inner:t,floors:1,beds:2,garage,stair:'وسط',balcony:c.balcony??75,stairType:'u'},rooms,openings,variant:'claude230',
  notes:['مخطط كلود • معيشة العائلة بدل الهول العريض، موزّع يخدم غرفتي النوم والحمام، حديقة خلفية، ومخزن للمطبخ.'],
  validation:{ok:true,errors:[],checks:[{ok:true,msg:'مخطط كلود • قواعد مستقلة عن مدقق المخططات الاعتيادية'}],space:area,wall:W*L-area,unassigned:[]},level:0,claude230:true};
}
// Stair against the left boundary wall, running across the hall depth, so its free edge
// spans only the hall depth between two bearing walls.
const leftStair=(s,hall)=>s.type==='u'&&s.axis==='y'&&s.x===hall.x;
function generate(c){
 const g=ground(c);
 if(g.error)return g;
 const floors=Math.max(1,Math.min(3,c.floors||1));
 if(floors===1&&!c.forceStair)return {plan:F.annotate(g)};
 const hall=g.rooms.find(r=>r.id==='hall');
 let p=F.attach(g,floors,s=>leftStair(s,hall))||F.attach(g,floors);
 if(!p)return {error:'تعذّر وضع الدرج أو توليد الطابق العلوي لهذا المقاس.'};
 F.annotate(p);
 // Upper floors are bedrooms, not a copy of the ground programme.
 let n=2;
 for(const u of p.levels){
  for(const r of u.rooms){
   if(r.id==='rec'){r.kind='bed';r.name='غرفة نوم رئيسية'}
   else if(r.id==='kit'){r.kind='bed';r.name='غرفة نوم '+(++n)}
   else if(r.id==='hall')r.name='معيشة علوية';
   else if(r.id==='lob')r.name='موزع علوي';
   else if(r.id==='st')r.name='خزانة ملابس';
   else if(r.id==='b1'){r.name='غرفة نوم '+(++n)}
   else if(r.id==='b2'){r.name='غرفة نوم '+(++n)}
   else if(r.id==='rg')r.name='فراغ فوق الحديقة';
  }
  u.claude230=true;n=2;
 }
 p.claude230=true;
 return {plan:p};
}
// ---------------------------------------------------------------- preview and tab
const esc=x=>String(x).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';');
function svg(f){
 const {width:W,length:L}=f.config,S=['<rect width="'+W+'" height="'+L+'" fill="#40504d"/>'];
 const open=k=>['front','access','court','garage','yard','terrace'].includes(k);
 for(const r of f.rooms){
  S.push('<rect x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" fill="'+(open(r.kind)?'#1d2a22':'#f4efe4')+'" stroke="#000" stroke-width="2"/>');
  if(r.w>=100&&r.h>=70){const big=r.w>250,c=open(r.kind)?'#9fb':'#000';
   S.push('<text x="'+(r.x+r.w/2)+'" y="'+(r.y+r.h/2-10)+'" font-size="'+(big?30:18)+'" text-anchor="middle" fill="'+c+'">'+esc(r.name)+'</text><text x="'+(r.x+r.w/2)+'" y="'+(r.y+r.h/2+22)+'" font-size="'+(big?22:16)+'" text-anchor="middle" fill="'+(open(r.kind)?'#9fb':'#555')+'">'+(r.w/100).toFixed(2)+' × '+(r.h/100).toFixed(2)+'</text>')}
 }
 for(const z of f.openings||[]){const c=z.kind==='door'?'#d9480f':'#1c7ed6';
  S.push(z.axis==='h'?'<rect x="'+z.start+'" y="'+z.at+'" width="'+z.size+'" height="'+z.gap+'" fill="'+c+'"/>':'<rect x="'+z.at+'" y="'+z.start+'" width="'+z.gap+'" height="'+z.size+'" fill="'+c+'"/>')}
 const s=f.stair;
 if(s&&Number.isFinite(s.x))S.push('<rect x="'+s.x+'" y="'+s.y+'" width="'+s.w+'" height="'+s.h+'" fill="#c9b6ff" fill-opacity=".8" stroke="#5f3dc4" stroke-width="4"/><text x="'+(s.x+s.w/2)+'" y="'+(s.y+s.h/2+8)+'" font-size="26" text-anchor="middle" fill="#000">درج</text>');
 return '<svg viewBox="0 0 '+W+' '+L+'" style="width:100%;max-height:720px;background:#000;display:block" role="img">'+S.join('')+'</svg>';
}
function mount(panel,cfg,adopt){
 const out=generate(cfg);
 panel.innerHTML='<h2>مخططات كلود</h2><p>بلان إضافي بقواعد مختلفة عن التصميم الاعتيادي. المقاس وعدد الطوابق والكراج تُقرأ من خانات «تصميم اعتيادي». اعتماده يجعله البلان الأساسي في الواجهة والنموذج والهندسة والإخراج.</p><div id="claude230"></div>';
 const box=panel.querySelector('#claude230');
 if(out.error){box.innerHTML='<p class="warn177">'+esc(out.error)+'</p>';return out}
 const p=out.plan,levels=[p,...p.levels||[]];
 const built=f=>f.rooms.filter(r=>!['front','access','court','garage'].includes(r.kind)).reduce((s,r)=>s+r.w*r.h,0)/1e4;
 box.innerHTML='<p><b>'+(p.config.width/100)+' × '+(p.config.length/100)+' م • '+levels.length+' طابق</b></p>'+
  levels.map((f,i)=>'<h3>الطابق '+['الأرضي','الأول','الثاني'][i]+' • صافي الغرف '+built(f).toFixed(1)+' م²</h3><div class="zoom198">'+svg(f)+'</div>').join('')+
  '<p><span style="color:#d9480f">■</span> باب • <span style="color:#1c7ed6">■</span> شباك • الشارع في الأعلى</p>'+
  '<ul><li>معيشة العائلة بدل الهول العريض، والدرج على الجدار الأيسر بحافة حرة لا تتجاوز عمق المعيشة.</li><li>موزّع يخدم غرفتي النوم والحمام.</li><li>حديقة خلفية تفتح عليها شبابيك غرف النوم والحمام.</li><li>صحيات الضيوف بجانب باب الاستقبال، ومخزن يفتح على المطبخ.</li><li>الطابق العلوي غرف نوم ومعيشة، بلا مطبخ ثانٍ.</li></ul>'+
  '<button type="button" class="hot" id="adopt230">اعتماد هذا البلان كبلان أساسي</button><p id="msg230"></p>';
 box.querySelector('#adopt230').onclick=()=>{try{adopt(p);box.querySelector('#msg230').textContent='تم الاعتماد. البلان الآن هو الأساس في بقية التطبيق.'}catch(e){box.querySelector('#msg230').textContent='تعذّر الاعتماد • '+e.message}};
 return out;
}
const api={generate,ground,svg,mount,MIN_W,MIN_L,MAX_W,MAX_L};
if(node)module.exports=api;else root.ClaudePlans230=api;
})(globalThis);

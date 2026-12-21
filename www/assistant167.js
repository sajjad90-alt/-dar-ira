(function(root){
'use strict';
const use=(n,k)=>typeof module==='object'?require('./'+n):root[k];
const E=use('engine','HouseEngine'), S=use('smart-edit','SmartEdit'), F=use('floors','HouseFloors'), V=use('vertical','HouseVertical'), B=use('free-edit','FreeEdit'), IQ=use('iraqi','Iraqi166');
const clone=x=>JSON.parse(JSON.stringify(x)), m=n=>(n/100).toFixed(2), fail=msg=>{throw Error(msg)};
const kinds={kit:/مطبخ/,rec:/استقبال|مجلس|ديوانيه/,bed:/نوم/,hall:/هول|صاله/,bath:/حمام|صحيات/,court:/منور/,garage:/كراج|گراج|سياره/,pass:/ممر/};
const norm=s=>S.norm(s).replace(/ة/g,'ه').replace(/(\d)[,،](?=\d)/g,'$1.').replace(/[،,؟!]/g,' ').replace(/\s+/g,' ').trim();
function quantity(s){
 s=s.replace(/خمسه وعشرين/g,'25').replace(/خمسه وثلاثين/g,'35').replace(/خمسه واربعين/g,'45').replace(/واحد متر/g,'1 متر').replace(/واحد ونص متر/g,'1.5 متر').replace(/متر و?نص(?:ف)?/g,'1.5 متر').replace(/متر و?ربع/g,'1.25 متر').replace(/ثلاثه ارباع متر/g,'0.75 متر').replace(/نص(?:ف)? متر/g,'0.5 متر').replace(/ربع متر/g,'0.25 متر').replace(/مترين|متران/g,'2 متر').replace(/خمسين/g,'50').replace(/عشرين/g,'20').replace(/ثلاثين/g,'30').replace(/اربعين/g,'40').replace(/خمسه وعشرين/g,'25').replace(/ثلاثه? امتار/g,'3 متر').replace(/اربع[ه]? امتار/g,'4 متر').replace(/خمسه? امتار/g,'5 متر');
 let a=[...s.matchAll(/(\d+(?:\.\d+)?)\s*(سنتيمتر|سنتي|سانتيمتر|سانتي|سم|امتار|متر|م(?= |$))/g)];
 if(a.length>1)fail('اكتب قياساً واحداً لكل تعديل حتى لا أخلط بين الأبعاد.');
 if(a.length)return Math.round(+a[0][1]*(a[0][2][0]==='س'?1:100));
 if(/\d/.test(s.replace(/(?:نوم|منور)\s*\d+/g,'')))fail('حدّد وحدة الطول بالمتر أو السم.');
 return /(?:^| )ب?متر(?: |$)/.test(s)?100:null
}
function rooms(p,s){
 return Object.keys(kinds).filter(k=>kinds[k].test(s)).sort((a,b)=>s.search(kinds[a])-s.search(kinds[b])).map(k=>{
 let rr=p.rooms.filter(r=>r.kind===k),i=/الثاني/.test(s)?1:/الثالث/.test(s)?2:/الاول/.test(s)?0:null;
 let ordinal=s.match(/(?:نوم|منور)\s*(\d+)(?![\d.]|\s*(?:سم|متر|م\s))/);if(ordinal)i=+ordinal[1]-1;
 if(!rr.length)fail('هذا الفراغ غير موجود في الأرضي.');
 if(rr.length>1&&i===null)fail('أي فراغ تقصد؟ اكتب الاسم مع الترتيب مثل غرفة النوم الثانية أو المنور الأول.');
 return rr[i??0]||fail('هذا الرقم غير موجود في البلان.')
 })
}
function ground(p){let q=clone(p);delete q.stair;delete q.levels;q.config.floors=1;return q}
function complete(p,q,config=p.config,keep=false){
 if(!q)return null;
 q.config={...config,floors:1};q.level=0;q.notes=[];delete q.free;delete q.iraqInfo;
 q.validation=E.validate(q);if(!q.validation.ok)return null;
 q.variant='محادثة البلان';let n=config.floors||1;
 let z=n>1?F.attach(q,n):V.annotateSanitary(keep?q:F.annotate(q));
 if(!z||[z,...(z.levels||[])].some(f=>f.validation?.ok===false))return null;
 return z
}
function desc(p,q){
 let out=[];
 for(const r of q.rooms){let b=p.rooms.find(x=>x.id===r.id);if(!b||b.kind!==r.kind)continue;
 for(const k of ['w','h'])if(b[k]!==r[k])out.push((k==='w'?'عرض ':'عمق ')+r.name+' من '+m(b[k])+' إلى '+m(r[k])+' م')}
 return out.join('، ')
}
function resize(p,s,rr){
 const d=/طول|عمق|طوليا/.test(s)?'h':'w',a=rr[0],b=rr[1],cut=/صغر|قلل|انقص|نقص|ضيق|قلص|اخذ/.test(s.split(/\sو(?=\s*(?:كبر|صغر|وسع|قلل|زيد|نقص))/)[0]);
 let n=quantity(s),max=/اقصى|ما يمكن|مايمكن|قدر الامكان/.test(s);
 if(n===null&&!max)fail('كم تريد التغيير؟ مثلاً كبّر عرض المطبخ ٢٥ سم.');
 if(!max&&(!n||n>5000||/-\s*\d/.test(s)))fail('أدخل قياساً موجباً ضمن أبعاد الأرض.');
 if(rr.length>2||b&&!( /(?:صغر|قلل|نقص|ضيق|قلص|علي حساب|على حساب|من |اخذ)/.test(s)&&/كبر|وسع|زيد|زود|اضف|زد/.test(s)))fail('حدد من يأخذ المساحة ومن يصغر، مثلاً كبّر المطبخ ٢٥ سم وصغّر الاستقبال.');
 if(b&&/عرض/.test(s)&&/طول|عمق/.test(s))fail('تبادل المساحة يحتاج اتجاهاً واحداً للغرفتين.');
 let abs=/الى|ليصبح|يصير|خلي|اجعل/.test(s)&&!/اكبر|اصغر|اوسع/.test(s)&&!/بمقدار|زياده/.test(s);
 let delta=abs?n-a[d]:(cut?-1:1)*n;
 if(!max&&!delta)fail('البعد الحالي يطابق الطلب.');
 let base=ground(p),lim=E.limits(p.config);
 let min=r=>r.kind==='rec'?(d==='w'?lim.rw:lim.rl):r.kind==='kit'?200:r.kind==='garage'?(d==='w'?275:500):r.kind==='court'?80:1;
 let donor=cut?a:b;
 let why=donor?'المتاح من '+donor.name+' حتى الحد الأدنى '+m(min(donor))+' م هو '+Math.max(0,donor[d]-min(donor))+' سم. ':'';
 function tryStep(step){
   let constraints={};for(let r of rr){let v=r[d]+(r===a?step:-step);if(v<min(r))return null;constraints[r.id]={[d]:{n:v,mode:'exact'}}}
   try{
    let rec=base.rooms.find(t=>t.kind==='rec'),kit=base.rooms.find(t=>t.kind==='kit');
    if(d==='w'&&rec&&kit&&rr.every(t=>['rec','kit'].includes(t.kind))){
      let [left,right]=rec.x<kit.x?[rec,kit]:[kit,rec],joint=left.x+left.w,gap=right.x-joint;
      // An entrance between the two rooms translates as one bay. Restrict
      // the coordinate remap to the facade row so rear bedrooms stay intact.
      const entry=base.rooms.find(r=>r.id==='entry'&&r.kind==='pass');
      const aligned=entry&&joint+p.config.inner===entry.x&&entry.x+entry.w+p.config.inner===right.x;
      if((gap===p.config.inner||aligned)&&left.y+left.h===right.y+right.h){
        let dx=left.id===a.id?step:-step;
        let x={[joint]:joint+dx,[right.x]:right.x+dx},stop=left.y+left.h;
        if(aligned){x[entry.x]=entry.x+dx;x[entry.x+entry.w]=entry.x+entry.w+dx}
        let car=base.rooms.find(t=>t.kind==='garage');
        if(car&&car.x===right.x&&car.w-dx<275)x[car.x+car.w]=car.x+dx+275;
        if(car&&car.x+car.w===joint&&car.w+dx<275)x[car.x]=joint+dx-275;
        let trial=S.reflow(base,{constraints,frontMove:{x,stop}},false);
        if(trial&&trial.rooms.every(t=>t.kind!=='garage'||t.w>=275)){
          let accepted=complete(p,trial);if(accepted)return accepted
        }
      }
    }
    let q=S.reflow(base,{constraints},false);if(!q)return null;
    return complete(p,q)
   }catch{return null}
 }
 let z=max?null:tryStep(delta);
 if(z){
 const oldEntry=p.rooms.find(t=>t.id==='entry'),newEntry=z.rooms.find(t=>t.id==='entry');
 const shifted=rr.length===2&&rr.every(r=>['rec','kit'].includes(r.kind))&&oldEntry&&newEntry&&
   ['y','w','h'].every(k=>oldEntry[k]===newEntry[k])&&oldEntry.x!==newEntry.x;
 const extra=z.rooms.some(r=>!rr.some(t=>t.id===r.id)&&!['front','access'].includes(r.kind)&&
  !(r.id==='entry'&&shifted)&&!p.rooms.some(o=>o.id===r.id&&['x','y','w','h'].every(k=>r[k]===o[k])));
 const note=shifted?'، تحرّك المدخل وبوابته '+Math.abs(newEntry.x-oldEntry.x)+' سم إلى '+(newEntry.x>oldEntry.x?'اليمين':'اليسار')+' وبقي عرضه ثابتاً.':'';
 return {plan:z,message:desc(p,z)+note,review:extra}
}
 let sign=max?1:Math.sign(delta),cap=Math.min(max?p.config[d==='w'?'width':'length']:Math.abs(delta)-1,donor?donor[d]-min(donor):500);
 for(let step=Math.floor(cap/5)*5;step>=5;step-=5){
  let q=tryStep(sign*step);if(q)return {plan:q,review:true,message:(max?'أكبر تعديل وجدته بخطوات ٥ سم ضمن نطاق البحث. ':why+'تعذّر القياس المطلوب. أقترح '+step+' سم. ')+desc(p,q)}
 }
 fail(why+'لم أجد تعديلاً ضمن حدود الغرف والفتحات والدرج. جرّب تغيير العمق أو اختيار توزيع آخر.')
}
function advise(p){
 let r=k=>p.rooms.find(x=>x.kind===k),a=r('rec'),b=r('kit'),h=r('hall'),l=E.limits(p.config);
 let s=[];if(a&&b){let spare=a.w-l.rw;s.push('عرض المطبخ '+m(b.w)+' م والاستقبال '+m(a.w)+' م. '+(spare>0?'فرق عرض الاستقبال عن الحد الأدنى '+spare+' سم. جرّب معاينة توسيع المطبخ قبل التنفيذ.':'الاستقبال عند حد العرض الأدنى أو دونه. حافظ عليه وجرّب تعديل عمق المطبخ.'))}
 if(h)s.push('مساحة الهول '+(use('orthogonal','HouseOrthogonal').area(h)/1e4).toFixed(1)+' م²'+(p.stair?' وتشمل مساحة الدرج.':'.'));
 if(p.rooms.some(x=>x.kind==='pass'&&x.id!=='entry'))s.push('جرّب «تصميم ثاني بممرات أقل» وقارن المساحة مع المخطط الحالي.');
 return s.join(' ')||'راجع مسار دخول العائلة والضيوف وإنارة الغرف قبل اعتماد التصميم.'
}
const maxHall=s=>/ما يمكن|مايمكن|اقصى|قدر الامكان/.test(s)&&!/عرض|عمق|طول/.test(s);
function handle(p,input){
 let s=norm(input);if(!p||!s)fail('اختر بلاناً واكتب طلبك.');
 if(/^(?:تراجع|ارجع|رجع|الغ اخر|عوده)/.test(s))return {undo:/خطوتين|مرتين/.test(s)?2:+(s.match(/\d+/)?.[0]||1)};
 if(/^(?:لا |مو |بدون تعديل|هل |ليش|لماذا|كم |شكد|شنو|اقترح|نصيحه|حلل|راجع|قيم)/.test(s))return {message:advise(p)};
 if(/(?:لا تغير|لا تحرك|لا تصغر|بدون تغيير|بدون تصغير|ولا |ما اريد)/.test(s))fail('حدّد تعديلاً واحداً. لا أستطيع ضمان الشرط الإضافي تلقائياً.');
 if(/الطابق|الدور|العلوي/.test(s))fail('المحادثة تعدّل الأرضي وتعيد حساب الطوابق العليا تلقائياً.');
 if(p.manualOrthogonal)fail('استخدم محرر الجدران للحفاظ على تعديلاتك اليدوية.');
 if(/(?:ثم|بعدها|و(?:احذف|انقل|حرك|بدل|اضف|اعكس))/.test(s))fail('نفّذ كل طلب وحده، أو اجمع تكبير غرفة وتصغير أخرى بقياس مشترك.');
 if(/تصميم ثاني|تصميم اخر|بلان ثاني|خارطه ثانيه|توزيع جديد|بديل جديد/.test(s)){
 let area=x=>x.rooms.filter(r=>r.kind==='pass'&&r.id!=='entry').reduce((v,r)=>v+use('orthogonal','HouseOrthogonal').area(r),0);
 let q=IQ.generate(p.config,/ممر/.test(s)?'compact':/خصوص/.test(s)?'privacy':'balanced').plans.find(t=>JSON.stringify(t.rooms)!==JSON.stringify(p.rooms)&&(!/ممر/.test(s)||area(t)<area(p)));
 if(!q)fail('لم أجد بديلاً مختلفاً يحقق الطلب.');return {plan:q,review:true,message:'توزيع بديل للمقارنة. مساحة الممرات '+(area(q)/1e4).toFixed(1)+' م².'}}
 if(p.rooms.some(r=>r.tiles)){
  if(/اعكس/.test(s)&&p.frontage182){
   const q=complete(p,E.frontage.reflect(ground(p)));
   if(q)return {plan:q,review:true,message:'عكس المخطط أفقياً.'}
  }
  fail('استخدم محرر الجدران لضبط الأجزاء غير المستطيلة.');
 }
 if(/حمام|صحيات/.test(s)&&/درج|سلم/.test(s)&&/قرب|جنب|يم |بجانب|بالقرب|قريب/.test(s)){
 if(!p.stair)fail('لا يوجد درج في المخطط الحالي.');
 function distance(q){let a=q.stair,b=q.rooms.find(r=>r.kind==='bath');if(!a||!b)return Infinity;return Math.hypot(Math.max(0,a.x-b.x-b.w,b.x-a.x-a.w),Math.max(0,a.y-b.y-b.h,b.y-a.y-a.h))}
 let found=[...IQ.generate(p.config,'compact').plans,...E.generate(p.config).plans].sort((a,b)=>distance(a)-distance(b))[0];
 if(!found||distance(found)>=distance(p))fail('لم أجد بديلاً يقرّب الحمام من الدرج أكثر مع الحفاظ على البرنامج.');
 return {plan:found,review:true,message:'مقترح إعادة توزيع كاملة يقرّب الحمام من الدرج. أقصر مسافة هندسية بين حدودهما تنخفض من '+m(distance(p))+' إلى '+m(distance(found))+' م.'}
 }
 if(/درج|سلم/.test(s)){
 if(/حمام|صحيات/.test(s))fail('لا أستطيع تأكيد ملاءمة الحمام تحت الدرج تلقائياً. يلزم فحص الخلوص والتهوية بالمقطع.');
 if(!p.stair)fail('لا يوجد درج في المخطط الحالي.');
 let right=/يمين|ايمن/.test(s);if(!right&&!/يسار|ايسر/.test(s))fail('حدد يسار الهول أو يمينه.');
 let q=complete(p,ground(p),{...p.config,stair:right?'جانب أيمن':'جانب أيسر'}),h=q?.rooms.find(r=>r.kind===(q.stair?.host||'hall'));
 if(!h||(q.stair.x+q.stair.w/2>h.x+h.w/2)!==right||JSON.stringify(q.stair)===JSON.stringify(p.stair))fail('لم أجد موضعاً جديداً بالجهة المطلوبة يحافظ على فتحات الهول والوصول للدرج.');
 return {plan:q,review:true,message:'راجع موقع الدرج الجديد واتصاله بالطوابق العليا.'}}
 if(/احذف|الغ |اضف|شيل/.test(s)&&/نوم|كراج/.test(s)){
 let add=/اضف/.test(s),cfg={...p.config};if(/نوم/.test(s)){cfg.beds+=add?1:-1;if(cfg.beds<0||!cfg.beds&&cfg.floors===1)fail('يجب إبقاء غرفة نوم واحدة على الأقل بالبيت.')}else{if(cfg.garage===add)fail('حالة الكراج مطابقة للطلب.');cfg.garage=add}
 let q=E.generate(cfg).plans[0];if(!q)fail('لم أجد توزيعاً مطابقاً مع برنامج الغرف المطلوب.');return {plan:q,review:true,message:'إعادة توزيع كاملة. غرف نوم الأرضي '+q.config.beds+'، '+(q.config.garage?'مع كراج.':'دون كراج.')}}
 let rr=rooms(p,s);
 if(/باب|شباك|نافذه/.test(s)){
 let kind=/باب/.test(s)?'door':'window',ops=p.openings.filter(o=>o.kind===kind&&rr.every(r=>[o.a,o.b].includes(r.id)));
 let n=quantity(s);if(ops.length!==1||!n||!/حرك|انقل|ازح/.test(s))fail('حدّد فتحة واحدة باسم الغرفتين ومسافة واتجاه الحركة.');
 let o=ops[0],hor=o.axis==='h';if(!(hor?/يمين|يسار/:/فوق|تحت|امام|خلف/).test(s))fail(hor?'حدد يمين أو يسار.':'حدد نحو الأمام أو الخلف.');
 let q=ground(p),i=p.openings.indexOf(o),start=o.start+n*(/يمين|خلف|تحت/.test(s)?1:-1);q.openings[i].start=start;
 try{q=complete(p,B.normalize(q),p.config,true)}catch{q=null}
 if(!q||q.openings[i]?.start!==start)fail('الحركة تتعارض مع حدود الفتحة أو الجدار أو الدرج.');
 return {plan:q,message:'تحريك الفتحة '+n+' سم على جدارها.'}}
 if(/بدل|اعكس/.test(s)){
 let swap=/بدل/.test(s);if(swap&&rr.length!==2)fail('اذكر اسم الفراغين المطلوب تبديلهما.');
 let q=ground(p);
 if(swap){let [a,b]=rr.map(r=>q.rooms.find(t=>t.id===r.id));for(let k of ['name','kind'])[a[k],b[k]]=[b[k],a[k]]}
 else{for(let r of q.rooms)r.x=q.config.width-r.x-r.w;for(let o of q.openings)if(o.axis==='h')o.start=q.config.width-o.start-o.size}
 try{q=complete(p,B.normalize(q))}catch{q=null}
 if(!q)fail('لا يحقق التبديل ضوابط الغرف أو الوصول أو الفتحات.');return {plan:q,review:true,message:swap?'تبديل وظيفتي الفراغين.':'عكس المخطط أفقياً.'}}
 if(maxHall(s)&&rr.length===1&&rr[0].kind==='hall'){
 let candidates=[];for(let axis of ['عرض','عمق'])try{candidates.push(resize(p,'كبر '+axis+' الهول ما يمكن',rr))}catch{}
 const area=z=>{let h=z.plan.rooms.find(t=>t.kind==='hall');return h.w*h.h};
 if(candidates.length)return candidates.sort((a,b)=>area(b)-area(a))[0]
 }
 if(rr.length&&/كبر|وسع|زيد|زود|زد |صغر|ضيق|نقص|قلل|اجعل|خلي|عرض|عمق|طول/.test(s))return resize(p,s,rr);
 fail('جرّب «كبّر عرض الاستقبال ٢٥ سم وصغّر المطبخ» أو «اعكس البلان». لم يتغير المخطط.')
}
let api={handle,advise,norm,quantity,desc};if(typeof module==='object')module.exports=api;else root.DarChat167=api
})(globalThis);

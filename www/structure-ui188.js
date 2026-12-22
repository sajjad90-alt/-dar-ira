(function(root){
'use strict';
const S=root.Structure188,esc=x=>String(x).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';'),num=(v,n=2)=>Number(v).toFixed(n),floor=i=>['الأرضي','الأول','الثاني'][i],id=k=>'eng188'+k;
const options=(k,title,list,v)=>'<label>'+title+'<select id="'+id(k)+'">'+list.map(([a,b])=>'<option value="'+a+'" '+(a===v?'selected':'')+'>'+esc(b)+'</option>').join('')+'</select></label>';
const field=(k,title,v)=>'<label>'+esc(title)+'<input type="number" min="0" step="any" inputmode="decimal" dir="ltr" id="'+id(k)+'" value="'+(Number.isFinite(v)?v:'')+'"></label>';
const note=t=>'<p class="warn177">'+t+'</p>',card=(title,body)=>'<section class="card177"><h3>'+title+'</h3>'+body+'</section>';
const spec=(d,s)=>'<bdi dir="ltr">Ø'+d+' @ '+s+' mm</bdi>';
function review192(a){
 const list=a.walls.flatMap((w,i)=>{
  const issues=[];
  if(w.gap)issues.push('محور منقطع');
  else if(a.c.soil){
   if(w.edge)issues.push('لا مركزي • تحقّق من شدّاد أو أساس مشترك');
   if(w.overlap)issues.push('تداخل شريطين');
   if(!w.foot||w.foot.blocked)issues.push('تعذّر توحيد الأساس');
  }
  const failed=w.rows.filter(r=>!r.beam).map(r=>floor(r.i));
  if(failed.length)issues.push('رباط '+failed.join('، '));
  return issues.length?['<button type="button" data-check="'+i+'">ج'+(i+1)+' • '+issues.join(' / ')+'</button>']:[];
 });
 return (a.c.soil?'':note('أدخل تحمّل التربة الإجمالي المسموح لتفعيل فحص الأساسات.'))+
 (list.length?'<details><summary>محاور لم تُحسم بعد ('+list.length+')</summary>'+list.join('')+'</details>':'')+
 '<button type="button" id="jumpGrid192">عرض مسقط تسليح السقف</button>';
}
function serviceReport(a,s){
 const d=s.service[0];
 const row=v=>'<p><b>'+esc(v.name)+' • '+floor(v.i)+'</b> • '+num(v.span/1000)+' م<br>الحي الآني '+num(v.live)+' مم • الإضافي طويل الأمد '+num(v.delayed)+' مم<br>'+ (v.postLimit?'بعد التركيب '+num(v.post)+' / '+num(v.postLimit):'الحي '+num(v.live)+' / '+num(v.liveLimit))+' مم • '+num(v.ratio*100,1)+'٪</p>';
 return '<h4>الترخيم الحاكم • ACI 24.2</h4>'+row(d)+
 (s.ratio>1?note('لم يكفِ الحديد المتاح عند ٢٠ سم. '+(s.trialLength?'جرّب تقصير البحر الحاكم إلى '+num(s.trialLength/1000)+' م أو أقل بمسند مصمم. هذا تقدير لشريحة واحدة يتطلب إعادة تحليل المنشأ.':'عدّل الإسناد وأعد التحليل.')):'<p>تحقق حد الترخيم في فحص الشرائح وحده.</p>')+
 '<details><summary>التفاصيل وفرضيات الحساب</summary><p>شرائح مترية بسيطة مستقلة للفحص الإضافي، والشرفة كابولي. طول الشريحة القصير مع سماكة الجدار، ولا يمثل محاكاة تشقق السقف المتصل. عزم التشقق '+num(d.Mcr)+' kN·m/m. استُعمل القصور الفعال حسب 24.2.3.5 ومعامل خمس سنوات فأكثر حسب 24.2.4.1، دون خصم أي هبوط سابق لتركيب التشطيبات. الحي المستمر '+num(a.c.sustained,0)+'٪.</p><p>فحص تباعد التشقق حسب 24.3.2 بفرض fs = 280 MPa • الحد '+num(S.crackLimit(a.c,a.c.cover+s.bar),1)+' مم.</p>'+s.service.slice(1).map(row).join('')+'</details>';
}
function schedule(a){
 const {slab:s,beam:b,foot:f}=a.common;
 const line=(title,v,total,desc)=>'<p><strong>'+title+'</strong> • '+(v?.used||0)+' من '+total+'<br>'+(v?desc:'لا يوجد مقطع قابل للتوحيد')+'</p>';
 const critical=a.decks.reduce((x,y)=>Math.max(x.pos,x.neg)>=Math.max(y.pos,y.neg)?x:y);
 return card('حالة التحقق',note('الفحوص غير المكتملة تمنع اعتماد المخطط للتنفيذ.')+
 '<details><summary>ماذا يشمل الحساب؟</summary><p>حُسب اتزان الأحمال الرأسية وعزوم الشبكة وقص الشرائح وضغط التربة عند توفر التحمل. تظهر حالات التعذر منفصلة.</p><p>حساب الترخيم تقريبي على شرائح منفصلة. لم يُحسم سلوك البلاطة المتشققة ثنائية الاتجاه وعرض الشقوق والتثبيت والوصلات والالتواء وردود فعل الدرج وأمان الجدران والهبوط والرياح والزلازل. راجع المدونة النافذة للمشروع.</p></details>')+
 card('السقف الموحّد • كل الطوابق',
 '<strong class="big177">سمك ثابت '+a.roofH/10+' سم</strong><p>أكبر بحر قصير '+num(a.longest/100)+' م</p>'+
 (!s?note('تعذّر إيجاد شبكة مشتركة ضمن حدود الفحص. لم يُرفع السمك.'):'')+
 (s?serviceReport(a,s):note('تعذّر إيجاد شبكة ضمن القطر والغطاء والقص. اختبر إضافة جسر فعلي يقصّر البحر وأعد توزيع الأحمال.'))+
 (s?'<p>'+(s.ratio>1?'محاولة غير مستوفية للترخيم':'تسليح أولي للانحناء')+' • شبكتان علوية وسفلية بالاتجاهين<br><strong>'+spec(s.bar,s.pitch)+'</strong></p><p>العزم الحاكم • '+floor(critical.i)+' • '+num(s.M)+' kN·m/m</p>':'')+
 '<small>تحليل شبكة متعامدة لكل سقف مع فحص شرائح احتياطي. يلزم تفصيل الفتحات والحواف خارج هذا الحساب.</small>')+
 card('نطاق التوحيد • المشمول من الإجمالي',
 line('السقف · طوابق',s,a.decks.length,s&&('الوجهان والاتجاهان '+spec(s.bar,s.pitch)))+
 line('الأساس · مقاطع بارتفاع '+a.c.fh/10+' سم',f,a.walls.length,f&&('عرضي '+spec(f.bar,f.pitch)+'<br>طولي '+spec(f.bar,f.second)))+
 line('الرباط · ارتفاع '+a.bh/10+' سم',b,a.walls.flatMap(w=>w.rows).length+a.frames.length,b&&('سفلي '+b.count+'Ø'+b.bar+' • علوي على الجدران 2Ø'+b.bar+'<br>أتاري Ø10 كل '+Math.min(b.pitch,100)+' مم • لرباط الدرج نفس العدد السفلي في الأعلى أيضاً على طول الرباط'))+
 '<small>التباعد حد أقصى من مركز إلى مركز. الأعداد تخص المقاطع المفحوصة عبر الطوابق. لا تعمّم الجدول على أي جزء مستبعد. افحص المساند والعزوم السالبة والتثبيت مستقلاً.</small>');
}
function mesh(W,H,cover,s,other,horiz,foot=false){
 const inset=cover+s.bar/2,dx=W-2*inset,dy=H-2*inset;
 if(dx<=0||dy<=0)return note('راجع الغطاء وأبعاد القطاع.');
 const nx=Math.ceil(dx/(horiz?other:s.pitch)),ny=Math.ceil(dy/(horiz?s.pitch:other));
 const k=Math.min(266/W,175/H),x=150-W*k/2,y=12;
 const color='#ae4615',blue='#086594';
 let svg='<svg viewBox="0 0 300 '+(H*k+24)+'" aria-label="مسقط شبكة التسليح السفلية"><rect x="'+x+'" y="'+y+'" width="'+W*k+'" height="'+H*k+'" fill="#f3f6f4" stroke="#526865"/>';
 for(let i=0;i<=ny;i++)svg+='<path d="M'+(x+inset*k)+' '+(y+(inset+dy*i/ny)*k)+'h'+dx*k+'" stroke="'+color+'" stroke-width="1.6"/>';
 for(let i=0;i<=nx;i++)svg+='<path d="M'+(x+(inset+dx*i/nx)*k)+' '+(y+inset*k)+'v'+dy*k+'" stroke="'+blue+'" stroke-width="1.6"/>';
 const label=(c,name,main,n)=>'<div style="color:'+c+'"><b>'+name+'</b> · '+(foot?(main?'رئيسي':'توزيع'):'لكل وجه')+'<br>'+spec(s.bar,main?s.pitch:other)+' '+(n?' • '+n+' قضيباً':'')+'</div>';
 return '<h4 class="mesh190">'+(foot?'شبكة الأساس السفلية • الجدار موازٍ للأزرق':'توزيع كل شبكة • علوي وسفلي')+'</h4>'+svg+'</svg>'+
 label(color,'↔ عرضي',horiz,foot?0:ny+1)+label(blue,'↕ طولي',!horiz,nx+1)+
 (foot?'<small>جزء توضيحي بطول متر. العرضي يعبر عرض الأساس والطولي يمتد مع الجدار. لا يشمل التصميم الانحناء الطولي أو الشدّادات.</small>':'<small>عدد القضبان ضمن الفضاء الصافي. اتجاه الطول من الشارع إلى الخلف.</small>');
}
function compare190(w,a,alt){
 const row=(v,A)=>{
  const q=v.foot,ok=q&&!v.edge&&!v.overlap&&!q.blocked;
  return '<div style="padding:10px;border-radius:10px;background:'+(A===a?'#dcf3ed':'#f4f5f4')+'"><strong>ارتفاع '+A.c.fh/10+' سم'+(A===a?' • مختار':'')+'</strong><br>'+
  (q?'عرض '+q.B/10+' سم<br>':'')+(ok?'عرضي '+spec(q.bar,q.pitch)+'<br>طولي '+q.n+'Ø'+q.bar+' كل '+num(q.spacing,1)+' مم':footingStatus(v,A))+'</div>';
 };
 const other=alt.walls.find(v=>v.axis===w.axis&&v.at===w.at&&v.lo===w.lo&&v.hi===w.hi);
 const q=w.foot;
 return !a.c.soil?'':card('مقارنة الأساس على المحور المحدد',row(w,a)+row(other,alt)+
 '<button type="button" id="switch190">اختيار ارتفاع '+alt.c.fh/10+' سم لكل الأسس</button>'+
 (q&&!w.edge&&!w.overlap&&!q.blocked?mesh(q.B,1000,a.c.fcov,q,q.longPitch,true,true):note('تسليح الأساس متوقف لهذا المقطع. لا تستخدم شبكة الأساس الوسطي هنا.')));
}
function ring190(s,clear){
 if(!clear)return '';
 const L=clear*1000,k=260/L,z=s.zone;
 let graph='<svg viewBox="0 0 300 86" aria-label="توزيع الأتاري بين وجهي المسند"><rect x="20" y="18" width="260" height="46" fill="#e0eee9" stroke="#305857"/>';
 for(const start of [20,280-z*k])graph+='<rect x="'+start+'" y="18" width="'+z*k+'" height="46" fill="#ffe3bf"/>';
 const points=new Set();
 for(let d=s.edge/2;d<z;d+=s.edge){points.add(d);points.add(L-d)}
 points.add(z);points.add(L-z);
 const n=Math.ceil((L-2*z)/s.pitch);
 for(let j=1;j<n;j++)points.add(z+(L-2*z)*j/n);
 for(const d of points)graph+='<path d="M'+(20+d*k)+' 21v40" stroke="#184d53" stroke-width="1.6"/>';
 return graph+'<path d="M20 25h260M20 57h260" stroke="#b84c14" stroke-width="2.6"/></svg><small>توزيع تقريبي للأتاري • البرتقالي قرب المساند</small>';
}
// One drawing per level. All bars use the same pitch and datum across support lines.
function slabPlan(a,i,mode='grid'){
 const d=a.decks[i],s=a.common.slab;
 const {W,H,cells,supports,sides,balconies}=d;
 const path=cells.map(t=>'M'+t.x+' '+t.y+'h'+t.w+'v'+t.h+'h-'+t.w+'Z').join('');
 const line=(t,color,w,dash='')=>'<path d="M'+(t.axis==='x'?t.at+' '+t.lo+'V':t.lo+' '+t.at+'H')+t.hi+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
 const mesh=s?'<path stroke="#096c7d" stroke-width="2.1" d="'+Array.from({length:Math.ceil(W*10/s.pitch)},(_,j)=>'M'+(j+.5)*s.pitch/10+' 0V'+H).join('')+'"/><path stroke="#af5326" stroke-width="2.1" d="'+Array.from({length:Math.ceil(H*10/s.pitch)},(_,j)=>'M0 '+(j+.5)*s.pitch/10+'H'+W).join('')+'"/>':'';
 const overlay=mode==='grid'?mesh:(d.tension?.[mode]||[]).map((paths,index)=>'<path d="'+paths.join('')+'" stroke="'+(index?'#096797':'#be471b')+'" fill="none" stroke-width="7"/>').join('');
 const svg='<svg viewBox="-8 -8 '+(W+16)+' '+(H+16)+'" style="width:100%;max-height:580px" aria-label="شبكة واحدة مستمرة فوق الرباطات"><defs><clipPath id="deck194"><path d="'+path+'"/></clipPath></defs><g clip-path="url(#deck194)"><rect width="100%" height="100%" fill="#f1f5ec"/>'+
 supports.map(t=>line(t,'#98b3ad',t.t)).join('')+balconies.map(b=>'<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" fill="#ffdeb4"/>').join('')+overlay+
 supports.map(t=>line(t,'#163e44',3,'10 8')).join('')+'</g>'+sides.filter(t=>!t.framed).map(t=>line(t,t.supported?'#087755':'#c36a1d',9,t.supported?'':'12 8')).join('')+
 (d.trimmers||[]).map(t=>line(t,'#7036a1',10)).join('')+
 (d.st?'<text text-anchor="middle" font-size="'+Math.min(45,d.st.w/3)+'" x="'+(d.st.x+d.st.w/2)+'" y="'+(d.st.y+d.st.h/2)+'">درج</text>':'')+'</svg>';
 const cant=balconies.length>0;
 return '<h3>سقف '+floor(i)+' • '+num(d.area)+' م²</h3>'+options('layer194','عرض السقف',[['grid','التسليح المستمر'],['x','مواضع الشد • عرضي'],['y','مواضع الشد • طولي']],mode)+(mode==='grid'?'':'<p><b style="color:#be471b">برتقالي • شد علوي</b> | <b style="color:#096797">أزرق • شد سفلي</b></p><small>إشارة العزم في الشبكة لحالة 1.2D + 1.6L فقط. الفراغات بين الخطوط لا تمثّل قطع الحديد.</small>')+'<small>الشارع أعلى المسقط • خطوط الرباطات داكنة متقطعة</small>'+svg+
 (s&&mode==='grid'?'<p>شبكتان مستمرتان • '+spec(s.bar,s.pitch)+'<br>الأزرق طولي والبني عرضي في كل وجه. تمر القضبان فوق الرباط وتُربط بقفصه وفق تفاصيل التثبيت.</p>':'')+
 (d.st?'<p>الأخضر فوق جدار. البنفسجي رباط معلّق يمتد إلى مسنده بلا جدار أو أساس تحته. البرتقالي المتقطع حافة لم يتأكد إسنادها.</p>':'')+
 (d.trimmers||[]).map((t,j)=>'<div style="border-right:4px solid #7036a1;padding:0 10px"><b>رباط الدرج '+(j+1)+' • '+(t.axis==='x'?'طولي':'عرضي')+' • '+num(t.clear,3)+' م</b><p>العزم الموجب '+num(t.pos)+' والسالب −'+num(t.neg)+' kN·m<br>القص '+num(t.V)+' kN</p>'+(t.beam?'<p>ترخيم تقديري '+num(t.beam.movement.value)+' / '+num(t.beam.movement.limit)+' مم • مقاومة القص مع الأتاري '+num(t.beam.phiTotalV)+' kN</p><p>مقترح أولي لكل وجه علوي وسفلي <b dir="ltr">'+t.beam.count+'Ø'+t.beam.bar+'</b> • أتاري Ø10 كل '+t.beam.pitch+' مم</p>':note(a.bh===300?'جرّب قطاع ٤٠ سم وأعد الحساب. إذا بقي التعذر أضف مسنداً خارج مسار الدرج.':'عند ٤٠ سم يلزم اختبار زيادة العرض أو إضافة مسند فعلي خارج مسار الدرج وإعادة التحليل.'))+'</div>').join('')+
 (d.trimmers?.length?'<small>يشمل وزن الجزء النازل وتأثير صلابته. يلزم تدقيق اتصال الرباط والتواء المسند وأحمال قلبات الدرج والبسطات.</small>':'')+
 (d.transferred?'<details><summary>اتزان السقف وردود الأفعال</summary><p>الحمل الكلي ← المنقول للجدران (kN)</p><p>دائم '+num(d.total[0])+' ← '+num(d.transferred[0])+'<br>حي '+num(d.total[1])+' ← '+num(d.transferred[1])+'</p><p>أقصى إزاحة رأسية مرنة '+num(d.grossMM)+' مم. مقطع إجمالي غير متشقق تحت الحمل الخدمي الكامل. لا تثبت تحقق حد الترخيم بعد التشقق والزحف.</p></details>':'')+
 (cant?'<p>الشرفة باللون الرملي. الحديد العلوي يمتد داخل البحر الخلفي.</p>':'')+
 (d.error?note(esc(d.error)):'<p>غلاف العزوم لكل متر<br>موجب '+num(d.pos)+' • سالب −'+num(d.neg)+' kN·m/m</p>')+
 '<h4>مقطع توضيحي للاستمرار</h4>'+
 '<svg viewBox="0 0 340 149" aria-label="مرور الشبكتين عبر مقاطع الرباط"><path fill="#c7d9d5" stroke="#264845" d="M6 34H334V68H317V98H297V68H194V98H174V68H79V98H59V68H6Z"/>'+
 '<path stroke="#a54418" stroke-width="3" fill="none" d="M11 55V42H328V55"/><path stroke="#086b83" stroke-width="3" fill="none" d="M11 58H328"/>'+
 '<path stroke="#214b4a" fill="none" stroke-width="2" d="M63 45H75V92H63ZM178 45H190V92H178ZM301 45H313V92H301Z"/>'+
 '<g text-anchor="middle" font-size="12"><text x="56" y="22" fill="#90370b">كابولي</text><text x="184" y="22" fill="#90370b">شد علوي عند العزم السالب</text><text x="130" y="115" fill="#086b83">شد سفلي في البحر</text><text x="264" y="137">رباط فوق الجدار</text></g></svg>'+
 '<small>مقطع مفاهيمي لشرفة وبحرين. عند العزم السالب يكون الضغط أسفل، وعند الموجب يكون أعلى. يلزم تدقيق التثبيت والربط والتراكب عند الرباطات. لا يحدد الرسم أطوال القص أو الثني.</small>'+
 balconies.map(b=>'<p>شرفة • بروز '+b.h+' سم • عند الجذر −'+num(b.M)+' kN·m/m • قص '+num(b.V)+' kN/m</p>').join('')+
 (d.sum?'<details><summary>اتزان السقف والقص الموضعي</summary><p>أحمال الخدمة '+num(d.total[0]+d.total[1])+' kN • مجموع ردود الأفعال '+num(d.sum[0]+d.sum[1])+' kN</p><p>غلاف قص الشريحة '+num(d.shear)+' kN/m • ذروة العناصر المحلية '+num(d.localShear)+' kN/m</p><small>الذروة حساسة للشبكة وتتطلب مراجعة تفصيلية عند الحواف والزوايا والمساند.</small></details>':'');
}
function failure191(p){
 return esc(floor(p.i)+' • '+p.r.name+' • بحر '+num(p.span)+' م • سماكة '+p.h/10+' سم — '+(p.reason||'تعذّر توحيد الشبكة، راجع القطاع منفرداً'));
}
function footingStatus(w,a){
 if(w.gap)return 'الجدار العلوي منقطع. يلزم تحديد الجسر الناقل قبل حساب الأساس.';
 if(!a.c.soil)return 'أدخل تحمّل التربة المسموح من التقرير، وحدّد وحدته ثم اضغط «احسب وحدّث النتائج».';
 if(w.noRoom)return 'عرض الشريط المطلوب يتجاوز حدود الأرض.';
 if(!w.foot){
  if(a.c.soil*a.c.unit<=a.c.surcharge+a.c.rc*a.c.fh/1000)return 'التحمل المُدخل لا يغطي وزن الأساس والردم. تأكد من الوحدة ومن كون التحمل إجمالياً. إذا تأكدت القيمة اطلب تقييماً جيوتكنيكياً لنظام تأسيس بديل.';
  if(w.blockers?.length)return 'توقّف حساب الأساس بسبب فحص السقف<br>'+w.blockers.map(failure191).join('<br>');
  if(w.trial){
   const t=w.trial;
   if(!t.loc||t.B>4000)return 'العرض المطلوب يتجاوز حدود الأرض أو مجال الشريط المدروس. افحص حصيرة أو أساساً مشتركاً مع الهبوط.';
   if(t.loc.offset)return 'يلزم تحليل لامركزي. اختبر ربط الشريط الحدودي بأساس داخلي بشدّاد مصمم لنقل العزم.';
   if(t.options.every(z=>z.V>z.capacity))return 'القص يتجاوز مقاومة الخرسانة. افحص ارتفاع ٤٠ سم أو غيّر نظام الأساس إذا استمر التجاوز.';
  }
  return 'تعذّر توفير مقطع متوافق مع الحمل والغطاء والتباعد. جرّب القطرين وقارن السماكتين وافحص الرفع إن وجد.';
 }
 if(w.foot.blocked)return 'تعذّر تطبيق الشبكة الموحّدة على هذا المقطع.';
 if(w.edge||w.overlap)return 'أبعاد تجريبية فقط • '+[w.edge?'أساس لا مركزي':'',w.overlap?'تداخل مع أساس موازٍ':'',w.pressure?.max>w.foot.qa?'ضغط يتجاوز المسموح':'',w.pressure&&!w.pressure.full?'تلامس جزئي':''].filter(Boolean).join(' • ');
 return '';
}
function summary189(w,a){
 const q=w.foot,reason=footingStatus(w,a);
 let body='<div class="grid177">'+[[q?'عرض الأساس':w.trial?'عرض ضغط نظري فقط':'عرض الأساس',q?.B??w.trial?.B],[q?'ارتفاع الأساس (السُمك)':'السُمك المختبَر',a.c.fh]].map(([label,v])=>'<div>'+label+'<br><strong style="font-size:1.35em;color:#075f55">'+(v?v/10+' سم':a.c.soil?'لا يتوفر عرض صالح':'أدخل التحمل')+'</strong></div>').join('')+'</div>';
 if(reason)body+=note(reason);
 if(!q&&w.trial){
  const t=w.trial;
  body+='<p>حمل الشريط الحاكم '+num(w.max)+' kN/m على تحمّل متبقٍ '+num(t.net)+' kPa قبل اللامركزية. العرض أعلاه غير معتمد.</p>';
  if(t.loc&&!t.loc.offset&&t.B<=4000)body+='<p>عزم الشريط '+num(t.M)+' kN·m/m • قص مطلوب / مقاومة kN/m</p>'+t.options.map(o=>'<p>Ø'+o.bar+' • '+num(o.V)+' / '+num(o.capacity)+'</p>').join('');
 }

 if(a.c.soil&&w.blockers?.length){
  if(a.c.bar&&!a.c.slabAuto)
   body+='<button type="button" id="trySteel191">تجربة ١٢ و١٦ للسقف فقط</button>';

 }
 if(!a.c.soil)body+='<button type="button" id="soilJump189">إدخال تحمّل التربة</button>';
 if(q){
  const scale=Math.min(205/q.B,92/q.h),W=q.B*scale,H=q.h*scale,x=135-W/2,y=48+H;
  body+='<svg viewBox="0 0 310 '+(y+51)+'" aria-label="مقطع الأساس والجدار بالسنتيمتر" style="width:100%;display:block">'+
   '<rect x="'+(x+w.location.left*scale)+'" width="'+w.rows.at(-1).b*scale+'" y="6" height="42" fill="#495e67"/>'+
   '<rect x="'+x+'" y="48" width="'+W+'" height="'+H+'" fill="#c2e6dc" stroke="#17665d"/>'+
   '<path d="M'+x+' '+(y+9)+'v12m0 -6h'+W+'m0 -6v12 M'+(x+W+6)+' 48h12m-6 0v'+H+'m-6 0h12" stroke="#814016" fill="none"/>'+
   '<g font-size="15" text-anchor="middle" fill="#814016"><text x="135" y="'+(y+39)+'">'+q.B/10+' سم</text><text x="'+(x+W+44)+'" y="'+(53+H/2)+'">'+q.h/10+' سم</text></g></svg>';
 }
 return '<div id="foot189">'+card('أبعاد الأساس الشريطي • أولية',body)+'</div>';
}
function draw(plan,w){
 const {width:W,length:H}=plan.config;
 const rects=plan.rooms.flatMap(r=>HouseOrthogonal.tiles(r).map(t=>'<rect x="'+t.x+'" y="'+t.y+'" width="'+t.w+'" height="'+t.h+'" fill="'+(['front','garage','access','court'].includes(r.kind)?'#dfeada':'#fdf7ed')+'"/>')).join('');
 const band=w.location?'<rect fill="#06806a" opacity=".45" x="'+(w.axis==='x'?w.location.from/10:w.lo)+'" y="'+(w.axis==='x'?w.lo:w.location.from/10)+'" width="'+(w.axis==='x'?w.foot.B/10:w.hi-w.lo)+'" height="'+(w.axis==='x'?w.hi-w.lo:w.foot.B/10)+'"/>':'';
 const line=w.axis==='x'?[w.at,w.lo,w.at,w.hi]:[w.lo,w.at,w.hi,w.at];
 return '<svg viewBox="0 0 '+W+' '+H+'" style="height:215px" aria-label="موضع الجدار بالأحمر"><rect width="100%" height="100%" fill="#456266"/>'+rects+band+'<line x1="'+line[0]+'" y1="'+line[1]+'" x2="'+line[2]+'" y2="'+line[3]+'" stroke="#ed6029" stroke-width="'+W/29+'" stroke-linecap="round"/></svg>';
}
function edgeDiagram(w){
 const loc=w.location,q=w.foot,p=w.pressure;
 const left=loc.offset>0,start=left?25:315,end=left?315:25;
 const scale=290/q.B,wall=w.rows.at(-1).b*scale;

 const c=25+scale*loc.left+wall/2;
 const endSoil=start+(end-start)*p.active*1000/q.B;
 return '<svg viewBox="0 0 340 215" aria-label="مقطع الجدار عند طرف الأساس وضغط التربة">'+
 '<rect x="25" y="79" width="290" height="45" fill="#d1e7e3" stroke="#245851"/>'+
 '<rect x="'+(c-wall/2)+'" y="28" width="'+wall+'" height="51" fill="#566d79"/>'+
 '<path d="M'+c+' 4v19m-5 -6l5 6 5 -6" stroke="#a14e23" stroke-width="3" fill="none"/>'+
 '<line x1="'+start+'" x2="'+start+'" y1="12" y2="194" stroke="#a14e23" stroke-width="2" stroke-dasharray="5 3"/>'+
 '<path d="M'+start+' 131 L'+start+' 186 L'+endSoil+' '+(131+55*p.min/p.max)+' L'+endSoil+' 131Z" fill="#db9869" opacity=".76"/>'+
 '<text x="170" y="107" font-size="15" text-anchor="middle" direction="ltr">'+q.B/10+' × '+q.h/10+' cm</text>'+
 '<text x="170" y="207" font-size="13" text-anchor="middle">توزيع الضغط النظري تحت الأساس</text></svg>';
}
function edgeInfo(w){
 const a=w.location,p=w.pressure,q=w.foot,side=w.axis==='x'?(a.offset>0?'اليسار':'اليمين'):(a.offset>0?'الشارع':'الخلف');
 const status=[p.full?'':'تلامس جزئي مع التربة.',p.max>q.qa?'الضغط الأقصى يتجاوز المسموح.':'',w.overlap?'تداخل مع شريط موازٍ.':''].filter(Boolean).join(' ');
 return '<h4>شريط مزاح للداخل • جهة '+side+'</h4>'+edgeDiagram(w)+
 '<p>البروز من وجه الجدار باتجاه الحد '+num(Math.min(a.left,a.right)/10,1)+' سم، ولداخل الأرض '+num(Math.max(a.left,a.right)/10,1)+' سم.</p>'+
 '<p>إزاحة المحور '+num(Math.abs(a.offset)/10,1)+' سم • عزم اللامركزية '+num(p.M)+' kN·m/m</p>'+
 '<p>لامركزية المحصلة '+num(p.e*100,1)+' سم • سدس العرض '+num(q.B/60,1)+' سم • طول التلامس '+num(p.active*100,1)+' سم</p>'+
 '<p>الضغط الأدنى والأقصى '+num(p.min)+' – '+num(p.max)+' kPa، والمسموح '+num(q.qa)+' kPa. أقصى ضغط للأحمال الدائمة فقط '+num(w.deadPressure.max)+' kPa.</p>'+
 note(status+' الأبعاد للتجربة فقط. لا ينطبق تسليح الشريط الوسطي. يلزم تحليل اللامركزية وفحص الحاجة إلى شدّاد مع أساس داخلي أو أساس مشترك.');
}
function section(b,h,c,n,top,stirrup){
 const s=Math.min(244/b,132/h),x=(300-b*s)/2,y=25,W=b*s,H=h*s,d=c*s;
 let a='<svg viewBox="0 0 300 198" aria-label="مقطع توضيحي"><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" rx="2" fill="#e1eae8" stroke="#607976"/>';
 if(stirrup)a+='<rect x="'+(x+d)+'" y="'+(y+d)+'" width="'+(W-2*d)+'" height="'+(H-2*d)+'" fill="none" rx="4" stroke="#007569" stroke-width="2"/>';
 const row=(m,v)=>Array.from({length:m},(_,j)=>'<circle r="3.3" fill="#aa501b" cx="'+(x+d+5+(W-2*d-10)*j/(m-1))+'" cy="'+v+'"/>').join('');
 if(!stirrup)a+='<path d="M'+(x+d)+' '+(y+H-d-2)+'h'+(W-2*d)+'" stroke="#ae4615" stroke-width="2"/>';
 a+=row(n,y+H-d-5);if(top)a+=row(top,y+d+5);
 return a+'<text x="150" y="17" text-anchor="middle" font-size="14" direction="ltr">'+b+' × '+h+' mm</text><text x="150" y="182" text-anchor="middle" font-size="13">مقطع تقريبي</text></svg>';
}
const forces=s=>'<small dir="ltr">Mu = '+num(s.M)+' kN·m · ϕMn = '+num(s.phiM)+' kN·m<br>Vu = '+num(s.V)+' kN · ϕVc = '+num(s.phiV)+' kN<br>As = '+num(s.req,0)+' / '+num(s.steel,0)+' mm²</small>';
function report(w,a){
 const q=w.foot;
 const loads=w.rows.map(z=>'<tr><th>'+floor(z.i)+'</th>'+[z.wall,z.ring,z.parapet,z.slabD,z.slabL,z.D+z.L].map(v=>'<td>'+num(v,1)+'</td>').join('')+'</tr>').join('');
 let html=card('الحمل الخدمي على المتر', '<strong class="big177">'+num(w.D+w.L)+' كيلونيوتن/م</strong><p>دائم '+num(w.D)+' · حي '+num(w.L)+' · مصعّد '+num(S.strength(w.D,w.L))+'</p><div class="table188"><table><thead><tr><th>الطابق</th><th>جدار</th><th>رباط</th><th>ستارة</th><th>سقف دائم</th><th>حي</th><th>تراكمي</th></tr></thead><tbody>'+loads+'</tbody></table></div><small>من الأعلى إلى الأسفل. الجدران محسوبة مصمتة دون طرح الفتحات.</small>');
 if(w.gap)return html+note('المحور منقطع رأسياً. يلزم تحليل جسر ناقل قبل تحديد الأساس.');
 const title='الأساس الشريطي • لكل متر طولي';
 if(!a.c.soil)html+=note('أدخل ضغط التحمل الإجمالي المسموح من تقرير التربة لحساب الأساس.');
 else if(w.noRoom)html+=note('العرض المحسوب لا يتسع داخل حدود الأرض. أُوقف عرض القطاع.');
 else if(!q)html+=note(footingStatus(w,a));
 else{
  let msg='<p>أكبر حمل على المحور '+num(w.max)+' كيلونيوتن/م</p><strong>العرض × السمك النظري '+q.B/10+' × '+q.h/10+' سم</strong><p>متوسط الضغط الاسمي '+num(q.q)+' من '+num(q.qa)+' kPa مع وزن الأساس والردم.</p>';
  msg+='<details><summary>كيف حُسب العرض؟</summary><p>حمل المقطع المختار '+num(w.D+w.L)+' كيلونيوتن/م. الحمل الحاكم للشريط '+num(w.max)+' كيلونيوتن/م.</p><p>التحمل الإجمالي '+num(q.qa)+' ناقص الردم '+num(a.c.surcharge)+' ووزن الأساس لكل متر مربع '+num(a.c.rc*q.h/1000)+' = '+num(q.qa-a.c.surcharge-a.c.rc*q.h/1000)+' kPa.</p><p>عرض الضغط المركزي '+num(100*w.max/(q.qa-a.c.surcharge-a.c.rc*q.h/1000),1)+' سم قبل التقريب للأعلى إلى ٥ سم. حد البرنامج الأدنى عرض الجدار زائد ٢٠ سم.</p><small>القيمة قبل اللامركزية والتداخل والهبوط. تحقّق من وحدة التحمل وأن التقرير يعطي قيمة إجمالية.</small></details>';
  if(q.blocked)msg+=note(footingStatus(w,a));
  else if(w.edge)msg+=edgeInfo(w);
  else if(w.overlap)msg+=note('يتداخل مع شريط موازٍ. توقّف التفصيل. افحص أساساً مشتركاً.');
  else msg+=section(q.B,q.h,a.c.fcov,q.n,0,false)+'<p>سفلي عرضي رئيسي Ø'+q.bar+' كل '+q.pitch+' مم، تقريباً '+num(1000/q.pitch,1)+' قضيب/م. الطول المستقيم المتاح '+q.cut+' مم قبل التثبيت.</p><p>طولي توزيعي '+q.n+'Ø'+q.bar+' عبر العرض، تباعد '+num(q.spacing,0)+' مم.</p>'+forces(q)+'<small>القص باتجاه واحد. لا يشمل انحناء الشريط طولياً أو تصميم ميدة أو أتاري لها.</small>';
  html+=card(title,msg);
 }
 for(const z of w.rows){
  const s=z.beam;
  let msg='<p>'+esc(z.rooms.join(' / '))+' · '+z.b/10+' × '+a.bh/10+' سم</p>';
  msg+=z.clear?'<p>البحر الصافي المفحوص '+num(z.clear)+' م • أكبر فتحة أو البحر المدخل.</p>':'<p>ارتكاز مستمر على الجدار. التسليح موحّد للمقاطع المقبولة دون بحر حر.</p>';
  if(!s)msg+=note(z.trialSpan?'عند إعادة توزيع الإسناد جرّب فتحة صافية حتى '+num(z.trialSpan)+' م تحت نفس الحمل الموزع بالقطرين. أعد التحليل بعد التغيير.':'اختبر قطاعاً أعرض أو مسنداً إضافياً وتحقق من وصول الحمل للأساس.');
  else if(s.movement)msg+='<p>حد تقديري للترخيم '+num(s.movement.value)+' / '+num(s.movement.limit)+' مم • مقاومة القص مع الأتاري '+num(s.phiTotalV)+' kN</p>';
  if(s)msg+=section(s.b,s.h,a.c.bc,s.count,2,true)+ring190(s,z.clear)+'<p>سفلي '+s.count+'Ø'+s.bar+' · علوي تجميعي 2Ø'+s.bar+' مم</p><p>أتاري مغلقة برجلين Ø10 مم، أبعاد خارجية '+s.sw+' × '+s.sh+' مم.</p><p>'+(z.clear?'من كل وجه مسند لمسافة '+num(s.zone/10,1)+' سم بتباعد '+s.edge+' مم، أول أتري على '+num(s.edge/2,0)+' مم.'+(s.zone*2<z.clear*1000?' الوسط كل '+s.pitch+' مم.':''):'تباعد مبدئي '+s.pitch+' مم.')+'</p>'+forces(s)+'<small>القص الظاهر للخرسانة وحدها. مساهمة الأتاري داخلة باختيار التباعد. لا يشمل العزم السالب والاستمرارية والتثبيت.</small>';
  html+=card('رباط '+floor(z.i),msg);
 }
 return html;
}
root.showStructure188=function(panel,plan,state){
 const saved=state.structure188||{},v={...S.defaults,...saved.settings},ls=S.layers();
 ls.forEach((l,i)=>{for(const k of ['floor','roof','density'])if(Number.isFinite(saved.layers?.[i]?.[k]))l[k]=saved.layers[i][k]});
 const fields=names=>names.map(([k,title])=>field(k,title,v[k])).join('');
 const coverageKeys={};
 const extras=[plan,...plan.levels||[]].flatMap((p,i)=>p.rooms.map((r,j)=>{
  if(!S.openKinds.includes(r.kind))return '';
  const key=i+'-'+j,token=[plan.config.width,plan.config.length,i,r.kind,r.x,r.y,r.w,r.h].join('/');
  coverageKeys[key]=token;
  return '<label style="display:flex;align-items:center;gap:8px"><input style="width:auto" type="checkbox" data-cover="'+key+'" '+((saved.coverage?.[token]??r.covered===true)?'checked':'')+'>'+esc(floor(i)+' • '+r.name+' • '+num(r.w/100)+' × '+num(r.h/100)+' م')+'</label>';
 })).join('');
 const mat=ls.map((l,i)=>'<div class="layer188">'+esc(l.name)+['floor','roof','density'].map((k,j)=>field(k+i,['طابق مم','سطح مم','kN/m³'][j],l[k])).join('')+'</div>').join('');
 panel.innerHTML='<div id="struct188"><h2>تصميم إنشائي • ACI 318M-14</h2><p>جدران حاملة • '+plan.config.floors+' طابق • الخرسانة المسلحة</p>'+note('تحليل جاذبية أولي • غير تنفيذي. راجع التنبيهات وتقرير التربة قبل اعتماد أي مقطع.')+
 '<div class="grid177">'+field('soil','تحمّل التربة المسموح الإجمالي',v.soil||null)+options('unit','وحدة التحمل',[[1,'kPa • kN/m²'],[9.80665,'طن قوة/م²'],[98.0665,'كغم قوة/سم²']],v.unit)+
 options('fh','ارتفاع الأساس لكل المحاور',[[300,'٣٠ سم'],[400,'٤٠ سم']],v.fh)+options('slab','سمك السقف الثابت لكل الطوابق',[[200,'٢٠ سم ثابت']],200)+options('slabAuto','حديد السقف',[[0,'حسب اختيار الحديد الرئيسي'],[1,'تلقائي ١٢ أو ١٦ للسقف فقط']],v.slabAuto)+options('bar','حديد رئيسي مضلّع',[[0,'١٢ أو ١٦ مم'],[12,'Ø12'],[16,'Ø16']],v.bar)+
 field('sustained','الحي المستمر ٪ • قيمة افتراضية قابلة للتعديل',v.sustained)+options('damage','عناصر غير إنشائية متصلة',[[480,'حساسة للترخيم • L/480'],[240,'غير حساسة • L/240'],[0,'دون عناصر متصلة • آني']],v.damage)+
 fields([['people','أشخاص على كامل السطح'],['mass','كتلة الشخص كغم']])+'</div>'+
 (extras?'<details><summary>تحديد المساحات المسقفة الإضافية</summary><p>الغرف والممرات الداخلية محسوبة تلقائياً. حدّد فقط المساحات المغطاة المستندة على جدران حاملة، واترك الكوابيل والفناء المفتوح دون تحديد. تُقرأ الشرفات الأمامية تلقائياً من بيانات الطابق الأعلى.</p>'+extras+'</details>':'')+
 '<details><summary>طبقات الأرضية والسطح</summary><p>السماكات بالملم، والصفر يستبعد المادة. القيم أمثلة قابلة للتعديل.</p>'+mat+'</details>'+
 '<details><summary>الأحمال والمواد والغطاء</summary><div class="grid177">'+
 fields([['balLive','حي الشرفة kN/m²'],['edgeLoad','وزن حاجز الشرفة الأمامي kN/m'],['fc','مقاومة أسطوانية MPa'],['rc','خرسانة kN/m³'],['brick','مباني kN/m³'],['finish','إكساء وجهي الجدار kN/m²'],['live','الحي للطابق kN/m²'],['roof','الحي للسطح kN/m²'],['extra','دائم إضافي لكل سقف kN/m²'],['parapet','ارتفاع الستارة م'],['surcharge','ضغط الردم فوق الأساس kPa'],['cover','غطاء السقف مم'],['bc','غطاء الرباط مم'],['fcov','غطاء الأساس مم'],['span','أدنى بحر حر مفروض للرباط م']])+
 options('bh','ارتفاع الرباط',[[0,'٣٠ لطابق أو طابقين، ٤٠ لثلاثة'],[300,'٣٠ سم'],[400,'٤٠ سم']],v.bh)+options('envelope','غلاف المقارنة للشرائح والرباطات',[[0,'باتجاه البحر القصير'],[1,'غلاف مستقل لكل جدار']],v.envelope)+'</div></details>'+
 '<button type="button" id="calc188" class="hot">احسب وحدّث النتائج</button><div id="results188" aria-live="polite"></div>'+
 '<details><summary>أساس الحساب وحدوده</summary><p>الأطوال بالسنتيمتر في البلان. يفترض كل جدار داخلي أو محيطي للغرف حاملاً، ويأخذ أشد مقطع في كل شريط متصل. تُنقل ردود أفعال الشبكة للأسس بمتوسط كل وجه دون جمع أغلفة مستقلة. يلزم تدقيق التركزات وتحميل البحور بالتناوب. تُحل الشرائح المتجاورة في اتجاه التحميل بمعادلة العزوم الثلاثة بصلابة ثابتة ونهايات بسيطة. يفحص المحرك تأثير توزيع الحمل الحي ويقارن مع غلاف الارتكاز البسيط. ردود الأفعال القصوى لا تُجمع كوزن كلي. شبكة واحدة للوجهين والاتجاهين حسب أشد عزم وقص وبالعمق الفعّال للطبقة الداخلية. السمك ثابت لكل الطوابق. يتناقص تباعد القضبان من ٣٠٠ إلى ٧٥ مم بخطوة ٥ مم لكل قطر مسموح. يُستخدم L/20 كفحص أولي محافظ للبحر القصير، دون حساب ترخيم تفصيلي. الغلاف بالاتجاهين يختبر كل اتجاه مستقلاً. لا يحاكي تفاعل البلاطة ثنائية الاتجاه أو الفتحات. تُحل شبكة متعامدة بانتقالات مشتركة واستمرار الدوران على كل محور، بإسناد رأسي عند محاور الرباطات. لا يشمل الحل صلابة الالتواء أو مرونة الجدار أو الترخيم المتشقق. تُضاف صلابة انحناء الجزء النازل لرباط الدرج على خط الشبكة. يُفحص القص بعرض متر خارج مقطع المسند على مسافة العمق الفعال التقريبي مع فصل الذروة الموضعية. الشرفات الأمامية من الطابق الأعلى تتصل بالسقف أدناه عند تطابق الجذر. راجع حمل الحاجز والحمل الحي. ضغط الأشخاص موزع على كامل السطح ويؤخذ الأكبر بينه وبين الحي المحدد.</p><p>الحديد fy = 420 MPa. فحوص مختارة وفق ACI 318M-14 للخرسانة الاعتيادية. الحمل الأكبر من 1.4D و1.2D + 1.6L. للعناصر البسيطة M = wL²/8 و V = wL/2. جرى فحص الترخيم على شرائح مستقلة. معامل الانحناء 0.90 والقص 0.75. As المطلوب ثم الموفّر. يبدأ ارتفاع الرباط التلقائي تحت البلاطة من ٣٠ سم لطابق أو طابقين و٤٠ لثلاثة، ولا يتغير إلا باختيارك. القطاع فوق الفتحة يفترض حملاً موزعاً. للرباط يقدّر الترخيم النسبي بحد أعلى من أقصى تقوس مضروباً بمربع البحر مقسوماً على ثمانية باستعمال القصور الفعال، مع إهمال مساهمة حديد الضغط.</p><p>تُزاح القاعدة عند الحد للداخل ويُحسب الضغط باتزان مقطع صلب دون شد للتربة، مع وزن الأساس والردم المنتظمين. لا يشمل الهبوط والتفاوت وضغط المياه واللكم والتواء الجسور واستمرارية الرباط والرياح والزلازل وفحص الجدران وردود الأفعال المركزة والخزانات والبروزات وأحمال الدرج الفعلية. لا تعتمد القيم الافتراضية دون تحقق. لا يغيّر الحساب النموذج المعماري.</p><p>مراجع للمراجعة • ACI 318M-14 • 5.3.1 لأحمال D وL فقط، 13.2.7 للأسس، 22.5 للقص، 24.2 للترخيم و24.3.2 لتباعد القضبان. يلزم تحديد الكود المحلي النافذ للمشروع.</p><p><a href="https://uomustansiriyah.edu.iq/media/lectures/5/5_2018_11_29%2101_47_39_AM.pdf" target="_blank" rel="noopener">ACI 318M-14 • النص المتري</a><br><a href="https://structurepoint.org/publication/pdf/DE-One-Way-Slab-ACI-14-spBeam-v1000.pdf" target="_blank" rel="noopener">مثال بلاطة مستمرة • StructurePoint</a><br><a href="https://www.fhwa.dot.gov/engineering/geotech/pubs/010943.pdf" target="_blank" rel="noopener">الأساسات السطحية • FHWA</a></p></details></div>';
 const box=document.getElementById('results188'),get=k=>{const el=document.getElementById(id(k));return el.value===''&&k!=='soil'?NaN:Number(el.value)};
 function run(){
  try{
   const key=w=>[w.axis,w.at,w.lo,w.hi].join('/');
   const c={...S.defaults};for(const k in c)if(k!=='fy')c[k]=get(k);
   ls.forEach((l,i)=>{for(const k of ['floor','roof','density'])l[k]=get(k+i)});
   const coverage={},stored={};
   panel.querySelectorAll('[data-cover]').forEach(el=>{coverage[el.dataset.cover]=stored[coverageKeys[el.dataset.cover]]=el.checked});
   const a=S.calculate(plan,c,ls,coverage),alt=S.calculate(plan,{...c,fh:700-c.fh},ls,coverage);
   if(!a.walls.length)throw Error('لا توجد محاور قابلة للفحص.');
   state.structure188={coverage:stored,settings:c,layers:ls.map(l=>({...l}))};
   const missing=x=>x.frames.concat(x.walls.flatMap(w=>w.rows)).filter(t=>!t.beam).length;
   const deeper=a.bh===300&&missing(a)?S.calculate(plan,{...c,bh:400},ls,coverage):null;
   const usable=x=>x.walls.filter(w=>w.foot&&!w.edge&&!w.overlap&&!w.foot.blocked).length;
   const choices=(deeper&&missing(deeper)<missing(a)?'<button type="button" id="beam196">تجربة رباط ٤٠ سم • المقاطع غير المحسومة تنخفض من '+missing(a)+' إلى '+missing(deeper)+'</button>':'')+
    (usable(alt)>usable(a)?'<button type="button" id="foot196">تجربة أساس '+alt.c.fh/10+' سم • المقاطع المركزية المفحوصة ترتفع من '+usable(a)+' إلى '+usable(alt)+'</button>':'')+
    (c.bar?'<button type="button" id="bars196">اختبار Ø12 وØ16 لكل العناصر</button>':'');
   box.innerHTML=choices+schedule(a)+review192(a)+[...a.issues].map(note).join('')+
    '<h3>الأساس والرباط</h3>'+options('wall','المحاور حسب الحمل • الأعلى أولاً',a.walls.map((w,i)=>[i,'ج'+(i+1)+(w.edge?' • طرفي':'')+' • '+num(w.D+w.L,1)+' kN/m • '+(w.foot?(w.edge||w.overlap||w.foot.blocked?'تجريبي ':'')+w.foot.B/10+' × '+w.foot.h/10+' سم • ':'')+w.rows.at(-1).rooms.join(' / ')]),0)+
    (a.common.foot?'<button type="button" id="steel190">عرض أول أساس له تسليح موحّد</button>':'')+'<div id="wall188"></div><h3>تسليح السقف المستمر</h3>'+options('room','اختر السقف',a.decks.map((z,i)=>[i,'سقف '+floor(i)]),0)+'<div class="card177" id="room188"></div>';
   for(const [btn,key,val] of [['beam196','bh',400],['foot196','fh',alt.c.fh],['bars196','bar',0]]){
    const el=document.getElementById(btn);if(el)el.onclick=()=>{document.getElementById(id(key)).value=val;run()};
   }
   const selector=document.getElementById(id('wall'));
   selector.selectedIndex=Math.max(0,a.walls.findIndex(w=>key(w)===box.dataset.axis));
   const wall=()=>{const w=a.walls[get('wall')];box.dataset.axis=key(w);document.getElementById('wall188').innerHTML=summary189(w,a)+'<p>محور '+(w.axis==='x'?'رأسي من اليسار':'أفقي من الشارع')+' '+num(w.at/100)+' م • من '+num(w.lo/100)+' إلى '+num(w.hi/100)+' م</p>'+draw(plan,w)+'<small>البرتقالي محور الجدار'+(w.foot?' والأخضر عرض الشريط داخل الأرض.':'.')+'</small>'+compare190(w,a,alt)+report(w,a);
    for(const [btn,k,value] of [['trySteel191','slabAuto',1]]){
     const el=document.getElementById(btn);
     if(el)el.onclick=()=>{document.getElementById(id(k)).value=value;run();document.getElementById('foot189')?.scrollIntoView({block:'center'})};
    }
    const swap=document.getElementById('switch190');if(swap)swap.onclick=()=>{document.getElementById(id('fh')).value=alt.c.fh;run();document.getElementById('foot189').scrollIntoView({block:'center'})};
    const jump=document.getElementById('soilJump189');
    if(jump)jump.onclick=()=>{const soil=document.getElementById(id('soil'));soil.focus();soil.scrollIntoView({block:'center'})};
   };
   document.getElementById('jumpGrid192').onclick=()=>document.getElementById(id('room')).scrollIntoView({block:'center'});
   box.querySelectorAll('[data-check]').forEach(el=>el.onclick=()=>{selector.selectedIndex=+el.dataset.check;wall();document.getElementById('foot189').scrollIntoView({block:'center'})});
   const steel=document.getElementById('steel190');
   if(steel)steel.onclick=()=>{
    selector.selectedIndex=a.walls.findIndex(w=>w.foot&&!w.edge&&!w.overlap&&!w.foot.blocked);
    wall();document.querySelector('#wall188 h4.mesh190').scrollIntoView({block:'center'});
   };
   const room=()=>{
    const target=document.getElementById('room188'),i=get('room');
    const mode=document.getElementById(id('layer194'))?.value||'grid';
    target.innerHTML=slabPlan(a,i,mode);
    document.getElementById(id('layer194')).onchange=room;
   };
   document.getElementById(id('wall')).onchange=wall;document.getElementById(id('room')).onchange=room;wall();room();
  }catch(e){box.textContent=e.message}
 }
 panel.querySelectorAll('#struct188 input,#struct188 select').forEach(el=>el.oninput=()=>box.textContent='تغيّرت البيانات. اضغط احسب لتحديث النتائج.');
 document.getElementById('calc188').onclick=run;run();
};
})(globalThis);

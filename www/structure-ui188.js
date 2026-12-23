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
   if(w.edge&&!w.strap?.ok)issues.push('طرفي لم يُحسم شدّاده');
   if(w.overlap&&!w.combined?.ok)issues.push('تداخل لم يُحسم');
   if(!w.foot||w.foot.blocked)issues.push('تعذّر توحيد الأساس');
  }
  const failed=w.rows.filter(r=>!r.beam).map(r=>floor(r.i));
  if(failed.length)issues.push('رباط '+failed.join('، '));
  return issues.length?['<button type="button" data-check="'+i+'">ج'+(i+1)+' • '+issues.join(' / ')+'</button>']:[];
 });
 return (a.c.soil?'':note('أدخل تحمّل التربة المسموح من تقرير التربة لتفعيل فحص الأساسات.'))+
 (list.length?'<details><summary>محاور لم تُحسم بعد ('+list.length+')</summary>'+list.join('')+'</details>':'')+
 '<button type="button" id="jumpGrid192">عرض مسقط تسليح السقف</button>';
}
function serviceReport(a,s){
 const d=s.service[0];
 const row=v=>'<p><b>'+esc(v.name)+' • '+floor(v.i)+'</b> • '+num(v.span/1000)+' م<br>الحي الآني '+num(v.live)+' مم • الإضافي طويل الأمد '+num(v.delayed)+' مم<br>'+ (v.postLimit?'بعد التركيب '+num(v.post)+' / '+num(v.postLimit):'الحي '+num(v.live)+' / '+num(v.liveLimit))+' مم • '+num(v.ratio*100,1)+'٪</p>';
 return '<h4>الترخيم الحاكم • ACI 24.2</h4>'+row(d)+
 (s.ratio>1?note('لم يتحقق الترخيم عند ٢٠ سم. زيادة الحديد لا تعالجه وحدها. '+(s.trialLength?'تقدير تناسبي للبحر المقبول '+num(s.trialLength/1000)+' م. اضغط «معاينة الحل» لتجربة البدائل المحسوبة.':'اضغط «معاينة الحل».')):'<p>تحقق حد الترخيم على السقف المستمر.'+(s.restrained>1?' عند نقص عزم التشقق إلى الثلثين بفعل الانكماش ترتفع النسبة إلى '+num(s.restrained*100,0)+'٪. بحر حساس للتشقق.':'')+'</p>')+
 '<details><summary>التفاصيل وفرضيات الحساب</summary><p>الترخيم المرن وعزوم الخدمة من شبكة السقف المستمر لحالة الدائم، ثم الدائم مع أسوأ نمط حي. كل قيمة تُضرب بنسبة القصور الكلي إلى الفعال حسب 24.2.3.5. عزم التشقق '+num(d.Mcr)+' kN·m/m والعزم الخدمي الحاكم '+num(d.MDL)+' kN·m/m'+(d.cracked?' • مقطع متشقق':' • مقطع غير متشقق')+'. معامل المدى الطويل '+num(d.lambda)+' حسب 24.2.4.1'+(s.zoned?' دون حديد ضغط':' مع حديد الوجه المقابل')+(a.c.attach?' وخصم ما يحدث قبل تركيب التشطيبات بعد '+a.c.attach+' أشهر':'')+'. الحي المستمر '+num(a.c.sustained,0)+'٪.</p><p>فحص تباعد التشقق حسب 24.3.2 بفرض fs = 280 MPa • الحد '+num(S.crackLimit(a.c,a.c.cover+s.bar),1)+' مم.</p>'+s.service.slice(1).map(row).join('')+'</details>';
}
function schedule(a){
 const {slab:s,beam:b,foot:f}=a.common;
 const line=(title,v,total,desc)=>'<p><strong>'+title+'</strong> • '+(v?.used||0)+' من '+total+'<br>'+(v?desc:'لا يوجد مقطع قابل للتوحيد')+'</p>';
 const critical=a.decks.reduce((x,y)=>Math.max(x.pos,x.neg)>=Math.max(y.pos,y.neg)?x:y);
 return card('حالة التحقق',note('الفحوص غير المكتملة تمنع اعتماد المخطط للتنفيذ.')+
 '<details><summary>ماذا يشمل الحساب؟</summary><p>اتزان القوى والعزوم لكل سقف، تحميل حي متناوب، انحناء وقص وترخيم السقف المستمر، رباطات الجدران والدرج مع الالتواء، ضغط جدران الطابوق، والأسس الشريطية مع الشدّاد والأساس المشترك.</p><p>خارج النطاق • الرياح والزلازل بقرار المالك، والهبوط ما لم تُدخل بيانات التربة. النموذج بلا صلابة التواء للبلاطة فيعطي عزوماً وترخيماً أكبر من الواقع.</p></details>')+
 card('السقف الموحّد • كل الطوابق',
 '<strong class="big177">سمك ثابت '+a.roofH/10+' سم</strong><p>أكبر بحر قصير '+num(a.longest/100)+' م</p>'+
 (!s?note('تعذّر إيجاد شبكة مشتركة ضمن حدود الفحص. لم يُرفع السمك.'):'')+
 (s?serviceReport(a,s):note('تعذّر إيجاد شبكة ضمن القطر والغطاء والقص. اختبر إضافة جسر فعلي يقصّر البحر وأعد توزيع الأحمال.'))+
 (s?'<p>'+(s.ratio>1?'محاولة غير مستوفية للترخيم':'تسليح أولي للانحناء')+(s.zoned?' • شبكة سفلية بالاتجاهين<br><strong>'+spec(s.bar,s.pitch)+'</strong><br>وحديد علوي فوق المساند<br><strong>'+spec(s.top.bar,s.top.pitch)+'</strong></p>':' • شبكتان علوية وسفلية بالاتجاهين<br><strong>'+spec(s.bar,s.pitch)+'</strong></p>')+'<p>العزم الحاكم • '+floor(critical.i)+' • '+num(s.M)+' kN·m/m</p>':'')+
 local197(a)+'<small>شبكة متعامدة مستمرة لكل سقف بتحميل حي متناوب.</small>')+
 card('نطاق التوحيد • المشمول من الإجمالي',
 line('السقف · طوابق',s,a.decks.length,s&&(s.zoned?'سفلي بالاتجاهين '+spec(s.bar,s.pitch)+'<br>علوي فوق المساند '+spec(s.top.bar,s.top.pitch):'الوجهان والاتجاهان '+spec(s.bar,s.pitch)))+
 line('الأساس · مقاطع بارتفاع '+a.c.fh/10+' سم',f,a.walls.length,f&&('عرضي '+spec(f.bar,f.pitch)+'<br>طولي '+spec(f.bar,f.second)))+
 line('الرباط · ارتفاع '+a.bh/10+' سم',b,a.walls.flatMap(w=>w.rows).length+a.frames.length,b&&('سفلي '+b.count+'Ø'+b.bar+' • العلوي محسوب لكل رباط في بطاقته<br>أتاري Ø10 كل '+Math.min(b.pitch,100)+' مم كحد أقصى • تباعد رباط الدرج من فحص الالتواء'))+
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
 const mesh=s?'<path stroke="#1c4fd8" stroke-width="1.7" d="'+Array.from({length:Math.ceil(W*10/s.pitch)},(_,j)=>'M'+(j+.5)*s.pitch/10+' 0V'+H).join('')+'"/><path stroke="#e8590c" stroke-width="1.7" d="'+Array.from({length:Math.ceil(H*10/s.pitch)},(_,j)=>'M0 '+(j+.5)*s.pitch/10+'H'+W).join('')+'"/>':'';
 const overlay=mode==='grid'?mesh:(d.tension?.[mode]||[]).map((paths,index)=>'<path d="'+paths.join('')+'" stroke="'+(index?'#096797':'#be471b')+'" fill="none" stroke-width="7"/>').join('');
 const svg='<div class="zoom198"><svg viewBox="-8 -8 '+(W+16)+' '+(H+16)+'" style="width:100%;max-height:580px" aria-label="شبكة واحدة مستمرة فوق الرباطات"><defs><clipPath id="deck194"><path d="'+path+'"/></clipPath></defs><g clip-path="url(#deck194)"><rect x="-8" y="-8" width="200%" height="200%" fill="#ffffff"/>'+
 supports.map(t=>line(t,'#98b3ad',t.t)).join('')+balconies.map(b=>'<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" fill="#ffdeb4"/>').join('')+overlay+
 '</g>'+sides.filter(t=>!t.framed).map(t=>line(t,t.supported?'#087755':'#c36a1d',9,t.supported?'':'12 8')).join('')+
 supports.map(t=>line({...t,at:t.g??t.at},'#163e44',4,'10 8')).join('')+(d.trimmers||[]).map(t=>line({...t,at:t.g??t.at},'#7036a1',t.arm?7:10)).join('')+(d.released||[]).map(q=>'<circle cx="'+q.x+'" cy="'+q.y+'" r="9" fill="#d8322a"/>').join('')+(s?.local||[]).filter(r=>r.i===i).map(r=>'<rect x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" fill="#d8322a" fill-opacity=".25" stroke="#d8322a" stroke-width="5"/>').join('')+
 (d.st?'<text text-anchor="middle" font-size="'+Math.min(45,d.st.w/3)+'" x="'+(d.st.x+d.st.w/2)+'" y="'+(d.st.y+d.st.h/2)+'">درج</text>':'')+'</svg></div>';
 const cant=balconies.length>0;
 return '<h3>سقف '+floor(i)+' • '+num(d.area)+' م²</h3>'+options('layer194','عرض السقف',[['grid','التسليح المستمر'],['x','مواضع الشد • عرضي'],['y','مواضع الشد • طولي']],mode)+(mode==='grid'?'':'<p><b style="color:#be471b">برتقالي • شد علوي</b> | <b style="color:#096797">أزرق • شد سفلي</b></p><small>إشارة العزم في الشبكة لحالة 1.2D + 1.6L فقط. الفراغات بين الخطوط لا تمثّل قطع الحديد.</small>')+'<small>الشارع أعلى المسقط • خطوط الرباطات داكنة متقطعة</small>'+svg+
 (s&&mode==='grid'?'<p>'+(s.zoned?'الشبكة السفلية':'شبكتان مستمرتان')+' • '+spec(s.bar,s.pitch)+'<br><b style="color:#1c4fd8">الأزرق قضبان طولية</b> • <b style="color:#e8590c">البرتقالي قضبان عرضية</b> في كل وجه. كبّر بإصبعين أو بالأزرار. تمر القضبان فوق الرباط وتُربط بقفصه وفق تفاصيل التثبيت.</p>':'')+
 (d.st||d.trimmers?.length?'<p><b style="color:#087755">أخضر</b> حافة على جدار حقيقي • <b style="color:#7036a1">بنفسجي</b> رباط معلّق بلا جدار أو أساس تحته، ومنه رباط الشرفة البارز من جدار الغرفة • <b style="color:#c36a1d">برتقالي متقطع</b> حافة بلا إسناد مؤكد • الفراغ الأبيض فتحة فعلية.</p>':'')+(d.released?.length?'<p>النقاط الحمراء فقدت التلامس وأعيد التحليل دونها.</p>':'')+
 (d.trimmers||[]).map((t,j)=>'<div style="border-right:4px solid #7036a1;padding:0 10px"><b>'+(t.arm?'رباط حافة الشرفة':t.added?'جسر مضاف':'رباط الدرج')+' '+(j+1)+' • '+(t.axis==='x'?'طولي':'عرضي')+' • '+num(t.clear,3)+' م</b><p>العزم الموجب '+num(t.pos)+' والسالب −'+num(t.neg)+' kN·m<br>القص '+num(t.V)+' kN</p>'+(t.beam?'<p>ترخيم تقديري '+num(t.beam.movement.value)+' / '+num(t.beam.movement.limit)+' مم • مقاومة القص مع الأتاري '+num(t.beam.phiTotalV)+' kN</p><p>'+t.b/10+' × '+t.beam.total/10+' سم كلي'+(t.beam.composite?' • مقطع مركب مع البلاطة':' • الجزء النازل وحده مقاوم')+' • العمق الفعال '+num(t.beam.d,0)+' مم</p><p>علوي وسفلي <b dir="ltr">'+t.beam.count+'Ø'+t.beam.bar+'</b> • أتاري مغلقة Ø10 كل '+t.beam.detail.torsion.pitch+' مم على كامل الطول • أول أتري على '+num(t.beam.detail.torsion.pitch/2,0)+' مم</p><p>'+(t.beam.detail.torsion.off?'الالتواء مستبعد بقرار المالك • ':'التواء التوافق '+num(t.beam.detail.torsion.Tu)+' kN·m • إجهاد '+num(t.beam.detail.torsion.stress)+' من '+num(t.beam.detail.torsion.limit)+' MPa • ')+'حديد جانبي '+t.beam.detail.torsion.bars+'Ø'+t.beam.bar+' موزع على المحيط</p>'+t.beam.detail.ends.map(e=>'<p>'+(e.wall?'ارتكاز على جدار • رد '+num(e.R,1)+' kN'+(e.ratio!==null?' • إجهاد '+num(e.bearing)+' من '+num(e.allow)+' MPa':''):'معلّق على رباط آخر • رد '+num(e.R,1)+' kN • '+e.hangers+' أتاري تعليق Ø10 إضافية عند الاتصال')+'</p>').join('')+'<p>تثبيت القضبان '+t.beam.detail.ld.ld+' مم • خطاف '+t.beam.detail.ld.ldh+' مم</p>':note('لم يتحقق هذا القطاع. اضغط «معاينة الحل» لتجربة المقطع المركب والارتفاع والعرض آلياً.'))+'</div>').join('')+
 (d.st&&d.stair?.parts?'<small>ردود الدرج المضافة • أعلى القلبة '+num(d.stair.top[0]+d.stair.top[1],1)+' kN وأسفل القلبة التالية '+num(d.stair.bottom[0]+d.stair.bottom[1],1)+' kN على حافة الفتحة، والبسطة '+num(d.stair.mid[0]+d.stair.mid[1],1)+' kN على جدار الطابق.</small>':'')+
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
 let html=card('الحمل الخدمي على المتر', '<strong class="big177">'+num(w.D+w.L)+' كيلونيوتن/م</strong><p>دائم '+num(w.D)+' · حي '+num(w.L)+' · مصعّد '+num(S.strength(w.D,w.L))+'</p><div class="table188"><table><thead><tr><th>الطابق</th><th>جدار</th><th>رباط</th><th>ستارة</th><th>سقف دائم</th><th>حي</th><th>تراكمي</th></tr></thead><tbody>'+loads+'</tbody></table></div><small>من الأعلى إلى الأسفل. وزن الجدار بعد طرح فتحات الأبواب والشبابيك. الحي الحاكم بالنمط المتناوب '+num(w.Lenv)+' kN/m.</small>')+wall197(w,a);
 if(w.gap)return html+note('المحور منقطع رأسياً. يلزم تحليل جسر ناقل قبل تحديد الأساس.');
 const title='الأساس الشريطي • لكل متر طولي';
 if(!a.c.soil)html+=note('أدخل ضغط التحمل الإجمالي المسموح من تقرير التربة لحساب الأساس.');
 else if(w.noRoom)html+=note('العرض المحسوب لا يتسع داخل حدود الأرض. أُوقف عرض القطاع.');
 else if(!q)html+=note(footingStatus(w,a));
 else{
  let msg='<p>أكبر حمل على المحور '+num(w.max)+' كيلونيوتن/م</p><strong>العرض × السمك النظري '+q.B/10+' × '+q.h/10+' سم</strong><p>متوسط الضغط الاسمي '+num(q.q)+' من '+num(q.qa)+' kPa مع وزن الأساس والردم.</p>';
  msg+='<details><summary>كيف حُسب العرض؟ • تتبّع كامل</summary><p>حمل هذا المقطع '+num(w.D+Math.max(0,w.Lenv))+' كيلونيوتن/م. بعد انتشاره على طول الجدار '+num(w.sD+w.sL)+'. الحاكم على الشريط المتصل بطول '+num((w.run[1]-w.run[0])/100)+' م هو '+num(w.max)+' كيلونيوتن/م'+(w.control!==undefined?' من مقطع يبدأ عند '+num(w.control/100)+' م':'')+'. دائم '+num(w.governing.sD)+' وحي '+num(w.governing.sL)+'.</p><p>التحمل المدخل '+num(a.c.soil)+' × '+num(a.c.unit,3)+' = '+num(a.c.soil*a.c.unit)+' kPa '+(a.c.soilNet?'صافٍ، يضاف له ضغط التربة المزاحة '+num(a.c.gs*a.c.df)+' kPa':'إجمالي')+'.</p><p>التحمل الإجمالي المكافئ '+num(q.qa)+' ناقص الردم '+num(a.c.surcharge)+' ووزن الأساس لكل متر مربع '+num(a.c.rc*q.h/1000)+' = '+num(q.qa-a.c.surcharge-a.c.rc*q.h/1000)+' kPa.</p><p>عرض الضغط المركزي '+num(100*w.max/(q.qa-a.c.surcharge-a.c.rc*q.h/1000),1)+' سم قبل التقريب للأعلى إلى ٥ سم. حد البرنامج الأدنى عرض الجدار زائد ٢٠ سم.</p><small>القيمة قبل اللامركزية والتداخل والهبوط. تحقّق من وحدة التحمل وأن التقرير يعطي قيمة إجمالية.</small></details>';
  if(q.blocked)msg+=note(footingStatus(w,a));
  else if(w.edge)msg+=strap197(w,a)+'<details><summary>الشريط الطرفي دون شدّاد • للمقارنة</summary>'+edgeInfo(w)+'</details>';
  else if(w.overlap)msg+=combined197(w,a);
  else msg+=section(q.B,q.h,a.c.fcov,q.n,0,false)+'<p>سفلي عرضي رئيسي Ø'+q.bar+' كل '+q.pitch+' مم، تقريباً '+num(1000/q.pitch,1)+' قضيب/م. الطول المستقيم المتاح '+q.cut+' مم قبل التثبيت.</p><p>طولي توزيعي '+q.n+'Ø'+q.bar+' عبر العرض، تباعد '+num(q.spacing,0)+' مم.</p>'+forces(q)+(q.anchor?'<p>التثبيت من المقطع الحرج • المتاح '+num(q.anchor.avail,0)+' مم'+(q.anchor.nominal?' • الحديد اسمي لأن الخرسانة وحدها تحمل العزم':q.anchor.hook?' • يلزم خطاف قياسي '+num(q.anchor.hookLength,0)+' مم':' • مستقيم '+num(q.anchor.straight,0)+' مم')+'</p>':'')+'<small>القص باتجاه واحد حسب 13.2.7. لا يشمل انحناء الشريط طولياً.</small>';
  html+=card(title,msg);
 }
 for(const z of w.rows){
  const s=z.beam;
  let msg='<p>'+esc(z.rooms.join(' / '))+' · '+z.b/10+' × '+a.bh/10+' سم</p>';
  msg+=z.clear?'<p>البحر الصافي المفحوص '+num(z.clear)+' م • أكبر فتحة أو البحر المدخل.</p>':'<p>ارتكاز مستمر على الجدار. التسليح موحّد للمقاطع المقبولة دون بحر حر.</p>';
  if(!s)msg+=note(z.trialSpan?'عند إعادة توزيع الإسناد جرّب فتحة صافية حتى '+num(z.trialSpan)+' م تحت نفس الحمل الموزع بالقطرين. أعد التحليل بعد التغيير.':'اختبر قطاعاً أعرض أو مسنداً إضافياً وتحقق من وصول الحمل للأساس.');
  else if(s.movement)msg+='<p>حد تقديري للترخيم '+num(s.movement.value)+' / '+num(s.movement.limit)+' مم • مقاومة القص مع الأتاري '+num(s.phiTotalV)+' kN</p>';
  if(s)msg+=section(s.b,s.h,a.c.bc,s.count,s.detail.top||2,true)+ring190(s,z.clear)+'<p>'+s.b/10+' × '+s.total/10+' سم كلي • العمق الفعال '+num(s.d,0)+' مم'+(s.composite?' • مركب مع البلاطة':' • النازل وحده مقاوم')+'</p><p>سفلي '+s.count+'Ø'+s.bar+' · علوي '+(s.detail.top||2)+'Ø'+s.bar+(s.detail.neg?' لعزم سالب '+num(s.detail.neg)+' kN·m':'')+' • تثبيت '+s.detail.ld.ld+' مم</p><p>أتاري مغلقة برجلين Ø10 مم، أبعاد خارجية '+s.sw+' × '+s.sh+' مم.</p><p>'+(z.clear?'من كل وجه مسند لمسافة '+num(s.zone/10,1)+' سم بتباعد '+s.edge+' مم، أول أتري على '+num(s.edge/2,0)+' مم.'+(s.zone*2<z.clear*1000?' الوسط كل '+s.pitch+' مم.':''):'تباعد مبدئي '+s.pitch+' مم.')+'</p>'+forces(s)+'<small>القص الظاهر للخرسانة وحدها. مساهمة الأتاري داخلة باختيار التباعد. العزم السالب مغلّف بين الطرف البسيط والمثبت.</small>';
  html+=card('رباط '+floor(z.i),msg);
 }
 return html;
}
// ---------------------------------------------------------------- 1.9.7 views
const badge=st=>({ok:'<b style="color:#087755">متحقق</b>',fail:'<b style="color:#c0281f">غير متحقق</b>',missing:'<b style="color:#a86a00">بيانات ناقصة</b>',excluded:'<b style="color:#666">مستبعد</b>',na:'<span style="color:#666">لا ينطبق</span>'}[st]);
function local197(a){
 const s=a.common.slab;if(!s)return '';
 const ld=s.develop;
 return '<h4>تفاصيل وتقويات موضعية</h4><p>تثبيت '+ld.ld+' مم • وصلة صنف B '+ld.splice+' مم بالتبادل بعيداً عن مواضع أقصى شد • خطاف قياسي '+ld.ldh+' مم عند الحواف غير المستمرة.</p>'+
 (s.openings||[]).map(o=>'<p>فتحة درج سقف '+floor(o.i)+' • تتوقف القضبان عند الفراغ ويعوَّض المقطوع • '+o.alongY+'Ø'+o.bar+' طولي و'+o.alongX+'Ø'+o.bar+' عرضي لكل وجه على كل جانب من الفتحة، ممتدة '+o.extend+' مم بعد زاويتها.</p>').join('')+
 a.decks.flatMap(d=>d.balconies.map(b=>'<p>شرفة سقف '+floor(d.i)+' • الحديد العلوي يمتد داخل البحر الخلفي '+Math.ceil(Math.max(ld.ld,1500*b.l)/50)*50+' مم من وجه الرباط وينتهي بخطاف عند الحافة الحرة.</p>')).join('');
}
function wall197(w,a){
 return card('جدار الطابوق • TMS 402-13',w.rows.map(r=>{
  const m=r.masonry;if(!m)return '';
  return '<p><b>'+floor(r.i)+'</b> • '+(m.missing?esc(m.missing):'ضغط '+num(m.fa)+' من '+num(m.Fa)+' MPa • انحناء '+num(m.fb)+' من '+num(m.Fb)+' MPa • نحافة '+num(m.sl,0)+' • الاستغلال '+num(m.ratio*100,0)+'٪'+(m.ratio>1?' • <b style="color:#c0281f">غير متحقق</b>':''))+(r.net<1?' • الصافي بعد الفتحات '+num(r.net*100,0)+'٪':'')+'</p>';
 }).join('')+'<small>'+esc(a.masonry.name)+' • مقاومة البناء المعتمدة '+num(a.masonry.fm)+' MPa'+(a.masonry.tested?'':' من جدول طريقة مقاومة الوحدة دون استكمال')+'.</small>');
}
function strap197(w,a){
 const t=w.strap;
 if(!t?.ok)return note(esc(t?.reason||'يلزم شدّاد أو أساس مشترك.'));
 return '<h4>الحل المحسوب • شريط طرفي مع شدّاد</h4><p><b>عرض '+t.B/10+' × سمك '+a.c.fh/10+' سم</b> كله داخل الأرض والجدار عند طرفه.</p><p>لامركزية '+num(t.e/10,1)+' سم يزيلها شدّاد على كل جدار متعامد حتى المحور الداخلي على بعد '+num(t.Lc/1000)+' م. أكبر تباعد للشدّادات '+num(t.s/1000)+' م.</p><p>رد الشريط '+num(t.Rb)+' kN/m • ضغط منتظم '+num(t.q)+' من '+num(t.qa)+' kPa.</p><p>'+(t.lever?'أساس الجدار المتعامد يقوم بدور الشدّاد • عرضه '+t.lever.B/10+' وسمكه '+t.lever.h/10+' سم • حديد علوي إضافي Ø'+t.lever.bar+' كل '+t.lever.pitch+' مم • عزم '+num(t.M)+' من '+num(t.lever.phiM)+' kN·m.':'الشدّاد '+t.beam.b/10+' × '+t.beam.h/10+' سم • علوي '+t.beam.count+'Ø'+t.beam.bar+' وسفلي 2Ø'+t.beam.bar+' • أتاري Ø10 كل '+t.beam.pitch+' مم • عزم '+num(t.M)+' من '+num(t.beam.phiM)+' kN·m.')+'</p><p>رفع عند المحور الداخلي '+num(t.relief,1)+' kN لكل شدّاد • '+num(t.reliefRatio*100,0)+'٪ من حمله الدائم.</p>'+(t.section?'<p>تسليح الشريط العرضي سفلي Ø'+t.section.bar+' كل '+t.section.pitch+' مم.</p>':'');
}
function combined197(w,a){
 const t=w.combined;
 if(!t?.ok)return note(esc(t?.reason||'يتداخل مع شريط موازٍ ولم يُحسم أساس مشترك.'));
 return '<h4>الحل المحسوب • أساس مشترك تحت الجدارين</h4><p><b>عرض '+t.B/10+' × سمك '+a.c.fh/10+' سم</b> مركزه على محصلة الحملين '+num(t.P1)+' و'+num(t.P2)+' kN/m.</p><p>ضغط '+num(t.q)+' من '+num(t.qa)+' kPa.</p><p>سفلي Ø'+t.bottom.bar+' كل '+t.bottom.pitch+' مم لعزم '+num(t.Mbot)+' kN·m/m'+(t.Mtop>0&&t.top?' • علوي بين الجدارين Ø'+t.top.bar+' كل '+t.top.pitch+' مم لعزم '+num(t.Mtop)+' kN·m/m':'')+'.</p>';
}
function locate197(plan,x){
 const el=x.el;if(!el||el.type==='all')return '';
 const p=[plan,...plan.levels||[]][el.i||0]||plan,{width:W,length:H}=plan.config;
 const rects=p.rooms.flatMap(r=>HouseOrthogonal.tiles(r).map(t=>'<rect x="'+t.x+'" y="'+t.y+'" width="'+t.w+'" height="'+t.h+'" fill="#fdf7ed"/>')).join('');
 let mark='';
 if(el.type==='wall'||el.type==='trimmer')mark='<line x1="'+(el.axis==='x'?el.at:el.lo)+'" y1="'+(el.axis==='x'?el.lo:el.at)+'" x2="'+(el.axis==='x'?el.at:el.hi)+'" y2="'+(el.axis==='x'?el.hi:el.at)+'" stroke="#d8322a" stroke-width="'+W/40+'" stroke-linecap="round"/>';
 else if(el.type==='room'||el.type==='rect')mark='<rect x="'+el.x+'" y="'+el.y+'" width="'+el.w+'" height="'+el.h+'" fill="#d8322a" opacity=".45"/>';
 else if(Number.isFinite(el.x))mark='<circle cx="'+el.x+'" cy="'+el.y+'" r="'+W/35+'" fill="#d8322a"/>';
 else return '';
 return '<svg viewBox="0 0 '+W+' '+H+'" style="height:190px" aria-label="موضع العنصر بالأحمر"><rect width="100%" height="100%" fill="#456266"/>'+rects+mark+'</svg><small>الأحمر موضع العنصر في مسقط '+floor(el.i||0)+' • الشارع أعلى المسقط</small>';
}
const pct=x=>Number.isFinite(x.ratio)?num(x.ratio*100,0)+'٪':'—';
const refText=k=>{const r=S.REF[k];return r?r[0]+' • '+r[1]:''};
function row197(x,j){
 return '<tr data-row="'+j+'"><td>'+esc(x.name)+'</td><td dir="ltr">'+(x.demand!==undefined?num(x.demand)+' / '+num(x.capacity)+' '+esc(x.unit):'')+'</td><td>'+(x.demand!==undefined?pct(x):'')+'</td><td>'+esc(refText(x.ref))+'</td><td>'+badge(x.status)+'</td></tr>'+(x.note||x.fix||x.warn?'<tr><td colspan="5"><small>'+esc(x.status==='fail'&&x.fix?x.fix:x.note||x.warn||'')+'</small></td></tr>':'');
}
const tableHead='<thead><tr><th>الفحص والعنصر</th><th>المطلوب / المقاومة</th><th>الاستغلال</th><th>البند</th><th>الحالة</th></tr></thead>';
function matrix197(a,full){
 const groups=[...new Set(a.checks.map(x=>x.group))];
 const open=a.checks.map((x,j)=>[x,j]).filter(([x])=>x.status==='fail'||x.status==='missing');
 let html='';
 if(open.length)html+='<h4>يتطلب تغييراً أو بيانات</h4><div class="table188"><table>'+tableHead+'<tbody>'+open.map(([x,j])=>row197(x,j)).join('')+'</tbody></table></div>'+(full?'':'<div id="spot197"></div><small>اضغط أي صف لإظهار العنصر على المسقط.</small>');
 html+=groups.map(g=>{
  const all=a.checks.map((x,j)=>[x,j]).filter(([x])=>x.group===g&&(x.status==='ok'||x.status==='na'||x.status==='excluded'));
  if(!all.length)return '';
  const rows=full?all:all.sort((p,q)=>(q[0].ratio||0)-(p[0].ratio||0)).slice(0,6);
  const body='<div class="table188"><table>'+tableHead+'<tbody>'+rows.map(([x,j])=>row197(x,j)).join('')+'</tbody></table></div>'+(full||all.length<=6?'':'<small>الأشد استغلالاً من '+all.length+' فحصاً. القائمة الكاملة في التقرير.</small>');
  return full?'<h4>'+g+'</h4>'+body:'<details><summary>'+g+' • '+all.length+' فحصاً متحققاً أو خارج النطاق</summary>'+body+'</details>';
 }).join('');
 return html;
}
function status197(a,undocumented){
 const s=a.status,verdict=undocumented.length&&s.verdict==='تحقق حسابياً ضمن النطاق'?'بيانات ناقصة':s.verdict;
 const color=verdict==='يتطلب تغييراً'?'#c0281f':verdict==='بيانات ناقصة'?'#a86a00':'#087755';
 return card('نتيجة التحقق الحسابي','<strong class="big177" id="verdict197" style="color:'+color+'">'+verdict+'</strong><p>متحقق '+s.ok+' • غير متحقق '+s.fail+' • بيانات ناقصة '+(s.missing+undocumented.length)+' • مستبعد '+s.excluded+'</p>'+
 (undocumented.length?note('وضع المشروع الموثّق • مدخلات لم تؤكَّد من مستند • '+undocumented.map(esc).join('، ')):'')+(a.c.mode?'':note('وضع تجريبي • القيم الافتراضية غير مؤكدة ولا تصلح لمشروع حقيقي.'))+
 note('الاعتماد المهني للتنفيذ منفصل عن هذه النتيجة. لا يمنحه التطبيق، ويلزمه مهندس مسؤول يراجع الحساب والمخططات والموقع.')+
 (a.migrated.length?a.migrated.map(note).join(''):''));
}
function compare197(list,active){
 const cell=a=>{
  if(a.error)return '<div style="padding:10px;border-radius:10px;background:#f4f5f4"><strong>'+a.c.fc+' MPa</strong><br>'+esc(a.error)+'</div>';
  const s=a.common.slab,b=a.common.beam,f=a.common.foot;
  return '<div style="padding:10px;border-radius:10px;background:'+(a.c.fc===active?'#dcf3ed':'#f4f5f4')+'"><strong>خرسانة '+a.c.fc+' MPa'+(a.c.fc===active?' • المعروض':'')+'</strong><br>'+a.status.verdict+' • غير متحقق '+a.status.fail+'<br>السقف '+(s?spec(s.bar,s.pitch)+' • ترخيم '+num(s.ratio*100,0)+'٪':'لا شبكة')+'<br>الرباط '+(b?b.count+'Ø'+b.bar+' • أتاري كل '+b.pitch+' مم':'—')+'<br>الأساس '+(f?spec(f.bar,f.pitch):'—')+' • أعرض شريط '+Math.max(0,...a.walls.map(w=>w.strap?.ok?w.strap.B:w.foot?.B||0))/10+' سم<br>حديد '+num(a.quantities.steel/1000,2)+' طن • خرسانة '+num(a.quantities.concrete,1)+' م³</div>';
 };
 return card('خياران للخرسانة • لكل خيار تصميمه','<div class="grid177">'+list.map(cell).join('')+'</div><button type="button" id="swapfc197">عرض تصميم '+(active===25?35:25)+' MPa بالتفصيل</button><small>الكميات تقريبية دون وصلات وخطافات وهدر، وتصلح للمقارنة فقط.</small>');
}
function preview197(r){
 const d=(v,n=0)=>num(v[1]-v[0],n);
 return card('معاينة الحل',(r.steps.length?r.steps.map((s,j)=>'<p><b>'+(j+1)+'. '+esc(s.label)+'</b><br>غير المتحقق من '+s.failsBefore+' إلى '+s.failsAfter+' • الحديد '+num(s.steel[0],0)+' ← '+num(s.steel[1],0)+' كغم ('+(s.steel[1]>=s.steel[0]?'+':'')+d(s.steel)+') • الخرسانة '+num(s.concrete[0],1)+' ← '+num(s.concrete[1],1)+' م³</p>'+(s.consent?note(esc(s.consent)):'')).join(''):'<p>لا يوجد بديل ضمن القيود يقلل الفحوص غير المتحققة.</p>')+
 (r.remaining.length?'<h4>يبقى غير متحقق بعد استنفاد البدائل</h4>'+r.remaining.slice(0,12).map(x=>'<p><b>'+esc(x.name)+'</b><br>'+esc(x.note)+'</p>').join('')+note('لم تُغيَّر الأحمال ولا مقاومة المواد ولا فئة التشطيبات ولا التربة. القيد الواجب تغييره مذكور لكل عنصر.'):r.steps.length?'<p><b style="color:#087755">كل الفحوص المحسوبة تتحقق بعد هذه التغييرات.</b></p>':'')+
 (r.steps.length?'<button type="button" class="hot" id="apply197">تطبيق وإعادة الحساب</button>':'')+'<button type="button" id="cancel197">إغلاق المعاينة</button>');
}
const confirmKeys=[['soil','تحمل التربة ونوعه ووحدته من تقرير التربة'],['fc','مقاومة الخرسانة من مواصفة المشروع'],['brick','صنف الطابوق والمونة أو فحص المنشور'],['loads','الأحمال الحية والدائمة حسب استعمال المبنى'],['layers','طبقات الأرضية والسطح'],['stair','سماكة بلاطة الدرج وحمله']];
const confirmOf={soil:'soil',unit:'soil',soilNet:'soil',df:'soil',gs:'soil',ks:'soil',fc:'fc',brickClass:'brick',mortar:'brick',fmTest:'brick',live:'loads',roof:'loads',balLive:'loads',stairLive:'loads',extra:'loads',waist:'stair'};
function report197(plan,a,ls,confirmed){
 const c=a.c,s=a.common.slab,today=new Date().toISOString().slice(0,10);
 const labels={soil:'تحمل التربة',unit:'معامل وحدة التحمل إلى kPa',soilNet:'نوع التحمل • 1 صافٍ 0 إجمالي',df:'عمق التأسيس م',gs:'وزن التربة kN/m³',ks:'معامل رد فعل التربة kN/m³',fc:'مقاومة الخرسانة MPa',fy:'إجهاد خضوع الحديد MPa',rc:'وزن الخرسانة kN/m³',brick:'وزن المباني kN/m³',brickClass:'صنف الطابوق • 1 أ 2 ب 3 ج',mortar:'المونة • 1 M/S 2 N',fmTest:'مقاومة منشور مفحوص MPa',live:'الحي للطابق kN/m²',roof:'الحي للسطح kN/m²',balLive:'حي الشرفة kN/m²',stairLive:'حي الدرج kN/m²',extra:'دائم إضافي kN/m²',edgeLoad:'حاجز الشرفة kN/m',sustained:'الحي المستمر ٪',damage:'حد العناصر غير الإنشائية L/',attach:'تأخير التشطيبات أشهر',slab:'سمك السقف مم',bh:'ارتفاع الرباط مم • 0 تلقائي',composite:'مقطع مركب',tb:'عرض الرباط المعلق مم • 0 سمك الجدار',fh:'سمك الأساس مم',waist:'سماكة بلاطة الدرج مم',cover:'غطاء السقف مم',bc:'غطاء الرباط مم',fcov:'غطاء الأساس مم',surcharge:'ردم فوق الأساس kPa',parapet:'ارتفاع الستارة م',tank:'وزن الخزان kN',roofStair:'فتحة درج إلى السطح'};
 const inputs=Object.keys(labels).map(k=>'<tr><td>'+labels[k]+'</td><td dir="ltr">'+c[k]+'</td><td>'+(c.mode?(confirmOf[k]?(confirmed[confirmOf[k]]?'مؤكد من مستند':'مفترض'):'اختيار تصميمي'):'تجريبي')+'</td></tr>').join('');
 const refs=Object.entries(S.REF).map(([k,r])=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td><td>'+esc(r[3])+'</td><td dir="ltr">'+esc(r[4])+'</td></tr>').join('');
 const excluded=a.checks.filter(x=>x.status==='excluded'||x.status==='na'||x.status==='missing').map(x=>'<li>'+esc(x.name)+' • '+esc(x.note||'')+'</li>').join('');
 const feet=a.walls.map((w,j)=>'<tr><td>ج'+(j+1)+' '+(w.axis==='x'?'رأسي':'أفقي')+' '+num(w.at/100)+' م</td><td>'+num(w.max||0,1)+'</td><td>'+(w.strap?.ok?w.strap.B/10+' مع شدّاد':w.combined?.ok?w.combined.B/10+' مشترك':w.foot?w.foot.B/10:'—')+'</td><td>'+(w.foot?.bar?'Ø'+w.foot.bar+'@'+w.foot.pitch:w.strap?.section?'Ø'+w.strap.section.bar+'@'+w.strap.section.pitch:w.combined?.bottom?'Ø'+w.combined.bottom.bar+'@'+w.combined.bottom.pitch:'—')+'</td></tr>').join('');
 return '<div id="report197"><h2>تقرير الحساب الإنشائي • دار العراق '+S.VERSION+'</h2><p>'+today+' • أرض '+num(plan.config.width/100)+' × '+num(plan.config.length/100)+' م • '+a.n+' طابق • جدران طابوق حاملة • خرسانة '+c.fc+' MPa • '+(c.mode?'مدخلات مشروع':'وضع تجريبي')+'</p>'+
 '<h3>النتيجة</h3><p><b>'+a.status.verdict+'</b> • متحقق '+a.status.ok+' • غير متحقق '+a.status.fail+' • بيانات ناقصة '+a.status.missing+'</p><p>هذا تحقق حسابي ضمن نطاق الجاذبية. ليس اعتماداً مهنياً للتنفيذ.</p>'+
 '<h3>المدخلات</h3><table>'+inputs+'</table><h3>طبقات الأرضية والسطح</h3><table>'+ls.map(l=>'<tr><td>'+esc(l.name)+'</td><td>طابق '+l.floor+' مم</td><td>سطح '+l.roof+' مم</td><td>'+l.density+' kN/m³</td></tr>').join('')+'</table>'+
 '<h3>سجل الحساب</h3>'+a.decks.map(d=>d.error?'<p>سقف '+floor(d.i)+' • '+esc(d.error)+'</p>':'<p><b>سقف '+floor(d.i)+'</b> • مساحة '+num(d.area)+' م² • دائم '+num(d.D)+' وحي '+num(d.L)+' kN/m² • مجموع الأحمال '+num(d.total[0]+d.total[1])+' kN ومجموع الردود '+num(d.sum[0]+d.sum[1])+' kN • باقي اتزان العزوم '+d.residual.toExponential(1)+' • درجات الحرية '+d.dof+' • أكبر عنصر '+num(d.hmax)+' م • عزم موجب '+num(d.pos)+' وسالب '+num(d.neg)+' kN·m/m • قص '+num(d.shear)+' kN/m • نقاط فقدت التلامس '+d.released.length+'</p>').join('')+
 (s?'<p><b>شبكة السقف</b> Ø'+s.bar+' كل '+s.pitch+' مم علوي وسفلي بالاتجاهين • مقاومة الانحناء '+num(s.phiM)+' kN·m/m والقص '+num(s.phiV)+' kN/m • أشد ترخيم '+num(s.ratio*100,0)+'٪ • مع تشقق الانكماش '+num(s.restrained*100,0)+'٪</p>':'')+
 '<h3>جدول الأسس</h3><table><tr><th>المحور</th><th>حمل الخدمة kN/m</th><th>العرض سم</th><th>العرضي</th></tr>'+feet+'</table>'+
 '<h3>مصفوفة الفحوص</h3>'+matrix197(a,true)+
 '<h3>المستبعد وغير المنطبق والناقص</h3><ul>'+excluded+'</ul>'+
 '<h3>التنبيهات</h3><ul>'+a.issues.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>'+
 '<h3>المراجع</h3><table><tr><th>المرجع</th><th>البند</th><th>الموضوع</th><th>شرط التطبيق</th><th>الرابط</th></tr>'+refs+'</table><p>أرقام البنود تُطابق مع النسخة المرخّصة قبل أي استعمال تنفيذي.</p></div>';
}

// 1.9.9 short result. Three steps, each with a 3D sketch drawn from the computed values.
const CX='#e8590c',CY='#1c4fd8',CT='#111'; // bars across the plot, bars along the plot, ties
function iso(build){
 const parts=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 const P=(x,y,z)=>{const u=(x-y)*.866,w=(x+y)*.5-z;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,w);y1=Math.max(y1,w);return u.toFixed(1)+' '+w.toFixed(1)};
 const api={
  line:(a,b,c,w)=>parts.push('<path d="M'+P(...a)+'L'+P(...b)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>'),
  face:(pts,fill,op=1)=>parts.push('<path d="M'+pts.map(p=>P(...p)).join('L')+'Z" fill="'+fill+'" fill-opacity="'+op+'" stroke="#3d5a57" stroke-width="3"/>'),
  box:(a,b,fill,op)=>{const [x,y,z]=a,[X,Y,Z]=b;api.face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],fill,op);api.face([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],fill,op);api.face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],fill,op)},
  loop:(x,a,b,c,w)=>parts.push('<path d="M'+[[x,a[0],a[1]],[x,b[0],a[1]],[x,b[0],b[1]],[x,a[0],b[1]]].map(p=>P(...p)).join('L')+'Z" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>')
 };
 build(api);
 const m=40;
 return '<div class="zoom198"><svg viewBox="'+(x0-m)+' '+(y0-m)+' '+(x1-x0+2*m)+' '+(y1-y0+2*m)+'" style="width:100%;max-height:340px">'+parts.join('')+'</svg></div>';
}
const spread=(n,lo,hi)=>Array.from({length:n},(_,k)=>n>1?lo+(hi-lo)*k/(n-1):(lo+hi)/2);
function slab3d(s,h,cover){
 const L=1500,w=Math.max(6,s.bar*.7),zb=cover+s.bar/2,zt=h-cover-s.bar/2,n=Math.floor(L/s.pitch);
 return iso(g=>{
  for(const [z1,z2] of [[zb,zb+s.bar],[zt,zt-s.bar]]){
   for(let k=0;k<=n;k++){const t=(L-n*s.pitch)/2+k*s.pitch;g.line([0,t,z1],[L,t,z1],CX,w)}
   for(let k=0;k<=n;k++){const t=(L-n*s.pitch)/2+k*s.pitch;g.line([t,0,z2],[t,L,z2],CY,w)}
  }
  g.box([0,0,0],[L,L,h],'#c9d6d3',.28);
 });
}
function beam3d(u){
 const L=1400,c=u.cover+5,w=Math.max(7,u.bar*.8),ys=n=>spread(n,c+10,u.b-c-10);
 return iso(g=>{
  for(const y of ys(u.bottom))g.line([0,y,c+10],[L,y,c+10],CY,w);
  const H=u.depth||u.total;
  for(const y of ys(u.top))g.line([0,y,H-c-10],[L,y,H-c-10],CX,w);
  if(u.side)for(const z of spread(2,H*.36,H*.64))for(const y of [c+10,u.b-c-10])g.line([0,y,z],[L,y,z],'#7036a1',w*.8);
  for(let x=u.stirrup/2;x<L;x+=u.stirrup)g.loop(x,[c,c],[u.b-c,H-c],CT,5);
  g.box([0,0,0],[L,u.b,u.total],'#c9d6d3',.22);
 });
}
function foot3d(f,k){
 const L=1400,c=f.cover,w=Math.max(7,f.bar*.8),ys=spread(k.bottom,c+f.bar,k.B-c-f.bar),yt=spread(k.top,c+f.bar,k.B-c-f.bar),wy=f.edge?0:(k.B-f.wall)/2;
 return iso(g=>{
  for(const y of ys)g.line([0,y,c+f.bar],[L,y,c+f.bar],CY,w);
  for(const y of yt)g.line([0,y,f.h-c-f.bar],[L,y,f.h-c-f.bar],CX,w);
  for(let x=f.tiePitch/2;x<L;x+=f.tiePitch)g.loop(x,[c,c],[k.B-c,f.h-c],CT,6);
  g.box([0,0,0],[L,k.B,f.h],'#c9d6d3',.22);
  g.box([0,wy,f.h],[L,wy+f.wall,f.h+350],'#e7c98f',.55);
 });
}
const dot=(c,t)=>'<span style="display:inline-block;width:14px;height:6px;border-radius:3px;background:'+c+';margin:0 4px"></span>'+t;
function summary198(a,applied){
 const m=S.summary(a),L=x=>'<bdi dir="ltr">'+x+'</bdi>',f=m.unifiedFoot;
 const big=x=>'<strong class="big177">'+L(x)+'</strong>';
 let slab=note('لم تتحقق شبكة للسقف.'),beam=note('لم يتحقق مقطع للرباط.'),foot=note('اختر صنف التربة أو أدخل مقاومتها لحساب الأساس.');
 if(m.slab){
  const where=r=>'سقف '+floor(r.i)+' • على بعد '+num((r.x+r.w/2)/100,1)+' م من اليسار و'+num((r.y+r.h/2)/100,1)+' م من الشارع';
  slab=(m.slab.zoned?'<p><b>الشبكة السفلية</b> على كامل السقف، قضبان بالاتجاهين</p><p>'+big('Ø'+m.slab.bar+' @ '+m.slab.pitch+' mm')+'</p><p><b>الحديد العلوي</b> فوق الجدران والحافات فقط</p><p>'+big('Ø'+m.slab.top.bar+' @ '+m.slab.top.pitch+' mm')+'<br>يمتد من وجه الجدار داخل الغرفة بالطول المبيّن في مخطط السقف العلوي • قضبان ربط تحته '+L('Ø'+m.slab.top.bar+' @ '+m.slab.top.tie+' mm')+'</p>':'<p>شبكتان، علوية وسفلية. كل شبكة قضبان بالاتجاهين.</p><p>'+big('Ø'+m.slab.bar+' @ '+m.slab.pitch+' mm')+'<br>نفس القطر والمسافة بالاتجاهين وفي الشبكتين، على كامل صبة كل طابق</p>')+'<p><p>حديد مضلّع إجهاد خضوعه '+m.fy+' ميغاباسكال • سمك السقف '+m.slab.h/10+' سم • الغطاء '+m.cover+' مم<br>وصلة التراكب '+m.slab.splice+' مم • التثبيت '+m.slab.anchor+' مم</p>'+
  (m.local.length?'<p><b>حديد إضافي موضعي</b> يوضع بين قضبان الوجه المذكور •<br>'+m.local.map(r=>(r.face==='bottom'?'سفلي • ':'علوي • ')+where(r)+' • '+L('Ø'+r.bar+' @ '+r.pitch+' mm')+' '+(r.axis==='x'?'عرضي':'طولي')+' • بطول '+num((r.axis==='x'?r.w:r.h)/100,1)+' م على عرض '+num((r.axis==='x'?r.h:r.w)/100,1)+' م').join('<br>')+'</p><small>مواضعه مؤشرة بالأحمر ومرمّزة على مخططات السقف في الأسفل.</small>':'')+
  (m.slab.zoned?'<div id="slab3d210"></div>':slab3d(m.slab,m.slab.h,m.cover)+'<p>'+dot(CX,'قضبان عرضية')+' '+dot(CY,'قضبان طولية')+'</p>');
 }
 if(m.beams.length){
  const u=m.unifiedBeam;
  beam='<div class="table188"><table><thead><tr><th>الصنف</th><th>المقطع</th><th>سفلي</th><th>علوي</th><th>الأتاري</th><th>طول الأتري</th></tr></thead><tbody>'+m.beams.map(b=>'<tr><td>'+esc(b.kind)+(b.side?'<br><small>مع '+b.side+'Ø'+b.bar+' جانبي للدرج</small>':'')+'</td><td dir="ltr">'+b.b/10+' × '+b.total/10+'</td><td dir="ltr">'+b.bottom+'Ø'+b.bar+'</td><td dir="ltr">'+b.top+'Ø'+b.bar+'</td><td dir="ltr">Ø10 @ '+b.stirrup+'</td><td>'+b.tie+' مم</td></tr>').join('')+'</tbody></table></div><p>المقطع بالسنتيمتر ويشمل سمك السقف. النازل تحت السقف '+a.bh/10+' سم. أقصى تسليح في كل صنف معمَّم على رباطات ذلك الصنف.</p>'+(m.ringFailed?note(m.ringFailed+' رباط فوق فتحة لم يتحقق. التفاصيل في الأسفل.'):'')+beam3d(u)+'<p>'+dot(CX,'علوي')+' '+dot(CY,'سفلي')+' '+dot(CT,'أتاري')+(u.side?' '+dot('#7036a1','جانبي'):'')+'</p><small>الرسم لأثقل صنف • '+esc(u.kind)+'.</small>';
 }
 if(f){
  const mid=f.kinds.find(k=>k.kind==='وسطي')||f.kinds[0],wide=mid.classes.at(-1);
  foot='<p>ارتفاع الأساس '+big(f.h/10+' cm')+' لكل المحاور. الأتاري المغلقة هي التسليح الرئيسي، والحديد العلوي لتثبيتها فقط.</p>'+f.kinds.map(k=>'<p><b>'+esc(k.kind)+'</b> • أتاري '+big('Ø'+k.bar+' @ '+k.tiePitch+' mm')+' • الطولي السفلي كل '+k.long+' مم كحد أقصى</p><div class="table188"><table><thead><tr><th>العرض</th><th>طولي سفلي</th><th>طولي علوي</th><th>طول الأتري</th><th>الطول</th></tr></thead><tbody>'+k.classes.map(c=>'<tr><td>'+c.B/10+' سم</td><td dir="ltr">'+c.bottom+'Ø'+k.bar+'</td><td dir="ltr">'+c.top+'Ø'+k.bar+'</td><td>'+c.tie+' مم</td><td>'+num(c.length,1)+' م</td></tr>').join('')+'</tbody></table></div>').join('')+
  (f.lever?'<p>الأساس عند حدود الأرض يمسكه أساس كل جدار متعامد معه • يُضاف في أعلى أساس الجدار المتعامد حديد '+L('Ø'+f.lever.bar+' @ '+f.lever.pitch+' mm')+' يمتد من حد الأرض حتى أول أساس داخلي موازٍ'+(f.lever.h>f.h?' • سمك أساس الجدار المتعامد '+f.lever.h/10+' سم':'')+'</p>':'')+
  (f.strap?'<p>الأساس عند حدود الأرض يُربط بشدّاد على كل جدار متعامد، الأكبر '+L(f.strap.b/10+' × '+f.strap.h/10+' cm')+' • علوي '+L(f.strap.count+'Ø'+f.strap.bar)+' • سفلي '+L('2Ø'+f.strap.bar)+' • أتاري '+L('Ø10 @ '+f.strap.pitch+' mm')+'</p>':'')+
  (m.fence?.ok?'<p><small>السياج الخارجي • طول '+num(m.fence.length,1)+' م بارتفاع '+num(m.fence.H,1)+' م وسمك '+m.fence.b/10+' سم. الأبواب الخارجية محسوبة جداراً. الأساس لامركزي والجدار عند طرفه. الرياح على السياج خارج الحساب.</small></p>':'')+
  (f.open?note(f.open+' محور لم يُحسم أساسه. التفاصيل في الأسفل.'):'')+foot3d({...f,bar:mid.bar,tiePitch:mid.tiePitch},wide)+'<p>'+dot(CX,'طولي علوي')+' '+dot(CY,'طولي سفلي')+' '+dot(CT,'أتاري')+'</p><small>الرسم لأساس وسطي بعرض '+wide.B/10+' سم والجدار فوقه.</small><p><small>مقاومة التربة '+num(m.soil,0)+' كيلوباسكال'+(m.soilAssumed?' • افتراضية حسب صنف التربة':' • مدخلة كرقم')+'</small></p>';
 }
 return card('نتائج التصميم • خرسانة '+m.fc+' MPa',(applied.length?'<p><small>طُبّق تلقائياً لتأمين المنشأ • '+applied.map(esc).join(' • ')+'</small></p>':'')+
  '<h4>١ • تسليح السقف</h4>'+slab+'<h4>٢ • تسليح الرباط</h4>'+beam+'<h4>٣ • تسليح الأساس</h4>'+foot+
  (m.fail?note('بقي '+m.fail+' فحصاً غير متحقق. التفاصيل في الأسفل.'):''));
}
// Two-finger zoom and one-finger pan on any drawing wrapped in .zoom198, plus buttons.
function zoomable(root){
 root.querySelectorAll('.zoom198').forEach(box=>{
  if(box.dataset.ready)return;box.dataset.ready='1';
  const svg=box.querySelector('svg');if(!svg)return;
  box.style.cssText+='position:relative;overflow:hidden;border-radius:10px;background:#fff';
  svg.style.transformOrigin='0 0';
  let k=1,x=0,y=0,start=null;
  const apply=()=>{k=Math.max(1,Math.min(8,k));const w=box.clientWidth,h=box.clientHeight;x=Math.min(0,Math.max(w-w*k,x));y=Math.min(0,Math.max(h-h*k,y));svg.style.transform='translate('+x+'px,'+y+'px) scale('+k+')'};
  const at=t=>{const r=box.getBoundingClientRect();return [t.clientX-r.left,t.clientY-r.top]};
  const zoom=(f,cx,cy)=>{const old=k;k=Math.max(1,Math.min(8,k*f));x=cx-(cx-x)*k/old;y=cy-(cy-y)*k/old;apply()};
  box.addEventListener('touchstart',e=>{
   if(e.touches.length===2){const [a,b]=[at(e.touches[0]),at(e.touches[1])];start={d:Math.hypot(a[0]-b[0],a[1]-b[1]),k,x,y,c:[(a[0]+b[0])/2,(a[1]+b[1])/2]}}
   else if(e.touches.length===1&&k>1)start={p:at(e.touches[0]),x,y};
  },{passive:true});
  box.addEventListener('touchmove',e=>{
   if(!start)return;
   if(e.touches.length===2&&start.d){e.preventDefault();const [a,b]=[at(e.touches[0]),at(e.touches[1])],d=Math.hypot(a[0]-b[0],a[1]-b[1]);k=Math.max(1,Math.min(8,start.k*d/start.d));x=start.c[0]-(start.c[0]-start.x)*k/start.k;y=start.c[1]-(start.c[1]-start.y)*k/start.k;apply()}
   else if(e.touches.length===1&&start.p&&k>1){e.preventDefault();const p=at(e.touches[0]);x=start.x+p[0]-start.p[0];y=start.y+p[1]-start.p[1];apply()}
  },{passive:false});
  box.addEventListener('touchend',()=>{start=null});
  const bar=document.createElement('div');bar.style.cssText='position:absolute;top:6px;left:6px;display:flex;gap:4px;z-index:2';
  for(const [t,fn] of [['+',()=>zoom(1.6,box.clientWidth/2,box.clientHeight/2)],['−',()=>zoom(1/1.6,box.clientWidth/2,box.clientHeight/2)],['⟲',()=>{k=1;x=y=0;apply()}]]){
   const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',t==='+'?'تكبير':t==='−'?'تصغير':'إعادة');b.style.cssText='width:36px;height:36px;padding:0;margin:0;border-radius:8px;font-size:18px;line-height:1';b.onclick=fn;bar.appendChild(b);
  }
  box.appendChild(bar);box.dataset.zoom='1';box._zoom=()=>k;
 });
}
root.showStructure188=function(panel,plan,state){
 const saved=state.structure188||{},v={...S.defaults,...saved.settings},ls=S.layers(),undo=[];
 // Projects saved before 1.9.7. Slab is fixed at 200 mm and concrete is one of two grades.
 if([0,180].includes(v.slab))v.slab=200;
 if(![25,35].includes(v.fc))v.fc=v.fc<35?25:35;
 if(saved.settings?.eco===undefined)v.eco=1; // class-based economy schedule unless the project turned it off
 if(saved.settings?.zoned===undefined)v.zoned=1; // 2.1.0: bottom mesh with top bars over the supports
 if(![12,16].includes(v.bar))v.bar=12; // the bar diameter is chosen up front. Ø12 unless the project says Ø16
 const old220=!saved.settings||!(parseFloat(saved.version)>=2.2);
 if(old220){Object.assign(v,{brick:18,subbase:300,pattern:0,site:1,footClasses:3,lever:1,twist:0});if(!saved.settings?.soilNet)v.soilNet=1}
 v.prefer=1; // the chosen diameter is used wherever it verifies. A member that cannot be verified with it takes the other one
 if(!saved.settings)v.soilKind=1; // new project: presumptive clay until a soil report is entered
 let confirmed={...saved.confirmed};
 ls.forEach((l,i)=>{for(const k of ['floor','roof','density'])if(Number.isFinite(saved.layers?.[i]?.[k]))l[k]=saved.layers[i][k]});
 if(old220)ls[6].roof=0; // roof slope concrete is not used in these houses
 const fields=names=>names.map(([k,title])=>field(k,title,v[k])).join('');
 const yes=[[0,'لا'],[1,'نعم']];
 const coverageKeys={};
 const extras=[plan,...plan.levels||[]].flatMap((p,i)=>p.rooms.map((r,j)=>{
  if(!S.openKinds.includes(r.kind))return '';
  const key=i+'-'+j,token=[plan.config.width,plan.config.length,i,r.kind,r.x,r.y,r.w,r.h].join('/');
  coverageKeys[key]=token;
  return '<label style="display:flex;align-items:center;gap:8px"><input style="width:auto" type="checkbox" data-cover="'+key+'" '+((saved.coverage?.[token]??r.covered===true)?'checked':'')+'>'+esc(floor(i)+' • '+r.name+' • '+num(r.w/100)+' × '+num(r.h/100)+' م')+'</label>';
 })).join('');
 const mat=ls.map((l,i)=>'<div class="layer188">'+esc(l.name)+['floor','roof','density'].map((k,j)=>field(k+i,['طابق مم','سطح مم','kN/m³'][j],l[k])).join('')+'</div>').join('');
 if(!document.getElementById('style197')){
  const st=document.createElement('style');st.id='style197';
  st.textContent='#report197{background:#000;color:#fff;padding:10px;border-radius:10px;overflow:auto;font-family:"Times New Roman",serif}#report197 table{border-collapse:collapse;width:100%}#report197 td,#report197 th{border:1px solid #777;padding:3px 5px;font-size:.85em;color:#fff}#report197 b{color:inherit}#struct188 tr[data-row]{cursor:pointer}@media print{body *{visibility:hidden!important}#report197,#report197 *{visibility:visible!important}#report197{position:absolute;top:0;right:0;left:0;background:#fff;color:#000}#report197 td,#report197 th{color:#000;font-size:9px}}';
  document.head.appendChild(st);
 }
 panel.innerHTML='<div id="struct188"><h2>تصميم إنشائي • ACI 318M-14</h2><p>جدران طابوق حاملة • '+plan.config.floors+' طابق • خرسانة مسلحة • أحمال الجاذبية</p>'+
 '<div class="grid177">'+options('soilKind','التربة',[[1,'طينية أو غرينية • 72 كيلوباسكال'],[2,'رملية • 96 كيلوباسكال'],[3,'حصى رملي • 144 كيلوباسكال'],[0,'قيمة من تقرير التربة']],v.soilKind)+options('fc','الخرسانة',[[25,'٢٥ MPa'],[35,'٣٥ MPa']],v.fc)+field('soil','مقاومة التربة كرقم • كيلوباسكال • اختياري',v.soil||null)+options('bar','قطر الحديد الرئيسي',[[12,'Ø12 ملم'],[16,'Ø16 ملم']],v.bar)+'</div><small id="unit197"></small>'+
 '<button type="button" id="calc188" class="hot">احسب</button><div id="results188" aria-live="polite"></div>'+
 '<details><summary>إعدادات إضافية • اختيارية</summary><div class="grid177">'+options('auto','تطبيق الحلول المحسوبة تلقائياً',[[1,'نعم'],[0,'لا • أعاينها أولاً']],v.auto??1)+options('torsion','فحص التواء الرباط المعلّق',[[0,'مستبعد'],[1,'مفعّل']],v.torsion)+options('eco','تعميم أقصى تسليح',[[1,'ضمن كل صنف • اقتصادي'],[0,'على كل العناصر']],v.eco)+fields([['fenceH','ارتفاع السياج الخارجي م • صفر لإلغائه'],['fenceT','سمك السياج مم']])+'</div>'+
 '<details'+(v.mode?' open':'')+'><summary>أدوات المشاريع الكبيرة</summary><div class="grid177">'+options('mode','وضع المدخلات',[[0,'تجريبي • قيم افتراضية'],[1,'مشروع موثّق']],v.mode)+'</div><details id="confirm197"'+(v.mode?' open':'')+'><summary>توثيق المدخلات • لوضع المشروع</summary><p>علّم ما أكدته من مستند. ما لا يُعلَّم يبقى «مفترضاً» ويمنع نتيجة «تحقق حسابياً».</p>'+confirmKeys.map(([k,t])=>'<label style="display:flex;align-items:center;gap:8px"><input style="width:auto" type="checkbox" data-confirm="'+k+'" '+(confirmed[k]?'checked':'')+'>'+esc(t)+'</label>').join('')+'</details></details>'+
 '<h3>التربة</h3><div class="grid177">'+options('unit','وحدة التحمل',[[1,'kPa • kN/m²'],[9.80665,'طن قوة/م²'],[98.0665,'كغم قوة/سم²']],v.unit)+options('soilNet','نوع التحمل في التقرير',[[0,'إجمالي'],[1,'صافٍ']],v.soilNet)+fields([['subbase','سمك الحصى الخابط المحدول تحت الأساس مم • صفر إن لم يوجد'],['subQ','تحمل طبقة الحصى الخابط كيلوباسكال'],['df','عمق التأسيس م • للتحمل الصافي'],['gs','وزن التربة kN/m³ • للتحمل الصافي'],['ks','معامل رد فعل التربة kN/m³ • صفر إن لم يتوفر']])+'</div>'+
 '<h3>المواد</h3><div class="grid177">'+options('brickClass','صنف الطابوق العراقي • م.ق.ع 25',[[1,'أ • 18 نيوتن/مم²'],[2,'ب • 13 نيوتن/مم²'],[3,'ج • 9 نيوتن/مم²']],v.brickClass)+options('mortar','مونة البناء',[[1,'سمنت ورمل قوية • M أو S'],[2,'اعتيادية • N']],v.mortar)+field('fmTest','مقاومة منشور بناء مفحوص MPa • صفر لاعتماد الصنف',v.fmTest)+'</div>'+
 '<h3>القطاعات</h3><div class="grid177">'+options('fh','سمك الأساس لكل المحاور',[[300,'٣٠ سم'],[400,'٤٠ سم']],v.fh)+options('slab','سمك السقف الثابت لكل الطوابق',[[200,'٢٠ سم ثابت']],200)+options('slabAuto','حديد السقف',[[0,'بالقطر المختار في الأعلى'],[1,'تلقائي ١٢ أو ١٦ للسقف فقط']],v.slabAuto)+options('zoned','توزيع حديد السقف',[[1,'شبكة سفلية وعلوي فوق الجدران'],[0,'شبكتان كاملتان']],v.zoned)+options('site','تباعد الحديد',[[1,'أرقام تنفيذية • السقف كل ٥ سم والأتاري كل ٢٫٥ سم'],[0,'أوسع تباعد يسمح به الحساب']],v.site)+options('footClasses','عدد عروض الأسس',[[3,'ثلاثة عروض'],[2,'عرضان'],[4,'أربعة عروض'],[0,'عرض لكل جدار حسب حمله']],v.footClasses)+options('lever','ربط الأساس الطرفي',[[1,'بأساس الجدار المتعامد • شدّاد عند الضرورة فقط'],[0,'بشدّاد مستقل']],v.lever)+options('pattern','تحميل الحمل الحي',[[0,'على كل الغرف معاً'],[1,'متناوب غرفة غرفة']],v.pattern)+options('twist','صلابة التواء البلاطة',[[0,'مهملة • حديد أقل'],[1,'مُدخلة']],v.twist)+
 options('bh','ارتفاع الرباط تحت البلاطة',[[0,'٣٠ لطابق أو طابقين، ٤٠ لثلاثة'],[300,'٣٠ سم'],[400,'٤٠ سم']],v.bh)+options('composite','صب الرباط مع البلاطة كمقطع مركب',yes,v.composite)+options('tb','عرض الرباط المعلّق',[[0,'بسمك الجدار'],[300,'٣٠ سم'],[350,'٣٥ سم'],[400,'٤٠ سم']],v.tb)+'</div>'+
 '<h3>الخدمة</h3><div class="grid177">'+field('sustained','الحي المستمر ٪',v.sustained)+options('damage','عناصر غير إنشائية متصلة',[[480,'حساسة للترخيم • L/480'],[240,'غير حساسة • L/240'],[0,'دون عناصر متصلة • آني']],v.damage)+options('attach','تركيب القواطع والتشطيبات بعد فك القوالب',[[0,'مباشرة • لا خصم'],[3,'بعد ٣ أشهر'],[6,'بعد ٦ أشهر'],[12,'بعد سنة']],v.attach)+
 fields([['people','أشخاص على كامل السطح'],['mass','كتلة الشخص كغم']])+'</div>'+
 (extras?'<details><summary>تحديد المساحات المسقفة الإضافية</summary><p>الغرف والممرات الداخلية محسوبة تلقائياً. حدّد فقط المساحات المغطاة المستندة على جدران حاملة، واترك الكوابيل والفناء المفتوح دون تحديد. تُقرأ الشرفات الأمامية تلقائياً من بيانات الطابق الأعلى.</p>'+extras+'</details>':'')+
 '<details><summary>طبقات الأرضية والسطح</summary><p>السماكات بالملم، والصفر يستبعد المادة. القيم أمثلة قابلة للتعديل.</p>'+mat+'</details>'+
 '<details><summary>الأحمال والدرج والخزان والأغطية</summary><div class="grid177">'+
 fields([['live','الحي للطابق kN/m²'],['roof','الحي للسطح kN/m²'],['balLive','حي الشرفة kN/m²'],['stairLive','حي الدرج kN/m²'],['waist','سماكة بلاطة الدرج مم'],['edgeLoad','وزن حاجز الشرفة الأمامي kN/m'],['extra','دائم إضافي لكل سقف kN/m²'],['rc','خرسانة kN/m³'],['brick','مباني kN/m³'],['finish','إكساء وجهي الجدار kN/m²'],['parapet','ارتفاع الستارة م'],['surcharge','ضغط الردم فوق الأساس kPa'],['tank','وزن الخزان المملوء على السطح kN • صفر إن لم يوجد'],['tankX','مركز الخزان من اليسار م'],['tankY','مركز الخزان من الشارع م'],['tankA','ضلع قاعدة الخزان م'],['cover','غطاء السقف مم'],['bc','غطاء الرباط مم'],['fcov','غطاء الأساس مم'],['span','أدنى بحر حر مفروض للرباط م']])+
 options('roofStair','فتحة درج في سقف الطابق الأخير',[[1,'نعم • درج إلى السطح'],[0,'لا • السقف مغلق فوق الدرج']],v.roofStair)+options('envelope','غلاف حمل الرباطات',[[0,'باتجاه البحر القصير'],[1,'غلاف مستقل لكل جدار']],v.envelope)+options('strip','حد أدنى احتياطي بشريحة بسيطة',[[0,'لا • السقف المستمر يحكم'],[1,'نعم • محافظ جداً']],v.strip)+'</div></details>'+
 '<details><summary>أساس الحساب وحدوده</summary><p>الأطوال تُقرأ من البلان بالسنتيمتر ويجري الحساب بدقة كاملة قبل التقريب. كل سقف متصل يُحل شبكةً متعامدة مستمرة بالاتجاهين فوق محاور الجدران. المنور والفناء غير المسقف وفتحة الدرج فراغات حقيقية. الرباط المعلّق يدخل بصلابته ووزنه ولا يُثبَّت رأسياً إلا عند مسنديه. الحمل الحي يُحل لكل غرفة منفردة ثم يُركَّب أسوأ نمط متزامن لكل مقطع. ردود الأفعال تنتقل طابقاً فطابقاً ويُكوَّن الغلاف عند المقطع. يُفحص اتزان القوى والعزوم لكل سقف، وتُحرَّر نقاط الارتكاز التي يتجاوز رفعها الوزن الواقع عليها ويعاد التحليل.</p><p>تسليح السقف • الشبكة السفلية تُحسب من العزوم الموجبة في بحور الغرف. الحديد العلوي يوضع حيث يُظهر غلاف التحميل المتناوب عزماً سالباً، ولا يقل امتداده عن ٠٫٣ من البحر الصافي عند المسند المستمر و٠٫٢ عند الحافة. كل ذروة تتجاوز مقاومة الشبكة أو الحديد العلوي تأخذ قضباناً إضافية موضعية، ولا تتجاوز مساحتها ٤٪ من السقف وإلا تُكثَّف الشبكة كلها. الترخيم يُحسب دون حديد ضغط. نقاط البلاطة الواقعة على رباط معلّق يُفحص ترخيمها مع ذلك الرباط.</p><p>الأساس • التحمل المدخل كرقم يُعامل صافياً ما لم تختر غير ذلك. طبقة الحصى الخابط المحدولة توزّع ضغط الأساس بميل ٢ رأسي إلى ١ أفقي، فتُفحص التربة الأصلية على عرض الأساس مضافاً إليه سمك الطبقة، وتُفحص الطبقة نفسها على الضغط المباشر. الأساس الطرفي يمسكه أساس الجدار المتعامد بحديد علوي، ثم بسمك ٤٠ سم، ثم بشدّاد مستقل. عروض الأسس تُجمع في عدد محدود يقلل الخرسانة المضافة.</p><p>الحمل الحي على كل الغرف معاً متى كان لا يتجاوز ثلاثة أرباع الدائم حسب 6.4.3.3.</p><p>النموذج بلا صلابة التواء للبلاطة افتراضياً، فالعزوم والترخيم أكبر من الواقع. عند إدخالها يُضاف عزم الالتواء إلى عزمي الوجهين. نهاية الجدار لا تثبّت الشريحة التي تتجاوزها. محاور الجدران مساند حدّية، وخطوط الشبكة داخل سمك الجدار تُضم إلى محوره.</p><p>الرياح والزلازل مستبعدة بقرار المالك. الهبوط يحتاج بيانات من تقرير التربة. مقاومة البناء من صنف الطابوق العراقي وجدول طريقة مقاومة الوحدة، أو من فحص منشور تدخله. طبقة السبيس ليست تقرير تحمل.</p><p>المراجع • ACI 318M-14 للخرسانة، ASCE 7-10 لمعاملات الأحمال، TMS 402-13 و602-13 لجدران الطابوق، والمواصفة العراقية 25/1988 لأصناف الطابوق. جدول البنود الكامل في التقرير.</p></details></details></div>';
 const box=document.getElementById('results188');
 const get=k=>{const el=document.getElementById(id(k));if(!el)return v[k];return el.value===''&&k!=='soil'?NaN:Number(el.value)};
 const setFields=obj=>{for(const k in obj){v[k]=obj[k];const el=document.getElementById(id(k));if(el&&k!=='beams')el.value=obj[k]}if('beams' in obj&&!obj.beams?.length)delete v.beams};
 const unitNote=()=>{
  const soil=get('soil'),q=soil*get('unit'),el=document.getElementById('unit197');
  if(!soil&&get('soilKind')){el.textContent='لم يُدخل تقرير تربة. يُستعمل التحمل الافتراضي '+S.PRESUMED[get('soilKind')]+' كيلوباسكال حسب صنف التربة.';return}
  el.textContent=soil?'التحمل المدخل يساوي '+num(q,1)+' kPa = '+num(q/9.80665,2)+' طن قوة/م² = '+num(q/98.0665,3)+' كغم قوة/سم².'+(q<40||q>600?' قيمة غير مألوفة. تحقق من الوحدة.':''):'لم يُدخل تحمل التربة. تبقى فحوص الأساس «بيانات ناقصة».';
 };
 function compute(){
  const key=w=>[w.axis,w.at,w.lo,w.hi].join('/');
  const c={...S.defaults};for(const k in c)if(k!=='fy')c[k]=get(k);
  c.prefer=1;
  if(c.soil>0)c.soilKind=0;
  if(v.beams?.length)c.beams=v.beams;
  const auto=get('auto')!==0,applied=[];v.auto=auto?1:0;
  ls.forEach((l,i)=>{for(const k of ['floor','roof','density'])l[k]=get(k+i)});
  const coverage={},stored={};
  panel.querySelectorAll('[data-cover]').forEach(el=>{coverage[el.dataset.cover]=stored[coverageKeys[el.dataset.cover]]=el.checked});
  confirmed={};panel.querySelectorAll('[data-confirm]').forEach(el=>{confirmed[el.dataset.confirm]=el.checked});
  let a=S.calculate(plan,c,ls,coverage);
  // Computed alternatives that need no consent are applied at once. Loads, materials and soil stay untouched.
  if(auto&&a.status.fail){
   const r=S.solve(plan,c,ls,coverage);
   for(const s of r.steps){
    if(s.consent)break;
    Object.assign(c,s.change);applied.push(s.label);
   }
   if(applied.length){a=S.calculate(plan,c,ls,coverage);setFields(Object.fromEntries(Object.keys(c).filter(k=>k!=='beams'&&document.getElementById(id(k))).map(k=>[k,c[k]])))}
  }
  const alt=S.calculate(plan,{...c,fh:700-c.fh},ls,coverage);
  let other;try{other=S.calculate(plan,{...c,fc:c.fc===25?35:25},ls,coverage)}catch(e){other={error:e.message,c:{fc:c.fc===25?35:25}}}
  if(!a.walls.length)throw Error('لا توجد محاور قابلة للفحص.');
  Object.assign(v,c);
  window.last188={plan,result:a};
  state.structure188={coverage:stored,settings:{...c,auto:v.auto},layers:ls.map(l=>({...l})),confirmed:{...confirmed},version:S.VERSION};
  const undocumented=c.mode?confirmKeys.filter(([k])=>!confirmed[k]).map(([,t])=>t):[];
  const pair=c.fc===25?[a,other]:[other,a];
  box.innerHTML=summary198(a,applied)+'<div id="shop210"></div><details id="more198"><summary>التفاصيل الهندسية الكاملة</summary>'+status197(a,undocumented)+
   (a.status.fail?'<button type="button" class="hot" id="solve197">معاينة الحل • تجربة البدائل آلياً</button>':'')+
   (undo.length?'<button type="button" id="undo197">تراجع عن آخر تطبيق</button>':'')+'<div id="preview197"></div>'+
   compare197(pair,c.fc)+schedule(a)+card('مصفوفة الفحوص',matrix197(a,false))+review192(a)+[...a.issues].map(note).join('')+
   '<h3>الأساس والرباط</h3>'+options('wall','المحاور حسب الحمل • الأعلى أولاً',a.walls.map((w,i)=>[i,'ج'+(i+1)+(w.edge?' • طرفي':'')+' • '+num(w.D+w.L,1)+' kN/m • '+(w.strap?.ok?w.strap.B/10+' × '+c.fh/10+' سم مع شدّاد • ':w.combined?.ok?'مشترك '+w.combined.B/10+' سم • ':w.foot?(w.edge||w.overlap||w.foot.blocked?'غير محسوم ':'')+w.foot.B/10+' × '+w.foot.h/10+' سم • ':'')+w.rows.at(-1).rooms.join(' / ')]),0)+
   (a.common.foot?'<button type="button" id="steel190">عرض أول أساس له تسليح موحّد</button>':'')+'<div id="wall188"></div><h3>تسليح السقف المستمر</h3>'+options('room','اختر السقف',a.decks.map((z,i)=>[i,'سقف '+floor(i)]),0)+'<div class="card177" id="room188"></div>'+
   '<h3>التقرير والتحقق من النموذج</h3><button type="button" id="report197btn">إنشاء تقرير قابل للطباعة</button><button type="button" id="mesh197">فحص تقارب الشبكة • قد يستغرق وقتاً</button><div id="mesh197out"></div><div id="reportHost197"></div></details>';
  const on=(name,fn)=>{const el=document.getElementById(name);if(el)el.onclick=fn};
  on('swapfc197',()=>{document.getElementById(id('fc')).value=c.fc===25?35:25;run()});
  on('undo197',()=>{setFields(undo.pop());run()});
  on('solve197',()=>{
   const host=document.getElementById('preview197');host.innerHTML='<p>جارٍ تجربة البدائل…</p>';
   setTimeout(()=>{
    try{
     const r=S.solve(plan,c,ls,coverage);
     host.innerHTML=preview197(r);
     on('cancel197',()=>{host.innerHTML=''});
     on('apply197',()=>{
      if(r.steps.some(s=>s.consent)&&!confirm('الحل يتضمن بنداً يحتاج موافقتك\n'+r.steps.filter(s=>s.consent).map(s=>s.consent).join('\n')+'\n\nهل توافق على تطبيقه؟'))return;
      const prev={};for(const k of Object.keys(r.settings))if(JSON.stringify(r.settings[k])!==JSON.stringify(c[k]))prev[k]=c[k]??null;undo.push(prev);setFields(r.settings);run();
     });
     host.scrollIntoView({block:'start'});
    }catch(e){host.textContent=e.message}
   },30);
  });
  on('report197btn',()=>{
   const host=document.getElementById('reportHost197');
   host.innerHTML='<button type="button" id="print197">طباعة أو حفظ PDF</button>'+report197(plan,a,ls,confirmed);
   on('print197',()=>{if(typeof window.print==='function')window.print();else alert('الطباعة غير متاحة في هذا الجهاز. انسخ التقرير أو افتح التطبيق من المتصفح.')});
   host.scrollIntoView({block:'start'});
  });
  on('mesh197',()=>{
   const out=document.getElementById('mesh197out');out.innerHTML='<p>جارٍ إعادة الحل بشبكة ٣٠ سم…</p>';
   setTimeout(()=>{
    try{
     const rows=S.convergence(plan,c,ls,coverage);
     out.innerHTML='<div class="table188"><table><thead><tr><th>السقف</th><th>العنصر الأكبر م</th><th>درجات الحرية</th><th>عزم موجب</th><th>عزم سالب</th><th>ترخيم مرن مم</th></tr></thead><tbody>'+rows.map(r=>'<tr><th>'+floor(r.i)+' • ٦٠ سم</th><td>'+num(r.coarse.h)+'</td><td>'+r.coarse.dof+'</td><td>'+num(r.coarse.pos)+'</td><td>'+num(r.coarse.neg)+'</td><td>'+num(r.coarse.gross)+'</td></tr><tr><th>'+floor(r.i)+' • ٣٠ سم</th><td>'+num(r.fine.h)+'</td><td>'+r.fine.dof+'</td><td>'+num(r.fine.pos)+'</td><td>'+num(r.fine.neg)+'</td><td>'+num(r.fine.gross)+'</td></tr>').join('')+'</tbody></table></div><small>الفرق بين الشبكتين يقيس حساسية النتائج لحجم العنصر. ذروة العزم السالب عند نهايات الجدران موضعية وتتأثر بالشبكة أكثر من غيرها.</small>';
    }catch(e){out.textContent=e.message}
   },30);
  });
  box.querySelectorAll('tr[data-row]').forEach(tr=>tr.onclick=()=>{
   const x=a.checks[+tr.dataset.row],spot=document.getElementById('spot197');
   if(spot){spot.innerHTML='<p><b>'+esc(x.name)+'</b></p>'+locate197(plan,x);spot.scrollIntoView({block:'center'})}
  });
  const selector=document.getElementById(id('wall'));
  selector.selectedIndex=Math.max(0,a.walls.findIndex(w=>key(w)===box.dataset.axis));
  const wall=()=>{const w=a.walls[get('wall')];box.dataset.axis=key(w);document.getElementById('wall188').innerHTML=summary189(w,a)+'<p>محور '+(w.axis==='x'?'رأسي من اليسار':'أفقي من الشارع')+' '+num(w.at/100)+' م • من '+num(w.lo/100)+' إلى '+num(w.hi/100)+' م</p>'+draw(plan,w)+'<small>البرتقالي محور الجدار'+(w.foot?' والأخضر عرض الشريط داخل الأرض.':'.')+'</small>'+compare190(w,a,alt)+report(w,a);
   const swap=document.getElementById('switch190');if(swap)swap.onclick=()=>{document.getElementById(id('fh')).value=alt.c.fh;run();document.getElementById('foot189')?.scrollIntoView({block:'center'})};
   const jump=document.getElementById('soilJump189');
   if(jump)jump.onclick=()=>{const soil=document.getElementById(id('soil'));soil.focus();soil.scrollIntoView({block:'center'})};
   const trySteel=document.getElementById('trySteel191');if(trySteel)trySteel.onclick=()=>{document.getElementById(id('slabAuto')).value=1;run()};
  };
  on('jumpGrid192',()=>document.getElementById(id('room')).scrollIntoView({block:'center'}));
  box.querySelectorAll('[data-check]').forEach(el=>el.onclick=()=>{selector.selectedIndex=+el.dataset.check;wall();document.getElementById('foot189').scrollIntoView({block:'center'})});
  on('steel190',()=>{
   selector.selectedIndex=a.walls.findIndex(w=>w.foot&&!w.edge&&!w.overlap&&!w.foot.blocked);
   wall();document.querySelector('#wall188 h4.mesh190')?.scrollIntoView({block:'center'});
  });
  const room=()=>{
   const target=document.getElementById('room188'),i=get('room');
   const mode=document.getElementById(id('layer194'))?.value||'grid';
   target.innerHTML=a.decks[i].error?note(esc(a.decks[i].error)):slabPlan(a,i,mode);
   const layer=document.getElementById(id('layer194'));if(layer)layer.onchange=room;
   zoomable(target);
  };
  document.getElementById(id('wall')).onchange=wall;document.getElementById(id('room')).onchange=room;wall();room();
  if(root.Shop210)try{
   const M=root.Shop210.mount(document.getElementById('shop210'),plan,a,zoomable),spot=document.getElementById('slab3d210');
   if(spot&&M.grid)spot.innerHTML='<div class="shop210"><div class="zoom198">'+root.Shop210.slab3d(M,M.grid.tops?.find(r=>r.reach)?.reach||0)+'</div>'+root.Shop210.slabKey(M)+'</div>';
  }catch(e){document.getElementById('shop210').textContent=e.message}
  zoomable(box);
 }
 function run(){
  // Old results are removed before the new run so nothing stale stays on screen.
  box.removeAttribute('data-fresh');box.textContent='جارٍ الحساب…';unitNote();
  setTimeout(()=>{try{compute();box.dataset.fresh=String(Date.now())}catch(e){box.textContent=e.message}},20);
 }
 panel.querySelectorAll('#struct188 input,#struct188 select').forEach(el=>el.oninput=()=>{
  if(box.contains(el))return;
  box.removeAttribute('data-fresh');box.textContent='تغيّرت البيانات. اضغط احسب لتحديث النتائج.';unitNote();
 });
 document.getElementById('calc188').onclick=run;run();
};
})(globalThis);

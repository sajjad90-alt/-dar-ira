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
 (list.length?'<details><summary>محاور تحتاج مراجعة منفصلة ('+list.length+')</summary>'+list.join('')+'</details>':'')+
 '<button type="button" id="jumpGrid192">عرض مسقط تسليح السقف</button>';
}
function schedule(a){
 const {slab:s,beam:b,foot:f}=a.common;
 const line=(title,v,total,desc)=>'<p><strong>'+title+'</strong> • '+(v?.used||0)+' من '+total+'<br>'+(v?desc:'لا يوجد مقطع قابل للتوحيد')+'</p>';
 const critical=a.panels.reduce((x,y)=>Math.max(x.pos,x.neg)>=Math.max(y.pos,y.neg)?x:y);
 return card('السقف الموحّد • كل الطوابق',
 '<strong class="big177">سمك ثابت '+a.roofH/10+' سم</strong><p>أكبر بحر قصير '+num(a.longest/100)+' م</p>'+
 (!s?note('تعذّر إيجاد شبكة مشتركة ضمن حدود الفحص. لم يُرفع السمك.'):'')+
 (a.deflectionReview?note('الترخيم يحتاج تدقيقاً. السمك أقل من حد الفحص المبسّط L/20 البالغ '+num(a.minH/10)+' سم. يلزم حساب الترخيم الفوري وطويل الأمد قبل الاعتماد.')+'<details><summary>فضاءات تحتاج فحص الترخيم</summary>'+a.panels.filter(p=>p.deflectionReview).map(p=>'<p>'+esc(floor(p.i)+' • '+p.r.name)+' • '+num(p.span)+' م</p>').join('')+'</details>':'<small>السمك يحقق مؤشر L/20 فقط. لم يُحسب الترخيم الفعلي.</small>')+
 (s?'<p>تسليح أولي للانحناء • شبكتان علوية وسفلية بالاتجاهين<br><strong>'+spec(s.bar,s.pitch)+'</strong></p><p>العزم الحاكم • '+esc(critical.r.name)+'، '+floor(critical.i)+' • '+num(s.M)+' kN·m/m</p>':'')+
 '<small>تحليل شرائح بعرض متر. الشبكة تخص المسطح العام. يلزم تفصيل الفتحات والحواف خارج هذا الحساب.</small>')+
 card('نطاق التوحيد • المشمول من الإجمالي',
 line('السقف · فضاءات',s,a.panels.length,s&&('الوجهان والاتجاهان '+spec(s.bar,s.pitch)))+
 line('الأساس · مقاطع بارتفاع '+a.c.fh/10+' سم',f,a.walls.length,f&&('عرضي '+spec(f.bar,f.pitch)+'<br>طولي '+spec(f.bar,f.second)))+
 line('الرباط · ارتفاع '+a.bh/10+' سم',b,a.walls.flatMap(w=>w.rows).length,b&&('سفلي '+b.count+'Ø'+b.bar+' • علوي تجميعي 2Ø'+b.bar+'<br>أتاري Ø10 كل '+Math.min(b.pitch,100)+' مم على طول الرباط'))+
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
function slabPlan(a,plan,i){
 const {width:W,length:H}=plan.config,level=a.panels[i].i;
 const st=[plan,...plan.levels||[]][level].stair;
 const grid=a.common.slab,step=grid?grid.pitch/10:20;
 let svg='<svg viewBox="0 0 '+W+' '+H+'" style="max-height:410px" aria-label="شبكة السقف الموحدة"><defs><pattern id="steel192" width="'+step+'" height="'+step+'" patternUnits="userSpaceOnUse"><path d="M0 0H'+step+'" stroke="#aa501b" stroke-width="4"/><path d="M0 0V'+step+'" stroke="#086594" stroke-width="4"/></pattern></defs><rect width="100%" height="100%" fill="#f1f3f2"/>';
 for(const [j,p] of a.panels.entries()){
  if(p.i!==level)continue;
  const r=p.r;
  svg+='<g data-panel="'+j+'" style="cursor:pointer">';
  const tiles=HouseOrthogonal.tiles(r);
  for(const t of tiles){
   const rect='<rect x="'+t.x+'" y="'+t.y+'" width="'+t.w+'" height="'+t.h+'"';
   svg+=rect+' fill="'+(j===i?'#ffdfa3':p.optional?'#ffedda':'#e6f5ef')+'" stroke="#294c52" stroke-width="5"/>';
   if(grid)svg+=rect+' fill="url(#steel192)"/>';
  }
  const t=tiles.reduce((l,r)=>l.w*l.h>=r.w*r.h?l:r);
  svg+='<text x="'+(t.x+t.w/2)+'" y="'+(t.y+t.h/2)+'" text-anchor="middle" dominant-baseline="central" font-size="'+Math.min(45,t.w*.24,t.h*.4)+'" stroke="white" stroke-width="8" paint-order="stroke" fill="#153f48">'+(j+1)+'</text></g>';
 }
 if(st&&[st.x,st.y,st.w,st.h].every(Number.isFinite))
  svg+='<rect pointer-events="none" x="'+st.x+'" y="'+st.y+'" width="'+st.w+'" height="'+st.h+'" fill="#fff0e9" stroke="#a23e24" stroke-dasharray="12 6" stroke-width="6"/>';
 return '<p>الشارع أعلى المسقط • '+floor(level)+'</p>'+svg+'</svg><small>اضغط على رقم الفضاء. الأصفر هو المحدد. الأزرق طولي والبني عرضي. حدود الدرج المتقطعة تقريبية وتحتاج تفصيل الفتحة. الشبكة تخطيطية ولا تحدد قصّ القضبان.</small>';
}
function failure191(p){
 return esc(floor(p.i)+' • '+p.r.name+' • بحر '+num(p.span)+' م • سماكة '+p.h/10+' سم — '+(p.reason||'تعذّر توحيد الشبكة، راجع القطاع منفرداً'));
}
function footingStatus(w,a){
 if(w.gap)return 'الجدار العلوي منقطع. يلزم تحديد الجسر الناقل قبل حساب الأساس.';
 if(!a.c.soil)return 'أدخل تحمّل التربة المسموح من التقرير، وحدّد وحدته ثم اضغط «احسب وحدّث النتائج».';
 if(w.noRoom)return 'عرض الشريط المطلوب يتجاوز حدود الأرض.';
 if(!w.foot){
  if(w.blockers?.length)return 'توقّف حساب الأساس بسبب فحص السقف<br>'+w.blockers.map(failure191).join('<br>');
  return 'لم يجتز الأساس الفحص بهذا الارتفاع ضمن حدود البحث. راجع قيمة تحمّل التربة ووحدتها والأحمال.';
 }
 if(w.foot.blocked)return 'تعذّر تطبيق الشبكة الموحّدة على هذا المقطع.';
 if(w.edge||w.overlap)return 'أبعاد تجريبية فقط • '+[w.edge?'أساس لا مركزي':'',w.overlap?'تداخل مع أساس موازٍ':'',w.pressure?.max>w.foot.qa?'ضغط يتجاوز المسموح':'',w.pressure&&!w.pressure.full?'تلامس جزئي':''].filter(Boolean).join(' • ');
 return '';
}
function summary189(w,a){
 const q=w.foot,reason=footingStatus(w,a);
 let body='<div class="grid177">'+[['عرض الأساس',q?.B],['ارتفاع الأساس (السُمك)',q?.h]].map(([label,v])=>'<div>'+label+'<br><strong style="font-size:1.35em;color:#075f55">'+(v?v/10+' سم':'غير محسوب')+'</strong></div>').join('')+'</div>';
 if(reason)body+=note(reason);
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
  if(!s)msg+=note('لم يجتز هذا القطاع الفحص المبسط. راجع البحر والارتفاع والقص قبل التفصيل.');
  else msg+=section(s.b,s.h,a.c.bc,s.count,2,true)+ring190(s,z.clear)+'<p>سفلي '+s.count+'Ø'+s.bar+' · علوي تجميعي 2Ø'+s.bar+' مم</p><p>أتاري مغلقة برجلين Ø10 مم، أبعاد خارجية '+s.sw+' × '+s.sh+' مم.</p><p>'+(z.clear?'من كل وجه مسند لمسافة '+num(s.zone/10,1)+' سم بتباعد '+s.edge+' مم، أول أتري على '+num(s.edge/2,0)+' مم.'+(s.zone*2<z.clear*1000?' الوسط كل '+s.pitch+' مم.':''):'تباعد مبدئي '+s.pitch+' مم.')+'</p>'+forces(s)+'<small>القص الظاهر للخرسانة وحدها. مساهمة الأتاري داخلة باختيار التباعد. لا يشمل العزم السالب والاستمرارية والتثبيت.</small>';
  html+=card('رباط '+floor(z.i),msg);
 }
 return html;
}
function slabInfo(a,c){
 const s=a.main,t=a.r,short=t.w<=t.h,n=(length,spacing)=>Math.ceil((10*length-2*c.cover-s.bar)/spacing)+1;
 let msg='<p>'+num(t.w/100)+' × '+num(t.h/100)+' م • '+num(a.space)+' م²</p><p>وزن الخرسانة '+num(a.h*c.rc/1000)+' · الطبقات '+num(a.finish)+' · إضافي '+num(c.extra)+' kN/m²</p><p>الأشخاص '+num(a.audience)+' · الحي المعتمد '+num(a.L)+' · المصعّد '+num(a.U)+' kN/m²</p>';
 if(!s)return msg+note(failure191(a));
 return '<strong>'+esc(t.name)+' • '+floor(a.i)+' • سمك '+a.h/10+' سم</strong>'+(a.deflectionReview?note('يلزم فحص الترخيم لهذا الفضاء قبل اعتماد الشبكة.'):'')+
 '<p>أطول شريحة متصلة هنا • '+a.chain+' بحور<br>غلاف العزم الموجب '+num(a.pos)+' والسالب بالقيمة المطلقة '+num(a.neg)+' kN·m/m</p>'+msg+
 (a.irregular||a.stair||a.optional?note('شبكة عامة فقط. لا تعتمد أعداداً لهذا الفضاء قبل تدقيق شكل المسطح والفتحات والمساند.'):mesh(t.w*10,t.h*10,c.cover,s,a.secondary,true))+
 '<p>علوي وسفلي في الاتجاهين '+spec(s.bar,s.pitch)+'</p>'+forces(s);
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
 panel.innerHTML='<div id="struct188"><h2>تصميم إنشائي أولي</h2><p>جدران حاملة • '+plan.config.floors+' طابق • الخرسانة المسلحة</p>'+note('للمقارنة فقط، غير تنفيذي. يعتمد حساب جاذبية مبسطاً. يلزم تدقيق مهندس إنشائي وتقرير تربة قبل الاعتماد.')+
 '<div class="grid177">'+field('soil','تحمّل التربة المسموح الإجمالي',v.soil||null)+options('unit','وحدة التحمل',[[1,'kPa • kN/m²'],[9.80665,'طن قوة/م²'],[98.0665,'كغم قوة/سم²']],v.unit)+
 options('fh','ارتفاع الأساس لكل المحاور',[[300,'٣٠ سم'],[400,'٤٠ سم']],v.fh)+options('slab','سمك السقف الثابت لكل الطوابق',[[200,'٢٠ سم ثابت'],[180,'١٨ سم ثابت']],v.slab||200)+options('slabAuto','حديد السقف',[[0,'حسب اختيار الحديد الرئيسي'],[1,'تلقائي ١٢ أو ١٦ للسقف فقط']],v.slabAuto)+options('bar','حديد رئيسي مضلّع',[[0,'١٢ أو ١٦ مم'],[12,'Ø12'],[16,'Ø16']],v.bar)+
 fields([['people','أشخاص فوق الفضاء بالسطح'],['mass','كتلة الشخص كغم']])+'</div>'+
 (extras?'<details><summary>تحديد المساحات المسقفة الإضافية</summary><p>الغرف والممرات الداخلية محسوبة تلقائياً. حدّد فقط المساحات المغطاة المستندة على جدران حاملة، واترك الكوابيل والفناء المفتوح دون تحديد.</p>'+extras+'</details>':'')+
 '<details><summary>طبقات الأرضية والسطح</summary><p>السماكات بالملم، والصفر يستبعد المادة. القيم أمثلة قابلة للتعديل.</p>'+mat+'</details>'+
 '<details><summary>الأحمال والمواد والغطاء</summary><div class="grid177">'+
 fields([['fc','مقاومة أسطوانية MPa'],['rc','خرسانة kN/m³'],['brick','مباني kN/m³'],['finish','إكساء وجهي الجدار kN/m²'],['live','الحي للطابق kN/m²'],['roof','الحي للسطح kN/m²'],['extra','دائم إضافي لكل سقف kN/m²'],['parapet','ارتفاع الستارة م'],['surcharge','ضغط الردم فوق الأساس kPa'],['cover','غطاء السقف مم'],['bc','غطاء الرباط مم'],['fcov','غطاء الأساس مم'],['span','أدنى بحر حر مفروض للرباط م']])+
 options('bh','ارتفاع الرباط',[[0,'تلقائي ٣٠ أو ٤٠ سم'],[300,'٣٠ سم'],[400,'٤٠ سم']],v.bh)+options('envelope','نقل حمل السقف',[[0,'باتجاه البحر القصير'],[1,'غلاف مستقل لكل جدار']],v.envelope)+'</div></details>'+
 '<button type="button" id="calc188" class="hot">احسب وحدّث النتائج</button><div id="results188" aria-live="polite"></div>'+
 '<details><summary>أساس الحساب وحدوده</summary><p>الأطوال بالسنتيمتر في البلان. يفترض كل جدار داخلي أو محيطي للغرف حاملاً، ويمثل كل محور بأشد مقطع عليه. تُحل الشرائح المتجاورة في اتجاه التحميل بمعادلة العزوم الثلاثة بصلابة ثابتة ونهايات بسيطة. يفحص المحرك تأثير توزيع الحمل الحي ويقارن مع غلاف الارتكاز البسيط. ردود الأفعال القصوى لا تُجمع كوزن كلي. شبكة واحدة للوجهين والاتجاهين حسب أشد عزم وقص وبالعمق الفعّال للطبقة الداخلية. السمك ثابت لكل الطوابق. يتناقص تباعد القضبان من ٣٠٠ إلى ٧٥ مم بخطوة ٥ مم لكل قطر مسموح. يُستخدم L/20 كفحص أولي محافظ للبحر القصير، دون حساب ترخيم تفصيلي. الغلاف بالاتجاهين يختبر كل اتجاه مستقلاً. لا يحاكي تفاعل البلاطة ثنائية الاتجاه أو الفتحات. ضغط الأشخاص موزع فوق كل فضاء بالسطح على حدة ويؤخذ الأكبر بينه وبين الحي المحدد.</p><p>الحديد fy = 420 MPa. مبادئ تقريبية من ACI 318-14، وليست مراجعة كودية كاملة. الحمل الأكبر من 1.4D و1.2D + 1.6L. للعناصر البسيطة M = wL²/8 و V = wL/2. حد السمك الأولي للبحر الصافي L/20 للبلاطة وL/16 للجسر. معامل الانحناء 0.90 والقص 0.75. As المطلوب ثم الموفّر. يبدأ ارتفاع الرباط التلقائي تحت البلاطة من ٣٠ سم لطابق أو طابقين و٤٠ لثلاثة، مع تجربة ٤٠ عند التعذر. القطاع فوق الفتحة يفترض حملاً موزعاً.</p><p>تُزاح القاعدة عند الحد للداخل ويُحسب الضغط باتزان مقطع صلب دون شد للتربة، مع وزن الأساس والردم المنتظمين. لا يشمل الهبوط والتفاوت وضغط المياه واللكم والتواء الجسور واستمرارية الرباط والرياح والزلازل وفحص الجدران وردود الأفعال المركزة والخزانات والبروزات وأحمال الدرج الفعلية. لا تعتمد القيم الافتراضية دون تحقق. لا يغيّر الحساب النموذج المعماري.</p><p>مراجع للمراجعة • ACI 318-14 الفصول ٧ و٩ و١٣ و٢١ و٢٢ و٢٤ و٢٥. يلزم تحديد الكود المحلي النافذ للمشروع.</p><p><a href="https://structurepoint.org/publication/pdf/DE-One-Way-Slab-ACI-14-spBeam-v1000.pdf" target="_blank" rel="noopener">مثال بلاطة مستمرة • StructurePoint</a><br><a href="https://www.fhwa.dot.gov/engineering/geotech/pubs/010943.pdf" target="_blank" rel="noopener">الأساسات السطحية • FHWA</a></p></details></div>';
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
   box.innerHTML=schedule(a)+review192(a)+[...a.issues].map(note).join('')+
    '<h3>الأساس والرباط</h3>'+options('wall','المحاور حسب الحمل • الأعلى أولاً',a.walls.map((w,i)=>[i,'ج'+(i+1)+(w.edge?' • طرفي':'')+' • '+num(w.D+w.L,1)+' kN/m • '+(w.foot?(w.edge||w.overlap||w.foot.blocked?'تجريبي ':'')+w.foot.B/10+' × '+w.foot.h/10+' سم • ':'')+w.rows.at(-1).rooms.join(' / ')]),0)+
    (a.common.foot?'<button type="button" id="steel190">عرض أول أساس له تسليح موحّد</button>':'')+'<div id="wall188"></div><h3>بلاطات السقف</h3>'+options('room','اختر الطابق والفضاء',a.panels.map((z,i)=>[i,(i+1)+' • '+floor(z.i)+' • '+z.r.name]),0)+'<div class="card177" id="room188"></div>';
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
    target.innerHTML=slabPlan(a,plan,i)+slabInfo(a.panels[i],c);
    target.querySelectorAll('[data-panel]').forEach(g=>g.onclick=()=>{document.getElementById(id('room')).value=g.dataset.panel;room()});
   };
   document.getElementById(id('wall')).onchange=wall;document.getElementById(id('room')).onchange=room;wall();room();
  }catch(e){box.textContent=e.message}
 }
 panel.querySelectorAll('#struct188 input,#struct188 select').forEach(el=>el.oninput=()=>box.textContent='تغيّرت البيانات. اضغط احسب لتحديث النتائج.');
 document.getElementById('calc188').onclick=run;run();
};
})(globalThis);

(()=>{
'use strict';
const A=DarChat167,panel=document.createElement('section');
panel.id='talk167';panel.dir='rtl';
panel.innerHTML=`<header><strong>مساعد البلان</strong><select id="mode167" aria-label="طريقة التعديل"><option value="direct">تعديل مباشر</option><option value="preview">معاينة أولاً</option><option value="advisor">مستشار معماري</option></select></header>
<div id="stream167" role="log" aria-live="polite"></div>
<div id="compare167" hidden><p><b style="color:#ad2726">السابق بالأحمر المتقطّع</b> · <b style="color:#007051">المقترح بالأخضر</b></p><div id="diff167"></div><div class="row167"><button id="yes167">اعتماد التعديل</button><button id="no167">إلغاء</button></div></div>
<form id="send167" class="row167"><button type="button" id="mic167" aria-label="تحدث بالعربية" title="تحدث بالعربية"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></svg></button><input maxlength="220" id="ask167" autocomplete="off" aria-label="طلب تعديل البلان" placeholder="اكتب طلبك أو اضغط الميكروفون"><button id="go167">إرسال</button></form>
<div id="chips167"><button>حرك الجدار الأمامي للاستقبال للأمام متر</button><button>اقسم هذا الجدار على بعد متر من اليسار</button><button>حلّل المخطط</button><button>تراجع</button></div>
<details><summary>خيارات الصوت وطريقة الاستخدام</summary><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="voiceDirect167" style="flex:none;width:20px">نفّذ الصوت مباشرة في وضع التعديل المباشر</label><p>التعديل للأرضي. اكتب العرض أو العمق وقياساً واحداً بالسم أو المتر. جرّب «اعكس البلان» أو «حرك باب المطبخ ١٠ سم يسار» أو «تصميم ثاني بممرات أقل». التعديل المعقد يحتاج موافقتك. بعد تغيير البلان أعد توليد الواجهة الفنية من تبويبها. السجل مؤقت لهذه الجلسة. يستخدم الصوت خدمة الإملاء في جهازك وقد تتطلب إنترنت وترسل الصوت إلى مزوّد الخدمة.</p><button id="clear167">مسح المحادثة</button></details>`;
$('viewport').after(panel);
const stream=$('stream167'),mode=$('mode167'),input=$('ask167'),box=$('compare167'),mic=$('mic167');
let pending=null,last=null,logs=new WeakMap(),log=[],busy=false;
function print(){
 stream.replaceChildren();for(let [s,role] of log){let b=document.createElement('div');b.className=role;b.textContent=s;stream.append(b)}
 stream.scrollTop=stream.scrollHeight
}
function say(s,role='reply'){log.push([s,role]);if(log.length>70)log.shift();print()}
function clear(){pending=null;box.hidden=true;$('diff167').replaceChildren()}
function sync(){
 let p=current();if(last!==p){clear();input.value='';last=p;log=logs.get(p)||[];if(p)logs.set(p,log);print()}
 panel.hidden=!p||!!activeLevel; if(activeLevel)clear()
}
window.addEventListener('dar-plan-changed',sync);sync();
$('clear167').onclick=()=>{clear();log.length=0;print()};
function changeMarks(before,after,z){
 const mark=(a,b,col,dash)=>{
 let list=a.rooms.filter(t=>!b.rooms.some(o=>o.id===t.id&&['kind','w','h','x','y'].every(k=>o[k]===t[k])));
 let marks=list.map(r=>[r.x,r.y,r.w,r.h]);
 if(a.stair&&['x','y','w','h'].some(k=>a.stair[k]!==b.stair?.[k]))marks.push([a.stair.x,a.stair.y,a.stair.w,a.stair.h]);
 for(let z of a.openings)if(!b.openings.some(o=>['axis','start','at','size','kind'].every(k=>z[k]===o[k])))marks.push(z.axis==='h'?[z.start,z.at,z.size,z.gap]:[z.at,z.start,z.gap,z.size]);
 return marks.map(([x,y,w,h])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke="'+col+'" fill="none" stroke-width="8" stroke-dasharray="'+dash+'"/>').join('')
 };
 return svg(after,true).replaceAll('dots','dots167').replace('</svg>',mark(after,before,'#00845c','none')+mark(before,after,'#cf3026','17 13')+DarPick168.marks(before,after,z)+'</svg>')
}
function apply(z){
 let q=z.plan;logs.set(q,log);clear();history.push(state);
 let plans=state.plans.slice();plans[state.index]=q;state={index:state.index,plans,config:q.config};
 fill(q.config);resetView();render();if(z.focus)DarPick168.focus(z.focus);say('تم التعديل. '+z.message);
 $('viewport').scrollIntoView({block:'center',behavior:'smooth'})
}
function undo(n){
 if(!Number.isInteger(n)||n<1||n>history.length)return say('لا تتوفر هذه الخطوات في سجل التراجع.');
 let prev=history[history.length-n],p=prev.plans[prev.index];if(!p||logs.get(p)!==log)return say('لا توجد خطوات محادثة كافية لهذا البلان. يمكنك استخدام زر تراجع التطبيق للتعديلات السابقة.');
 history.splice(history.length-n);state=prev;fill(state.config);resetView();render();say('تم التراجع عن '+n+' من التعديلات.')
}
function send(s,voice=false,action=null){
 if(!current()||busy||!s.trim()||activeLevel)return;
 clear();input.value='';say(s,'mine');
 try{
 let p=current(),z=action?action(p):(window.commands177||Dar168.handle)(p,s,DarPick168.selected(),DarPick168.point());
 if(z.undo){if(mode.value==='advisor')return say('اختر وضع التعديل للتراجع.');if(mode.value!=='direct'||voice){pending={p,z};box.hidden=false;say('تأكيد التراجع عن '+z.undo+' خطوة؟');return}return undo(z.undo)}
 if(!z.plan)return say(z.message);
 if(mode.value==='advisor'){say(A.advise(p)+'\n'+z.message+' لم يُطبّق تغيير.');return}
 if(action||z.review||mode.value==='preview'||(voice&&!$('voiceDirect167').checked)){pending={p,z};say('للمراجعة قبل التطبيق. '+z.message);$('diff167').innerHTML=changeMarks(p,z.plan,z);box.hidden=false;return}
 apply(z)
 }catch(e){say(e.message||'تعذر تطبيق الطلب.')}
}
$('yes167').onclick=()=>{let x=pending;clear();if(x&&x.p===current()&&!activeLevel)x.z.undo?undo(x.z.undo):apply(x.z)};
$('no167').onclick=()=>{clear();say('بقي البلان كما هو.')};
mode.onchange=()=>{clear();if(mode.value==='advisor'&&current())say(A.advise(current()))};
$('send167').onsubmit=e=>{e.preventDefault();send(input.value)};
$('chips167').onclick=e=>{if(e.target.tagName==='BUTTON'){input.value=e.target.textContent;input.focus()}};
window.DarSend168=(s,fn)=>send(s,false,fn);
mic.onclick=async()=>{
 if(busy)return;let p=current();busy=true;mic.disabled=true;mic.classList.add('listening');
 try{
 let C=window.Capacitor,t;
 if(C?.isNativePlatform?.()&&C.isPluginAvailable('PlanVoice'))t=(await C.Plugins.PlanVoice.listen()).text;
 else{
 let R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)throw Error('الإملاء غير متاح هنا. استخدم مايك لوحة المفاتيح.');
 t=await new Promise((ok,no)=>{let r=new R;r.lang='ar-IQ';r.interimResults=false;r.onresult=e=>ok(e.results[0][0].transcript);r.onerror=r.onend=()=>no(Error('تعذّر سماع الطلب. تحقق من إذن الميكروفون أو استخدم إملاء لوحة المفاتيح.'));r.start()})
 }
 if(p===current()&&!activeLevel&&panel.offsetWidth){busy=false;send(t,true)}
 }catch(e){say(e.message)}finally{busy=false;mic.disabled=false;mic.classList.remove('listening')}
}
})();

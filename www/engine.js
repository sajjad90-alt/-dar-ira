/* Iraqi House — integer centimetres. Rectangular template search, no external dependencies. */
(function(root){'use strict';
const R=(x,y,w,h)=>({x,y,w,h});
const end=(r,k)=>r[k]+r[k==='x'?'w':'h'];
const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
const names={rec:'استقبال',kit:'مطبخ',hall:'هول',bath:'مجمع صحي داخلي',guest:'صحيات الضيوف',bed:'غرفة نوم',court:'منور',front:'فناء أمامي',garage:'كراج',access:'مسار خارجي',pass:'ممر توزيع',stair:'درج'};
const defaults={width:750,length:2000,outer:25,inner:25,floors:1,beds:1,garage:true,stair:'وسط'};
function normalize(o){return {...defaults,...o,width:+o.width,length:+o.length,outer:+(o.outer??25),inner:+(o.inner??25),floors:+(o.floors??1),beds:+(o.beds??1),garage:!!o.garage};}
function limits(c){let a=c.width*c.length;return {rw:a<1500000?300:a===1500000?350:400,rl:a<=1500000?400:600};}
function edge(a,b,t){let lo,hi; if(end(a,'x')+t===b.x||end(b,'x')+t===a.x){lo=Math.max(a.y,b.y);hi=Math.min(end(a,'y'),end(b,'y'));return hi>lo?{axis:'v',at:end(a,'x')+t===b.x?end(a,'x'):end(b,'x'),lo,hi,gap:t}:null;}if(end(a,'y')+t===b.y||end(b,'y')+t===a.y){lo=Math.max(a.x,b.x);hi=Math.min(end(a,'x'),end(b,'x'));return hi>lo?{axis:'h',at:end(a,'y')+t===b.y?end(a,'y'):end(b,'y'),lo,hi,gap:t}:null;}return null;}
function make(c,v){const {width:W,length:L,outer:o,inner:t}=c, X=W-o, Y=L-o, I=W-2*o, {rw,rl}=limits(c);let p={config:c,rooms:[],openings:[],variant:v.id,notes:[]};const add=(id,kind,x,y,w,h)=>{if(w<=0||h<=0)throw Error('أبعاد فراغ سالبة أو صفرية');const z={id,kind,name:names[kind]+(kind==='bed'?' '+id.slice(1):''),...R(x,y,w,h)};p.rooms.push(z);return z;};const get=id=>p.rooms.find(r=>r.id===id);const exterior=r=>['front','garage','access','court'].includes(r.kind);
function link(a,b,kind,n,prefer=0.5){let A=get(a),B=get(b);if(!A||!B)throw Error('فراغ غير موجود');let e=edge(A,B,t)||edge(A,B,o);if(!e)throw Error('لا يوجد جدار مشترك: '+a+'/'+b);let used=p.openings.filter(z=>z.axis===e.axis&&z.at===e.at&&z.gap===e.gap);let intervals=[[e.lo+5,e.hi-5]];for(const z of used){intervals=intervals.flatMap(([l,h])=>z.start>=h||z.start+z.size<=l?[[l,h]]:[[l,Math.min(h,z.start-5)],[Math.max(l,z.start+z.size+5),h]].filter(([x,y])=>y>x));}let q=intervals.filter(([l,h])=>h-l>=n).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];if(!q)throw Error('لا توجد مساحة كافية للفتحة: '+a+'/'+b);let start=Math.round(q[0]+(q[1]-q[0]-n)*prefer);p.openings.push({...e,start,size:n,kind,a,b});}
const door=(a,b,n=80,prefer=.5)=>link(a,b,'door',n,prefer);const win=(a,b,n=75,prefer=.5)=>link(a,b,'window',n,prefer);
function adjacentOpen(a,b){const A=get(a),B=get(b);return !!edge(A,B,0);}
// Forecourt and reception. Outdoor segments meet directly, never run to rear.
let recW=rw+(v.recExtra||0), K=I-recW-t, wide=K>=200, recX=o, kitX=o+recW+t, gW=c.garage?275:0;
if(c.garage&&wide&&K<gW)wide=false;
if(c.garage&&!wide)throw Error('هذا القالب لا يحقق كراجاً بعرض 2.75 م إلى جانب الاستقبال؛ جرّب بدون كراج أو واجهة أوسع.');
let recY=o+v.setback, gy=o, guestW=120, guestH=150, guestRight=wide?K>= (c.garage?gW+t+guestW:guestW+90):K>=guestW, guestX=guestRight?X-guestW:o;
// WC always separated from car path; external door and window face outdoor space.
if(!guestRight||!wide)recY=Math.max(recY,o+guestH+t+100+t);else if(!c.garage)recY=Math.max(recY,o+160);
let kY=wide?(c.garage?o+v.car+t:Math.max(o+v.kset,guestRight?o+guestH+t+100+t:o+150)):0;
let F=wide?Math.max(recY+rl+(v.extraDepth||0),kY+200):recY+rl+(v.extraDepth||0);
if(wide&&K<200)throw Error('المطبخ أقل من 2 م');
// Keep reception longitudinal; target minimum length, and avoid overly shallow kitchen.
if(F-recY<=recW)F=recY+recW+25;
// Wide frontage: use a shallow transverse kitchen, with paved access behind the car.
if(wide&&K>=600&&c.garage)kY=Math.max(kY,F-450);
add('rec','rec',recX,recY,recW,F-recY);
add('guest','guest',guestX,o,guestW,guestH);
// Exterior rectangles tiled to each facade face; preserve connected forecourt.
let leftStop=recY-t;
if(!guestRight){add('f1','front',o+guestW+t,0,recW-guestW-t,leftStop);add('f2','front',o,o+guestH+t,guestW+t,leftStop-(o+guestH+t));add('fg','front',o,0,guestW,o);}
else add('f1','front',o,0,recW,leftStop);
if(wide){
  const kStop=kY-t;
  if(c.garage){let carStop=Math.min(kStop,o+v.car);add('car','garage',kitX,0,gW,carStop);if(kStop>carStop)add('tail','access',kitX,carStop,gW,kStop-carStop);let rest=K-gW;if(guestRight){let gx=guestX; if(gx>kitX+gW)add('fa','access',kitX+gW,0,gx-kitX-gW,kStop);add('fgr','front',gx,0,guestW,o);add('fr','front',gx,o+guestH+t,guestW,kStop-(o+guestH+t));}else if(rest>0)add('fr','access',kitX+gW,0,rest,kStop);}
  else if(guestRight){add('fr','front',kitX,0,K-guestW-t,kStop);add('fgr','front',guestX,0,guestW,o);add('frr','front',guestX,o+guestH+t,guestW,kStop-(o+guestH+t));add('gx','access',guestX-t,o+guestH+t,t,kStop-(o+guestH+t));}else add('fr','front',kitX,0,K,kStop);
  // open gap between forward strips where neither building exists.
  add('cross','access',o+recW,0,t,Math.min(leftStop,kStop));
  add('kit','kit',kitX,kY,K,F-kY);
  door('rec','f1',80,.85);win('rec',guestRight?'f1':'f2',85,.1);
  let kfront=c.garage?(get('tail')?'tail':'car'):'fr';door('kit',kfront,80,.85);win('kit',kfront,70,.1);
  let gfront=guestRight?(c.garage?'fr':'frr'):'f2';door('guest',gfront,70,.05);win('guest',gfront,30,.95);
}else{
  if(K<90)throw Error('لا يوجد مسار عائلي خارجي بعرض 90 سم بجانب الاستقبال.');
  // narrow sites: kitchen immediately behind reception; side forecourt leads to its own door.
  if(guestRight){add('side','access',kitX,o+guestH+t,K,F-(o+guestH+t));add('fgr','front',guestX,0,guestW,o);if(guestX>kitX)add('thin','front',kitX,0,guestX-kitX,o+guestH+t);}else add('side','access',kitX,0,K,F);add('cross','access',o+recW,0,t,leftStop);
  door('rec','f1',80,.85);win('rec',guestRight?'f1':'f2',85,.1);door('guest',guestRight?'side':'f2',70,.05);win('guest',guestRight?'side':'f2',30,.95);
  kY=F+t;let kh=v.kdepth;add('kit','kit',o,kY,I,kh);door('kit','side',75,.02);win('kit','side',30,.98);F=kY+kh;
  p.notes.push('المطبخ خلف الاستقبال لعدم كفاية الواجهة؛ الدخول من المسار الخارجي إلى المطبخ، ولا يوجد باب داخلي مباشر بين الاستقبال والصالة في هذا القالب.');
}
// Rear zone. Side courts only. Each rectangle has independent access.
let M=F+t, rearDepth=v.bdepth, B=Y-rearDepth, HEnd=B-t, H=HEnd-M, cw=v.court||100, bathH=210;
if(H<330)throw Error('النزال المتبقي لا يكفي للصالة والصحيات والمنور وغرف النوم.');
let rightX=X-cw, rightWall=rightX-t;
let bcount=c.beds;
if(c.floors!==1)throw Error('هذه النسخة تدعم طابقاً واحداً فقط؛ الربط الرأسي والدرج قيد التطوير.');
if(bcount===1&&I<=500){
  add('hall','hall',o,M,I-cw-t,H);add('bath','bath',rightX,M,cw,bathH);add('cR','court',rightX,M+bathH+t,cw,H-bathH-t);add('b1','bed',o,B,I,rearDepth);
  door('hall','bath',70);door('hall','cR',75,.05);win('hall','cR',75,.9);win('bath','cR',60);door('hall','b1',80);win('b1','cR',60);
}else if(bcount===1&&I<=650){
  // Rear room adjacent to same side court, no transverse rear yard.
  add('hall','hall',o,M,I-cw-t,H);add('bath','bath',rightX,M,cw,bathH);add('cR','court',rightX,M+bathH+t,cw,Y-(M+bathH+t));add('b1','bed',o,B,I-cw-t,rearDepth);
  door('hall','bath',70);door('hall','cR',75,.02);win('hall','cR',75,.3);win('bath','cR',60);door('hall','b1',80);win('b1','cR',75,.8);
}else if(bcount===1&&I<=750){
  let leftX=o+cw+t, midW=rightWall-leftX;
  add('cL','court',o,M,cw,Y-M);add('hall','hall',leftX,M,midW,H);add('bath','bath',rightX,M,cw,bathH);add('cR','court',rightX,M+bathH+t,cw,Y-(M+bathH+t));add('b1','bed',leftX,B,midW,rearDepth);
  door('hall','cL',75,.05);win('hall','cL',75,.9);door('hall','bath',70);door('hall','cR',75,.05);win('hall','cR',70,.9);win('bath','cR',60);door('hall','b1',80);win('b1','cL',75);
}else if(bcount===2&&(I<=650||(c.smart&&I<=750&&v.serial))){
  let passW=90, bedX=o+passW+t, bedW=rightWall-bedX, bH=rearDepth, B1=B-bH-t;
  if(bedW<300||B1-M<330)throw Error('غرفتان تحتاجان عرضاً ونزالاً أكبر مع ممر مستقل ومنور مشترك.');
  add('hall','hall',o,M,I-cw-t,B1-t-M);add('bath','bath',rightX,M,cw,bathH);add('cR','court',rightX,M+bathH+t,cw,Y-(M+bathH+t));add('p','pass',o,B1,passW,Y-B1);add('b1','bed',bedX,B1,bedW,bH);add('b2','bed',bedX,B,bedW,bH);
  door('hall','bath',70);door('hall','cR',75,.02);win('hall','cR',70,.35);win('bath','cR',60);door('hall','p',75);door('p','b1',80);door('p','b2',80);win('b1','cR',75,.6);win('b2','cR',75,.8);
}else if(I<=1025&&bcount===2){
  let half=Math.floor((I-t)/2);if(c.smart&&bcount===1&&c.bedMin)half=Math.max(half,c.bedMin);let leftX=o+cw+t;
  add('cL','court',o,M,cw,H);add('hall','hall',leftX,M,rightWall-leftX,H);add('bath','bath',rightX,M,cw,bathH);add('cR','court',rightX,M+bathH+t,cw,H-bathH-t);
  add('b1','bed',o,B,half,rearDepth);add('b2','bed',o+half+t,B,I-half-t,rearDepth);
  door('hall','cL',75,.05);win('hall','cL',75,.9);door('hall','bath',70);door('hall','cR',75,.05);win('hall','cR',70,.9);win('bath','cR',60);door('hall','b1',80);door('hall','b2',80);win('b1','cL',60);win('b2','cR',60);
 }else if(I>1025&&I<=1225&&bcount===3){
  // Two longitudinal bedroom rows, shared side courts, no residual dining room.
  let leftX=o+cw+t, bedW=Math.floor((I-2*cw-3*t)/2), hallX=leftX+bedW+t, hallW=rightWall-hallX;
  let passH=100, h3=H-passH-t;
  if(bedW<400||hallW<400||h3<400||h3>500||rearDepth<400||rearDepth>500)throw Error('ثلاث غرف نوم وهول بعرض 4 م تحتاج توزيعاً مناسباً للنزال.');
  add('cL','court',o,M,cw,Y-M);add('b3','bed',leftX,M,bedW,h3);
  add('p','pass',leftX,M+h3+t,bedW,passH);
  add('hall','hall',hallX,M,hallW,H);add('bath','bath',rightX,M,cw,bathH);add('cR','court',rightX,M+bathH+t,cw,Y-(M+bathH+t));
  add('b1','bed',leftX,B,bedW,rearDepth);add('b2','bed',hallX,B,hallW,rearDepth);
  door('hall','b3',80);win('b3','cL',75);door('hall','p',75);door('p','cL',75);door('p','b1',80);win('b1','cL',75);
  door('hall','bath',70);door('hall','cR',75,.05);win('hall','cR',70,.9);win('bath','cR',60);door('hall','b2',80);win('b2','cR',75);
}else if(I>1025&&I<=1225&&bcount===2){
  let leftX=o+cw+t, half=Math.floor((I-2*cw-3*t)/2), secondX=leftX+half+t;
  add('cL','court',o,M,cw,Y-M);add('hall','hall',leftX,M,rightWall-leftX,H);add('bath','bath',rightX,M,cw,bathH);add('cR','court',rightX,M+bathH+t,cw,Y-(M+bathH+t));
  add('b1','bed',leftX,B,half,rearDepth);add('b2','bed',secondX,B,rightWall-secondX,rearDepth);
  door('hall','cL',75,.05);win('hall','cL',75,.9);door('hall','bath',70);door('hall','cR',75,.05);win('hall','cR',70,.9);win('bath','cR',60);door('hall','b1',80);door('hall','b2',80);win('b1','cL',75);win('b2','cR',75);
}else throw Error('عدد الغرف أو عرض الأرض خارج القوالب الحالية؛ لا يعني ذلك استحالة التصميم المعماري.');
let hall=get('hall');door('kit','hall',80,.5);if(wide){try{door('rec','hall',80,.5);}catch(e){p.notes.push('لا يوجد باب استقبال داخلي مباشر في هذا البديل.');}}
if(v.mirror){for(const r of p.rooms)r.x=W-r.x-r.w;for(const z of p.openings){if(z.axis==='v')z.at=W-z.at-z.gap;else {z.start=W-z.start-z.size;let l=z.lo;z.lo=W-z.hi;z.hi=W-l;}}}
if(p.rooms.some(r=>r.kind==='court'&&r.h>700))p.notes.push('يوجد منور جانبي أطول من 7 م في هذا القالب؛ راجع ملاءمته أو جرّب البديل.');if(wide&&get('kit').h>=get('kit').w)p.notes.push('لم يتحقق اتجاه المطبخ العرضي في هذا البديل؛ راجع أبعاد البديل الآخر.');return p;}
function validate(p){let c=p.config,{width:W,length:L,outer:o,inner:t}=c,{rw,rl}=limits(c),errors=[],checks=[];const test=(ok,msg)=>{checks.push({ok:!!ok,msg});if(!ok)errors.push(msg);};const rs=p.rooms, by=id=>rs.find(r=>r.id===id), kind=k=>rs.filter(r=>r.kind===k), outdoor=r=>['front','access','garage','court'].includes(r.kind);let rec=kind('rec')[0],kit=kind('kit')[0];
test(rs.every(r=>[r.x,r.y,r.w,r.h].every(Number.isInteger)&&r.w>0&&r.h>0&&r.x>=0&&r.y>=0&&r.x+r.w<=W&&r.y+r.h<=L),'الأبعاد الصحيحة بالسنتيمتر وحدود الأرض');
test(rs.every((a,i)=>rs.slice(i+1).every(b=>!overlap(a.x,end(a,'x'),b.x,end(b,'x'))||!overlap(a.y,end(a,'y'),b.y,end(b,'y')))),'عدم تداخل الفراغات');
test(rec&&rec.w>=rw&&rec.h>=rl&&rec.h>rec.w,'الاستقبال طولي وبالأبعاد الدنيا');test(kit&&Math.min(kit.w,kit.h)>=200,'المطبخ بعرض صافٍ لا يقل عن مترين');
test(kind('bed').length===c.beds&&kind('bed').every(r=>Math.min(r.w,r.h)>=(W*L>1500000?400:300)&&Math.min(r.w,r.h)<=(W*L>1500000?500:400)&&Math.max(r.w,r.h)<=500),'عدد غرف النوم وأبعادها');test(W*L<=1500000||rs.filter(r=>['rec','bed','hall'].includes(r.kind)).every(r=>Math.min(r.w,r.h)>=400),'للأراضي الأكبر من 150 م² عرض الغرف والهول لا يقل عن 4 م');test(!rs.some(r=>r.kind==='dining'||r.kind==='living'||/معيش[ةه]|طعام/.test(r.name||'')),'لا غرف معيشة أو طعام مستقلة');test(kind('bath').length===1&&kind('guest').length===1,'مجمع صحي داخلي واحد وصحيات ضيوف واحدة');
test(kind('court').every(r=>r.w>=80&&r.w<=100&&(r.x===o||end(r,'x')===W-o)&&r.y>o&&r.h<L-2*o),'المناور جانبية موضعية بعرض 80–100 سم');
test(!rs.some(r=>outdoor(r)&&r.kind!=='court'&&end(r,'y')>=L-o),'لا فناء خلفي');
test(!c.garage||kind('garage').some(r=>r.w>=275&&r.h>=500&&kit&&overlap(r.x,end(r,'x'),kit.x,end(kit,'x'))>=275),'الكراج في جهة المطبخ بأبعاد مناسبة');
let op=p.openings;test(op.every(z=>{let a=by(z.a),b=by(z.b),e=edge(a,b,z.gap);return e&&z.start>=e.lo&&z.start+z.size<=e.hi&&[o,t].includes(z.gap);})&&op.every((a,i)=>op.slice(i+1).every(b=>a.axis!==b.axis||a.at!==b.at||!overlap(a.start,a.start+a.size,b.start,b.start+b.size))),'الفتحات على جدران مشتركة ودون تداخل');
let indoor=rs.filter(r=>!outdoor(r));test(indoor.filter(r=>r.kind!=='pass').every(r=>op.some(z=>z.kind==='window'&&(z.a===r.id&&outdoor(by(z.b))||z.b===r.id&&outdoor(by(z.a))))),'كل فراغ مغلق له نافذة على فراغ خارجي داخل الأرض');
// Reachability graph: outdoor spaces with shared open edges, doors only; no bedrooms or reception as transit for family.
function reach(starts,blocked=[]){let seen=new Set(starts),q=[...starts];while(q.length){let id=q.shift(),a=by(id);if(!a||blocked.includes(a.kind))continue;for(const b of rs){if(seen.has(b.id))continue;let linked=op.some(z=>z.kind==='door'&&((z.a===id&&z.b===b.id)||(z.b===id&&z.a===b.id)));if(!linked&&outdoor(a)&&outdoor(b)&&a.kind!=='court'&&b.kind!=='court'){let e=edge(a,b,0);linked=!!e&&e.hi-e.lo>=75;}if(linked){seen.add(b.id);q.push(b.id);}}}return seen;}
let street=rs.filter(r=>outdoor(r)&&r.kind!=='court'&&r.y===0&&r.w>=75).map(r=>r.id), reached=reach(street,['bed','rec','guest']);test(rs.every(r=>reached.has(r.id)||r.kind==='front'&&(r.h<=o||r.w<75)||r.kind==='access'&&r.w<75),'الوصول إلى جميع الغرف والمناور دون عبور غرفة نوم أو الاستقبال');
// Court access can also be through reception (guest side service), but not bedroom. Family still needs court access; separate exception rejected.
let family=reach(kit?[kit.id]:[],['bed','rec','guest']);test(indoor.filter(r=>!['rec','guest'].includes(r.kind)).every(r=>family.has(r.id)),'وصول العائلة إلى الغرف من المطبخ');
test(kind('court').every(r=>op.some(z=>z.kind==='door'&&(z.a===r.id||z.b===r.id))),'لكل منور باب وصول');
// Orthogonal cell ledger: uncovered residual must be a wall-sized strip in at least one direction, excluding boundary strips.
let xs=[...new Set([0,W,...rs.flatMap(r=>[r.x,r.x+r.w])])].sort((a,b)=>a-b),ys=[...new Set([0,L,...rs.flatMap(r=>[r.y,r.y+r.h])])].sort((a,b)=>a-b);let wall=0,space=0,big=[];for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){let x=xs[i-1],y=ys[j-1],w=xs[i]-x,h=ys[j]-y,cover=rs.some(r=>r.x<=x&&r.y<=y&&end(r,'x')>=x+w&&end(r,'y')>=y+h);if(cover)space+=w*h;else{wall+=w*h;if(w>Math.max(o,t)&&h>Math.max(o,t))big.push({x,y,w,h});}}
test(big.length===0,'لا توجد مساحات متبقية عريضة غير مصنفة');test(space+wall===W*L&&space===rs.reduce((a,r)=>a+r.w*r.h,0),'ميزان المساحات يطابق مساحة الأرض تماماً');return {ok:!errors.length,errors,checks,space,wall,unassigned:big};}
function generate(raw){let c=normalize(raw),bad=[];if(![c.width,c.length,c.outer,c.inner,c.floors,c.beds].every(Number.isInteger)||c.width<350||c.length<700||c.width>3000||c.length>5000||c.outer<10||c.inner<10||c.outer>60||c.inner>60||c.beds<1||c.beds>8)return {plans:[],errors:['تحقق من الأبعاد الصحيحة بالسنتيمتر وعدد الغرف وسمك الجدران (10–60 سم).']};if(c.width<=750&&c.beds>2)return {plans:[],errors:['الواجهة حتى 7.5 م تسمح بغرفة أو غرفتين فقط وفق القواعد المعتمدة.']};if(c.floors!==1)return {plans:[],errors:['توليد الطوابق المتعددة والدرج غير منفذ في هذا الإصدار؛ اختر طابقاً واحداً.']};let plans=[],seen=new Set();for(let mirror of [false])for(let setback of (c.smart?[250,325,375,425]:[325,375,425]))for(let car of (c.smart?[500,525,550,575]:[525,550,575]))for(let bdepth of (c.width*c.length>1500000?[400,425,450,475,500]:[350,375,400,325]))for(let kdepth of [250,300,350])for(let extraDepth of [0,75,150,225,300])for(let serial of (c.smart&&c.beds===2&&c.width>700&&c.width<=800?[false,true]:[false])){let v={id:`${mirror?'B':'A'}-${setback}-${car}-${bdepth}-${kdepth}-${extraDepth}`,mirror,setback,car,bdepth,kdepth,extraDepth,serial,kset:250,court:100,recExtra:Math.max(0,Math.round(c.recExtra||0)),};try{let p=make(c,v);p.validation=validate(p);if(p.validation.ok&&(!c.bedMin||p.rooms.filter(r=>r.kind==='bed').every(r=>Math.min(r.w,r.h)>=c.bedMin))){let key=JSON.stringify(p.rooms.map(r=>[r.kind,r.x,r.y,r.w,r.h]));if(!seen.has(key)){seen.add(key);plans.push(p);}}else bad.push(...p.validation.errors);}catch(e){bad.push(e.message);}}function score(p){let r=k=>p.rooms.find(x=>x.kind===k), court=p.rooms.filter(x=>x.kind==='court');let hall=r('hall'),rec=r('rec'),kit=r('kit');return court.reduce((s,x)=>s+x.h,0)*.8+Math.max(0,hall.h-650)*1.5+Math.max(0,rec.h-limits(c).rl-125)*1.2+Math.max(0,kit.h-400)*1.5+(kit.w>=200&&kit.x!==c.outer?Math.max(0,kit.h-kit.w+10)*8:0)+Math.abs(hall.w*hall.h/10000-25)*2+Math.abs(r('rec').y-350)*1.0;};plans.sort((a,b)=>score(a)-score(b));let best=plans[0],out=[];if(best){out.push(best);let alt=plans.find(p=>Math.abs(p.rooms.find(r=>r.kind==='rec').h-best.rooms.find(r=>r.kind==='rec').h)>=75)||plans[1];if(alt)out.push(alt);let mir={...best,variant:'مرآة-'+best.variant,rooms:best.rooms.map(r=>({...r,x:c.width-r.x-r.w})),openings:best.openings.map(z=>z.axis==='v'?{...z,at:c.width-z.at-z.gap}:{...z,start:c.width-z.start-z.size,lo:c.width-z.hi,hi:c.width-z.lo})};mir.validation=validate(mir);if(mir.validation.ok)out.push(mir);}return {plans:out,errors:out.length?[]:[...new Set(bad)].slice(0,12)};}
const api={generate,validate,defaults,limits,normalize};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HouseEngine=api;})(globalThis);

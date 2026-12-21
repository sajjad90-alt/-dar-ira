// Offline case-based synthesis. Reference observations guide scoring, not copied coordinates.
(function(root){
'use strict';
const node=typeof module==='object',req=(name,id)=>node?require('./'+name):root[id];
const E=req('engine','HouseEngine'),F=req('floors','HouseFloors'),V=req('vertical','HouseVertical'),lib=req('iraq-library','IraqLibrary'),refs=req('iraq-cases','IraqCases');
function nearest(c){
 const area=c.width*c.length/10000;
 return refs.map(r=>({...r,distance:Math.abs(Math.log(r.area/area))+(r.w?Math.abs(Math.log(r.w*100/c.width))*.7:.19)})).sort((a,b)=>a.distance-b.distance).slice(0,6)
}
const methods={balanced:'توازن عائلي',privacy:'خصوصية العائلة',light:'الإنارة والتهوية',compact:'تقليل الممرات',guests:'استقبال أوسع'};
function metrics(p){
 const R=p.rooms,L=p.config.length,W=p.config.width,area=r=>(r.tiles?req('orthogonal','HouseOrthogonal').area(r):r.w*r.h)/10000,sum=k=>R.filter(t=>t.kind===k).reduce((s,t)=>s+area(t),0);
 const hall=R.find(r=>r.kind==='hall'),rec=R.find(r=>r.kind==='rec'),k=R.find(r=>r.kind==='kit'),beds=R.filter(r=>r.kind==='bed');
 const windows=p.openings.filter(o=>o.kind==='window'||o.courtGlazed183),room=id=>R.find(r=>r.id===id);
 const windowScore=windows.reduce((s,o)=>{
   const rooms=[room(o.a),room(o.b)],court=rooms.find(r=>r.kind==='court'),living=rooms.find(r=>['kit','rec','bed','hall'].includes(r.kind));
   return s+(living?Math.min(1,o.size/100)*(court?court.w/100:1):0)
 },0);
 const separate=!!rec&&p.openings.some(o=>o.kind==='door'&&[o.a,o.b].includes(rec.id)&&[o.a,o.b].some(i=>['front','access','garage'].includes(room(i)?.kind)));
 return {hall:sum('hall'),rec:sum('rec'),pass:sum('pass'),distribution:R.filter(r=>r.kind==='pass'&&r.id!=='entry').reduce((s,t)=>s+area(t),0),light:windowScore,depth:beds.length?Math.min(...beds.map(r=>r.y/L)):0,
 side:rec&&rec.x+rec.w/2<W/2?'left':'right',separate,front:!!k&&k.y<L*.43,core:hall?Math.abs((hall.y+hall.h/2)/L-.52):1,
 courts:sum('court'),service:k?Math.min(2,...R.filter(r=>r.kind==='bath').map(r=>Math.hypot(r.x-k.x,r.y-k.y)/L)):2}
}
function generate(raw,priority='balanced',side='auto'){
 const c=E.normalize(raw),n=c.floors,short=!c.garage&&c.beds<=1&&(c.length<1900||c.width<500||!c.beds),examples=nearest(c);
 const bad=()=>({plans:[],errors:['لم أجد توزيعاً صالحاً بهذه المدخلات. جرّب تغيير عدد غرف الأرضي أو الكراج. لم تتغير خريطتك المحفوظة.']});
 if(![c.width,c.length,c.inner,c.outer,c.beds,n].every(Number.isInteger)||c.width<350||c.width>3000||c.length<700||c.length>5000||c.inner<10||c.outer<10||Math.max(c.inner,c.outer)>60||![1,2,3].includes(n)||c.beds<0||c.beds>8)return bad();
 if(E.variants.small(c)){
  const result=E.generate({...c,compact:true,side185:side});
  if(result.plans[0]?.small185){
   for(const p of result.plans)p.iraq166={priority:methods[priority],origin:'برنامج البيت الصغير',reason:E.variants.describe(p),refs:examples.slice(0,3).map(r=>r.id)};
   return result;
  }
 }
 const pool=[],seen=new Set(),A=c.width*c.length/10000;
 const influence=tag=>examples.reduce((s,r)=>s+(r.tags.includes(tag)?1/(1+r.distance):0),0)/examples.length;
 const guest=influence('ضيافة'),day=influence('منور'),family=influence('وسط'),rear=influence('خلفي');
 function add(p,origin){
   if(!p||!p.rooms.length)return;
   const id=p.rooms.map(r=>[r.kind,r.x,r.y,r.w,r.h].join(',')).join('/');
   if(seen.has(id))return;
   const v=E.validate(p);if(!v.ok)return;
   seen.add(id);p.validation=v;const m=metrics(p);
   const privacy=10*m.depth+6*Number(m.separate),light=m.light*3+Math.min(4,m.courts)*.65,economy=m.pass*1.6;
   const score=privacy*(1+rear)+Number(m.front)*3+light*(1+day)-economy-(1+family)*m.core*25-
    Math.abs(m.hall-Math.min(34,A*.16))*.38-6*m.service+guest*Math.min(m.rec,32)*.28+
    ({privacy:privacy*4,light:light*5,compact:-economy*5,guests:Math.min(42,m.rec)*1.25,balanced:0}[priority]||0)+
    (side!=='auto'&&m.side===side&&m.rec?85:0);
   pool.push({p,m,origin,score})
 }
 const wide=E.frontage.mode(c.width);
 function addStreet(distribution=false){
  const candidates=E.frontage.pool({...c,floors:1,_pool:true},E.candidate166,E.validate,distribution);
  for(const p of candidates.plans){
   delete p.config._pool;
   if(side==='auto'||metrics(p).side===side)add(p,wide==='entry'?'مدخل عائلي مستقل':'هول على الواجهة')
  }
 }
 if(wide)addStreet();else{
 const rows=lib.recipes.filter(r=>r[2]===c.beds&&r[3]===+c.garage&&(!r[4]||!c.garage)).map(r=>[Math.abs(r[0]-c.width)*2+Math.abs(r[1]-c.length),r]).sort((a,b)=>a[0]-b[0]).slice(0,180);
 function test(v,compact,origin){
   const cfg={...c,floors:1,compact};
   try{const p=E.candidate166(cfg,v);add(p,origin)}catch(err){if(!(err instanceof Error))throw err}
 }
 for(const [delta,r] of rows){
   let [w,l,b,g,mini,mirror,setback,car,bdepth,kdepth,extraDepth,band,sidepass,kset,court,recExtra,recDepth,rw,recY,bh]=r;
   if(mini&&c.garage)continue;
   for(const flip of [!!mirror,!mirror])test({id:'iq-'+w+'-'+l+'-'+setback+'-'+Number(flip),shortBand:!!rw,rw,recY,bh,mirror:flip,setback,car,bdepth,kdepth,extraDepth,band,sidepass:!!sidepass,kset,court,recExtra,recDepth},!!mini,'تكييف نموذج محلي')
 }
 // Explore extra depths, lightwell widths and reception/parking alignments beyond the stored combinations.
 for(let i=0;i<230;i++){
   const compact=short&&(i%4!==0||!c.beds),v={id:'iq-search-'+i,mirror:i%2===1,shortBand:compact&&c.beds===1&&c.width>=625,rw:E.limits(c).rw+10*(i%4),recY:75+25*(i%6),bh:340+(i%7)*20,
    setback:compact?50+i%6*15:175+(i%10)*25,car:500+20*(i%5),bdepth:(A>150?400:325)+15*(i%6),kdepth:260+20*(i%8),
    extraDepth:(i%11)*25,band:160+(i%7)*10,sidepass:c.width<=675&&i%3===0,kset:220+(i%6)*25,court:80+(i%5)*5,recExtra:i%4*10,recDepth:c.width>=500&&c.length>=1200&&A<=150?400+(i%5)*20:0};
   if(!c.beds&&!compact)continue;test(v,compact,'بحث بالأبعاد')
 }
 }
 function choose(){
  const out=[];let tries=0;
  while(pool.length&&out.length<5&&tries++<110){
   const value=x=>x.score+(out.length?Math.min(...out.map(y=>Math.min(12,Math.abs(y.hall-x.m.hall)+Math.abs(y.rec-x.m.rec)+Math.abs(y.pass-x.m.pass)+(y.side!==x.m.side?7:0))))*.57:0);
   let j=0,s=-Infinity;pool.forEach((x,i)=>{let t=value(x);if(t>s){j=i;s=t}});
   let {p,m,origin}=pool.splice(j,1)[0];
   if(n>1){p=F.attach(p,n);if(!p)continue}else{F.annotate(p);V.annotateSanitary(p)}
   if(!E.validate(p).ok||p.config.floors!==n)continue;
   const reason=[wide?E.frontage.description(c.width):m.separate?'دخول مستقل للاستقبال':m.rec?'استقبال منفصل عن الهول':'الضيافة ضمن الهول',m.rec?'جهة الاستقبال '+(m.side==='left'?'اليسرى':'اليمنى'):'',wide?'':m.front?'المطبخ في الجزء الأمامي':'المطبخ إلى الداخل', 'الهول '+m.hall.toFixed(1)+' م²',m.distribution?'ممرات التوزيع '+m.distribution.toFixed(1)+' م²':'بدون ممر توزيع',p.rooms.some(x=>x.id==='entry')?'عرض المدخل '+(p.rooms.find(x=>x.id==='entry').w/100).toFixed(2)+' م':'',m.courts?'المناور '+m.courts.toFixed(1)+' م²':''].filter(Boolean).join('، ');
   p.iraq166={priority:methods[priority],origin,reason,refs:examples.slice(0,3).map(r=>r.id)};p.notes.push(reason);
   out.push({...m,p});
  }return out.map(x=>x.p)
 }
 let plans=choose();
 if(!plans.length&&wide&&c.beds===1){addStreet(true);plans=choose()}
 if(!plans.length){
  if(wide)return bad();
  const base=E.generate({...c,compact:short});if(!base.plans.length)return bad();
  plans=base.plans;for(const p of plans)p.iraq166={priority:methods[priority],origin:'بديل من المحرك الاعتيادي',reason:'تعذر إيجاد توزيع جديد صالح. هذا بديل من القوالب الموجودة.',refs:examples.slice(0,3).map(r=>r.id)}
 }
 return {plans:E.alternatives(plans,side),errors:[]}
}
const api={generate,nearest,metrics,methods};if(node)module.exports=api;else root.Iraqi166=api
})(globalThis);

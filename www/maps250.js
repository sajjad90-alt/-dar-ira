/* Dar Iraq 2.6.0 • Claude maps. A separate tab that offers, for the size typed in the form:
   - models from the app's own plan engine, ranked against a small reference table of
     Iraqi house programmes by plot area,
   - a hot kitchen annex in the yard,
   - corner-plot versions: a side passage inside the plot on the kitchen side (2.6.0).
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
// Side passage inside the plot, always on the kitchen side. The ordinary plan of the plot is kept:
// the passage width comes out of the rows between the front and the last room on that side
// (kitchen, hall, corridor). Bedrooms, reception and length do not change. The passage is open to
// the front, ends at the last room, whose window looks onto it, and has a small gate on the side street.
const PASS=125,FRONT=/^(front|guest|garage|access)$/,MIN={kit:300,hall:350,pass:250,access:100,front:60,garage:275};
function squeeze(p,ax,d,cutOf){
 const sz=ax==='x'?'w':'h';
 const cutRect=(R,c)=>{if(c==null)return;if(R[ax]>=c+d)R[ax]-=d;else if(R[ax]<=c&&R[ax]+R[sz]>=c+d)R[sz]-=d;else if(R[ax]+R[sz]<=c);else throw Error('تعذّر اقتطاع الممر دون قطع جدار')};
 for(const q of p.rooms){const c=cutOf(q);if(q.tiles){for(const T of q.tiles)cutRect(T,c);const x0=Math.min(...q.tiles.map(T=>T.x)),y0=Math.min(...q.tiles.map(T=>T.y));q.w=Math.max(...q.tiles.map(T=>T.x+T.w))-x0;q.h=Math.max(...q.tiles.map(T=>T.y+T.h))-y0;q.x=x0;q.y=y0}else cutRect(q,c)}
 return p;
}
const rect=T=>({x:T.x,y:T.y,w:T.w,h:T.h}),snap=p=>new Map(p.rooms.map(q=>[q.id,{...rect(q),tiles:(q.tiles||[q]).map(rect)}]));
function reanchor(p,old){ // x only: an opening keeps its place in the stretch of wall shared by the two room pieces it joins
 const now=new Map(p.rooms.map(q=>[q.id,{...rect(q),tiles:(q.tiles||[q]).map(rect)}])),T=R=>R?R.tiles||[R]:[null];
 for(const z of p.openings){const A=old.get(z.a),B=old.get(z.b),a=now.get(z.a),b=now.get(z.b);
  if(z.axis==='h'){const seg=(P,Q)=>[Math.max(P?P.x:-1e9,Q?Q.x:-1e9),Math.min(P?P.x+P.w:1e9,Q?Q.x+Q.w:1e9)];
   let pick=null;T(A).forEach((P,i)=>T(B).forEach((Q,j)=>{const [l,h]=seg(P,Q),touch=R=>!R||R.y+R.h===z.at||R.y===z.at+z.gap;if(!pick&&touch(P)&&touch(Q)&&z.start>=l-1&&z.start+z.size<=h+1)pick=[i,j]}));
   const [i,j]=pick||[0,0],[l0,h0]=pick?seg(T(A)[i],T(B)[j]):seg(A,B),[l1,h1]=pick?seg(T(a)[i],T(b)[j]):seg(a,b);
   let st=l1+(z.start-l0);if(st+z.size>h1-5)st=h1-(h0-z.start-z.size)-z.size;if(st<l1+5||st+z.size>h1-5){if(h1-l1<z.size+10)throw Error('لا مكان لباب بعد اقتطاع الممر');st=Math.round(l1+(h1-l1-z.size)/2)}
   z.start=st;z.lo=l1;z.hi=h1}
  else{const pairs=[[A,a],[B,b]].flatMap(([O,N])=>O?T(O).map((P,i)=>[P,T(N)[i]]):[]),E0=pairs.find(([P])=>P.x+P.w===z.at&&P.y<z.start+z.size&&z.start<P.y+P.h),S0=pairs.find(([P])=>P.x===z.at+z.gap&&P.y<z.start+z.size&&z.start<P.y+P.h);
   if(E0)z.at=E0[1].x+E0[1].w;else if(S0)z.at=S0[1].x-z.gap}}
}
function findCut(rects,d){
 const xs=[...new Set(rects.flatMap(R=>[R.x+R.w-d-10,R.x+Math.round(R.w/2),R.x+10]))].sort((a,b)=>b-a);
 for(const c of xs){let ok=true,span=0;for(const R of rects){if(R.x+R.w<=c||R.x>=c+d)continue;if(R.x<=c&&R.x+R.w>=c+d&&!R.fixed&&R.w-d>=(MIN[R.kind]||1e9)){span++;continue}ok=false;break}if(ok&&span)return c}
 return null;
}
function flip(p){const W=p.config.width;for(const r of p.rooms){r.x=W-r.x-r.w;if(r.tiles)for(const T of r.tiles)T.x=W-T.x-T.w}
 for(const z of p.openings){if(z.axis==='h'){z.start=W-z.start-z.size;[z.lo,z.hi]=[W-z.hi,W-z.lo]}else z.at=W-z.at-z.gap}return p}
// Frame of work: the kitchen (and so the passage) on the right. A plan with the kitchen on the left is flipped in, then flipped back.
function cornerPlan(cfg,pw,src){
 const W=cfg.width,L=cfg.length,t=25,d=pw+t,p=clone(src),id=k=>p.rooms.find(q=>q.id===k);
 const k0=id('kit'),r0=id('rec');if(!k0)throw Error('لا مطبخ في هذا النموذج');
 const left=k0.x+k0.w/2<W/2;if(left)flip(p);
 const kit=id('kit');if(kit.x+kit.w!==W-t)throw Error('المطبخ ليس على جهة الحد');
 const rects=q=>(q.tiles||[q]),body=q=>!FRONT.test(q.kind);
 const end=p.rooms.filter(q=>body(q)&&q.kind!=='court'&&q.x+q.w===W-t&&q.y+q.h===L-t)[0];if(!end)throw Error('لا غرفة في نهاية البيت من جهة الممر');
 const yEnd=end.y-t,old=snap(p);
 // 1. light wells on that side go; their windows now look onto the passage
 for(const c of p.rooms.filter(q=>q.kind==='court'&&q.x+q.w===W-t&&q.y+q.h<=yEnd)){
  for(const z of p.openings)if((z.a===c.id||z.b===c.id)&&z.kind==='window'){z.a=z.a===c.id?z.b:z.a;z.b='side250';z.keep=true;z.was=c.id}
  p.rooms.splice(p.rooms.indexOf(c),1);p.openings=p.openings.filter(z=>z.keep||(z.a!==c.id&&z.b!==c.id));old.set('side250',old.get(c.id))}
 // 2. rows of the house between the front and the end room: each gives the passage its width
 const B=p.rooms.filter(q=>body(q)&&q.y+q.h<=yEnd).sort((a,b)=>a.y-b.y),bands=[];
 for(const q of B){const b=bands[bands.length-1];if(b&&q.y<b.hi){b.rooms.push(q);b.hi=Math.max(b.hi,q.y+q.h)}else bands.push({rooms:[q],hi:q.y+q.h})}
 const fixed=q=>/^(rec|bath|court|guest|bed)$/.test(q.kind)||q.id==='entry',frontCuts=[];
 bands.forEach((b,bi)=>{let need=Math.max(...b.rooms.map(q=>q.x+q.w))-(W-t-d);if(need<=0)return;
  const set=new Set(b.rooms),cut=a=>{const c=findCut(b.rooms.flatMap(q=>rects(q).map(T=>({x:T.x,w:T.w,kind:q.kind,fixed:fixed(q)}))),a);if(c==null)return false;
   const edgeCut=b.rooms.some(q=>q.x<=c&&q.x+q.w>=c+a&&q.x+q.w===Math.max(...b.rooms.map(r=>r.x+r.w)));squeeze(p,'x',a,q=>set.has(q)?c:null);if(bi===0&&!edgeCut)frontCuts.push([c,a]);return true};
  if(!cut(need)){const h=Math.ceil(need/2/5)*5;if(!cut(h)||!cut(need-h))throw Error('عرض البيت لا يكفي لاقتطاع الممر من المطبخ والهول')}});
 // 3. front rooms follow a cut that moved the kitchen column
 for(const [c,a] of frontCuts){const F0=p.rooms.filter(q=>FRONT.test(q.kind)),set=new Set(F0);squeeze(p,'x',a,q=>set.has(q)?c:null);for(const q of F0)if(q.x+q.w===W-t-a&&q.w>t)q.w+=a}
 reanchor(p,old);
 for(const a of p.openings)for(const c of [...p.openings]){if(a===c||a.axis!=='h'||c.axis!=='h'||a.at!==c.at||c.kind!=='window'||!(a.start<c.start+c.size+10&&c.start<a.start+a.size+10))continue;
  const L0=a.start-c.lo-20,R0=c.hi-(a.start+a.size)-20;if(R0>=60){c.size=Math.min(c.size,R0-10);c.start=a.start+a.size+15}else if(L0>=60){c.size=Math.min(c.size,L0-10);c.start=a.start-15-c.size}else p.openings.splice(p.openings.indexOf(c),1)}
 // 4. the passage: from the front rooms down to the end room, open to the front
 const X=W-t-pw,E0=X-t,edge=p.rooms.filter(q=>body(q)&&q.y+q.h<=yEnd&&q.x+q.w===E0),y0=Math.min(...edge.map(q=>q.y))-t;
 p.rooms.push({id:'side250',kind:'court',name:'ممر جانبي',customName:true,x:X,y:y0,w:pw,h:yEnd-y0});
 for(const z of p.openings.filter(z=>z.b==='side250')){if(z.axis==='v'){z.at=E0}else if(z.at===yEnd){const s=Math.min(z.size,pw-30);z.size=s;z.start=X+Math.round((pw-s)/2);z.lo=X;z.hi=X+pw}}
 if(!p.openings.some(z=>z.b==='side250'&&z.a===end.id)){const s=Math.min(100,pw-30);p.openings.push({axis:'h',at:yEnd,lo:X,hi:X+pw,gap:t,start:X+Math.round((pw-s)/2),size:s,kind:'window',a:end.id,b:'side250'})}
 const has=q=>p.openings.some(z=>z.b==='side250'&&z.a===q.id&&z.axis==='v');
 const size={rec:200,bed:150,kit:120,bath:60,pass:100};
 for(const q of edge){const s=Math.min(size[q.kind]||0,q.h-40);if(s<50||has(q))continue;p.openings.push({axis:'v',at:E0,lo:q.y,hi:q.y+q.h,gap:t,start:Math.round(q.y+(q.h-s)/2),size:s,kind:'window',a:q.id,b:'side250'})}
 const hall=id('hall'),hallEdge=hall&&rects(hall).some(T=>T.x+T.w===E0);
 if(hallEdge)p.openings.push({axis:'v',at:E0,lo:hall.y,hi:hall.y+hall.h,gap:t,start:hall.y+30,size:60,kind:'window',a:'hall',b:'side250',tmp250:true});
 p.config={...p.config,width:W,length:L};
 if(left)flip(p);
 // 5. stair and upper floor from the app's own code, then the hall door and window, and the side gate
 const floors=Math.max(1,Math.min(3,cfg.floors||1));let q=p;
 if(floors>1){q=F.attach(p,floors);if(!q)throw Error('لا مكان للدرج بعد اقتطاع الممر')}else p.openings.forEach(z=>{if(z.tmp250){delete z.tmp250;z.start=hall.y+Math.round((hall.h-90)/2);z.size=90}});
 const wallAt=left?t+pw:E0,onEdge=T=>left?T.x===t+pw+t:T.x+T.w===E0;let doorY=null;
 for(const f of [q,...q.levels||[]]){f.openings=f.openings.filter(z=>!z.tmp250);const g=f===q,st=f.stair,h=f.rooms.find(r=>r.id==='hall');
  if(!f.rooms.some(r=>r.id==='side250'))f.rooms.push(clone(q.rooms.find(r=>r.id==='side250')));
  const T=h&&(h.tiles||[h]).filter(onEdge).sort((a,b)=>b.h-a.h)[0];
  if(T){const hit=st&&Number.isFinite(st.x)&&(left?st.x<=T.x+1:st.x+st.w>=T.x+T.w-1),free=(hit?[[T.y,st.y],[st.y+st.h,T.y+T.h]]:[[T.y,T.y+T.h]]).map(([a,b])=>[Math.max(a,T.y),Math.min(b,T.y+T.h)]);
   const seg=free.filter(([a,b])=>b-a>=110).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];
   if(seg){const len=seg[1]-seg[0],tight=g&&len-170<60;
    if(g){doorY=seg[0]+15;f.openings.push({axis:'v',at:wallAt,lo:seg[0],hi:seg[1],gap:t,start:doorY,size:90,kind:'door',a:'hall',b:'side250'})}
    const ws=Math.min(150,len-(g?(tight?130:170):40));if(ws>=60)f.openings.push({axis:'v',at:wallAt,lo:T.y,hi:T.y+T.h,gap:t,start:seg[0]+(g?(tight?120:140):20),size:ws,kind:'window',a:'hall',b:'side250'})}}
  if(g&&doorY==null){const c=f.rooms.find(r=>r.kind==='pass'&&r.id!=='entry'&&onEdge(r)&&r.h>=110);if(c){f.openings=f.openings.filter(z=>!(z.a===c.id&&z.b==='side250'));doorY=c.y+15;f.openings.push({axis:'v',at:wallAt,lo:c.y,hi:c.y+c.h,gap:t,start:doorY,size:90,kind:'door',a:c.id,b:'side250'})}}
 }
 q.corner250={side:left?'left':'right',passage:pw};for(const u of q.levels||[])u.corner250={side:q.corner250.side,passage:pw};
 q.variant=(q.variant||'')+'-corner250';q.notes=[...(q.notes||[]),'قطعة ركن: ممر جانبي '+m(pw)+' م داخل القطعة من جهة المطبخ، عرضه مأخوذ من المطبخ والهول وممر التوزيع. ينتهي عند آخر غرفة وشباكها عليه.'+(doorY!=null?' له باب صغير على الشارع الجانبي.':' لا يتسع هذا النموذج لباب جانبي.')];
 F.annotate(q);const dz=q.openings.find(z=>z.kind==='door'&&z.b==='side250');
 if(dz)q.rooms.push({id:'gate250',kind:'access',name:'باب جانبي',customName:true,x:left?0:W-t,y:dz.start-5,w:t,h:100});
 return {plan:q,door:!!dz};
}
function corner(cfg,side){
 const r=E.generate({...cfg,floors:1}),out=[],errs=[];
 for(const src of r.plans||[]){const k=src.rooms.find(q=>q.id==='kit');if(!k||(k.x+k.w/2<cfg.width/2?'left':'right')!==side)continue;
  let o;try{o=cornerPlan(cfg,PASS,src)}catch(e){errs.push(e.message);continue}
  const so=o.plan.openings.filter(z=>z.b==='side250'),has=(kind,a)=>so.some(z=>z.kind===kind&&o.plan.rooms.find(x=>x.id===z.a)?.kind===a);
  o.score=(has('door','hall')?8:has('door','pass')?3:0)+(has('window','hall')?4:0)+(has('window','kit')?2:0)+(has('window','pass')?3:0);out.push(o)}
 return {plans:out.sort((a,b)=>b.score-a.score).map(o=>o.plan),errors:[...new Set(errs)],none:!(r.plans||[]).length};
}
// ---------------------------------------------------------------- models for one size
function models(cfg,opt={}){
 const c={...cfg,outer:cfg.outer||25,inner:cfg.inner||25},plot=opt.plot||'mid',hot=!!opt.hot,d=programme(c.width,c.length),out=[],skipped=[],seen=new Set();
 const add=(q,tags,noHot)=>{
  if(hot&&!noHot){const h=addHot(q,d.hotSize&&{w:Math.round(d.hotSize[0]*100),h:Math.round(Math.min(d.hotSize[1],1.6)*100)});if(h.error){skipped.push(h.error);return}q=h.plan;tags.push('مطبخ حار')}
  const key=JSON.stringify(q.rooms.map(t=>[t.kind,t.x,t.y,t.w,t.h]).sort());if(seen.has(key))return;seen.add(key);
  F.annotate(q);q.maps250=true;
  const k=x=>{const t=q.rooms.find(z=>z.kind===x&&z.id!=='hot');return t?m(t.w)+' × '+m(t.h):'—'};
  out.push({title:'نموذج '+(out.length+1)+' • استقبال '+k('rec')+' • مطبخ '+k('kit'),tags:tags.concat([q.rooms.filter(z=>z.kind==='bed').length+' غرف نوم في الأرضي']),plan:q});
 };
 if(plot!=='mid'){
  if(c.width<1000)return {programme:d,models:[],skipped:['الممر الجانبي لقطعة الركن متاح لواجهة 10 م وأكبر.'],none:false};
  if(hot)skipped.push('المطبخ الحار لا يُجمع مع قطعة الركن في هذا الإصدار: مكانه في الفناء أمام المطبخ هو بداية الممر الجانبي. عُرضت نماذج الركن بدونه.');
  let r=corner(c,plot);if(!r.plans.length&&c.garage)r=corner({...c,garage:false},plot);
  const more=d.beds!==c.beds?corner({...c,beds:d.beds},plot).plans:[];
  for(const p of [...r.plans,...more]){if(out.length>=3)break;add(clone(p),['ركن • ممر جانبي '+m(PASS)+' م من جهة المطبخ'],true)}
  if(!out.length)for(const e of r.errors)skipped.push('نموذج الركن: '+e);
  return {programme:d,models:out,skipped:[...new Set(skipped)],none:r.none&&!more.length};
 }
 let r=E.generate(c);
 if(!r.plans?.length&&c.garage)r=E.generate({...c,garage:false});
 // The reference table may call for more ground-floor bedrooms than the form asks: offer both.
 const more=d.beds!==c.beds?(E.generate({...c,beds:d.beds}).plans||[]):[];
 const base=[...(r.plans||[]),...more].map(p=>({p,s:score(p,d)})).sort((a,b)=>a.s-b.s);
 for(const {p} of base){if(out.length>=3)break;add(clone(p),[])}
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
 if(state.plot!=='mid')html+='<p>قطعة الركن: ممر جانبي '+m(PASS)+' م داخل القطعة، دائماً من جهة المطبخ، مفتوح على المقدمة وينتهي عند آخر غرفة. عرضه يؤخذ من المطبخ والهول وممر التوزيع، وغرف النوم والاستقبال والطول كما في المخطط الاعتيادي. اختيار اليمين أو اليسار يعكس المخطط كله.</p>'+(res.models.length||res.none?'':'<p class="warn177">لا يتسع هذا المقاس لممر جانبي بهذه الخانات. جرّب تغيير عدد غرف النوم أو الكراج.</p>');
 for(const t of res.skipped)html+='<p class="warn177">'+esc(t)+'</p>';
 res.models.forEach((q,i)=>{html+='<h3>'+esc(q.title)+'</h3><p>'+q.tags.map(esc).join(' • ')+'</p><div class="zoom198">'+(draw?draw(q.plan):'')+'</div><ul>'+(q.plan.notes||[]).slice(-2).map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul><button type="button" class="hot" data-adopt250="'+i+'">اعتماد هذا النموذج كبلان أساسي</button>'});
 box.innerHTML=html+'<p id="msg250" role="status"></p>';
 box.querySelectorAll('[data-adopt250]').forEach(b=>b.onclick=()=>{try{adopt(clone(res.models[+b.dataset.adopt250].plan))}catch(e){box.querySelector('#msg250').textContent='تعذّر الاعتماد • '+e.message}});
 return res;
}
const api={DB,programme,score,addHot,corner,cornerPlan,flip,models,mount,PASS,reset(){state={plot:'mid',hot:false}}};
if(node)module.exports=api;else root.ClaudeMaps250=api;
})(globalThis);

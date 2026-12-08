/* Dar Iraq 0.9: aligned upper levels and a reserved, two-flight stair. cm. */
(function(root){'use strict';
const clone=p=>JSON.parse(JSON.stringify(p)),out=r=>['front','access','garage','court','terrace'].includes(r.kind),over=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h,inside=(a,b)=>a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h;
function rules(c){let a=c.width*c.length;return {width:a<1500000?80:a===1500000?90:100,tread:a<=1500000?25:30,rise:18,rises:18,height:324,flightRises:9,flightTreads:8,gap:10,clearance:90};}
function openingZone(z,r){let d=z.kind==='door'?Math.max(90,z.size):20;return z.axis==='v'?{x:r.x<z.at?z.at-d:z.at+z.gap,y:z.start,w:d,h:z.size}:{x:z.start,y:r.y<z.at?z.at-d:z.at+z.gap,w:z.size,h:d};}
// Fit against a real hall wall. Coordinates use the actual flights, not a floating box.
function findStair(p){
 const hall=p.rooms.find(r=>r.kind==='hall');if(!hall)return null;
 const q=rules(p.config),opts=[],doors=p.openings.filter(z=>z.kind==='door'&&[z.a,z.b].includes(hall.id)),windows=p.openings.filter(z=>z.kind==='window'&&[z.a,z.b].includes(hall.id));
 const pref=p.config.stair==='مقدمة'?'front':p.config.stair==='جانب أيسر'?'left':p.config.stair==='جانب أيمن'?'right':'rear';
 const requested=p.config.stairType||'auto';
 function accept(s,contact){
   const steps=s.type==='spiral'?[s]:parts(s);if(!inside(s,hall)||!inside(s.entry,hall)||!inside(s.exit,hall)||steps.some(t=>!inside(t,hall)))return;
   if([s.entry,s.exit].some(e=>steps.some(t=>over(t,e))))return;
   const sideClear=s.axis==='y'?hall.w-s.w:hall.h-s.h;if(sideClear<q.clearance)return;
   const moved=[],blocked=steps; // door access cannot overlap a tread or landing; windows may be under the stair
   let openings=p.openings.map(z=>({...z}));
   for(let z of doors){let o=openings.find(x=>x.a===z.a&&x.b===z.b&&x.axis===z.axis&&x.at===z.at&&x.start===z.start&&x.kind===z.kind);if(!blocked.some(t=>over(openingZone(o,hall),t)))continue;
     let choices=[z.lo+15,z.hi-z.size-15];for(let k=z.lo+10;k+z.size<=z.hi-10;k+=5)choices.push(k);
     choices=[...new Set(choices)].sort((a,b)=>Math.min(a-z.lo,z.hi-a-z.size)-Math.min(b-z.lo,z.hi-b-z.size)||Math.abs(a-z.start)-Math.abs(b-z.start));
     let start=choices.find(k=>k>=z.lo+10&&k+z.size<=z.hi-10&&!blocked.some(t=>over(openingZone({...z,start:k},hall),t))&&!openings.some(t=>t!==o&&t.axis===z.axis&&t.at===z.at&&t.start<k+z.size+5&&k<t.start+t.size+5));
     if(start===undefined)return;o.start=start;moved.push({from:z.start,to:start,a:z.a,b:z.b,axis:z.axis,at:z.at});
   }
   s.contact=contact;s.doorMoves=moved;s.openings=openings;s.windowsUnder=windows.filter(z=>blocked.some(t=>over(openingZone(z,hall),t))).length;
   let contactPenalty=contact===pref?0:contact==='front'||contact==='rear'?100:140;
   // Wall contact is mandatory for bent stairs. Prefer the user's rear corner, then a useful asymmetric split.
   s.score=(s.type==='spiral'?600:s.type==='straight'?350: s.type==='l'?70:0)+contactPenalty+moved.length*12+Math.abs((s.firstRises??12)-12)*9+s.w*s.h/3500+s.windowsUnder*3;
   opts.push(s);
 }
 if(['auto','u'].includes(requested))for(const axis of ['y','x'])for(const flip of [false,true])for(const side of [0,1])for(const swap of [false,true])for(let n1=6;n1<=12;n1++){
   let n2=q.rises-n1,r1=(n1-1)*q.tread,r2=(n2-1)*q.tread,run=Math.max(r1,r2),dep=run+q.width,breadth=2*q.width+q.gap;
   let w=axis==='y'?breadth:dep,h=axis==='y'?dep:breadth,x=axis==='y'?hall.x+(side?hall.w-w:0):hall.x+(flip?0:hall.w-w),y=axis==='y'?hall.y+(flip?0:hall.h-h):hall.y+(side?hall.h-h:0);
   function rect(u,v,w,h){if(flip)v=dep-v-h;return axis==='y'?{x:x+u,y:y+v,w,h}:{x:x+v,y:y+u,w:h,h:w};}
   let u1=swap?q.width+q.gap:0,u2=swap?0:q.width+q.gap;
   let s={...q,x,y,w,h,axis,flip,swap,type:'u',firstRises:n1,secondRises:n2,firstTreads:n1-1,secondTreads:n2-1,flightRises:n1,flightTreads:n1-1,run,entry:rect(u1,run-r1-q.clearance,q.width,q.clearance),exit:rect(u2,run-r2-q.clearance,q.width,q.clearance)};
   if(!['l','straight'].includes(p.config.stairType))accept(s,axis==='y'?(flip?'front':'rear'):(flip?'left':'right'));
 }
 // L-shaped stair: landing touches two walls at their corner, entry and exit open into hall.
 if(['auto','l',undefined].includes(p.config.stairType))for(let n1=6;n1<=12;n1++)for(const fx of [false,true])for(const fy of [false,true]){
   let n2=q.rises-n1,a=q.width,r1=(n1-1)*q.tread,r2=(n2-1)*q.tread,w=r2+a,h=r1+a,x=hall.x+(fx?hall.w-w:0),y=hall.y+(fy?0:hall.h-h);
   // local landing at (0,r1); second flight goes toward +x. Mirror across either axis.
   function rect(u,v,W,H){return {x:x+(fx?w-u-W:u),y:y+(fy?h-v-H:v),w:W,h:H};}
   let s={...q,x,y,w,h,axis:'y',type:'l',fx,fy,firstRises:n1,secondRises:n2,firstTreads:n1-1,secondTreads:n2-1,flightRises:n1,flightTreads:n1-1,entry:rect(0,-q.clearance,a,q.clearance),exit:rect(w,r1,q.clearance,a)};
   accept(s,fy?'front':'rear');
 }
 if(['auto','straight'].includes(requested))for(const axis of ['y','x'])for(const flip of [false,true])for(const side of [0,1]){
   let run=(q.rises-1)*q.tread,w=axis==='y'?q.width:run,h=axis==='y'?run:q.width,lim=axis==='y'?hall.h-h:hall.w-w;
   for(let k=q.clearance;k<=lim-q.clearance;k+=5){let x=axis==='y'?hall.x+(side?hall.w-w:0):hall.x+k,y=axis==='y'?hall.y+k:hall.y+(side?hall.h-h:0);let a=axis==='y'?{x,y:y-q.clearance,w,h:q.clearance}:{x:x-q.clearance,y,w:q.clearance,h},e=axis==='y'?{x,y:y+h,w,h:q.clearance}:{x:x+w,y,w:q.clearance,h};accept({...q,x,y,w,h,axis,flip,type:'straight',entry:flip?e:a,exit:flip?a:e},'side');}
 }
 // Circular stair: keep the body against a wall, with a straight lead-in run before the turn.
 if(['auto','spiral'].includes(requested)){
   const leadSteps=4,theta=1.5*Math.PI/Math.max(1,q.rises-1-leadSteps),inner=Math.ceil(Math.max(q.tread/theta-q.width/2,q.width/(Math.PI/2),10/theta)),R=inner+q.width,D=2*R;
   for(let axis of ['x','y'])for(let side of [0,1])for(let end of [0,1]){
     let x=axis==='y'?hall.x+(side?hall.w-D:0):hall.x+(end?hall.w-D:0),y=axis==='y'?hall.y+(end?hall.h-D:0):hall.y+(side?hall.h-D:0);
     let rot,entry,straightDir;
     if(axis==='y'){
       rot=side?2:0;
       entry={x:side?x-q.clearance:x+D,y:y+R-q.width/2,w:q.clearance,h:q.width};
       straightDir=side?'left':'right';
     }else{
       rot=side?3:1;
       entry={x:x+R-q.width/2,y:side?y-q.clearance:y+D,w:q.width,h:q.clearance};
       straightDir=side?'up':'down';
     }
     const land={x:x+([0,3].includes(rot)?R:0),y:y+([0,1].includes(rot)?R:0),w:R,h:R};
     let s={...q,type:'spiral',axis,x,y,w:D,h:D,cx:x+R,cy:y+R,innerRadius:inner,outerRadius:R,angle:theta,rotation:rot*Math.PI/2,landing:land,entry,exit:{...entry},walkTread:(inner+q.width/2)*theta,headroom:q.height-20,leadSteps,straightDir,semiCourt:false};
     if(s.walkTread+1e-6<q.tread||s.headroom<210)continue;
     accept(s,axis==='y'?(end?'rear':'front'):(end?'right':'left'));
   }
 }
 return opts.sort((a,b)=>a.score-b.score)[0]||null;
}
function edge(a,b,t){if(a.x+a.w+t===b.x||b.x+b.w+t===a.x){let lo=Math.max(a.y,b.y),hi=Math.min(a.y+a.h,b.y+b.h);return hi>lo?{axis:'v',at:Math.min(a.x+a.w,b.x+b.w),lo,hi,gap:t}:null;}if(a.y+a.h+t===b.y||b.y+b.h+t===a.y){let lo=Math.max(a.x,b.x),hi=Math.min(a.x+a.w,b.x+b.w);return hi>lo?{axis:'h',at:Math.min(a.y+a.h,b.y+b.h),lo,hi,gap:t}:null;}return null;}
// Reprogram upper floors on ground support lines. Terrace is accessible roof, never an enclosed room.
function upper(p,level,n){
 let u=clone(p);delete u.levels;u.level=level;let cfg=p.config;
 u.config={...cfg,floors:1,garage:false,beds:cfg.beds+1};u.stair={...p.stair,top:level===n-1};
 u.notes=['توزيع الطابق مطابق للأرضي؛ الاستقبال يتحول إلى غرفة نوم دون تغيير أبعاده.','المساحات الأمامية المفتوحة تبقى مفتوحة؛ لا تفتح أبواباً على فراغ علوي غير مسقوف.','محاذاة الجدران ليست تحققاً إنشائياً.'];
 for(let r of u.rooms){if(r.kind==='rec'){r.kind='bed';r.name='غرفة نوم إضافية';}else if(['garage','access','front','guest'].includes(r.kind)){r.kind='front';r.name='فراغ أمامي غير مبني';}}
 let by=id=>u.rooms.find(r=>r.id===id);
 u.openings=u.openings.filter(z=>z.kind==='window'?!(out(by(z.a))&&out(by(z.b))):!out(by(z.a))&&!out(by(z.b)));
 function reachable(){let seen=new Set(['hall']);for(let i=0;i<u.rooms.length;i++)for(let z of u.openings.filter(z=>z.kind==='door'&&!z.balconyAccess)){let a=by(z.a),b=by(z.b);if(seen.has(a.id)&&a.kind!=='bed')seen.add(b.id);if(seen.has(b.id)&&b.kind!=='bed')seen.add(a.id);}return seen;}
 // Narrow ground-floor layouts have an independent guest entrance. Add only an internal door upstairs,
 // without shifting a wall or room. Keep it close to a corner and outside the stair footprint.
 let seen=reachable();for(let i=0;i<u.rooms.length;i++){
   let added=false;for(let r of u.rooms.filter(r=>!out(r)&&!seen.has(r.id))){for(let a of u.rooms.filter(a=>seen.has(a.id)&&!out(a)&&a.kind!=='bed')){let e=edge(a,r,cfg.inner)||edge(a,r,cfg.outer);if(!e||e.hi-e.lo<100)continue;let size=80;for(let start of [e.lo+15,e.hi-size-15]){if(start<e.lo+10||start+size>e.hi-10)continue;let z={...e,start,size,kind:'door',a:a.id,b:r.id};if(u.openings.some(t=>t.axis===e.axis&&t.at===e.at&&t.start<start+size+5&&start<t.start+t.size+5))continue;if(a.kind==='hall'&&(u.stair.type==='spiral'?[u.stair]:parts(u.stair)).some(t=>over(t,openingZone(z,a))))continue;u.openings.push(z);added=true;break;}if(added)break;}if(added)break;}if(!added)break;seen=reachable();}
 if(!u.rooms.filter(r=>!out(r)).every(r=>seen.has(r.id)))return null;
 if(!u.rooms.filter(r=>!out(r)&&r.kind!=='pass').every(r=>u.openings.some(z=>z.kind==='window'&&(z.a===r.id&&out(by(z.b))||z.b===r.id&&out(by(z.a))))))return null;
 u.balconies=[]; // use an existing exterior door plus a shaded front window; no new door to a void
 if(level===1&&cfg.balcony!==0){for(let z of p.openings.filter(z=>z.kind==='door'&&z.axis==='h')){let a=by(z.a),b=by(z.b),r=out(a)?b:a,f=out(a)?a:b;if(f.kind!=='front'||out(r)||r.y!==z.at+z.gap||f.y!==0||f.h<50)continue;let dep=Math.min(cfg.balcony||75,f.h);if(dep<50)continue;let x=Math.max(r.x,f.x),w=Math.min(r.x+r.w,f.x+f.w)-x;let B={x,y:z.at-dep,w,h:dep,depth:dep,room:r.id,parapet:100};if(w<100||B.y<0||z.start<x||z.start+z.size>x+w||u.rooms.some(t=>!out(t)&&over(B,t)))continue;let win=p.openings.some(o=>o.kind==='window'&&o.axis==='h'&&o.at===z.at&&o.start>=x&&o.start+o.size<=x+w);if(!win)continue;u.openings.push({...z,balconyAccess:true});u.balconies.push(B);break;}}
 u.validation={...p.validation,ok:true,errors:[],checks:[{ok:true,msg:'تطابق توزيع الجدران والغرف رأسياً، وتحويل الاستقبال إلى غرفة نوم'},{ok:true,msg:'الوصول من الهول دون المرور بغرفة نوم'},{ok:true,msg:'استمرار المناور؛ لا أبواب على فراغات علوية غير مسقوفة'}]};return u;
}
function annotate(p){for(let z of p.openings){let rs=p.rooms.filter(r=>r.id===z.a||r.id===z.b),bath=rs.some(r=>['bath','guest'].includes(r.kind));z.height=z.kind==='door'?(bath?180:rs.some(r=>r.kind==='court')?200:220):bath?50:Math.min(150,z.size<=35?60:150);z.sill=z.kind==='door'?0:bath?130:z.size<=35?160:90;}for(let z of p.openings.filter(z=>z.kind==='door')){let lo=z.lo,hi=z.hi,low=z.start-lo,high=hi-z.start-z.size;let target=low<high?lo+15:hi-z.size-15;if(z.balconyAccess||Math.min(low,high)===15||target<lo+10||target+z.size>hi-10)continue;let candidate={...z,start:target};if(p.openings.some(t=>t!==z&&t.axis===z.axis&&t.at===z.at&&t.start<target+z.size+5&&target<t.start+t.size+5))continue;if(p.stair&&[z.a,z.b].includes('hall')&&over(openingZone(candidate,p.rooms.find(r=>r.id==='hall')),p.stair))continue;z.start=target;}return p;}
function attach(p,n){let s=findStair(p);if(!s)return null;let q=clone(p);q.openings=s.openings;delete s.openings;q.config={...q.config,floors:n};q.level=0;q.stair=s;q.notes.push('الدرج محجوز داخل الهول: '+s.width+' سم عرض صافي لكل قلبة، '+s.tread+' سم نائمة، 18 سم قائمة، 18 قائمة لكل طابق. ارتفاع من بلاطة إلى بلاطة 324 سم.');q.notes.push('بسطة الدرج ملاصقة للجدار؛ لا توجد بسطة فوق الصحيات. '+(s.type==='straight'?'درج مستقيم بلا بسطة.':s.type==='spiral'?`درج دائري ملاصق للحائط ببداية مستقيمة ثم التفاف، بقطر ${s.w} سم ونائمة على خط السير ${s.walkTread.toFixed(1)} سم؛ إذا توفر منور نصف دائري يمكن اعتماد نصف دائرة لاحقاً.`:`${s.firstRises} + ${s.secondRises} قائمة.`));if(s.windowsUnder)q.notes.push('شباك تحت الدرج: يلزم تدقيق الارتفاع وفعالية الإنارة والتهوية قبل التنفيذ.');q.validation.checks.push({ok:true,msg:'مساحة الدرج داخل الهول مع 90 سم مساحة وصول، وفتحات الأبواب غير محجوبة'});q.levels=[];for(let i=1;i<n;i++){let u=upper(q,i,n);if(!u)return null;q.levels.push(annotate(u));}let V=typeof module!=="undefined"&&module.exports?require("./vertical"):root.HouseVertical;return V?V.annotateSanitary(annotate(q)):annotate(q);}
function parts(s){
 let a=s.width,d=s.tread,n1=s.firstRises??s.flightRises??9,n2=s.secondRises??s.rises-n1,N=n1-1,M=n2-1,items=[];
 if(s.type==='spiral'){
   let point=(r,t)=>[s.cx+r*Math.cos(t),s.cy+r*Math.sin(t)],out=[],lead=s.leadSteps||0;
   function leadRect(i){
     if(s.straightDir==='right')return {x:s.x,y:s.cy-s.width/2+i*s.tread,w:s.tread,h:s.width,z:(i+1)*s.rise,kind:'tread',lead:true};
     if(s.straightDir==='left')return {x:s.x+s.w-(i+1)*s.tread,y:s.cy-s.width/2,w:s.tread,h:s.width,z:(i+1)*s.rise,kind:'tread',lead:true};
     if(s.straightDir==='down')return {x:s.cx-s.width/2,y:s.y+i*s.tread,w:s.width,h:s.tread,z:(i+1)*s.rise,kind:'tread',lead:true};
     return {x:s.cx-s.width/2,y:s.y+s.h-(i+1)*s.tread,w:s.width,h:s.tread,z:(i+1)*s.rise,kind:'tread',lead:true};
   }
   for(let i=0;i<lead;i++)out.push(leadRect(i));
   let start=s.rotation+Math.PI/2;
   for(let i=0;i<s.rises-1-lead;i++){
     let a=start+i*s.angle,b=a+s.angle,poly=[];
     for(let j=0;j<=6;j++)poly.push(point(s.outerRadius,a+(b-a)*j/6));
     for(let j=6;j>=0;j--)poly.push(point(s.innerRadius,a+(b-a)*j/6));
     let xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
     out.push({x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys),poly,z:(lead+i+1)*s.rise,kind:'tread'});
   }
   return out;
 }
 if(s.type==='straight')return Array.from({length:s.rises-1},(_,i)=>{let j=s.flip?s.rises-2-i:i;return {...(s.axis==='y'?{x:s.x,y:s.y+j*d,w:a,h:d}:{x:s.x+j*d,y:s.y,w:d,h:a}),z:(i+1)*s.rise,kind:'tread'};});
 if(s.type==='l'){
   let run=N*d,W=s.w,H=s.h;function add(x,y,w,h,z,kind='tread'){items.push({x:s.x+(s.fx?W-x-w:x),y:s.y+(s.fy?H-y-h:y),w,h,z,kind});}
   for(let i=0;i<N;i++)add(0,i*d,a,d,(i+1)*s.rise);add(0,run,a,a,n1*s.rise,'landing');for(let i=0;i<M;i++)add(a+i*d,run,d,a,(n1+i+1)*s.rise);return items;
 }
 let run=Math.max(N,M)*d,dep=run+a,u1=s.swap?a+s.gap:0,u2=s.swap?0:a+s.gap;
 function rect(u,v,w,h){if(s.flip)v=dep-v-h;return s.axis==='y'?{x:s.x+u,y:s.y+v,w,h}:{x:s.x+v,y:s.y+u,w:h,h:w};}
 for(let i=0;i<N;i++)items.push({...rect(u1,run-N*d+i*d,a,d),z:(i+1)*s.rise,kind:'tread'});
 items.push({...rect(0,run,2*a+s.gap,a),z:n1*s.rise,kind:'landing'});
 for(let i=0;i<M;i++)items.push({...rect(u2,run-(i+1)*d,a,d),z:(n1+i+1)*s.rise,kind:'tread'});return items;
}
function svg(p){let s=p.stair;if(!s)return '';if(s.type==='spiral'){let a=s.landing,partsList=parts(s),z=`<g stroke="#526470" stroke-width="2"><rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" fill="#dfe5e5"/>`;for(let t of partsList)z+=t.poly?`<polygon points="${t.poly.map(q=>q.join(',')).join(' ')}" fill="#e9e3d8"/>`:`<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="#e9e3d8"/>`;z+=`<circle cx="${s.cx}" cy="${s.cy}" r="${s.innerRadius}" fill="none" stroke-dasharray="5 4"/><text x="${s.cx}" y="${s.cy-10}" stroke="white" stroke-width="3" paint-order="stroke" text-anchor="middle" font-size="14" fill="#263a44">درج دائري</text><text x="${s.cx}" y="${s.cy+10}" stroke="white" stroke-width="3" paint-order="stroke" text-anchor="middle" font-size="12" fill="#263a44">مستقيم ثم دائري</text><text x="${a.x+a.w/2}" y="${a.y+a.h/2}" font-size="15" text-anchor="middle" fill="#263a44">بسطة</text></g>`;return z;}let z=`<g stroke="#526470" stroke-width="2"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="#dfe5e5"/>`;for(let r of parts(s))z+=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${p.level&&s.top?'#d7dfe2':'#e9e3d8'}"/>`;let x=s.x+s.w/2,y=s.y+s.h/2;return z+`<text x="${x}" y="${y}" text-anchor="middle" font-size="19" fill="#263a44" stroke="white" stroke-width="3" paint-order="stroke">${p.level&&s.top?'نزول':s.type==='straight'?'درج ↑':`${s.firstRises??9}+${s.secondRises??9} درج ↑↓`}</text></g>`;}
const api={rules,findStair,attach,parts,svg,over,upper,annotate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HouseFloors=api;})(globalThis);

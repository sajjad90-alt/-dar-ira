/* Iraqi House — integer centimetres. Rectangular template search, no external dependencies. */
(function(root){'use strict';
const entrances=typeof module!=='undefined'&&module.exports?require('./entrances186'):root.Entrances186;
const variants=typeof module!=='undefined'&&module.exports?require('./layouts185'):root.Layouts185;
const frontRules=typeof module!=='undefined'&&module.exports?require('./frontage182'):root.Frontage182;
const R=(x,y,w,h)=>({x,y,w,h});
const end=(r,k)=>r[k]+r[k==='x'?'w':'h'];
const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
const names={rec:'استقبال',kit:'مطبخ',hall:'هول',bath:'مجمع صحي داخلي',guest:'صحيات الضيوف',bed:'غرفة نوم',court:'منور',front:'فناء أمامي',garage:'كراج',access:'مسار خارجي',pass:'ممر توزيع',stair:'درج'};
const defaults={width:750,length:2000,outer:25,inner:25,floors:1,beds:1,garage:true,stair:'وسط'};
function normalize(o){return {...defaults,...o,width:+o.width,length:+o.length,outer:+(o.outer??25),inner:+(o.inner??25),floors:+(o.floors??1),beds:+(o.beds??1),garage:!!o.garage};}
function limits(c){let a=c.width*c.length;return {rw:a<1500000?300:a===1500000?350:400,rl:a<=1500000?400:600};}
const geo=()=>typeof module!=='undefined'&&module.exports?require('./orthogonal'):root.HouseOrthogonal;
function surfaces(a,b,t){let g=geo();return [...g.wallEdge(a,b,'v',t),...g.wallEdge(a,b,'h',t)]}
function edge(a,b,t){if(a.tiles||b.tiles)return surfaces(a,b,t)[0];let lo,hi; if(end(a,'x')+t===b.x||end(b,'x')+t===a.x){lo=Math.max(a.y,b.y);hi=Math.min(end(a,'y'),end(b,'y'));return hi>lo?{axis:'v',at:end(a,'x')+t===b.x?end(a,'x'):end(b,'x'),lo,hi,gap:t}:null;}if(end(a,'y')+t===b.y||end(b,'y')+t===a.y){lo=Math.max(a.x,b.x);hi=Math.min(end(a,'x'),end(b,'x'));return hi>lo?{axis:'h',at:end(a,'y')+t===b.y?end(a,'y'):end(b,'y'),lo,hi,gap:t}:null;}return null;}
// An internal bathroom is a destination, never a through route to a lightwell.
// Reuse a court-facing opening as an operable glazed door in narrow plans.
function make(c,v){
 const p=layout(c,v),rs=p.rooms,op=p.openings,by=id=>rs.find(r=>r.id===id);
 for(const bath of rs.filter(r=>r.kind==='bath')){
  const toWell=op.find(z=>z.kind==='door'&&[z.a,z.b].includes(bath.id)&&[z.a,z.b].some(id=>by(id)?.kind==='court'));
  if(!toWell)continue;
  const well=by(toWell.a===bath.id?toWell.b:toWell.a);
  op.splice(op.indexOf(toWell),1);
  let done=false;
  for(const kind of ['pass','kit','hall'])for(const r of rs.filter(r=>r.kind===kind)){
   if(done)break;
   const e=edge(r,well,c.inner)||edge(r,well,c.outer);
   if(!e||e.hi-e.lo<80)continue;
   const opening=op.find(z=>[z.a,z.b].includes(well.id)&&[z.a,z.b].includes(r.id));
   if(opening?.kind==='door'){done=true;break}
   const size=Math.min(75,e.hi-e.lo-10),start=e.lo+Math.floor((e.hi-e.lo-size)/2);
   if(op.some(z=>z!==opening&&z.at===e.at&&z.axis===e.axis&&start<z.start+z.size&&z.start<start+size))continue;
   const access={...e,start,size,kind:'door',a:r.id,b:well.id};
   if(opening)Object.assign(opening,access,{courtGlazed183:true});else op.push(access);
   done=true;break;
  }
  if(!done)throw Error('يلزم باب مستقل للمنور');
 }
 return p;
}
function layout(c,v){const {width:W,length:L,outer:o,inner:t}=c, X=W-o, Y=L-o, I=W-2*o, {rw,rl}=limits(c);let p={config:c,rooms:[],openings:[],variant:v.id,notes:[]};const add=(id,kind,x,y,w,h)=>{if(w<=0||h<=0)throw Error('أبعاد فراغ سالبة أو صفرية');const z={id,kind,name:names[kind]+(kind==='bed'?' '+id.slice(1):''),...R(x,y,w,h)};p.rooms.push(z);return z;};const get=id=>p.rooms.find(r=>r.id===id);const exterior=r=>['front','garage','access','court'].includes(r.kind);
function link(a,b,kind,n,prefer=0.5){let A=get(a),B=get(b);if(!A||!B)throw Error('فراغ غير موجود');let e=edge(A,B,t)||edge(A,B,o);if(!e)throw Error('لا يوجد جدار مشترك: '+a+'/'+b);let used=p.openings.filter(z=>z.axis===e.axis&&z.at===e.at&&z.gap===e.gap);let intervals=[[e.lo+5,e.hi-5]];for(const z of used){intervals=intervals.flatMap(([l,h])=>z.start>=h||z.start+z.size<=l?[[l,h]]:[[l,Math.min(h,z.start-5)],[Math.max(l,z.start+z.size+5),h]].filter(([x,y])=>y>x));}let q=intervals.filter(([l,h])=>h-l>=n).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];if(!q)throw Error('لا توجد مساحة كافية للفتحة: '+a+'/'+b);let start;if(kind==='door'){let low=q[0],high=q[1]-n;let cornerScore=k=>[A,B].filter(r=>!exterior(r)).reduce((sum,r)=>{let l=e.axis==='v'?r.y:r.x,h=l+(e.axis==='v'?r.h:r.w);return sum+Math.min(k-l,h-k-n);},0);let loScore=cornerScore(low),hiScore=cornerScore(high);start=Math.round(loScore<hiScore?low:hiScore<loScore?high:prefer>.5?high:low);}else start=Math.round(q[0]+(q[1]-q[0]-n)*prefer);p.openings.push({...e,start,size:n,kind,a,b});}
const door=(a,b,n=80,prefer=.5)=>link(a,b,'door',n,prefer);const win=(a,b,n=75,prefer=.5)=>link(a,b,'window',n,prefer);
function adjacentOpen(a,b){const A=get(a),B=get(b);return !!edge(A,B,0);}
function rearDoors(size=85){
 for(const id of ['b1','b2']){
  door('p',id,size);
  const z=p.openings.at(-1),pad=Math.min(15,Math.floor((z.hi-z.lo-size)/2));
  z.start=id==='b1'?z.hi-pad-size:z.lo+pad;
 }
}
if(v.small185)return variants.build({c,v,p,add,door,win,G:geo(),frontRules});
if(v.street182)return frontRules.build({c,v,p,add,door,win,limits,rearDoors});
// Compact side-by-side front rooms and full-width family hall, rear localized courts.
if(v.shortBand){
 let rw=v.rw,rx=o+rw+t,kw=X-rx,recY=v.recY,kitY=recY+50,F=recY+Math.max(limits(c).rl,rw+25),M=F+t,B=Y-v.bh,Q=B-t-v.band,HE=Q-t,cw=90;
 let bw=Math.min(500,Math.max(limits(c).rw,I-250-t)),bx=o+bw+t;
 if(c.beds!==1||c.garage||!c.compact||kw<200||HE-M<300||bw<300||X-bx<120||I-2*cw-2*t<90)throw Error('لا يتسع القالب المدمج المستقل');
 add('f1','front',o,0,rw,recY-t);add('fr','front',rx,0,kw,kitY-t);add('cross','access',o+rw,0,t,recY-t);
 add('rec','rec',o,recY,rw,F-recY);add('kit','kit',rx,kitY,kw,F-kitY);add('hall','hall',o,M,I,HE-M);
 add('cL','court',o,Q,cw,v.band);add('p','pass',o+cw+t,Q,I-2*cw-2*t,v.band);add('cR','court',X-cw,Q,cw,v.band);
 add('b1','bed',o,B,bw,v.bh);add('bath','bath',bx,B,X-bx,v.bh);
 door('rec','f1',80);win('rec','f1',85);door('kit','fr',80);win('kit','fr',70);door('kit','hall',80);
 door('hall','p',80);door('p','cL',70);door('hall','cR',70);win('hall','cL',70);door('p','b1',80);door('p','bath',70);win('b1','cL',75);win('bath','cR',60);
 p.notes.push('استقبال مستقل متقدم 50 سم، مع هول مستقل كامل العرض. صحيات عبر ممر توزيع قصير؛ المناور بمدخل مباشر من الهول.');return p;
}
// Wide, short Iraqi lot: independent guest reception, separate family entrance,
// side service court and aligned rear bedroom. All dimensions are clear cm.
if(v.shortWide){
 let rw=v.rw, rx=o+rw+t, kw=X-rx, recY=v.recY, kitY=recY+50, F=v.F, M=F+t,
 bh=v.bh,B=Y-bh,Q=B-t,cw=100,band=Q-M, sh=v.sh,S=Y-sh;
 if(c.garage||c.beds!==1||rw<limits(c).rw||rw>500||kw<300||F-recY<limits(c).rl||F-recY<=rw||F-kitY<200||band<120||band>300||bh<300||bh>500||Y-M<300||rw-cw-t<90||sh<120||sh>300||S-t-M<150||S-t-M>330||kw-cw-t<300)throw Error('أبعاد القالب القصير غير كافية');
 add('f1','front',o,0,rw,recY-t);if(c.omitted?.includes('guest')){add('fr','front',rx,0,kw,kitY-t);}else{let gx=X-120,gy=o,gh=150,kStop=kitY-t;if(kStop<gy+gh+t+90||gx-t-rx<90)throw Error('لا يتسع فناء صحيات الضيوف');add('guest','guest',gx,gy,120,gh);add('fr','front',rx,0,gx-t-rx,kStop);add('fgr','front',gx,0,120,o);add('frr','front',gx,gy+gh+t,120,kStop-(gy+gh+t));add('gx','access',gx-t,gy+gh+t,t,kStop-(gy+gh+t));door('guest','frr',70,.1);win('guest','frr',30,.9);}add('cross','access',o+rw,0,t,recY-t);
 add('rec','rec',o,recY,rw,F-recY);add('kit','kit',rx,kitY,kw,F-kitY);
 add('hall','hall',rx,M,kw-cw-t,Y-M);add('cL','court',o,M,cw,band);add('p','pass',o+cw+t,M,rw-cw-t,band);add('b1','bed',o,B,rw,bh);
 add('bath','bath',X-cw,M,cw,S-t-M);add('cR','court',X-cw,S,cw,sh);
 door('rec','f1',90);win('rec','f1',100);door('kit','fr',80);win('kit','fr',90);door('kit','hall',80);
 door('hall','p',80);door('p','b1',80);door('p','cL',70);win('b1','cL',75);
 door('hall','bath',70);door('hall','cR',70);win('hall','cR',70);win('bath','cR',60);
 p.notes.push('استقبال مستقل بباب خارجي فقط ومتقدم 50 سم عن المطبخ؛ دخول العائلة من المطبخ، ومن الهول باب مستقل للصحيات والمنور الخدمي.');return p;
}
// Compact Iraqi house: common front hall/reception, short service band, rear kitchen.
// On upper floors the rear kitchen becomes a bedroom; no ground bedroom is forced.
if(c.compact){
 let cw=v.court, pw=90, bw=I-cw-pw-2*t, front=v.setback, band=v.band, kh=v.kdepth;
 if(bw<80||front<40||kh<200)throw Error('الواجهة لا تكفي للمنور والصحيات ومسار الحركة');
 let frontY=front+t,recDepth=v.recDepth||0,M=frontY+(recDepth?recDepth+t:0), B=Y-kh, Q=B-t-band, H=Q-t-M;
 const wide=I>=625&&c.beds===1, rearSplit=c.beds===0&&I>500&&I<=725;
 if(c.beds>1)throw Error('النمط المدمج يدعم صفر أو غرفة نوم أرضية واحدة');
 let mid=null;
 if(c.beds===1&&!wide){mid={y:Q-t-250,h:250};H=mid.y-t-band-t-M;if(I>500||I<300)throw Error('عرض غرفة النوم غير مناسب');}
 if(H<(c.width*c.length>1500000?400:220)||I<250)throw Error('لا يكفي طول الهول والخدمات');
 add('hall','hall',o,M,I,H).name=recDepth?'هول':'هول واستقبال مشترك';
 if(recDepth){let route=100,rw=I-route-t,rx=o+rw+t;if(rw<limits(c).rw||recDepth<limits(c).rl||recDepth<=rw)throw Error('الاستقبال المستقل ومسار العائلة لا يتسعان');add('f1','front',o,0,rw,front);add('frontGap','access',o+rw,0,t,front);add('family','access',rx,0,route,M-t);add('rec','rec',o,frontY,rw,recDepth);door('rec','f1',80,.1);win('rec','f1',85,.9);door('hall','family',80);}
 else{add('f1','front',o,0,I,front);door('hall','f1',80,v.mirror?.9:.1);win('hall','f1',85,v.mirror?.1:.9);}
 if(rearSplit){
   let bathW=200, kw=I-bathW-t,kx=o,bx=o+kw+t;if(kw<300||kw>500)throw Error('غرفة النوم العلوية لا تحقق الأبعاد');
   add('kit','kit',kx,B,kw,kh);add('bath','bath',bx,B,bathW,kh);add('cL','court',o,Q,cw,band);add('cR','court',X-cw,Q,cw,band);add('p','pass',o+cw+t,Q,I-2*cw-2*t,band);
   door('hall','p',80);door('p','kit',75);door('p','bath',70);if(recDepth){door('p','cL',70);door('p','cR',70);win('hall','cL',cw-10);}else{door('hall','cL',70);door('hall','cR',70);}win('kit','cL',cw-10);win('bath','cR',cw-10);
 }else if(wide){
   let bwRear=Math.min(500,Math.floor((I-t)/2)), kw=I-t-bwRear, bx=o, kx=o+bwRear+t;
   if(bwRear<300||kh<300||kh>500||kw<200)throw Error('الغرف الخلفية لا تتسع');
   add('b1','bed',bx,B,bwRear,kh);add('kit','kit',kx,B,kw,kh);
   let bathW=Math.min(120,I-2*cw-3*t-90, X-cw-2*t-kx-85),bathX=X-cw-t-bathW,passX=o+cw+t;
   add('cL','court',o,Q,cw,band);add('p','pass',passX,Q,bathX-t-passX,band);add('bath','bath',bathX,Q,bathW,band);add('cR','court',X-cw,Q,cw,band);
   door('hall','p',80);door('p','b1',80);door('p','kit',75);door('p','bath',70);if(recDepth){door('p','cL',70);win('hall','cL',cw-10);}else door('hall','cL',70);door('bath','cR',70);win('bath','cR',55);win('b1','cL',cw-10);win('kit','cR',cw-10);
 }else{
   let cx=v.mirror?o:X-cw,px=v.mirror?X-pw:o,bx=v.mirror?o+cw+t:o+pw+t;
   let q=mid?mid.y-band-t:Q;
   add('cR','court',cx,q,cw,band);add('bath','bath',bx,q,bw,band);add('p','pass',px,q,pw,band);
   add('kit','kit',o,mid?mid.y:B,I,mid?mid.h:kh);
   door('hall','p',75);door('p','kit',75);door('hall','bath',70);if(recDepth){door('bath','cR',70);win('hall','cR',cw-10);}else door('hall','cR',70);win('bath','cR',55);win('kit','cR',cw-10);
   if(mid){let cy=Q;add('c2','court',cx,cy,cw,band);add('p2','pass',v.mirror?o+cw+t:o,cy,I-cw-t,band);add('b1','bed',o,B,I,kh);door('kit','p2',75);door('p2','b1',75);door('p2','c2',70);win('b1','c2',cw-10);win('kit','c2',cw-10);}
 }
 p.notes.push('برنامج مدمج مختار: لا كراج ولا صحيات ضيوف مستقلة؛ '+(recDepth?'استقبال مستقل بباب خارجي ومسار عائلي منفصل. ':'الهول والاستقبال مشتركان كاستثناء لضيق المساحة. ')+(c.beds?'غرفة نوم في الأرضي.':'لا غرفة نوم أرضية؛ في الطوابق العليا يتحول المطبخ إلى غرفة نوم على الجدران نفسها.'));return p;
}
// Forecourt and reception. Outdoor segments meet directly, never run to rear.
let recW=rw+(v.recExtra||0), K=I-recW-t, wide=K>=200, recX=o, kitX=o+recW+t, gW=c.garage?275:0;
if(c.garage&&wide&&K<gW)wide=false;
if(c.garage&&wide&&K-gW>0&&K-gW<MIN_GAP)gW=K;
if(c.garage&&!wide)throw Error('هذا القالب لا يحقق كراجاً بعرض 2.75 م إلى جانب الاستقبال؛ جرّب بدون كراج أو واجهة أوسع.');
let recY=o+v.setback, gy=o, guestW=120, guestH=150, guestRight=wide?K>= (c.garage?gW+t+guestW:guestW+90):K>=guestW, guestX=guestRight?X-guestW:o;
if(c.garage&&wide&&guestRight&&guestX-kitX-gW>0&&guestX-kitX-gW<MIN_GAP)gW=guestX-kitX;
if(!wide&&guestRight&&guestX-kitX>0&&guestX-kitX<MIN_GAP){guestRight=false;guestX=o;}
// WC always separated from car path; external door and window face outdoor space.
if(!guestRight||!wide)recY=Math.max(recY,o+guestH+t+100+t);else if(!c.garage)recY=Math.max(recY,o+160);
let kY=wide?(c.garage?o+v.car+t:Math.max(o+v.kset,guestRight?o+guestH+t+100+t:o+150)):0;
let F=wide?Math.max(recY+rl+(v.extraDepth||0),kY+200):recY+rl+(v.extraDepth||0);
if(wide&&K<200)throw Error('المطبخ أقل من 2 م');
// Keep reception longitudinal; target minimum length, and avoid overly shallow kitchen.
if(F-recY<=recW)F=recY+recW+25;
// Wide frontage: use a shallow transverse kitchen, with paved access behind the car.
if(wide&&K>=600&&c.garage)kY=Math.max(kY,F-450);
if(wide){kY=Math.max(kY,recY+50);F=Math.max(F,kY+200);}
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
// Rear zone: localized courts at room junctions, not continuous side strips.
const M=F+t,cw=v.court||100,band=v.band||180,B=Y-v.bdepth,Q=B-t-band,HE=Q-t,H=HE-M,rx=X-cw;
const minRoom=c.width*c.length>1500000?400:300, minHall=c.width*c.length>1500000?400:300;
if(c.floors!==1)throw Error('هذه النسخة تدعم طابقاً واحداً فقط.');
const goodBed=(w,h,maxW=500)=>w>=minRoom&&h>=minRoom&&w<=maxW&&h<=500&&(c.bedMin?Math.min(w,h)>=c.bedMin:true);
function court(id,x,y,h){add(id,'court',x,y,cw,h);}
function pass(id,x,y,w,h){if(w<90||h<90)throw Error('ممر التوزيع أقل من 90 سم');add(id,'pass',x,y,w,h);}
function bed(id,x,y,w,h,rear=false){if(!goodBed(w,h,rear?Math.max(500,Math.ceil((I-t)/2)):500))throw Error('أبعاد غرفة النوم لا تحقق الحدود');add(id,'bed',x,y,w,h);}
function mainHall(x,y,w,h){if(Math.min(w,h)<minHall)throw Error('الهول أقل من العرض المطلوب');add('hall','hall',x,y,w,h);}
function openLeft(id='cL',pId='p'){door(pId,id,75);}
function openRight(id='cR',pId='p'){door(pId,id,75);}
if(c.beds===1&&I<=500){
 // One court shared by hall, bedroom and bath. Bath and circulation lie in the same short service band.
 mainHall(o,M,I,H);bed('b1',o,B,I,v.bdepth);
 court('cR',rx,Q,band);let bw=100, bx=rx-t-bw;
 add('bath','bath',bx,Q,bw,band);pass('p',o,Q,bx-t-o,band);
 door('hall','p');door('p','b1');door('p','bath',70);door('bath','cR',70,.05);
 win('hall','cR',75);win('b1','cR',75);win('bath','cR',55,.95);
 }else if(c.beds===1&&I>500&&I<=625&&v.sidepass){
 // Alternative for a wider bedroom: access along its side; one compact shared court.
 let pw=Math.max(90,I-t-500),bw=I-pw-t,bx=o+pw+t;
 mainHall(o,M,I,H);bed('b1',bx,B,bw,v.bdepth);pass('p1',o,B,pw,v.bdepth);
 court('cR',rx,Q,band);let bwc=100,bxc=rx-t-bwc;add('bath','bath',bxc,Q,bwc,band);pass('p',o,Q,bxc-t-o,band);
 door('hall','p');door('p','p1',75);door('p1','b1',80,.8);door('p','bath',70);door('bath','cR',70,.05);win('bath','cR',55,.95);win('hall','cR',75);win('b1','cR',75);
}else if(c.beds===1&&I<=750){
 // Rear bedroom + sanitary suite use all rear width. Two short side pockets, each with an actual window and access.
 let bw=Math.min(500,I-cw-2*t-80-10);if(v.bedWidth)bw=Math.min(bw,v.bedWidth);let sx=o+bw+t;
 mainHall(o,M,I,H);bed('b1',o,B,bw,v.bdepth);add('bath','bath',sx,B,X-sx,v.bdepth);
 court('cL',o,Q,band);court('cR',rx,Q,band);pass('p',o+cw+t,Q,I-2*cw-2*t,band);
 door('hall','p');door('p','b1');door('p','bath',70);openLeft();openRight();
 win('hall','cL',75);win('b1','cL',75);win('bath','cR',60);
 // The second pocket is also a useful ventilation source for the hall.
 win('hall','cR',75);
}else if(c.beds===2&&I<650){
 // Narrow lots: longitudinal bedrooms with an actual side circulation route.
 let pw=90,bx=o+pw+t,bw=X-bx, b2=B,b1=Q-t-v.bdepth, q1=b1-t-band, he=q1-t;
 mainHall(o,M,I,he-M);bed('b1',bx,b1,bw,v.bdepth);bed('b2',bx,b2,bw,v.bdepth);
 court('cR',rx,q1,band);let bwc=100,bxc=rx-t-bwc;add('bath','bath',bxc,q1,bwc,band);pass('p',o,q1,bxc-t-o,band);
 pass('p1',o,b1,pw,v.bdepth);court('cR2',rx,Q,band);pass('p2',o,Q,rx-t-o,band);pass('p3',o,B,pw,v.bdepth);
 door('hall','p');door('p','bath',70);door('bath','cR',70,.05);win('bath','cR',55,.95);win('hall','cR',75);win('b1','cR',75);
 door('p','p1',75);door('p1','b1',80);door('p1','p2',75);door('p2','cR2',75);win('b2','cR2',75);door('p2','p3',75);door('p3','b2',80);
}else if(c.beds===2&&I<=1225||c.beds===3&&I>=1025&&I<=1225){
 // Transverse bedroom row with short courts at the two ends of a useful distribution band.
 let w1=Math.floor((I-t)/2);if(I<800)w1=Math.min(w1,I-cw-100-4*t-90);
 let x2=o+w1+t,w2=X-x2;
 bed('b1',o,B,w1,v.bdepth,true);bed('b2',x2,B,w2,v.bdepth,true);
 if(c.beds===3){let w3=Math.min(500,w1), hx=o+w3+t;bed('b3',o,M,w3,H);mainHall(hx,M,X-hx,H);door('hall','b3');}
 else mainHall(o,M,I,H);
 court('cL',o,Q,band);court('cR',rx,Q,band);let bw=100,bx=rx-t-bw,px=o+cw+t;
 add('bath','bath',bx,Q,bw,band);pass('p',px,Q,bx-t-px,band);
 door('hall','p');door('p','cL',75);door('p','bath',70);door('bath','cR',70,.05);win('bath','cR',55,.95);win('hall','cR',75);
 if(c.beds===3)win('b3','cL',75);else win('hall','cL',75);
 win('b1','cL',75);win('b2','cR',75);
 rearDoors(80);
}else throw Error('عدد الغرف أو عرض الأرض خارج القوالب الموضعية الحالية؛ لا يعني ذلك استحالة التصميم المعماري.');
let hall=get('hall');door('kit','hall',80,.5);if(wide)p.notes.push('الاستقبال مستقل بباب خارجي فقط.');
if(v.mirror){for(const r of p.rooms)r.x=W-r.x-r.w;for(const z of p.openings){if(z.axis==='v')z.at=W-z.at-z.gap;else {z.start=W-z.start-z.size;let l=z.lo;z.lo=W-z.hi;z.hi=W-l;}}}
if(wide&&get('kit').h>=get('kit').w)p.notes.push('لم يتحقق اتجاه المطبخ العرضي في هذا البديل؛ راجع أبعاد البديل الآخر.');return p;}
const MIN_GAP=80,GAP_WALLS=new Set(['cross','gx','frontGap']);
function narrowGaps(p){let c=p.config,o=c.outer,W=c.width,L=c.length,out=[];for(let r of p.rooms){if(r.kind!=='front'&&r.kind!=='access'||GAP_WALLS.has(r.id))continue;let w=Math.min(r.x+r.w,W-o)-Math.max(r.x,o),h=Math.min(r.y+r.h,L-o)-Math.max(r.y,o);if(w<=0||h<=0)continue;let m=Math.min(w,h);if(m<MIN_GAP)out.push({id:r.id,kind:r.kind,w,h,min:m});}return out;}
function multipleSanitaryDoors(rooms,openings){
 return rooms.some(r=>['bath','guest'].includes(r.kind)&&openings.filter(z=>z.kind==='door'&&[z.a,z.b].includes(r.id)).length>1);
}
function courtSize(r){return r.w>=80&&r.w<=100&&r.h>=120&&r.h<=300||r.h>=80&&r.h<=100&&r.w>=120&&r.w<=300}
function validate(p){if(p.manualOrthogonal){let M=typeof module!=='undefined'&&module.exports?require('./wall-edit'):root.HouseWallEdit;return M.validateManual(p);}let c=p.config,{width:W,length:L,outer:o,inner:t}=c,{rw,rl}=limits(c),errors=[],checks=[];const test=(ok,msg)=>{checks.push({ok:!!ok,msg});if(!ok)errors.push(msg);};const rs=p.rooms, by=id=>rs.find(r=>r.id===id), kind=k=>rs.filter(r=>r.kind===k), outdoor=r=>['front','access','garage','court'].includes(r.kind);let rec=kind('rec')[0],kit=kind('kit')[0];
if(p.entry186&&!p.level)test(entrances.valid(p),'ارتباط الأبواب وتخصيص عرض المدخل حسب المقترح');else if(p.frontage182&&!p.level)test(frontRules.matches(p),frontRules.description(W));
test(narrowGaps(p).length===0,'أقل مسافة بين الجدار الخارجي من الداخل وأقرب جدار 80 سم');
const cells=rs.some(r=>r.tiles)?rs.flatMap(r=>geo().tiles(r)):rs;
test(rs.every(r=>!r.tiles||geo().connected(r))&&cells.every(r=>[r.x,r.y,r.w,r.h].every(Number.isInteger)&&r.w>0&&r.h>0&&r.x>=0&&r.y>=0&&r.x+r.w<=W&&r.y+r.h<=L),'الأبعاد الصحيحة بالسنتيمتر وحدود الأرض');
test(cells.every((a,i)=>cells.slice(i+1).every(b=>!overlap(a.x,end(a,'x'),b.x,end(b,'x'))||!overlap(a.y,end(a,'y'),b.y,end(b,'y')))),'عدم تداخل الفراغات');
test((!rec&&(c.compact||c.omitted?.includes('rec')))||rec&&(c.compact&&W*L<=1500000?rec.w>=300&&rec.h>=300:rec.w>=rw&&rec.h>=rl&&(rec.h>rec.w||p.entry186?.distribution)),p.entry186?.distribution?'أبعاد الاستقبال بعد ضم المدخل':'الاستقبال طولي وبالأبعاد الدنيا');test((!kit&&c.omitted?.includes('kit'))||kit&&Math.min(kit.w,kit.h)>=200,'المطبخ بعرض صافٍ لا يقل عن مترين');
test(kind('bed').every(r=>!r.tiles||geo().area(r)===r.w*r.h),'غرف النوم مربعة أو مستطيلة دون اقتطاع');
// The rear pair shares the plot width. Keep the bedroom depth limit.
const rearPair=r=>c.beds>=2&&['b1','b2'].includes(r.id)&&end(r,'y')===L-o&&
 r.w<=Math.ceil((W-2*o-t)/2)&&opener(r);
const opener=r=>p.openings.some(z=>z.kind==='door'&&z.axis==='h'&&[z.a,z.b].includes(r.id)&&[z.a,z.b].includes('p'));
test(kind('bed').length===c.beds&&kind('bed').every(r=>Math.min(r.w,r.h)>=(W*L>1500000?400:300)&&Math.min(r.w,r.h)<=(W*L>1500000?500:400)&&(Math.max(r.w,r.h)<=500||rearPair(r)&&r.h<=500)),'عدد غرف النوم وأبعادها');test(W*L<=1500000||rs.filter(r=>['rec','bed','hall'].includes(r.kind)).every(r=>Math.min(r.w,r.h)>=400),'للأراضي الأكبر من 150 م² عرض الغرف والهول لا يقل عن 4 م');test(!rs.some(r=>r.kind==='dining'||r.kind==='living'||/معيش[ةه]|طعام/.test(r.name||'')),'لا غرف معيشة أو طعام مستقلة');test(kind('bath').length===(c.omitted?.includes('bath')?0:1)&&kind('guest').length===((c.compact||c.omitted?.includes('guest'))?0:1),'مجمع صحي داخلي واحد وصحيات ضيوف واحدة');
test(kind('court').every(r=>courtSize(r)&&r.y>o&&(r.x===o||end(r,'x')===W-o||
 p.small185&&end(r,'y')===L-o&&by('b1')&&edge(by('b1'),r,t)&&
 (edge(by('hall'),r,t)||kit&&edge(kit,r,t))||
 p.frontage182&&end(r,'y')===L-o&&by('hall')&&edge(by('hall'),r,t)&&
 (r.id==='cL'&&by('b1')&&edge(by('b1'),r,t)||r.id==='cR'&&kit&&edge(kit,r,t)))),
 'المناور على حدود الأرض بعرض 80–100 سم وطول 1.20–3.00 م');
test(kind('court').every((a,i)=>kind('court').slice(i+1).every(b=>!(a.x===o&&b.x===o||end(a,'x')===W-o&&end(b,'x')===W-o)||Math.max(a.y,b.y)-Math.min(end(a,'y'),end(b,'y'))>Math.max(o,t))),'عدم تجزئة منور طويل إلى شرائط جانبية متلاصقة');
test(!rs.some(r=>outdoor(r)&&r.kind!=='court'&&end(r,'y')>=L-o),'لا فناء خلفي');
test(!c.garage||kind('garage').some(r=>r.w>=275&&r.h>=500&&kit&&overlap(r.x,end(r,'x'),kit.x,end(kit,'x'))>=275),'الكراج في جهة المطبخ بأبعاد مناسبة');
let op=p.openings;
test(kind('guest').every(r=>op.filter(z=>z.kind==='door'&&[z.a,z.b].includes(r.id)).length===1),'لصحيات الضيوف باب واحد');
test(kind('bath').every(r=>{const doors=op.filter(z=>z.kind==='door'&&[z.a,z.b].includes(r.id));return doors.length===1&&!outdoor(by(doors[0].a===r.id?doors[0].b:doors[0].a))}),'للصحيات الداخلية باب داخلي واحد');
test(op.every(z=>{let a=by(z.a),b=by(z.b);if(!a||!b)return false;let e=a.tiles||b.tiles?surfaces(a,b,z.gap).find(e=>e.axis===z.axis&&e.at===z.at&&e.lo<=z.start&&e.hi>=z.start+z.size):edge(a,b,z.gap);return e&&e.axis===z.axis&&e.at===z.at&&z.start>=e.lo&&z.start+z.size<=e.hi&&[o,t].includes(z.gap);})&&op.every((a,i)=>op.slice(i+1).every(b=>a.axis!==b.axis||a.at!==b.at||!overlap(a.start,a.start+a.size,b.start,b.start+b.size))),'الفتحات على جدران مشتركة ودون تداخل');
if(rec){let others=rs.filter(r=>['hall','kit','bed'].includes(r.kind));test(others.length>0&&others.every(r=>r.y-rec.y>=50),'تقدم الاستقبال 50 سم على الأقل عن بقية الكتلة السكنية');let links=op.filter(z=>z.a===rec.id||z.b===rec.id),exteriorLink=z=>{let r=by(z.a===rec.id?z.b:z.a);return r&&outdoor(r)&&r.kind!=='court'&&r.y<rec.y;};test(links.filter(z=>z.kind==='door').length===1&&links.filter(z=>z.kind==='door').every(z=>p.entry186?.target?[z.a,z.b].includes('foyer186'):exteriorLink(z))&&links.some(z=>z.kind==='window'&&exteriorLink(z)),p.entry186?.target?'الاستقبال بباب مستقل من الكيليدور وشباك أمامي':'الاستقبال مستقل بباب خارجي فقط وشباك أمامي');}
let indoor=rs.filter(r=>!outdoor(r));test(indoor.filter(r=>r.kind!=='pass').every(r=>op.some(z=>(z.kind==='window'||z.courtGlazed183)&&(z.a===r.id&&outdoor(by(z.b))||z.b===r.id&&outdoor(by(z.a))))),'لكل فراغ مغلق نافذة أو باب منور مزجّج قابل للفتح');
// Reachability graph: outdoor spaces with shared open edges, doors only; no bedrooms or reception as transit for family.
function reach(starts,blocked=[]){let seen=new Set(starts),q=[...starts];while(q.length){let id=q.shift(),a=by(id);if(!a||blocked.includes(a.kind))continue;for(const b of rs){if(seen.has(b.id))continue;let linked=op.some(z=>z.kind==='door'&&((z.a===id&&z.b===b.id)||(z.b===id&&z.a===b.id)));if(!linked&&outdoor(a)&&outdoor(b)&&a.kind!=='court'&&b.kind!=='court'){let e=edge(a,b,0);linked=!!e&&e.hi-e.lo>=75;}if(linked){seen.add(b.id);q.push(b.id);}}}return seen;}
let street=rs.filter(r=>outdoor(r)&&r.kind!=='court'&&r.y===0&&r.w>=75).map(r=>r.id), reached=reach(street,c.compact?['bed','guest']:['bed','rec','guest']);test(rs.every(r=>reached.has(r.id)||r.kind==='front'&&(r.h<=o||r.w<75)||r.kind==='access'&&r.w<75),'الوصول إلى جميع الغرف والمناور دون عبور غرفة نوم أو الاستقبال');
// Court access can also be through reception (guest side service), but not bedroom. Family still needs court access; separate exception rejected.
let family=reach(kit?[kit.id]:kind('hall').map(r=>r.id),['bed','rec','guest']);test(indoor.filter(r=>!['rec','guest'].includes(r.kind)).every(r=>family.has(r.id)),'وصول العائلة إلى الغرف من المطبخ');
test(kind('court').every(r=>op.some(z=>z.kind==='door'&&(z.a===r.id||z.b===r.id))),'لكل منور باب وصول');test(kind('court').every(r=>op.some(z=>z.kind==='window'&&(z.a===r.id||z.b===r.id))),'كل منور يخدم نافذة حقيقية');
// Orthogonal cell ledger: uncovered residual must be a wall-sized strip in at least one direction, excluding boundary strips.
let xs=[...new Set([0,W,...cells.flatMap(r=>[r.x,r.x+r.w])])].sort((a,b)=>a-b),ys=[...new Set([0,L,...cells.flatMap(r=>[r.y,r.y+r.h])])].sort((a,b)=>a-b);let wall=0,space=0,big=[];for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){let x=xs[i-1],y=ys[j-1],w=xs[i]-x,h=ys[j]-y,cover=cells.some(r=>r.x<=x&&r.y<=y&&end(r,'x')>=x+w&&end(r,'y')>=y+h);if(cover)space+=w*h;else{wall+=w*h;if(w>Math.max(o,t)&&h>Math.max(o,t))big.push({x,y,w,h});}}
test(big.length===0,'لا توجد مساحات متبقية عريضة غير مصنفة');test(space+wall===W*L&&space===cells.reduce((a,r)=>a+r.w*r.h,0),'ميزان المساحات يطابق مساحة الأرض تماماً');return {ok:!errors.length,errors,checks,space,wall,unassigned:big};}
function generateSingle(raw){let c=normalize(raw),bad=[];if(![c.width,c.length,c.outer,c.inner,c.floors,c.beds].every(Number.isInteger)||c.width<350||c.length<700||c.width>3000||c.length>5000||c.outer<10||c.inner<10||c.outer>60||c.inner>60||c.beds<0||c.beds>8)return {plans:[],errors:['تحقق من الأبعاد الصحيحة بالسنتيمتر وعدد الغرف وسمك الجدران (10–60 سم).']};if(c.width<=750&&c.beds>2)return {plans:[],errors:['الواجهة حتى 7.5 م تسمح بغرفة أو غرفتين فقط وفق القواعد المعتمدة.']};if(c.floors!==1)return {plans:[],errors:['توليد الطوابق المتعددة والدرج غير منفذ في هذا الإصدار؛ اختر طابقاً واحداً.']};if(frontRules.mode(c.width))return frontRules.pool(c,make,validate);
if(!c._skip185&&variants.small(c)){
 const options=variants.pool(c,make,validate,frontRules);
 if(options.length)return {plans:c._pool?options:options.slice(0,5),errors:[]}
}
if(c.width>=750&&c.length>=1000&&c.beds===1&&!c.garage&&(c.length<=1900||c.width>800)){let plans=[];let cfg={...c,compact:false,omitted:[...new Set([...(c.omitted||[]),...(c.compact?['guest']:[])])]};for(let rw of [400,425,450,475,350,375,500,300,325])for(let recY of [175,225,275,325])for(let bh of [350,375,400,425,450])for(let band of [150,175,200,225])for(let sh of [180,200,220]){let F=c.length-c.outer-bh-c.inner-band-c.inner;try{let p=make(cfg,{id:`short-wide-${rw}-${recY}-${bh}-${band}-${sh}`,shortWide:true,rw,recY,bh,F,sh});p.validation=validate(p);if(p.validation.ok&&(!c.bedMin||p.rooms.filter(r=>r.kind==='bed').every(r=>Math.min(r.w,r.h)>=c.bedMin)))plans.push(p);}catch{}}if(plans.length){plans.sort((a,b)=>{let score=p=>Math.abs(p.rooms.find(r=>r.kind==='rec').h-500)+Math.abs(p.rooms.find(r=>r.kind==='hall').h-400)+Math.abs(p.rooms.find(r=>r.kind==='kit').h-325)+Math.abs(p.rooms.find(r=>r.kind==='bath').w-220);return score(a)-score(b);});return {plans:c._pool?plans.slice(0,150):plans.slice(0,5),errors:[]};} }
if(c.compact&&c.beds===1&&!c.garage&&c.width>=625&&c.width<=850){let plans=[];for(let rw of [limits(c).rw,limits(c).rw+25,limits(c).rw+50])for(let recY of [75,100,125,175,225])for(let bh of [325,350,375,400,425,450])for(let band of [150,180,200]){try{let p=make(c,{id:`short-band-${rw}-${recY}-${bh}-${band}`,shortBand:true,rw,recY,bh,band});p.validation=validate(p);if(p.validation.ok&&(!c.bedMin||p.rooms.filter(r=>r.kind==='bed').every(r=>Math.min(r.w,r.h)>=c.bedMin)))plans.push(p);}catch{}}if(plans.length){plans.sort((a,b)=>Math.abs(a.rooms.find(r=>r.kind==='hall').h-400)-Math.abs(b.rooms.find(r=>r.kind==='hall').h-400));return {plans:c._pool?plans.slice(0,150):plans.slice(0,5),errors:[]};}}
if(c.compact||c.beds===0){if(c.beds>1||c.garage)return {plans:[],errors:['النمط المدمج يدعم صفر أو غرفة نوم أرضية واحدة وبدون كراج.']};c.compact=true;let plans=[],seen=new Set();for(let setback of [50,60,75,90,100,105,110,120,150])for(let band of [150,160,180,200,210])for(let kdepth of [300,325,350,375,400,425,450,475,500])for(let court of [80,90,100])for(let mirror of [false,true])for(let recDepth of (c.length>=1200&&c.width-2*c.outer>=425&&c.width*c.length<=1500000?[0,400,425,450,475,500,525]:[0])){try{let p=make(c,{id:`compact-${setback}-${band}-${kdepth}-${court}-${mirror}-${recDepth}`,setback,band,kdepth,court,mirror,recDepth});p.validation=validate(p);if(p.validation.ok){let key=JSON.stringify(p.rooms.map(r=>[r.kind,r.x,r.y,r.w,r.h]));if(!seen.has(key)){seen.add(key);plans.push(p);}}}catch{}}plans.sort((a,b)=>Number(b.rooms.some(r=>r.kind==='rec'))-Number(a.rooms.some(r=>r.kind==='rec'))||(()=>{let score=p=>Math.abs(p.rooms.find(r=>r.kind==='kit').h-325)*2+Math.abs(p.rooms.find(r=>r.kind==='hall').h-400)+Math.abs(p.rooms.find(r=>r.kind==='bath').h-180)-(p.rooms.some(r=>r.kind==='rec')?100:0);return score(a)-score(b);})());if(!c._pool&&plans.some(p=>p.rooms.some(r=>r.kind==='rec')))plans=plans.filter(p=>p.rooms.some(r=>r.kind==='rec'));return {plans:c._pool?plans.slice(0,500):plans.slice(0,5),errors:plans.length?[]:['لم يجد النمط المدمج مساحة كافية للخدمات والمنور والفتحات.']};}let plans=[],seen=new Set();for(let mirror of [false])for(let setback of [175,225,275,325,375,425])for(let car of [500,525,550,575])for(let bdepth of (c.width*c.length>1500000?[400,425,450,475,500]:[350,375,400,325]))for(let kdepth of [250,300,350])for(let extraDepth of [0,75,150,225,300])for(let band of [180,210])for(let sidepass of (c.beds===1&&c.width-2*c.outer>500&&c.width-2*c.outer<=625?[false,true]:[false])){let v={id:`${mirror?'B':'A'}-${setback}-${car}-${bdepth}-${kdepth}-${extraDepth}-${band}-${sidepass}`,mirror,setback,car,bdepth,kdepth,extraDepth,band,sidepass,kset:250,court:100,recExtra:Math.max(0,Math.round(c.recExtra||0)),};try{let p=make(c,v);p.validation=validate(p);if(p.validation.ok&&(!c.bedMin||p.rooms.filter(r=>r.kind==='bed').every(r=>Math.min(r.w,r.h)>=c.bedMin))){let key=JSON.stringify(p.rooms.map(r=>[r.kind,r.x,r.y,r.w,r.h]));if(!seen.has(key)){seen.add(key);plans.push(p);}}else bad.push(...p.validation.errors);}catch(e){bad.push(e.message);}}function score(p){let r=k=>p.rooms.find(x=>x.kind===k), court=p.rooms.filter(x=>x.kind==='court');let hall=r('hall'),rec=r('rec'),kit=r('kit');return court.reduce((s,x)=>s+x.w*x.h/100,0)*1.5+p.rooms.filter(x=>x.kind==='pass').reduce((s,x)=>s+x.w*x.h/10000,0)*3+Math.max(0,hall.h-650)*1.5+Math.max(0,rec.h-limits(c).rl-125)*1.2+Math.max(0,kit.h-400)*1.5+(kit.w>=200&&kit.x!==c.outer?Math.max(0,kit.h-kit.w+10)*8:0)+Math.abs(hall.w*hall.h/10000-25)*2+Math.abs(r('rec').y-350)*1.0;};plans.sort((a,b)=>score(a)-score(b));let out=[];if(plans.length){out.push(plans[0]);const dist=(a,b)=>a.rooms.reduce((sum,r)=>{let t=b.rooms.find(x=>x.id===r.id);return sum+(t?Math.abs(r.x-t.x)+Math.abs(r.y-t.y)+Math.abs(r.w-t.w)+Math.abs(r.h-t.h):200);},0);let pool=plans.slice(1,150);while(out.length<5&&pool.length){let best=0,bestV=-Infinity;for(let i=0;i<pool.length;i++){let v=Math.min(...out.map(p=>dist(p,pool[i])))-0.025*(score(pool[i])-score(plans[0]));if(v>bestV){bestV=v;best=i;}}out.push(pool.splice(best,1)[0]);}}return {plans:c._pool?plans.slice(0,150):out,errors:out.length?[]:[...new Set(bad)].slice(0,12)};}
function generateBase(raw){let n=+(raw.floors??1);if(n===1){let r=generateSingle(raw);let F=typeof module!=='undefined'&&module.exports?require('./floors.js'):root.HouseFloors;r.plans.forEach(F.annotate);let V=typeof module!=="undefined"&&module.exports?require("./vertical"):root.HouseVertical;if(V)r.plans.forEach(V.annotateSanitary);return r;}if(![2,3].includes(n))return {plans:[],errors:['عدد الطوابق من 1 إلى 3.']};let F=typeof module!=='undefined'&&module.exports?require('./floors.js'):root.HouseFloors;let result=generateSingle({...raw,floors:1,_pool:true,_storeys:n}),plans=[];function attach(candidates){for(let p of candidates){delete p.config._pool;delete p.config._storeys;delete p.config._skip185;let q=F.attach(p,n);if(q){let hasRec=q.rooms.some(r=>r.kind==='rec');if(!q.small185&&plans.length&&plans[0].rooms.some(r=>r.kind==='rec')&&!hasRec)break;plans.push(q);}if(plans.length===5)break;}}
 attach(result.plans);
 if(!plans.length&&result.plans[0]?.small185)attach(generateSingle({...raw,floors:1,_pool:true,_skip185:true}).plans);
 const first=result.plans[0];
 if(!plans.length&&first?.frontage182&&first.config.beds===1&&!first.distribution184)
  attach(frontRules.pool({...first.config,_pool:true},make,validate,true).plans);
 if(!first&&!plans.length&&result.errors.length)return {plans,errors:result.errors};
 return {plans,errors:plans.length?[]:[...result.errors,'لم يجد المحرك درجاً من النوع المحدد في الهول مع مسار وصول وطابق علوي متصل؛ جرّب نوعاً آخر أو الوضع التلقائي أو تقليل عدد الغرف.']};}
function alternatives(plans,side){
 if(!plans.length||plans[0].small185)return plans;
 const node=typeof module!=='undefined'&&module.exports;
 return variants.diversify(plans,{G:geo(),F:node?require('./floors'):root.HouseFloors,
  V:node?require('./vertical'):root.HouseVertical,front:frontRules,validate,side});
}
function generate(raw){
 const result=generateBase(raw);
 result.plans=alternatives(result.plans);
 return result;
}
const api={entrances,variants,alternatives,candidate166:make,multipleSanitaryDoors,courtSize,generate,frontage:frontRules,validate,defaults,limits,normalize,narrowGaps,MIN_GAP};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HouseEngine=api;})(globalThis);

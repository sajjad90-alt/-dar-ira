/* Plan alternatives on the same integer grid as the editor and floor generator. */
(function(root){
'use strict';
const small=c=>!c.garage&&c.beds===1&&c.width>=750&&c.width<1100&&
 c.length>=930&&c.length<=1450&&c.width*c.length<=1500000&&!c.omitted?.length;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,Math.round(x)));
const titles={
 foyer:'استقبال ومطبخ أماميان • مدخل عائلي مستقل يوصل للهول الخلفي',
 sharedOpen:'هول مشترك يمتد إلى أبواب الغرفة والمطبخ بين المنورين',
 shared:'هول واستقبال مشترك في الأمام • مطبخ وغرفة خلف الممر العرضي',
 cross:'الهول خلف الاستقبال • غرفة النوم خلف المطبخ • الدخول من المطبخ',
 cook:'درج بمحاذاة جدار المطبخ • هول خلفي مفتوح على باب الغرفة',
 direct:'مدخل من المطبخ إلى الهول الخلفي • الغرفة خلف الاستقبال',
 sharedDirect:'هول واستقبال مشترك • أبواب الغرفة والمطبخ والصحيات على الهول مباشرة',
 crossEntry:'مدخل مستقل • الهول خلف الاستقبال والغرفة خلف المطبخ'
};
function build({c,v,p,add,door,win,G,frontRules}){
 const {width:W,length:L,inner:t,outer:o}=c,X=W-o,Y=L-o,I=W-2*o;
 const id=p.small185=v.small185,shared=id==='sharedDirect',foyer=id==='foyer'||id==='crossEntry',
       reverse=id==='cross'||id==='crossEntry',cook=id==='cook',guest=!c.compact;
 const j=v.index,service=clamp(I*.145,120,150),clear=I-2*t-service;
 const bedW=clamp(shared?clear/2:350+j*10,300,Math.min(400,clear-225,
   reverse?Math.floor((I-2*t-100)/2):400));
 if(bedW<300)throw Error('عرض الغرفة غير كافٍ');
 const mx=o+bedW+t,hx=mx+service+t;
 // The back lightwell serves a full rectangular bedroom and the wet room.
 // Keep it accessible from the family side with one door to the bathroom.
 function rear(M){
  const depth=Math.min(100,Y-M-(shared?140+t:115+2*t+140));
  if(depth<80)throw Error('النزال لا يتسع للمنور');
  const wy=Y-depth,by=shared?M:Math.max(M+115+t,wy-t-205);
  const first=p.rooms.length,start=p.openings.length;
  add('b1','bed',o,M,bedW,Y-M);
  if(shared)add('kit','kit',hx,M,X-hx,Y-M);
  else{
   const hall=add('hall','hall',hx,M,X-hx,Y-M);
   G.add(hall,{x:mx,y:M,w:hx-mx,h:by-t-M});
   door('hall','b1',85);
  }
  add('bath','bath',mx,by,service,wy-t-by);
  add('cL','court',mx,wy,service,depth);
  win('b1','cL',depth-10);win('bath','cL',65);
  door(shared?'kit':'hall','cL',Math.min(75,depth-10));
  p.openings.at(-1).courtGlazed183=true;
  if(!shared)door('hall','bath',80);
  if(reverse)frontRules.reflect({config:c,rooms:p.rooms.slice(first),openings:p.openings.slice(start)});
 }
 function yard(x,y,name){
  const w=X-x-(guest?120+o:0);
  add(name,'front',x,0,w,y-o);
  if(guest){
   const gh=Math.min(y-2*o,170);
   add('guest','guest',X-120,o,120,gh);
   if(y-2*o-gh>o)add('fg','front',X-120-o,gh+2*o,120+o,y-3*o-gh);
   door('guest',name,70);win('guest',name,40,.9);
  }
  return w;
 }
 if(shared){
  const front=Math.max(2*o+(guest?150:80),Y-850),M=Y-clamp(L*.385+j*10,315,445);
  const lane=yard(o,front,'f1');
  add('hall','hall',o,front,I,M-t-front).name='هول واستقبال مشترك';
  door('hall','f1',95);win('hall','f1',Math.min(240,lane-120),.65);
  rear(M);
  door('hall','b1',85,.9);door('hall','bath',80);door('hall','kit',90,.1);
 }else{
  const rw=clamp(350-j*10,300,Math.min(390,foyer?clear-225:I-t-270,
   reverse?I-2*t-bedW-100:390));
  const rx=o+rw+t,kx=foyer?rx+service+t:rx;
  const recY=Math.max(2*o+80,Y-t-475-495),ky=Math.max(recY+50,guest?2*o+150:0);
  const recDepth=c.compact?clamp(Y-t-recY-385,350,400):400;
  const F=Math.max(recY+recDepth,ky+(cook?clamp(Y-t-385-ky,320,370):240),Y-t-475),M=F+t;
  if(rw<300||Y-M<300)throw Error('مساحة غير كافية لغرفة مستقلة');
  add('f1','front',o,0,rw+t,recY-o);
  add('rec','rec',o,recY,rw,F-recY);
  door('rec','f1',90,.9);win('rec','f1',Math.min(190,rw-115),.25);
  const lane=yard(kx,ky,'fr');
  add('kit','kit',kx,ky,X-kx,F-ky);
  if(foyer){
   add('family182','access',rx,0,service,ky-o).name='مسار المدخل';
   add('cross','access',rx+service,0,t,ky-o);
   add('entry','pass',rx,ky,service,F-ky).name='مدخل العائلة';
   door('entry','family182',90);door('entry','kit',85,.85);
  }else door('kit','fr',90,.1);
  win('kit','fr',Math.min(180,lane-(foyer?20:115)),cook?.08:.5);
  rear(M);
  if(foyer)door('hall','entry',90,.1);else door('kit','hall',90,.1);
  if(cook)p.stairHost185='kit';
 }
 if(v.mirror)frontRules.reflect(p);
 return p;
}
function pool(c,make,validate,frontRules){
 const upper=c._storeys>1,old=c.compact&&!upper,mirror=c.side185==='right',plans=[];
 const types=[...(old?['shared','foyer']:['foyer','shared']),'cross',upper?'cook':'direct','sharedDirect','crossEntry','direct','sharedOpen'];
 for(const id of new Set(types)){
  const band=id==='shared'||id==='sharedOpen';
  if(!c.compact&&band)continue;
  for(let j=0;j<3;j++){
   const config={...c};
   if(id==='sharedDirect'&&!c.compact)config.omitted=['rec'];
   const v={id:'small-'+id+'-'+j+(mirror?'-r':''),mirror,small185:id,index:j};
   if(band){
    delete v.small185;
    Object.assign(v,{setback:Math.max(2*c.outer+55,c.length-1160),band:150,court:90,
       kdepth:clamp(c.length*.325+10*j,300,430),recDepth:0,mirror:false});
   }
   try{
    const p=make(config,v);
    if(band){
     p.small185=id;
     if(id==='sharedOpen'){
      const G=typeof module!=='undefined'&&module.exports?require('./orthogonal'):root.HouseOrthogonal;
      if(!joinPassage(p,G)||!alignOpenings(p,G))continue;
     }
     if(mirror)frontRules.reflect(p);
    }
    p.validation=validate(p);
    if(!p.validation.ok)continue;
    p.notes.push(titles[id]);plans.push(p);break;
   }catch(e){if(e.name!=='Error')throw e}
  }
 }
 return plans;
}
const room=(p,id)=>p.rooms.find(r=>r.id===id);
const touches=(z,id)=>z.a===id||z.b===id;
const endX=r=>r.x+r.w, endY=r=>r.y+r.h;
const left=(p,r)=>r.x*2+r.w<p.config.width;
const connected=(p,a,b)=>p.openings.some(z=>z.kind==='door'&&touches(z,a)&&touches(z,b));
function describe(p){
 if(titles[p.small185])return titles[p.small185];
 const h=room(p,'hall'),rec=room(p,'rec'),b=room(p,'b3')||room(p,'b1'),bath=room(p,'bath'),s=p.stair;
 if(!h)return '';
 const where=r=>left(p,r)?'يساراً':'يميناً',parts=[];
 if(rec)parts.push('الاستقبال '+where(rec));else if(h)parts.push('هول مشترك');
 if(b&&room(p,'b3'))parts.push('الغرفة الثالثة '+where(b));
 else if(b&&!room(p,'b2')&&b.w<p.config.width*.83)parts.push('غرفة النوم '+where(b));
 if(bath)parts.push('الصحيات '+where(bath)+(room(p,'cK')?(connected(p,'kit','cK')?' بجوار المطبخ':' بجوار الاستقبال'):connected(p,'hall','bath')?' من الهول':' من الممر'));
 if(s)parts.push('درج '+({u:'بقلبتين',l:'بزاوية',straight:'مستقيم',spiral:'منحني'}[s.type]||'')+' '+(s.x*2+s.w<h.x*2+h.w?'يسار الهول':'يمين الهول'));
 return parts.join(' • ');
}
// Compare actual circulation, wet-room and bedroom relationships first. Measured
// displacements only break ties between plans with the same spatial program.
function features(p){
 const W=p.config.width,L=p.config.length,h=room(p,'hall'),s=p.stair;
 const zone=r=>!r?'':r.w>W*.76?'span':r.x*2+r.w<W*.83?'left':r.x*2+r.w>W*1.17?'right':'mid';
 const wet=room(p,'bath'),a=room(p,'b3')||(!room(p,'b2')&&room(p,'b1'));
 const ids=['rec','kit','entry','hall','bath','b1','b2','b3','guest','p','cL','cR'];
 const doors=p.openings.filter(z=>z.kind==='door').map(z=>[z.a,z.b].sort().join('/')).sort().join('|');
 const tags=[doors,zone(a),zone(wet),wet&&h&&wet.y<endY(h),zone(room(p,'rec')),zone(room(p,'kit')),
  zone(room(p,'guest')),!!room(p,'p'),!!room(p,'p1'),p.small185||'',s?.host,s?.type,s?.axis,
  s&&h&&s.x*2+s.w<h.x*2+h.w,s&&h&&s.y*2+s.h<h.y*2+h.h];
 const coords=ids.flatMap(id=>{const r=room(p,id);return r?[r.x/W,r.y/L,r.w/W,r.h/L]:[0,0,0,0]});
 return {tags,coords};
}
function distance(a,b){
 const weights=[6,7,5,4,3,2,1,6,5,8,6,3,2,2,1];
 const change=a.tags.reduce((n,x,i)=>x!==b.tags[i]?n+weights[i]:n,0);
 const shift=a.coords.reduce((n,x,i)=>n+Math.abs(x-b.coords[i]),0);
 return change+Math.min(1.8,shift*.55);
}
function pick(plans,n=5){
 const queue=plans.map(p=>({p,f:features(p)})),out=[];
 while(queue.length&&out.length<n){
  let best=0,score=-1;
  if(out.length)for(let i=0;i<queue.length;i++){
   const min=Math.min(...out.map(q=>distance(q.f,queue[i].f)));
   if(min>score){best=i;score=min}
  }
  if(out.length&&score===0)break;
  out.push(queue.splice(best,1)[0]);
 }
 return out.map(q=>q.p);
}
// Move only a bank of rooms. Remap each opening spanning the old cut onto
// a real common wall. Refuse the alternative if the door would disappear.
function flipAfter(q,y,G,front){
 const rear=q.rooms.filter(r=>r.y>=y),ids=new Set(rear.map(r=>r.id));
 if(!rear.length||q.rooms.some(r=>r.y<y&&endY(r)>y))return false;
 front.reflect({config:q.config,rooms:rear,openings:q.openings.filter(z=>ids.has(z.a)&&ids.has(z.b))});
 for(const z of q.openings){
  if(ids.has(z.a)===ids.has(z.b))continue;
  const e=G.wallEdge(room(q,z.a),room(q,z.b),z.axis,z.gap).find(e=>e.at===z.at&&e.hi-e.lo>=z.size+10);
  if(!e)return false;
  Object.assign(z,e);z.start=clamp(z.start,e.lo+5,e.hi-z.size-5);
 }
 return true;
}
function joinPassage(q,G){
 const h=room(q,'hall'),r=room(q,'p'),t=q.config.inner;
 if(!h||!r||!connected(q,'hall','p')||h.tiles||r.tiles||endY(h)+t!==r.y||r.x<h.x||endX(r)>endX(h))return false;
 G.add(h,{x:r.x,y:r.y-t,w:r.w,h:r.h+t});
 q.rooms=q.rooms.filter(a=>a!==r);
 q.openings=q.openings.filter(z=>!(touches(z,'p')&&touches(z,'hall')));
 for(const z of q.openings)for(const k of ['a','b'])if(z[k]==='p')z[k]='hall';
 return true;
}
// Trade a bathroom in the distribution strip for one at the corner of
// the hall, above the same well. The two bedroom doors stay on the strip.
function wetCorner(q,G){
 const h=room(q,'hall'),r=room(q,'p'),b=room(q,'bath'),k=room(q,'kit'),t=q.config.inner;
 if(!h||!r||!b||!k||h.tiles||r.tiles||!room(q,'b2')||room(q,'b4'))return false;
 const well=q.rooms.find(w=>w.kind==='court'&&q.openings.some(z=>touches(z,w.id)&&touches(z,b.id)));
 if(!well||well.y!==r.y)return false;
 const right=well.x>r.x;
 const link=(a,b,kind,size,axis,glazed=false)=>{
  const e=G.wallEdge(a,b,axis,t).find(e=>e.hi-e.lo>=size+10);
  if(!e)return false;
  q.openings.push({...e,a:a.id,b:b.id,kind,size,start:e.lo+Math.floor((e.hi-e.lo-size)/2),...(glazed?{courtGlazed183:true}:{})});return true;
 };
 q.openings=q.openings.filter(z=>!touches(z,b.id)&&!(z.kind==='door'&&touches(z,well.id)));
 if(b.y===r.y){
  const w=155,depth=165;
  if(endY(h)+t!==r.y||h.w-w-t<Math.min(400,h.w*.66)||h.h<depth+t+150||
    (right?endX(h)!==endX(well):h.x!==well.x))return false;
  if(!right)r.x=b.x;
  r.w+=b.w+t;
  Object.assign(b,{x:right?endX(well)-w:well.x,y:r.y-t-depth,w,h:depth});
  G.remove(h,{x:right?b.x-t:b.x,y:b.y-t,w:w+t,h:depth+t});
  return link(h,b,'door',80,'v')&&link(b,well,'window',65,'h')&&link(r,well,'door',75,'v');
 }
 if(b.x!==k.x||b.w!==k.w||endY(b)+t!==well.y||endY(k)+t!==b.y)return false;
 k.h+=b.h+t;
 const w=155;
 r.w-=w+t;if(!right)r.x+=w+t;
 Object.assign(b,{x:right?well.x-t-w:endX(well)+t,y:r.y,w,h:r.h});
 return link(r,b,'door',75,'v')&&link(b,well,'window',65,'v')&&link(k,well,'door',75,'h');
}
// Move the wet room up against the kitchen and give it a separate, accessible
// lightwell there. The former opening from the hall to the rear well remains.
function kitchenCore(q,G,fromHall=false){
 const h=room(q,'hall'),r=room(q,'p'),b=room(q,'bath'),k=room(q,'kit'),t=q.config.inner;
 if(!room(q,'entry')||!room(q,'b2')||!h||h.tiles||!b||b.y!==r.y||r.tiles||h.y!==endY(k)+t)return false;
 const right=endX(k)===endX(h),d=150,bw=145,w=100;
 if(!right&&k.x!==h.x||h.w-bw-w-2*t<310||h.h<d+t+230||k.w<w+bw+t)return false;
 const well={id:'cK',kind:'court',name:'منور',x:right?endX(k)-w:k.x,y:h.y,w,h:d};
 q.rooms.push(well);
 if(!right)r.x=b.x;
 r.w+=b.w+t;
 Object.assign(b,{x:right?well.x-t-bw:endX(well)+t,y:h.y,w:bw,h:d});
 G.remove(h,{x:right?b.x-t:h.x,y:h.y,w:w+bw+2*t,h:d+t});
 q.openings=q.openings.filter(z=>!touches(z,b.id));
 for(const [a,dest,kind,size,axis] of [[fromHall?h:k,well,'door',75,'h'],[b,well,'window',65,'v'],[h,b,'door',80,'v']]){
  const e=G.wallEdge(a,dest,axis,t)[0];if(!e||e.hi-e.lo<size+10)return false;
  q.openings.push({...e,a:a.id,b:dest.id,kind,size,start:e.lo+Math.floor((e.hi-e.lo-size)/2)});
 }
 return true;
}
// With a front hall, the room and service bays can change sides independently
// of the street. Keep both front doors, the garage and all front windows.
function swapBays(q,G){
 const k=room(q,'kit'),rec=room(q,'rec'),b=room(q,'bath'),bed=room(q,'b3'),h=room(q,'hall'),r=room(q,'p'),t=q.config.inner;
 if(q.frontage182!=='hall'||!bed||!b||room(q,'b4')||b.x!==k.x||b.w!==k.w||
    !r||!h||h.tiles||bed.x!==rec.x||endY(k)+t!==b.y||endY(b)!==endY(bed)||
    k.w>500||bed.y-k.y-t<235)return false;
 // Borrow width only when the front hall remains at least four metres clear.
 const diff=Math.max(0,400-k.w);
 if(diff){
  if(h.w-diff<400)return false;
  const sign=k.x>h.x?-1:1;
  if(sign<0)k.x-=diff;else h.x+=diff;
  h.w-=diff;k.w+=diff;
  for(const z of q.openings)if(touches(z,k.id)&&touches(z,h.id)&&z.axis==='v')z.at+=sign*diff;
 }
 const y=bed.y;
 k.h=y-t-k.y;rec.h+=bed.h-b.h;
 Object.assign(b,{x:rec.x,w:rec.w});
 Object.assign(bed,{x:k.x,w:k.w});
 q.openings=q.openings.filter(z=>!touches(z,bed.id)&&!touches(z,b.id));
 const under=a=>q.rooms.find(w=>w.kind==='court'&&G.wallEdge(w,a,'h',t).length);
 for(const [a,dest,kind,size,axis] of [[bed,under(bed),'window',80,'h'],[b,under(b),'window',65,'h'],
  [h,b,'door',80,'v'],[h,bed,'door',85,'v']]){
  if(!dest)return false;
  const e=G.wallEdge(a,dest,axis,t)[0];if(!e||e.hi-e.lo<size+10)return false;
  q.openings.push({...e,a:a.id,b:dest.id,kind,size,start:e.lo+Math.min(15,Math.floor((e.hi-e.lo-size)/2))});
 }
 return true;
}
function alignOpenings(p,G){
 for(const z of p.openings){
  const edges=G.wallEdge(room(p,z.a),room(p,z.b),z.axis,z.gap).filter(e=>e.at===z.at&&e.hi-e.lo>=z.size+10);
  const e=edges.find(e=>e.lo<=z.start&&e.hi>=z.start+z.size)||edges[0];
  if(!e)return false;
  Object.assign(z,e);
  z.start=clamp(z.start,e.lo+5,e.hi-z.size-5);
 }
 return true;
}
function diversify(plans,{G,F,V,front,validate,side='auto'}){
 const seed=plans[0];
 if(!seed||seed.small185||seed.config.omitted?.length||seed.distribution184)return plans;
 const n=seed.config.floors||1,alt=[...plans],c=seed.config;
 const h=room(seed,'hall'),pass=room(seed,'p');
 if(!h)return plans;
 const change=(id,edit,filter)=>{
  const q=JSON.parse(JSON.stringify({...seed,levels:undefined,stair:undefined,validation:undefined}));
  delete q.level;q.config.floors=1;q.variant=seed.variant+'-'+id;
  q.notes=q.notes.filter(s=>s!==q.iraq166?.reason&&!/^(الدرج محجوز|بسطة الدرج|شباك تحت الدرج)/.test(s));
  if(!edit(q)||!alignOpenings(q,G))return;
  q.validation=validate(q);if(!q.validation.ok)return;
  const candidate=n>1?F.attach(q,n,filter):V?V.annotateSanitary(F.annotate(q)):F.annotate(q);
  if(!candidate||!validate(candidate).ok)return;
  if(candidate.iraq166){
   candidate.iraq166.reason=describe(candidate);
   candidate.notes.push(candidate.iraq166.reason);
  }
  alt.push(candidate);
 };
 const back=q=>flipAfter(q,h.y,G,front),services=q=>flipAfter(q,pass.y,G,front);
 if(c.beds>=1&&h.y>room(seed,'rec')?.y)change('back',back);
 if(pass&&pass.y>h.y){
  change('services',services);
  if(c.beds===1&&!seed.frontage182){
   change('open',q=>joinPassage(q,G));
   change('open-reversed',q=>services(q)&&joinPassage(q,G));
  }else if(c.beds>=2){
   if(room(seed,'entry')){
    change('kitchen-core',q=>kitchenCore(q,G));
    change('core-back',q=>kitchenCore(q,G,true)&&back(q));
   }else if(seed.frontage182==='hall'){
    change('swap',q=>swapBays(q,G));
   }
   change('corner',q=>wetCorner(q,G));
   change('corner-reversed',q=>wetCorner(q,G)&&back(q));
   if(h.w>=c.width-2*c.outer)change('corner-other',q=>services(q)&&wetCorner(q,G));
  }
 }
 if(side==='auto'){
  change('mirror',q=>front.reflect(q));
  if(pass&&pass.y>h.y){
   change('opposite',q=>services(q)&&front.reflect(q));
   if(c.beds>=2)change('wet-mirror',q=>(kitchenCore(q,G)||wetCorner(q,G))&&front.reflect(q));
   if(c.beds===3)change('independent',q=>back(q)&&front.reflect(q));
   if(c.beds===1&&!seed.frontage182)change('open-mirror',q=>joinPassage(q,G)&&front.reflect(q));
  }
  else change('opposite',q=>back(q)&&front.reflect(q));
 }
 const s=seed.stair;
 if(s&&n>1){
  change('stair-wall',()=>true,a=>a.type===s.type&&(a.axis!==s.axis||Math.abs(a.x-s.x)>s.width*2||Math.abs(a.y-s.y)>s.width*2));
  if(!c.stairType||c.stairType==='auto')change('stair-turn',()=>true,a=>a.type===(s.type==='u'?'l':'u'));
 }
 return pick(alt);
}
const api={small,pool,build,describe,pick,diversify,features};

if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Layouts185=api;
})(globalThis);

/* Alternative ground-floor entrances. All geometry is in integer centimetres.
   Never modify a ranked plan or a previously saved design in place. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const G=node?require('./orthogonal'):root.HouseOrthogonal;
const F=node?require('./floors'):root.HouseFloors;
const front=node?require('./frontage182'):root.Frontage182;
const engine=()=>node?require('./engine'):root.HouseEngine;
const by=(p,id)=>p.rooms.find(r=>r.id===id),out=r=>['garage','front','access'].includes(r?.kind);
const right=r=>r.x+r.w,bottom=r=>r.y+r.h,has=(z,id)=>z.a===id||z.b===id;
const between=(z,a,b)=>has(z,a)&&has(z,b),other=(z,id)=>z.a===id?z.b:z.a;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function eligible(p){
 const {width:w,length:l}=p.config,r=by(p,'rec'),k=by(p,'kit'),e=by(p,'entry');
 return r&&k&&e&&!p.free&&!p.manualOrthogonal&&Math.min(w,l)>=.75*Math.max(w,l)&&
   r.h<=600&&r.w<=420&&e.w<=150&&bottom(e)===bottom(k)&&bottom(k)===bottom(r);
}
function describe(p){
 const m=p.entry186;
 if(!m)return '';
 if(m.target)return 'كيليدور '+(m.open?'مفتوح ':'')+'بباب دخول واحد يوزّع إلى '+(m.shared?'الهول والاستقبال المشترك':'الاستقبال')+' و'+(m.target==='entry'?'مدخل العائلة':'المطبخ')+' ببابين مستقلين.';
 if(m.distribution==='all')return 'الاستقبال بعرض '+(by(p,'rec').w/100).toFixed(2)+' م بعد ضمّ المدخل والجدار الفاصل. دخول العائلة من المطبخ إلى الهول.';
 if(m.distribution==='half')return 'الدرج في المطبخ وبدون مدخل منفصل. زاد عرض الاستقبال '+m.gain+' سم والمطبخ '+(m.available-m.gain)+' سم.';
 return 'مدخل العائلة باقٍ والدرج داخل المطبخ لتفريغ الهول.';
}
function valid(p){
 const m=p.entry186,e=by(p,'entry'),r=by(p,'rec'),k=by(p,'kit'),f=by(p,m.foyer||'foyer186');
 const doors=id=>p.openings.filter(z=>z.kind==='door'&&has(z,id));
 const count=(a,b)=>doors(a).filter(z=>has(z,b)).length;
 if(!k||!m.shared&&!r||p.config.floors>1&&(!p.stair||(p.stair.host||'hall')!==(p.stairHost185||'hall')))return false;
 if(m.distribution){
  const {available:w,gain:g,distribution:d}=m;
  if(e||w!==m.entryWidth+p.config.inner||g!==(d==='all'?w:Math.floor(w/2))||
     r.w!==m.recWidth+g||k.w!==m.kitWidth+w-g||
     Math.max(r.x,k.x)-Math.min(right(r),right(k))!==p.config.inner||
     (p.stairHost185==='kit')!==(d==='half')||count('kit','hall')!==1)return false;
  if(!m.target&&doors('kit').filter(z=>out(by(p,other(z,'kit')))).length!==1)return false;
 }
 if(m.target){
  const a=m.shared?'hall':'rec',b=e?'entry':'kit';
  return m.target===b&&f&&['pass','access'].includes(f.kind)&&G.connected(f)&&
   count(f.id,a)===1&&count(f.id,b)===1&&doors(f.id).filter(z=>out(by(p,other(z,f.id)))).length===1&&
   !doors(a).some(z=>out(by(p,other(z,a)))&&!has(z,f.id))&&
   !doors(b).some(z=>out(by(p,other(z,b)))&&!has(z,f.id));
 }
 if(m.distribution)return true;
 return !!e&&e.w===m.entryWidth&&r.w===m.recWidth&&k.w===m.kitWidth&&
  count('entry','kit')===1&&count('entry','hall')===1&&p.stairHost185==='kit';
}
function build(source,mode,option=0,debug){
 const p=JSON.parse(JSON.stringify({...source,levels:undefined,level:undefined,stair:undefined,
  validation:undefined,before186:undefined,notes:[]}));
 const {inner:t,outer:o,floors:n}=p.config;
 const get=id=>by(p,id),r=get('rec'),k=get('kit'),e=get('entry'),h=get('hall'),fam=get('family182');
 if(!k||!h||p.free||p.manualOrthogonal||p.entry186?.target||p.level)return null;
 const pass=get('p');
 const mirror=r?(get('side')?get('side').x<r.x:r.x>k.x):pass?pass.x>p.config.width-right(pass):k.x>o;
 if(mirror)front.reflect(p);
 const m=p.entry186={...p.entry186,kind:mode};
 const drop=test=>{p.openings=p.openings.filter(z=>!test(z))};
 const external=(z,id)=>has(z,id)&&out(get(other(z,id)));
 const trim=(a,start)=>{a.h=bottom(a)-start;a.y=start};
 const span=z=>z.hi-z.lo;
 function connect(a,b,size,kind='door',side='start',axis){
  const edges=[...new Set([t,o])].flatMap(gap=>(axis?[axis]:['h','v']).flatMap(dir=>G.wallEdge(get(a),get(b),dir,gap)));
  const slots=[];
  for(const edge of edges){
   let parts=[[edge.lo,edge.hi]];
   for(const z of p.openings.filter(z=>z.axis===edge.axis&&z.at===edge.at)){
    parts=parts.flatMap(([l,u])=>[[l,Math.min(u,z.start-5)],[Math.max(l,z.start+z.size+5),u]]).filter(([l,u])=>u>l);
   }
   for(const [lo,hi] of parts)slots.push({edge,lo,hi});
  }
  const slot=slots.sort((a,b)=>span(b)-span(a))[0];
  if(!slot||span(slot)<(kind==='door'?size:35))throw Error('No wall for '+a+'/'+b);
  const {edge,lo,hi}=slot;
  if(kind==='window')size=Math.min(size,Math.max(35,hi-lo-12));
  const inset=Math.min(15,Math.floor((hi-lo-size)/2));
  const start=kind==='window'?Math.floor((lo+hi-size)/2):side==='end'?hi-size-inset:lo+inset;
  const z={...edge,a,b,start,size,kind};
  p.openings.push(z);return z;
 }
 function addFoyer(x,y,w,height,open=false){
  if(w<80||height<90)throw Error('No entry clearance');
  const f={id:'foyer186',kind:open?'access':'pass',x,y,w,h:height,name:open?'كيليدور مفتوح':'كيليدور'};
  m.open=open;p.rooms.push(f);return f;
 }
 function outside(id){
  return other(p.openings.find(z=>external(z,id)&&z.kind==='door')||p.openings.find(z=>external(z,id)),id);
 }
 function shorten(y){
  fam.h=y-o;
  const cross=get('cross');if(cross)cross.h=Math.min(cross.h,fam.h);
 }
 function resize(){
  Object.assign(m,{entryWidth:e.w,recWidth:r.w,kitWidth:k.w});
  if(mode==='kitchen'||mode==='split')p.stairHost185='kit';
  // If the outer return needs another tread, take only the missing depth
  // from the kitchen's own yard. Leave the entry, bedroom and hall intact.
  const stair=F.rules(p.config),split=mode==='split';
  const width=k.w+(split?Math.ceil((e.w+t)/2):0);
  const leg=stair.width+stair.clearance;
  // Select the smallest admissible depth for a U or L arrangement, including
  // the return landing and a separate door at the back of a split kitchen.
  const stairDepth=[];
  if(width>=200+stair.width*2+stair.gap&&['auto','u',undefined].includes(p.config.stairType))
   stairDepth.push(leg+8*stair.tread);
  if(['auto','l',undefined].includes(p.config.stairType))for(let n1=6;n1<=12;n1++)
   if(width>=leg+(17-n1)*stair.tread+(split?95:0))stairDepth.push(leg+(n1-1)*stair.tread);
  const depth=Math.min(...stairDepth);
  if(p.stairHost185==='kit'&&k.h<depth&&Number.isFinite(depth)&&k.h<345&&!get('car')&&k.y-345+k.h>=r.y+50){
   const dy=345-k.h,field=get(outside('kit')),guest=get('guest');
   if(field.h-dy>=o+80&&(!guest||guest.x<k.x||guest.h-dy>=135)){
    if(guest&&guest.x>k.x){
     guest.h-=dy;
     const win=p.openings.find(z=>has(z,'guest')&&z.kind==='window');
     if(win){win.size=Math.min(35,win.size);win.start=bottom(guest)-win.size-5}
    }
    field.h-=dy;trim(k,k.y-dy);
    if(get('cross'))get('cross').h=Math.min(get('cross').h,field.h);
    for(const z of p.openings)if(external(z,'kit'))z.at-=dy;
   }
  }
  if(p.stairHost185==='kit'&&k.h<depth&&p.small185&&depth-k.h<=60){
   const dy=depth-k.h,bed=get('b1'),bath=get('bath'),cut=h.y+dy;
   const service=Math.max(0,cut+t+105-bath.y);
   if(bed.h-dy>=300&&bath.h-service>=135){
    for(const z of p.openings)if(z.axis==='h'&&z.at===bottom(k))z.at+=dy;
    k.h+=dy;e.h+=dy;r.h+=dy;
    trim(bed,cut);
    G.remove(h,{x:h.x,y:h.y,w:h.w,h:dy});
    if(service){G.add(h,{x:bath.x,y:bath.y-t,w:bath.w+t,h:service});trim(bath,bath.y+service)}
   }
  }
  if(mode==='kitchen')return;
  m.distribution=mode==='wide'?'all':'half';m.available=e.w+t;
  m.gain=mode==='wide'?m.available:Math.floor(m.available/2);
  const toKitchen=m.available-m.gain;
  const field=get(outside('kit')),yard=get(outside('rec'));
  const gone=['entry','family182','cross'];
  drop(z=>gone.some(id=>has(z,id))||external(z,'kit')||external(z,'rec'));
  p.rooms=p.rooms.filter(a=>!gone.includes(a.id));
  r.w+=m.gain;k.x-=toKitchen;k.w+=toKitchen;
  yard.w=k.x-yard.x;field.x-=toKitchen;field.w+=toKitchen;
  connect('rec',yard.id,90,'door','end');connect('rec',yard.id,Math.min(240,Math.floor(r.w*.52)),'window');
  if(field.w<85)throw Error('Family door');
  const door=connect('kit',field.id,Math.min(90,field.w-10));
  if(field.w-door.size>=55)connect('kit',field.id,Math.min(195,Math.floor(k.w*.41)),'window');
  else if(field.w>=120){door.size=75;door.start=field.x+3;connect('kit',field.id,35,'window')}
  else door.courtGlazed183=true;
  if(split&&k.w<495&&k.h>=leg+8*stair.tread){
   const win=p.openings.find(z=>external(z,'kit')&&z.kind==='window');
   if(win){win.start=door.start+door.size+10;win.size=Math.min(win.size,win.hi-win.start-5,right(k)-win.start-stair.width*2-stair.gap-5)}
   if(win&&win.size<45)throw Error('Kitchen glazing');
  }
  connect('kit','hall',split&&k.w<525?80:90,'door','start','h');
 }
 function common(){
  m.target=e?'entry':'kit';m.shared=!r;
  const name='foyer186';
  if(!r)return shared();
  drop(z=>external(z,'rec')&&z.kind==='door');
  if(e){
   // Two consecutive clear spaces in the same lane. The guest never passes through the family door.
   const y=Math.max(r.y,e.y-175),end=Math.max(e.y-t,y+150);
   drop(z=>external(z,'entry'));shorten(y);trim(e,end+t);
   if(e.h<100)throw Error('Short family entry');
   addFoyer(e.x,y,e.w,end-y);
   connect(name,fam.id,Math.min(90,e.w-10),'door','end');
   connect(name,'rec',90,'door','end','v');connect(name,'entry',90,'door','end','h');
  }else if(get('side')){
   const side=get('side'),end=bottom(side),y=end-155;
   drop(z=>external(z,'kit'));side.h=y-o;
   addFoyer(side.x,y,side.w,155,!!option);
   connect(name,side.id,Math.min(85,side.w-10));
   connect(name,'rec',80,'door','end','v');connect(name,'kit',75,'door','end','h');
   if(option){connect('kit',name,40,'window');return}
   const court={id:'c186',kind:'court',x:k.x,y:bottom(k)-145,w:90,h:145,name:'منور'};
   G.remove(k,{x:k.x,y:court.y-t,w:court.w+t,h:court.h+t});
   p.rooms.push(court);
   drop(z=>between(z,'kit','hall')&&z.kind==='door');
   connect('kit','hall',80,'door','end','h');connect('hall',court.id,75);connect('kit',court.id,80,'window');
  }else if(fam&&h.x>r.x&&h.x<k.x){
   // Shared transverse entry ahead of a central hall. Daylight remains through the open vestibule.
   // Keep enough wall upstairs to reach the bedroom above reception.
   const need=p.config.width*p.config.length>1500000?400:320;
   const minimum=Math.max(r.y+50,h.y-t-120,...p.rooms.filter(a=>out(a)&&a.x>=k.x&&bottom(a)===k.y-o)
    .map(a=>a.y+o+(a.kind==='garage'?500:a.y?80:o+80)));
   const y=option?minimum:Math.max(minimum,Math.min(k.y,bottom(h)-need-t-120,bottom(r)-t-235));
   const advance=Math.max(0,k.y-y);
   if(advance){
    for(const frontRoom of p.rooms.filter(a=>out(a)&&bottom(a)===k.y-o&&a.x>=k.x)){
     if(frontRoom.kind==='garage'&&frontRoom.h-advance<500)throw Error('Garage depth');
     frontRoom.h-=advance;
    }
    for(const z of p.openings)if(external(z,'kit')&&z.axis==='h')z.at-=advance;
    trim(k,k.y-advance);
   }
   const end=y+120;
   if(end-k.y<95||bottom(r)-y<95)throw Error('Short overlap');
   drop(z=>external(z,'hall')||between(z,'hall','kit'));
   shorten(y);if(get('cross'))get('cross').h=fam.h;trim(h,end+t);
   const air=p.openings.find(z=>has(z,'hall')&&get(other(z,'hall')).kind==='court');
   if(air&&air.kind==='door')air.courtGlazed183=true;
   addFoyer(h.x,y,h.w,end-y,!air);
   connect(name,fam.id,100);connect(name,'rec',85,'door','end','v');connect(name,'kit',85,'door','end','v');
   connect('hall',name,100);if(!air)connect('hall',name,180,'window');
  }else{
   const street=outside('kit');
   const fullRear=k.h>=325&&k.w-t-200<85;
   const reserve=p.stairHost185==='kit'&&source.stair?.type==='u'?source.stair.w+100:200;
   const w=fullRear?95:Math.min(125,k.w-t-reserve),height=Math.min(145,k.h-t-(fullRear?200:100),bottom(r)-k.y);
   drop(z=>external(z,'kit'));
   const f=addFoyer(k.x,k.y,w,height,get(street).w-w-t<35);
   G.remove(k,{x:f.x,y:f.y,w:f.w+t,h:f.h+t});
   connect(name,street,Math.min(90,w-5));connect(name,'rec',85,'door','end','v');
   connect(name,'kit',85,'door','end','v');
   const windows=p.rooms.filter(out).flatMap(a=>G.wallEdge(a,k,'h',o).map(z=>({...z,id:a.id}))).sort((a,b)=>span(b)-span(a));
   if(f.kind==='access'){connect('kit',name,70,'window','start','h');return}
   if(!windows.length||span(windows[0])<35)throw Error('Kitchen daylight');
   const win=connect('kit',windows[0].id,180,'window');
   if(p.stairHost185==='kit'&&source.stair?.type==='u'){
    const clear=right(k)-source.stair.w-win.lo-18;
    if(clear>=40){win.start=win.lo+8;win.size=Math.min(clear,win.size)}
   }
  }
 }
 function shared(){
  const street=outside('hall'),x=h.x,y=h.y,end=bottom(h);
  drop(z=>external(z,'hall'));
  if(!pass){
   if(k.x!==x||k.y!==end+t)throw Error('Detached kitchen');
   const f=addFoyer(x,y,105,h.h);
   G.remove(h,{x,y,w:f.w+t,h:h.h});
   drop(z=>between(z,'hall','kit'));
   connect(f.id,street,85);connect(f.id,'hall',85,'door','start','v');
   connect(f.id,'kit',85);connect('hall',street,135,'window');
   return;
  }
  if(!p.openings.some(z=>z.kind==='door'&&between(z,pass.id,'kit')))throw Error('No central distributor');
  const w=pass.x===x?Math.min(110,pass.w):100;
  const wing=pass.x===x?0:pass.x-x+100;
  drop(z=>between(z,'hall',pass.id));
  // Extend the existing cross hall to the front door with one continuous side arm.
  G.remove(h,{x,y,w:w+t,h:h.h});
  G.add(pass,{x,y,w,h:pass.y-y-(wing?t:0)});
  if(wing){
   G.remove(h,{x,y:end-100-t,w:wing+t,h:100+t});
   G.add(pass,{x,y:end-100,w:wing,h:100});
   G.add(pass,{x:wing+x-100,y:end,w:100,h:t});
   const court=p.rooms.find(a=>a.kind==='court'&&a.x===x&&a.y===end+t);
   if(court)for(const z of p.openings.filter(z=>between(z,h.id,court.id))){
    if(z.a===h.id)z.a=pass.id;else z.b=pass.id;
   }
  }
  pass.name='كيليدور';m.foyer=pass.id;
  connect(pass.id,street,Math.min(80,w-5));connect(pass.id,'hall',80,'door','start','v');connect('hall',street,105,'window');
 }
 try{
  if(mode==='corridor')common();else resize();
  // Recompute limits after shortening a wall. Retain the opening on its original wall.
  for(const z of p.openings){
   const edges=G.wallEdge(get(z.a),get(z.b),z.axis,z.gap).filter(a=>a.at===z.at&&span(a)>=z.size);
   const wall=edges.find(a=>a.lo<=z.start&&a.hi>=z.start+z.size)||edges[0];
   if(!wall)throw Error('Opening lost '+z.a+'/'+z.b);
   Object.assign(z,wall);
   if(z.start<z.lo||z.start+z.size>z.hi){const d=Math.min(15,Math.floor((span(wall)-z.size)/2));z.start=clamp(z.start,z.lo+d,z.hi-z.size-d)}
  }
  if(mirror)front.reflect(p);
  p.variant=source.variant+'-186-'+mode;
  p.notes=[describe(p)];
  if(p.iraq166)p.iraq166.reason=p.notes[0];
  const E=engine();
  p.config.floors=1;p.validation=E.validate(p);
  if(!p.validation.ok)throw Error(p.validation.errors.join(' / '));
  let q=n>1?F.attach(p,n):F.annotate(p);
  // A stair may fit downstairs but block the new bedroom door upstairs.
  // Try another footprint on the same host wall before dropping this option.
  if(!q&&n>1){
   const key=s=>[s.x,s.y,s.w,s.h,s.type].join('/');
   const tried=new Set();
   for(let attempt=0;attempt<5&&!q;attempt++){
    const stair=F.findStair(p,s=>!tried.has(key(s)));
    if(!stair)break;
    tried.add(key(stair));q=F.attach(p,n,s=>!tried.has(key(s)));
   }
  }
  if(!q)throw Error(debug&&F.findStair(p)?'upper':'stair');
  q.validation=E.validate(q);
  if(!q.validation.ok)throw Error(q.validation.errors.join(' / '));
  return q;
 }catch(err){if(debug)debug(err.message,p);return null}
}
function corridor(p,debug){
 return build(p,'corridor',0,debug)||((by(p,'side')||by(p,'family182')&&!by(p,'entry'))?build(p,'corridor',1,debug):null);
}
function group(old,debug){
 if(!old?.length)return [];
 const p=old[0],base=old.find(eligible),items=[p];
 if(base)for(const mode of ['wide','kitchen','split']){
  if(mode!=='wide'&&base.config.floors<2)continue;
  const plan=build(base,mode,0,debug);if(plan)items.push(plan);
 }
 let foyer=corridor(p,debug);
 for(const alt of old.slice(1)){if(foyer)break;foyer=corridor(alt)}
 if(items.length===2&&items[1].entry186?.distribution==='all'&&base.config.floors<2){
  const combo=corridor(items[1]);if(combo)items.push(combo);
 }
 for(const plan of old.slice(1))if(items.length<(foyer?4:5))items.push(plan);
 if(foyer)items.push(foyer);
 return items;
}
function initial(old){
 const plans=group(old);
 return {config:old[0].config,plans,index:0,...(plans.some(p=>p.entry186)?{originals186:old}:{})};
}
const api={group,initial,corridor,valid,describe,eligible};
if(node)module.exports=api;else root.Entrances186=api;
})(globalThis);

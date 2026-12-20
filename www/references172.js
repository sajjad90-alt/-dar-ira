// Street elevation grammar. Horizontal positions are fractions of plot width.
// Each reference owns its composition. Depth is resolved against the actual wall.
(function(root){
'use strict';
const designs={
7452:{name:'الجناح الحجري',rail:'glass',motif:'tower',hint:'Tall left stone wing, white staggered bays and glass rail',paint({tower,frame,cap,screen,band,H}){
 tower(.065,.40,'stone',152,48);frame(.30,.73,32,48,'white','left');frame(.62,1,66,26,'white','right');cap(.10,.38,196,'beige');screen(.33,.53,'dark');band(.64,1,H-44,46,19,'beige')
}},
7453:{name:'برج الطابوق والإطار المعلّق',rail:'solid',motif:'tower',hint:'Warm brick tower behind projecting white ring, opaque parapet, timber screen',paint({tower,frame,cap,screen,band,H}){
 tower(.035,.64,'brick',149,97);frame(.23,.98,18,55,'white');screen(.74,.91,'wood',10);band(.22,.985,H-52,52,14,'beige');cap(.02,.10,181,'white')
}},
7454:{name:'صندوقان متداخلان',rail:'bars',motif:'frame',hint:'White recessed left bay overlapping a light stone window box with a thin cap',paint({frame,cap,band,Z}){
 frame(.48,1,25,59,'travertine');frame(0,.55,58,32,'white');cap(.42,.87,164,'white');band(.46,1,Z+24,12,14,'white')
}},
7455:{name:'البوابة العميقة والزعانف',rail:'bars',motif:'blade',hint:'Deep central white loggia flanked by tall white end fins and a recessed roof pavilion',paint({blade,frame,cap,tower,band,H}){
 blade(.06,34,184);blade(.966,32,111);frame(.31,.91,21,57,'white');tower(.49,.66,'travertine',103,123);cap(.09,.63,186,'white');band(.05,.46,H-34,22,34,'dark')
}},
7456:{name:'السقف العائم',rail:'glass',plain:true,motif:'band',hint:'Floating white canopy below three stepped parapets and a fine timber lip',paint({band,cap,blade,tower,Z,H,N}){
 band(.04,.96,Z-44,74,13,'white');band(.13,.99,Z+30,19,33,'wood');cap(.23,.79,150,'white');cap(.08,.49,94,'travertine');blade(.955,30,118);tower(.38,.56,'travertine',38,119);if(N>1)band(.06,.94,H-30,31,64,'white')
}},
7457:{name:'الصندوق فوق الكراج',rail:'glass',motif:'frame',hint:'Bold white C cantilever over garage, stone backdrop, vertical dark slats at one edge',paint({frame,tower,screen,cap,blade,band,garage,W,H}){
 const x=garage?Math.min(.36,Math.max(.07,(garage.x+garage.w*.48)/W-.17)):.22;
 frame(x,.88,9,55,'white','right');tower(.03,.44,'travertine',70,102);tower(.83,.97,'concrete',86,101);screen(.72,.855,'dark',10);blade(.02,24,177);cap(.02,.48,172,'white');band(0,.57,H-68,25,27,'white')
}},
7458:{name:'الحزام الحجري الأفقي',rail:'glass',plain:true,motif:'band',hint:'Thin white perimeter around horizontal limestone panel and warm timber end strips',paint({band,frame,screen,cap,H,Z}){
 band(.19,.73,H,Math.min(148,Z-H+44),53,'travertine');screen(.77,.88,'wood',9);frame(.10,.96,19,40,'white');cap(.18,.49,181,'white');cap(.47,.865,110,'beige')
}},
7459:{name:'الشرفات المتدرجة',rail:'glass',motif:'blade',hint:'Double-height left portal, stepping horizontal terraces and setback roof',paint({blade,frame,band,cap,screen,N,H,Z}){
 blade(.055,48,130);frame(.05,.55,58,48,'white','left','tall');screen(.14,.25,'gray',14);
 for(let i=1;i<N;i++){const d=(i-1)%3;band(.32+d*.056,1-d*.08,i*H-53,54,12+d*36,'white')}
 frame(.39,.99,20,40,'white','right','first');cap(.21,.64,119,'travertine');band(.38,.87,Z-35,33,71,'white')
}},
7460:{name:'برج الطابوق الضيق',rail:'bars',motif:'tower',hint:'Central tall brick plane between a white vertical portal and dark metal grille',paint({tower,frame,blade,screen,band,H}){
 tower(.415,.73,'brick',142,20);blade(.08,31,190);blade(.955,34,140);frame(.085,.525,47,31,'white','left','tall');screen(.74,.935,'dark',10);band(.10,.55,H-48,43,12,'white')
}},
7462:{name:'التفاف الزاوية',rail:'bars',motif:'frame',hint:'Asymmetric white L wrapping a large corner bay and smaller right loggia with brick crown',paint({frame,cap,blade,band,H,Z}){
 frame(0,.62,22,76,'white','left','tall');band(.14,.62,H-45,45,5,'white');frame(.635,.995,86,32,'beige','right');cap(.57,.94,107,'brick');blade(.96,25,129);band(.08,.58,Z-39,12,12,'gray')
}},
7463:{name:'صندوق الترافرتين',rail:'glass',plain:true,motif:'frame',hint:'Wide projecting travertine window block flanked by timber screens, white roof stair mass',paint({frame,band,screen,blade,cap,H,Z}){
 frame(.24,.82,26,84,'travertine');band(.24,.82,H-38,103,20,'travertine');screen(.26,.44,'wood',10);screen(.825,.97,'wood',11);blade(.955,24,124);cap(.045,.44,177,'white');band(.24,.82,Z-76,89,21,'travertine')
}},
7464:{name:'إطاران ومحور حجري',rail:'bars',motif:'tower',hint:'Two unequal white side portals split by a pale stone spine, roof railing',paint({frame,tower,cap,roofRail}){
 tower(.485,.623,'travertine',121,12);frame(.02,.52,23,41,'white');frame(.575,1,53,47,'white');cap(.11,.49,185,'white');roofRail(.05,.465)
}},
7465:{name:'الشريط الخشبي العريض',rail:'glass',plain:true,motif:'band',hint:'Wide timber fascia under a white floating canopy and a wood-clad rooftop box',paint({band,cap,blade,tower,Z,H,N}){
 band(.045,.97,Z-62,44,8,'wood');band(.025,.985,Z-18,68,7,'white');cap(.405,.854,149,'wood');blade(.025,29,103);blade(.95,27,102);tower(.35,.49,'travertine',39,113);if(N>1)band(0,.90,H-36,36,49,'white')
}},
7466:{name:'الإطار المفتوح C',rail:'glass',motif:'frame',hint:'Right C-shaped open white wrap with dark screen and layered white roof steps',paint({frame,blade,screen,cap,band,H}){
 frame(.17,.91,11,60,'white','right');blade(.04,39,179);screen(.685,.84,'dark',10);cap(.04,.49,181,'white');cap(.55,.96,109,'travertine');band(0,.43,H-60,38,55,'white')
}},
7467:{name:'البرج الحجري الممتد',rail:'glass',motif:'tower',hint:'Full-height rusticated stone tower on the left, right loggia with timber lining',paint({tower,frame,blade,band,H}){
 tower(.135,.38,'stone',179,15);frame(.32,.94,23,46,'white','right');blade(.938,39,108);band(.08,.73,H-79,31,64,'wood');tower(.04,.115,'white',83,78)
}},
7468:{name:'البلاطات المتراكبة',rail:'bars',motif:'band',hint:'Stacked floating horizontal white slabs, warm timber inset and pale stone bands',paint({band,blade,cap,tower,N,H,Z}){
 band(.05,.90,Z-32,55,26,'white');band(.05,.84,Z+23,36,55,'travertine');cap(.06,.56,154,'white');blade(.035,29,94);tower(.43,.59,'wood',24,121);
 for(let i=1;i<N;i++)band(i%2?.35:.02,i%2?1:.87,i*H-61,60,i%2?8:49,'white')
}},
7469:{name:'الصندوق والشاشة المعدنية',rail:'glass',motif:'frame',hint:'Projecting white left box against a tall stone right wing, perforated metal grille',paint({frame,tower,cap,screen,band,H,Z}){
 frame(.025,.595,21,65,'white');tower(.55,.912,'travertine',79,87);cap(.39,.89,173,'beige');screen(.035,.128,'dark',10,true);screen(.875,.973,'dark',10,true);band(.58,1,Z-41,36,39,'white');band(.04,.58,H-58,33,14,'white')
}},
7470:{name:'الشرفة الغائرة والبرج البيج',rail:'glass',motif:'tower',hint:'Beige deep balcony box, central brick tower and narrow metal screen',paint({frame,tower,cap,screen,band,Z}){
 tower(.56,.778,'brick',157,11);frame(.02,.64,37,57,'beige');screen(.115,.26,'dark',12);cap(.15,.76,176,'beige');band(.055,.62,Z-41,15,24,'gray')
}},
7471:{name:'الأحزمة المتبادلة',rail:'bars',motif:'band',hint:'Interlocking offset white and stone bands with narrow timber accents and roof rail',paint({band,cap,blade,roofRail,H,Z}){
 band(.01,.925,H-54,54,23,'white');band(.47,.99,H+7,76,54,'travertine');band(.01,.57,Z-38,44,18,'white');band(.34,.82,Z+6,51,31,'travertine');band(.145,.815,Z-58,20,20,'wood');cap(.06,.408,170,'white');blade(.024,30,118);blade(.946,24,83);roofRail(.07,.318)
}}
};
// Proposed setback, extra setback per upper level, and left/right window caps in cm.
// These affect only explicit proposals; never resize a locked plan.
const limits={
 7452:[185,55,140,190],7453:[198,60,118,174],7454:[175,42,226,170],7455:[194,64,135,165],
 7456:[220,45,198,148],7457:[203,75,175,168],7458:[170,50,208,135],7459:[155,110,132,190],
 7460:[220,55,164,114],7462:[145,65,275,172],7463:[185,35,134,134],7464:[174,60,220,166],
 7465:[205,55,172,156],7466:[165,65,212,161],7467:[208,85,115,174],7468:[184,48,227,220],
 7469:[164,92,214,164],7470:[197,80,169,107],7471:[188,40,210,163]
};
function build({c,v,ref,mode,add,spots,roles,guards,balconies,garage,jitter}){
 const profile=designs[ref],{W,H,N,Z,Lg}=c,base=N>1?H:0;
 const fit=mode==='fit';
 // The stepped trim and solid sill follow the reference, separately from the slab.
 const crownStep={7452:28,7453:42,7455:14,7457:27,7459:5,7460:18,7462:45,7463:48,7464:37,7466:20,7467:12,7469:70,7470:17};
 const sillHeight={7452:65,7453:51,7455:54,7457:58,7458:55,7459:61,7460:59,7462:68,7463:52,7464:66,7466:63,7467:56,7469:60,7470:62};
 const variation=mode==='free'?jitter(31)-15:0;
 const point=n=>Math.round(W*(n+(n>0&&n<1?Math.sin(n*Math.PI)*([0,-.045,.04][v]+variation/500):0)));
 const pos=y=>Math.max(0,Math.round(y+[0,21,-9][v]+variation));
 const emit=(kind,x,y,z,w,d,h,mat)=>add('ref'+ref+'-'+kind,x,y,z,w,d,h,mat);
 const back=(l,r)=>Math.max(65,...c.ups.flatMap(f=>f.strips.filter(s=>s.x<r&&s.x+s.w>l&&s.kind!=='guest').map(s=>s.y)));
 function band(a,b,z,h,y,mat){
  const l=point(a),r=point(b),front=pos(y);
  emit('band',l,front,z,r-l,Math.max(30,back(l,r)-front+4),h,mat)
 }
 function cap(a,b,h,mat){
  const l=point(a),r=point(b),y=pos(125+v*16);
  const depth=Math.max(38,back(l,r)-y+25),height=h+v*9;
  if(fit&&mat==='white'&&r-l>235&&[7455,7456,7457,7459,7466,7468,7469,7471].includes(+ref)){
   const t=Math.min(36,Math.round(height*.32));
   emit('crown',l,y,Z+height-t,r-l,depth+70,t,mat);
   emit('crown-fin',l,y,Z,23,depth+70,height-t,mat);
   emit('crown-inner',l+23,y+depth+38,Z,r-l-23,25,height-t,'beige');
   emit('crown-cap',l,y-3,Z+height,r-l,depth+73,4,mat);
  }else{
   emit('crown',l,y,Z,r-l,depth,height,mat);
   if(fit)emit('crown-cap',l,y-3,Z+height,r-l,depth+3,5,mat)
  }
 }
 function tower(a,b,mat,h,y){
  const l=point(a),r=point(b),front=pos(y);
  emit('tower',l,front,0,r-l,Math.max(48,back(l,r)-front+8),Z+h+v*7,mat)
 }
 function blade(a,w,h){
  const l=Math.min(W-w,point(a)),y=pos(13);
  emit('blade',l,y,0,w,Math.max(52,back(l,l+w)-y+16),Z+h,'white')
 }
 // Anchor jambs and screens to intact strips instead of leaving fragments above a window.
 function safeSpan(x,width,z,end,minWidth,drift){
  let spans=[[0,W]];
  for(const o of c.ops.filter(o=>o.z<end&&o.z+o.height>z))
   spans=spans.flatMap(([l,r])=>[[l,Math.min(r,o.x-5)],[Math.max(l,o.x+o.w+5),r]].filter(([a,b])=>b-a>=minWidth));
  const candidates=spans.map(([l,r])=>{
    const w=Math.min(width,r-l),a=Math.max(l,Math.min(r-w,x+(width-w)/2));
    const distance=Math.abs(a+w/2-x-width/2);
    return {x:a,w,distance,cost:distance+.3*(width-w)}
  }).filter(t=>t.distance<=drift);
  return candidates.sort((a,b)=>a.cost-b.cost)[0]
 }
 function frame(a,b,y,t,mat,side='both',kind='upper'){
  const l=point(a),r=point(b),w=r-l,front=pos(y),d=Math.max(35,back(l,r)-front+8);
  const low=kind==='tall'?0:base,high=kind==='first'?Math.min(Z,H*2):Z;
  const jamb=Math.max(14,Math.min(Math.round(t*.76),Math.floor(w*.15)));
  const head=t+24+(fit&&high===Z?(crownStep[ref]||0):0),sill=fit?(sillHeight[ref]||47):47;
  emit('frame',l,front,high-39,w,d,head,mat);
  if(low)emit('frame-sill',l,front,low-sill,w,d,sill,mat);
  if(fit&&high===Z)emit('frame-cap',l,front-3,high-39+head,w,d+3,4,mat);
  for(const [name,x] of [['left',l],['right',r-jamb]]){
   if(side!=='both'&&side!==name)continue;
   const span=safeSpan(x,jamb,low,high-39,12,W*.155);
   if(!span)continue;
   const L=Math.min(l,span.x),R=Math.max(r,span.x+span.w);
   if(L<l||R>r){
    emit('frame-link',L,front,high-39,R-L,d,head,mat);
    if(low)emit('frame-link',L,front,low-sill,R-L,d,sill,mat)
   }
   emit('frame-'+name,span.x,front,low,span.w,d,high-low-39,mat)
  }
  if(d>60)spots(l,front+19,high-39,w)
 }
 function screen(a,b,mat,pitch=12,grid=false){
  let l=point(a),r=point(b),y=pos(44),z=base||28,h=Z-z-38;
  if(fit){pitch=Math.min(8,pitch);y=Math.max(3,Math.min(y,...c.walk.filter(t=>t.x<r&&t.x+t.w>l).map(t=>t.y-19)))}
  const gap=safeSpan(l,r-l,z,z+h,22,W*.24);
  if(!gap)return;
  l=gap.x;r=l+gap.w;
  for(let x=l;x<r-3;x+=pitch)emit('screen-fin',x,y,z,4,16,h,mat);
  if(grid)for(let k=z;k<Z-41;k+=24)emit('screen-cross',l,y+2,k,r-l,4,3,mat)
 }
 function rails(l,r,y,z,h,style,b){
  const rail=(kind,x,Y,Z,w,d,H,mat)=>{
   if(w<1||d<1||H<1||Y<0||Y+d>Lg||x<0||x+w>W+.01)return;
   guards.push({kind,type:kind,x,y:Y,z:Z,w,d,h:H,material:mat,level:Math.min(N-1,Math.floor(z/c.H)),balcony:b?.id||'BUILDING'})
  };
  function edge(x,Y,len,turn){
   const member=(off,z0,width,height,depth,mat,k)=>rail(k,x+(turn?0:off),Y+(turn?off:0),z+z0,turn?depth:width,turn?width:depth,height,mat);
   const n=Math.ceil(len/14);
   if(style==='bars')for(let i=0;i<=n;i++)member(i*(len-3)/n,0,3,h,3,'dark','ref-guard-bar');
   else if(style==='glass')member(0,0,len,h,2,'glass','transparent-guard');
   else member(0,0,len,h,5,'beige','ref-guard-solid');
   member(0,h,len,4,5,style==='solid'?'white':'dark','ref-guard-top')
  }
  edge(l,y,r-l,false);
  if(b){edge(l,y,b.h,true);edge(r-5,y,b.h,true)}
 }
 function roofRail(a,b){rails(point(a),point(b),pos(48),Z+27,87,'bars')}
 profile.paint({tower,frame,cap,band,screen,blade,roofRail,W,H,Z,N,garage});
 if(fit&&N>1){
  // Recess the wall surfaces behind the layered portals and register the surrounds on the new openings.
  for(const o of c.ops.filter(o=>o.level>0&&(o.kind==='window'||o.glazed))){
   const y=Math.max(1,o.y-13);
   for(const X of [o.x-7,o.x+o.w+3])emit('reveal',X,y,o.z,4,13,o.height,'dark');
   emit('reveal',o.x-7,y,o.z+o.height+3,o.w+14,13,4,'dark');
  }
  if(ref==='7453')screen(.676,.833,'wood',6);
  if(ref==='7455')band(.31,.88,H-58,16,15,'beige');
  if(ref==='7462')screen(.472,.578,'dark',7);
  if(ref==='7463')screen(.352,.476,'wood',6);
  if(ref==='7466')tower(.03,.292,'concrete',84,95);
  if(ref==='7469')screen(.435,.505,'dark',6);
 }
 if(garage){
  emit('canopy',garage.x-3,0,H-49,garage.w+6,garage.d+50,36,'white');
  spots(garage.x,10,H-49,garage.w)
 }
 for(const f of c.ups){
  if(f.index>1)band(v===1?.04:0,v===2?.88:1,f.z-26,26,88+(f.index-2)*20,'white');
  for(const s of f.strips.filter(s=>s.w>40&&s.kind!=='guest')){
   const face=Math.min(s.y,pos(55));
   emit('lining',s.x,s.y-7,f.z,s.w,7,H,profile.rail==='bars'?'beige':'concrete');
   roles.push({role:roles.length?'wing':'frame',x:s.x,width:s.w,face,wall:s.y,recessCm:s.y-face,floor:f.index})
  }
 }
 for(const f of c.m.levels)for(const b of f.balconies){
  balconies.push({floor:f.index,x:b.x,width:b.w,projectionCm:b.projection??b.h,recessCm:(b.wallY??b.y+b.h)-b.y});
  rails(b.x,b.x+b.w,b.y,f.z,100,profile.rail,b);
  emit('balcony-edge',b.x,b.y-6,f.z-29,b.w,8,29,'white')
 }
 if(!roles.length)roles.push({role:'frame',floor:0,x:0,width:W,face:0,wall:0,recessCm:0});
 const notes=[];
 if(profile.plain&&balconies.length)notes.push('حُفظت شرفة البلان رغم غيابها في المرجع.');
 if(!profile.plain&&!balconies.length)notes.push('لا توجد شرفة وقوف في البلان. حُفظت الفتحات.');
 if((ref==='7456'||ref==='7465')&&N>1)notes.push('امتد تكوين المرجع ذي الطابق الواحد إلى طوابق مشروعك.');
 if(ref==='7459'&&N<3)notes.push('عُدّل التدرّج لعدد طوابق البلان.');
 if(ref==='7464'&&balconies.length<2)notes.push('إطاران مع عدد الشرفات الفعلي في البلان.');
 return notes
}
function assess(g,c){
 const p=designs[g.referenceId],pieces=g.balconyParts,kind='ref'+g.referenceId+'-';
 const motif=pieces.some(e=>e.kind===kind+p.motif),glass=pieces.some(e=>e.kind==='transparent-guard');
 const style=g.referenceId==='7454'&&g.optimization.mode==='fit'?'glass':p.rail;
 const rail=g.balconyCount===0?!glass:glass===(style==='glass')&&pieces.some(e=>e.kind==='ref-guard-top');
 if(!rail)throw Error('تعذر مطابقة نوع المحجر');
 if(!motif)g.referenceNotes.push('تعذّر تنفيذ الكتلة الرئيسية بالكامل بسبب تعارض مع البلان.');
 for(const r of g.v9.roles){
  const points=pieces.filter(e=>e.kind.startsWith(kind)&&e.x<r.x+r.width&&e.x+e.w>r.x&&e.z<(r.floor+1)*c.H+25&&e.z+e.h>r.floor*c.H-10);
  r.face=Math.min(r.wall,...points.map(e=>e.y));r.recessCm=r.wall-r.face
 }
 return {motif,rail}
}
const api={designs,limits,build,assess};if(typeof module==='object')module.exports=api;else root.References172=api
})(globalThis);

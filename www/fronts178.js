(function(root){
'use strict';
const node=typeof module==='object',F=node?require('./facade-details'):root.HouseFacadeDetails;
// Suggested display build-ups in mm. Both figures are editable per face.
// A palette key is a texture family, not a specification of the product.
const finishes=[
 ['جوتن • جوتاشيلد ألوان تدوم مطفي','white','f2efe6',.2,15],
 ['صبغ أكريليك خارجي','white','d5cdbc',.3,15],['صبغ سيليكون','white','eee7d8',.3,15],['دهان محبّب','concrete','c7bbae',2,15],
 ['مصيص إسمنتي أبيض','white','f6f3eb',15,0],['لبخ إسمنتي','concrete','c1beb8',20,0],['مايكروسمنت','concrete','a1998d',3,10],
 ['مرمر أبيض معرّق','marble','eeeae3',20,20],['مرمر بيج','marble','d8c4aa',20,20],['مرمر أسود','marble','353436',20,20],
 ['ترافرتين أفقي','travertine','dac5a7',25,20],['حجر عراقي مشذّب','stone','d1b079',35,20],['حجر كلسي','stone','e2d6bd',30,20],
 ['حجر أردني','stone','e5dac6',30,20],['حجر سوري','stone','ccb799',35,20],['حجر رملي','stone','c6aa84',30,20],['بازلت','stone','4c5151',25,20],
 ['گرانيت رمادي','granite','a4a2a1',20,25],['گرانيت أسود','blackgranite','272629',20,25],['حجر صناعي','stone','dfceb0',25,15],
 ['بورسلين ألواح','porcelain','c7c5bd',10,8],['بورسلين فحمي','porcelain','41454a',10,8],['سيراميك خارجي','porcelain','ecd7c5',9,7],
 ['طابوق واجهات','brick','a55c42',60,15],['طابوق فرشي أصفر','brick','d9b67e',35,15],['كلنكر','brick','914936',15,10],
 ['كاشي مزخرف','kashi','538583',12,10],['تراكوتا','brick','ba6b50',25,35],['ألوكو بوند • ألمنيوم مركّب','gray','4b5055',4,40],
 ['ألمنيوم مطلي','gray','333637',2,30],['صاج مجلفن','gray','676e72',1,30],['ستانلس ستيل','gray','a2a8ac',2,25],
 ['نحاس','gray','ab754c',1,30],['خشب معالج','wood','995e3a',19,30],['خشب مركب WPC','wood','855737',22,30],
 ['بديل الخشب ألمنيوم','wood','9d6a43',2,35],['ألواح HPL','wood','604331',8,35],['خشب شناشيل','ornament','6e4a30',25,35],
 ['خرسانة ظاهرة','concrete','9b9996',0,0],['ألواح GRC','white','ece8dd',18,40],['فايبر سمنت','concrete','838487',10,30],
 ['ألواح UHPC','concrete','aca9a2',25,40],['فوم مغلف','foam','f3eee6',35,6],['عزل خارجي مع تشطيب','white','f3eedc',55,6],
 ['زجاج سباندريل معتم','gray','34424e',10,45],['موزاييك','kashi','81705b',7,7],['حجر بورسلاني ملبّد','porcelain','e7e2d9',12,9],['مادة مخصصة','white','ededed',10,10]
];
const names=['إطار عابر ومحور فحمي','صندوق مفتوح وحجر أفقي','جناح متدرّج وريشتان'];
function layer(index,hex,mm,fix){
 const [name,key,color,t,b]=finishes[index];
 return {index,name,material:key+'__'+(hex||color),mm:mm??t,fix:fix??b}
}
const coat=t=>(t.mm+t.fix)/10;
function subtract(a,o){
 let x=Math.max(a.x,o.x),X=Math.min(a.x+a.w,o.x+o.w),z=Math.max(a.z,o.z),Z=Math.min(a.z+a.h,o.z+o.height);
 if(X<=x||Z<=z)return [a];
 return [{...a,w:x-a.x},{...a,x:X,w:a.x+a.w-X},{...a,x,w:X-x,h:z-a.z},{...a,x,w:X-x,z:Z,h:a.z+a.h-Z}].filter(t=>t.w>0&&t.h>0)
}
function skins(g){
 const rows=[];
 for(const f of g.levels)for(const r of f.strips){
  let boxes=[{x:r.x,w:r.w,z:f.z,h:r.height||g.floorHeight}];
  for(const o of f.openings.filter(t=>Math.abs(t.y-r.y)<.001))boxes=boxes.flatMap(a=>subtract(a,o));
  for(const b of boxes)rows.push({...b,y:r.y,unit178:r.unit178,coat178:r.coat178})
 }
 for(const b of g.balconyParts)if(b.coat178)rows.push(b);
 return rows.flatMap((r,i)=>{
  const c=r.coat178,d=coat(c);if(!d)return [];
  const b={x:r.x,z:r.z,w:r.w,h:r.h,unit178:r.unit178,finishName:c.name,kind:'finish178',aux178:true};
  return [[c.fix/10,r.y-c.fix/10,'concrete'],[c.mm/10,r.y-d,c.material]].flatMap(([depth,y,material],j)=>depth>0?[{...b,id:'skin-'+i+'-'+j,y,d:depth,material:material==='concrete'&&!c.mm?c.material:material}]:[])
 })
}
function refresh(g){
 if(!g.front178)return g;
 g.decorativeProjections=skins(g);
 g.spec169.blocks=[...g.balconyParts,...g.decorativeProjections].map(e=>({...e}));
 g.spec169.wallCoreCm=25;g.spec169.wallFaces=g.levels.flatMap(f=>f.strips.map(r=>({...r,z:f.z})));
 g.v9.materials=[...new Set(g.spec169.blocks.map(e=>e.material))];
 return g
}
function build(plan,ref='7452',variant=0,offset=0){
 const g=F.model(plan),{width:W,floorHeight:H,levels}=g,N=levels.length,Z=H*N,parts=[],top=levels.at(-1),ops=levels.flatMap(f=>f.openings),seed=(parseInt(ref,10)||7452)%20;
 const white=layer(0),stone=layer(variant===1?10:[12,7,10,20,11][seed%5]),dark=layer(21);
 const base={modern159:true,modernV3:true,modernV4:true,modernV8:true,modernV9:true,prototype149:true,reviewCamera:true,unifiedMaterial:true,front178:true,composition:'fold'+variant,
  referenceId:String(ref),referenceNotes:['البلان والفتحات ثابتة.'],roofParapet:90,finishes:{main:'white',accent:'stone',gate:'dark',slat:'gray'},lighting:{points:[],temperature:3000},
  optimization:{engine:'178'},v9:{title:names[variant],variant,audit:{openings:ops.length}},balconyParts:parts,decorativeProjections:[]};
 Object.assign(g,base);
 function box(unit,name,x,y,z,w,d,h,material,props={}){
  if(Math.min(w,d,h)<.001)return;
  if(![x,y,z,w,d,h].every(Number.isFinite))throw Error('قياس غير صالح');
  const e={id:'D'+(parts.length+1),kind:unit,type:unit,x,y,z,w,d,h,material,level:Math.min(N-1,Math.max(0,Math.floor(z/H))),unit178:unit,title178:name,...props};
  parts.push(e);return e
 }
 const wall=(id,label,x,y,z,w,h,c)=>box(id,label,x,y,z,w,25,h,c.material,{coat178:{...c},core178:25});
 const open=(x,w,z,h,y)=>ops.some(o=>o.y>=y&&o.x<x+w&&o.x+o.w>x&&o.z<z+h&&o.z+o.height>z);
 const bays=top.strips.filter(r=>r.kind!=='guest').sort((a,b)=>b.w-a.w),bal=[...top.balconies].sort((a,b)=>b.w-a.w)[0];
 const host=bal?bays.find(r=>r.room===bal.room)||bays[0]:bays[0]||top.strips[0];
 if(!host)throw Error('لا يوجد جدار أمامي');
 const left=host.x+host.w/2<W/2;
 for(const f of levels)for(const [j,r] of f.strips.entries()){
  const old=r.y;r.y=Math.max(0,r.y+(r.thickness||25)-25);r.thickness=25;
  for(const o of f.openings)if(o.y===old&&o.x>=r.x&&o.x<r.x+r.w)o.y=r.y;
  r.unit178='wall-'+f.index+'-'+j;
  const focus=r.room===host.room||Math.min(host.x+host.w,r.x+r.w)-Math.max(host.x,r.x)>r.w/2;
  r.coat178={...(f.index===0&&N>1?white:focus?(variant===0?white:dark):variant===0?white:stone)};
 }
 const yWall=host.y,front=Math.max(8,Math.min(bal?bal.y-26:yWall-32,yWall-([155,138,112][variant]+offset+seed%6*4)));
 const mid=Math.min(yWall-27,front+46+variant*6);
 const side=left?1:-1,edge=left?host.x+host.w:host.x;
 const frameBase=N>1?H:0,upper=Z+28,lintel=Z-18;
 // Find an uninterrupted vertical band, using every floor's real openings.
 function slot(target,z,h,y,preferred,lo=6,hi=W-6){
  let spans=[[Math.max(lo,6),Math.min(hi,W-6)]];
  for(const o of ops.filter(o=>o.y>=y&&o.z<z+h&&o.z+o.height>z))spans=spans.flatMap(([x,X])=>[[x,Math.min(X,o.x-7)],[Math.max(x,o.x+o.w+7),X]]).filter(([a,b])=>b-a>=25);
  return spans.filter(([a,b])=>b-a>=25).map(([a,b])=>{let w=Math.min(preferred,b-a),x=Math.max(a,Math.min(target-w/2,b-w));return {x,w,err:Math.abs(x+w/2-target)}}).sort((a,b)=>a.err-b.err)[0]
 }
 const clear=front+25<yWall,post=slot(edge-side*17,frameBase,lintel-frameBase,front,variant===0?54:36);
 let x0=Math.max(5,host.x-(left?8:35)),x1=Math.min(W-5,host.x+host.w+(left?35:8));
 if(post&&post.err<125){if(left)x1=post.x+post.w;else x0=post.x}
 const width=x1-x0;
 const crown=variant===0?95:variant===1?53:120;
 if(clear&&width>100){
  const start=Math.max(3,x0-(left?8:crown)),end=Math.min(W-3,x1+(left?crown:8));
  const frame='frame178',title='الإطار الخارجي';
  // The soffit and the return are thin plates. The space behind stays hollow.
  if(post&&post.err<125&&post.x>=x0&&post.x+post.w<=x1){
   wall(frame,title,post.x,front,frameBase,post.w,lintel-frameBase,white);
   let returnX=left?post.x+post.w-25:post.x;
   box('return178','رجعة جانبية',returnX,front+25,frameBase,25,yWall-front-25,lintel-frameBase,'white',{lateral178:true,core178:25})
  }
  wall(frame,title,start,front,lintel,end-start,upper-lintel,white);
  box('soffit178','سقف مجوّف',start,front+25,lintel,end-start,yWall-front-25,20,'white',{plate178:true});
  if(N>1&&!open(x0,width,H-35,35,front)){
   wall(frame,title,x0,front,H-35,width,35,white);
   box('base178','بلاطة البروز',x0,front+25,H-20,width,Math.max(0,(bal?.y??yWall)-front-25),20,'white',{plate178:true})
  }
  for(let k=0;k<3;k++)box('v8-downlight-led','سبوت',start+(end-start)*(k+.5)/3-4,front+29,lintel-3,8,8,3,'led',{aux178:true});
  // Carry the accent above vehicle and pedestrian clearances, with a narrower stem only in a free strip.
  const border=left?x1:x0;
  const axis=slot(border+side*32,frameBase,upper+48-frameBase,mid,variant===1?114:97,left?border+2:6,left?W-6:border-2);
  if(axis&&axis.err<155&&mid>front+25){
   const c=variant===1?stone:dark,title='الجدار الرأسي المتداخل';
   wall('spine178',title,axis.x,mid,frameBase,axis.w,Z+76-frameBase,c);
   const x=left?axis.x+axis.w-25:axis.x;
   box('spine-return178','رجعة المحور',x,mid+25,frameBase,25,yWall-mid-25,Z+76-frameBase,c.material,{core178:25,lateral178:true});
   if(N>1){
    const stem=slot(border,0,H,mid,axis.w,axis.x,axis.x+axis.w);
    if(stem&&!g.fence.gates.some(b=>b.x<stem.x+stem.w&&b.x+b.w>stem.x))
     wall('spine178',title,stem.x,mid,0,stem.w,H,c);
   }
  }
  const screen=slot(variant===0?(left?x0+48:x1-48):edge-side*76,frameBase,lintel-frameBase,front+33,variant===2?43:66,x0+6+(left?0:65),x1-6-(left?65:0));
  if(screen&&screen.w>=28&&screen.x>=x0&&screen.x+screen.w<=x1){
   for(let j=0;j<Math.floor(screen.w/10);j++)box('slat178','شريحة معدنية',screen.x+j*10,front+31,frameBase,4,10,lintel-frameBase,'dark')
  }
 }
 if(variant!==1&&N>1){
  for(let j=0;j<2;j++){
   const x=left?W-45-40*j:20+40*j,y=Math.max(4,Math.min(front+20,Math.min(...bays.filter(r=>r.x<x+25&&r.x+r.w>x).map(r=>r.y))-30));
   if(!open(x,25,H,Z-H,y)){
    wall('blade'+j,'ريشة رأسية',x,y,H,25,Z-H+66,white);
    const behind=bays.find(r=>r.x<=x+12&&r.x+r.w>=x+12);
    if(behind)box('blade-side'+j,'رجعة الريشة',x,y+25,H,25,behind.y-y-25,Z-H+66,'white',{core178:25,lateral178:true})
   }
  }
 }
 for(const [j,r] of top.strips.entries()){
  if(r.kind==='guest')continue;
  const h=r===host?82+seed%3*15:variant===2?138:105;
  wall('roof'+j,'ستارة السطح',r.x,r.y+8,Z,r.w,h,variant===1&&r!==host?stone:white)
 }
 for(const f of levels)for(const b of f.balconies){
  box('transparent-guard','محجر زجاج',b.x,b.y,f.z,b.w,3,b.parapet,'glass',{balcony:b.id});
  box('guard-top','درابزين',b.x,b.y-1,f.z+b.parapet,b.w,5,4,'dark',{balcony:b.id,aux178:true})
 }
 for(const gate of g.fence.gates){
  for(let j=0;j<16;j++)box('gate-slat','بوابة',gate.x,1,j*gate.height/16,gate.w,5,gate.height/16-1.4,'dark',{aux178:true});
  for(const x of [gate.x,gate.x+gate.w-5,gate.x+gate.w/2-2])box('gate-post','بوابة',x,0,0,5,7,gate.height,'gray',{aux178:true})
 }
 for(const [j,r] of g.fence.walls.entries()){
  r.material=j%2?'white':variant===1?'travertine':'lightgray';
  if(r.w>92)box('ground-integrated-planter','حوض زراعة',r.x+10,26,r.height-27,r.w-20,25,32,'white',{aux178:true})
 }
 g.spec169={unit:'cm',reference:ref,variant,seed,floors:N,widthCm:W,lengthCm:g.length,floorHeightCm:H,planes:[{role:'frame',recessCm:clear?yWall-front:0}],levels:levels.map(f=>({floor:f.index,materials:[]})),balconies:levels.flatMap(f=>f.balconies).map(b=>({projectionCm:b.h})),windowAreaRatio:ops.filter(o=>o.kind==='window').reduce((a,b)=>a+b.w*b.height,0)/(W*Z)};
 return refresh(g)
}
const api={build,layer,coat,refresh,finishes,names};if(node)module.exports=api;else root.Fronts178=api
})(globalThis);

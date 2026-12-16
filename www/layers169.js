/* Street coordinates in cm. Existing floor geometry is read-only. */
(function(root){
'use strict';
const node=typeof module==='object', C=node?require('./facade-composer-v8'):root.HouseFacadeComposerV8,
 V=node?require('./facade-v9'):root.HouseFacadeV9,B=node?require('./facade-massing-v5'):root.HouseFacadeMassingV5;
// feature, preferred frame side, accent, frame reach, upper band height, fin pitch
const profiles={
7452:['wing',1,'stone',142,48,16],7453:['tower',1,'brick',155,66,13],
7454:['panel',-1,'travertine',110,54,17],7455:['blade',0,'white',168,60,10],
7456:['float',0,'wood',125,32,15],7457:['box',0,'travertine',182,65,10],
7458:['belt',-1,'travertine',115,43,13],7459:['step',1,'white',160,50,12],
7460:['portal',0,'brick',135,58,15],7461:['axis',1,'travertine',155,60,11],
7462:['corner',-1,'concrete',143,52,14],7463:['stonebox',0,'travertine',135,59,13],
7464:['twins',0,'travertine',130,57,16],7465:['woodroof',0,'wood',104,45,17],
7466:['wrap',1,'white',166,63,14],7467:['shaft',1,'stone',145,51,15],
7468:['plate',0,'travertine',150,35,14],7469:['screen',-1,'travertine',153,54,9],
7470:['deep',0,'brick',192,68,12],7471:['strata',0,'travertine',125,41,15]};
const titles=['صندوق غائر','جناح ممتد','محور رأسي'];
function alternatives(plan,id,want='both',prefs={},seed=Math.floor(Math.random()*4294967296)){
 const s=V.get(id),c=C.context(plan),{W,H,Z,N,Lg}=c,bs=C.bays(c).filter(b=>!b.guest);
 if(!bs.length)throw Error('لا يوجد جدار أمامي صالح');
 const [feature,side,finish,reach,band,pitch]=profiles[s.ref],r={...s.recipe,...prefs,guard:'glass',gate:'hslat'};
 const base=C.compose(plan,r,0,want),garage=c.paths.find(q=>q.kind==='garage');
 const overlap=b=>garage?Math.max(0,Math.min(b.ex1,garage.x+garage.w)-Math.max(b.ex0,garage.x)):0;
 const hero=bs.slice().sort((a,b)=>((!!b.bal.length-!!a.bal.length)*W*2+(side?side*(b.x0-a.x0):overlap(b)-overlap(a))))[0];
 const cutters=[...c.clear,...c.walk,...c.mass,...c.paths.map(p=>({...p,y:c.ft,d:Math.max(0,p.d-c.ft)}))];
 return titles.map((title,v)=>{
 let rand=(seed^Number(s.ref)^(v<<24))>>>0;
 const jitter=k=>Math.floor(((rand=(Math.imul(1664525,rand)+1013904223)>>>0)/4294967296)*k);
 const accent=prefs.accent||finish, frame=prefs.main||(feature==='stonebox'?'travertine':'white');
 const solids=[],roles=[],balconies=[],guards=[];
 function add(kind,x,y,z,w,d,h,material){
   w=Math.min(W,x+w)-Math.max(0,x);d=Math.min(Lg,y+d)-Math.max(0,y);
   if(Math.min(w,d,h)<1.5||z<0)return;
   solids.push({kind,type:kind,x:Math.max(x,0),y:Math.max(y,0),z,w,d,h,material,level:Math.min(N-1,Math.floor((z+1)/H)),balcony:'BUILDING'});
 }
 function spots(x,y,z,w){
   for(let i=1;i<=3;i++){
    let a=x+Math.round(w*i/4);
    add('v8-downlight',a-6,y,z-4,12,12,4,'dark');add('v8-downlight-led',a-4,y+2,z-6,8,8,2,'led');
   }
 }
 const depth=reach+[0,-35,30][v]+jitter(22), top=band+jitter(10);
 const axis=hero.ex0>0?hero.ex0-25:hero.ex1;
 if(v===2||['tower','blade','wing','step','shaft','axis','portal','deep','wrap','twins'].includes(feature)){
   let width=(feature==='wing'?92:feature==='shaft'?67:37)+jitter(15);
   let x=v===2||['axis','portal','deep','twins'].includes(feature)?Math.max(0,Math.min(W-width,axis-9)):0;
   const y=Math.max(0,Math.min(...bs.map(b=>b.y))-depth+20);
   add('v8-spine',x,y,0,width,Math.max(...bs.map(b=>b.yMax))-y+10,Z+125+jitter(44),v===2&&finish==='white'?'stone':accent);
 }
 if(garage){
   const x=garage.x-3,w=garage.w+6;
   add('garage-canopy',x,0,H-50,w,c.groundY(x,x+w),48,'white');
   spots(x,28,H-50,w);
 }
 for(const f of c.m.levels)for(const b of f.balconies){
   balconies.push({floor:f.index,x:b.x,width:b.w,projectionCm:b.projection??b.h,recessCm:(b.wallY??b.y+b.h)-b.y});
   function guard(kind,x,y,z,w,d,h,material){guards.push({kind,type:kind,x,y,z,w,d,h,material,level:f.index,balcony:b.id});}
   guard('transparent-guard',b.x+2,b.y+1,f.z,b.w-4,2,100,'glass');
   guard('v8-guard-top',b.x,b.y,f.z+100,b.w,5,4,'dark');
   for(const x of [b.x,b.x+b.w-2])guard('transparent-guard',x,b.y,f.z,2,b.h-2,100,'glass');
 }
 const ribbon=['belt','float','woodroof','plate','strata'].includes(feature);
 for(const b of bs){
   const main=b===hero, framed=main||b.bal.length||feature==='twins';
   const l=b.ex0===0?0:b.ex0-12,u=b.ex1===W?W:b.ex1+13,w=u-l;
   const overCar=overlap(b)>b.w*.45;
   const y=Math.max(0,b.y-(framed?depth:55+jitter(30))-(overCar&&framed?Math.max(0,b.y-depth-145)*.70:0));
   const crownY=b.yMax+35+jitter(60);
   add('roof-setback',l,crownY,Z,w,40,120+(main?0:30),feature==='woodroof'?'wood':main?'white':accent);
   for(const f of c.ups){
     const z=f.z,end=z+H,face=Math.min(b.y, y+(feature==='step'||v===1?Math.max(0,f.index-1)*43:0));
     const back=b.yMax, d=back-face, t=framed?top:32;
     roles.push({role:main?'frame':'wing',floor:f.index,x:l,width:w,face,wall:b.y,recessCm:b.y-face});
     if(!framed && ['corner','wrap','step','plate','portal','blade'].includes(feature)){
       const x=feature==='wrap'?u-38:l,offset=Math.max(0,face-55);
       add('v8-wing-jamb',x,offset,feature==='portal'?0:z-30,38,back-offset,feature==='portal'?end+56:H+86,'white');
       add('v8-wing-top',l,offset,end-27,w,back-offset,feature==='step'?92:54,'white');
       if(feature!=='corner')add('v8-wing-base',l,offset,z-32,w,back-offset,32,feature==='plate'?'wood':'white');
       add('v8-wing-wall',l,back-15,z,w,15,H,feature==='portal'?'brick':feature==='blade'?'concrete':accent);
       continue;
     }
     if(!framed){
       const inset=feature==='panel'?42:v===1?32:10;
       if(feature==='panel'||feature==='screen'){
         const start=l+w*.46;
         add('v8-raised-panel',start,Math.max(0,face-77),z+8,u-start-13,d+77,H+20,accent);
       }
       const raised=['wing','shaft','tower'].includes(feature);
       add('v8-box',l+inset,face,raised?0:z+30,w-2*inset,d,raised?end+80:H-43,accent);
       if(feature==='screen'||feature==='blade'||v===1){
         for(let k=0;k<5;k++)add('v8-screen-fin',u-88+14*k,Math.max(0,face-18),z,6,18,H,feature==='blade'?'white':'dark');
       }
       add('v8-box-crown',l,face+15,end-13,w,d,66,'white');
       continue;
     }
     const ext=(v===1||ribbon)?Math.round(W*(ribbon?.85:.24)):0;
     const x=Math.max(0,l-ext),right=Math.min(W,u+ext);
     if(['strata','woodroof','float'].includes(feature)){
       const shelf=Math.max(0,Math.min(...bs.map(a=>a.y),face)-55);
       add('v8-fascia',0,shelf,end-17,W,back-shelf,49,'white');
       add('v8-frieze',0,shelf+19,end+32,W,back-shelf,feature==='woodroof'?73:27,'wood');
     }
     if(v===1||feature==='belt'||feature==='strata')add('v8-brow',x,Math.max(0,face-29),end-22,right-x,d+29,30,frame);
     if(v===2||feature==='portal'){
       const off=l>0?l:u-32;
       add('v8-portal',off,Math.max(0,face-25),0,32,d+25,end+70,frame);
     }
     add('v8-frame-top',x,face,end-33,right-x,d+6,t,frame);
     if(N>1)add('v8-frame-slab-edge',l,face,z-48,w,d+4,48,frame);
     const jamb=feature==='blade'?34:24;
     for(const a of [l,u-jamb]){
       if((feature==='corner'||feature==='wrap'||ribbon)&&a===l)continue;
       add('v8-frame-jamb',a,face,z,jamb,d,H-33,frame);
     }
     if(d>42){
       spots(l,face+17,end-33,w);
       add('soffit-inset',l+25,face+12,end-36,w-50,d-24,3,feature==='plate'?'wood':'concrete');
     }
     let gaps=[[l+30,u-30]];
     for(const o of c.ops.filter(o=>o.level===f.index))gaps=gaps.flatMap(([a,k])=>[[a,Math.min(k,o.x-9)],[Math.max(a,o.x+o.w+9),k]].filter(([i,j])=>j-i>=22));
     const gap=gaps.sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0];
     if(gap&&d>25){
       const count=Math.min(6+v*2+jitter(3),Math.floor((gap[1]-gap[0])/pitch));
       for(let i=0;i<count;i++)add('v8-screen-fin',(v===1?gap[0]:gap[1]-count*pitch)+i*pitch,face+5,z,feature==='screen'?6:4,16,H-33,prefs.screen||(feature==='tower'?'wood':'dark'));
     }
     add('v8-entry-lining',l,back-5,z,w,5,H-33,feature==='woodroof'?'wood':'concrete');
   }
 }
 if(ribbon||v===1){
   const y=Math.max(0,hero.y-depth-10);
   add('v8-band',0,y,Z-13,W,Math.max(20,hero.y-y),18,feature==='belt'?accent:'wood');
   if(feature==='strata'||feature==='plate')add('v8-band',0,0,H-66,W,65,20,accent);
 }
 const valid=t=>Math.min(t.w,t.h,t.d)>=1.5;
 const shell=B.union(solids.flatMap(e=>cutters.reduce((a,q)=>a.flatMap(t=>B.subtract(t,q)),[e]).filter(valid))).filter(valid);
 const parts=[...shell,...guards,...base.parts.filter(e=>/^v8-(gate|pier|plant|coping|plinth|wall-light)/.test(e.kind)).map(e=>({...e}))];
 parts.forEach((p,i)=>p.id='VOL-'+(i+1));
 const g={...c.m,composition:id+'-layers-'+v,modernV9:true,modernV8:true,modernV4:true,modernV3:true,modern159:true,prototype149:true,reviewCamera:true,unifiedMaterial:true,
 finishes:{main:'white',accent,slat:'dark',gate:'dark'},wallAttached:want==='none',roofParapet:c.PAR,fence:base.fence,balconyParts:parts,decorativeProjections:[],lighting:{points:[],temperature:3000},referenceId:s.ref,referenceSimilarity:null,balconyCount:balconies.length,
 referenceNotes:[s.recipe.a.mass,'البروز الزخرفي لا يزيد أرضية الشرفة.'],optimization:{engine:'V10',variant:v},v9:{title,variant:v,family:feature,materials:[frame,accent,'concrete'],roles,added:shell.length}};
 g.v9.audit=V.audit(c,g);
 if(!g.v9.audit.ok)throw Error('تعارض هندسي '+JSON.stringify(g.v9.audit));
 const blocks=parts.map(({id,kind,x,y,z,w,d,h,material})=>({id,kind,x,y,z,w,d,h,material:material||'white'}));
 g.spec169={unit:'cm',reference:String(s.ref),seed,variant:v,feature,floors:N,widthCm:W,lengthCm:Lg,floorHeightCm:H,
 glazingRatio:c.ops.filter(o=>o.kind==='window'||o.glazed).reduce((a,o)=>a+o.w*o.height,0)/(W*Z),
 windowAreaRatio:c.ops.filter(o=>o.kind==='window').reduce((a,o)=>a+o.w*o.height,0)/(W*Z),
 balconies,planes:roles,blocks,levels:c.m.levels.map(f=>({floor:f.index,materials:[...new Set(blocks.filter(t=>t.z<(f.index===N-1?Infinity:f.z+H)&&t.z+t.h>f.z).map(t=>t.material))]}))};
 return g;
 });
}
const api={profiles,alternatives};if(node)module.exports=api;else root.DarLayers169=api;
})(globalThis);

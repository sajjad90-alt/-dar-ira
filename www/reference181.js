(function(root){
'use strict';
// Reference 7454. Locate the two gallery reveals outside the glazing envelope.
// The opening clearances, walking surfaces and garage are also cut by layers169.
function twins({c,v,add,spots,roles,guards,balconies}){
 const {W,H,Z,N,ups}=c,stone='travertine',white='white',base=N>1?H:0;
 const x=t=>Math.round(t*W),clip=(a,l,r)=>Math.max(l,Math.min(a,r));
 const sides=[[],[]];
 for(const f of ups)for(const s of f.strips.filter(s=>s.w>45)){
  const j=s.x+s.w/2<W/2?0:1;
  for(const o of f.openings)if(o.room===s.room&&o.x>=s.x&&o.x+o.w<=s.x+s.w)sides[j].push(o)
 }
 const min=(a,t)=>Math.min(t,...a.map(o=>o.x-9)),max=(a,t)=>Math.max(t,...a.map(o=>o.x+o.w+9));
 const leftEnd=max(sides[0],x(.38)),rightStart=min(sides[1],x(.637));
 const seam=clip(x([.49,.455,.535][v]),Math.max(x(.38),Math.min(x(.54),leftEnd+7)),Math.max(x(.45),rightStart-22));
 const l=clip(min(sides[0],x(.061)),14,x(.079)),r=clip(max(sides[1],x(.905)),x(.885),W-15);
 const a=clip(rightStart,seam+14,x(.669)),b=clip(Math.max(x(.59),seam+50),seam+14,x(.73));
 const y=Math.max(6,Math.min([15,8,21][v],...ups.flatMap(f=>f.balconies.map(b=>b.y-24))));
 const mid=y+[53,76,41][v],rear=mid+105;
 const back=Math.max(mid+45,...ups.flatMap(f=>f.strips.filter(s=>s.w>42).map(s=>s.y+9)));
 const z=Z-42,top=Z+[94,82,116][v],topR=Z+[62,55,73][v];
 const block=(k,L,R,Y,D,B,T,m=white)=>{if(R>L&&T>B&&D>0)add('ref7454-'+k,L,Y,B,R-L,D,T-B,m)};
 // A deep projecting stone window ring and a white, offset C on its own plane.
 block('frame',seam,W,y,back-y,z,topR,stone);
 block('frame-outer',r,W,y,back-y,base,z,stone);
 block('frame-jamb',seam,a,y,back-y,base,z,stone);
 if(base)block('frame-sill',seam,W,y,back-y,base-53,base,stone);
 block('return',0,l,mid,back-mid,0,top);
 if(base)for(const [x0,x1] of [[0,25],[W-25,W]]){
  const wall=c.groundY(x0,Math.min(W,x1+35));
  block('ground-return',x0,x1,mid,Math.max(25,wall-mid+25),0,base-58)
 }
 block('frame-left',0,b,mid,back-mid,z-4,top);
 if(base)block('frame-sill-left',0,b,mid,back-mid,base-58,base);
 block('coping',0,b,mid-3,30,top,top+5,'white');
 block('coping-right',seam,W,y-3,32,topR,topR+4,stone);
 for(const [X,Y] of [[0,mid],[W-25,y+8]])block('roof-fin',X,X+25,Y,back-Y+85,Z,top+39);
 // The roof pavilion is a recessed shadow box, not a solid white panel.
 const L=x([.385,.33,.46][v]),R=x([.908,.82,.946][v]),t=top+[101,112,86][v];
 block('crown',L,R,rear,141,t-37,t);
 block('crown-side',R-21,R,rear,141,Z,t-37);
 block('crown-inset',L,R-21,rear+101,25,Z,t-37,'concrete');
 block('crown-left',L,L+17,rear,101,Z,t-37);
 block('crown-coping',L,R,rear-3,145,t,t+4);
 for(const f of ups){
  for(const s of f.strips.filter(s=>s.w>40&&s.kind!=='guest')){
   const left=s.x+s.w/2<W/2,face=Math.min(s.y,left?mid:y);
   block('lining',s.x,s.x+s.w,s.y-6,6,f.z,f.z+H,left?'concrete':'beige');
   roles.push({role:roles.length?'wing':'frame',x:s.x,width:s.w,face,wall:s.y,recessCm:s.y-face,floor:f.index})
  }
  if(f.index>1){block('slab-left',l,seam,mid,back-mid,f.z-44,f.z);block('slab-right',a,r,y,back-y,f.z-44,f.z,stone)}
  if(!f.index)continue;
  const low=f.z+6,high=f.z+H-46;
  // Each metallic veil is sized to a free strip OUTSIDE the actual opening.
  for(const [X,X2,Y,isLeft] of [[l,seam,mid,true],[a,r,y,false]]){
   const room=f.openings.filter(o=>o.x<X2&&o.x+o.w>X);
   let from=isLeft?X+8:Math.max(X+4,...room.map(o=>o.x+o.w+6));
   let to=isLeft?Math.min(X2-3,...room.map(o=>o.x-6)):X2-6;
   const span=Math.min(x(.115),to-from);
   if(span<9)continue;
   from=isLeft?to-span:from;to=from+span;
   const yScreen=Math.max(3,Math.min(Y+20,...f.balconies.filter(b=>b.x<to&&b.x+b.w>from).map(b=>b.y-13)));
   const pitch=span/Math.max(3,Math.round(span/5.4));
   for(let X=from;X<=to-2;X+=pitch)block('screen-fin',X,X+2.5,yScreen,10,low,high,'dark');
   for(const h of [low,high-4])block('screen-rim',from,to,yScreen,11,h,h+4,'dark');
  }
  for(const b of f.balconies){
   balconies.push({floor:f.index,x:b.x,width:b.w,projectionCm:b.h,recessCm:b.h});
   function rail(kind,x,Y,z,w,d,h,material){
    guards.push({kind,type:kind,x,y:Y,z,w,d,h,material,level:f.index,balcony:b.id})
   }
   for(const [kind,Z0,h,m] of [['transparent-guard',f.z,99,'glass'],['ref-guard-top',f.z+99,5,'dark']]){
    rail(kind,b.x,b.y,Z0,b.w,4,h,m);
    for(const X of [b.x,b.x+b.w-4])rail(kind,X,b.y,Z0,4,b.h,h,m)
   }
  }
 }
 if(!roles.length)roles.push({role:'frame',x:0,width:W,face:0,wall:0,recessCm:0,floor:0});
 if(base){
  for(const [X,Y] of [[l,mid],[a,y]]){
   const w=X===l?seam-l:r-a;
   spots(X,Y+60,z-3,w)
  }
 }
 return ['إطار حجري أمامي، كتلة بيضاء متداخلة، شاشات طرفية وتاج غائر.']
}
const api={twins};if(typeof module==='object')module.exports=api;else root.Ref181=api
})(globalThis)

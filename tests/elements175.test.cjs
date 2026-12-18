const A=require('node:assert/strict'),D=require('../www/project156'),L=require('../www/layers169'),I=require('../www/iraqi'),V=require('../www/facade-v9'),B=require('../www/facade-massing-v5'),M=require('../www/materials170');
const p=I.generate({width:1000,length:2000,floors:2,beds:2,garage:true},'balanced','right').plans[0];
let count=0,merged=0;
for(const s of V.styles)for(const g of L.alternatives(p,s.id,'both',{},174)){
 const before=JSON.stringify(g),c=D.catalog(g);
 A.equal(c.list.flatMap(t=>t.openings||[]).length,g.levels.flatMap(l=>l.openings).length);
 A(!c.list.some(t=>/^فتحة (شباك|باب)$/.test(t.name)));
 const wall=c.list.find(t=>t.room.includes('استقبال'));
 A.equal(wall.openings.length,4);A.equal(wall.w,420);A.equal(wall.h,648);
 A(D.wall175(wall).includes('80 × 220'));A(D.wall175(wall).includes('85 × 150'));
 const multi=c.list.filter(t=>!t.base&&t.e.sections175);
 for(const a of multi){
  A(a.e.sections175.every(t=>t.y>=a.y-.001&&t.y+t.d<=a.y+a.d+.001));A(a.datum.x>=0);
  A(!/undefined|NaN/.test(D.iso167(a)));merged++
 }
 A(D.pages175(g).find(t=>t.id==='wall-'+wall.code).svg.includes('80 × 220'));
 A.equal(before,JSON.stringify(g));count++
}
for(const [w,h,d,cut] of [[429,79,899,517],[97,718,173,105]]){
 const e={x:0,y:0,z:0,w,h,d,kind:'frame',material:'white',level:0};
 const parts=B.subtract(e,{x:0,y:cut,z:h/2,w,d:d-cut,h:h/2}).map((v,i)=>({...v,id:'P'+i}));
 const g={width:1000,floorHeight:324,finishes:{main:'white'},levels:[0,324].map((z,index)=>({z,index,strips:[]})),balconyParts:parts};
 const c=D.catalog(g);A.equal(c.list.length,1);A.deepEqual([c.list[0].w,c.list[0].h,c.list[0].d],[w,h,d]);
 A(M.replace(g,'white','wood','piece-A').balconyParts.every(t=>t.material==='wood'))
}
console.log(count,'variants;',merged,'assemblies checked')

const D=require('../www/project156'),L=require('../www/layers169'),I=require('../www/iraqi'),V=require('../www/facade-v9'),assert=require('node:assert/strict');
let count=0;
for(const floors of [1,2,3]){
 const p=I.generate({width:1000,length:2000,floors,beds:2,garage:true},'balanced','right').plans[0];
 for(const s of V.styles){
  const g=L.alternatives(p,s.id,'both',{},174)[0],c=D.catalog(g);
  for(const a of c.list){
   assert(Math.abs(a.spans.reduce((v,t)=>v+t.height,0)-a.h)<.01,a.code);
   for(const r of a.spans)assert(Number.isFinite(r.x+r.out+r.base+r.height+r.start+r.end));
   count++
  }
  if(floors===2&&s.ref==7452){
   let a=c.list.find(t=>t.z===0&&t.h>g.floorHeight*2&&!t.base);
   assert(a);assert.deepEqual(a.spans.map(r=>r.i),[0,1,2]);assert(a.spans[0].height===g.floorHeight);
   assert(D.iso167(a,true).includes('polygon'))
  }
 }
}
console.log('V174 slab and component checks',count)
{
 const g={width:1000,floorHeight:324,levels:[0,324].map((z,index)=>({z,index,strips:[{x:25,y:225,w:950,name:'الاستقبال'}],balconies:[],openings:[]})),balconyParts:[{id:'U',kind:'tower',x:161,y:66,z:0,w:132,d:159,h:800}]};
 const a=D.catalog(g).list.at(-1);
 assert.deepEqual(a.spans.map(t=>t.height),[324,324,152]);assert.equal(a.spans[0].x,136);assert.equal(a.spans[1].x,161);assert.equal(a.spans[1].out,159)
}

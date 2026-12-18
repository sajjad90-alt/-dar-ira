const assert=require('node:assert/strict'),D=require('../www/project156');
const levels=[0,324,648].map((z,index)=>({index,z,strips:[{name:['مطبخ','نوم','مكتب'][index],x:0,w:350,y:300,thickness:index?25:30,height:324}],openings:[{x:50,y:300,z:z+90,w:120,height:150,kind:'window'}]}));
const part=(x,y,z,w,h,d)=>({x,y,z,w,h,d,kind:'frame'});
const g={levels,width:1000,floorHeight:324,balconyParts:[
 part(20,125,0,90,500,25),part(110,125,0,270,90,42),
 part(500,126,0,100,400,14),part(370,126,400,360,100,30)]};
const c=D.catalog(g),[a,l,t]=c.list;
assert.equal(c.list.length,3);
assert.deepEqual([a.w,a.h,a.d],[350,972,30]);assert.deepEqual(a.slabs,[0,324,648,972]);
assert.deepEqual(a.openings.map(o=>o.sill),[90,414,738]);
assert.equal((D.wall175(a).match(/stroke-dasharray="8 5"/g)||[]).length,4);
assert.equal(l.edges.length,6);assert.equal(t.edges.length,8);
assert.deepEqual([l.w,l.h,t.w,t.h],[360,500,360,500]);
assert.equal(l.y+1,t.y);assert(l.variable&&t.variable);
assert(!D.pages175(g).some(p=>/NaN|undefined/.test(p.svg)));
console.log('3 floors, 3 windows, L/T contours and 1 cm depth separation passed');
module.exports=g;

const A=require('node:assert/strict'),E=require('../www/engine'),C=require('../www/assistant167'),D=require('../www/project156'),V=require('../www/facade-v9');
const room=(p,id)=>p.rooms.find(r=>r.kind===id);
for(let [s,n] of [['متر',100],['٢٥ سم',25],['نصف متر',50],['۱٫۵ متر',150],['متر وربع',125]])A.equal(C.quantity(C.norm(s)),n);
for(let floors of [1,2,3]){
 let p=E.generate({width:1200,length:2500,beds:2,garage:false,floors}).plans[0],old=JSON.stringify(p);
 let a=C.handle(p,'كبّر عرض الاستقبال متر وصغّر المطبخ');A(!a.review);A.equal(room(a.plan,'rec').w,500);
 let b=C.handle(a.plan,'كبر عرض المطبخ ١ متر وصغر الاستقبال');A(!b.review);A.equal(room(b.plan,'kit').w,room(a.plan,'kit').w+100);A.equal(room(b.plan,'rec').w,400);
 for(let q of [a.plan,b.plan]){
  A.equal(q.config.width,p.config.width);A.equal(q.config.length,p.config.length);A.equal(q.openings.length,p.openings.length);A(q.validation.ok);A.equal(q.levels?.length||0,floors-1);
  for(let f of q.levels||[]){A.equal(q.stair.x,f.stair.x);A.equal(q.stair.y,f.stair.y)}
 }
 A.equal(old,JSON.stringify(p));A.throws(()=>C.handle(p,'كبر المطبخ متر وصغر الاستقبال'));A.throws(()=>C.handle(p,'كبر المطبخ ٢٥ سم وصغر الاستقبال ٥٠ سم'));
 A(!C.handle(p,'حلل المخطط').plan);A.equal(C.handle(p,'ارجع خطوتين').undo,2);
}
const p=E.generate({width:750,length:2000,garage:true,floors:2,beds:1}).plans[0],q=C.handle(p,'كبر الاستقبال نصف متر وصغر المطبخ');
A(q.review);let alt=C.handle(q.plan,'كبر المطبخ متر وصغر الاستقبال');A(alt.review);A.equal(room(alt.plan,'rec').w,350);
A(C.handle(p,'حرك شباك المطبخ ١٠ سم يمين').plan);A(C.handle(p,'اعكس البلان').review);
let g=V.alternatives(p,V.styles[0].id)[0],c=D.catalog(g),s=D.sheets(g);
for(let [i,a] of c.list.entries()){let doc=s[Math.floor(i/3)].svg;A(doc.includes('data-in-place="'+a.code+'"'));A(doc.includes('منظور القطعة'));A(D.pair(c,a).includes(' × '))}
console.log('V167 passed command, approval, floor, opening and dimension tests',c.list.length);

'use strict';
// 1.9.7 reference problems. Every expected value is a closed-form or hand result written
// here independently of the engine. Tolerances are stated next to each comparison.
const assert=require('node:assert/strict'),G=require('../www/deck194'),S=require('../www/structure188');
const c={...S.defaults},log=[];
const close=(name,got,want,tol)=>{const err=Math.abs(got-want)/Math.abs(want);log.push(name+' • المحسوب '+got.toFixed(4)+' • المرجعي '+want.toFixed(4)+' • الخطأ '+(err*100).toFixed(3)+'٪ • المسموح '+(tol*100)+'٪');assert(err<=tol,name+' '+got+' vs '+want)};
const frame={b:.25,h:.3,slab:.2,rc:25,fc:25},EI=4700*5*1000*.2**3/12; // 15666.7 kN·m²/m
function strip(spans,zone){
 const cells=[],supports=[];let x=0;
 spans.forEach((L,k)=>{const n=Math.round(L/25);for(let j=0;j<n;j++)cells.push({x:x+j*L/n,y:0,w:L/n,h:100,z:zone?k:0});x+=L});
 x=0;supports.push({axis:'x',at:0,lo:0,hi:100,t:25});
 for(const L of spans){x+=L;supports.push({axis:'x',at:x,lo:0,hi:100,t:25})}
 return {cells,supports,balconies:[],X:[],Y:[]};
}
// 1. Simply supported one-way strip, L = 4 m, w = 10 kN/m. M = wL²/8, Δ = 5wL⁴/384EI.
{const d=strip([400]),a=G.analyse(d,10,0,0,0,0,frame);
 close('بسيط 4 م • العزم 1.4D',a.pos,1.4*10*16/8,.001);
 close('بسيط 4 م • الترخيم المرن مم',a.zoneDef[0].D,5*10*4**4/(384*EI)*1000,.002);
 close('بسيط 4 م • رد الفعل',d.supports[0].dead,20,.0005);
 assert(a.residual<1e-9);}
// 2. Two equal spans. Interior moment wL²/8, reactions 0.375wL and 1.25wL.
{const d=strip([400,400]),a=G.analyse(d,10,0,0,0,0,frame);
 close('بحران • العزم السالب 1.4D',a.neg,1.4*20,.002);
 close('بحران • رد الوسط',d.supports[1].dead,50,.001);
 close('بحران • رد الطرف',d.supports[0].dead,15,.001);
 close('بحران • الترخيم المرن مم',a.zoneDef[0].D,10*4**4/(185*EI)*1000,.01);}
// 3. Pattern live load on two spans. One span loaded gives +0.0957wL², both give +0.0703wL².
{const d=strip([400,400],true),a=G.analyse(d,0,10,0,0,0,frame);
 close('تحميل متناوب • أقصى عزم موجب 1.6L',a.pos,1.6*.0957*10*16,.01);
 close('تحميل متناوب • العزم السالب بالبحرين',a.neg,1.6*20,.002);
 close('تحميل متناوب • أقصى رد طرفي',d.supports[0].liveMax,.4375*40,.002);
 close('تحميل متناوب • أدنى رد طرفي',d.supports[0].liveMin,-.0625*40,.01);}
// 4. Span 4.95 m, 20 cm slab. Simple, continuous and cantilever under D = 7.4, L = 2 kN/m².
{const rows=[];
 for(const [name,spans] of [['بسيط',[495]],['مستمر ببحرين',[495,495]],['مستمر بثلاثة',[495,495,495]]]){
  const d=strip(spans,true),a=G.analyse(d,7.4,2,0,0,0,frame),E=a.zoneEnv[0].x,F=a.zoneDef[0];
  const z={name,i:0,span:4950,dD:F.D,dL:F.DL,dAll:F.all,MD:E.sD,MDL:E.sDL};
  const s=S.deflect197(c,200,12,150,z);
  rows.push([name,s.MDL,s.gross,s.post,s.ratio]);
  log.push('بحر 4.95 م • '+name+' • عزم خدمي '+s.MDL.toFixed(1)+' kN·m/m • مرن '+s.gross.toFixed(2)+' مم • بعد التركيب '+s.post.toFixed(2)+' من '+s.postLimit.toFixed(2)+' مم • '+(s.ratio*100).toFixed(0)+'٪');
 }
 close('بحر 4.95 بسيط • العزم الخدمي',rows[0][1],9.4*4.95**2/8,.002);
 close('بحر 4.95 بسيط • الترخيم المرن',rows[0][2],5*9.4*4.95**4/(384*EI)*1000,.003);
 assert(rows[1][4]<rows[0][4]&&rows[2][4]<rows[0][4],'الاستمرارية تقلل الترخيم');
 assert(200<4950/20,'قاعدة L/20 وحدها كانت سترفض البحر');
 assert(rows[1][4]<=1,'البحر المستمر 4.95 م يتحقق بالحساب التفصيلي');
 const cant=S.service196({...c,damage:480},{lengthMM:1500,D:7.4,L:3,cant:true,edge:1},12,150);
 log.push('كابولي 1.5 م • بعد التركيب '+cant.post.toFixed(2)+' من '+cant.postLimit.toFixed(2)+' مم');
 close('كابولي • عزم التشقق',cant.Mcr,.62*5*1000*200**2/6/1e6,1e-9);}
// 5. Effective moment of inertia and long-term factor. Hand values for Ø12 at 150, d = 157 mm.
{const k=S.cracked(c,200,12,150);
 close('مقطع متشقق • عمق المحور المحايد مم',k.x,38.927,.001);
 close('مقطع متشقق • Icr',k.Icr,109.12e6,.002);
 const z={name:'يدوي',i:0,span:4000,dD:2,dL:1,dAll:1,MD:5,MDL:8},s=S.deflect197(c,200,12,150,z);
 close('غير متشقق • معامل المدى الطويل',s.lambda,2/(1+50*753.982/157000),1e-6);
 close('غير متشقق • بعد التركيب مم',s.post,1.6127*2.25+1,.001);
 const t=S.deflect197(c,200,12,150,{...z,MD:25,MDL:40});
 close('متشقق • Ie',t.Ie,109.12e6+(666.667e6-109.12e6)*(20.6667/40)**3,.002);}
// 6. Flexural strength of the slab mesh. a = As fy / 0.85 fc b.
{const f=S.flex(c,1000,200,157,30,0,12,false,{count:0,pitch:150});
 close('انحناء • φMn',f.phiM,.9*753.982*420*(157-14.902/2)/1e6,.001);
 close('قص • φVc',f.phiV,.75*.17*5*1000*157/1000,1e-9);}
// 7. Strip footing for 135.2 kN/m service. Width follows service load and bearing only.
{const B=(soil,unit,extra={})=>S.footing({...c,soil,unit,...extra},250,110,25.2)?.B;
 assert.equal(B(150,1),1050);                       // 135.2 / (150 - 10 - 7.5) = 1.020 m
 assert.equal(B(150/9.80665,9.80665),1050);         // tonne-force per m²
 assert.equal(B(150/98.0665,98.0665),1050);         // kgf per cm²
 assert.equal(B(100,1),1650);assert.equal(B(75,1),2400);
 assert.equal(B(150,1,{soilNet:1,df:1,gs:18}),900); // net: 135.2 / (150 + 18 - 17.5)
 assert.equal(B(15,1),undefined);                   // 15 kPa by mistake for 1.5 kgf/cm² cannot pass
 const split=S.footing({...c,soil:150},250,110,25.2),dead=S.footing({...c,soil:150},250,135.2,0);
 assert.equal(split.B,dead.B);
 close('فصل D وL • العزم المصعّد للحالة 110+25.2',split.M,(1.2*110+1.6*25.2)/1.05*(.525-.0625)**2/2,1e-9);
 close('فصل D وL • العزم المصعّد للحالة 135.2+0',dead.M,1.4*135.2/1.05*(.525-.0625)**2/2,1e-9);
 assert(dead.M>split.M);
 log.push('حمل خدمي 135.2 kN/m • العرض 105 سم عند 150 kPa إجمالي، 165 عند 100، 240 عند 75، و90 عند 150 صافٍ. العزم المصعّد يتغير من '+split.M.toFixed(2)+' إلى '+dead.M.toFixed(2)+' kN·m/m بتغيير نسبة الدائم إلى الحي.');}
// 8. Torsion, development and masonry by hand.
{const p=require('../www/engine').generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0];
 const t=S.calculate(p,{soil:150,bh:400,torsion:1}).frames.find(f=>f.beam).beam.detail.torsion;
 close('التواء • Tcr لمقطع 250×400',t.Tcr,.33*5*100000**2/1300/1e6,1e-9);
 close('التواء • φTth',t.Tth,.75*.083*5*100000**2/1300/1e6,1e-9);
 const d=S.develop(c,12);assert.deepEqual([d.ld,d.ldh,d.splice],[480,250,630]);
 const M=S.masonry(c);assert.equal(M.fm,6.89);
 assert.equal(S.masonry({...c,brickClass:3}).fm,0);assert.equal(S.masonry({...c,brickClass:2,mortar:2}).fm,0);
 assert.equal(S.masonry({...c,brickClass:3,fmTest:8}).fm,8);
 const w=S.wallCheck(c,M,250,3000,200,0);
 close('جدار • الإجهاد المسموح Fa',w.Fa,.25*6.89*(1-(3000/(250/Math.sqrt(12))/140)**2),1e-9);
 close('جدار • نسبة الضغط',w.fa/w.Fa,.8/1.5706,.001);}
// 9. Stair weight is conserved between the floor edge, the landing walls and the floor below.
{const p=require('../www/engine').generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0];
 const s=S.stairParts(p.stair,c,1.5);
 for(const k of [0,1])close('درج • اتزان التوزيع '+(k?'الحي':'الدائم'),s.top[k]+s.bottom[k]+s.mid[k],s.total[k],1e-12);}
console.log(log.join('\n'));
console.log('197 bench: '+log.length+' reference comparisons passed');

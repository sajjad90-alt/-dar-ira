'use strict';
// 2.2.0: rules for an Iraqi wall-bearing house. Net bearing with a compacted granular layer,
// boundary strip held by the cross-wall footing, a few footing widths, site spacings,
// one live case, and optional twisting stiffness of the slab.
const assert=require('node:assert/strict'),S=require('../www/structure188'),E=require('../www/engine'),G=require('../www/deck194'),Shop=require('../www/shop210');
assert.equal(S.VERSION,'2.6.0');
for(const k of ['twist','site','subbase','footClasses','lever'])assert.equal(S.defaults[k],0,k+' is opt-in so earlier projects keep their results');
assert.equal(S.defaults.pattern,1);
const close=(a,b,t)=>assert(Math.abs(a-b)<=t,a+' vs '+b);
// ---- 1. Bearing. Hand values for 110 kPa net, 1 m founding depth, 18 kN/m3 soil,
// 10 kPa fill and a 300 mm footing: Q = 128, g = 17.5.
{
 const base={...S.defaults,soil:110,soilNet:1};
 const plain=S.bearing(base);close(plain.need(103),1000*103/110.5,1e-6);close(plain.cap(1000),128,1e-9);
 const layer=S.bearing({...base,subbase:300,subQ:144});
 // layer governs: 103 / (144 + 18 - 17.5). Soil alone: (103 - 128 x 0.3) / 110.5.
 close(layer.need(103),1000*103/144.5,1e-6);assert(1000*(103-128*.3)/110.5<layer.need(103));
 close(layer.cap(750),Math.min(162,128*1.05/.75),1e-9);
 // A weak layer value never lets the footing be narrower than the layer allows.
 assert(S.bearing({...base,subbase:300,subQ:90}).need(103)>plain.need(103));
 // Gross bearing subtracts the footing and the fill.
 close(S.bearing({...S.defaults,soil:110}).need(103),1000*103/92.5,1e-6);
}
// ---- 2. Twisting stiffness against the simply supported square plate.
// Timoshenko, uniform load: centre moment 0.0368 q a2 at nu = 0 and 0.0479 at nu = 0.3,
// centre deflection 0.00406 q a4 / D. The torsionless grid must stay above both.
{
 const a=500,r={x:0,y:0,w:a,h:a,name:'p',kind:'bed'},floor={rooms:[r],config:{width:a,length:a,outer:0,inner:0}};
 const faces=[['x',0],['x',a],['y',0],['y',a]].map(([axis,at])=>({axis,center:at,at,lo:0,hi:a,thickness:1,sign:at>0}));
 const run=twist=>G.analyse(G.geometry(floor,null,[{r}],faces,{closed:true,mesh:25}),10,0,0,0,0,{b:.25,h:.3,slab:.2,rc:25,fc:25},{twist,single:true});
 const q=10,L=5,k=1.4*q*L*L,mid=o=>Math.max(...o.field.filter(m=>Math.abs(m.x+(m.axis==='x'?m.l/2:0)-a/2)<25&&Math.abs(m.y+(m.axis==='y'?m.l/2:0)-a/2)<25).map(m=>m.pos))/k;
 const flat=run(0),tw=run(1);
 for(const o of [flat,tw])close(o.sum[0],q*L*L,1e-6); // every kN reaches the walls
 assert(mid(flat)>.0625-1e-9,'torsionless grid carries at least q a2 / 16 at the centre');
 assert(mid(tw)>.0368&&mid(tw)<.0479,'centre moment inside the plate range • '+mid(tw).toFixed(4));
 assert(tw.grossMM<.7*flat.grossMM);
 // Twisting brings a corner moment that the torsionless grid does not have.
 assert(flat.neg<1e-9);assert(tw.neg/k>.03);
}
// ---- 3. Whole houses.
const NEW={soil:110,soilNet:1,brick:18,eco:1,zoned:1,bar:12,prefer:1,pattern:0,site:1,subbase:300,footClasses:3,lever:1};
const layers=()=>{const l=S.layers();l[6].roof=0;return l};
const lines=[];
for(const [w,l,f,g] of [[1000,2000,2,false],[1100,1100,2,false],[1250,2000,1,true]]){
 const p=E.generate({width:w,length:l,garage:g,beds:w*l<1.3e6?1:2,floors:f}).plans[0];
 const old=S.solve(p,{soil:110,eco:1,zoned:1,bar:12,prefer:1}).result,sol=S.solve(p,NEW,layers()),a=sol.result;
 assert.equal(old.status.fail,0);assert.equal(a.status.fail,0);
 const widthOf=x=>x.strap?.ok?x.strap.B:x.combined?.ok?x.combined.B:x.foot?.B||0;
 // One live case is allowed here: live does not exceed three quarters of dead.
 for(const d of a.decks)assert(Math.max(a.c.balLive,a.c.stairLive,d.L)<=.75*d.D);
 // Few widths, each wall still within the allowable contact pressure.
 const widths=[...new Set(a.walls.filter(x=>!x.combined?.ok&&widthOf(x)).map(widthOf))];
 assert(widths.length<=3,'at most three strip widths • '+widths.join('/'));
 for(const x of a.checks)if(x.id.startsWith('F-'))assert.notEqual(x.status,'fail',x.id+' '+x.name);
 const br=S.bearing(a.c);
 for(const x of a.walls)if(x.foot&&!x.combined?.ok){const B=widthOf(x),R=x.strap?.ok?x.strap.Rb:x.max;assert(B+1e-6>=br.need(R)-50,'width covers the bearing need');assert(R*1000/B+br.g<=br.cap(B)+1e-6)}
 assert(Math.max(...a.walls.map(widthOf))<Math.max(...old.walls.map(widthOf)),'net bearing and the granular layer narrow the widest strip');
 // Boundary strips are held by the cross-wall footing, no separate strap.
 const edges=a.walls.filter(x=>x.edge&&x.strap?.ok);
 assert(edges.length>0);
 for(const x of edges){assert(x.strap.lever&&!x.strap.beam,'cross-wall footing is the lever');assert(x.strap.lever.phiM>=x.strap.M-1e-9);assert([300,400].includes(x.strap.lever.h))}
 const m=S.summary(a);
 assert(m.unifiedFoot.lever&&!m.unifiedFoot.strap);assert(m.unifiedFoot.kinds.some(k=>k.kind==='طرفي'));
 // Site spacings.
 const s=a.common.slab;assert.equal(s.pitch%50,0);assert.equal(s.top.pitch%50,0);
 for(const k of m.unifiedFoot.kinds)assert.equal(k.tiePitch%25,0);
 for(const b of m.beams)assert.equal(b.stirrup%25,0,b.kind+' '+b.stirrup);
 // Shop drawings still build, with the tie shown and nothing left unverified.
 const M=Shop.model(p,a),doc=Shop.document(M);
 assert(M.ready&&M.lever&&doc.includes('ربط الأساس الطرفي')&&!doc.includes('تفصيل الشدّاد'));
 assert(Shop.detail(M,'lever').includes('الحديد العلوي الإضافي'));
 for(const wd of ['خارج الحساب','غير محسوم','لم يتحقق','مستبعد','افتراض'])assert(!doc.replace(/<[^>]+>/g,' ').includes(wd));
 lines.push(w/100+'×'+l/100+' م '+f+' ط • أعرض أساس '+Math.max(...old.walls.map(widthOf))/10+' → '+Math.max(...a.walls.map(widthOf))/10+' سم • عروض '+widths.sort((x,y)=>x-y).map(v=>v/10).join('/')+' • خرسانة '+old.quantities.concrete.toFixed(1)+' → '+a.quantities.concrete.toFixed(1)+' م³ • حديد '+old.quantities.steel.toFixed(0)+' → '+a.quantities.steel.toFixed(0)+' كغم');
 // Twisting stiffness is available and verifies, and it is measured, not assumed, to cost top steel.
 if(w===1000){
  const t=S.solve(p,{...NEW,twist:1},layers()).result;
  assert.equal(t.status.fail,0);
  assert(Math.max(...t.decks.map(d=>d.neg))<Math.max(...a.decks.map(d=>d.neg)),'peak hogging drops with twisting stiffness');
  const cover=x=>x.common.slab.tops.reduce((q,r)=>q+r.w*r.h,0);
  assert(cover(t)>cover(a),'top bars spread wider once twisting moments are designed for');
  lines.push('  مع صلابة الالتواء • حديد '+t.quantities.steel.toFixed(0)+' كغم');
 }
 // A lever that cannot verify falls back to a strap whose main steel is on top.
 if(w===1000){
  const weak=S.calculate(p,{...sol.settings,soil:60,subbase:0},layers());
  for(const x of weak.walls)if(x.strap?.beam){assert(!x.strap.lever);assert(x.strap.beam.count>=2)}
 }
}
console.log('220 house rules: bearing, granular layer, lever, width classes, site spacing, single live case, twisting option OK\n'+lines.join('\n'));

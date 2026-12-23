/* Dar Iraq 2.3.0 • One dimension sheet for the street facade.
   Reads the facade geometry (cm) and draws a single elevation: level chain on the left,
   one horizontal chain per floor and the overall width below, every opening tagged, and
   the setback of each wall from the street written on it. One schedule lists the openings. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const m=v=>(v/100).toFixed(2),floorName=i=>['الأرضي','الأول','الثاني'][i]||'طابق '+i;
function openings(g){
 const n={window:0,door:0},out=[];
 g.levels.forEach((l,i)=>{for(const o of [...l.openings].sort((a,b)=>a.x-b.x)){
  const k=o.kind==='door'?'door':'window';n[k]++;
  out.push({tag:(k==='window'?'ش':'ب')+n[k],kind:k,level:i,x:o.x,w:o.w,h:o.height,z:o.z,sill:o.z-l.z,y:o.y});
 }});
 return out;
}
// Chain points of one floor: wall ends and opening jambs, without repeats.
function chain(g,i){
 const l=g.levels[i],s=new Set([0,g.width]);
 for(const t of l.strips){s.add(t.x);s.add(t.x+t.w)}
 for(const o of l.openings){s.add(o.x);s.add(o.x+o.w)}
 return [...s].filter(v=>v>=0&&v<=g.width).sort((a,b)=>a-b);
}
function svg(g){
 const W=g.width,FH=g.floorHeight||324,PAR=g.roofParapet||0,N=g.levels.length,top=FH*N+PAR,mx=170,my=60,S=[];
 const X=x=>mx+x,Y=z=>my+top-z;
 const line=(x1,y1,x2,y2,c='#9aa',w=1.5,d='')=>S.push('<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'"'+(d?' stroke-dasharray="'+d+'"':'')+'/>');
 const text=(x,y,t,s=20,c='#fff',a='middle',b=false)=>S.push('<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+c+'" text-anchor="'+a+'" dominant-baseline="central"'+(b?' font-weight="700"':'')+'>'+t+'</text>');
 const depths=[...new Set(g.levels.flatMap(l=>l.strips.map(t=>t.y)))].sort((a,b)=>a-b);
 const shade=y=>['#3a4543','#2f3836','#262d2c','#1e2423','#181d1c'][Math.min(4,depths.indexOf(y))];
 const tags=openings(g);
 g.levels.forEach((l,i)=>{
  for(const t of [...l.strips].sort((a,b)=>b.y-a.y)){
   S.push('<rect x="'+X(t.x)+'" y="'+Y(l.z+t.height)+'" width="'+t.w+'" height="'+t.height+'" fill="'+shade(t.y)+'" stroke="#8fa3a0" stroke-width="1.5"/>');
   if(t.w>=150)text(X(t.x+t.w/2),Y(l.z+t.height)+20,t.y===0?'على حد الشارع':'يرجع '+m(t.y)+' م',15,'#ffd84d');
  }
 });
 for(const o of tags){
  const c=o.kind==='window'?'#5aa2ff':'#ff8a3d';
  S.push('<rect x="'+X(o.x)+'" y="'+Y(o.z+o.h)+'" width="'+o.w+'" height="'+o.h+'" fill="#0b1626" stroke="'+c+'" stroke-width="2.5"/>');
  text(X(o.x+o.w/2),Y(o.z+o.h/2),o.tag,Math.min(24,Math.max(13,o.w/3)),c,'middle',true);
 }
 for(let i=0;i<N;i++){
  const pts=chain(g,i),yy=Y(0)+45+55*i;
  line(X(0),yy,X(W),yy);
  pts.forEach(q=>line(X(q),yy-8,X(q),yy+8));
  for(let k=0;k<pts.length-1;k++){const d=pts[k+1]-pts[k];if(d>=45)text(X(pts[k]+d/2),yy-14,m(d),d<70?12:15)}
  text(X(W)+24,yy,floorName(i),15,'#9aa','start');
 }
 const yy=Y(0)+45+55*N;line(X(0),yy,X(W),yy,'#fff',2);[0,W].forEach(q=>line(X(q),yy-9,X(q),yy+9,'#fff',2));
 text(X(W/2),yy-16,m(W)+' م',20,'#fff','middle',true);
 line(X(-30),Y(0),X(W+30),Y(0),'#fff',3);
 const marks=[[0,'± 0.00','أرضية الأرضي']];
 for(let i=1;i<=N;i++)marks.push([FH*i,'+ '+m(FH*i),i===N?'السطح':'أرضية '+floorName(i)]);
 if(PAR)marks.push([top,'+ '+m(top),'أعلى الستارة']);
 for(const [z,t,name] of marks){line(X(-20),Y(z),X(W),Y(z),'#57d39b',1,'10 6');text(X(-28),Y(z)-12,t,18,'#57d39b','end',true);text(X(-28),Y(z)+10,name,13,'#9aa','end')}
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(W+mx+110)+' '+(top+my+75+55*N)+'" style="width:100%;min-width:620px;background:#000;display:block;font-family:\'Times New Roman\',serif" role="img" aria-label="لوحة أبعاد الواجهة">'+S.join('')+'</svg>';
}
function table(g){
 const c='border:1px solid #555;padding:4px';
 return '<table style="border-collapse:collapse;width:100%;margin-top:8px;text-align:center;background:#000;color:#fff"><tr>'+['الرمز','النوع','الطابق','العرض × الارتفاع (م)','ارتفاع الجلسة (م)','بعده عن يسار الواجهة (م)'].map(h=>'<th style="'+c+'">'+h+'</th>').join('')+'</tr>'+
  openings(g).map(o=>'<tr><td style="'+c+';font-weight:700;color:'+(o.kind==='window'?'#5aa2ff':'#ff8a3d')+'">'+o.tag+'</td><td style="'+c+'">'+(o.kind==='window'?'شباك':'باب')+'</td><td style="'+c+'">'+floorName(o.level)+'</td><td style="'+c+'" dir="ltr">'+m(o.w)+' × '+m(o.h)+'</td><td style="'+c+'" dir="ltr">'+m(o.sill)+'</td><td style="'+c+'" dir="ltr">'+m(o.x)+'</td></tr>').join('')+'</table>';
}
function mount(host,g){
 host.innerHTML='<h3 style="margin:.2em 0">لوحة أبعاد الواجهة</h3><p style="margin:.2em 0">كل الأبعاد بالمتر في رسم واحد: المناسيب يساراً، سلسلة أبعاد لكل طابق، ورمز لكل فتحة يطابق الجدول.</p><div style="overflow-x:auto" dir="ltr">'+svg(g)+'</div><div style="overflow-x:auto">'+table(g)+'</div>';
}
const api={svg,table,mount,openings,chain};
if(node)module.exports=api;else root.Dims230=api;
})(globalThis);

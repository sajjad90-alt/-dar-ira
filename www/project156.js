// V166 • centimetres. Single scene catalog shared by screen, SVG and PDF.
(function(root){
'use strict';
const G=typeof module==='object'?require('./facade-geometry'):root.HouseFacadeGeometry;
const parts=g=>[...(g.decorativeProjections||[]),...(g.balconyParts||[])];
const esc=x=>String(x).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';'),n=x=>String(Math.round(x*100)/100);
const blue='#124861',green='#007868',orange='#ae4a15',ink='#183642';
function bounds(e){const v=G.triangles(e);if(!v.length)throw Error('تعذر قياس '+e.id);return [0,1,2].map(i=>[Math.min(...v.map(p=>p[i])),Math.max(...v.map(p=>p[i]))])}
function code(i){let a='';for(i++;i;i=Math.floor((i-1)/26))a=String.fromCharCode(65+(i-1)%26)+a;return a}
function catalog(g){
 const list=[],H=g.floorHeight||324;
 function add(e,name,l,base=false){
   const b=base?[[e.x,e.x+e.w],[e.y,e.y+e.d],[e.z,e.z+e.h]]:bounds(e);
   if(!b.flat().every(Number.isFinite))throw Error('أبعاد غير صالحة '+(e.id||name));
   const [x,y,z]=b.map(k=>k[0]),[w,d,h]=b.map(k=>k[1]-k[0]);
   list.push({e,name,l:Math.min(g.levels.length-1,Math.max(0,l??Math.floor((z+.01)/H))),base,x,y,z,w,d,h,code:code(list.length)})
 }
 for(const f of g.levels){
   for(const r of f.strips||[])add({x:r.x,y:r.y,z:f.z,w:r.w,d:r.thickness||g.fence?.thickness||0,h:r.height||H},'جدار',f.index,true);
   for(const o of f.openings||[]){const wall=f.strips.find(r=>r.y===o.y&&o.x>=r.x&&o.x<r.x+r.w);add({...o,h:o.height,d:wall?.thickness||0},o.kind==='door'?'فتحة باب':'فتحة شباك',f.index,true)}
   for(const b of f.balconies||[])add({...b,z:f.z-b.slab,d:b.h,h:b.slab},'بلاطة شرفة',f.index,true)
 }
 for(const a of g.fence?.walls||[])add({...a,y:a.y||0,z:0,h:a.height||g.fence.height,d:a.h||g.fence.thickness},'سور',0,true);
 for(const a of g.fence?.gates||[])add({...a,y:a.y||0,z:0,h:a.height||g.fence.height,d:g.fence.thickness},'فتحة بوابة',0,true);
 for(const e of parts(g)){
   if(/plant$|foliage|tree$/.test(e.kind||''))continue;
   const k=e.kind||e.type||'',name=/guard|rail/.test(k)?'درابزين':/gate/.test(k)?'بوابة':/led|lamp|light/.test(k)?'إنارة':/fin|batten|slat|flute/.test(k)?'شريحة':/frame|ribbon|curve/.test(k)?'إطار':/planter/.test(k)?'حوض':/clad|panel|lining/.test(k)?'كسوة':'قطعة';
   add(e,name,e.level)
 }
 return {g,list,top:Math.max(H*g.levels.length,...list.map(a=>a.z+a.h)),W:g.width};
}
const text=(x,y,t,size=21,col=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" font-size="'+size+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';
const line=(x,y,X,Y,col=blue,w=1.6,dash='')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
const rect=(x,y,w,h,c,s='none',sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
const svg=(w,h,b)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" direction="ltr" font-family="Arial,DejaVu Sans,sans-serif">'+rect(0,0,w,h,'#fff')+b+'</svg>';
function dim(x,y,X,Y,t,col){
 const vertical=x===X,len=vertical?Math.abs(Y-y):Math.abs(X-x);
 return '<g transform="translate('+x+' '+y+') rotate('+(vertical?-90:0)+')">'+line(0,0,len,0,col,1.8)+[0,len].map(a=>line(a-5,6,a+5,-6,col,2.3)).join('')+text(len/2,-9,t,22,col)+'</g>'
}
// Orthographic silhouettes. Union of consistent-winding projected triangles preserves voids and real curves.
function shape(a,top,x,y,w,h,color,stroke){
 const {e}=a;
 if(a.base||!e.shape||e.shape==='box')return rect(x,y,w,h,color,stroke,1.6);
 const verts=G.triangles(e),pt=p=>[x+w*(p[0]-a.x)/(a.w||1),y+h*(1-(top?(p[1]-a.y)/(a.d||1):(p[2]-a.z)/(a.h||1)))];
 let path='';
 for(let i=0;i<verts.length;i+=3){let [A,B,C]=verts.slice(i,i+3).map(pt),s=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(Math.abs(s)<.00001)continue;if(s<0)[B,C]=[C,B];path+='M'+[A,B,C].map(q=>q.map(n).join(' ')).join('L')+'Z'}
 return '<path d="'+path+'" fill="'+color+'"/>'
}
function view(a,top){
 const h=top?a.d:a.h,k=Math.min(312/Math.max(.1,a.w),152/Math.max(.1,h)),W=Math.max(2,a.w*k),H=Math.max(2,h*k);
 const x=285-W/2,y=172-H/2,X=x+W,Y=y+H,c=top?green:blue;
 // Orange offset dimensions have a break mark. The component is drawn to its own scale.
 let out=text(280,30,a.code+'   '+(top?'مسقط علوي':'واجهة أمامية'),23,c);
 out+=shape(a,top,x,y,W,H,top?'#5bb7a9':'#83b3d0',c);
 out+=line(x,y,x,64,c,1)+line(X,y,X,64,c,1)+dim(x,70,X,70,n(a.w),c);
 out+=line(X,y,496,y,c,1)+line(X,Y,496,Y,c,1)+dim(489,Y,489,y,n(h),c);
 out+=line(77,275,77,315,orange,2)+line(x,Y,x,310,orange,1,'4 3')+dim(77,301,x,301,n(a.x),orange)+text(80,332,'يسار',17,orange,'start');
 out+=line(17,319,83,319,orange,1.5)+line(54,Y,x,Y,orange,1,'4 3')+dim(54,319,54,Y,n(top?a.y:a.z),orange);
 out+=text(315,329,top?'حد الشارع':'منسوب الأرضي',18,orange);
 return out
}
function locator(c,a,x,y,w,h,click=false){
 const k=Math.min(w/c.W,h/c.top),X=x+(w-c.W*k)/2,Y=y+(h+c.top*k)/2;
 const box=(t,hi)=>{let px=X+t.x*k,py=Y-(t.z+t.h)*k,pw=Math.max(1,t.w*k),ph=Math.max(1,t.h*k);
 return '<g data-letter="'+t.code+'">'+rect(px,py,pw,ph,hi?'#f49346':t.name.startsWith('فتحة')?'#91a9b9':t.base?'#ecf1f4':'#c7d6db',hi?'#a13b09':'#879ca3',hi?2:.55)+'</g>'};
 const key=[x,y,w,h].join(',');
 const locators=c.locators||(c.locators=new Map());
 let body=locators.get(key);
 if(!body){
 body=c.list.filter(t=>t.base).map(t=>box(t,false)).join('');
 body+=c.list.filter(t=>!t.base).sort((a,b)=>b.y-a.y).map(t=>box(t,false)).join('');
 locators.set(key,body);
 }
 if(a){let cx=X+(a.x+a.w/2)*k,cy=Y-(a.z+a.h/2)*k;body+=box(a,true)+line(cx,cy,x+w+17,cy,orange,2)+text(x+w+23,cy+7,a.code,20,orange,'start')}
 return body+line(X,Y,X+c.W*k,Y,ink,2);
}
function strip(c,a){
 return '<g data-code="'+a.code+'"><title>'+esc(a.e.id||a.name)+' | '+a.code+'</title>'+text(143,30,a.name+'   '+a.code,23,ink)+locator(c,a,20,55,232,230)+text(143,324,'الموقع',19)+
 '<g transform="translate(321 0)">'+view(a,false)+'</g><g transform="translate(900 0)">'+view(a,true)+'</g></g>'
}
const pair=(c,a)=>svg(600,960,'<g transform="translate(150 0) scale(.82)">'+text(145,32,a.name+'   '+a.code+'   •   سم',26)+locator(c,a,0,48,270,220)+'</g><g transform="translate(20 242)">'+view(a,false)+'</g><g transform="translate(20 595)">'+view(a,true)+'</g>');
function overview(c,items,active){
 let k=Math.min(860/c.W,670/c.top),X=570-c.W*k/2,Y=390+c.top*k/2;
 let out=locator(c,null,140,55,860,670,true)+dim(X,42,X+c.W*k,42,n(c.W),blue)+dim(137,Y,137,Y-c.top*k,n(c.top),blue);
 const sides=[[],[]];
 for(const a of items)sides[a.x+a.w/2<c.W/2?0:1].push(a);
 for(let [side,arr] of sides.entries())arr.sort((a,b)=>b.z+b.h/2-a.z-a.h/2).forEach((a,i)=>{
   let x=X+(a.x+a.w/2)*k,y=Y-(a.z+a.h/2)*k,tx=side?1070:50,ty=76+(i+.5)*622/arr.length,col=a===active?orange:blue;
   out+='<g data-letter="'+a.code+'">'+line(x,y,tx,ty,col,2)+'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+col+'"/>'+rect(tx-40,ty-19,80,38,col)+text(tx,ty+8,a.code,24,'#fff')+'</g>';
 });
 return svg(1140,780,out)
}
function sheets(g){
 const c=catalog(g),result=[];
 for(let i=0;i<c.list.length;i+=3){
   const arr=c.list.slice(i,i+3);
   let b=text(1450,37,'دار العراق   /   أبعاد الواجهة بالسنتمتر',25,ink,'end')+text(36,36,'من اليسار ومنسوب الأرضي وحد الشارع',21,orange,'start');
   for(let [j,a] of arr.entries())b+=line(24,54+346*j,1476,54+346*j,'#ccdade')+'<g transform="translate(0 '+(58+346*j)+')">'+strip(c,a)+'</g>';
   result.push({id:'pieces-'+i,title:arr.map(t=>t.code).join(' · '),level:arr[0].l,svg:svg(1500,1100,b)})
 }
 return result
}
const api={sheets,parts,bounds,code,catalog,pair,overview};
if(typeof module==='object')module.exports=api;else root.DarProject156=root.HouseFacadeDims=api;
})(globalThis);

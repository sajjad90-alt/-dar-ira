/* v1.3.5 - dimension sheets, method B: every dimension is written INSIDE its own rectangle.
   Plan sheet per floor (top view of the facade walls, projecting volume, balcony, elements) and front sheet per floor.
   Pure functions, no DOM, no external dependency; built from the SAME facade model used everywhere else. Units: cm.
   Numbers inside rectangles read left-to-right as WIDTH x DEPTH(projection) in plan and WIDTH x HEIGHT in front. */
(function(root){'use strict';
const SYM={'عتب إطار':'A','قائم إطار':'B','شريحة تظليل':'C','عتب حول شباك':'D','قائم شباك':'E','كتلة أفقية':'F','كتلة عمودية':'G','حزام سفلي':'H','تاج أفقي':'J','مشربية هندسية':'K','شريط أفقي':'L','إطار مدور':'M','جلسة إطار':'N','كتلة إكساء رئيسية':'P'};
const COL={brick:'#c8ad82',travertine:'#d9c6aa',wood:'#9b6b43',white:'#f4f2ee',gray:'#9aa3a6',dark:'#4b5256',porcelain:'#c9bfb2',granite:'#7d868a',concrete:'#b4b2a9',glass:'#a9c8d3',marble:'#eceae6',blackgranite:'#3a4044'},
MAT_AR={brick:'طابوق كريمي',travertine:'حجر ترافرتين',wood:'خشب / HPL خشبي',white:'دهان أبيض',gray:'دهان رمادي',dark:'معدن / ألمنيوم داكن',porcelain:'بورسلان',granite:'كرانيت رمادي',concrete:'كونكريت',glass:'زجاج',marble:'رخام أبيض',blackgranite:'كرانيت أسود'},
MAT_EN={brick:'cream facing brick',travertine:'travertine stone',wood:'wood-look HPL panel',white:'white exterior paint',gray:'grey exterior paint',dark:'dark metal / aluminium',porcelain:'porcelain tile',granite:'grey granite',concrete:'exposed concrete',glass:'glass',marble:'white marble',blackgranite:'black granite'};
const MAT_SH={brick:'طابوق كريمي',travertine:'ترافرتين',wood:'خشب HPL',white:'دهان أبيض',gray:'دهان رمادي',dark:'معدن داكن',porcelain:'بورسلان',granite:'كرانيت',concrete:'كونكريت',glass:'زجاج',marble:'رخام',blackgranite:'كرانيت أسود'};
let OPT={};const wallMat=(i)=>{const k=OPT.wall&&OPT.wall[(i+(OPT.variant||1))%2];return k?(MAT_SH[k]||k):'دهان خارجي';};
const badge=(x,y,sy,m)=>`<circle cx="${x}" cy="${y}" r="9" fill="${COL[m]||'#ccc'}" stroke="${CL}" stroke-width="1.2"/><text x="${x}" y="${y+4}" font-size="11" font-weight="700" fill="${m==='wood'||m==='blackgranite'||m==='dark'||m==='granite'?'#fff':CL}" text-anchor="middle">${sy}</text>`;
const CL='#1c3a44',RED='#b3261e',BLU='#0b5c78',FONT="font-family=\"system-ui, 'Noto Naskh Arabic', 'DejaVu Sans', Arial, sans-serif\"";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* keep "85 x 150" in fixed left-to-right order inside right-to-left text */
const ltr=t=>String(t).replace(/(\d+(?:\.\d+)?(?:\s*×\s*\d+(?:\.\d+)?)+)/g,m=>'‪'+m+'‬');
const KIND_EN={rec:'reception',bed:'bedroom',kit:'kitchen',hall:'hall',guest:'guest WC',pass:'passage'},TYPE_EN={'عتب إطار':'frame lintel','قائم إطار':'frame post','شريحة تظليل':'shading slat','عتب حول شباك':'window-surround lintel','قائم شباك':'window-surround post','كتلة أفقية':'horizontal block','كتلة عمودية':'vertical block','حزام سفلي':'lower belt','تاج أفقي':'horizontal crown','مشربية هندسية':'geometric screen','شريط أفقي':'horizontal strip','إطار مدور':'rounded frame','جلسة إطار':'window sill ledge','كتلة إكساء رئيسية':'major cladding volume'};
const kEn=k=>KIND_EN[k]||String(k||'wall');
const rEn=(lv,room)=>kEn((lv.strips.find(s=>s.room===room)||{}).kind||room);
const FLOOR=['الأرضي','الأول','الثاني','الثالث'];
const lname=l=>FLOOR[l]||('رقم '+l);
/* svg root is direction:rtl, so SVG start/end are mirrored: swap them once, here */
const ANCH={start:'end',end:'start',middle:'middle'};
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.fs||15}" fill="${o.c||CL}" text-anchor="${ANCH[o.a||'middle']}" font-weight="${o.w||400}">${esc(ltr(s))}</text>`;
const IN=(x,y,t,o={})=>`<text x="${x}" y="${y}" font-size="${o.fs||12}" fill="${o.c||CL}" text-anchor="middle" font-weight="${o.w||700}" stroke="${o.h||'#fff'}" stroke-width="3.2" paint-order="stroke" stroke-linejoin="round"${o.rot?` transform="rotate(${o.rot} ${x} ${y})"`:''}>${esc(ltr(t))}</text>`;
const ext=(x1,y1,x2,y2,c=RED)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width=".8" stroke-dasharray="4 3" opacity=".7"/>`;
function dim(x1,y1,x2,y2,label,o={}){const c=o.c||RED,a=Math.atan2(y2-y1,x2-x1),h=8,tip=(x,y,d)=>`<polygon points="${x},${y} ${x-d*h*Math.cos(a+.4)},${y-d*h*Math.sin(a+.4)} ${x-d*h*Math.cos(a-.4)},${y-d*h*Math.sin(a-.4)}" fill="${c}"/>`;
 const mx=(x1+x2)/2+(o.dx||0),my=(y1+y2)/2,w=Math.max(String(label).length*8.4+12,30);
 return `<g><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.5"/>${tip(x1,y1,-1)}${tip(x2,y2,1)}<rect x="${mx-w/2}" y="${my-11}" width="${w}" height="22" rx="5" fill="#fff" stroke="${c}"/>${T(mx,my+5,label,{c,w:700,fs:14})}</g>`;}
const DEFS=`<defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#5c666b"/><line x1="0" y1="0" x2="0" y2="7" stroke="#cfd6d9" stroke-width="2"/></pattern><pattern id="slabh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#aab3b7"/><line x1="0" y1="0" x2="0" y2="6" stroke="#fff" stroke-width="1.5"/></pattern><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9d3df"/><stop offset="1" stop-color="#4d6c7a"/></linearGradient></defs>`;
const wrap=(H,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1380" height="${H}" viewBox="0 0 1380 ${H}" direction="rtl" ${FONT}>${DEFS}<rect x="0" y="0" width="1380" height="${H}" fill="#fff"/>${body}</svg>`;

function groups(g,l){const m=new Map();for(const e of g.decorativeProjections||[]){if(e.level!==l)continue;const k=[e.strip,e.type,e.w,e.h,e.d,e.material,e.z,e.y].join('|');if(!m.has(k))m.set(k,{...e,n:0,xs:[]});const q=m.get(k);q.n++;q.xs.push(e.x);}return [...m.values()];}
const isBand=e=>/عتب/.test(e.type);
const stripsOf=lv=>lv.strips.filter(s=>s.w>=60);
function volumes(lv){const st=stripsOf(lv),kit=st.find(s=>s.kind==='kit'),proj=kit?st.filter(s=>(s.kind==='rec'||s.kind==='bed')&&s.y<kit.y):[];return {st,kit,proj};}
function legend(g,l,x0,y0){const lv=g.levels[l],gs=groups(g,l);let out=T(x0,y0,'جدول عناصر الطلعة',{a:'start',w:700,fs:17});let y=y0+10;out+=`<line x1="${x0}" y1="${y}" x2="${x0+330}" y2="${y}" stroke="${CL}"/>`;y+=24;
 if(!gs.length)out+=T(x0,y,'لا عناصر زخرفية مرسلة في هذا الوضع',{a:'start',fs:13,c:'#4a6670'});
 for(const q of gs){const s=SYM[q.type]||'?',st=lv.strips[q.strip];out+=`<circle cx="${x0+14}" cy="${y-5}" r="13" fill="${COL[q.material]||'#ccc'}" stroke="${CL}"/>`+T(x0+14,y,s,{fs:15,w:700,c:q.material==='wood'?'#fff':CL})+T(x0+38,y-8,`${q.type} × ${q.n} — على ${st?st.name:''}`,{a:'start',fs:14,w:700})+T(x0+38,y+9,`${q.w} × ${q.h} • بروز ${q.d} سم`,{a:'start',fs:13})+T(x0+38,y+25,`يبدأ ${q.z-lv.z} سم | ${MAT_AR[q.material]||q.material}`,{a:'start',fs:13,c:'#4a6670'});y+=56;}
 return out;}

/* ---------- plan sheet ---------- */
function plan(g,l){const lv=g.levels[l],sx=.95,X0=60,Y0=110,px=x=>X0+x*sx,py=y=>Y0+y*sx,H=Math.round(Y0+660*sx+30),{st,kit,proj}=volumes(lv),kitY=kit?kit.y:0;let o='';
 o+=T(1340,52,`الطابق ${lname(l)} — مسقط علوي لجدران الواجهة (Z=${lv.z})`,{a:'end',fs:24,w:700});
 o+=T(1340,80,'الأبعاد داخل كل مستطيل: العرض × العمق (أو البروز) بالسنتيمتر • الشارع في الأعلى • X من اليسار لليمين',{a:'end',fs:14,c:'#4a6670'});
 o+=`<line x1="${px(-20)}" y1="${py(0)}" x2="${px(g.width+20)}" y2="${py(0)}" stroke="#7a8a90" stroke-dasharray="8 5" stroke-width="2"/>`+T(px(g.width+30),py(0)+5,'خط الشارع Y=0',{a:'start',fs:13,c:'#4a6670'});
 o+=`<rect x="${px(0)}" y="${py(0)}" width="${g.width*sx}" height="${25*sx}" fill="#e3e8ea" stroke="#9fb0b6"/>`+IN(px(g.width*.87),py(0)+17,`السور ${g.width} × 25`,{fs:11,c:'#6b7f86'});
 for(const s of st)o+=`<rect x="${px(s.x)}" y="${py(s.y)}" width="${s.w*sx}" height="${150*sx}" fill="${s.kind==='guest'?'#dfe5e7':'#f1f5f6'}" opacity=".9"/>`;
 for(const s of proj)o+=`<rect x="${px(s.x)}" y="${py(s.y)}" width="${s.w*sx}" height="${(kitY-s.y)*sx}" fill="${RED}" fill-opacity=".08" stroke="${RED}" stroke-width="2" stroke-dasharray="7 4"/>`;
 const gs=(g.decorativeProjections||[]).filter(e=>e.level===l);
 for(const e of gs.filter(isBand))o+=`<rect x="${px(e.x)}" y="${py(e.y)}" width="${e.w*sx}" height="${e.d*sx}" fill="${COL[e.material]||'#ccc'}" fill-opacity=".6" stroke="${CL}" stroke-dasharray="5 3" stroke-width="1.2"/>`;
 for(const e of gs.filter(e=>!isBand(e)))o+=`<rect x="${px(e.x)}" y="${py(e.y)}" width="${Math.max(e.w*sx,3)}" height="${e.d*sx}" fill="${COL[e.material]||'#ccc'}" stroke="${CL}"/>`;
 for(const s of st){o+=`<rect x="${px(s.x)}" y="${py(s.y)}" width="${s.w*sx}" height="${s.thickness*sx}" fill="url(#hatch)" stroke="#2d3b40"/>`;for(const xx of [s.x,s.x+s.w-s.thickness])o+=`<rect x="${px(xx)}" y="${py(s.y+s.thickness)}" width="${s.thickness*sx}" height="${120*sx}" fill="url(#hatch)" stroke="#2d3b40" opacity=".55"/>`;}
 const bals=lv.balconies||[];
 for(const bl of bals)o+=`<rect x="${px(bl.x)}" y="${py(bl.y)}" width="${bl.w*sx}" height="${bl.projection*sx}" fill="#a9c8d3" fill-opacity=".85" stroke="${BLU}" stroke-width="2"/><rect x="${px(bl.x)}" y="${py(bl.y)}" width="${bl.w*sx}" height="${bl.railThickness*sx+2}" fill="${BLU}"/>`+IN(px(bl.x+bl.w/2),py(bl.y)+30,`${bl.w} × ${bl.projection}`,{fs:20,c:BLU})+IN(px(bl.x+bl.w/2),py(bl.y)+52,`شرفة ${bl.id} (العرض × البروز) • بلاطة كونكريت + زجاج سيكوريت`,{fs:11,c:BLU});
 for(const s of proj){const mx=px(s.x+s.w/2),dd=kitY-s.y;o+=IN(mx,py(s.y)+52,`جدار ${s.name} • وجهه Y=${s.y}`,{fs:13})+IN(mx,py(s.y)+dd*sx/2+22,`${s.w} × ${dd}`,{fs:24,c:RED})+IN(mx,py(s.y)+dd*sx/2+42,'مستطيل البروز (العرض × البروز)',{fs:12,c:RED});}
 for(const s of st){if(!proj.includes(s))o+=IN(px(s.x+s.w/2),s.kind==='guest'?py(s.y)+68:py(s.y)+s.thickness*sx+40,s.kind==='guest'?'جدار صحيات الضيوف':`جدار ${s.name} • وجهه Y=${s.y}`,{fs:13});o+=IN(px(s.x+s.w/2),py(s.y)+s.thickness*sx*.5+4,`${s.w} × ${s.thickness}`,{fs:11,c:'#2d3b40'});if(s.w*sx>110)o+=IN(px(s.x+s.w/2),py(s.y)+s.thickness*sx*.5+19,'جدار طابوق + '+wallMat(st.indexOf(s)),{fs:10,c:'#4a6670'});}
 for(const e of gs){if(/شريحة/.test(e.type))continue;if(bals.some(b=>e.y+e.d>b.y&&e.x<b.x+b.w&&e.x+e.w>b.x))continue;const sy=SYM[e.type]||'?',ma=MAT_SH[e.material]||e.material,cx=px(e.x+e.w/2),cy=py(e.y)+e.d*sx/2,ww=e.w*sx,dd=e.d*sx;
  if(ww>=64&&dd>=22){o+=IN(cx,cy+4,`${sy} ${e.w}×${e.d}`,{fs:11})+(dd>=34?IN(cx,cy+17,ma,{fs:10,c:'#5a4a35'}):'');}
  else if(ww>=64)o+=IN(cx,cy+4,`${sy} ${e.w}×${e.d} ${ma}`,{fs:9});
  else{o+=badge(cx,cy,sy,e.material);if(ww>=14)o+=IN(cx,cy-14,`${e.w}×${e.d} ${ma}`,{fs:9,rot:-90,c:'#5a4a35'});}}
 for(const q of groups(g,l).filter(q=>/شريحة/.test(q.type))){const x0=Math.min(...q.xs),x1=Math.max(...q.xs)+q.w,cx=px((x0+x1)/2);o+=`<line x1="${cx}" y1="${py(q.y)-6}" x2="${cx}" y2="${py(q.y)-30}" stroke="${CL}"/>`+IN(cx,py(q.y)-34,`C ×${q.n} • ${q.w}×${q.d} • ${MAT_SH[q.material]||q.material}`,{fs:11,c:'#7a4a22'});}
 if(proj.length){const a=proj[0],xx=px(a.x+a.w)+14;o+=`<line x1="${xx}" y1="${py(a.y)}" x2="${xx}" y2="${py(kitY)}" stroke="${RED}" stroke-width="2"/><polygon points="${xx},${py(a.y)} ${xx-6},${py(a.y)+11} ${xx+6},${py(a.y)+11}" fill="${RED}"/><polygon points="${xx},${py(kitY)} ${xx-6},${py(kitY)-11} ${xx+6},${py(kitY)-11}" fill="${RED}"/>`;
  const bx=px(kit.x)+30,by=py(a.y)+24;o+=`<line x1="${xx}" y1="${(py(a.y)+py(kitY))/2}" x2="${bx}" y2="${by+22}" stroke="${RED}" stroke-dasharray="3 3"/><rect x="${bx}" y="${by}" width="250" height="46" rx="8" fill="#fff" stroke="${RED}" stroke-width="1.6"/>`+T(bx+125,by+20,`شرح: الطلعة تبرز ${kitY-a.y} سم`,{c:RED,w:700,fs:15})+T(bx+125,by+38,`عن وجه جدار المطبخ (Y=${kitY})`,{c:RED,fs:12});}
 else o+=T(px(g.width/2),py(260),'لا توجد كتلة بارزة عن وجه المطبخ في هذا الطابق',{fs:15,c:RED});
 o+=legend(g,l,px(g.width)+60,150);
 if(bals.length)o+=T(px(g.width)+60,H-84,'عناصر المطبخ تحت الشرفة (A وD وB): أبعادها في الجدول الجانبي.',{a:'start',fs:13,c:BLU});
 o+=T(px(g.width)+60,H-60,'الرمز + الأبعاد داخل كل عنصر: A عتب • B قائم • C شرائح • D/E إطار الشباك.',{a:'start',fs:13})+T(px(g.width)+60,H-40,'المستطيل الأحمر المتقطع = الكتلة البارزة، وبداخله عرضها × بروزها.',{a:'start',fs:13});
 return wrap(H,o);}

/* ---------- front sheet ---------- */
function front(g,l){const lv=g.levels[l],s2=.85,X0=200,Zb=470,pz=z=>Zb-z*s2,px=x=>X0+x*s2,H=600,{st,proj}=volumes(lv);let o='';
 o+=T(1340,50,`الطابق ${lname(l)} — الواجهة الأمامية لجدران الطلعة (Z=${lv.z} إلى ${lv.z+g.floorHeight})`,{a:'end',fs:24,w:700});
 o+=T(1340,78,'الأبعاد داخل كل مستطيل: العرض × الارتفاع • الارتفاع والنزول والجلسة شرح جانبي • القياسات بالسنتيمتر',{a:'end',fs:14,c:'#4a6670'});
 const wall=(s,f)=>`<rect x="${px(s.x)}" y="${pz(s.height)}" width="${s.w*s2}" height="${s.height*s2}" fill="${f}" stroke="#2d3b40" stroke-width="1.6"/><rect x="${px(s.x)}" y="${pz(s.height)}" width="${s.w*s2}" height="${g.slab*s2}" fill="url(#slabh)" stroke="#2d3b40"/>`;
 const mainY=Math.min(...st.filter(s=>s.kind!=='guest').map(s=>s.y));
 for(const b of lv.back||[])o+=`<rect x="${px(b.x)}" y="${pz(b.height)}" width="${b.w*s2}" height="${(b.height-b.from)*s2}" fill="#e6e2da" stroke="#2d3b40" stroke-width="1.6"/>`;
 for(const s of st)o+=wall(s,s.kind==='guest'?'#d9dfe1':(proj.includes(s)?'#efe6d6':(s.y===mainY?'#efe6d6':'#e6e2da')));
 for(const bl of lv.balconies||[]){const rh=bl.parapet||100;o+=`<rect x="${px(bl.x)}" y="${pz(rh)}" width="${bl.w*s2}" height="${rh*s2}" fill="#a9c8d3" fill-opacity=".6" stroke="${BLU}" stroke-width="2"/><rect x="${px(bl.x)}" y="${pz(0)}" width="${bl.w*s2}" height="${bl.slab*s2}" fill="#7da7b6" stroke="${BLU}"/>`+IN(px(bl.x+bl.w*.68),pz(rh*.62)+6,`${bl.w} × ${rh}`,{fs:20,c:BLU})+IN(px(bl.x+bl.w*.68),pz(rh*.62)+24,'زجاج سيكوريت (درابزين)',{fs:12,c:BLU})+IN(px(bl.x+bl.w/2),pz(0)+13,`بلاطة الشرفة ${bl.w} × ${bl.slab} • كونكريت`,{fs:11,c:BLU});}
 for(const op of lv.openings){const z0=op.z-lv.z;o+=`<rect x="${px(op.x)}" y="${pz(z0+op.height)}" width="${op.w*s2}" height="${op.height*s2}" fill="${op.kind==='window'?'url(#gl)':'#343b3e'}" stroke="#1b2326" stroke-width="1.5"/>`;}
 const gs=(g.decorativeProjections||[]).filter(e=>e.level===l);
 for(const e of gs.filter(isBand))o+=`<rect x="${px(e.x)}" y="${pz(e.z-lv.z+e.h)}" width="${e.w*s2}" height="${e.h*s2}" fill="${COL[e.material]||'#ccc'}" fill-opacity=".85" stroke="${CL}" stroke-dasharray="5 3"/>`;
 for(const e of gs.filter(e=>!isBand(e)))o+=`<rect x="${px(e.x)}" y="${pz(e.z-lv.z+e.h)}" width="${Math.max(e.w*s2,3)}" height="${e.h*s2}" fill="${COL[e.material]||'#ccc'}" stroke="${CL}"/>`;
 for(const op of lv.openings){const z0=op.z-lv.z,win=op.kind==='window',hc=win?'#fff':'#343b3e',tc=win?'#16323d':'#fff';o+=IN(px(op.x+op.w/2),pz(z0+op.height/2)+4,`${op.w} × ${op.height}`,{fs:op.w*s2>60?15:12,c:tc,h:hc})+IN(px(op.x+op.w/2),pz(z0+op.height/2)+20,win?'شباك ألمنيوم + زجاج':'باب',{fs:11,c:tc,h:hc});}
 for(const e of gs){if(/شريحة/.test(e.type))continue;const sy=SYM[e.type]||'?',ma=MAT_SH[e.material]||e.material,cx=px(e.x+e.w/2),cy=pz(e.z-lv.z+e.h/2),ww=e.w*s2,hh=e.h*s2;
  if(ww>=64&&hh>=24){o+=IN(cx,cy+4,`${sy} ${e.w} × ${e.h}`,{fs:11})+(hh>=40?IN(cx,cy+18,ma,{fs:10,c:'#5a4a35'}):'');}
  else if(ww>=13&&hh>=70){o+=IN(cx,cy,`${sy} ${e.w} × ${e.h} • ${ma}`,{fs:11,rot:-90});}
  else o+=badge(cx,cy,sy,e.material);}
 for(const q of groups(g,l).filter(q=>/شريحة/.test(q.type))){const x0=Math.min(...q.xs),x1=Math.max(...q.xs)+q.w;o+=IN(px((x0+x1)/2),pz(q.z-lv.z+q.h)+16,`C ×${q.n} • ${q.w} × ${q.h} • ${MAT_SH[q.material]||q.material}`,{fs:11,c:'#7a4a22'});}
 for(const s of st){if(s.kind==='guest')o+=IN(px(s.x+s.w/2),pz(s.height/2)-6,'صحيات الضيوف',{fs:12,c:'#4a6670'})+IN(px(s.x+s.w/2),pz(s.height/2)+12,`${s.w} × ${s.height}`,{fs:14,c:RED})+IN(px(s.x+s.w/2),pz(s.height/2)+28,`Y=${s.y}`,{fs:11,c:'#4a6670'});else o+=IN(px(s.x+s.w/2),pz(s.height)-10,`${s.name} ${s.w} × ${s.height} • Y=${s.y}`,{fs:12,c:proj.includes(s)?RED:CL})+IN(px(s.x+s.w/2),pz(s.height)+38,`وجه الجدار: ${wallMat(st.indexOf(s))}`,{fs:10,c:'#4a6670'});}
 const fw=proj[0]||st.find(s=>s.kind!=='guest')||st[0];
 if(fw){const xl=px(25)-40;o+=ext(px(fw.x),pz(0),xl-10,pz(0))+ext(px(fw.x),pz(fw.height),xl-10,pz(fw.height))+dim(xl,pz(0),xl,pz(fw.height),`ارتفاع الجدار ${fw.height}`,{dx:-72})+ext(px(fw.x),pz(fw.height-g.slab),xl,pz(fw.height-g.slab))+T(xl-8,pz(fw.height-g.slab/2)+4,`بلاطة ${g.slab}`,{a:'end',fs:12,c:'#4a6670'});
  const ops=lv.openings.filter(op=>op.room===fw.room),opF=ops.filter(op=>op.kind==='window').sort((a,b)=>a.x-b.x)[0]||ops.sort((a,b)=>a.x-b.x)[0];
  if(opF){const z0=opF.z-lv.z,top=z0+opF.height,xr=px(g.width)+40;for(const z of [g.floorHeight,top,z0,0])o+=ext(px(g.width)+2,pz(z),xr+8,pz(z));
   o+=dim(xr,pz(g.floorHeight),xr,pz(top),`النزول ${g.floorHeight-top}`,{c:'#7a3e00',dx:70})+dim(xr,pz(top),xr,pz(z0),`ارتفاع الفتحة ${opF.height}`,{c:BLU,dx:98})+dim(xr,pz(z0),xr,pz(0),`الجلسة ${z0}`,{c:BLU,dx:66})+IN(xr+36,pz(0)+34,`شرح جانبي لفتحة ${opF.kind==='window'?'الشباك':'الباب'}: ${opF.w} × ${opF.height}`,{fs:12,c:'#4a6670'});}}
 o+=legend(g,l,px(g.width)+215,130);
 return wrap(H,o);}

function sheets(g,opts){OPT=opts||{};const out=[];for(let l=0;l<g.levels.length;l++){out.push({id:'plan-'+l,level:l,kind:'plan',title:`Dimension sheet | floor ${l} | top view of facade walls (dimensions inside rectangles)`,svg:plan(g,l)});out.push({id:'front-'+l,level:l,kind:'front',title:`Dimension sheet | floor ${l} | front view of projecting wall (dimensions inside rectangles)`,svg:front(g,l)});}return out;}

/* ---------- text version for the image model (same numbers as the drawings) ---------- */
function textLines(g,opts){OPT=opts||{};const out=['PROJECTION VOLUMES, WALLS AND ELEMENT DIMENSIONS - exact values from the model, in cm. Drawings with the same numbers are in the pages titled "Dimension sheet". If a drawing and this text ever differ, THIS TEXT WINS.',
 'READING THE DRAWINGS: inside a plan rectangle the pair is WIDTH x PROJECTION; inside a front rectangle it is WIDTH x HEIGHT. Letters: A = frame lintel, B = frame post, C = shading slat, D = window-surround lintel, E = window-surround post, F = horizontal block, G = vertical block, H = lower belt, J = horizontal crown, K = geometric screen, L = horizontal strip, M = rounded frame. Every rectangle in the drawings also carries its material name. Never copy the drawing style, arrows, dimension text or letters into the image.'];
 for(let l=0;l<g.levels.length;l++){const lv=g.levels[l],{st,kit,proj}=volumes(lv);out.push('',`FLOOR ${l} (slab top Z=${lv.z}, wall height ${g.floorHeight}, slab ${g.slab}):`);
  for(const s of st)out.push(`  Wall "${kEn(s.kind)}": X ${s.x}-${s.x+s.w}, width ${s.w}, wall thickness ${s.thickness}, face at Y=${s.y}, height ${s.height}.`);
  for(const s of proj)out.push(`  PROJECTING VOLUME "${kEn(s.kind)}": ${s.w} wide, projects ${kit.y-s.y} cm in front of the kitchen wall face (Y=${s.y} vs Y=${kit.y}). Its wall is ${s.height} high; the top ${g.slab} is the slab edge.`);
  if(!proj.length)out.push('  No volume projects in front of the kitchen wall on this floor.');
  const fw=proj[0]||st.find(s=>s.kind!=='guest');
  for(const op of lv.openings){const z0=op.z-lv.z;out.push(`  ${op.kind==='window'?'Window':'Door'} on the ${rEn(lv,op.room)} wall: X ${op.x}-${op.x+op.w}, ${op.w} wide x ${op.height} high, sill ${z0}, drop from wall top to head ${g.floorHeight-(z0+op.height)}.`);}
  for(const b of lv.balconies||[])out.push(`  Balcony ${b.id} (in front of the ${rEn(lv,b.room)} wall): X ${b.x}-${b.x+b.w}, ${b.w} wide, projects ${b.projection} from the wall face Y=${b.wallY}, slab ${b.slab}, glass/rail ${b.w} x ${b.parapet}.`);
  for(const e of (g.balconyParts||[]).filter(e=>e.level===l))out.push(`  Balcony detail ${e.id} ${e.kind}: X=${e.x.toFixed(2)}, Y=${e.y.toFixed(2)}, Z=${e.z.toFixed(2)}, width=${e.w.toFixed(2)}, depth=${e.d.toFixed(2)}, height=${e.h.toFixed(2)}, material ${e.material}.`);
  for(const q of groups(g,l)){const s=lv.strips[q.strip];out.push(`  Element ${SYM[q.type]||'?'} (${TYPE_EN[q.type]||'element'}) x${q.n} on the ${s?kEn(s.kind):''} wall: ${q.w} wide x ${q.h} high, projects ${q.d} from the wall face, starts ${q.z-lv.z} above the slab, material ${MAT_EN[q.material]||q.material}.`);}
 }
 return out;}

root.HouseFacadeDims={sheets,plan,front,textLines,groups};
if(typeof module!=='undefined'&&module.exports)module.exports=root.HouseFacadeDims;
})(typeof window!=='undefined'?window:(typeof globalThis!=='undefined'?globalThis:this));

(function(root){
'use strict';
const geo=typeof module==='object'?require('./facade-geometry'):root.HouseFacadeGeometry;
function dxf(m){
 const a=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',0,'ENDSEC',0,'SECTION',2,'ENTITIES'];
 function line(k,x,y,X,Y){a.push(0,'LINE',8,k,10,x,20,y,30,0,11,X,21,Y,31,0)}
 for(const l of m.levels){
 const offset=l.i*(m.width+200);
 for(const b of l.solids){
  if(b.kind==='roof'||b.kind==='wall'&&b.z>l.z+120)continue;
  const x=b.x+offset,y=-b.y,X=x+b.w,Y=y-b.d,k='L'+l.i+'_'+b.kind;
  line(k,x,y,X,y);line(k,X,y,X,Y);line(k,X,Y,x,Y);line(k,x,Y,x,y)
 }
 for(const r of l.rooms)a.push(0,'TEXT',8,'NAMES',10,offset+r.x+5,20,-r.y-30,30,0,40,14,1,r.kind+' '+r.w+'x'+r.h)
 }
 for(const t of m.faces)for(const [x,y,X,Y] of t.edges||[])line('FACE_'+t.code,x,y+150,X,Y+150);
 return [...a,0,'ENDSEC',0,'EOF',''].join('\r\n')
}
function ifc(m){
 const a=[],id=s=>'#'+a.push(s),mm=n=>(n*10).toFixed(3),pt=(x,y,z)=>id('IFCCARTESIANPOINT(('+[x,y,z].map(mm)+'))'),axis=(x,y,z)=>id('IFCAXIS2PLACEMENT3D('+pt(x,y,z)+',$,$)');
 const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';
 const guid=()=>"'"+Array.from(crypto.getRandomValues(new Uint8Array(22)),(n,i)=>alphabet[n%(i?64:4)]).join('')+"'";
 const origin=axis(0,0,0),loc=id('IFCLOCALPLACEMENT($,'+origin+')'),up=id('IFCDIRECTION((0.,0.,1.))'),
 ctx=id("IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,0.00001,"+origin+",$)"),unit=id('IFCSIUNIT(*,.LENGTHUNIT.,.MILLI.,.METRE.)'),units=id('IFCUNITASSIGNMENT(('+unit+'))'),
 project=id("IFCPROJECT("+guid()+",$,'Dar Iraq',$,$,$,$,("+ctx+"),"+units+")"),
 building=id("IFCBUILDING("+guid()+",$,'House',$,$,"+loc+",$,$,.ELEMENT.,$,$,$)");
 const link=(p,children)=>id('IFCRELAGGREGATES('+guid()+',$,$,$,'+p+',('+children+'))');
 link(project,[building]);
 const floors=m.levels.map(l=>{
 const storey=id("IFCBUILDINGSTOREY("+guid()+",$,'Floor "+l.i+"',$,$,"+loc+",$,$,.ELEMENT.,"+mm(l.z)+")"),items=[];
 const add=(b,shape,rep,cl)=>{
  const group=id("IFCSHAPEREPRESENTATION("+ctx+",'Body','"+rep+"',("+shape+"))"),body=id('IFCPRODUCTDEFINITIONSHAPE($,$,('+group+'))');
  const end=cl==='IFCWINDOW'||cl==='IFCDOOR'?','+mm(b.h)+','+mm(Math.max(b.w,b.d))+',$,$,$':',$';
  items.push(id(cl+'('+guid()+",$,'"+b.key+"',$,$,"+loc+','+body+',$'+end+')'))
 };
 for(const b of l.solids){
 const profile=id("IFCRECTANGLEPROFILEDEF(.AREA.,$,$,"+mm(b.w)+','+mm(b.d)+')');
 const place=axis(b.x+b.w/2,-b.y-b.d/2,b.z),solid=id('IFCEXTRUDEDAREASOLID('+[profile,place,up,mm(b.h)]+')');
 add(b,solid,'SweptSolid',({wall:'IFCWALL',roof:'IFCSLAB',door:'IFCDOOR',glass:'IFCWINDOW'})[b.kind]||'IFCBUILDINGELEMENTPROXY')
 }
 if(m.facade)for(const [i,e] of [...(m.facade.balconyParts||[]),...(m.facade.decorativeProjections||[])].entries()){
  if(Math.min(m.levels.length-1,Math.max(0,Math.floor(e.z/m.H)))!==l.i)continue;
  const v=geo.triangles(e);if(!v.length)continue;
  const pts=id('IFCCARTESIANPOINTLIST3D(('+v.map(([x,y,z])=>'('+[x,-y,z].map(mm)+')').join(',')+'))');
  const tri=[];for(let j=1;j<=v.length;j+=3)tri.push('('+[j,j+2,j+1]+')');
  add({key:'Facade '+i},id('IFCTRIANGULATEDFACESET('+pts+',$,$,('+tri+'),$)'),'Tessellation','IFCBUILDINGELEMENTPROXY')
 }
 if(items.length)id('IFCRELCONTAINEDINSPATIALSTRUCTURE('+guid()+',$,$,$,('+items+'),'+storey+')');
 return storey
 });
 link(building,floors);
 return "ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ViewDefinition [ReferenceView_V1.2]'),'2;1');\nFILE_NAME('dar.ifc','"+new Date().toISOString().slice(0,19)+"',('Dar Iraq'),('Dar Iraq'),'Dar Iraq','177','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n"+a.map((s,i)=>'#'+(i+1)+'='+s+';').join('\n')+'\nENDSEC;\nEND-ISO-10303-21;'
}
// UTF-8 uncompressed OpenXML workbook
function xlsx(rows){
 const enc=s=>new TextEncoder().encode(s),u=n=>[n&255,n>>>8&255],v=n=>[...u(n),...u(n>>>16)];
 const files=[],directory=[];let offset=0,size=0;
 function put(name,xml){
  const key=enc(name),data=enc(xml);let crc=-1;
  for(const n of data){crc^=n;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const h=[...u(20),...u(0),...u(0),...u(0),...u(33),...v(~crc),...v(data.length),...v(data.length),...u(key.length),...u(0)];
  files.push(new Uint8Array([...v(0x04034b50),...h]),key,data);
  directory.push(new Uint8Array([...v(0x02014b50),...u(20),...h,...v(0),...u(0),...v(0),...v(offset)]),key);
  offset+=30+key.length+data.length;size+=46+key.length
 }
 const ns='http://schemas.openxmlformats.org/',main=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships';
 const refs=(type,to)=>'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+type+'" Target="'+to+'"/></Relationships>';
 put('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>');
 put('_rels/.rels',refs('officeDocument','xl/workbook.xml'));put('xl/_rels/workbook.xml.rels',refs('worksheet','worksheets/sheet1.xml'));
 put('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="الكميات" sheetId="1" r:id="rId1"/></sheets></workbook>');
 put('xl/worksheets/sheet1.xml','<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><cols><col min="1" max="1" width="55" customWidth="1"/><col min="2" max="5" width="19" customWidth="1"/></cols><sheetData>'+rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((t,j)=>typeof t==='number'?'<c>'+(j===4?'<f>'+(i===rows.length-1?'SUM(E2:E'+i+')':'ROUND(C'+(i+1)+'*D'+(i+1)+',0)')+'</f>':'')+'<v>'+t+'</v></c>':'<c t="inlineStr"><is><t>'+String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>');
 return new Blob([...files,...directory,new Uint8Array([...v(0x06054b50),...v(0),...u(5),...u(5),...v(size),...v(offset),...u(0)])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
const api={ifc,dxf,xlsx};if(typeof module==='object')module.exports=api;else root.Formats177=api
})(globalThis)

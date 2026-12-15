// Reproducible original designs, not scraped drawings. Validate and de-duplicate each accepted layout.
const E=require('../www/engine'),fs=require('fs');
let recipes=[],sizes=new Set(),types=new Set(),seen=new Set();
for(let width of [400,450,500,550,600,625,650,700,750,800,850,900,950,1000,1050,1100,1200,1250,1400,1500,1600,1800,2000]){
for(let length of [1000,1200,1300,1400,1500,1600,1700,1800,1900,2000,2100,2200,2300,2400,2500,2600,2750,3000]){
for(let beds of [0,1,2])for(let garage of [false,true]){
 let compact=beds===0||length<1700;
 if((compact&&(width>850||garage||beds>1))||(!beds&&length>2100)||(beds===2&&width<600)||(garage&&width<625)||(!compact&&width<500))continue;
 const c=E.normalize({width,length,garage,beds,compact,floors:1}),rw=E.limits(c).rw;
 let n=0;
 for(let i=0;i<70&&n<7;i++){
 const m=i%2===0,q=i+Math.floor(i/5)*3;
 const v={id:'IQ',mirror:m,setback:compact?50+10*(q%9):175+(i*7%10)*25,car:500+(q%4)*25,bdepth:(width*length>1500000?400:325)+25*(i*3%5),kdepth:compact?300+(q%6)*25:250+(q%3)*50,extraDepth:(i*5%8)*30,band:165+(i%4)*15,sidepass:width<=675&&i%4===0,kset:200+(i%5)*35,court:80+10*(i%3),recExtra:(i%3)*10,recDepth:compact&&width>=500&&length>=1200&&width*length<=1500000?400+(q%4)*25:0};
 if(compact&&beds===1&&width>=625){Object.assign(v,{shortBand:true,rw:rw+(i%3)*20,recY:75+(q%5)*25,bh:325+(q%6)*25})}
 try{
 let p=E.candidate166(c,v);if(!E.validate(p).ok)continue;
 const signature=width+'/'+length+'/'+p.rooms.map(r=>[r.kind,r.x,r.y,r.w,r.h].join(',')).join(';');if(seen.has(signature))continue;
 seen.add(signature);n++;sizes.add(width+'x'+length);types.add(width+'x'+length+'-'+beds+'-'+garage);
 recipes.push([width,length,beds,+garage,+compact,+m,v.setback,v.car,v.bdepth,v.kdepth,v.extraDepth,v.band,+v.sidepass,v.kset,v.court,v.recExtra,v.recDepth,v.rw||0,v.recY||0,v.bh||0])
 }catch{}
 }
}
}}
fs.writeFileSync('www/iraq-library.js','(function(r){const a='+JSON.stringify({sizes:sizes.size,types:types.size,recipes})+';if(typeof module==="object")module.exports=a;else r.IraqLibrary=a})(globalThis);\n');console.log(recipes.length,sizes.size,types.size);

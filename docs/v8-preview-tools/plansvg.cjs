// Uses the app's own plan drawing function (extracted verbatim from www/app.js) to draw each floor.
const fs=require('fs'),W=process.env.WWW||'/home/claude/dev/www';
global.HouseOrthogonal=require(W+'/orthogonal');global.HouseFacadeDetails=require(W+'/facade-details');global.HouseFloors=require(W+'/floors');
const src=fs.readFileSync(W+'/app.js','utf8');let i=src.indexOf('function svg(p,dims=true)'),d=0,j=src.indexOf('{',i);for(let k=j;k<src.length;k++){if(src[k]=='{')d++;else if(src[k]=='}'){d--;if(!d){j=k;break;}}}
const colors={rec:'#ead4b4',kit:'#c7dde8',hall:'#f3e7ce',bath:'#b7dce2',guest:'#b7dce2',bed:'#dfd3e6',court:'#a8d1aa',front:'#e2ebd8',garage:'#d5dfe0',access:'#e4e9e2',pass:'#e4e3de',terrace:'#d9e6e2'};const m=n=>(n/100).toFixed(2),area=r=>(HouseOrthogonal.area(r)/10000).toFixed(2),esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const svg=eval('('+src.slice(i,j+1)+')');
module.exports=p=>[p,...(p.levels||[])].map((f,k)=>({level:k,svg:svg(k?{...f,config:{...p.config,...(f.config||{})}}:f,true)}));
if(require.main===module){const p=JSON.parse(fs.readFileSync(process.argv[2]));const out=process.argv[3];module.exports(p).forEach(x=>fs.writeFileSync(`${out}-L${x.level}.svg`,x.svg));}

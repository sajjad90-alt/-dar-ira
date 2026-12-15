const path=require('path');const W=process.env.WWW||path.join(__dirname,'../src163/www');
const E=require(W+'/engine');
function plan(width,length,floors,garage,beds=1){let options={width,length,floors,beds,garage};let p=E.generate(options).plans[0];if(!p&&garage){options.garage=false;p=E.generate(options).plans[0];}if(!p){options.beds=Math.max(1,beds-1);p=E.generate(options).plans[0];}if(!p&&width<750){options.compact=true;options.beds=0;p=E.generate(options).plans[0];}return p;}
const CASES=[
 ['A',400,1500,2,false],['B',500,2000,2,false],['C',600,2000,2,false],['D',750,2000,2,true],
 ['E',750,2000,1,true],['F',1000,2000,2,true,2],['G',1000,2000,1,true,2],['H',1200,2500,2,true,2],
 ['I',1200,2500,3,true,2],['J',750,2000,3,true],['K',1500,3000,2,true,2],['L',600,2000,3,false],
 ['M',1000,2500,3,true,2],['N',500,1500,1,false]];
module.exports={plan,CASES,W};

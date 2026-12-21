/* v1.3.4 — when the template engine finds no valid plan, test nearby settings with the SAME engine and
   report only the settings that really produce valid plans. Nothing is applied automatically. */
(function(root){'use strict';
const E0=typeof module!=='undefined'&&module.exports?require('./engine'):root.HouseEngine||root.DarEngine;
const label={stairType:()=>"اختيار نوع الدرج تلقائياً",garage:(f,t)=>t?'إضافة كراج':'إلغاء الكراج',beds:(f,t)=>`تغيير عدد غرف النوم الأرضية من ${f} إلى ${t}`,compact:(f,t)=>t?'النمط المدمج للأراضي الصغيرة':'التوزيع الاعتيادي'};
function suggest(cfg,engine){
  const E=engine||E0,base={...cfg},seen=new Set(),out=[];
  const key=c=>[c.beds,+!!c.garage,+!!c.compact,c.stairType||"auto"].join('|');seen.add(key(base));
  const tryIt=ch=>{
    const c={...base};const changes=[];
    for(const [k,v] of Object.entries(ch)){if(c[k]===v||(!['beds','stairType'].includes(k)&&!!c[k]===!!v))continue;changes.push({key:k,from:c[k],to:v,label:label[k](c[k],v)});c[k]=v;}
    if(!changes.length||seen.has(key(c)))return;seen.add(key(c));
    let r;try{r=E.generate(c);}catch{return;}
    if(r.plans&&r.plans.length)out.push({candidates:r.plans,changes,config:c,plans:r.plans.length,text:changes.map(x=>x.label).join(' + ')});
  };
  const b=base.beds,g=!!base.garage,cp=!!base.compact;
  const fixed=base.floors>1&&base.stairType&&base.stairType!=='auto';
  if(fixed)tryIt({stairType:'auto'});
  if(g)tryIt({garage:false});
  for(const d of [-1,1]){const n=b+d;if(n>=0&&n<=4)tryIt({beds:n});}
  tryIt({compact:!cp});
  if(g){for(const d of [-1,1]){const n=b+d;if(n>=0&&n<=4)tryIt({garage:false,beds:n});}tryIt({garage:false,compact:!cp});}
  if(!cp&&b>1)for(const n of [1,2])if(n<b){tryIt({beds:n});if(g)tryIt({garage:false,beds:n})}
  for(const n of [1,0])if(n!==b)tryIt({compact:true,garage:false,beds:n});
  for(const n of [0,1,2])if(n!==b&&!g)tryIt({compact:false,beds:n});
  if(fixed&&!out.length){
    for(const beds of [...new Set([b,b-1,1,0])].filter(n=>n>=0)){
      tryIt({stairType:'auto',beds});
      if(g)tryIt({stairType:'auto',beds,garage:false});
      if(out.length>=3)break;
    }
  }
  out.sort((x,y)=>x.changes.length-y.changes.length||Math.abs(b-x.config.beds)-Math.abs(b-y.config.beds)||y.plans-x.plans);
  return out.slice(0,4);
}
const api={suggest};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DarAdvisor=api;
})(globalThis);

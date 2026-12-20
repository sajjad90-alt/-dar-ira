/* Street-facing rooms. The same centimetre grid feeds the ordinary and Iraqi searches. */
(function(root){
'use strict';
const mode=w=>w<1100?null:w<=1250?'entry':'hall';
const description=w=>mode(w)==='entry'?'مطبخ • مدخل عائلي يوصل مباشرة إلى الهول • استقبال مستقل':
 mode(w)==='hall'?'مطبخ • هول أمامي بمدخل وشباك على الواجهة • استقبال مستقل':'';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,Math.round(n)));
function connects(p,a,b,kind='door'){
 return p.openings.some(z=>z.kind===kind&&((z.a===a&&z.b===b)||(z.a===b&&z.b===a)));
}
// Check actual rooms, shared doors and the outdoor strip leading to the family gate.
function matches(p){
 const type=mode(p.config.width),by=id=>p.rooms.find(r=>r.id===id),r=by('rec'),k=by('kit'),h=by('hall'),
       center=type==='entry'?by('entry'):h,f=by('family182');
 if(!r||!k||!h||!f||!center||f.y!==0||f.kind!=='access'||r.kind!=='rec'||k.kind!=='kit'||h.kind!=='hall')return false;
 if(!(Math.min(r.x+r.w,k.x+k.w)<center.x&&center.x+center.w<Math.max(r.x,k.x)))return false;
 if(!connects(p,center.id,f.id)||!connects(p,center.id,k.id)||f.y+f.h+p.config.outer!==center.y)return false;
 if(type==='entry')return center.kind==='pass'&&center.w>=120&&center.y+center.h+p.config.inner===h.y&&connects(p,center.id,h.id);
 return !by('entry')&&connects(p,h.id,f.id,'window');
}
function build({c,v,p,add,door,win,limits}){
 const {width:W,length:L,outer:o,inner:t,beds:n,garage}=c,{rw,rl}=limits(c);
 const X=W-o,Y=L-o,I=W-2*o,entry=mode(W)==='entry',j=v.index;
 const guest=!(c.compact||c.omitted?.includes('guest'));
 const minBed=Math.max(W*L>1500000?400:300,c.bedMin||0),minHall=W*L>1500000?400:300;
 const rear=n>=2,sideRoom=n===1||n>=3,paired=n===4,mid=entry||sideRoom;
 if(n>4||entry&&paired||minBed>500)throw Error('عدد غرف النوم لا يتسع ضمن هذا القالب');
 const usable=I-2*t,minK=garage?275:225;
 let recMin=Math.max(rw,sideRoom?minBed:0,guest?365:325),
     recMax=Math.min(sideRoom?500:580,usable-(entry?140:Math.max(400,minHall))-(paired?minBed:minK));
 if(recMax<recMin)throw Error('لا يتسع صف الواجهة');
 const recW=clamp((entry&&j===0?recMin:(entry ? .385 : .33)*usable+[0,25,-25,50,-50,10][j%6])+(c.recExtra||0),recMin,recMax);
 const left=usable-recW;
 let midW=entry?clamp(usable*.173+[0,-15,15,5][j%4],140,left-minK):
     clamp(left*.53+[0,20,-10,30][j%4],Math.max(400,paired?left-500:0),left-(paired?minBed:minK));
 const kitW=left-midW,mx=o+recW+t,kx=mx+midW+t;
 if(midW<(entry?140:400)||kitW<minK||paired&&(kitW<minBed||kitW>500))throw Error('عرض غير كافٍ');
 // Size the bedrooms and wet band first, then allocate the remaining depth to
 // the three bays. Never reduce the bedroom count or hide a requested garage.
 const minBand=135,minMid=mid?Math.max(minHall,sideRoom?minBed:0):0;
 const minRecY=guest?2*o+135:2*o+85;
 const minFront=Math.max(minRecY+Math.max(rl,recW+25),garage?o+500+225:0,minRecY+50+(entry?150:minHall));
 let spare=Y-minFront-minBand-(mid?minMid+2*t:t)-(rear?minBed+t:0);
 if(spare<0)throw Error('النزال لا يكفي للمساحات المطلوبة');
 const take=amount=>{let x=Math.max(0,Math.min(amount,spare));spare-=x;return x};
 const band=minBand+take([35,45,25,55,15,0][j%6]);
 let mh=mid?minMid+take(Math.max(0,Math.min(sideRoom?500:590,450+(j%5)*15)-minMid)):0;
 let bh=rear?minBed+take(Math.max(0,Math.min(500,425+(j%4)*25)-minBed)):0;
 if(mid)mh+=take(Math.min(sideRoom?500:630,mh+Math.max(0,spare-195))-mh);
 if(rear)bh+=take(Math.min(500-bh,spare-265));
 const B=Y-bh,Q=B-(rear?t:0)-band,F=Q-(mid?mh+2*t:t),M=F+t;
 const recY=clamp(F-Math.max(rl,recW+25,635+(j%5)*25),minRecY,F-Math.max(rl,recW+25));
 const sideBath=!entry&&sideRoom&&!paired;
 const bathDepth=Math.min(mh,205+15*(j%4)),kitEnd=sideBath?F+mh-bathDepth:F;
 const ky=Math.max(garage?500+o:0,recY+50,kitEnd-Math.min(525,Math.max(sideBath?490:350,kitW+10*(j%3))));
 const centerY=entry?Math.max(recY+50,F-335-(j%3)*25):
   Math.min(ky,Math.max(recY+50,F-555-(j%3)*20,mid?Math.min(recY+180,Q-t-770):0));
 if(kitEnd-ky<200||F-centerY<(entry?150:minHall))throw Error('عمق غير كافٍ');
 const guestW=guest?120:0,offset=guest?guestW+o:0;
 // The guest WC opens sideways into the reception court. Leave the entire
 // central axis and the vehicle path unobstructed all the way to the street.
 add('rec','rec',o,recY,recW,F-recY);
 add('kit','kit',kx,ky,kitW,kitEnd-ky);
 const center=entry?'entry':'hall';
 if(entry)add('entry','pass',mx,centerY,midW,F-centerY).name='مدخل العائلة';
 else add('hall','hall',mx,centerY,midW,(mid?Q-t:F)-centerY);
 add('f1','front',o+offset,0,recW-offset+t,recY-o);
 if(guest){
  const gh=recY-3*o<150+80?recY-2*o:150,gy=recY-o-gh;
  add('guest','guest',o,gy,guestW,gh);
  if(gy>o)add('fg','front',o,0,offset,gy-o);
  door('guest','f1',70);win('guest','f1',35,.8);
 }
 add('family182','access',mx,0,midW,centerY-o).name='مسار المدخل';
 add('cross','access',mx+midW,0,t,Math.min(centerY,ky)-o);
 const carW=garage?(kitW>=395?Math.min(335,kitW-80):kitW):0;
 if(garage)add('car','garage',kx,0,carW,ky-o);
 if(kitW>carW)add('fr','front',kx+carW,0,kitW-carW,ky-o);
 door('rec','f1',90,.9);win('rec','f1',Math.min(195,recW-offset-120),.42);
 door(center,'family182',entry?100:110,.1);
 if(!entry)win('hall','family182',Math.min(210,midW-150),.5);
 win('kit',garage?'car':'fr',Math.min(205,Math.round((carW||kitW)*.54)));
 door('kit',center,90,.85);
 const bed=(id,x,y,w,h)=>add(id,'bed',x,y,w,h);
 if(sideRoom)bed(n===1?'b1':'b3',o,M,recW,mh);
 if(paired)bed('b4',kx,M,kitW,mh);
 if(sideBath)add('bath','bath',kx,kitEnd+t,kitW,bathDepth);
 if(entry){
  const hx=sideRoom?mx:o;
  add('hall','hall',hx,M,X-hx,mh);
  door('entry','hall',100,.1);
 }
 if(sideRoom)door('hall',n===1?'b1':'b3',85);
 if(paired)door('hall','b4',85);
 if(sideBath)door('hall','bath',80);
 // Short side lightwells and a single shared distribution band.
 const cw=100,px=o+cw+t,rx=X-cw,bw=sideBath?0:Math.min(215,155+15*(j%4)),bx=rx-t-bw;
 add('cL','court',o,Q,cw,band);
 add('cR','court',rx,Q,cw,band);
 add('p','pass',px,Q,(sideBath?rx:bx)-t-px,band);
 door('hall','p',95);
 door('p','cL',75);
 if(!sideBath){
  add('bath','bath',bx,Q,bw,band);
  door('p','bath',75);door('bath','cR',70);win('bath','cR',45,.9);
 }else{
  door('p','cR',75);win('bath','cR',75);
 }
 if(sideRoom)win(n===1?'b1':'b3','cL',80);
 else if(entry)win('hall','cL',80);
 if(entry)win('hall','cR',80);
 if(paired)win('b4','cR',80);
 if(rear){
  const gap=I>1000+t,core=gap?Math.max(110,I-1000-2*t):0;
  const w1=Math.floor((I-t-(gap?core+t:0))/2),w2=I-w1-t-(gap?core+t:0);
  if(Math.min(w1,w2)<minBed)throw Error('عرض غرف النوم لا يكفي');
  bed('b1',o,B,w1,bh);bed('b2',X-w2,B,w2,bh);
  win('b1','cL',80);win('b2','cR',80);
  if(gap){
   add('p3','pass',o+w1+t,B,core,bh).name=core>=160?'ردهة الملابس':'موزّع غرف النوم';
   door('p','p3',85);door('p3','b1',85,.75);door('p3','b2',85,.75);
  }else{door('p','b1',85);door('p','b2',85)}
 }else if(!sideRoom&&!entry){
  win('rec','cL',75);
 }
 if(v.mirror){
  for(const r of p.rooms)r.x=W-r.x-r.w;
  for(const z of p.openings){
   if(z.axis==='v')z.at=W-z.at-z.gap;
   else{z.start=W-z.start-z.size;[z.lo,z.hi]=[W-z.hi,W-z.lo]}
  }
 }
 p.frontage182=mode(W);p.notes.push(description(W));
 return p
}
function pool(c,make,validate){
 const seen=new Set(),plans=[];
 for(let j=0;j<18;j++)for(const mirror of [false,true]){
  const v={id:'street-'+mode(c.width)+'-'+j+'-'+Number(mirror),index:j,mirror,street182:true};
  try{
   const p=make({...c},v),key=p.rooms.map(r=>[r.x,r.y,r.w,r.h].join(',')).join('/');
   if(seen.has(key))continue;
   seen.add(key);p.validation=validate(p);
   if(p.validation.ok)plans.push(p);
  }catch(e){if(e.name!=='Error')throw e}
 }
 return {plans:c._pool?plans:plans.slice(0,5),errors:plans.length?[]:['لم يتّسع النزال وعدد الغرف لهذا التوزيع الأمامي. راجع متطلبات الأرضي أو اختر أحد البدائل المقترحة.']}
}
const api={mode,description,build,matches,pool};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Frontage182=api
})(globalThis);

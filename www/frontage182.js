/* Street-facing rooms. The same centimetre grid feeds the ordinary and Iraqi searches. */
(function(root){
'use strict';
const mode=w=>w<1100?null:w<=1250?'entry':'hall';
const description=w=>mode(w)==='entry'?'مطبخ • مدخل عائلي بعرض أقصاه ١٫٥ م يوصل مباشرة إلى الهول • استقبال مستقل':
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
 if(type==='entry')return center.kind==='pass'&&center.w>=120&&center.w<=150&&f.w===center.w&&center.y+center.h+p.config.inner===h.y&&connects(p,center.id,h.id);
 return !by('entry')&&connects(p,h.id,f.id,'window');
}
function build({c,v,p,add,door,win,limits}){
 const {width:W,length:L,outer:o,inner:t,beds:n,garage}=c,{rw,rl}=limits(c);
 const X=W-o,Y=L-o,I=W-2*o,entry=mode(W)==='entry',j=v.index;
 const guest=!(c.compact||c.omitted?.includes('guest'));
 const minBed=Math.max(W*L>1500000?400:300,c.bedMin||0),minHall=W*L>1500000?400:300;
 const rear=n>=2,sideRoom=n===1||n>=3,paired=n===4,mid=entry||sideRoom;
 if(n>4||entry&&paired||minBed>500)throw Error('عدد غرف النوم لا يتسع ضمن هذا القالب');
 const direct=entry&&!rear,lateral=!entry&&!rear;
 const flush=n===1&&!v.distribution184;
 const usable=I-2*t,minK=garage?275:225;
 let recMin=Math.max(rw,sideRoom?minBed:0,guest?365:325),
     recMax=Math.min(direct&&sideRoom&&W*L<=1500000?400:sideRoom?500:580,usable-(entry?140:Math.max(400,minHall))-(paired?minBed:minK));
 if(recMax<recMin)throw Error('لا يتسع صف الواجهة');
 const recW=clamp((direct&&j===0?Math.max(400,recMin):entry&&j===0?recMin:(entry ? .385 : .33)*usable+[0,25,-25,50,-50,10][j%6])+(c.recExtra||0),recMin,recMax);
 const left=usable-recW;
 let midW=entry?Math.min(left-minK,[150,145,140,150][j%4]):
     clamp(left*.53+[0,20,-10,30][j%4],Math.max(400,paired?left-500:0),left-(paired?minBed:minK));
 if(flush&&lateral)midW=Math.min(midW,2*(100+t)+245);
 const kitW=left-midW,mx=o+recW+t,kx=mx+midW+t;
 if(midW<(entry?140:400)||kitW<minK||paired&&(kitW<minBed||kitW>500))throw Error('عرض غير كافٍ');
 // Size the bedrooms and wet band first, then allocate the remaining depth to
 // the three bays. Never reduce the bedroom count or hide a requested garage.
 // Guest access stays in front of the kitchen. Reserve the vehicle lane and
 // a separate walking strip when the user requests parking.
 const moveWC=guest&&kitW>=120+o+(garage?355:170);
 const minBand=paired?225+t:direct?120:135,minMid=mid?Math.max(minHall,sideRoom?minBed:0):0;
 const minRecY=2*o+(guest&&!moveWC?135:80);
 const minFront=Math.max(minRecY+Math.max(rl,recW+25),garage?o+500+225:0,minRecY+50+(entry?150:minHall));
 let spare=Y-minFront-minBand-(mid?minMid+2*t:t)-(rear?minBed+t:0);
 // The one-bedroom plan has no cross-corridor. In short plots, count
 // only the actual wall and the services running alongside the bedroom.
 const tight=flush&&spare<0;
 if(tight){
  const clear=Y-minFront-t;
  if(clear<Math.max(minBed,direct?125+2*t+140+100:95+t+180))throw Error('النزال لا يكفي للمساحات المطلوبة');
  spare=0;
 }else if(spare<0)throw Error('النزال لا يكفي للمساحات المطلوبة');
 const take=amount=>{let x=Math.max(0,Math.min(amount,spare));spare-=x;return x};
 const band=minBand+take(direct?[0,10,15,20,5,0][j%6]:paired?0:[0,10,5,15,0,5][j%6]);
 let mh=mid?minMid+take(Math.max(0,Math.min(sideRoom?500:590,direct?375+(j%5)*10:450+(j%5)*15)-minMid)):0;
 let bh=rear?minBed+take(Math.max(0,Math.min(500,425+(j%4)*25)-minBed)):0;
 if(mid)mh+=take(Math.min(sideRoom?500:630,mh+Math.max(0,spare-195))-mh);
 if(rear)bh+=take(Math.min(500-bh,spare-265));
 const B=Y-bh,Q=B-(rear?t:0)-band,front=tight?minFront:Q-(mid?mh+2*t:t);
 // Lengthen the reception up to the back of a full rectangular bedroom.
 const recEnd=flush?Math.max(front,Y-t-500):lateral&&!sideRoom?Y:front;
 const F=flush&&direct?recEnd:front,M=F+t;
 let recY=clamp(front-Math.max(rl,recW+25,635+(j%5)*25),minRecY,front-Math.max(rl,recW+25));
 const sideBath=!entry&&sideRoom&&!paired&&rear;
 const bathDepth=Math.min(mh,205+15*(j%4)),kitEnd=lateral?Y-t-180-10*(j%3):sideBath?F+mh-bathDepth:F;
 const ky=Math.max(garage?500+o:0,moveWC?2*o+150:0,recY+50,kitEnd-Math.min(525,Math.max(sideBath||lateral?490:350,kitW+10*(j%3))));
 const centerY=entry?Math.max(recY+50,F-(direct?255:315)-(j%3)*20):
   Math.min(ky,Math.max(recY+50,F-555-(j%3)*20,mid?Math.min(recY+180,Q-t-770):0));
 if(kitEnd-ky<200||(lateral?Y:F)-centerY<(entry?150:minHall))throw Error('عمق غير كافٍ');
 const guestW=guest?120:0,offset=guest&&!moveWC?guestW+o:0;
 // Keep the family entrance clear from street to hall.
 if(flush)recY+=Math.min(recEnd-front,Math.min(ky,centerY)-50-recY);
 add('rec','rec',o,recY,recW,recEnd-recY);
 add('kit','kit',kx,ky,kitW,(flush&&lateral?Y:kitEnd)-ky);
 const center=entry?'entry':'hall';
 if(entry)add('entry','pass',mx,centerY,midW,F-centerY).name='مدخل العائلة';
 else add('hall','hall',mx,centerY,midW,(flush?kitEnd:lateral?Y:mid?Q-t:F)-centerY);
 add('f1','front',o+offset,0,recW-offset+t,recY-o);
 if(guest&&!moveWC){
  const gh=recY-3*o<150+80?recY-2*o:150,gy=recY-o-gh;
  add('guest','guest',o,gy,guestW,gh);
  if(gy>o)add('fg','front',o,0,offset,gy-o);
  door('guest','f1',70);win('guest','f1',35,.8);
 }
 add('family182','access',mx,0,midW,centerY-o).name=entry?'مسار المدخل':'فناء الهول';
 add('cross','access',mx+midW,0,t,Math.min(centerY,ky)-o);
 const lane=kitW-(moveWC?guestW+o:0);
 const carW=garage?(moveWC||lane>=395?Math.min(335,lane-80):lane):0;
 if(garage)add('car','garage',kx,0,carW,ky-o);
 if(lane>carW)add('fr','front',kx+carW,0,lane-carW,ky-o);
 if(moveWC){
  const gx=X-guestW,gh=ky-3*o-150>=80?150:ky-2*o;
  add('guest','guest',gx,o,guestW,gh);
  if(ky>2*o+gh)add('fg','front',gx-o,2*o+gh,guestW+o,ky-3*o-gh);
  door('guest','fr',70);win('guest','fr',35,.8);
 }
 door('rec','f1',90,.9);win('rec','f1',Math.min(195,recW-offset-120),.42);
 door(center,'family182',entry?100:110,.1);
 if(!entry)win('hall','family182',Math.min(210,midW-150),.5);
 win('kit',garage?'car':'fr',Math.min(205,Math.round((carW||lane)*.54)));
 door(center,'kit',90,.85);
 const bed=(id,x,y,w,h)=>add(id,'bed',x,y,w,h);
 if(sideRoom)bed(n===1?'b1':'b3',o,recEnd+t,recW,flush?Y-recEnd-t:mh);
 if(paired)bed('b4',kx,M,kitW,mh);
 if(sideBath)add('bath','bath',kx,kitEnd+t,kitW,bathDepth);
 const cw=100,px=o+cw+t,rx=X-cw;
 if(!rear){
  const G=typeof module!=='undefined'&&module.exports?require('./orthogonal'):root.HouseOrthogonal;
  if(flush&&direct){
   // Line up the wet rooms under the family entry. Leave a single short
   // return for the bedroom door. The clear seating area runs to the stair.
   const wy=Y-cw,depth=Math.min(205,wy-2*t-(recEnd+t)-125),by=wy-t-depth;
   if(depth<140)throw Error('لا يتسع شريط الخدمات');
   const hall=add('hall','hall',kx,M,kitW,Y-M);
   G.add(hall,{x:mx,y:M,w:kx-mx,h:by-t-M});
   add('bath','bath',mx,by,midW,depth);
   add('cL','court',mx,wy,midW,cw);
   // Swing back into a long enough entry, clear of the bedroom opening.
   if(F-centerY>=220)door('hall','entry',100,.1);
   else door('entry','hall',100,.9);
   door('hall','b1',85,.9);
   win('b1','cL',80);
   door('hall','bath',80);
   win('bath','cL',65);
   door('hall','cL',75);
   p.openings.at(-1).courtGlazed183=true;
   p.notes.push('غرفة النوم مستطيلة. المنور بجوار الصحيات وبابه المزجّج من الهول. للصحيات باب واحد وشباك على المنور.');
  }else if(flush){
   // In a wide frontage the central hall can be rectangular. Keep both
   // wells beside the bathroom, outside the hall and the bedroom.
   const sy=kitEnd+t,ww=Math.min(cw,Math.floor((midW-2*t-140)/2));
   if(ww<80)throw Error('عرض غير كافٍ للمنورين');
   add('cL','court',mx,sy,ww,Y-sy);
   add('bath','bath',mx+ww+t,sy,midW-2*(ww+t),Y-sy);
   add('cR','court',mx+midW-ww,sy,ww,Y-sy);
   door('hall','b1',85);win('b1','cL',105);
   door('hall','bath',80);
   door('hall','cL',Math.min(75,ww-10));
   door('kit','cR',75);win('bath','cR',65);
   p.notes.push('الهول وغرفة النوم مستطيلان. المنوران بجانبي الصحيات وبابها الوحيد من الهول.');
  }else{
   if(direct){
    // Keep the stair zone continuous along the rear. The short front leg
    // runs from the entrance to the bathroom, beside the kitchen court.
    const hx=sideRoom?mx:o,bw=Math.min(195,kitW-cw-2*t),bx=rx-t-bw;
    const sh=clamp(Y-M-t-350,155,190);
    const hall=add('hall','hall',hx,M,X-hx,Y-M);
    G.set(hall,[{x:hx,y:M,w:bx-t-hx,h:sh+t},
      {x:hx,y:M+sh+t,w:X-hx,h:Y-M-sh-t}]);
    add('cR','court',rx,M,cw,sh);
    add('bath','bath',bx,M,bw,sh);
    door('entry','hall',100,.9);
    const main=p.openings.at(-1);main.start=main.hi-main.size-15;
    win('hall','cR',80);
   }else{
    const sy=kitEnd+t;
    add('cR','court',rx,sy,cw,Y-sy);
    add('bath','bath',kx,sy,rx-t-kx,Y-sy);
   }
   if(sideRoom){
    // Only when the direct arrangements have failed, including stair fit.
    add('cL','court',o,Q,cw,band);
    add('p','pass',px,Q,mx-t-px,band);
    door('hall','p',85);door('p','cL',75);
    door('hall','b1',85);win('b1','cL',80);
    p.distribution184=true;
    p.notes.push('ممر قصير للوصول إلى المنور مع بقاء غرفة النوم مستطيلة.');
   }
   door('hall','bath',80);
   door('kit','cR',75);win('bath','cR',65);
   p.notes.push('الصحيات بباب واحد من الهول وشباك على منور المطبخ. الوصول إلى المنور من المطبخ.');
  }
 }else{
  if(entry){
   const hx=sideRoom?mx:o;
   add('hall','hall',hx,M,X-hx,mh);
   door('entry','hall',100,.1);
  }
  if(sideRoom)door('hall','b3',85);
  if(paired)door('hall','b4',85);
  if(sideBath)door('hall','bath',80);
  // The bedrooms behind this row still require independent access.
  // Keep that route short, without sending visitors through either room.
  const bw=sideBath?0:Math.min(215,155+15*(j%4)),bx=rx-t-bw;
  add('cL','court',o,Q,cw,band);
  add('cR','court',rx,Q,cw,band);
  const pass=add('p','pass',px,Q,(sideBath?rx:bx)-t-px,band);
  if(paired){
   const G=typeof module!=='undefined'&&module.exports?require('./orthogonal'):root.HouseOrthogonal;
   G.add(pass,{x:bx-t,y:Q+135+t,w:bw+t,h:90});
  }
  door('hall','p',95);
  door('p','cL',75);
  if(!sideBath){
   add('bath','bath',bx,Q,bw,paired?135:band);
   door('p','bath',75);win('bath','cR',55);
   if(paired)door('p','cR',75);
   else if(!entry)door('kit','cR',75);
  }else{
   door('p','cR',75);win('bath','cR',75);
  }
  if(sideRoom)win('b3','cL',80);
  else if(entry)win('hall','cL',80);
  if(entry){
   door('hall','cR',75);if(sideRoom)p.openings.at(-1).courtGlazed183=true;
  }
  if(paired)win('b4','cR',80);
  {
   const gap=I>1000+t,core=gap?Math.max(110,I-1000-2*t):0;
   const w1=Math.floor((I-t-(gap?core+t:0))/2),w2=I-w1-t-(gap?core+t:0);
   if(Math.min(w1,w2)<minBed)throw Error('عرض غرف النوم لا يكفي');
   bed('b1',o,B,w1,bh);bed('b2',X-w2,B,w2,bh);
   win('b1','cL',80);win('b2','cR',80);
   if(gap){
    add('p3','pass',o+w1+t,B,core,bh).name=core>=160?'ردهة الملابس':'موزّع غرف النوم';
    door('p','p3',85);door('p3','b1',85,.1);door('p3','b2',85,.1);
   }else{door('p','b1',85);door('p','b2',85)}
  }
 }
 if(v.mirror)reflect(p);
 p.frontage182=mode(W);p.notes.push(description(W));
 return p
}
function reflect(p){
  const W=p.config.width;
  for(const r of p.rooms){r.x=W-r.x-r.w;for(const t of r.tiles||[])t.x=W-t.x-t.w}
  for(const z of p.openings){
   if(z.axis==='v')z.at=W-z.at-z.gap;
   else{z.start=W-z.start-z.size;[z.lo,z.hi]=[W-z.hi,W-z.lo]}
  }
  return p
}
function pool(c,make,validate,distribution184=false){
 const seen=new Set(),plans=[];
 for(let j=0;j<18;j++)for(const mirror of [false,true]){
  const v={id:'street-'+mode(c.width)+'-'+j+'-'+Number(mirror)+(distribution184?'-pass':''),index:j,mirror,street182:true,distribution184};
  try{
   const p=make({...c},v),key=p.rooms.map(r=>[r.x,r.y,r.w,r.h].join(',')).join('/');
   if(seen.has(key))continue;
   seen.add(key);p.validation=validate(p);
   if(p.validation.ok)plans.push(p);
  }catch(e){if(e.name!=='Error')throw e}
 }
 if(!plans.length&&c.beds===1&&!distribution184)return pool(c,make,validate,true);
 return {plans:c._pool?plans:plans.slice(0,5),errors:plans.length?[]:['لم يتّسع النزال وعدد الغرف لهذا التوزيع الأمامي. راجع متطلبات الأرضي أو اختر أحد البدائل المقترحة.']}
}
const api={mode,description,build,matches,pool,reflect};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Frontage182=api
})(globalThis);

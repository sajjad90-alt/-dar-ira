/* v1.3.4 release test: support matrix, geometric integrity, 7.5x20 regression, setback/oblique view, advisor. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const E=require('../www/engine'),F=require('../www/facade-details'),P=require('../www/facade-parametric'),I=require('../www/facade-iso'),T=require('../www/ai-facade-packet'),V=require('../www/advisor');
const memo=new Map(),gen=c=>{const k=JSON.stringify(c);if(!memo.has(k))memo.set(k,E.generate(c));return memo.get(k);},EM={...E,generate:gen};
const facade=p=>{const b=F.model(p);return P.attach(b,P.generate(b,1,0));};
const sizes=[[350,1100],[400,1500],[500,1500],[600,2500],[750,2000],[1000,1500],[1000,2000],[1200,2500]];
const lines=[];let supported=0,refused=0;
function wellFormed(x){const st=[],re=/<(\/?)([A-Za-z][\w:-]*)([^>]*?)(\/?)>/g;let m;while((m=re.exec(x))){if(m[4])continue;if(m[1]){if(st.pop()!==m[2])return false;}else st.push(m[2]);}return st.length===0;}

/* ---- 1. support matrix: every size x floors 1..3 x garage yes/no ---- */
function integrity(p,tag){
  const c=p.config,W=c.width,L=c.length,o=c.outer,t=c.inner,v=E.validate(p);
  A(v.ok,`${tag}: validate ${v.errors}`);
  // no unintended voids: in the exact (compressed) grid of room edges, the uncovered area (= walls) may not contain a rectangle wider AND taller than the thickest wall
  const rs=p.rooms,wall=Math.max(o,t),tiles=rs.flatMap(r=>r.tiles||[r]);
  const xs=[...new Set([0,W,...tiles.flatMap(q=>[q.x,q.x+q.w])])].sort((a,b)=>a-b),ys=[...new Set([0,L,...tiles.flatMap(q=>[q.y,q.y+q.h])])].sort((a,b)=>a-b);
  const unc=ys.slice(0,-1).map((y0,j)=>xs.slice(0,-1).map((x0,i)=>!tiles.some(q=>q.x<=x0&&x0+1<=q.x+q.w&&q.y<=y0&&y0+1<=q.y+q.h)));
  for(let i0=0;i0<xs.length-1;i0++)for(let i1=i0;i1<xs.length-1;i1++){if(xs[i1+1]-xs[i0]<=wall)continue;let run=0;for(let j=0;j<ys.length-1;j++){let all=true;for(let i=i0;i<=i1;i++)if(!unc[j][i]){all=false;break;}run=all?run+ys[j+1]-ys[j]:0;A(run<=wall,`${tag}: unclassified void ${xs[i1+1]-xs[i0]} x ${run} cm at x=${xs[i0]} y=${ys[j+1]-run} (> wall ${wall})`);}}
  // measuring chains: wherever a straight line crosses rooms across the whole plot, rooms + walls = outer dimension
  const cuts=(k,lo,hi)=>{const a=[...new Set(rs.flatMap(r=>(r.tiles||[r]).flatMap(q=>k==='y'?[q.y,q.y+q.h]:[q.x,q.x+q.w])))].filter(n=>n>=lo&&n<=hi).sort((a,b)=>a-b);return a.slice(0,-1).map((n,i)=>(n+a[i+1])/2);};
  const chain=(axis,mid)=>{const iv=[];for(const r of rs)for(const q of (r.tiles||[r])){if(axis==='y'?(q.y<mid&&mid<q.y+q.h):(q.x<mid&&mid<q.x+q.w))iv.push(axis==='y'?[q.x,q.x+q.w]:[q.y,q.y+q.h]);}return iv.sort((a,b)=>a[0]-b[0]);};
  let complete=0;
  for(const [axis,lo,hi,start,end] of [['y',0,L,o,W-o],['x',0,W,o,L-o]]){for(const mid of cuts(axis,lo,hi)){const iv=chain(axis,mid);if(!iv.length||iv[0][0]>(axis==='y'?o:0)||iv.at(-1)[1]<end)continue;if(axis==='x'&&iv[0][0]!==0&&iv[0][0]!==o)continue;let ok=true,sum=iv[0][1]-iv[0][0];for(let i=1;i<iv.length;i++){const gap=iv[i][0]-iv[i-1][1];if(gap<0)A.fail(`${tag}: overlap on ${axis}=${mid}`);if(![t,o].includes(gap))ok=false;sum+=gap+iv[i][1]-iv[i][0];}if(ok){complete++;A.equal(iv[0][0]+sum,iv.at(-1)[1],`${tag}: chain sum ${axis}=${mid}`);}}}
  A(complete>=2,`${tag}: no complete measuring chain found`);
  // openings stand on real shared walls
  for(const z of p.openings)A(rs.find(r=>r.id===z.a)&&rs.find(r=>r.id===z.b),`${tag}: opening room`);
}
for(const [w,l] of sizes)for(const fl of [1,2,3])for(const garage of [true,false]){
  let best=null;
  search:for(const compact of [false,true])for(const beds of (w<=750?[1,0,2]:[2,1,3,0])){
    let r;try{r=gen({width:w,length:l,floors:fl,garage,beds,compact});}catch(e){continue;}
    if(r.plans.length){best={r,beds,compact};break search;}
  }
  const tag=`${w/100}x${l/100} floors=${fl} garage=${garage?'yes':'no'}`;
  if(best){
    supported++;
    for(const [i,p] of best.r.plans.entries()){
      integrity(p,tag+' plan'+i);
      A.equal(1+(p.levels||[]).length,fl,tag+': floors attached');
      const g=facade(p);A.equal(g.levels.length,fl,tag+': facade levels');
      for(const lv of g.levels)for(const o of lv.openings)A(o.w>0&&o.height>0&&o.x>=0&&o.x+o.w<=w,tag+': facade opening inside frontage');
      // oblique massing must agree with the model's front-face table
      const rows=I.frontRows(g);const m=I.mass(p,g);for(const r of rows.filter(q=>q.kind!=='guest'&&!q.wallReturn)){const cx=(r.x0+r.x1)/2;let i=m.xs.findIndex((x,k)=>x<=cx&&cx<m.xs[k+1]);A(i>=0,tag+': strip inside mass x-grid');const L=r.floor;let j=0;while(j<m.ny&&!m.grid[L][j][i])j++;A.equal(m.ys[j],r.y,`${tag}: floor ${r.floor} strip ${r.room} front plane (mass ${m.ys[j]} vs model ${r.y})`);}
    }
    lines.push(`${tag}: SUPPORTED beds=${best.beds} compact=${best.compact} plans=${best.r.plans.length}`);
  }else{
    refused++;
    const cfg={width:w,length:l,floors:fl,garage,beds:w<=750?1:2,compact:false},r=gen(cfg);
    A(r.errors.length&&r.plans.length===0,tag+': refusal must carry an explicit reason');
    const sg=V.suggest(cfg,EM);for(const s of sg){const q=gen(s.config);A(q.plans.length>0,tag+': advisor suggestion must really work');for(const p of q.plans)A(E.validate(p).ok);}
    lines.push(`${tag}: NO VALID TEMPLATE (${r.errors[0]}) | tested alternatives: ${sg.length?sg.map(s=>s.text).join(' ; '):'none'}`);
  }
}
// sizes the owner relies on must stay supported
for(const [w,l,fl,gar] of [[750,2000,1,true],[750,2000,2,true],[750,2000,3,true],[750,2000,3,false],[1200,2500,3,true],[1200,2500,1,false],[500,1500,3,false],[400,1500,2,false],[600,2500,3,false],[1000,2000,3,false],[1000,1500,3,false],[350,1100,3,false]])A(lines.some(x=>x.startsWith(`${w/100}x${l/100} floors=${fl} garage=${gar?'yes':'no'}: SUPPORTED`)),`regression: ${w}x${l} f${fl} g${gar} must stay supported`);

/* ---- 2. 7.5 x 20 m, 3 floors: values from the real packet ---- */
{
  const p=E.generate({width:750,length:2000,beds:1,garage:true,floors:3}).plans[0],g=facade(p),before=JSON.stringify([p,g]);
  A.deepEqual(g.levels.map(l=>l.z),[0,324,648]);A.equal(g.levels.length*g.floorHeight,972);A.equal(g.roofParapet,45);A.equal(g.fence.height,200);A.equal(g.fence.thickness,25);
  const f0=g.levels[0],rec=f0.strips.find(s=>s.room==='rec'),kit=f0.strips.find(s=>s.room==='kit');
  A.equal(rec.y,325);A.equal(kit.y,525);A.equal(kit.y-rec.y,200,'left/right front difference');
  const b=g.levels[1].balconies[0];A.deepEqual([b.x,b.w,b.projection,b.y,b.wallY],[400,325,75,450,525]);A.equal(b.wallY-b.y,b.projection);
  A.equal(g.levels[0].balconies.length+g.levels[2].balconies.length,0,'no balcony on ground or second floor');
  const win=(L,x)=>g.levels[L].openings.find(o=>o.kind==='window'&&o.x===x);
  for(const L of [1,2]){const a=win(L,35),c=win(L,421);A(a&&c);A.deepEqual([a.w,a.height,a.z-g.levels[L].z],[85,150,90]);A.deepEqual([c.w,c.height,c.z-g.levels[L].z],[70,150,90]);}
  const door=g.levels[1].openings.find(o=>o.kind==='door');A.deepEqual([door.x,door.w,door.height],[640,80,220]);
  A.deepEqual(g.fence.gates.map(x=>[x.x,x.w,x.kind]),[[265,110,'pedestrian'],[400,325,'garage']]);
  const parts=[...g.fence.walls.map(w=>[w.x,w.w]),...g.fence.gates.map(x=>[x.x,x.w])].sort((a,b)=>a[0]-b[0]);A.deepEqual(parts.map(x=>x[1]),[265,110,25,325,25]);A.equal(parts.reduce((s,x)=>s+x[1],0),750);
  // setback text and oblique drawing are derived from these exact numbers
  const sl=I.setbackLines(g);A(sl.filter(x=>x.startsWith('  ')).every(x=>x.length<=94),'data lines must not wrap in the PDF: '+sl.find(x=>x.startsWith('  ')&&x.length>94));const txt=sl.join('\n');
  for(const s of ['face Y=325','face Y=525','difference 200','projection=75 (=wallY-frontY=75)','front edge Y=450','FLOOR 2','Changes against floor 1: none']) A(txt.includes(s),'setback text missing: '+s);
  for(const side of [1,-1]){const svg=I.svg(p,g,{side});A(svg.startsWith('<svg')&&svg.endsWith('</svg>'));A((svg.match(/<polygon/g)||[]).length>40);for(const s of ['Y=325','Y=525','200 cm','projection 75'])A(svg.includes(s),'oblique svg missing '+s);A(wellFormed(svg),'oblique SVG must be well-formed XML');}
  const pk=T.prompt(p,g,'new',false).join(' ');A(pk.includes('SETBACK VIEW'));
  A.equal(JSON.stringify([p,g]),before,'oblique/setback generation must not change the project');
}
/* ---- 3. flat front: no invented setback ---- */
{const p=E.generate({width:1200,length:2500,beds:3,garage:true,floors:2}).plans[0],g=facade(p),txt=I.setbackLines(g).join('\n');for(const [i,lv] of g.levels.entries()){const ys=lv.strips.filter(s=>s.kind!=='guest'&&s.w>s.thickness).map(s=>s.y);if(new Set(ys).size===1)A(txt.includes('none (flat front)'));}A(I.svg(p,g,{side:1}).includes('<polygon'));}

/* ---- 4. advisor ---- */
{const cfg={width:1000,length:1500,beds:1,garage:true,floors:1},before=JSON.stringify(cfg),r=E.generate(cfg);A.equal(r.plans.length,0);const sg=V.suggest(cfg,EM);A(sg.length>=1);A.equal(JSON.stringify(cfg),before,'advisor must not mutate the request');A(sg.every(s=>s.changes.length&&E.generate(s.config).plans.length===s.plans));A(sg[0].changes.length<=sg.at(-1).changes.length);}

const report=`v1.3.4 support matrix (engine templates, honest results)\nsupported=${supported} refused=${refused}\n`+lines.join('\n')+'\n';
const out=path.join(__dirname,'..','docs','support-matrix-v134.txt');try{fs.writeFileSync(out,report);}catch{}
console.log(`PASS v134: ${supported} supported and ${refused} honestly refused size/floor/garage combinations; chains close, openings valid, mass agrees with facade model, 7.5x20 3-floor regression (325/525, balcony 75, fence 265+110+25+325+25 after the 80 cm rule), oblique SVG/text, advisor.`);

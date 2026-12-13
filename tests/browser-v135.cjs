/* Real Chromium test at phone size (412x850, touch). Needs Playwright + poppler (pdftotext/pdfinfo/pdftoppm).
   Not part of `npm test` because GitHub runners lack Playwright by default:  node tests/browser-v134.cjs [outDir]
   This is a BROWSER test. It is not an Android device test and not an external Gemini test. */
const http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process'),A=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..','www'),out=path.resolve(process.argv[2]||path.join(__dirname,'..','docs','browser-v134'));fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.txt':'text/plain','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('no');}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
const sh=(c)=>cp.execSync(c,{encoding:'utf8',maxBuffer:1<<26});
const log=[],ok=(m)=>{log.push('PASS '+m);console.log('PASS '+m);};
(async()=>{
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/';
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:412,height:850},deviceScaleFactor:2,isMobile:true,hasTouch:true,acceptDownloads:true,locale:'ar'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push('pageerror '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push('console '+m.text());});
  await page.goto(base);await page.waitForSelector('#form');
  A.equal((await page.textContent('header small')).includes('1.3.5'),true);ok('header shows version 1.3.5');
  A.equal((await (await page.request.get(base+'version.txt')).text()).trim(),'1.3.5');ok('version.txt = 1.3.5');
  // ---- generate 7.5x20, 3 floors, garage, 1 bedroom
  await page.fill('#width','7.5');await page.fill('#length','20');await page.selectOption('#floors','3');await page.selectOption('#garage','yes');await page.selectOption('#beds','1');
  await page.click('#form button[type=submit]');await page.waitForFunction(()=>state.plans.length>=1);
  const info=await page.evaluate(()=>({n:state.plans.length,levels:state.plans[0].levels.length,valid:state.plans.every(p=>HouseEngine.validate(p).ok)}));
  A.equal(info.n,5);A.equal(info.levels,2);A(info.valid);ok(`7.5x20 / 3 floors / garage: ${info.n} valid alternatives in the browser`);
  await page.screenshot({path:path.join(out,'01-plan-phone.png')});
  // horizontal overflow check (controls must not be clipped)
  const over=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);A(over<=1,'horizontal overflow '+over);ok('no horizontal overflow at 412 px');
  // ---- pinch zoom with two real touch points
  await page.locator('#viewport').scrollIntoViewIfNeeded();const box=await page.locator('#viewport').boundingBox(),cx=box.x+box.width/2,cy=box.y+Math.min(box.height/2,200);A(cy>0&&cy<850,'viewport centre on screen '+cy);
  const cdp=await ctx.newCDPSession(page);const z0=await page.evaluate(()=>view.z);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx-30,y:cy,id:1},{x:cx+30,y:cy,id:2}]});
  for(let k=1;k<=8;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx-30-k*10,y:cy,id:1},{x:cx+30+k*10,y:cy,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const z1=await page.evaluate(()=>view.z);A(z1>z0,`pinch zoom ${z0} -> ${z1}`);ok(`two-finger pinch zoom works (${z0.toFixed(2)} -> ${z1.toFixed(2)})`);
  await page.click('#resetZoom');
  // ---- AI tab
  await page.click('[data-tab=ai]');await page.waitForSelector('#aiIsoExport',{state:'visible'});await page.locator('#aiEditBox').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'02-ai-tab-phone.png')});
  A.equal(await page.locator('#aiPacketExport,#aiPacketBox,#aiDimsExport,#aiEditExport,#aiPacketMode').count(),0,'PDF packet UI is removed');ok('AI tab no longer offers the PDF packet');
  const snap=()=>page.evaluate(()=>JSON.stringify({s:state,f:window.DarParamFacade?DarParamFacade.exportState():null}));
  const before=await snap();
  // ---- v1.3.5: dimension viewer + dims PDF
  {const before3=await snap();
   await page.click('[data-tab=facade]');await page.waitForSelector('#dimsView svg',{state:'attached'});
   const nsv=await page.evaluate(()=>document.querySelectorAll('#dimsView svg').length);A.equal(nsv,2,'plan+front sheet');
   const txt=await page.evaluate(()=>document.getElementById('dimsView').textContent);A(/الطلعة|بروز|طلعة/.test(txt)||txt.length>50,'sheet text');
   await page.selectOption('#dimsLevel','1');await page.waitForFunction(()=>document.querySelectorAll('#dimsView svg').length===2);
   const ov=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);A(ov<=1,'overflow '+ov);
   await page.locator('#dimsBox').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'05-dims-viewer-phone.png')});
   const [dp]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.click('#dimsView .dims-sheet button')]);const pf=path.join(out,'dims-sheet.png');await dp.saveAs(pf);A(/PNG image data/.test(sh(`file "${pf}"`)));
   await page.click('[data-tab=ai]');await page.waitForSelector('#aiSingleExport',{state:'visible'});const [d1]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.click('#aiSingleExport')]);const sf=path.join(out,'material-map.png');await d1.saveAs(sf);
   A(/PNG image data, (2048 x \d+|\d+ x 2048)/.test(sh(`file "${sf}"`)),'material map is a 2048 px PNG');
   const mp=await page.inputValue('#aiEditPrompt');A(/MATERIAL TEXTURING ONLY/.test(mp)&&/ONE image of the facade only/.test(mp)&&/No floor plan/.test(mp),'material prompt in the box');A(/^[\x20-\x7e\n]*$/.test(mp),'prompt ascii');
   const cols=sh(`python3 -c "from PIL import Image;im=Image.open('${sf}').convert('RGB');c=im.getcolors(1000000);print(len(c))"`);A(+cols<1500,'flat map has few colours '+cols);
   const [d2]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.click('#aiIsoExport')]);const isf=path.join(out,'angled-map.png');await d2.saveAs(isf);
   A(/PNG image data, (2048 x \d+|\d+ x 2048)/.test(sh(`file "${isf}"`)),'angled map is a 2048 px PNG');
   const ip=await page.inputValue('#aiEditPrompt');A(/ANGLED|angled/.test(ip)&&/OPEN/.test(ip)&&/car/.test(ip)&&/^[\x20-\x7e\n]*$/.test(ip),'angled prompt mentions open gate + car, ascii');
   const icols=sh(`python3 -c "from PIL import Image;im=Image.open('${isf}').convert('RGB');c=im.getcolors(1000000);print(len(c))"`);A(+icols<2500,'angled map has few colours '+icols);
   const hasRed=sh(`python3 -c "from PIL import Image;im=Image.open('${isf}').convert('RGB');print(sum(1 for p in im.getdata() if p==(192,57,43)))"`);A(+hasRed>500,'car colour present in angled map '+hasRed);
    // style modes + reference photo
    for(const [mode,re] of [['white',/white-and-graphite/],['travertine',/travertine house/],['mix',/mix of the two/],['current',/travertine house/]]){await page.selectOption('#aiStyleMode',mode);await page.click('#aiIsoExport');await page.waitForFunction(()=>/ارفع الخريطة إلى Gemini/.test(document.getElementById('aiEditStatus').textContent),null,{timeout:60000}).catch(()=>{});await page.waitForTimeout(400);const t=await page.inputValue('#aiEditPrompt');A(re.test(t)&&/STYLE TARGET/.test(t)&&/^[\x20-\x7e\n]*$/.test(t),'style prompt '+mode);}
    const refp=path.join(out,'ref.png');sh(`python3 -c "from PIL import Image,ImageDraw;im=Image.new('RGB',(400,300),(80,150,230));d=ImageDraw.Draw(im);d.rectangle((0,120,400,300),fill=(232,224,205));d.rectangle((40,140,160,300),fill=(74,77,80));d.rectangle((200,140,300,300),fill=(250,250,250));im.save('${refp}')"`);
    await page.setInputFiles('#aiStyleRef',refp);await page.waitForFunction(()=>document.querySelectorAll('#aiStylePalette i').length>=2,null,{timeout:15000});const nsw=await page.locator('#aiStylePalette i').count();
    await page.selectOption('#aiStyleMode','white');await page.click('#aiIsoExport');await page.waitForTimeout(2500);const rp=await page.inputValue('#aiEditPrompt');A(/SECOND attached image is the style reference/.test(rp)&&/Dominant colours of the reference: /.test(rp)&&/#[0-9a-f]{6}/.test(rp),'reference palette in prompt');ok(`style modes work; reference photo gives ${nsw} palette colours and enters the prompt`);
    await page.setInputFiles('#aiStyleRef',[]);
   // compose: upload a fake Gemini facade and check plan is pasted unchanged beside it
   const fake=path.join(out,'fake-gemini.png');sh(`python3 -c "from PIL import Image;Image.new('RGB',(900,1100),(120,160,200)).save('${fake}')"`);
   await page.setInputFiles('#aiResultFile',fake);const [d5]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.click('#aiCompose')]);const cf=path.join(out,'composed.png');await d5.saveAs(cf);
   const sz=sh(`python3 -c "from PIL import Image;im=Image.open('${cf}');print(im.size[0],im.size[1]);px=im.convert('RGB');print(px.getpixel((200,300)))"`).split('\n');A(/^\d+ 1900$/.test(sz[0].trim()),'composed height '+sz[0]);A(sz[1].includes('120, 160, 200'),'facade pixels kept '+sz[1]);
   A(/دون تغيير/.test(await page.textContent('#aiComposeStatus')),'compose status');
   A.equal(await snap(),before3,'project unchanged by dims');ok(`dimension sheets: viewer (2 SVG/floor), PNG save, flat maps, style modes, compose, project unchanged`);}
  // ---- PWA offline reload
  const sw=await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active;});A(sw);
  await ctx.setOffline(true);await page.reload();await page.waitForSelector('#form');A((await page.textContent('header small')).includes('1.3.5'));ok('service worker: app reloads and works with the network off');
  await ctx.setOffline(false);
  // ---- export error path: oversize / wrong reference file is rejected with a message
  await page.click('[data-tab=ai]').catch(()=>{});
  await page.setInputFiles('#aiStyleRef',{name:'x.txt',mimeType:'text/plain',buffer:Buffer.from('hello')});await page.waitForFunction(()=>/PNG|JPEG|WebP/.test(document.getElementById('toast').textContent),null,{timeout:10000});ok('wrong reference file type rejected with a message');
  // ---- advisor in the real UI: 10x15 with garage must show real, clickable alternatives
  await page.reload();await page.waitForSelector('#form');
  await page.fill('#width','10');await page.fill('#length','15');await page.selectOption('#floors','1');await page.selectOption('#garage','yes');await page.selectOption('#beds','2');
  await page.click('#form button[type=submit]');await page.waitForSelector('#advisor button');
  const n=await page.locator('#advisor button').count();A(n>=1);await page.locator('#errors').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'04-advisor-phone.png')});
  const label=await page.locator('#advisor button').first().textContent();await page.locator('#advisor button').first().click();await page.waitForFunction(()=>state.plans.length>0);
  const valid=await page.evaluate(()=>state.plans.every(p=>HouseEngine.validate(p).ok));A(valid);ok(`advisor: ${n} real alternatives; applying "${label}" yields valid plans only on click`);
  A.deepEqual(errors,[],'browser errors: '+errors.join(' | '));ok('no console or page errors');
  fs.writeFileSync(path.join(out,'browser-test-log.txt'),log.join('\n')+'\n');
  await browser.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1);});

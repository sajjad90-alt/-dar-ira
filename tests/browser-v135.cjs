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
  await page.click('[data-tab=ai]');await page.waitForSelector('#aiPacketExport',{state:'visible'});await page.locator('#aiPacketBox').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'02-ai-tab-phone.png')});
  await page.selectOption('#aiPacketMode','new');const noteNew=await page.textContent('#aiPacketModeNote');A(/تنبيه/.test(noteNew)&&/عنصراً زخرفياً/.test(noteNew),'mode note must warn that decorative elements are not sent');await page.selectOption('#aiPacketMode','locked');const noteLocked=await page.textContent('#aiPacketModeNote');A(!/تنبيه/.test(noteLocked));ok('mode note warns in NEW mode that the displayed decorative facade is not sent; locked mode explains it is');
  const snap=()=>page.evaluate(()=>JSON.stringify({s:state,f:window.DarParamFacade?DarParamFacade.exportState():null}));
  const before=await snap();
  const pdfs={};
  for(const [mode,ref] of [['new',false],['locked',true]]){
    await page.selectOption('#aiPacketMode',mode);
    if(ref)await page.setInputFiles('#aiPacketReference',path.join(__dirname,'..','www','icon-512.png'));else await page.setInputFiles('#aiPacketReference',[]);
    await page.fill('#aiPacketBrief','واجهة حديثة، حجر فاتح، إضاءة مخفية');
    const [dl]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.click('#aiPacketExport')]);
    const f=path.join(out,`packet-${mode}.pdf`);await dl.saveAs(f);pdfs[mode]=f;
    await page.waitForFunction(()=>/تم تجهيز/.test(document.getElementById('aiPacketStatus').textContent),null,{timeout:60000});
    ok(`PDF exported in the browser (${mode}): ${dl.suggestedFilename()} ${(fs.statSync(f).size/1048576).toFixed(2)} MB`);
  }
  A.equal(await snap(),before);ok('project state identical before/after both exports (source data unchanged)');
  // ---- inspect PDFs
  for(const [mode,f] of Object.entries(pdfs)){
    const info=sh(`pdfinfo "${f}"`),pages=+info.match(/Pages:\s+(\d+)/)[1];const txt=sh(`pdftotext -layout "${f}" -`);
    A(pages>=19,`${mode}: pages ${pages}`);
    for(const s of ['SETBACK VIEW','SETBACK / DEPTH SUMMARY','face Y=325','face Y=525','difference 200','projection=75 (=wallY-frontY=75)','front edge Y=450','LAND width=750 depth=2000 outerWall=25 innerWall=25 floorCount=3','floorToFloor=324','roofParapet=45','"x":265,"w":110','"kind":"garage"','FLOOR 2 / Z=648','FACADE CHECKLIST','NO balcony on floor 0','NO balcony on floor 2','X 35-120 (4.7%-16.0% of frontage)'])A(txt.includes(s),`${mode}: PDF text lacks "${s}"`);
    A.equal(txt.includes('SELECTED DECORATIVE ELEMENTS'),mode==='locked');
    // locate and rasterise the oblique pages
    const titles=[];for(let i=1;i<=pages;i++){const t=sh(`pdftotext -f ${i} -l ${i} "${f}" -`).split('\n').slice(0,3).join(' ');titles.push(t);}
    const ob=titles.map((t,i)=>/Oblique massing/.test(t)?i+1:0).filter(Boolean);A.equal(ob.length,2,`${mode}: oblique pages found: ${ob}`);
    sh(`pdftoppm -r 80 -png -f ${ob[0]} -l ${ob[0]} "${f}" "${path.join(out,'pdf-'+mode+'-oblique-right')}"`);sh(`pdftoppm -r 80 -png -f ${ob[1]} -l ${ob[1]} "${f}" "${path.join(out,'pdf-'+mode+'-oblique-left')}"`);
    const imgs=sh(`pdfimages -list "${f}" | tail -n +3 | wc -l`).trim();A(+imgs>=10,'embedded drawings '+imgs);
    ok(`${mode}: ${pages} pages, oblique pages ${ob.join('&')}, ${imgs} embedded drawings, 7.5x20 values present in selectable text`);
    if(mode==='locked')A(titles.at(-1).includes('STYLE ONLY'),'style reference page last');
  }
  await page.selectOption('#aiPacketMode','new');await page.click('#aiPacketFixCopy');await page.waitForFunction(()=>document.getElementById('aiPacketFix').value.startsWith('CORRECTION REQUEST'));const fx=await page.inputValue('#aiPacketFix');A(fx.includes('FLOOR 1: 2 window(s), 1 door(s), 1 balcony(ies).')&&fx.includes('NO balcony on floor 2'));ok('correction prompt generated from the current model');
  {const before2=await snap();const [dl3]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.click('#aiEditExport')]);const f=path.join(out,'facade-edit-input.png');await dl3.saveAs(f);
   await page.waitForFunction(()=>/تم حفظ الصورة/.test(document.getElementById('aiEditStatus').textContent));
   const id=sh(`file "${f}"`);A(/PNG image data, \d+ x \d+/.test(id),id);const dm=id.match(/(\d+) x (\d+)/);A(Math.max(+dm[1],+dm[2])===2048,'png size '+id);
   const stat=sh(`python3 -c "import sys;from PIL import Image;im=Image.open('${f}').convert('RGB');import collections;c=collections.Counter(im.getdata());print(len(c),c.most_common(1)[0][1]/(im.width*im.height))"`).trim().split(' ');A(+stat[0]>50&&+stat[1]<0.6,'png must be a real drawing: '+stat);
   const pr=await page.inputValue('#aiEditPrompt');A(pr.startsWith('IMAGE EDIT TASK')&&pr.includes('exactly 3 floor(s)')&&pr.includes('floor 1: 2 window(s), 1 door(s), 1 balcony(ies)'));
   A.equal(await snap(),before2,'project unchanged by edit-image export');ok(`edit-image export: ${id.split(': ')[1]}, ${stat[0]} distinct colours, prompt matches the model, project unchanged`);}
  // ---- v1.3.5: dimension viewer + dims PDF
  {const before3=await snap();
   await page.click('[data-tab=facade]');await page.waitForSelector('#dimsView svg',{state:'attached'});
   const nsv=await page.evaluate(()=>document.querySelectorAll('#dimsView svg').length);A.equal(nsv,2,'plan+front sheet');
   const txt=await page.evaluate(()=>document.getElementById('dimsView').textContent);A(/الطلعة|بروز|طلعة/.test(txt)||txt.length>50,'sheet text');
   await page.selectOption('#dimsLevel','1');await page.waitForFunction(()=>document.querySelectorAll('#dimsView svg').length===2);
   const ov=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);A(ov<=1,'overflow '+ov);
   await page.locator('#dimsBox').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'05-dims-viewer-phone.png')});
   const [dp]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.click('#dimsView .dims-sheet button')]);const pf=path.join(out,'dims-sheet.png');await dp.saveAs(pf);A(/PNG image data/.test(sh(`file "${pf}"`)));
   await page.click('[data-tab=ai]');await page.waitForSelector('#aiDimsExport',{state:'visible'});
   const [dd]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.click('#aiDimsExport')]);const df=path.join(out,'dims.pdf');await dd.saveAs(df);
   const dt=sh(`pdftotext "${df}" -`);A(/PROJECTING VOLUME/.test(dt)&&/How to use these dimension sheets/i.test(dt),'dims pdf text');
   const pg=+sh(`pdfinfo "${df}" | grep Pages`).match(/\d+/)[0];A(pg>=6,'pages '+pg);
   const [d1]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.click('#aiSingleExport')]);const sf=path.join(out,'material-map.png');await d1.saveAs(sf);
   A(/PNG image data, (2048 x \d+|\d+ x 2048)/.test(sh(`file "${sf}"`)),'material map is a 2048 px PNG');
   const mp=await page.inputValue('#aiEditPrompt');A(/MATERIAL TEXTURING ONLY/.test(mp)&&/ONE image of the facade only/.test(mp)&&/No floor plan/.test(mp),'material prompt in the box');A(/^[\x20-\x7e\n]*$/.test(mp),'prompt ascii');
   const cols=sh(`python3 -c "from PIL import Image;im=Image.open('${sf}').convert('RGB');c=im.getcolors(1000000);print(len(c))"`);A(+cols<1500,'flat map has few colours '+cols);
   const [d2]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.click('#aiIsoExport')]);const isf=path.join(out,'angled-map.png');await d2.saveAs(isf);
   A(/PNG image data, (2048 x \d+|\d+ x 2048)/.test(sh(`file "${isf}"`)),'angled map is a 2048 px PNG');
   const ip=await page.inputValue('#aiEditPrompt');A(/ANGLED|angled/.test(ip)&&/OPEN/.test(ip)&&/car/.test(ip)&&/^[\x20-\x7e\n]*$/.test(ip),'angled prompt mentions open gate + car, ascii');
   const icols=sh(`python3 -c "from PIL import Image;im=Image.open('${isf}').convert('RGB');c=im.getcolors(1000000);print(len(c))"`);A(+icols<2500,'angled map has few colours '+icols);
   const hasRed=sh(`python3 -c "from PIL import Image;im=Image.open('${isf}').convert('RGB');print(sum(1 for p in im.getdata() if p==(192,57,43)))"`);A(+hasRed>500,'car colour present in angled map '+hasRed);
   // compose: upload a fake Gemini facade and check plan is pasted unchanged beside it
   const fake=path.join(out,'fake-gemini.png');sh(`python3 -c "from PIL import Image;Image.new('RGB',(900,1100),(120,160,200)).save('${fake}')"`);
   await page.setInputFiles('#aiResultFile',fake);const [d5]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.click('#aiCompose')]);const cf=path.join(out,'composed.png');await d5.saveAs(cf);
   const sz=sh(`python3 -c "from PIL import Image;im=Image.open('${cf}');print(im.size[0],im.size[1]);px=im.convert('RGB');print(px.getpixel((200,300)))"`).split('\n');A(/^\d+ 1900$/.test(sz[0].trim()),'composed height '+sz[0]);A(sz[1].includes('120, 160, 200'),'facade pixels kept '+sz[1]);
   A(/دون تغيير/.test(await page.textContent('#aiComposeStatus')),'compose status');
   const ed=await page.evaluate(()=>{document.getElementById('aiEditExport').scrollIntoView();return 1});
   const [d4]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.click('#aiEditExport')]);await d4.saveAs(path.join(out,'edit2.png'));
   const pr2=await page.inputValue('#aiEditPrompt');A(/SECOND ATTACHMENT/.test(pr2)&&/DEPTH DATA/.test(pr2),'edit prompt has dims');
   A.equal(await snap(),before3,'project unchanged by dims');ok(`dimension sheets: viewer (2 SVG/floor), PNG save, dims PDF ${pg} pages, edit prompt carries depth data, project unchanged`);}
  // ---- offline: PDF still builds, notice shown, Gemini button does not leave the app
  await page.evaluate(()=>navigator.serviceWorker&&navigator.serviceWorker.ready);
  await ctx.setOffline(true);await page.evaluate(()=>window.dispatchEvent(new Event('offline')));
  const notice=await page.textContent('#aiPacketNet');A(/لا يوجد اتصال بالإنترنت/.test(notice));await page.locator('#aiPacketNet').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'03-offline-notice-phone.png')});ok('offline notice displayed');
  await page.selectOption('#aiPacketMode','new');await page.setInputFiles('#aiPacketReference',[]);
  const [dl2]=await Promise.all([page.waitForEvent('download',{timeout:120000}),page.click('#aiPacketExport')]);await dl2.saveAs(path.join(out,'packet-offline.pdf'));ok('PDF still exports while offline');
  await page.click('#aiPacketGemini');await page.waitForFunction(()=>/لا يوجد اتصال/.test(document.getElementById('toast').textContent));ok('Gemini button explains the missing connection instead of failing silently');
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));await ctx.setOffline(false);
  // ---- PWA offline reload
  const sw=await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active;});A(sw);
  await ctx.setOffline(true);await page.reload();await page.waitForSelector('#form');A((await page.textContent('header small')).includes('1.3.5'));ok('service worker: app reloads and works with the network off');
  await ctx.setOffline(false);
  // ---- export error path: oversize / wrong reference file is rejected with a message
  await page.click('[data-tab=ai]').catch(()=>{});
  await page.setInputFiles('#aiPacketReference',{name:'x.txt',mimeType:'text/plain',buffer:Buffer.from('hello')});
  await page.click('#aiPacketExport');await page.waitForFunction(()=>/تعذر التصدير/.test(document.getElementById('aiPacketStatus').textContent));ok('wrong reference file type: clear error message');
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

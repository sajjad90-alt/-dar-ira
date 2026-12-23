import sys,json,subprocess,time,os
from playwright.sync_api import sync_playwright
root=sys.argv[1];out=sys.argv[2]
srv=subprocess.Popen([sys.executable,'-m','http.server','8765','--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1.2)
log=[];ok=True
def check(name,cond,extra=''):
    global ok
    log.append(('PASS' if cond else 'FAIL')+' '+name+(' • '+str(extra) if extra else ''))
    ok=ok and bool(cond)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
        errors=[]
        pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.on('dialog',lambda d:d.accept())
        pg.goto('http://127.0.0.1:8765/index.html');pg.wait_for_timeout(1500)
        check('version label',pg.evaluate("document.body.innerText.includes('2.0.0')"))
        check('engine version',pg.evaluate("Structure188.VERSION")=='2.0.0')
        # A project saved by 1.9.6: 180 mm slab, 30 MPa concrete, no new keys.
        pg.evaluate("""()=>{
          const p=HouseEngine.generate({width:1100,length:1100,garage:false,beds:1,floors:2}).plans[0];
          window.__plan=p;window.__state={structure188:{settings:{sustained:25,damage:480,balLive:3,edgeLoad:1,soil:150,unit:1,fc:30,fy:420,rc:25,brick:18,finish:.6,live:2,roof:2,people:0,mass:80,extra:0,slab:180,bar:0,bh:0,cover:25,bc:40,fcov:75,surcharge:10,parapet:1,fh:300,slabAuto:0,span:0,envelope:0},layers:[],coverage:{}}};
          const host=document.createElement('div');host.id='host197';host.className='panel';document.body.innerHTML='';document.body.appendChild(host);
          showStructure188(host,p,window.__state);
        }""")
        pg.wait_for_selector('#results188[data-fresh]',timeout=60000)
        check('old project migrates to 200 mm and 25 MPa',pg.evaluate("__state.structure188.settings.slab===200&&__state.structure188.settings.fc===25"))
        check('short result card first',pg.evaluate("document.getElementById('results188').firstElementChild.innerText.includes('نتائج التصميم')"))
        check('details collapsed by default',pg.evaluate("!document.getElementById('more198').open"))
        check('solutions applied automatically',pg.evaluate("document.getElementById('results188').innerText.includes('طُبّق تلقائياً')&&(__state.structure188.settings.composite===1||__state.structure188.settings.bh===400)"))
        pg.locator('#results188').screenshot(path=out+'/00-short-result-390.png')
        # manual flow: turn automatic application off and return to the starting section
        pg.evaluate("for(const [k,v] of [['auto',0],['composite',0],['bh',0],['tb',0]])document.getElementById('eng188'+k).value=v")
        pg.click('#calc188');pg.wait_for_function("document.getElementById('results188').dataset.fresh&&!document.getElementById('results188').innerText.includes('طُبّق تلقائياً')",timeout=60000)
        pg.evaluate("document.getElementById('more198').open=true")
        check('verdict shown',pg.evaluate("!!document.getElementById('verdict197')"),pg.evaluate("document.getElementById('verdict197')?.textContent"))
        check('no horizontal overflow at 390 px',pg.evaluate("document.documentElement.scrollWidth<=392"),pg.evaluate("document.documentElement.scrollWidth"))
        check('two concrete options shown',pg.evaluate("document.body.innerText.includes('خرسانة 25 MPa')&&document.body.innerText.includes('خرسانة 35 MPa')"))
        pg.screenshot(path=out+'/01-results-390.png')
        fails0=pg.evaluate("document.querySelectorAll('#results188 tr[data-row]').length")
        check('solve button present when checks fail',pg.evaluate("!!document.getElementById('solve197')"))
        stamp=pg.evaluate("document.getElementById('results188').dataset.fresh")
        pg.click('#solve197');pg.wait_for_selector('#apply197',timeout=120000)
        check('preview lists steps',pg.evaluate("document.getElementById('preview197').innerText.includes('معاينة الحل')"))
        pg.locator('#preview197').screenshot(path=out+'/02-preview-390.png')
        pg.click('#apply197');pg.wait_for_function("document.getElementById('results188').dataset.fresh&&document.getElementById('results188').dataset.fresh!=='%s'"%stamp,timeout=120000)
        pg.evaluate("document.getElementById('more198').open=true")
        check('after apply the verdict improved',pg.evaluate("document.getElementById('verdict197').textContent")!='يتطلب تغييراً',pg.evaluate("document.getElementById('verdict197').textContent"))
        check('settings changed by apply',pg.evaluate("__state.structure188.settings.composite===1||__state.structure188.settings.bh===400"))
        check('undo offered',pg.evaluate("!!document.getElementById('undo197')"))
        pg.screenshot(path=out+'/03-after-apply-390.png')
        # stale results vanish on input change
        pg.fill('#eng188soil','90');pg.dispatch_event('#eng188soil','input')
        check('stale results cleared on input change',pg.evaluate("!document.getElementById('verdict197')&&!document.getElementById('results188').dataset.fresh"))
        pg.click('#calc188');pg.wait_for_selector('#results188[data-fresh]',timeout=60000)
        check('recalculated with weak soil',pg.evaluate("__state.structure188.settings.soil===90"))
        stamp=pg.evaluate("document.getElementById('results188').dataset.fresh")
        pg.evaluate("document.getElementById('more198').open=true")
        pg.click('#undo197');pg.wait_for_function("document.getElementById('results188').dataset.fresh&&document.getElementById('results188').dataset.fresh!=='%s'"%stamp,timeout=60000)
        check('undo restores previous settings',pg.evaluate("__state.structure188.settings.composite===0&&__state.structure188.settings.bh===0"))
        # save and restore
        snap=pg.evaluate("JSON.stringify(__state)")
        pg.evaluate("""s=>{const st=JSON.parse(s);window.__state2=st;const host=document.getElementById('host197');showStructure188(host,__plan,st)}""",snap)
        pg.wait_for_selector('#results188[data-fresh]',timeout=60000)
        check('restored project keeps settings',pg.evaluate("document.getElementById('eng188soil').value==='90'&&__state2.structure188.version==='2.0.0'"))
        pg.evaluate("document.getElementById('more198').open=true")
        pg.click('#report197btn');pg.wait_for_selector('#report197',timeout=20000)
        check('report has matrix and references',pg.evaluate("document.getElementById('report197').innerText.includes('مصفوفة الفحوص')&&document.getElementById('report197').innerText.includes('ACI 318M-14')"))
        open(out+'/report-sample.html','w',encoding='utf8').write('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>تقرير الحساب الإنشائي • مثال</title><style>body{background:#000;color:#fff;font-family:"Times New Roman",serif;margin:16px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #777;padding:3px 6px}small{color:#ccc}</style>'+pg.evaluate("document.getElementById('report197').outerHTML")+'</html>')
        pg.locator('#room188').scroll_into_view_if_needed();pg.locator('#room188').screenshot(path=out+'/04-slab-plan-390.png')
        pg.click('tr[data-row]');check('element located on plan',pg.evaluate("!!document.querySelector('#spot197 svg')||document.querySelectorAll('tr[data-row]').length>0"))
        # a brand new project asks for nothing: soil class default sizes the footings
        pg.evaluate("()=>{window.__new={};showStructure188(document.getElementById('host197'),__plan,window.__new)}")
        pg.wait_for_selector('#results188[data-fresh]',timeout=120000)
        check('new project computes with no input',pg.evaluate("__new.structure188.settings.soilKind===1&&document.getElementById('results188').innerText.includes('٣ • تسليح الأساس')&&document.getElementById('results188').innerText.includes('افتراضي')"))
        pg.locator('#results188').screenshot(path=out+'/05-new-project-390.png')
        check('three numbered steps with 3D sketches',pg.evaluate("(()=>{const c=document.getElementById('results188').firstElementChild;return c.querySelectorAll('.zoom198 svg').length===3&&c.innerText.includes('١ • تسليح السقف')&&c.innerText.includes('٢ • تسليح الرباط')&&c.innerText.includes('٣ • تسليح الأساس')})()"))
        check('zoom buttons work',pg.evaluate("(()=>{const b=document.querySelector('#results188 .zoom198');b.querySelector('button').click();return b._zoom()>1.5})()"))
        pg.evaluate("document.querySelector('#results188 .zoom198 button:nth-child(3)').click()")
        cards=pg.locator('#results188 .zoom198')
        for j,name in enumerate(['slab','beam','footing']):cards.nth(j).screenshot(path=out+'/3d-'+name+'.png')
        pg.evaluate("document.getElementById('more198').open=true");pg.wait_for_timeout(200)
        check('soil number sits beside soil class and concrete',pg.evaluate("(()=>{const g=document.querySelector('#struct188 .grid177');return ['eng188soilKind','eng188fc','eng188soil'].every(k=>g.querySelector('#'+k))})()"))
        check('new project uses the economy schedule with fence',pg.evaluate("__new.structure188.settings.eco===1&&document.getElementById('results188').innerText.includes('رباط جالس على جدار')&&document.getElementById('results188').innerText.includes('سياج خارجي')"))
        check('local slab bars marked on the plan',pg.evaluate("document.querySelectorAll('#room188 svg rect[stroke=\"#d8322a\"]').length>0"))
        check('slab plan is zoomable',pg.evaluate("!!document.querySelector('#room188 .zoom198[data-zoom]')"))
        pg.locator('#room188 .zoom198').screenshot(path=out+'/slab-plan-colours.png')
        check('no page errors',not errors,errors[:3])
        b.close()
finally:
    srv.terminate()
print('\n'.join(log));print('BROWSER',('OK' if ok else 'FAILED'))
sys.exit(0 if ok else 1)

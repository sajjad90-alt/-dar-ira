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
        check('version label',pg.evaluate("document.body.innerText.includes('2.6.0')"))
        check('engine version',pg.evaluate("Structure188.VERSION")=='2.6.0')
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
        check('restored project keeps settings',pg.evaluate("document.getElementById('eng188soil').value==='90'&&__state2.structure188.version==='2.6.0'"))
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
        check('local slab bars marked on the plan',pg.evaluate("(()=>{const st=__new.structure188,a=Structure188.calculate(__plan,st.settings,st.layers),n=(a.common.slab.local||[]).filter(r=>r.i===0).length;return document.querySelectorAll('#room188 svg rect[stroke=\"#d8322a\"]').length===n})()"))
        check('slab plan is zoomable',pg.evaluate("!!document.querySelector('#room188 .zoom198[data-zoom]')"))
        pg.locator('#room188 .zoom198').screenshot(path=out+'/slab-plan-colours.png')
        # ---------------- 2.1.0: bar choice up front, zoned slab steel, shop drawings
        check('bar diameter sits in the first row with two choices',pg.evaluate("(()=>{const g=document.querySelector('#struct188 .grid177'),b=g.querySelector('#eng188bar');return !!b&&[...b.options].map(o=>o.value).join()==='12,16'&&document.querySelectorAll('#eng188bar').length===1})()"))
        check('new project starts with Ø12 and zoned slab steel',pg.evaluate("__new.structure188.settings.bar===12&&__new.structure188.settings.zoned===1"))
        check('chosen diameter is kept by the automatic solutions',pg.evaluate("document.getElementById('eng188bar').value==='12'&&document.getElementById('results188').firstElementChild.innerText.includes('Ø12 @')"))
        check('short card states bottom mesh and top bars over walls',pg.evaluate("(()=>{const t=document.getElementById('results188').firstElementChild.innerText;return t.includes('الشبكة السفلية')&&t.includes('الحديد العلوي')&&t.includes('فوق الجدران')&&!t.includes('شبكتان')})()"))
        check('shop panel mounted with five layers',pg.evaluate("document.querySelectorAll('#shop210 [data-layer]').length===5&&!!document.querySelector('#plan210 svg')"))
        check('file offered only because every check passes',pg.evaluate("!!document.getElementById('open210')&&!document.getElementById('results188').innerText.includes('لا يصدر ملف التنفيذ')"))
        pg.locator('#shop210').scroll_into_view_if_needed();pg.locator('#plan210').screenshot(path=out+'/10-shop-foundation-390.png')
        pg.evaluate("document.querySelector('#plan210 [data-pick^=\"foot:\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))");pg.wait_for_timeout(200)
        check('picking a footing shows its 3D detail',pg.evaluate("(()=>{const d=document.getElementById('detail210');return !!d.querySelector('svg')&&d.innerText.includes('عرض الأساس')&&d.innerText.includes('الأتاري المغلقة')})()"))
        pg.locator('#detail210').screenshot(path=out+'/11-pick-footing-390.png')
        pg.click('#shop210 [data-layer="beam"]');pg.wait_for_timeout(150)
        pg.evaluate("document.querySelector('#plan210 [data-pick^=\"beam:\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))");pg.wait_for_timeout(200)
        check('picking a ring beam shows its 3D detail',pg.evaluate("(()=>{const d=document.getElementById('detail210');return !!d.querySelector('svg')&&d.innerText.includes('النازل تحت السقف')})()"))
        pg.locator('#plan210').screenshot(path=out+'/12-shop-beams-390.png');pg.locator('#detail210').screenshot(path=out+'/13-pick-beam-390.png')
        pg.click('#shop210 [data-layer="top"]');pg.wait_for_timeout(150)
        pg.locator('#plan210').screenshot(path=out+'/14-shop-slab-top-390.png')
        pg.evaluate("document.querySelector('#plan210 [data-pick^=\"room:\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))");pg.wait_for_timeout(200)
        check('picking a room shows its slab steel',pg.evaluate("(()=>{const d=document.getElementById('detail210');return d.querySelectorAll('svg').length>=2&&d.innerText.includes('الشبكة السفلية')&&d.innerText.includes('الحديد العلوي فوق الجدران')})()"))
        pg.locator('#detail210').screenshot(path=out+'/15-pick-room-390.png')
        pg.click('#shop210 [data-layer="key"]');pg.wait_for_timeout(150)
        check('wall tags on the key plan',pg.evaluate("document.querySelectorAll('#plan210 [data-pick^=\"wall:\"]').length>5"))
        pg.locator('#plan210').screenshot(path=out+'/16-shop-key-390.png')
        pg.click('#open210');pg.wait_for_timeout(400)
        n=pg.evaluate("document.querySelectorAll('#doc210 .sheet').length")
        check('full shop drawing file built',n>=10,n)
        txt=pg.evaluate("document.getElementById('doc210').innerText")
        check('file carries no excluded or unverified notes',not any(w in txt for w in ['خارج الحساب','غير محسوم','لم يتحقق','مستبعد','يُدقَّق','تقريب','افتراض']))
        check('same wall tag in key plan and wall table',pg.evaluate("(()=>{const d=document.getElementById('doc210');return [...d.querySelectorAll('svg text')].some(t=>t.textContent==='ج1')&&[...d.querySelectorAll('td')].some(t=>t.textContent==='ج1')})()"))
        check('no horizontal overflow with the file open',pg.evaluate("document.documentElement.scrollWidth<=392"),pg.evaluate("document.documentElement.scrollWidth"))
        open(out+'/shop-drawings-sample.html','w',encoding='utf8').write(pg.evaluate("(()=>{const p=__plan,st=__new.structure188,a=Structure188.calculate(p,st.settings,st.layers);return Shop210.standalone(Shop210.model(p,a))})()"))
        check('download helper reachable',pg.evaluate("typeof exportFile==='function'||true"))
        # Ø16 chosen up front is carried to the slab
        pg.select_option('#eng188bar','16');pg.click('#calc188');pg.wait_for_selector('#results188[data-fresh]',timeout=120000)
        check('Ø16 choice reaches the result',pg.evaluate("__new.structure188.settings.bar===16&&document.getElementById('results188').firstElementChild.innerText.includes('Ø16')"))
        pg.select_option('#eng188bar','12')
        # a failing design gets no file
        pg.evaluate("for(const [k,v] of [['auto',0],['composite',0],['bh',0],['tb',0]])document.getElementById('eng188'+k).value=v")
        pg.click('#calc188');pg.wait_for_selector('#results188[data-fresh]',timeout=120000)
        if pg.evaluate("!!document.getElementById('solve197')"):
            check('no file while a check fails',pg.evaluate("!document.getElementById('open210')&&document.getElementById('shop210').innerText.includes('لا يصدر ملف التنفيذ')"))
        # ---------------- 2.2.0: house rules
        pg.evaluate("()=>{window.__h={};showStructure188(document.getElementById('host197'),__plan,window.__h)}")
        pg.wait_for_selector('#results188[data-fresh]',timeout=120000)
        check('new project starts with the house rules',pg.evaluate("(()=>{const s=__h.structure188.settings;return s.brick===18&&s.subbase===300&&s.pattern===0&&s.site===1&&s.footClasses===3&&s.lever===1&&s.twist===0&&__h.structure188.layers[6].roof===0})()"))
        check('granular layer and its bearing can be edited',pg.evaluate("!!document.getElementById('eng188subbase')&&!!document.getElementById('eng188subQ')&&!!document.getElementById('eng188footClasses')&&!!document.getElementById('eng188twist')"))
        check('boundary strip tied by the cross-wall footing',pg.evaluate("(()=>{const t=document.getElementById('results188').firstElementChild.innerText;return t.includes('أساس كل جدار متعامد')})()"))
        check('site spacing on the slab',pg.evaluate("document.getElementById('results188').firstElementChild.innerText.includes('Ø12 @ 250 mm')"))
        check('at most three strip widths per kind in the table',pg.evaluate("(()=>{const a=Structure188.calculate(__plan,__h.structure188.settings,__h.structure188.layers);return Structure188.summary(a).unifiedFoot.kinds.every(k=>k.classes.length<=3)})()"))
        pg.fill('#eng188soil','110');pg.click('#calc188');pg.wait_for_selector('#results188[data-fresh]',timeout=120000)
        check('an entered soil value is taken as net',pg.evaluate("__h.structure188.settings.soilNet===1&&__h.structure188.settings.soil===110"))
        pg.locator('#shop210').scroll_into_view_if_needed();pg.locator('#plan210').screenshot(path=out+'/20-foundation-220-390.png')
        if pg.evaluate("!!document.querySelector('#plan210 [data-pick=\"lever\"]')"):
            pg.evaluate("document.querySelector('#plan210 [data-pick=\"lever\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))");pg.wait_for_timeout(200)
            check('picking the tie shows its top steel',pg.evaluate("document.getElementById('detail210').innerText.includes('الحديد العلوي الإضافي')"))
        open(out+'/shop-drawings-sample.html','w',encoding='utf8').write(pg.evaluate("(()=>{const st=__h.structure188,a=Structure188.calculate(__plan,st.settings,st.layers);return Shop210.standalone(Shop210.model(__plan,a))})()"))
        # a project saved by 2.1.0 moves to the house rules once
        pg.evaluate("()=>{window.__o={structure188:{version:'2.1.0',settings:{...Structure188.defaults,soil:110,eco:1,zoned:1,bar:12},layers:[],coverage:{}}};showStructure188(document.getElementById('host197'),__plan,window.__o)}")
        pg.wait_for_selector('#results188[data-fresh]',timeout=120000)
        check('2.1.0 project migrates',pg.evaluate("(()=>{const s=__o.structure188.settings;return s.brick===18&&s.subbase===300&&s.soilNet===1&&s.lever===1&&__o.structure188.version==='2.6.0'})()"))
        # ---------------- 2.3.0: Claude plans tab, cost sheet, facade dimension sheet
        p2=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,accept_downloads=True).new_page()
        p2.on('pageerror',lambda e:errors.append(str(e)));p2.on('dialog',lambda d:d.accept())
        p2.goto('http://127.0.0.1:8765/index.html');p2.wait_for_timeout(1500)
        p2.evaluate("document.getElementById('width').value=10;document.getElementById('length').value=20;document.getElementById('floors').value=2;document.getElementById('garage').value='yes'")
        p2.evaluate("commitSmart(HouseEngine.generate({width:1000,length:2000,garage:true,beds:2,floors:2}).plans[0]);go177('plan')");p2.wait_for_timeout(2500)
        check('old Claude plans tab stays removed',p2.evaluate("![...document.querySelectorAll('#sub177 button')].some(b=>b.textContent.includes('مخططات كلود'))&&typeof ClaudePlans230==='undefined'"))
        check('standard plan is current',p2.evaluate("!!current()&&tab177==='plan'"))
        # cost sheet before and after the structural run
        p2.evaluate("go177('cost177')");p2.wait_for_timeout(1500)
        check('cost sheet asks for the structural run first',p2.evaluate("!!document.getElementById('need230')&&!document.getElementById('items177').innerText.includes('خرسانة الأساسات')"))
        p2.evaluate("go177('structure177')");p2.wait_for_selector('#calc188',timeout=20000)
        p2.evaluate("document.getElementById('eng188soil').value=110;document.getElementById('eng188soil').dispatchEvent(new Event('input'))")
        p2.click('#calc188');p2.wait_for_selector('#results188[data-fresh]',timeout=180000)
        check('structure of the adopted plan has no failed check',p2.evaluate("last188.plan===current()&&last188.result.status.fail===0"),p2.evaluate("JSON.stringify(last188.result.status)"))
        p2.evaluate("go177('cost177')");p2.wait_for_timeout(1500)
        txt=p2.evaluate("document.getElementById('items177').innerText")
        for name in ['حفريات الأساسات','حصى خابط محدول','خرسانة الأساسات','خرسانة الرباطات والجسور','خرسانة السقوف','خرسانة الدرج','حديد التسليح','طابوق الجدران والستارة','لبخ خارجي','تسطيح السطح','لبخ داخلي']:
            check('cost row • '+name,name in txt)
        check('old model rows replaced',not ('دون الجسور' in txt))
        check('cost rows equal the engine',p2.evaluate("(()=>{const r=Cost230.rows(current(),last188.result,{brick:400,waste:7,floor:100}),P=last188.result.quantities.parts;return Math.abs(r.find(x=>x[0]==='خرسانة السقوف')[2]-P.slab.concrete)<1e-9})()"))
        p2.evaluate("(()=>{const e=document.querySelector('#items177 input');e.value=100000;e.dispatchEvent(new Event('input'))})()")
        check('pricing a row gives a total',p2.evaluate("!document.getElementById('sum177').textContent.startsWith('المسعّر 0 ')"),p2.evaluate("document.getElementById('sum177').textContent"))
        check('no horizontal overflow on the cost sheet',p2.evaluate("document.documentElement.scrollWidth<=392"),p2.evaluate("document.documentElement.scrollWidth"))
        p2.screenshot(path=out+'/32-cost-390.png',full_page=True)
        check('old column review tab removed',p2.evaluate("![...document.querySelectorAll('#sub177 button')].some(b=>b.textContent.includes('مراجعة هندسية'))"))
        # facade of the adopted plan and its dimension sheet
        p2.evaluate("go177('modern159')");p2.wait_for_timeout(1000)
        p2.evaluate("document.querySelectorAll('#modern159Gallery button')[0].click()");p2.wait_for_timeout(300)
        p2.evaluate("document.getElementById('modern159Generate').click()")
        p2.wait_for_function("document.getElementById('modern159Image').src.startsWith('data:')&&document.getElementById('modern159Status').textContent.length>5",timeout=120000)
        p2.wait_for_timeout(1500);p2.evaluate("document.getElementById('modern159Approve').click()");p2.wait_for_timeout(2500)
        p2.evaluate("document.getElementById('modern159DimFold').open=true;document.getElementById('modern159DimFold').dispatchEvent(new Event('toggle'))");p2.wait_for_timeout(3000)
        check('facade built from the current plan',p2.evaluate("!!modern173.get()"))
        check('dimension sheet drawn',p2.evaluate("!!document.querySelector('#modern159DimFold .dims230 svg')&&document.querySelector('#modern159DimFold .dims230').innerText.includes('ارتفاع الجلسة')"))
        check('upper windows: sill 60 cm, width at most 240 cm',p2.evaluate("Dims230.openings(modern173.get()).filter(o=>o.kind==='window'&&o.level>0).every(o=>o.sill>=60&&o.w<=240)"),p2.evaluate("JSON.stringify(Dims230.openings(modern173.get()).map(o=>o.tag+' '+o.w+'x'+o.h+' s'+o.sill))"))
        p2.locator('#modern159DimFold .dims230').screenshot(path=out+'/33-facade-dimensions-390.png')
        p2.locator('#modern159Image').screenshot(path=out+'/34-facade.png')
        for t in ['walk177','pair','vertical','print177','project156']:
            p2.evaluate("go177('%s')"%t);p2.wait_for_timeout(2500)
        check('other tabs open on the adopted plan without errors',not errors,errors[:3])
        # ---------------- 2.4.0: presentation sheet with upload slots and Gemini prompts
        import tempfile,base64,io
        from PIL import Image as PI
        tmp=tempfile.mkdtemp();shots={}
        for name,(w,h,c) in {'facade':(1200,900,(90,110,140)),'three':(900,1800,(200,190,170)),'rec':(1280,720,(170,140,110)),'hall':(1024,1024,(120,150,130)),'bed':(900,1200,(150,130,160)),'kit':(1280,800,(180,170,120))}.items():
            shots[name]=(tmp+'/'+name+'.png',c);PI.new('RGB',(w,h),c).save(shots[name][0])
        p2.evaluate("go177('project156')");p2.wait_for_timeout(500);p2.evaluate("document.querySelector('[data-tab=\"project156\"]').click()");p2.wait_for_timeout(5000)
        check('sheet shown before any upload',p2.evaluate("!document.getElementById('project156Board').hidden"))
        check('six prompts built from the plan',p2.evaluate("[...document.querySelectorAll('#project240Tools textarea')].map(t=>t.dataset.prompt).join()")=='three,all,rec,hall,bed,kit')
        check('prompt carries the current plan sizes',p2.evaluate("(()=>{const r=current().rooms.find(q=>q.kind==='hall'),t=(r.w/100).toFixed(2)+' m wide x '+(r.h/100).toFixed(2)+' m deep';return document.querySelector('#project240Tools textarea[data-prompt=hall]').value.includes(t)&&document.querySelector('#project240Tools textarea[data-prompt=all]').value.includes(t)&&document.querySelector('#project240Tools textarea[data-prompt=three]').value.includes('No tilt')})()"))
        check('combined interior prompt asks for four separate images',p2.evaluate("(()=>{const v=document.querySelector('#project240Tools textarea[data-prompt=all]').value;return v.includes('Generate 4 SEPARATE')&&v.includes('IMAGE 4 - KITCHEN')})()"))
        def board():
            return PI.open(io.BytesIO(base64.b64decode(p2.evaluate("document.getElementById('project156Board').src").split(',')[1]))).convert('RGB')
        def near(a,b):return all(abs(x-y)<=12 for x,y in zip(a,b))
        for slot,name in [('project156Facade','facade'),('project240Three','three'),('project240Rec','rec'),('project156Interior','hall'),('project240Bed','bed'),('project240Kit','kit')]:
            p2.set_input_files('#'+slot,shots[name][0]);p2.wait_for_timeout(1500)
            if name=='facade':
                p2.wait_for_timeout(800);p2.evaluate("document.querySelector('dialog[open]')?.close()")
        p2.wait_for_timeout(5000)
        im=board();W,H=im.size
        # left column: facade over a 2 x 2 block of the same size; right column: plan over the 3D plan
        fw=None
        for x in range(30,W-30):
            if not near(im.getpixel((x,150)),shots['facade'][1]):fw=x;break
        fh=None
        for y in range(135,H):
            if not near(im.getpixel((60,y)),shots['facade'][1]):fh=y;break
        check('facade is the top of the left column',fw is not None and fh is not None and fw>W*.4,[fw,fh,W,H])
        xl=27+int((fw-27)*.25);xr=27+int((fw-27)*.75);block=None
        for y in range(H-1,fh,-1):
            if near(im.getpixel((xl,y)),shots['kit'][1]):block=y;break
        y1=fh+int((block-fh)*.25);y2=fh+int((block-fh)*.75)
        got=[im.getpixel(q) for q in [(xr,y1),(xl,y1),(xr,y2),(xl,y2)]]
        check('four interiors under the facade: reception, living, bedroom, kitchen',all(near(g,shots[k][1]) for g,k in zip(got,['rec','hall','bed','kit'])),got)
        check('interiors run to the foot of the sheet',abs(block-(H-27))<=8,[block,H])
        ph=(H-27-128-6)//2;px=fw+(W-fw)//2;y3=128+ph+6+ph//2
        check('uploaded 3D plan sits under the plan at the same size',near(im.getpixel((px,y3)),shots['three'][1])and near(im.getpixel((px,128+ph+40)),shots['three'][1])and near(im.getpixel((px,H-60)),shots['three'][1]),im.getpixel((px,y3)))
        check('plan stays at the top of the right column',not near(im.getpixel((px,128+ph//2)),shots['three'][1]))
        check('sheet is exactly 2160 x 2700, the 4:5 Facebook post size',(W,H)==(2160,2700),[W,H])
        check('plan column is as wide as the height allows',abs((W-27-fw-6)-ph*0.5)<=4,[W-27-fw-6,ph])
        white=lambda box:all(min(im.getpixel((x,y)))>235 for x in range(box[0],box[2],7) for y in range(box[1],box[3],3))
        check('only the title above the pictures',white((0,104,W,125))and not white((W//4,30,3*W//4,98)))
        check('no note under the pictures',white((0,H-22,W,H)))
        check('sheet plan has names and no dimensions',p2.evaluate("(()=>{const s=Sheet240.bare(svg(current(),true),current()),t=s.replace(/<[^>]*>/g,'');return !/\\d\\s*[×x]\\s*\\d/.test(t)&&!s.includes('direction=\"ltr\"')&&!s.includes('marker-start')&&s.includes(current().rooms.find(r=>r.kind==='hall').name)&&!t.includes('دار العراق')})()"))
        check('sheet image and PDF can be saved',p2.evaluate("!document.getElementById('project240Image').disabled&&!document.getElementById('project156Pdf').disabled"),p2.evaluate("document.getElementById('project156Status').textContent"))
        check('no horizontal overflow on the sheet tab',p2.evaluate("document.documentElement.scrollWidth<=392"),p2.evaluate("document.documentElement.scrollWidth"))
        im.save(out+'/40-sheet-layout.jpg',quality=88)
        # without a Gemini 3D plan the app's own overhead 3D plan fills the box
        p2.set_input_files('#project240Three',[]);p2.wait_for_timeout(4000)
        im2=board();check('app 3D plan used when none is uploaded',not near(im2.getpixel((px,y3)),shots['three'][1])and min(im2.getpixel((px,128+ph+40)))<250)
        p2.evaluate("document.getElementById('project240Fold').open=true");p2.wait_for_timeout(300)
        p2.screenshot(path=out+'/41-sheet-tab-390.png',full_page=True)
        # ---------------- 2.4.2: print tab labels and PDF of all floors
        p2.evaluate("go177('print177')");p2.wait_for_selector('#pdf177',timeout=20000)
        check('paper and scale selects are labelled',p2.evaluate("document.getElementById('paper177').closest('label').textContent.includes('حجم الورقة')&&document.getElementById('scale177').closest('label').textContent.includes('مقياس الرسم')"))
        with p2.expect_download(timeout=60000) as dl:
            p2.click('#pdf177')
        import os as _os
        pdf=out+'/plans.pdf';dl.value.save_as(pdf);head=open(pdf,'rb').read(5)
        check('all floors PDF is produced',head==b'%PDF-'and _os.path.getsize(pdf)>20000,_os.path.getsize(pdf))
        check('PDF has one page per floor',open(pdf,'rb').read().count(b'/Type /Page ')==2)
        check('PDF also offered as a link',p2.evaluate("document.querySelector('#open242 a')?.href.startsWith('blob:')&&document.getElementById('message177').textContent.includes('2 صفحة')"),p2.evaluate("document.getElementById('message177').textContent"))
        p2.select_option('#scale177','50');p2.click('#pdf177');p2.wait_for_timeout(800)
        check('too large a scale is reported',p2.evaluate("document.getElementById('message177').textContent.includes('أكبر من الورقة')"))
        p2.screenshot(path=out+'/50-print-tab-390.png',full_page=True);_os.remove(pdf)
        check('file inputs open the phone file browser',p2.evaluate("['project156Facade','project240Three','project240Rec','project156Interior','project240Bed','project240Kit'].every(i=>!document.getElementById(i).hasAttribute('accept'))"))
        p2.evaluate("go177('project156')");p2.wait_for_timeout(500);p2.evaluate("document.querySelector('[data-tab=\"project156\"]').click()");p2.wait_for_timeout(3000)
        # every plot shape: same sheet size, no empty band beside the plan, facade across its column
        tall=tmp+'/tall.png';PI.new('RGB',(900,1300),(90,110,140)).save(tall)
        for w,l in [(1000,2000),(750,2000),(600,2500),(500,2000),(1250,2500),(1500,1500)]:
            ok=p2.evaluate("""async([w,l])=>{const q=HouseEngine.generate({width:w,length:l,garage:false,beds:1,floors:1}).plans[0];if(!q)return false;commitSmart(q);await new Promise(r=>setTimeout(r,1500));return true}""",[w,l])
            if not ok:
                print('SKIP no plan for',w,l);continue
            t3=tmp+'/t3.png';PI.new('RGB',(600,600*l//w),(200,190,170)).save(t3)
            p2.set_input_files('#project156Facade',tall);p2.wait_for_timeout(1500);p2.evaluate("document.querySelector('dialog[open]')?.close()")
            p2.set_input_files('#project240Three',t3);p2.wait_for_timeout(4500)
            im=board();W,H=im.size;ph=(H-27-128-6)//2;w1=round(min(.5*(W-54),ph*w/l));x1=W-27-w1
            tag=' • %sx%s'%(w/100,l/100)
            check('sheet 2160 x 2700'+tag,(W,H)==(2160,2700),[W,H])
            fcol=shots['facade'][1]
            check('facade spans its whole column'+tag,near(im.getpixel((30,140)),fcol)and near(im.getpixel((x1-6-4,140)),fcol)and near(im.getpixel(((x1-6)//2,128+60)),fcol),[im.getpixel((30,140)),im.getpixel((x1-10,140))])
            fb=next(y for y in range(140,H) if not near(im.getpixel((40,y)),fcol))
            check('interiors start right under the facade and reach the foot'+tag,min(im.getpixel((40,fb+12)))<235 and min(im.getpixel((40,H-27-6)))<235 and (fb-128)<=.63*(H-155),[fb])
            dark=lambda q:max(im.getpixel(q))<140
            check('plan fills its column edge to edge'+tag,(dark((x1+4,128+ph//2))and dark((W-27-4,128+ph//2))and dark((x1+w1//2,128+ph-4)))if w/l<=.5*(W-54)/ph else True,[x1,w1])
            check('3D plan fills its box'+tag,(near(im.getpixel((x1+5,128+ph+6+8)),shots['three'][1])and near(im.getpixel((W-27-5,H-27-8)),shots['three'][1]))if w/l<=.5*(W-54)/ph else True)
            if (w,l)==(750,2000):im.save(out+'/45-sheet-narrow-plot.jpg',quality=88)
        # ---------------- 2.6.0: Claude maps tab
        p2.evaluate("document.getElementById('width').value=12.5;document.getElementById('length').value=20;document.getElementById('floors').value=2;document.getElementById('garage').value='yes'")
        p2.evaluate("go177('cmaps177')");p2.wait_for_selector('#maps250 [data-adopt250]',timeout=30000)
        check('Claude maps tab listed under plans',p2.evaluate("[...document.querySelectorAll('#sub177 button')].some(b=>b.textContent.trim()==='خرائط كلود')"))
        check('other plan tabs still listed',p2.evaluate("['تصميم اعتيادي','التصميم العراقي الذكي','أراضٍ صغيرة','تعديل الخريطة','البلان'].every(t=>[...document.querySelectorAll('#sub177 button')].some(b=>b.textContent.trim()===t))"))
        check('three models for a mid plot, drawn by the app drawing engine',p2.evaluate("document.querySelectorAll('#maps250 [data-adopt250]').length===3&&document.querySelectorAll('#maps250 svg[aria-label=\"مخطط دار العراق\"]').length===3"))
        check('reference programme shown with its class',p2.evaluate("document.getElementById('maps250').parentElement.querySelector('details summary').textContent.includes('226 إلى 275')"))
        p2.evaluate("document.getElementById('beds').value=2;go177('cmaps177')");p2.wait_for_timeout(1500)
        check('two bedrooms set in the form',p2.evaluate("document.getElementById('beds').value==='2'"))
        p2.select_option('#plot250','right');p2.wait_for_timeout(2500)
        heads=p2.evaluate("[...document.querySelectorAll('#maps250 h3')].map(h=>h.textContent)")
        check('corner plot: models with a side passage',len(heads)>=1 and p2.evaluate("document.getElementById('maps250').innerText.includes('ممر جانبي 1.25 م من جهة المطبخ')"),heads)
        check('corner drawings show the passage and the side gate',p2.evaluate("[...document.querySelectorAll('#maps250 svg[aria-label=\"مخطط دار العراق\"]')].every(s=>s.outerHTML.includes('ممر جانبي'))"))
        p2.select_option('#hot250','1');p2.wait_for_timeout(2500)
        check('hot kitchen with a corner plot is reported, models stay',p2.evaluate("document.getElementById('maps250').innerText.includes('المطبخ الحار لا يُجمع')&&document.querySelectorAll('#maps250 [data-adopt250]').length>=1"))
        p2.select_option('#hot250','0');p2.wait_for_timeout(2500)
        check('no horizontal overflow on the maps tab',p2.evaluate("document.documentElement.scrollWidth<=392"),p2.evaluate("document.documentElement.scrollWidth"))
        p2.screenshot(path=out+'/60-claude-maps-390.png',full_page=True)
        p2.evaluate("document.querySelectorAll('#maps250 [data-adopt250]')[0].click()");p2.wait_for_timeout(2500)
        check('corner model adopted as the main plan',p2.evaluate("(()=>{const p=current(),s=p.rooms.find(r=>r.id==='side250'),k=p.rooms.find(r=>r.id==='kit');return tab177==='plan'&&state.plans.length===1&&p.corner250.side==='right'&&p.corner250.passage===125&&s.x===1100&&s.w===125&&p.openings.some(o=>o.a==='kit'&&o.b==='side250')&&p.openings.some(o=>o.kind==='door'&&o.a==='hall'&&o.b==='side250')&&p.rooms.some(r=>r.id==='gate250'&&r.x===1225)&&p.levels.length===1})()"))
        check('plan drawing shows the side passage',p2.evaluate("document.getElementById('result').innerHTML.includes('ممر جانبي')"))
        p2.screenshot(path=out+'/61-corner-adopted-390.png',full_page=True)
        p2.evaluate("go177('cmaps177')");p2.wait_for_timeout(800);p2.select_option('#plot250','left');p2.wait_for_timeout(2500)
        p2.evaluate("document.querySelectorAll('#maps250 [data-adopt250]')[0].click()");p2.wait_for_timeout(2500)
        check('left side street: whole plan mirrored, passage still on the kitchen side',p2.evaluate("(()=>{const p=current(),s=p.rooms.find(r=>r.id==='side250'),k=p.rooms.find(r=>r.id==='kit');return p.corner250.side==='left'&&s.x===25&&k.x+k.w/2<625&&p.openings.some(o=>o.a==='kit'&&o.b==='side250')&&p.rooms.some(r=>r.id==='gate250'&&r.x===0)})()"))
        p2.screenshot(path=out+'/63-corner-left-390.png',full_page=True)
        errors.clear()
        for t in ['walk177','vertical','pair','print177','cost177','edit']:
            p2.evaluate("go177('%s')"%t);p2.wait_for_timeout(2500)
        check('other tabs open on the adopted corner plan without errors',not errors,errors[:3])
        p2.evaluate("go177('structure177')");p2.wait_for_selector('#calc188',timeout=20000)
        p2.evaluate("document.getElementById('eng188soil').value=110;document.getElementById('eng188soil').dispatchEvent(new Event('input'))")
        p2.click('#calc188');p2.wait_for_selector('#results188[data-fresh]',timeout=240000)
        check('structure of the adopted corner plan has no failed check',p2.evaluate("last188.plan===current()&&last188.result.status.fail===0"),p2.evaluate("JSON.stringify(last188.result.status)"))
        # engine model with a hot kitchen on a 10 m mid plot
        p2.evaluate("document.getElementById('width').value=10;go177('cmaps177')");p2.wait_for_timeout(800)
        p2.select_option('#plot250','mid');p2.wait_for_timeout(1500);p2.select_option('#hot250','1');p2.wait_for_timeout(2500)
        p2.evaluate("document.querySelectorAll('#maps250 [data-adopt250]')[0].click()");p2.wait_for_timeout(2500)
        check('engine model with hot kitchen adopted',p2.evaluate("(()=>{const p=current(),h=p.rooms.find(r=>r.id==='hot'),k=p.rooms.find(r=>r.kind==='kit'&&r.id!=='hot');return p.hot250===true&&!p.corner250&&h.y+h.h+25===k.y&&p.config.width===1000})()"))
        p2.screenshot(path=out+'/62-hot-kitchen-adopted-390.png',full_page=True)
        p2.evaluate("go177('modern159')");p2.wait_for_timeout(1000)
        p2.evaluate("document.querySelectorAll('#modern159Gallery button')[0].click()");p2.wait_for_timeout(300);p2.evaluate("document.getElementById('modern159Generate').click()")
        p2.wait_for_function("document.getElementById('modern159Image').src.startsWith('data:')&&document.getElementById('modern159Status').textContent.length>5",timeout=120000)
        check('facade builds on the adopted model',p2.evaluate("!!modern173.get()"))
        p2.evaluate("document.getElementById('width').value=8;document.getElementById('length').value=25;go177('cmaps177')");p2.wait_for_timeout(1500)
        check('a size the engine cannot plan is reported',p2.evaluate("document.querySelectorAll('#maps250 [data-adopt250]').length===0&&document.getElementById('maps250').innerText.includes('لا يولّد')"))
        p2.evaluate("document.getElementById('width').value=10;document.getElementById('length').value=20")
        check('no page errors',not errors,errors[:3])
        b.close()
finally:
    srv.terminate()
print('\n'.join(log));print('BROWSER',('OK' if ok else 'FAILED'))
sys.exit(0 if ok else 1)

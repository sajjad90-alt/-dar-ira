# Browser smoke test of the real app UI (phone viewport): plan -> modern facades -> V8 style -> generate -> V8 realistic preview.
import subprocess,time,os
from playwright.sync_api import sync_playwright
www='/home/claude/dev/www';out='/home/claude/out/smoke';os.makedirs(out,exist_ok=True)
srv=subprocess.Popen(['python3','-m','http.server','8766','--bind','127.0.0.1'],cwd=www,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
log=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-networking','--no-first-run'])
    pg=b.new_page(viewport={'width':412,'height':900},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://127.0.0.1:8766/index.html');pg.wait_for_timeout(2500)
    pg.evaluate("document.querySelector('[data-tab=\"modern159\"]')?.click()");pg.wait_for_timeout(500)
    cards=pg.eval_on_selector_all('#modern159Gallery button','bs=>bs.map(b=>b.querySelector("small").textContent)')
    log.append(f'gallery cards: {len(cards)}; first: {cards[0] if cards else None}')
    pg.screenshot(path=out+'/1-gallery.png')
    pg.click('#modern159Generate');pg.wait_for_timeout(2500)
    log.append('status: '+pg.inner_text('#modern159Status')[:300])
    log.append('alternatives: '+str(pg.eval_on_selector_all('#modern159Alternative option','o=>o.length')))
    log.append('review visible (plan change proposed): '+str(pg.is_visible('#modern159Review')))
    pg.screenshot(path=out+'/2-generated.png',full_page=False)
    if pg.is_visible('#modern159Approve'): pg.click('#modern159Approve');pg.wait_for_timeout(1500);log.append('after approve: '+pg.inner_text('#modern159Status')[:200])
    pg.click('#modernV6Pbr');pg.wait_for_function("document.querySelector('#modernV6PbrView canvas')||/تعذر/.test(document.querySelector('#modernV6PbrStatus').textContent)",timeout=120000)
    log.append('V8 preview: '+pg.inner_text('#modernV6PbrStatus')[:200])
    pg.locator('#modernV6PbrView').scroll_into_view_if_needed();pg.wait_for_timeout(500);pg.locator('#modernV6PbrView').screenshot(path=out+'/3-v8preview.png')
    # GLB + JSON buttons enabled?
    log.append('GLB enabled: '+str(pg.is_enabled('#modernV4Glb'))+' packet enabled: '+str(pg.is_enabled('#modern159Packet')))
    log.append('page errors: '+str(errs[:5]))
    b.close()
finally: srv.terminate()
print('\n'.join(log))

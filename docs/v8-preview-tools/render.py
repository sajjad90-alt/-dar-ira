# usage: python3 render.py jobs.json outdir  -- jobs: [{name, planFile, gFile, view, w, h}]
import json,sys,base64,os,subprocess,time
from playwright.sync_api import sync_playwright
jobs=json.load(open(sys.argv[1]));out=sys.argv[2];os.makedirs(out,exist_ok=True)
www=os.environ.get('WWW','/home/claude/dev/www')
subprocess.run(['cp','/home/claude/v8/h/_v8harness.html',www+'/_v8harness.html'])
srv=subprocess.Popen(['python3','-m','http.server','8765','--bind','127.0.0.1'],cwd=www,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-default-apps'])
    pg=b.new_page();errs=[];pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None);pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:8765/_v8harness.html');pg.wait_for_function('window.ready===true',timeout=30000)
    for j in jobs:
      t=time.time();data={'plan':json.load(open(j['planFile'])),'g':json.load(open(j['gFile'])),'view':j['view'],'w':j.get('w',1600),'h':j.get('h',1200),'quality':j.get('quality','high'),'context':j.get('context',False)}
      r=pg.evaluate('(d)=>window.renderJob(d)',data)
      os.makedirs(os.path.dirname(os.path.join(out,j['name'])),exist_ok=True);open(os.path.join(out,j['name']+'.jpg'),'wb').write(base64.b64decode(r['url'].split(',')[1]))
      print(j['name'],r['tris'],'tris',round(time.time()-t,1),'s',flush=True)
    if errs: print('CONSOLE:',errs[:8])
    b.close()
finally:
  srv.terminate();os.remove(www+'/_v8harness.html')

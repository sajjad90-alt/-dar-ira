import re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'www'
demo=(root/'index.html').read_text().replace('<link href="style.css" rel="stylesheet"/>','<style>'+(root/'style.css').read_text()+'</style>')
demo=re.sub(r'<script src="([^"]+)"\s*></script>',lambda m:'<script>\n'+(root/m[1]).read_text().replace('</script','<\\/script')+'\n</script>',demo)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':412,'height':850},device_scale_factor=1,is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(demo,wait_until='load');page.fill('#width','7.5');page.fill('#length','20');page.select_option('#floors','3');page.select_option('#garage','yes');page.select_option('#beds','1');page.click('#form button[type=submit]');page.wait_for_function('state.plans.length>0');page.click('[data-tab=facade]');page.click('#facadeGenerateOne');
 if page.locator('#facadeApproval').is_visible(): page.click('#approveFacade')
 page.wait_for_selector('#facadeOnePreview',state='visible');page.click('#viewCenter');page.click('#balconyDocs156');page.wait_for_selector('#project156SheetImage',state='visible');assert page.locator('#project156Sheet option').count()>10;assert page.locator('#project156Mode').input_value()=='balcony';assert not errors,errors;print('PASS balcony tab: approved geometry, centered view, drawings and unified report');b.close()

import re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'www'
demo=(root/'index.html').read_text().replace('<link href="style.css" rel="stylesheet"/>','<style>'+(root/'style.css').read_text()+'</style>')
demo=re.sub(r'<script src="([^"]+)"\s*></script>',lambda m:'<script>\n'+(root/m[1]).read_text().replace('</script','<\\/script')+'\n</script>',demo)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':412,'height':850},device_scale_factor=1,is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(demo,wait_until='load');page.fill('#width','7.5');page.fill('#length','20');page.select_option('#floors','3');page.select_option('#garage','yes');page.select_option('#beds','1');page.click('#form button[type=submit]');page.wait_for_function('state.plans.length>0');page.click('[data-tab=attachedFacade]');page.click('#attachedGenerate');page.wait_for_selector('#attachedReview',state='visible');page.click('#attachedDocs156');assert 'اعتمد' in page.locator('#project156Status').inner_text();page.click('[data-tab=attachedFacade]');page.click('#attachedApprove');page.click('#attachedCenter');page.locator('#attachedImage').screenshot(path='/mnt/data/dar156-center.png');page.click('#attachedDocs156');page.wait_for_selector('#project156SheetImage',state='visible');assert page.locator('#project156Sheet option').count()>10;page.locator('#project156SheetImage').screenshot(path='/mnt/data/dar156-drawing-preview.png');page.click('#project156Preview');page.wait_for_selector('#project156Board',state='visible');page.locator('#project156Board').screenshot(path='/mnt/data/dar156-board-preview.png');page.click('#project156Pdf');assert 'استورد' in page.locator('#project156Status').inner_text();
 with page.expect_download(timeout=120000) as d: page.click('#project156Draft')
 d.value.save_as('/mnt/data/dar156-example-draft.pdf');print('draft saved');
 # Use local test image files only for testing import/export; never present as AI images.
 page.locator('#project156Facade').set_input_files('/mnt/data/dar156-center.png');page.locator('#project156Interior').set_input_files('/mnt/data/dar156-center.png');page.wait_for_timeout(500);page.check('#project156Confirm');
 with page.expect_download(timeout=120000) as d: page.click('#project156Pdf')
 d.value.save_as('/tmp/dar156-test-complete.pdf');assert not errors,errors;print('PASS attached approval, centered camera, sheets, board, draft PDF, image imports, complete PDF download');b.close()

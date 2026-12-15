import re, io, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
root=Path(__file__).resolve().parents[1]/'www'
demo=(root/'index.html').read_text().replace('<link href="style.css" rel="stylesheet"/>','<style>'+(root/'style.css').read_text()+'</style>')
demo=re.sub(r'<script src="([^"]+)"\s*></script>',lambda m:'<script>\n'+(root/m[1]).read_text().replace('</script','<\\/script')+'\n</script>',demo)
def fixture(color,text):
 im=Image.new('RGB',(700,850),color);d=ImageDraw.Draw(im);d.text((25,25),text,fill='white',font_size=32);b=io.BytesIO();im.save(b,format='JPEG',quality=95);return b.getvalue()
def board(page):
 s=page.locator('#project156Board').get_attribute('src');return Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGB')
def assert_colors(im):
 a=im.getpixel((462,700));b=im.getpixel((462,1850));assert a[0]>180 and a[1]<65 and a[2]<65,a;assert b[2]>180 and b[0]<65 and b[1]<65,b
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':412,'height':850},device_scale_factor=1,is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(demo,wait_until='load');page.fill('#width','7.5');page.fill('#length','20');page.select_option('#floors','3');page.select_option('#garage','yes');page.select_option('#beds','1');page.click('#form button[type=submit]');page.wait_for_function('state.plans.length>0');page.click('[data-tab=attachedFacade]');page.click('#attachedGenerate');page.wait_for_selector('#attachedReview',state='visible');page.click('#attachedApprove');page.click('#attachedCenter');page.click('#attachedDocs156');page.wait_for_selector('#project156Board',state='visible');assert page.locator('#project156Panel input[type=file]').count()==2;assert page.locator('#project156Pdf').is_disabled();assert page.locator('#project156Panel select').count()==0
 page.evaluate("() => { window.originalCreateURL=URL.createObjectURL; URL.createObjectURL = () => {throw Error('simulated unavailable blob URL')}; }")
 page.locator('#project156Facade').set_input_files({'name':'gemini-test.jpg','mimeType':'application/octet-stream','buffer':fixture((220,30,30),'TEST FACADE - uploaded image')});page.wait_for_function("document.getElementById('project157FacadeName').textContent.includes('gemini-test.jpg')");page.locator('#project156Interior').set_input_files({'name':'hall-test.jpg','mimeType':'image/jpeg','buffer':fixture((25,45,220),'TEST HALL - uploaded image')});page.wait_for_function("!document.getElementById('project156Pdf').disabled && document.getElementById('project156Status').textContent.includes('جاهزتان')");assert_colors(board(page));print('PASS distinct uploaded images in correct cells, automatic preview and two inputs',flush=True)
 page.click('[data-tab=attachedFacade]');page.click('#attachedFront');page.click('#attachedDocs156');page.wait_for_function("document.getElementById('project156Status').textContent.includes('جاهزتان')");assert_colors(board(page));print('PASS images survive tab and camera change',flush=True)
 board(page).save('/mnt/data/dar158-jpeg-test.png')
 page.evaluate("() => { URL.createObjectURL=window.originalCreateURL; }")
 with page.expect_download(timeout=120000) as d:page.click('#project156Pdf')
 d.value.save_as('/tmp/dar158-test-complete.pdf');print('PASS PDF downloaded after JPEG import',flush=True);assert not errors,errors;b.close()

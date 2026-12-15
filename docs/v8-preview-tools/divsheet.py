import json,base64
from playwright.sync_api import sync_playwright
O='/home/claude/out/div';refs={r['ref']:r for r in json.load(open('/tmp/refs.json'))}
FAM={'frame':'إطار + محور','box':'كتلة مكسوة','portal':'بوابة + برج','terrace':'أحزمة وشرفات','band':'أحزمة أفقية'}
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode();ref_dir='/home/claude/src163/www/modern159'
css="body{margin:0;background:#111;color:#eee;font-family:'DejaVu Sans',sans-serif;direction:rtl;width:1600px}h1{font-size:28px;margin:16px 20px 4px}.s{font-size:18px;margin:0 20px 10px;color:#ccc}.g{display:flex;flex-wrap:wrap;gap:8px;padding:0 20px}.c{width:380px;font-size:15px}.c img{width:100%}.pair{display:flex;gap:3px}.pair img:first-child{width:30%;object-fit:cover}.pair img:last-child{width:70%}"
h=f"<html><head><meta charset=utf-8><style>{css}</style></head><body><h1>نفس البلان (7.5×20 م، طابقان، كراج، الطريقة الثانية) — 20 تكويناً من محرك V8</h1><div class=s>يمين كل بطاقة: الصورة المرجعية مصغرة • يسار: ناتج المحرك V8 الفعلي على البلان نفسه (ليس نسخاً للصورة؛ القواعد أعيد حلها على الجدران والفتحات الحقيقية).</div><div class=g>"
for r in sorted(refs): h+=f"<div class=c><div class=pair><img src='data:image/jpeg;base64,{b64(f'{ref_dir}/{r}.jpg')}'><img src='data:image/jpeg;base64,{b64(f'{O}/styles/{r}.jpg')}'></div>{r} — {FAM[refs[r]['family']]}</div>"
h+="</div><h1>خمسة بدائل هندسية لنفس المرجع (7453) ونفس البلان دون تعديل</h1><div class=s>0 أساسي • 1 عكس الأدوار • 2 نقل المحور • 3 تطعيم عناصر من مرجع آخر • 4 بروز أعمق وخامة بديلة</div><div class=g>"
for v in range(5): h+=f"<div class=c style='width:300px'><img src='data:image/jpeg;base64,{b64(f'{O}/variants/v{v}.jpg')}'>البديل {v}</div>"
h+="</div><div style='height:16px'></div></body></html>"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-background-networking','--no-first-run']);pg=b.new_page(viewport={'width':1600,'height':1000});pg.set_content(h);pg.wait_for_timeout(300);pg.screenshot(path='/home/claude/out/diversity.jpg',full_page=True,type='jpeg',quality=82);b.close()

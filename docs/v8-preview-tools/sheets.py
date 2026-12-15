import json,os,base64,html
from playwright.sync_api import sync_playwright
O='/home/claude/out/prod';idx=json.load(open(O+'/index.json'))
FAM={'frame':'إطار صندوقي عميق + محور حجري/طابوق','box':'كتلة مكسوة بارزة + كاسرات','portal':'بوابة معمارية بكامل الارتفاع + برج مكسو','terrace':'شرفات وأحزمة أفقية + نواة حجرية','band':'أحزمة أفقية وسقف عائم'}
refs={r['ref']:r for r in json.load(open('/tmp/refs.json'))}
def img(p,w='100%'):
  if not os.path.exists(p): return '<div class=miss>غير متوفر</div>'
  ext=p.rsplit('.',1)[1];mime={'jpg':'jpeg','png':'png','svg':'svg+xml'}[ext]
  return f'<img style="width:{w}" src="data:image/{mime};base64,{base64.b64encode(open(p,"rb").read()).decode()}">'
CSS='''body{margin:0;background:#111;color:#f2f2f2;font-family:'DejaVu Sans',Tahoma,sans-serif;direction:rtl;width:1600px}
h1{font-size:30px;margin:18px 24px 4px}h2{font-size:22px;margin:14px 24px 6px;color:#ffd27a}.sub{font-size:19px;margin:0 24px 10px;color:#cfcfcf}
.row{display:flex;gap:12px;padding:0 24px}.cell{flex:1}.cap{font-size:18px;margin:6px 0 4px}.old{color:#9fb7ff}.new{color:#8fe39a}
.plans{display:flex;gap:10px;padding:0 24px;align-items:flex-start;flex-wrap:wrap}.plans .p{background:#fff;padding:4px;border-radius:4px}.plans .pc{color:#111;font-size:16px;text-align:center}
ul{font-size:18px;margin:4px 24px 10px 24px;line-height:1.6}table{margin:6px 24px;border-collapse:collapse;font-size:17px}td,th{border:1px solid #555;padding:4px 10px}.miss{color:#f66}'''
LV=['الأرضي','الأول','الثاني']
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-background-networking','--disable-component-update','--no-first-run'])
  pg=b.new_page(viewport={'width':1600,'height':1000})
  for r in idx:
    d=f"{O}/{r['no']}";ref=r['style'][3:];fam=refs[ref]['family'];c1=r['checks']['m1'];c2=r['checks'].get('m2')
    gar='مع كراج' if r['garage'] else 'بدون كراج'
    h=f"<html><head><meta charset=utf-8><style>{CSS}</style></head><body>"
    h+=f"<h1>النموذج {r['no']} — أرض {r['width']/100:g}×{r['length']/100:g} م، {['','طابق واحد','طابقان','ثلاثة طوابق'][r['floors']]}، {gar}</h1>"
    h+=f"<div class=sub>محرك V8: عائلة «{FAM[fam]}» مستخلصة من المرجع {ref} • القالب المقارن من الإصدار 163: V4.7 Hybrid (7453) • نفس البلان ونفس الكاميرا ونفس محرك الإظهار للطرفين</div>"
    for v,t in [('front','أمامي'),('persp','منظور من مستوى الشارع'),('aerial','منظور ثلاثي الأبعاد علوي')]:
      h+=f"<h2>{t} — الطريقة الأولى (البلان دون تغيير)</h2><div class=row><div class=cell><div class='cap old'>الإصدار 163 — V4.7</div>{img(f'{d}/v163-m1-{v}.jpg')}</div><div class=cell><div class='cap new'>المحرك الجديد V8</div>{img(f'{d}/v8-m1-{v}.jpg')}</div></div>"
    h+=f"<h2>للمرجعية: كيف يظهر الإصدار 163 في التطبيق حالياً (المُظهِر القديم) مقابل V8 بالمُظهِر القديم نفسه</h2><div class=row><div class=cell>{img(f'{d}/v163-m1-oldrenderer.png')}</div><div class=cell>{img(f'{d}/v8-m1-oldrenderer.png')}</div></div>"
    if c2:
      h+=f"<h2>الطريقة الثانية — V8 مع مقترح تعديل البلان (يحتاج موافقتك)</h2><div class=row><div class=cell>{img(f'{d}/v8-m2-front.jpg')}</div><div class=cell>{img(f'{d}/v8-m2-persp.jpg')}</div></div><div class=row><div class=cell>{img(f'{d}/v8-m2-aerial.jpg','50%')}</div></div>"
      h+="<div class=sub>التغييرات المقترحة على البلان:</div><ul>"+''.join(f"<li>{html.escape(n)}</li>" for n in c2['planChanges'])+"</ul>"
    h+="<h2>البلان المرتبط (رسم التطبيق نفسه)</h2><div class=plans>"
    nl=r['floors']
    for k in range(nl): h+=f"<div class=p><div class=pc>الأصلي — {LV[k]}</div>{img(f'{d}/plan-original-L{k}.svg','330px')}</div>"
    if c2:
      for k in range(nl): h+=f"<div class=p><div class=pc>بعد التعديل — {LV[k]}</div>{img(f'{d}/plan-v8-m2-L{k}.svg','330px')}</div>"
    h+="</div><h2>فحوص الشروط الإلزامية</h2><table><tr><th>الفحص</th><th>الطريقة الأولى</th>"+("<th>الطريقة الثانية</th>" if c2 else "")+"</tr>"
    rows=[('البلان صالح (فحص المحرك)','planValid',lambda v:'نعم' if v else 'لا'),('عدد الفتحات لكل طابق قبل','openingsPerFloorBefore',lambda v:' / '.join(map(str,v))),('عدد الفتحات لكل طابق بعد','openingsPerFloorAfter',lambda v:' / '.join(map(str,v))),
          ('عناصر صلبة أمام فتحة','openingsBlocked',str),('عناصر داخل مساحة المشي في البلكونة','balconyWalkBlocked',str),('فتحات غير ممثلة في المجسم','openingsMissingIn3D',str),('عناصر خارج حدود الأرض','partsOutsidePlot',str),('عدد العناصر الهندسية','parts',str)]
    for t,k,f in rows: h+=f"<tr><td>{t}</td><td>{f(c1[k])}</td>"+(f"<td>{f(c2[k])}</td>" if c2 else "")+"</tr>"
    h+="</table><div style='height:20px'></div></body></html>"
    pg.set_content(h);pg.wait_for_timeout(200);pg.screenshot(path=f"{O}/sheet-{r['no']}.jpg",full_page=True,type='jpeg',quality=82)
    print(r['no'])
  b.close()

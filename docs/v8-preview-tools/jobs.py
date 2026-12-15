import json,sys
# usage: jobs.py gdir outjson tags views
gdir,outj,tags,views=sys.argv[1],sys.argv[2],sys.argv[3].split(','),sys.argv[4].split(',')
pre=sys.argv[5] if len(sys.argv)>5 else ''
json.dump([{'name':pre+t+'-'+v,'planFile':f'{gdir}/{t}.plan.json','gFile':f'{gdir}/{t}.g.json','view':v,'w':1200,'h':900} for t in tags for v in views],open(outj,'w'))

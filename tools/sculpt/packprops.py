import json
out={}; sc={}
for k in ('truck','truckw','teatable','stool'):
    d=json.load(open('/home/claude/props/%s.json'%k)); sc[k]=round(d['s'],4); out[k]=d
js='// ================= 自己用基本形捏的道具：花農的小發財車、泡茶桌、塑膠椅（tools/sculpt/truck.py、teatable.py 做的）=================\nObject.assign(MODEL_DATA, '+json.dumps(out,separators=(',',':'))+');\nconst PROP_S = '+json.dumps(sc)+';   // 原尺寸（1＝一格）\n'
open('/home/claude/touhua-repo/src/propsdata.js','w').write(js); print(len(js)//1024,'KB',sc)

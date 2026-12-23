# 把烤好的道具包成 src/propsdata.js
import json
KEYS='truck truckw teatable stool sofa ctable tvcab tv flamp shoecab plant dtable bowls stobox dchair counter fridge cupboard bed quilt quiltb nstand dresser vstool wardrobe toybench bear bunny desk monitor2 gchair lbed lquilt lquiltb lsofa lctable island bstool lcounter lfridge sideb robot rdock dogbed monstera bookcase triplamp foodbin carton rattan altar basen orchidst orchidpt radiocab efan gauze tansu trunk bobed chabu sidet bbench'.split()
out={}; sc={}
for k in KEYS:
    d=json.load(open('/home/claude/props/%s.json'%k)); sc[k]=round(d['s'],4); out[k]=d
js='// ================= 自己用基本形捏的道具（tools/sculpt/truck.py、teatable.py、homeprops.py 做的）=================\nObject.assign(MODEL_DATA, '+json.dumps(out,separators=(',',':'))+');\nconst PROP_S = '+json.dumps(sc)+';   // 原尺寸（1＝一格）\n'
open('/home/claude/touhua-repo/src/propsdata.js','w').write(js); print(len(js)//1024,'KB'); print({k:len(json.dumps(v))//1024 for k,v in out.items()})

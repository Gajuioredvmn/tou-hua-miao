# 看得到的穿模：每個動作哪兩個零件的交線露在外面、多長、什麼時候。run2.py rec.pkl [長度門檻] [深度門檻]
import sys,pickle,time; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import cc
R=pickle.load(open(sys.argv[1],'rb')); tl=float(sys.argv[2]) if len(sys.argv)>2 else 1.0; td=float(sys.argv[3]) if len(sys.argv)>3 else 0.4; t0=time.time(); tot=0; WH={}
for r in R:
    W={}
    for i,t in enumerate(r['t']):
        S=cc.catseam(r['B'][i],r['long'],r['info'][i][1]); S=[x for x in S if x[2]>tl]
        if not S: continue
        ix={k:n for n,(k,_,_) in enumerate(cc.catparts(r['long']))}
        for a,b,l,w in S:
            fr=dict(cc.catfree(r['long'])); d=max(cc.pen(ix[a],ix[b],fr[a])[0],cc.pen(ix[b],ix[a],fr[b])[0] if b!='body' else 0)
            if d<td: continue
            e=W.setdefault((a,b),[0,0,0,0,1e9,-1]); e[3]+=1; e[4]=min(e[4],t); e[5]=max(e[5],t)
            if l*d>e[0]*e[1]: e[0],e[1],e[2]=l,d,t; WH[(r['name'],a,b)]=(float(l),float(d),t,float(w[0]),float(w[1]),i)
    n=len(r['t']); tot+=sum(e[3] for e in W.values())
    print(f"{r['name']:12s}",'  '.join(f"{a}×{b} 長{e[0]:.1f}深{e[1]:.1f}@{e[2]:.2f}({e[3]}/{n}格 {e[4]:.1f}~{e[5]:.1f})" for (a,b),e in sorted(W.items(),key=lambda x:-x[1][0]*x[1][1])[:12]) or '乾淨',flush=True)
print('總格數',tot,'秒數',round(time.time()-t0,1))

import json; json.dump(sorted([[*k,*v] for k,v in WH.items()],key=lambda x:-x[3]*x[4]),open(sys.argv[1][:-4]+'_w.json','w'))

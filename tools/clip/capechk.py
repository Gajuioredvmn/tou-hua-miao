# 披風跟腿、手、尾巴、頭有沒有互相穿過去
import sys,pickle; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import cc, numpy as np
R=pickle.load(open(sys.argv[1],'rb')); L=cc.L; out=[]
for r in R:
    W={}
    for i,t in enumerate(r['t']):
        if i%2: continue
        B=np.ascontiguousarray(r['B'][i],np.float32); PS=cc.catparts(r['long'])+[('cape','g_cape',0)]
        for k,(nm,m,at) in enumerate(PS): cc.put(k,m,B,at)
        fr=cc.catfree(r['long'])+[('cape',None)]; s,w,_=cc.seams(PS,fr,r['info'][i][1]); N=[p[0] for p in PS]; c=len(N)-1
        for j in range(c):
            if N[j]=='body' or s[j,c]<1.2: continue
            d=cc.pen(c,j,None)[0]
            if d<0.5: continue
            e=W.setdefault(N[j],[0,0,0,0]); e[3]+=1
            if s[j,c]*d>e[0]*e[1]: e[0],e[1],e[2]=float(s[j,c]),float(d),t
    if W: print(f"{r['name']:12s}",'  '.join(f"{a} 長{e[0]:.1f}深{e[1]:.1f}@{e[2]:.1f}({e[3]*2}/{len(r['t'])})" for a,e in sorted(W.items(),key=lambda x:-x[1][0]*x[1][1])))

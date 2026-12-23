# 人的穿模：每個人每個動作。mrun.py m.pkl [長度] [深度]
import sys,pickle,time,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import cc
R=pickle.load(open(sys.argv[1],'rb')); tl=float(sys.argv[2]) if len(sys.argv)>2 else 1.0; td=float(sys.argv[3]) if len(sys.argv)>3 else 0.5; t0=time.time(); WH=[]
for r in R:
    W={}
    for i,(t,k,th) in enumerate(r['t']):
        for a,b,l,d,p,q,w in cc.man(r['B'][i],r['names'][k],th,tl,td):
            e=W.setdefault((a,b),[0,0,0,0,'','',None]); e[3]+=1
            if l*d>e[0]*e[1]: e[0],e[1],e[2],e[4],e[5],e[6]=l,d,t,p,q,w
    if W: print(f"{r['who']:8s}{r['g']:9s}",'  '.join(f"{a}×{b} 長{e[0]:.1f}深{e[1]:.1f}@{e[2]:.1f}({e[3]}/{len(r['t'])}) {e[4]}→{e[5]}" for (a,b),e in sorted(W.items(),key=lambda x:-x[1][0]*x[1][1])[:5]),flush=True)
    WH+=[[r['who'],r['g'],a,b,float(e[0]),float(e[1]),e[2],float(e[6][0]),float(e[6][1])] for (a,b),e in W.items()]
json.dump(sorted(WH,key=lambda x:-x[4]*x[5]),open(sys.argv[1][:-4]+'_w.json','w')); print('秒數',round(time.time()-t0,1),len(WH))

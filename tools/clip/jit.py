# 手臂會不會一格一格跳：每 1/30 秒手肘、手移動多少（單位）
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from browser import *
JS=r"""()=>{const X=__TH.MANX,C3=__TH.C3;C3.CG.init();window.__jit=(who,gest,walk)=>{const S=X.PEOPLE[who],r=new X.ManRig(S);r.t=3;r.seed=1;r.snap({},1.05);let o=[0,0,0,0],p=null,t0=performance.now();const D=[];
 for(let i=0;i<20;i++)r.act(1/60,{psi:1.05,gest:'idle',face:'calm'});
 for(let i=0;i<200;i++){r.act(1/60,{psi:1.05,gest,face:'calm',moving:!!walk,speed:24});if(i%2)continue;const [J,q]=r.solve();C3.man3(J,q,S,{t:r.t,gest:r.g,H:r.H||{}},r);const c=J.arms.flatMap(a=>[a.e,a.h]);if(p){const d=c.map((v,k)=>Math.hypot(v[0]-p[k][0],v[1]-p[k][1],v[2]-p[k][2]));D.push([i/60,...d]);}p=c;}
 return D;};return [Object.keys(X.GEST),Object.keys(X.PEOPLE)]}"""
h=H(390,844,1); h.night(3,2,{}); h.step(0.4); h.clear(); h.ev("()=>{__TH.C3.CG.skip=true;__TH.R3.on=false}"); G,P=h.ev(JS); out=[]
who=P if len(sys.argv)<2 or sys.argv[1]=='all' else sys.argv[1].split(',')
for w in who:
    for g in G+['walk']:
        D=h.ev("([w,g,k])=>window.__jit(w,g,k)",[w,'idle' if g=='walk' else g,g=='walk'])
        import numpy as np
        A=np.array(D); late=A[A[:,0]>0.5]; n=['左肘','左手','右肘','右手']
        for k in range(4):
            c=late[:,k+1]; m=c.max(); med=np.median(c); 
            i=c.argmax(); nb=max(c[i-1] if i else 0,c[i+1] if i+1<len(c) else 0)
            if m>0.9 and m>nb*2.2: out.append((round(float(m-nb),1),w,g,n[k],round(float(late[i,0]),2),round(float(m),1),round(float(nb),1)))
out.sort(reverse=True); print(len(out)); [print(x) for x in out[:40]]; print(h.er[:3]); h.close()

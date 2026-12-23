# 錄人的每一個動作（骨頭＋零件表）。mrec.py out.pkl 人,人|all 動作,動作|all [秒]
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from browser import *
import numpy as np, pickle
JS=r"""()=>{const X=__TH.MANX,C3=__TH.C3;C3.CG.init();const b64=u=>{let s='';const c=new Uint8Array(u.buffer,u.byteOffset,u.byteLength);for(let i=0;i<c.length;i+=8192)s+=String.fromCharCode.apply(null,c.subarray(i,i+8192));return btoa(s)};
 window.__mrec=(who,gest,psi,step,dur,walk)=>{const S=X.PEOPLE[who];const r=new X.ManRig(S);r.t=3;r.seed=1;r.snap({},psi);const out=[],ts=[],names=[];
  for(let i=0;i<30;i++)r.act(1/60,{psi,gest:'idle',face:'calm'});
  for(let i=0;i<dur*60;i++){r.act(1/60,{psi,gest,face:'calm',moving:!!walk,speed:24});if(i%step===0){const [J,q]=r.solve();const H=r.H||{};const M=C3.man3(J,q,S,{t:r.t,gest:r.g,H,handL:H.hL,handR:H.hR,it3:H.item||null},r);const nm=JSON.stringify(M.list.map(p=>[p.m,p.at||0,p.flip?1:0]));let k=names.indexOf(nm);if(k<0){k=names.length;names.push(nm);}out.push(...M.bones);ts.push([i/60,k,J.th]);}}
  return [ts,names,b64(new Float32Array(out))];};
 return [Object.keys(X.GEST),Object.keys(X.PEOPLE)];}"""
if __name__=='__main__':
    h=H(390,844,1); h.night(3,2,{}); h.step(0.4); h.clear(); h.ev("()=>{__TH.C3.CG.skip=true;__TH.R3.on=false}"); G,P=h.ev(JS); who=P if sys.argv[2]=='all' else sys.argv[2].split(','); ge=G+['walk'] if sys.argv[3]=='all' else sys.argv[3].split(','); dur=float(sys.argv[4]) if len(sys.argv)>4 else 2.4; R=[]
    for w in who:
        for g in ge:
            ts,nm,b=h.ev("([w,g,p,s,d,k])=>window.__mrec(w,g,p,s,d,k)",[w,'idle' if g=='walk' else g,1.05,2,dur,g=='walk']); R.append(dict(who=w,g=g,t=ts,names=[json.loads(x) for x in nm],B=np.frombuffer(base64.b64decode(b),np.float32).reshape(len(ts),-1,12).copy()))
    pickle.dump(R,open(sys.argv[1],'wb')); print(len(R),sum(len(r['t']) for r in R),h.er[:3]); h.close()

# 錄貓的動作：每個動作跑一遍，把骨頭存下來。rec.py 輸出.pkl [bob|long] 動作,動作…（clip 名字；p:姿勢）
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from browser import *
import numpy as np, pickle
JS=r"""()=>{const X=Object.assign({},__TH.CATX,__TH.RIG),C3=__TH.C3;C3.CG.init();const b64=u=>{let s='';const c=new Uint8Array(u.buffer,u.byteOffset,u.byteLength);for(let i=0;i<c.length;i+=8192)s+=String.fromCharCode.apply(null,c.subarray(i,i+8192));return btoa(s)};
 window.__rec=(name,long,step,psi0,left)=>{const coat=X.coatNow(),c=new X.Cat(100,100);c.t=0;c.dir=left?'left':'right';const r=new X.CatRig({long});r.main=true;r.t=0;r.blink=3;c.rig=r;c.keep=c;r.long=long;const out=[],ts=[],info=[];let T=0;
  const po=name.startsWith('p:')?{n:name.slice(2),k:1}:{clip:name};const dur=name.startsWith('p:')?2.0:X.CCLIP[name].reduce((a,b)=>a+b[0],0)+0.3;
  for(let i=0;i<60;i++){c.play=null;c.t+=1/60;r.drive(c);}
  for(let i=0;i<dur*60;i++){c.play=po;c.t+=1/60;r.drive(c);if(i%step===0){const [J,q]=r.solve();const M=C3.cat3(J,q,{coat},coat,null);out.push(...M.bones);ts.push(i/60);info.push([r.psi,q.th,J.lj?1:0]);}}
  return [ts,b64(new Float32Array(out)),info];};
 return Object.keys(X.CCLIP).concat(Object.keys(X.CPOSE).map(k=>'p:'+k));}"""
def rec(h,name,long=False,step=3,left=False):
    ts,b,info=h.ev("([n,l,s,f])=>window.__rec(n,l,s,0,f)",[name,long,step,left]); return dict(name=name,long=long,t=ts,B=np.frombuffer(base64.b64decode(b),np.float32).reshape(len(ts),47,12).copy(),info=info)
def start():
    h=H(390,844,1); h.night(3,2,{}); h.step(0.6); h.clear(); h.ev("()=>{__TH.C3.CG.skip=true;__TH.R3.on=false}"); return h,h.ev(JS)
if __name__=='__main__':
    h,names=start(); want=sys.argv[3].split(',') if len(sys.argv)>3 else names; long=sys.argv[2]=='long' if len(sys.argv)>2 else False; R=[]
    for n in want: R.append(rec(h,n,long))
    pickle.dump(R,open(sys.argv[1],'wb')); print(len(R),sum(len(r['t']) for r in R),h.er[:3]); h.close()

# 把遊戲裡所有立體零件（頂點、骨頭、三角形）存成一個檔，給穿模檢查用
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from browser import *
import numpy as np, pickle
h=H(390,844,1); names=h.ev("()=>{const C=__TH.C3;C.CG.init();const L=C.CG_LIB;for(const k in L)C.CG.vao(k);return Object.keys(L)}")
JS="""k=>{const m=__TH.C3.CG_LIB[k],F=m.F,n=m.n,o=new Float32Array(n*9);for(let i=0;i<n;i++){const a=i*16,b=i*9;o[b]=F[a];o[b+1]=F[a+1];o[b+2]=F[a+2];o[b+3]=F[a+7];o[b+4]=F[a+8];o[b+5]=F[a+9];o[b+6]=F[a+3];o[b+7]=F[a+4];o[b+8]=F[a+5];}
 const b64=u=>{let s='';const c=new Uint8Array(u.buffer,u.byteOffset,u.byteLength);for(let i=0;i<c.length;i+=8192)s+=String.fromCharCode.apply(null,c.subarray(i,i+8192));return btoa(s)};return [n,m.f,m.b,b64(o),b64(m.I)]}"""
L={}
for k in names:
    n,f,b,o,i=h.ev(JS,k); L[k]=dict(n=n,b=b,V=np.frombuffer(base64.b64decode(o),np.float32).reshape(n,9).copy(),I=np.frombuffer(base64.b64decode(i),np.uint16)[:f].reshape(-1,3).astype(np.int32).copy())
pickle.dump(L,open(os.path.join(HERE,'lib.pkl'),'wb')); print(len(L),h.er[:3])
for k in names:
    m=L[k]; E=np.sort(np.concatenate([m['I'][:,[0,1]],m['I'][:,[1,2]],m['I'][:,[2,0]]]),1)
    # 焊接同位置的頂點再看是不是封閉的
    key=np.round(m['V'][:,:3]*200).astype(np.int64); _,w=np.unique(key,axis=0,return_inverse=True); w=w.ravel(); E=np.sort(w[E],1); u,c=np.unique(E,axis=0,return_counts=True); lo=m['V'][:,:3].min(0).round(1); hi=m['V'][:,:3].max(0).round(1)
    print(k,m['n'],len(m['I']),m['b'],'開口邊',int((c==1).sum()),lo,hi)
h.close()

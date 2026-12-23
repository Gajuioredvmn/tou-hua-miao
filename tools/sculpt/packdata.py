# 把所有零件壓成一個小檔：位置取差值、低位高位分開、索引用「最高水位」編碼，再 deflate → src/charsdata.js
import sys,json,zlib,base64; sys.path.insert(0,'/home/claude/m3'); import numpy as np; from lab import build, PT
def zz(a): a=a.astype(np.int32); return ((a<<1)^(a>>31)).astype(np.uint32)
def lohi(u): u=u.astype(np.uint32); assert u.max(initial=0)<65536; return (u&255).astype(np.uint8).tobytes()+(u>>8).astype(np.uint8).tobytes()
def reorder(v,n,f,a):
    # 三角形一個接一個排（共用邊的排在一起），頂點照出現順序重新編號：壓得比較小、顯示卡也比較省
    F=[tuple(int(x) for x in t) for t in f]; E={}
    for i,(x,y,z) in enumerate(F):
        for p,q in ((x,y),(y,z),(z,x)): E.setdefault((min(p,q),max(p,q)),[]).append(i)
    done=[False]*len(F); out=[]; seen={}; ptr=0; last=None; stack=[]
    def emit(i,rot):
        t=F[i]; t=t[rot:]+t[:rot]; done[i]=True; out.append(t)
        for x in t: seen.setdefault(x,len(seen))
        for p,q in ((t[1],t[2]),(t[2],t[0]),(t[0],t[1])): stack.append((min(p,q),max(p,q)))
    while len(out)<len(F):
        nx=None
        while stack:
            e=stack.pop(); c=[i for i in E[e] if not done[i]]
            if c: nx=(c[0],e); stack.append(e); break
        if nx is None:
            while done[ptr]: ptr+=1
            emit(ptr,0); continue
        i,e=nx; t=F[i]; k=[j for j in range(3) if t[j] not in e][0]; emit(i,(k+1)%3)
    m=np.array([k for k,_ in sorted(seen.items(),key=lambda x:x[1])]); g=np.array([[seen[x] for x in t] for t in out],np.int32); return v[m],n[m],g,a[m]
def run(out,names=None):
    names=names or list(PT); idx={}; S=[]; off=0
    for nm in names:
        v,n,f,a=reorder(*build(nm)); p=PT[nm]; q=np.round(v*256).astype(np.int32); N=np.clip(np.round(n*63),-63,63).astype(np.int32); A=np.clip(np.round(a*127),0,127).astype(np.int32); b=b''
        for k in range(3): b+=lohi(zz(np.diff(q[:,k],prepend=0)))
        for k in range(3): b+=(np.diff(N[:,k],prepend=0)&255).astype(np.uint8).tobytes()
        b+=(np.diff(A,prepend=0)&255).astype(np.uint8).tobytes()
        F=f.reshape(-1); hi=np.maximum.accumulate(np.concatenate([[-1],F]))[:-1]+1; c=hi-F; assert c.min()>=0; b+=lohi(c.astype(np.uint32)); idx[nm]=[len(v),len(F),p['bind']]; S.append(b); off+=len(b)
    raw=b''.join(S); co=zlib.compressobj(9,zlib.DEFLATED,-15,9); z=co.compress(raw)+co.flush(); b64=base64.b64encode(z).decode()
    js="// 立體角色的零件資料（tools/sculpt 產生，不要手改）\nconst CHAR_IDX = "+json.dumps(idx,separators=(',',':'))+";\nconst CHAR_LEN = %d;\nconst CHAR_B64 = '%s';\n"%(len(raw),b64); open(out,'w').write(js); print(len(names),'parts raw',len(raw)//1024,'KB deflate',len(z)//1024,'KB js',len(js)//1024,'KB'); return idx
if __name__=='__main__': run(sys.argv[1] if len(sys.argv)>1 else '/home/claude/m3/charsdata.js')

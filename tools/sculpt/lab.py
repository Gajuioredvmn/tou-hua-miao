# 把零件做成網格並打包：lab.py [名稱,…]（不給就全部）→ out/parts.bin + parts.json。做過的零件（內容沒變）直接用快取
import sys,json,time,os,hashlib,pickle,importlib; sys.path.insert(0,'/home/claude/m3'); from sk import *; import parts, catparts, itemparts, gearparts, dogparts; from parts import PT, AOS
os.makedirs('/home/claude/m3/out',exist_ok=True); os.makedirs('/home/claude/m3/cache',exist_ok=True)
# 接縫：腿、尾巴跟身體交界的地方，法線混在一起（看起來是同一張皮，不是插上去的）
NBL={'d_legf':(['d_body'],3.4),'d_legh':(['d_body'],3.8),'d_tail':(['d_body'],2.8),'d_body':(['d_legf','d_legh','d_tail'],3.4),'d_head':(['d_jaw'],0.9),'d_jaw':(['d_head'],0.9),'c_legf':(['c_body'],3.2),'c_legh':(['c_body'],3.6),'c_tail':(['c_body'],2.6),'c_tailL':(['c_body'],2.6),'c_body':(['c_legf','c_legh','c_tail'],3.2),'c_head':(['c_jaw'],0.9),'c_jaw':(['c_head'],0.9)}
def blend_n(name,v,n):
    ot,k=NBL[name]; n=n.astype(np.float32).copy(); best=np.full(len(v),1e9,np.float32); g=np.zeros_like(n)
    for o in ot:
        for mir in ([1,-1] if name[1:]=='_body' and o[1:].startswith('_leg') else [1]):
            M=np.array([1,1,mir],np.float32); q=np.ascontiguousarray(v*M,np.float32); d=PT[o]['S'].d(q); G=PT[o]['S'].grad(q,0.08); G=G/np.maximum(np.linalg.norm(G,axis=1,keepdims=True),1e-6)*M; m=d<best; best[m]=d[m]; g[m]=G[m]
    h=np.clip(0.5+0.5*best/k,0,1); h=np.where(best<0,np.clip(0.5+0.5*best/k,0,1),h)[:,None]; r=n*h+g*(1-h); return (r/np.maximum(np.linalg.norm(r,axis=1,keepdims=True),1e-6)).astype(np.float32)
def key(name):
    p=PT[name]; m=hashlib.md5(); m.update(p['S'].arr().tobytes()); m.update(repr((p['lo'],p['hi'],p['h'],p['tris'],p.get('agg'))).encode())
    for q,M in AOS.get(name,[]): m.update(PT[q]['S'].arr().tobytes()); m.update(np.asarray(M,np.float32).tobytes())
    m.update((b'v5'+repr(NBL[name]).encode()+b''.join(PT[o]['S'].arr().tobytes() for o in NBL[name][0])) if name in NBL else b'v3'); return m.hexdigest()
def build(name):
    fn='/home/claude/m3/cache/'+name.replace('/','_')+'_'+key(name)+'.pkl'
    if os.path.exists(fn): return pickle.load(open(fn,'rb'))
    p=PT[name]; t=time.time(); v,n,f=mesh(p['S'],p['lo'],p['hi'],p['h'],p['tris'],agg=p.get('agg',5.0)); n=blend_n(name,v,n) if name in NBL else n; sc=[(p['S'],I34)]+[(PT[q]['S'],M) for q,M in AOS.get(name,[])]; a=ao(sc,v,n,p.get('rays',56),p.get('aod',5.0))
    if name in ('c_legf','c_legh','d_legf','d_legh'): a=ao(sc[:1],v,n,56,5.0)*(0.62+0.38*a)   # AOK：別的部位造成的陰影只算一點點（腳會動，全部烤進去會變成黑斑）
    # 頂點排序讓索引好壓縮（照三角形出現順序）
    order=np.full(len(v),-1,int); k=0
    for i in f.reshape(-1):
        if order[i]<0: order[i]=k; k+=1
    inv=np.argsort(order); r=(v[inv],n[inv],order[f].astype(np.int32),a[inv]); pickle.dump(r,open(fn,'wb')); print('  %-14s v%5d f%5d %.1fs'%(name,len(v),len(f),time.time()-t),flush=True); return r
def pack(names):
    B=bytearray(); idx={}
    for nm in names:
        v,n,f,a=build(nm); p=PT[nm]; q=np.clip(np.round(v*850),-32767,32767).astype(np.int16); N=np.clip(np.round(n*127),-127,127).astype(np.int8); A=np.clip(np.round(a*255),0,255).astype(np.uint8); assert len(v)<65536 and np.abs(v).max()<38.4,(nm,np.abs(v).max())
        while len(B)%4: B.append(0)
        o={'v':len(B),'n':len(v),'f':len(f)*3,'s':p['space'],'b':p['bind'],'m':p['mat']}; V=np.zeros(len(v),dtype=[('p','<i2',3),('n','i1',3),('a','u1')]); V['p']=q; V['n']=N; V['a']=A; B+=V.tobytes(); 
        while len(B)%4: B.append(0)
        o['i']=len(B); B+=f.astype(np.uint16).tobytes(); idx[nm]=o
    open('/home/claude/m3/out/parts.bin','wb').write(bytes(B)); json.dump(idx,open('/home/claude/m3/out/parts.json','w')); print('打包',len(names),'個零件',len(B)//1024,'KB'); return idx
if __name__=='__main__': pack(sys.argv[1].split(',') if len(sys.argv)>1 else list(PT))

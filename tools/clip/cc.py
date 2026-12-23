# 貓的穿模檢查（Python 這一邊）
import ctypes, numpy as np, pickle
import os; HERE=os.path.dirname(os.path.abspath(__file__)); L=ctypes.CDLL(os.path.join(HERE,'libclip.so')); LIB=pickle.load(open(os.path.join(HERE,'lib.pkl'),'rb'))
fp=ctypes.POINTER(ctypes.c_float); ip=ctypes.POINTER(ctypes.c_int); up=ctypes.POINTER(ctypes.c_ubyte)
L.pen.restype=L.low.restype=L.sdist.restype=L.part_vol.restype=ctypes.c_float
def F(a): return a.ctypes.data_as(fp)
def put(i,name,bones,at): m=LIB[name]; L.part_set(i,m['n'],len(m['I']),F(m['V']),m['I'].ctypes.data_as(ip),F(bones),at)
def verts(i,name): o=np.empty((LIB[name]['n'],3),np.float32); L.part_get(i,F(o)); return o
_c=ctypes.c_int(); _a=(ctypes.c_float*3)()
def pen(a,b,mask=None,dep=None): d=L.pen(a,b,mask.ctypes.data_as(up) if mask is not None else None,ctypes.byref(_c),_a,F(dep) if dep is not None else None); return d,_c.value,tuple(_a)
def low(a,mask=None): d=L.low(a,mask.ctypes.data_as(up) if mask is not None else None,ctypes.byref(_c),_a); return d,_c.value,tuple(_a)
def sdist(b,p): return L.sdist(b,(ctypes.c_float*3)(*p))
def tpar(name): V=LIB[name]['V']; return V[:,3]+V[:,5]*(V[:,4]-V[:,3])
U8=lambda m: np.ascontiguousarray(m.astype(np.uint8))
def catparts(long): return [('body','c_body',0),('armR','c_legf',9),('armL','c_legf',15),('legR','c_legh',21),('legL','c_legh',27),('tail','c_tailL' if long else 'c_tail',33),('head','c_head',39),('jaw','c_jaw',40),('nose','c_nose',39),('earR','c_ear',41),('earL','c_ear',42)]
M={'arm':U8(tpar('c_legf')>2.25),'paw':U8(tpar('c_legf')>4.1),'leg':U8(tpar('c_legh')>2.7),'foot':U8(tpar('c_legh')>4.05),'tail':U8(tpar('c_tail')>1.3),'tailL':U8(tpar('c_tailL')>1.0),'face':U8((LIB['c_head']['V'][:,5]<0.25)&(LIB['c_head']['V'][:,0]>-4.5)),'ear':U8(LIB['c_ear']['V'][:,1]>1.2)}
def catpairs(long):
    T='tailL' if long else 'tail'; P=[]
    for a in ('armR','armL'):
        for b in ('head','jaw','nose','earR','earL'): P.append((a,'arm',b))
        P.append((a,'arm','body'))
        for b in ('armR','armL','legR','legL'):
            if b!=a: P.append((a,'arm',b))
    for a in ('legR','legL'):
        for b in ('head','jaw','nose','earR','earL','body'): P.append((a,'leg',b))
        for b in ('armR','armL','legR','legL'):
            if b!=a: P.append((a,'leg',b))
    for b in ('head','jaw','nose','earR','earL','body','armR','armL','legR','legL'): P.append(('tail',T,b))
    P+=[('head','face','body'),('jaw',None,'body'),('nose',None,'body'),('earR','ear','body'),('earL','ear','body'),('earR','ear','armR'),('earR','ear','armL'),('earL','ear','armR'),('earL','ear','armL')]
    return P
def cat(bones,long,pairs=None):
    bones=np.ascontiguousarray(bones,np.float32); PS=catparts(long); ix={k:i for i,(k,_,_) in enumerate(PS)}
    for i,(k,n,at) in enumerate(PS): put(i,n,bones,at)
    out=[]
    for a,m,b in (pairs or catpairs(long)):
        d,c,at=pen(ix[a],ix[b],M[m] if m else None)
        if c: out.append((a,b,d,c,at))
    for k,n,_ in PS:
        d,c,at=low(ix[k])
        if c: out.append((k,'地板',d,c,at))
    return out
def vol(bones,long): 
    bones=np.ascontiguousarray(bones,np.float32); PS=catparts(long)
    for i,(k,n,at) in enumerate(PS): put(i,n,bones,at)
    return {k:abs(L.part_vol(i)) for i,(k,_,_) in enumerate(PS)}
_ones={}
def seams(parts,free,th,k=5.0,dz=0.35,idmap=False):
    n=len(parts); arr=(up*n)()
    for i,(nm,m) in enumerate(free): arr[i]=m.ctypes.data_as(up) if m is not None else ctypes.cast(None,up)
    s=np.zeros((n,n),np.float32); w=np.zeros((n,n,2),np.float32); im=np.zeros((220,220),np.int8) if idmap else None
    L.seams.argtypes=[ctypes.c_int,ctypes.c_float,ctypes.c_void_p,ctypes.c_float,ctypes.c_float,fp,fp,ctypes.c_void_p]; L.seams.restype=None
    L.seams(n,th,ctypes.cast(arr,ctypes.c_void_p),k,dz,F(s),F(w),im.ctypes.data_as(ctypes.c_void_p) if idmap else None); return s,w,im
def catfree(long): return [('body',None),('armR',M['arm']),('armL',M['arm']),('legR',M['leg']),('legL',M['leg']),('tail',M['tailL' if long else 'tail']),('head',M['face']),('jaw',None),('nose',None),('earR',M['ear']),('earL',M['ear'])]
SKIP={('head','jaw'),('head','nose'),('jaw','nose'),('head','earR'),('head','earL')}
def catseam(bones,long,th,idmap=False):
    bones=np.ascontiguousarray(bones,np.float32); PS=catparts(long)
    for i,(k,n,at) in enumerate(PS): put(i,n,bones,at)
    s,w,im=seams(PS,catfree(long),th,idmap=idmap); N=[k for k,_,_ in PS]; out=[]
    for i in range(len(N)):
        for j in range(i+1,len(N)):
            if s[i,j]>0 and (N[i],N[j]) not in SKIP: out.append((N[i],N[j],float(s[i,j]),tuple(w[i,j])))
    return (out,im) if idmap else out
# ---------- 人 ----------
GRP=['HEAD','TORSO','ARMR','ARML','LEGR','LEGL','TAIL','ITEM']
_fm={}
def mfree(n):
    if n in _fm: return _fm[n]
    m=LIB[n]; V=m['V']; b=m['b']; t=V[:,3]+V[:,5]*(V[:,4]-V[:,3])
    if b=='arm': f=t>2.5
    elif b=='leg': f=t>2.1
    elif n.startswith('head'): f=V[:,1]>-7.6
    elif n in('hips',): f=np.ones(len(V),bool)
    else: f=np.ones(len(V),bool)
    _fm[n]=U8(f); return _fm[n]
def mgrp(n,at,flip):
    if n.startswith('i_'): return 7
    if at==2: return 0
    if at==30: return 6
    if at in(4,10): return 2
    if at in(11,17): return 3
    if at in(18,23): return 4
    if at in(24,29): return 5
    return 1
L.seams2.restype=None
def man(bones,names,th,tl=1.0,td=0.4,flr=-1e4,full=False):
    bones=np.ascontiguousarray(bones,np.float32); names=[x for x in names if x[0] in LIB]; n=len(names)
    for i,(m,at,f) in enumerate(names): put(i,m,bones,at)
    arr=(up*n)(); 
    for i,(m,at,f) in enumerate(names): arr[i]=mfree(m).ctypes.data_as(up)
    g=np.array([mgrp(*x) for x in names],np.int32); s=np.zeros((8,8),np.float32); w=np.zeros((8,8,2),np.float32)
    L.seams2.argtypes=[ctypes.c_int,ctypes.c_float,ctypes.c_void_p,ip,ctypes.c_int,ctypes.c_float,ctypes.c_float,fp,fp,ctypes.c_void_p,ctypes.c_float]
    L.seams2(n,th,ctypes.cast(arr,ctypes.c_void_p),g.ctypes.data_as(ip),8,4.0,0.4,F(s),F(w),None,flr); out=[]
    for a in range(8):
        for b in range(a+1,8):
            if s[a,b]<tl or (a,b) in ((0,6),(0,1)): continue
            best=(0,'','',None)
            for i in np.where(g==a)[0]:
                for j in np.where(g==b)[0]:
                    for p,q in ((i,j),(j,i)):
                        if g[p]==1 and g[q] in (2,3): continue
                        if (names[p][0]=='hips' and g[q] in (4,5)) or (names[q][0]=='hips' and g[p] in (4,5)): continue
                        if names[p][0] in('glasses','glasses_sq') or names[q][0] in ('glasses','glasses_sq','pearls','collar_round','collar_polo','camstrap'): continue
                        d,c,at=pen(int(p),int(q),mfree(names[p][0]))
                        if d>best[0]: best=(d,names[p][0],names[q][0],at)
            if best[0]>=td: out.append((GRP[a],GRP[b],float(s[a,b]),best[0],best[1],best[2],tuple(w[a,b])))
    return out

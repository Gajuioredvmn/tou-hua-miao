# 造型工具：用基本形堆出一個零件 → 三角網格（簡化過、法線準、角落有環境遮蔽）
import numpy as np, ctypes, math
from skimage.measure import marching_cubes
import fast_simplification as fs
PF=96
L=ctypes.CDLL('/home/claude/m3/libsdf.so'); FP=np.ctypeslib.ndpointer(np.float32,flags='C'); IP=np.ctypeslib.ndpointer(np.int32,flags='C')
L.sdf_points.argtypes=[FP,ctypes.c_int,FP,ctypes.c_int,FP]; L.sdf_grid.argtypes=[FP,ctypes.c_int,FP,ctypes.c_float]+[ctypes.c_int]*3+[FP]; L.sdf_ao.argtypes=[FP,IP,IP,FP,ctypes.c_int,FP,FP,ctypes.c_int,ctypes.c_int,ctypes.c_float,FP]
OPS={'+':0,'-':1,'&':2}
def rot(ax,deg):
    a=math.radians(deg); c,s=math.cos(a),math.sin(a)
    return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax],float)
def euler(rx=0,ry=0,rz=0): return rot('y',ry)@rot('x',rx)@rot('z',rz)
def toY(d,ref=(1,0,0)): # 一個把 local y 對準 d 的旋轉
    y=np.array(d,float); y/=np.linalg.norm(y); r=np.array(ref,float); x=r-y*r.dot(y)
    if np.linalg.norm(x)<1e-4: r=np.array([0,0,1.]); x=r-y*r.dot(y)
    x/=np.linalg.norm(x); z=np.cross(x,y); return np.stack([x,y,z],1)
class S:
    def __init__(s): s.P=[]
    def _a(s,ty,c,q,op='+',k=0,sym=0,R=None):
        a=np.zeros(PF,np.float32); a[0]=ty; a[1]=OPS[op]; a[2]=sym; a[3]=k; M=np.eye(3) if R is None else np.asarray(R,float); a[5:14]=M.T.reshape(-1); a[14:17]=c; q=np.asarray(q,np.float32).reshape(-1); a[17:17+len(q)]=q; s.P.append(a); return s
    def ell(s,c,r,**o): r=(r,r,r) if np.isscalar(r) else r; return s._a(0,c,r,**o)
    def rod(s,a,b,r1,r2,flat=None,**o): # flat=(法線,比例)
        a=np.array(a,float); b=np.array(b,float); q=list(b-a)+[r1,r2]+(list(flat[0])+[flat[1]] if flat else [0,0,0,0]); return s._a(1,a,q,**o)
    def bend(s,a,b,c,r,n=(0,1,0),flat=0,gn=0,g=0,ph=0,**o): # 二次彎棒：a 起點 b 控制點 c 終點 r=(r0,r1,r2)
        a=np.array(a,float); return s._a(2,a,list(np.array(b,float)-a)+list(np.array(c,float)-a)+list(r)+list(n)+[flat,gn,g,ph],**o)
    def thru(s,a,m,c,r,**o): # 通過中間點 m 的彎棒
        a,m,c=[np.array(v,float) for v in(a,m,c)]; r=list(r); r[1]=(r[1]-(r[0]+r[2])*0.25)*2; return s.bend(a,(m-(a+c)*0.25)*2,c,r,**o)
    def box(s,c,h,r=0.3,**o): return s._a(3,c,list(h)+[r],**o)
    def ring(s,c,Rx,Rz,r,flat=1,arc=None,**o): return s._a(4,c,[Rx,Rz,r,flat]+(list(arc) if arc else [0,0]),**o)
    def below(s,h,op='&',**o): return s._a(5,(0,h,0),[0],op=op,**o)
    def half(s,c,n,op='&',**o): return s._a(5,c,[0],op=op,R=toY(n),**o) # 留下 n 的反方向
    def loft(s,T,e=2.2,cap=0.6,c=(0,0,0),**o):
        T=[list(t)+[0]*(5-len(t)) for t in T]; q=[len(T),e,cap]+[v for t in T for v in t]; assert len(q)<=PF-17,len(q); return s._a(6,c,q,**o)
    def curl(s,c,r,out,turns=1.4,g=0.16,ph=0,flat=0.85,hand=1,**o): return s._a(7,c,[r,flat,turns,g,ph,hand],R=toY(out),**o)
    def shell(s,c,r,t,**o): return s._a(8,c,list(r)+[t],**o)
    def push(s): s.P.append(s._m(-1)); return s
    def pop(s,op='+',k=0): a=s._m(-2); a[1]=OPS[op]; a[3]=k; s.P.append(a); return s
    def grow(s,r): a=s._m(-3); a[17]=r; s.P.append(a); return s
    def onion(s,t): a=s._m(-4); a[17]=t; s.P.append(a); return s
    def wave(s,kind,q,c=(0,0,0),R=None,sym=0): return s._a(-5,c,[kind]+list(q),R=R,sym=sym)
    def _m(s,ty): a=np.zeros(PF,np.float32); a[0]=ty; a[5]=a[9]=a[13]=1; return a
    def arr(s): return np.ascontiguousarray(np.stack(s.P)).astype(np.float32)
    def d(s,p): p=np.ascontiguousarray(p,np.float32); o=np.zeros(len(p),np.float32); A=s.arr(); L.sdf_points(A,len(s.P),p,len(p),o); return o
    def grad(s,p,e=0.02):
        g=np.zeros_like(p,dtype=np.float32)
        for i in range(3):
            q=p.copy(); q[:,i]+=e; r=p.copy(); r[:,i]-=e; g[:,i]=(s.d(q)-s.d(r))/(2*e)
        return g
def mesh(s,lo,hi,h=0.25,tris=3000,proj=3,smooth_n=0.05,agg=5.0):
    lo=np.array(lo,np.float32); hi=np.array(hi,np.float32); n=np.ceil((hi-lo)/h).astype(int)+1; vol=np.zeros(int(np.prod(n)),np.float32); A=s.arr(); L.sdf_grid(A,len(s.P),lo,h,*[int(v) for v in n],vol); vol=vol.reshape(n)
    v,f,_,_=marching_cubes(vol,0.0,spacing=(h,h,h)); v=(v+lo).astype(np.float32)
    def pj(v,k):
        for _ in range(k):
            d=s.d(v); g=s.grad(v); l=np.maximum((g*g).sum(1),0.15); st=np.clip(d/l,-h*0.7,h*0.7); v=(v-g*st[:,None]).astype(np.float32)
        return v
    v=pj(v,2)
    if tris and len(f)>tris: v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=int(tris),agg=agg); v=pj(v.astype(np.float32),proj)
    g=s.grad(v,smooth_n); nn=g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-6)
    # 面的方向跟法線一致
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); m=(fn*(nn[f].mean(1))).sum(1); 
    if (m<0).mean()>0.5: f=f[:,::-1]
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); ok=np.linalg.norm(fn,axis=1)>1e-7; f=f[ok]
    u,inv=np.unique(f,return_inverse=True); return v[u],nn[u].astype(np.float32),inv.reshape(f.shape).astype(np.int32)
def ao(scene,pts,nor,rays=48,maxd=6.0): # scene=[(S,世界→零件 3x4)]
    A=[a.arr() for a,_ in scene]; st=np.cumsum([0]+[len(a) for a in A])[:-1].astype(np.int32); ct=np.array([len(a) for a in A],np.int32); inv=np.concatenate([np.asarray(m,np.float32).reshape(-1) for _,m in scene]).astype(np.float32); o=np.zeros(len(pts),np.float32)
    L.sdf_ao(np.concatenate(A),st,ct,inv,len(scene),np.ascontiguousarray(pts,np.float32),np.ascontiguousarray(nor,np.float32),len(pts),rays,maxd,o); return o
I34=np.eye(4)[:3]

import trimesh,numpy as np,base64,io,json,sys
from PIL import Image,ImageEnhance
BLD='station hospital school villa aptA aptB glasshouse temple gate florist'.split()
import pymeshlab
T=dict(scooter=2600,delivery=4000,tower=900,cart=2400,potted=2600,trash=1300,ac=2200,sign=800,station=2300,hospital=2200,school=2800,villa=2800,aptA=1900,aptB=3600,glasshouse=2400,temple=2400,gate=2400,florist=2600)
out={}
for n,t in T.items():
    s=trimesh.load(f'meshy/{n}.glb'); g=s.to_geometry() if hasattr(s,'to_geometry') else s.dump(concatenate=True)
    im=g.visual.material.baseColorTexture.convert('RGB'); uv=np.asarray(g.visual.uv); f0=len(g.faces)
    # 合併同位置頂點、保留每角 UV，做保貼圖的減面
    ms=pymeshlab.MeshSet(); 
    im.resize((64,64)).save('obj/x.png'); open('obj/x.mtl','w').write('newmtl a\nmap_Kd x.png\n')
    with open('obj/x.obj','w') as fh:
        fh.write('mtllib x.mtl\n'); fh.writelines('v %f %f %f\n'%tuple(v) for v in np.asarray(g.vertices)); fh.writelines('vt %f %f\n'%tuple(v) for v in uv); fh.write('usemtl a\n'); fh.writelines('f %d/%d %d/%d %d/%d\n'%(a+1,a+1,b+1,b+1,c+1,c+1) for a,b,c in np.asarray(g.faces))
    ms.load_new_mesh('obj/x.obj')
    ms.apply_filter('meshing_merge_close_vertices',threshold=pymeshlab.PercentageValue(0.01))
    if f0>t: ms.apply_filter('meshing_decimation_quadric_edge_collapse_with_texture',targetfacenum=t,preserveboundary=True,preservenormal=True,extratcoordw=1.0)
    m=ms.current_mesh(); V=m.vertex_matrix(); F=m.face_matrix(); W=m.wedge_tex_coord_matrix().reshape(-1,3,2)
    # 平滑法線：夾角 > 50° 視為硬邊
    e1=V[F[:,1]]-V[F[:,0]]; e2=V[F[:,2]]-V[F[:,0]]; fn=np.cross(e1,e2); A=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12; un=fn/A
    vf=[[] for _ in V]; 
    for i,f in enumerate(F):
        for v in f: vf[v].append(i)
    N=np.zeros((len(F),3,3))
    for i,f in enumerate(F):
        for k,v in enumerate(f):
            q=np.array(vf[v]); q=q[un[q]@un[i]>0.64]; w=fn[q].sum(0) if len(q) else un[i]; N[i,k]=w/(np.linalg.norm(w)+1e-12)
    lo,hi=V.min(0),V.max(0); c=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]); sc=np.abs(V-c).max()
    P=np.round((V-c)/sc*32767).astype('<i2')[F].reshape(-1,3); NN=np.round(N*127).astype('i1').reshape(-1,3); U=np.clip(np.round(W*65535),0,65535).astype('<u2').reshape(-1,2)
    U[:,1]=65535-U[:,1]
    key=np.concatenate([P.astype(int),(NN//12).astype(int),U.astype(int)//24],1); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
    # 依出現順序重排，壓縮率較好
    first=np.full(len(ix),10**9); 
    for i,v in enumerate(inv): first[v]=min(first[v],i)
    o=np.argsort(first); r=np.empty_like(o); r[o]=np.arange(len(o)); ix=ix[o]; inv=r[inv]
    if n in BLD: im=ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.45)).enhance(1.06)
    sz=512 if n not in('ac','sign','tower') else 256
    if n=='sign': sz=512
    b=io.BytesIO(); im.resize((sz,sz),Image.LANCZOS).save(b,'JPEG',quality=78 if n in('station','hospital','school','villa','aptA','aptB','glasshouse','temple','gate','florist') else 80,optimize=True)
    e=lambda a:base64.b64encode(a.tobytes()).decode()
    d=dict(s=float(1/32767),nv=len(ix),p=e(P[ix]),n=e(NN[ix]),u=e(U[ix]),i=e(inv.astype('<u2')),t=base64.b64encode(b.getvalue()).decode())
    sz3=(hi-lo)/sc; d['b']=[round(float(x),3) for x in sz3]; out[n]=d
    print(n,f0,'->',len(F),'v',len(ix),'size',d['b'],'KB',len(json.dumps(d))//1024)
js='// ================= Meshy 做的 3D 模型（壓縮過）。用 conv.py 從 GLB 轉出來 =================\nconst MODEL_DATA = '+json.dumps(out,separators=(',',':'))+';\n'
open('/home/claude/touhua-repo/src/modeldata.js','w').write(js); print(len(js)//1024,'KB total')

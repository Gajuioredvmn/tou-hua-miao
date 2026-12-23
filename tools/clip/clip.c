// 穿模檢查：把每個零件照骨頭擺好，看 A 的頂點有沒有跑進 B 的裡面、進去多深
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct { int n, f; const float *V; const int *I; float *P; float lo[3], hi[3]; int gy, gz; int *cs, *ci; float oy, oz, sy, sz; int ready; } Part;
static Part PT[96];
static const float RA=0.0137f, RB=0.0211f; // 微微轉一下，避免剛好打在邊上
static void rot(float*p){ float x=p[0],y=p[1],z=p[2]; float x1=x+RA*y, y1=y-RA*x; p[0]=x1+RB*z; p[1]=y1; p[2]=z-RB*x1; }
void part_set(int i,int n,int f,const float*V,const int*I,const float*B,int at){
  Part*p=&PT[i]; if(p->P) free(p->P); if(p->cs) free(p->cs); if(p->ci) free(p->ci); p->cs=p->ci=0; p->ready=0; p->n=n;p->f=f;p->V=V;p->I=I;p->P=malloc(sizeof(float)*3*n);
  for(int k=0;k<3;k++){p->lo[k]=1e9f;p->hi[k]=-1e9f;}
  for(int v=0;v<n;v++){ const float*q=V+v*9; int a=(int)(q[3]+0.5f)+at,b=(int)(q[4]+0.5f)+at; float w=q[5]; const float*A=B+a*12,*C=B+b*12; float*o=p->P+v*3;
    for(int k=0;k<3;k++){ float s=(A[k*4]*q[0]+A[k*4+1]*q[1]+A[k*4+2]*q[2]+A[k*4+3])*(1-w)+(C[k*4]*q[0]+C[k*4+1]*q[1]+C[k*4+2]*q[2]+C[k*4+3])*w; o[k]=s; }
    for(int k=0;k<3;k++){ if(o[k]<p->lo[k])p->lo[k]=o[k]; if(o[k]>p->hi[k])p->hi[k]=o[k]; } }
}
void part_get(int i,float*o){ memcpy(o,PT[i].P,sizeof(float)*3*PT[i].n); }
float part_vol(int i){ Part*p=&PT[i]; double s=0; for(int t=0;t<p->f;t++){ float*a=p->P+3*p->I[t*3],*b=p->P+3*p->I[t*3+1],*c=p->P+3*p->I[t*3+2]; s+=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]); } return (float)(s/6); }
static void grid(Part*p){ // y–z 平面上的格子
  if(p->ready) return; p->ready=1; int N=40; p->gy=p->gz=N; float *R=malloc(sizeof(float)*3*p->n); float lo1=1e9,hi1=-1e9,lo2=1e9,hi2=-1e9; for(int v=0;v<p->n;v++){ float q[3]={p->P[v*3],p->P[v*3+1],p->P[v*3+2]}; rot(q); memcpy(R+v*3,q,12); if(q[1]<lo1)lo1=q[1]; if(q[1]>hi1)hi1=q[1]; if(q[2]<lo2)lo2=q[2]; if(q[2]>hi2)hi2=q[2]; }
  p->oy=lo1; p->oz=lo2; p->sy=N/(hi1-lo1+1e-3f); p->sz=N/(hi2-lo2+1e-3f); int*cnt=calloc(N*N+1,sizeof(int)); 
  for(int pass=0;pass<2;pass++){ if(pass){ int s=0; for(int k=0;k<=N*N;k++){int c=cnt[k];cnt[k]=s;s+=c;} p->ci=malloc(sizeof(int)*(s+1)); p->cs=malloc(sizeof(int)*(N*N+1)); memcpy(p->cs,cnt,sizeof(int)*(N*N+1)); }
    for(int t=0;t<p->f;t++){ float*a=R+3*p->I[t*3],*b=R+3*p->I[t*3+1],*c=R+3*p->I[t*3+2]; float l1=fminf(a[1],fminf(b[1],c[1])),h1=fmaxf(a[1],fmaxf(b[1],c[1])),l2=fminf(a[2],fminf(b[2],c[2])),h2=fmaxf(a[2],fmaxf(b[2],c[2])); int y0=(int)((l1-p->oy)*p->sy),y1=(int)((h1-p->oy)*p->sy),z0=(int)((l2-p->oz)*p->sz),z1=(int)((h2-p->oz)*p->sz); if(y1>=N)y1=N-1; if(z1>=N)z1=N-1; for(int y=y0;y<=y1;y++)for(int z=z0;z<=z1;z++){ if(pass) p->ci[cnt[y*N+z]++]=t; else cnt[y*N+z]++; } } }
  free(cnt); free(R); }
static int wind(Part*p,const float*q0){ float q[3]={q0[0],q0[1],q0[2]}; rot(q); int N=p->gy,y=(int)((q[1]-p->oy)*p->sy),z=(int)((q[2]-p->oz)*p->sz); if(q[1]<p->oy||q[2]<p->oz||y<0||z<0||y>=N||z>=N) return 0; int w=0; for(int k=p->cs[y*N+z];k<p->cs[y*N+z+1];k++){ int t=p->ci[k]; float a[3],b[3],c[3]; memcpy(a,p->P+3*p->I[t*3],12); memcpy(b,p->P+3*p->I[t*3+1],12); memcpy(c,p->P+3*p->I[t*3+2],12); rot(a);rot(b);rot(c);
    float d0=(b[1]-a[1])*(q[2]-a[2])-(b[2]-a[2])*(q[1]-a[1]),d1=(c[1]-b[1])*(q[2]-b[2])-(c[2]-b[2])*(q[1]-b[1]),d2=(a[1]-c[1])*(q[2]-c[2])-(a[2]-c[2])*(q[1]-c[1]); int s; if(d0>=0&&d1>=0&&d2>=0) s=1; else if(d0<=0&&d1<=0&&d2<=0) s=-1; else continue; float A=d0+d1+d2; if(fabsf(A)<1e-12f) continue; float x=(d1*a[0]+d2*b[0]+d0*c[0])/A; if(x>q[0]) w+=s; } return w; }
static float ptri(const float*p,const float*a,const float*b,const float*c){ // 點到三角形的距離平方
  float ab[3],ac[3],ap[3]; for(int k=0;k<3;k++){ab[k]=b[k]-a[k];ac[k]=c[k]-a[k];ap[k]=p[k]-a[k];} 
#define D(x,y) (x[0]*y[0]+x[1]*y[1]+x[2]*y[2])
  float d1=D(ab,ap),d2=D(ac,ap); float q[3]; if(d1<=0&&d2<=0){ return D(ap,ap);} float bp[3]={p[0]-b[0],p[1]-b[1],p[2]-b[2]}; float d3=D(ab,bp),d4=D(ac,bp); if(d3>=0&&d4<=d3) return D(bp,bp); float vc=d1*d4-d3*d2; if(vc<=0&&d1>=0&&d3<=0){ float v=d1/(d1-d3); for(int k=0;k<3;k++)q[k]=ap[k]-v*ab[k]; return D(q,q);} float cp[3]={p[0]-c[0],p[1]-c[1],p[2]-c[2]}; float d5=D(ab,cp),d6=D(ac,cp); if(d6>=0&&d5<=d6) return D(cp,cp); float vb=d5*d2-d1*d6; if(vb<=0&&d2>=0&&d6<=0){ float w=d2/(d2-d6); for(int k=0;k<3;k++)q[k]=ap[k]-w*ac[k]; return D(q,q);} float va=d3*d6-d5*d4; if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0){ float w=(d4-d3)/((d4-d3)+(d5-d6)); for(int k=0;k<3;k++)q[k]=p[k]-(b[k]+w*(c[k]-b[k])); return D(q,q);} float dn=1/(va+vb+vc),v=vb*dn,w=vc*dn; for(int k=0;k<3;k++)q[k]=ap[k]-ab[k]*v-ac[k]*w; return D(q,q); }
// A 的頂點（mask 不是 0 的）在 B 裡面多深：回傳最深、數量、最深那一點；dep 可以是 0，不然寫回每個頂點的深度
float pen(int ia,int ib,const unsigned char*mask,int*cnt,float*at,float*dep){ Part*a=&PT[ia],*b=&PT[ib]; *cnt=0; float best=0; if(dep) memset(dep,0,sizeof(float)*a->n); for(int k=0;k<3;k++) if(a->hi[k]<b->lo[k]||a->lo[k]>b->hi[k]) return 0; grid(b);
  for(int v=0;v<a->n;v++){ if(mask&&!mask[v]) continue; const float*p=a->P+v*3; int out=0; for(int k=0;k<3;k++) if(p[k]<b->lo[k]||p[k]>b->hi[k]) out=1; if(out||!wind(b,p)) continue; (*cnt)++; float m=1e9; for(int t=0;t<b->f;t++){ const float*A=b->P+3*b->I[t*3]; float dx=A[0]-p[0],dy=A[1]-p[1],dz=A[2]-p[2],r=dx*dx+dy*dy+dz*dz; float lim=sqrtf(m)+1.6f; if(r>lim*lim) continue; float d=ptri(p,A,b->P+3*b->I[t*3+1],b->P+3*b->I[t*3+2]); if(d<m)m=d; } m=sqrtf(m); if(dep)dep[v]=m; if(m>best){best=m;memcpy(at,p,12);} } return best; }
float low(int ia,const unsigned char*mask,int*cnt,float*at){ Part*a=&PT[ia]; float best=0;*cnt=0; for(int v=0;v<a->n;v++){ if(mask&&!mask[v])continue; float y=a->P[v*3+1]; if(y<-0.05f){(*cnt)++; if(-y>best){best=-y;memcpy(at,a->P+v*3,12);}} } return best; }
// 點離 B 的表面多遠（裡面是負的）
float sdist(int ib,const float*p){ Part*b=&PT[ib]; grid(b); float m=1e9; for(int t=0;t<b->f;t++){ const float*A=b->P+3*b->I[t*3]; float dx=A[0]-p[0],dy=A[1]-p[1],dz=A[2]-p[2],r=dx*dx+dy*dy+dz*dz,lim=sqrtf(m)+1.6f; if(r>lim*lim)continue; float d=ptri(p,A,b->P+3*b->I[t*3+1],b->P+3*b->I[t*3+2]); if(d<m)m=d; } m=sqrtf(m); return wind(b,p)?-m:m; }
// 從鏡頭看出去：兩個零件「穿在一起」的交線有多長（深度連續的邊界＝穿模；深度差很多＝只是前後擋住）
#define RS 220
static float ZB[RS*RS]; static signed char ID[RS*RS]; static unsigned char FR[RS*RS]; static float DP[RS*RS];
// free：每個零件每個頂點「不是本來就長在一起的部分」1/0；seam[a*np+b] 交線長度（骨架單位）；where 交線的中心（x,y 畫面座標）
void seams(int np,float th,const unsigned char**fr,float k,float dz,float*seam,float*where,signed char*idout){
  float cs=cosf(th),sn=sinf(th); float lo[2]={1e9,1e9},hi[2]={-1e9,-1e9}; float*S[96];
  for(int i=0;i<np;i++){ Part*p=&PT[i]; S[i]=malloc(sizeof(float)*3*p->n); for(int v=0;v<p->n;v++){ float*q=p->P+v*3,x=q[0],y=q[1]*cs-q[2]*sn,z=q[1]*sn+q[2]*cs; S[i][v*3]=x;S[i][v*3+1]=y;S[i][v*3+2]=z; if(x<lo[0])lo[0]=x; if(x>hi[0])hi[0]=x; if(y<lo[1])lo[1]=y; if(y>hi[1])hi[1]=y; } }
  float cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2; for(int i=0;i<RS*RS;i++){ZB[i]=-1e9;ID[i]=-1;FR[i]=0;}
  for(int i=0;i<np;i++){ Part*p=&PT[i]; const unsigned char*F=fr[i]; for(int t=0;t<p->f;t++){ int A=p->I[t*3],B=p->I[t*3+1],C=p->I[t*3+2]; float*a=S[i]+A*3,*b=S[i]+B*3,*c=S[i]+C*3; float ax=(a[0]-cx)*k+RS/2,ay=(a[1]-cy)*k+RS/2,bx=(b[0]-cx)*k+RS/2,by=(b[1]-cy)*k+RS/2,dx=(c[0]-cx)*k+RS/2,dy=(c[1]-cy)*k+RS/2; float ar=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax); if(fabsf(ar)<1e-6f) continue; int x0=(int)ceilf(fminf(ax,fminf(bx,dx))-0.5f),x1=(int)floorf(fmaxf(ax,fmaxf(bx,dx))-0.5f),y0=(int)ceilf(fminf(ay,fminf(by,dy))-0.5f),y1=(int)floorf(fmaxf(ay,fmaxf(by,dy))-0.5f); if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=RS)x1=RS-1;if(y1>=RS)y1=RS-1; int f=F?(F[A]+F[B]+F[C]>=2):1;
      for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){ float px=x+0.5f,py=y+0.5f; float w0=((bx-px)*(dy-py)-(by-py)*(dx-px))/ar,w1=((dx-px)*(ay-py)-(dy-py)*(ax-px))/ar,w2=1-w0-w1; if(w0<-1e-5f||w1<-1e-5f||w2<-1e-5f) continue; float z=w0*a[2]+w1*b[2]+w2*c[2]; int o=y*RS+x; if(z>ZB[o]){ZB[o]=z;ID[o]=i;FR[o]=f;} } } }
  memset(seam,0,sizeof(float)*np*np); memset(where,0,sizeof(float)*np*np*2);
  for(int y=0;y<RS-1;y++)for(int x=0;x<RS-1;x++){ int o=y*RS+x; if(ID[o]<0) continue; for(int d=0;d<2;d++){ int q=d?o+RS:o+1; if(ID[q]<0||ID[q]==ID[o]||!FR[o]||!FR[q]) continue; if(fabsf(ZB[o]-ZB[q])>dz) continue; int a=ID[o],b=ID[q]; if(a>b){int t=a;a=b;b=t;} seam[a*np+b]+=0.8f/k; where[(a*np+b)*2]+=((x-RS/2)/k+cx)*0.8f/k; where[(a*np+b)*2+1]+=((y-RS/2)/k+cy)*0.8f/k; } }
  for(int i=0;i<np*np;i++) if(seam[i]>0){where[i*2]/=seam[i];where[i*2+1]/=seam[i];} if(idout) memcpy(idout,ID,RS*RS); for(int i=0;i<np;i++) free(S[i]); }
// 跟 seams 一樣，不過先把零件分組（同一組的不算），回傳組和組之間的交線長度
void seams2(int np,float th,const unsigned char**fr,const int*grp,int ng,float k,float dz,float*seam,float*where,signed char*idout,float flr){
  float cs=cosf(th),sn=sinf(th); float lo[2]={1e9,1e9},hi[2]={-1e9,-1e9}; float*S[96];
  for(int i=0;i<np;i++){ Part*p=&PT[i]; S[i]=malloc(sizeof(float)*3*p->n); for(int v=0;v<p->n;v++){ float*q=p->P+v*3,x=q[0],yy=q[1]; if(flr>-1e3f&&yy-flr<0.45f) yy=flr+0.45f*expf((yy-flr-0.45f)/0.45f); float y=yy*cs-q[2]*sn,z=yy*sn+q[2]*cs; S[i][v*3]=x;S[i][v*3+1]=y;S[i][v*3+2]=z; if(x<lo[0])lo[0]=x; if(x>hi[0])hi[0]=x; if(y<lo[1])lo[1]=y; if(y>hi[1])hi[1]=y; } }
  float cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2; float span=fmaxf(hi[0]-lo[0],hi[1]-lo[1]); if(span*k>RS-4) k=(RS-4)/span; for(int i=0;i<RS*RS;i++){ZB[i]=-1e9;ID[i]=-1;FR[i]=0;}
  for(int i=0;i<np;i++){ Part*p=&PT[i]; const unsigned char*F=fr[i]; for(int t=0;t<p->f;t++){ int A=p->I[t*3],B=p->I[t*3+1],C=p->I[t*3+2]; float*a=S[i]+A*3,*b=S[i]+B*3,*c=S[i]+C*3; float ax=(a[0]-cx)*k+RS/2,ay=(a[1]-cy)*k+RS/2,bx=(b[0]-cx)*k+RS/2,by=(b[1]-cy)*k+RS/2,dx=(c[0]-cx)*k+RS/2,dy=(c[1]-cy)*k+RS/2; float ar=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax); if(fabsf(ar)<1e-6f) continue; int x0=(int)ceilf(fminf(ax,fminf(bx,dx))-0.5f),x1=(int)floorf(fmaxf(ax,fmaxf(bx,dx))-0.5f),y0=(int)ceilf(fminf(ay,fminf(by,dy))-0.5f),y1=(int)floorf(fmaxf(ay,fmaxf(by,dy))-0.5f); if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=RS)x1=RS-1;if(y1>=RS)y1=RS-1; int f=F?(F[A]+F[B]+F[C]>=2):1;
      for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){ float px=x+0.5f,py=y+0.5f; float w0=((bx-px)*(dy-py)-(by-py)*(dx-px))/ar,w1=((dx-px)*(ay-py)-(dy-py)*(ax-px))/ar,w2=1-w0-w1; if(w0<-1e-5f||w1<-1e-5f||w2<-1e-5f) continue; float z=w0*a[2]+w1*b[2]+w2*c[2]; int o=y*RS+x; if(z>ZB[o]){ZB[o]=z;ID[o]=i;FR[o]=f;} } } }
  memset(seam,0,sizeof(float)*ng*ng); memset(where,0,sizeof(float)*ng*ng*2);
  for(int y=0;y<RS-1;y++)for(int x=0;x<RS-1;x++){ int o=y*RS+x; if(ID[o]<0) continue; for(int d=0;d<2;d++){ int q=d?o+RS:o+1; if(ID[q]<0||!FR[o]||!FR[q]) continue; int a=grp[ID[o]],b=grp[ID[q]]; if(a==b||a<0||b<0) continue; if(fabsf(ZB[o]-ZB[q])>dz) continue; if(a>b){int t=a;a=b;b=t;} seam[a*ng+b]+=0.8f/k; where[(a*ng+b)*2]+=((x-RS/2)/k+cx)*0.8f/k; where[(a*ng+b)*2+1]+=((y-RS/2)/k+cy)*0.8f/k; } }
  for(int i=0;i<ng*ng;i++) if(seam[i]>0){where[i*2]/=seam[i];where[i*2+1]/=seam[i];} if(idout) memcpy(idout,ID,RS*RS); for(int i=0;i<np;i++) free(S[i]); }

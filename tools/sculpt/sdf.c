// 造型用的距離場：一串基本形（橢球、圓錐棒、彎棒、圓角盒、環、放樣、捲髮…）照順序加、減、交集，邊界可以融在一起
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define PF 96
#define INF 1e9f
static inline float len3(float x,float y,float z){return sqrtf(x*x+y*y+z*z);}
static inline float clampf(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float smin(float a,float b,float k){ if(k<=0)return a<b?a:b; float h=k-fabsf(a-b); if(h<0)h=0; h/=k; return (a<b?a:b)-h*h*k*0.25f; }
static inline float smax(float a,float b,float k){ return -smin(-a,-b,k); }
// 單調的三次內插（放樣用）
static float pch(const float*Y,const float*V,int stride,int n,float y){
  if(y<=Y[0])return V[0]; if(y>=Y[(n-1)*stride])return V[(n-1)*stride]; int i=0; while(i<n-2&&Y[(i+1)*stride]<y)i++;
  float y0=Y[i*stride],y1=Y[(i+1)*stride],h=y1-y0,t=(y-y0)/h,v0=V[i*stride],v1=V[(i+1)*stride],d=(v1-v0)/h,m0,m1;
  if(i>0){float dp=(v0-V[(i-1)*stride])/(y0-Y[(i-1)*stride]);m0=dp*d>0?2*dp*d/(dp+d):0;}else m0=d; if(i<n-2){float dn=(V[(i+2)*stride]-v1)/(Y[(i+2)*stride]-y1);m1=dn*d>0?2*dn*d/(dn+d):0;}else m1=d;
  float t2=t*t,t3=t2*t; return (2*t3-3*t2+1)*v0+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*v1+(t3-t2)*h*m1;
}
static float hash1(float n){ float s=sinf(n)*43758.5453f; return s-floorf(s); }
static float prim(const float*P,float X,float Y,float Z){
  int type=(int)P[0]; const float*R=P+5; if(P[2]>0.5f)Z=fabsf(Z); float a=X-P[14],b=Y-P[15],c=Z-P[16],x=R[0]*a+R[1]*b+R[2]*c,y=R[3]*a+R[4]*b+R[5]*c,z=R[6]*a+R[7]*b+R[8]*c; const float*q=P+17;
  switch(type){
  case 0:{ // 橢球 rx ry rz
    float k0=len3(x/q[0],y/q[1],z/q[2]),k1=len3(x/(q[0]*q[0]),y/(q[1]*q[1]),z/(q[2]*q[2])); if(k1<1e-9f)return -fminf(q[0],fminf(q[1],q[2])); return k0*(k0-1.0f)/k1; }
  case 1:{ // 圓錐棒：q0-2 終點(相對)、r1、r2、扁(法線方向 q5-7, 比例 q8)
    float bx=q[0],by=q[1],bz=q[2],r1=q[3],r2=q[4],l2=bx*bx+by*by+bz*bz,t=clampf((x*bx+y*by+z*bz)/(l2+1e-9f),0,1); float vx=x-bx*t,vy=y-by*t,vz=z-bz*t; if(q[8]>0){float d=vx*q[5]+vy*q[6]+vz*q[7],s=1.0f/q[8]-1.0f;vx+=q[5]*d*s;vy+=q[6]*d*s;vz+=q[7]*d*s; float r=r1+(r2-r1)*t; return (len3(vx,vy,vz)-r)*fminf(1.0f,q[8]);}
    return len3(vx,vy,vz)-(r1+(r2-r1)*t); }
  case 2:{ // 彎棒（二次曲線）：b(3) c(3) r0 r1 r2 法線(3) 扁 紋路數 紋路深 相位
    float bx=q[0],by=q[1],bz=q[2],cx=q[3],cy=q[4],cz=q[5]; float best=INF,bt=0; 
    #define BZ(t,ox,oy,oz) {float u_=1-(t),w1=2*u_*(t),w2=(t)*(t);ox=w1*bx+w2*cx;oy=w1*by+w2*cy;oz=w1*bz+w2*cz;}
    #define BR(t) ((1-(t))*(1-(t))*q[6]+2*(1-(t))*(t)*q[7]+(t)*(t)*q[8])
    for(int i=0;i<=10;i++){float t=i/10.0f,ox,oy,oz;BZ(t,ox,oy,oz);float d=len3(x-ox,y-oy,z-oz)-BR(t);if(d<best){best=d;bt=t;}}
    float st=0.05f; for(int k=0;k<5;k++){for(int s=-1;s<=1;s+=2){float t=clampf(bt+s*st,0,1),ox,oy,oz;BZ(t,ox,oy,oz);float d=len3(x-ox,y-oy,z-oz)-BR(t);if(d<best){best=d;bt=t;}}st*=0.5f;}
    float flat=q[12],m=q[13],g=q[14]; if(flat<=0&&g<=0)return best;
    float ox,oy,oz;BZ(bt,ox,oy,oz);float vx=x-ox,vy=y-oy,vz=z-oz,u_=1-bt,tx=2*u_*bx+2*bt*(cx-bx),ty=2*u_*by+2*bt*(cy-by),tz=2*u_*bz+2*bt*(cz-bz),tl=len3(tx,ty,tz)+1e-9f;tx/=tl;ty/=tl;tz/=tl;
    float nx=q[9],ny=q[10],nz=q[11],nd=nx*tx+ny*ty+nz*tz;nx-=tx*nd;ny-=ty*nd;nz-=tz*nd;float nl=len3(nx,ny,nz)+1e-9f;nx/=nl;ny/=nl;nz/=nl; float wx=ty*nz-tz*ny,wy=tz*nx-tx*nz,wz=tx*ny-ty*nx;
    float dn=vx*nx+vy*ny+vz*nz,dw=vx*wx+vy*wy+vz*wz,dt=vx*tx+vy*ty+vz*tz; if(flat<=0)flat=1; float r=BR(bt); if(g>0){r*=1.0f-g*(0.5f+0.5f*cosf(m*atan2f(dn/flat,dw)+q[15]));}
    return (sqrtf(dn*dn/(flat*flat)+dw*dw+dt*dt)-r)*fminf(1.0f,flat); }
  case 3:{ // 圓角盒 hx hy hz r
    float dx=fabsf(x)-q[0]+q[3],dy=fabsf(y)-q[1]+q[3],dz=fabsf(z)-q[2]+q[3]; float o=len3(dx>0?dx:0,dy>0?dy:0,dz>0?dz:0),i=fmaxf(dx,fmaxf(dy,dz)); return o+(i<0?i:0)-q[3]; }
  case 4:{ // 環（可以是橢圓、可以只有一段）：Rx Rz r  扁y  弧角中心 弧角半寬
    float ph=atan2f(z/q[1],x/q[0]); if(q[5]>0){float d=ph-q[4];while(d>3.14159265f)d-=6.2831853f;while(d<-3.14159265f)d+=6.2831853f;d=clampf(d,-q[5],q[5]);ph=q[4]+d;} 
    for(int k=0;k<3;k++){ float cx=q[0]*cosf(ph),cz=q[1]*sinf(ph),tx=-q[0]*sinf(ph),tz=q[1]*cosf(ph),e=((x-cx)*tx+(z-cz)*tz)/(tx*tx+tz*tz+1e-6f); if(q[5]<=0)ph+=e; else {float np=ph+e,d=np-q[4];while(d>3.14159265f)d-=6.2831853f;while(d<-3.14159265f)d+=6.2831853f;ph=q[4]+clampf(d,-q[5],q[5]);} }
    float cx=q[0]*cosf(ph),cz=q[1]*sinf(ph),yy=y/(q[3]>0?q[3]:1); return (len3(x-cx,yy,z-cz)-q[2])*fminf(1.0f,q[3]>0?q[3]:1); }
  case 5: return y-q[0];   // 平面（上面是外面）
  case 6:{ // 放樣：n 站，每站 y rx rz cx cz；q0=n q1=指數 q2=上下邊的圓角
    int n=(int)q[0]; float e=q[1],rk=q[2]; const float*T=q+3; float yy=clampf(y,T[0],T[(n-1)*5]),rx=pch(T,T+1,5,n,yy),rz=pch(T,T+2,5,n,yy),cx=pch(T,T+3,5,n,yy),cz=pch(T,T+4,5,n,yy); float ax=fabsf(x-cx),az=fabsf(z-cz),rho=sqrtf(ax*ax+az*az),m=powf(powf(ax/rx,e)+powf(az/rz,e),1.0f/e); 
    float d=m<1e-4f?-fminf(rx,rz):rho*(1.0f-1.0f/m); if(m<0.25f)d=fmaxf(d,-fminf(rx,rz)); float cap=fmaxf(T[0]-y,y-T[(n-1)*5]); return smax(d,cap,rk); }
  case 7:{ // 捲髮：一顆球，朝外（local y）的那面有螺旋的溝  R 扁 圈數 溝深 相位
    float Rr=q[0],fl=q[1],yy=y/fl,l=len3(x,yy,z),rho=sqrtf(x*x+z*z)/Rr,th=atan2f(z,x),ph=th*q[5]+rho*q[2]*6.2831853f+q[4]; float g=0.5f+0.5f*cosf(ph); float edge=clampf(rho*3.0f,0,1); return (l-Rr*(1.0f-q[3]*g*edge))*fminf(1.0f,fl); }
  case 8:{ // 半邊的厚殼（帽子、髮罩）：橢球殼 rx ry rz 厚
    float k0=len3(x/q[0],y/q[1],z/q[2]),k1=len3(x/(q[0]*q[0]),y/(q[1]*q[1]),z/(q[2]*q[2])); float d=k0*(k0-1.0f)/(k1+1e-9f); return fabsf(d)-q[3]; }
  }
  return INF;
}
static float disp(const float*P,float X,float Y,float Z){
  const float*q=P+17; const float*R=P+5; if(P[2]>0.5f)Z=fabsf(Z); float a=X-P[14],b=Y-P[15],c=Z-P[16],x=R[0]*a+R[1]*b+R[2]*c,y=R[3]*a+R[4]*b+R[5]*c,z=R[6]*a+R[7]*b+R[8]*c;
  int kind=(int)q[0]; 
  if(kind==0){ // 直的皺褶：繞著 y 軸，角度方向的波浪，只在 y0~y1 之間（漸進）：amp n phase y0 y1 pow
    float th=atan2f(z,x),t=(y-q[4])/(q[5]-q[4]); t=clampf(t,0,1); float w=powf(t,q[6]>0?q[6]:1); return -q[1]*w*(cosf(th*q[2]+q[3]+1.7f*sinf(th*2+q[3]))+0.4f*cosf(th*q[2]*1.9f+q[3]*2.3f)); }
  if(kind==1){ // 從一點放射出去的皺褶（腋下、手肘）：amp n phase r0 r1；local xz 平面的角度
    float r=len3(x,y,z),t=(r-q[4])/(q[5]-q[4]); if(t<=0||t>=1)return 0; float w=sinf(t*3.14159f); return -q[1]*w*cosf(atan2f(y,z)*q[2]+q[3]); }
  if(kind==2){ // 一圈一圈的皺褶（袖口、褲管）：amp freq phase y0 y1
    float t=(y-q[4])/(q[5]-q[4]); if(t<=0||t>=1)return 0; float w=sinf(t*3.14159f),th=atan2f(z,x); return -q[1]*w*cosf(y*q[2]+q[3]+1.1f*sinf(th+q[6])+0.6f*sinf(th*2.0f+q[3])); }
  if(kind==3){ // 髮絲：以 y 軸為中心、經線方向的細溝：amp n phase  彎 lat0
    float th=atan2f(z,x),l=len3(x,y,z)+1e-6f,la=acosf(clampf(y/l,-1,1)); float s=sinf(la); return q[1]*(0.5f+0.5f*cosf(th*q[2]+q[3]+q[4]*la+0.8f*sinf(th*3.0f+q[3])))*clampf(s*2.5f-0.2f,0,1); }
  if(kind==4){ // 針織坑條：amp freq（沿 y）
    return q[1]*cosf(y*q[2]+q[3]); }
  return 0;
}
static float evalp(const float*P,int n,float x,float y,float z){
  float st[12]; int sp=0; st[0]=INF;
  for(int i=0;i<n;i++,P+=PF){ int ty=(int)P[0],op=(int)P[1]; float k=P[3];
    if(ty==-1){st[++sp]=INF;continue;} if(ty==-3){st[sp]-=P[17];continue;} if(ty==-4){st[sp]=fabsf(st[sp])-P[17];continue;} if(ty==-5){st[sp]+=disp(P,x,y,z);continue;}
    float d; if(ty==-2){d=st[sp--];}else d=prim(P,x,y,z);
    float a=st[sp]; st[sp]=op==0?smin(a,d,k):op==1?smax(a,-d,k):smax(a,d,k); }
  return st[0];
}
void sdf_points(const float*P,int n,const float*pts,int m,float*out){ for(int i=0;i<m;i++)out[i]=evalp(P,n,pts[i*3],pts[i*3+1],pts[i*3+2]); }
// 先用粗格找表面附近的方塊，再細算
void sdf_grid(const float*P,int n,const float*o,float h,int nx,int ny,int nz,float*out){
  const int B=6; int bx=(nx+B-1)/B,by=(ny+B-1)/B,bz=(nz+B-1)/B; float rad=h*B*0.5f*1.7320508f*1.35f+h*2;
  #pragma omp parallel for schedule(dynamic,2) num_threads(2)
  for(int i=0;i<bx;i++)for(int j=0;j<by;j++)for(int k=0;k<bz;k++){
    float cx=o[0]+(i*B+B*0.5f)*h,cy=o[1]+(j*B+B*0.5f)*h,cz=o[2]+(k*B+B*0.5f)*h,d=evalp(P,n,cx,cy,cz); int far=fabsf(d)>rad*2.2f;
    for(int a=i*B;a<(i+1)*B&&a<nx;a++)for(int b=j*B;b<(j+1)*B&&b<ny;b++)for(int c=k*B;c<(k+1)*B&&c<nz;c++) out[(a*ny+b)*nz+c]=far?d:evalp(P,n,o[0]+a*h,o[1]+b*h,o[2]+c*h); }
}
// 環境遮蔽：沿著法線附近的方向走，看多快撞到東西。scene 是好幾個零件（各有自己的擺放矩陣）
static float hammer(int i){unsigned b=i;b=(b<<16)|(b>>16);b=((b&0x55555555u)<<1)|((b&0xAAAAAAAAu)>>1);b=((b&0x33333333u)<<2)|((b&0xCCCCCCCCu)>>2);b=((b&0x0F0F0F0Fu)<<4)|((b&0xF0F0F0F0u)>>4);b=((b&0x00FF00FFu)<<8)|((b&0xFF00FF00u)>>8);return b*2.3283064365386963e-10f;}
void sdf_ao(const float*P,const int*start,const int*cnt,const float*inv,int np,const float*pts,const float*nor,int m,int rays,float maxd,float*out){
  #pragma omp parallel for schedule(dynamic,64) num_threads(2)
  for(int i=0;i<m;i++){ const float*p=pts+i*3,*nn=nor+i*3; float tx,ty,tz; if(fabsf(nn[1])<0.9f){tx=nn[2];ty=0;tz=-nn[0];}else{tx=0;ty=-nn[2];tz=nn[1];} float l=len3(tx,ty,tz);tx/=l;ty/=l;tz/=l; float bx=nn[1]*tz-nn[2]*ty,by=nn[2]*tx-nn[0]*tz,bz=nn[0]*ty-nn[1]*tx; float occ=0;
    for(int r=0;r<rays;r++){ float u=(r+0.5f)/rays,ph=6.2831853f*hammer(r),ct=sqrtf(1-u*0.96f),s=sqrtf(1-ct*ct),dx=(tx*cosf(ph)+bx*sinf(ph))*s+nn[0]*ct,dy=(ty*cosf(ph)+by*sinf(ph))*s+nn[1]*ct,dz=(tz*cosf(ph)+bz*sinf(ph))*s+nn[2]*ct; float t=0.35f,hit=0;
      for(int k=0;k<18&&t<maxd;k++){ float x=p[0]+dx*t+nn[0]*0.12f,y=p[1]+dy*t+nn[1]*0.12f,z=p[2]+dz*t+nn[2]*0.12f,d=INF; for(int q=0;q<np;q++){ const float*M=inv+q*12; float X=M[0]*x+M[1]*y+M[2]*z+M[3],Y=M[4]*x+M[5]*y+M[6]*z+M[7],Z=M[8]*x+M[9]*y+M[10]*z+M[11]; float e=evalp(P+start[q]*PF,cnt[q],X,Y,Z); if(e<d)d=e; } if(d<0.05f){hit=1.0f-t/maxd;break;} t+=fmaxf(d*0.9f,0.12f); }
      occ+=hit; }
    out[i]=1.0f-occ/rays; }
}

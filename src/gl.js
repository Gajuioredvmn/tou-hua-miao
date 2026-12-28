// ================= 迷你 WebGL：3D 小模型場景 =================
// 世界座標：1 單位 = 1 格。X 往東、Y 往上、Z 往南（地圖往下）。相機永遠從南邊斜上方往北看。
const M4 = {
  persp(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
  },
  lookAt(e, c, u) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2];
    let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx;
    l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
      -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1,
    ]);
  },
  mul(a, b) {
    const o = new Float32Array(16);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      let s = 0; for (let k = 0; k < 4; k++) s += a[i + k * 4] * b[k + j * 4];
      o[i + j * 4] = s;
    }
    return o;
  },
};

const GLSL_HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const NPL = 10, NSL = 3;
const ZERO3 = [0, 0, 0], ONE3 = [1, 1, 1];
// 影子與實體模型沿用相同的花莖、樹枝彎曲量。
const FLEX83 = `
uniform float uTime; uniform float uSway; uniform vec3 uBrush; uniform vec4 uWind85; uniform vec4 uBody84; uniform vec4 uTrail84;
vec3 grass85(vec3 q){
  // 草叢是一次繪製的靜態網格，在頂點著色器中只撥開接觸花喵的葉子。
  if (uSway < 0.0) {
    vec2 axis=uBody84.zw-uBody84.xy;
    vec2 d=q.xz-uBody84.xy;
    d-=axis*clamp(dot(d,axis)/max(0.01,dot(axis,axis)),0.0,1.0);
    float bend=(1.0-smoothstep(0.08,0.60,length(d)))*smoothstep(0.01,0.22,q.y)*uTrail84.w;
    float wake=(1.0-smoothstep(0.2,0.72,length(q.xz-uTrail84.xy)))*uTrail84.z;
    q.xz+=min(0.32,q.y)*bend*d/max(length(d),0.055)+axis*wake*min(0.17,q.y);
    q.y*=1.0-min(0.68,0.45*bend+0.18*wake);
    float wave=sin(uTime*1.98-dot(q.xz,vec2(.82,.38)));
    vec2 wind=uWind85.xy+uWind85.w*vec2(wave,.28*wave);
    q.xz+=min(q.y,.44)*wind*(1.0-.67*bend);
    q.x += q.y * uBrush.z * sin(uTime*2.1 + q.x + q.z);
  }
  return q;
}
uniform vec3 uFlex83;
vec3 flex83(vec3 p) {
  float rise=max(0.0,p.y-uFlex83.z);
  p.xz+=uFlex83.xy*(rise*rise);
  return p;
}`;
const LIT_VS = FLEX83+`
attribute vec3 aPos; attribute vec3 aNor; attribute vec2 aUV;
uniform mat4 uVP; uniform mat4 uSVP; uniform vec3 uShOff;  uniform float uGlassShift; uniform vec3 uOff; uniform float uFat; uniform vec3 uScl;
varying vec3 vPos; varying vec3 vNor; varying vec2 vUV; varying vec3 vSh;
void main() {
  vec3 q = flex83(aPos * uScl) + uOff + aNor * uFat;
  // 風：花草的上半截輕輕搖
  if (uSway > 0.0) q.x += (1.0 - aUV.y) * uSway * (sin(uTime * 1.7 + aPos.x * 0.35 + aPos.z * 1.3) + 0.45 * sin(uTime * 4.1 + aPos.z * 2.7));
  q=grass85(q);
  vPos = q; vNor = aNor; vUV = aUV + vec2(uGlassShift,0.0); gl_Position = uVP * vec4(q, 1.0);
  vec4 sp = uSVP * vec4(q + aNor * 0.05 + uShOff, 1.0); vSh = sp.xyz * 0.5 + 0.5;
}`;
// 月光／陽光的影子圖：深度塞進 RGBA
const SHD_VS = FLEX83+`
attribute vec3 aPos; attribute vec3 aNor; attribute vec2 aUV; uniform mat4 uVP; uniform vec3 uOff; varying vec2 vUV;
void main() { vUV = aUV; vec4 p = uVP * vec4(grass85(flex83(aPos)+uOff),1.0); gl_Position = p; }`;
const SHD_FS = `precision highp float;
uniform sampler2D uTex; varying vec2 vUV;
void main() { if (texture2D(uTex, vUV).a < 0.5) discard;
  vec4 e = fract(min(gl_FragCoord.z, 0.9999) * vec4(1.0, 255.0, 65025.0, 16581375.0)); e -= e.yzww * vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0); gl_FragColor = e; }`;
const LIT_FS = GLSL_HEAD + `
#define NP ${NPL}
#define NS ${NSL}
uniform sampler2D uTex;
uniform vec3 uAmb; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uSkyCol;
uniform vec4 uPL[NP]; uniform vec3 uPLc[NP];
uniform vec4 uSL[NS]; uniform vec4 uSLd[NS]; uniform vec3 uSLc[NS];
uniform vec3 uFogCol; uniform vec2 uFog; uniform vec3 uCam;
uniform float uAlphaTest; uniform float uUnlit; uniform vec4 uTint; uniform vec3 uMinLight; uniform float uAlpha; uniform float uToon;
varying vec3 vPos; varying vec3 vNor; varying vec2 vUV; varying vec3 vSh;
uniform sampler2D uShadow; uniform float uShOn; uniform float uShPx; uniform float uTime; uniform float uCloud; uniform float uWindow; uniform float uWet; uniform vec4 uMist; uniform float uAO; uniform vec4 uRim; uniform vec2 uRimPx;
uniform vec4 uRipples84[5]; uniform float uPane84; uniform vec4 uWindow85;
uniform vec4 uReveal; uniform vec2 uHorizon; uniform vec4 uPuddle; uniform vec3 uPoolBasis;
uniform sampler2D uTorchMap; uniform mat4 uTorchVP; uniform float uTorchOn;
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 1.7); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
float dep(vec2 u) { return dot(texture2D(uShadow, u), vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0)); }
float shadow() {
  if (uShOn < 0.5 || vSh.x < 0.01 || vSh.y < 0.01 || vSh.x > 0.99 || vSh.y > 0.99) return 1.0;
  vec2 t = vSh.xy / uShPx - 0.5, f = fract(t), b = (floor(t) + 0.5) * uShPx; float z = vSh.z - 0.0022, s = 0.0;
  float a0 = step(z, dep(b)), a1 = step(z, dep(b + vec2(uShPx, 0.0))), a2 = step(z, dep(b + vec2(0.0, uShPx))), a3 = step(z, dep(b + uShPx));
  s = mix(mix(a0, a1, f.x), mix(a2, a3, f.x), f.y);
  s += step(z, dep(vSh.xy + uShPx * vec2(-1.6, 0.7))) + step(z, dep(vSh.xy + uShPx * vec2(1.7, -0.8))) + step(z, dep(vSh.xy + uShPx * vec2(0.8, 1.8))) + step(z, dep(vSh.xy + uShPx * vec2(-0.7, -1.7)));
  return s / 5.0;
}
// 手電筒有自己的透視深度圖，不能沿用月光的正交投影。
float torchShadow(vec3 n) {
  vec4 p=uTorchVP*vec4(vPos+0.018*n,1.0);
  if (p.w<0.11) return 1.0;
  vec3 q=p.xyz/p.w*0.5+0.5;
  if (min(q.x,q.y)<0.003 || max(q.x,q.y)>0.997) return 1.0;
  float visible=0.0;
  for(int i=0;i<2;i++) for(int j=0;j<2;j++) {
    vec2 uv=q.xy+(vec2(float(i),float(j))-0.5)/384.0;
    float depth=dot(texture2D(uTorchMap,uv), vec4(1.0,1.0/255.0,1.0/65025.0,1.0/16581375.0));
    visible+=step(q.z-0.0013,depth);
  }
  return 0.1+0.225*visible;
}
// 地面反射射線與貓的立牌求交。水紋同時改變倒影和點光源的高光。
vec4 puddle() {
  vec2 q=vUV*2.0-1.0;
  float rim=length(q)+0.15*vn(vPos.xz*6.3)+0.06*sin(13.0*q.x+q.y*7.0);
  float mask=1.0-smoothstep(0.86,0.97,rim);
  vec2 wave=vec2(vn(vPos.xz*vec2(8.0,24.0)+uTime*2.2),vn(vPos.zx*vec2(31.0,9.0)-uTime*2.8))-0.5;
  float glint=0.0;
  for(int i=0;i<5;i++){
    vec4 hit=uRipples84[i];
    if(hit.w>0.0){
      vec2 delta=vPos.xz-hit.xy;
      float dist=length(delta);
      float offset=dist-0.48*hit.z;
      float amp=hit.w*(1.0-hit.z)*smoothstep(0.0,0.08,hit.z);
      float front=1.0-smoothstep(0.008,0.038,abs(offset));
      float back=1.0-smoothstep(0.01,0.033,abs(offset+0.079));
      wave+=delta/max(0.025,dist)*amp*(front-0.60*back);
      glint+=amp*(0.65*front+0.27*back);
    }
  }
  vec3 ray=reflect(normalize(vPos-uCam), normalize(vec3(0.06*wave.x,1.0,0.13*wave.y)));
  vec3 col=mix(vec3(0.071,0.104,0.205),vec3(0.44,0.56,0.83),0.24+0.56*max(0.0,ray.y));
  float stripe=sin(5.0*vPos.z+wave.y*5.0)*0.04;
  col+=stripe+0.08*(1.0-smoothstep(0.0,0.045,abs(rim-0.84)));
  for (int i=0;i<NP;i++) {
    vec3 d=uPL[i].xyz-vPos;
    float alignment=max(0.0,dot(normalize(d),ray));
    col+=uPLc[i]*pow(alignment,38.0)*0.92;
  }
  vec2 normal=vec2(-uPoolBasis.y,uPoolBasis.x);
  float angle=dot(ray.xz,normal);
  if (abs(angle)>0.01) {
    float k=dot(uPuddle.xy-vPos.xz,normal)/angle;
    vec3 hit=vPos+k*ray;
    vec2 uv=vec2(0.5+dot(hit.xz-uPuddle.xy,uPoolBasis.xy)/uPuddle.z,1.0-(hit.y-uPoolBasis.z)/uPuddle.w);
    if(k>0.0 && min(uv.x,uv.y)>0.0 && max(uv.x,uv.y)<1.0) {
      vec4 sprite=texture2D(uTex,uv);
      if(uPane84>2.5) {
        float fade86=smoothstep(0.0,0.3,uv.y)*mask*uAlpha;
        return vec4(sprite.rgb*vec3(0.43,0.52,0.71)+vec3(0.018,0.037,0.065),sprite.a*fade86*0.65);
      }
      col=mix(col,sprite.rgb*vec3(0.57,0.62,0.77),0.86*sprite.a);
    }
  }
  if(uPane84>2.5)return vec4(0.0);
  float edge86=smoothstep(0.60,0.93,rim);
  float sky86=pow(1.0-clamp(dot(normalize(uCam-vPos),vec3(0.,1.,0.)),0.0,1.0),3.0);
  col+=vec3(0.17,0.29,0.46)*(sky86+0.24*edge86);
  col+=vec3(0.48,0.67,0.95)*glint;
  return vec4(col,mask*0.72);
}
void main() {
  if (uPuddle.w>0.0) { gl_FragColor=puddle(); return; }
  if (uPuddle.w<0.0) {
    vec3 ray=vPos-uCam;
    float depth=(vPos.z-uPuddle.y)/max(0.01,ray.z);
    vec2 hit=vPos.xy+depth*ray.xy;
    vec2 uv=vec2(0.5+(hit.x-uPuddle.x)/uPuddle.z,1.0+(hit.y-uPoolBasis.z)/uPuddle.w);
    if(min(uv.x,uv.y)<0.0 || max(uv.x,uv.y)>1.0)discard;
    vec4 actor=texture2D(uTex,uv);
    gl_FragColor=vec4(actor.rgb*vec3(0.74,0.88,0.99)+0.09,actor.a*uAlpha);
    return;
  }
  vec4 tex = texture2D(uTex, vUV) * uTint;
  if(uPane84>0.0) {
    float angle=abs(normalize(uCam-vPos).z);
    float grazing=pow(1.0-angle,3.0);
    if(uPane84<1.5) {
      vec2 edge=min(vUV,1.0-vUV);
      float bevel=1.0-smoothstep(0.004,0.018,min(edge.x,edge.y));
      float sheen=smoothstep(0.55,1.0,sin(4.71*vPos.x-1.94*vPos.y+uCam.x*0.22));
      tex=vec4(mix(vec3(0.58,0.79,0.88),vec3(1.0,0.98,0.87),bevel+0.19*sheen),
        0.065+0.24*grazing+0.073*sheen+0.38*bevel);
    }else{
      tex.a*=0.64+0.74*grazing+0.31*vUV.y;
    }
  }
  if (uReveal.w>0.0) {
    vec3 view=uCam-uReveal.xyz;
    float t=clamp(dot(vPos-uReveal.xyz,view)/max(0.01,dot(view,view)),0.0,1.0);
    float dist=distance(vPos,uReveal.xyz+view*t);
    float radius=uReveal.w*(1.0-t);
    tex.a*=mix(1.0,smoothstep(radius*0.71,radius*1.9+0.001,dist),smoothstep(0.025,0.23,t*length(view)));
  }
  tex.a *= uAlpha;
  if (tex.a < uAlphaTest) discard;
  vec3 n = normalize(vNor);
  float sky = n.y * 0.5 + 0.5;
  vec3 light = uAmb + uSkyCol * sky * 1.0;
  // 雲影慢慢飄過去
  float cloud = uCloud > 0.0 ? mix(1.0, smoothstep(0.28, 0.62, vn(vPos.xz * 0.13 + vec2(uTime * 0.045, uTime * 0.02))), uCloud) : 1.0;
  float sh = uUnlit > 0.99 ? 1.0 : shadow() * cloud;
  light += uSunCol * max(dot(n, uSunDir), uRim.a * 0.45) * sh;
  // 牆腳、角落自然暗一點
  light *= mix(1.0, smoothstep(-0.25, 0.75, vPos.y) * 0.5 + 0.5, uAO * (1.0 - abs(n.y)));
  vec3 pts = vec3(0.0); vec3 spec = vec3(0.0);
  vec3 ev = normalize(uCam - vPos); float wetN = 0.0; vec3 wn = n;
  if (uWet > 0.0 && n.y > 0.9) { wetN = uWet * smoothstep(0.3, 0.75, vn(vPos.xz * 0.9) * 0.6 + vn(vPos.xz * 3.1) * 0.4); wn = normalize(n + vec3(vn(vPos.xz * 9.0 + uTime * 1.3) - 0.5, 0.0, vn(vPos.zx * 9.0 - uTime) - 0.5) * 0.16); }
  for (int i = 0; i < NP; i++) {
    vec3 d = uPL[i].xyz - vPos; float dist = length(d) + 0.0001;
    float att = clamp(1.0 - dist / uPL[i].w, 0.0, 1.0); att *= att;
    pts += uPLc[i] * att * (0.35 + 0.65 * max(dot(n, d / dist), 0.0));
    if (wetN > 0.0) spec += uPLc[i] * sqrt(att) * pow(max(dot(wn, normalize(d / dist + ev)), 0.0), 60.0);
  }
  for (int i = 0; i < NS; i++) {
    vec3 d = uSL[i].xyz - vPos; float dist = length(d) + 0.0001; vec3 l = d / dist;
    float c = dot(-l, uSLd[i].xyz);
    float cone = smoothstep(uSLd[i].w, uSLd[i].w + 0.12, c);
    float att = clamp(1.0 - dist / uSL[i].w, 0.0, 1.0);
    if (i==0 && uTorchOn>0.5 && cone*att>0.001) cone*=torchShadow(n);
    pts += uSLc[i] * cone * att * (0.4 + 0.6 * max(dot(n, l), 0.0));
  }
  // 卡通一點：光池邊緣做出柔和的階層
  float pl = max(max(pts.r, pts.g), pts.b);
  float band = pl > 0.001 ? (floor(pl * 3.0 + 0.6) / 3.0) / pl : 0.0;
  pts *= mix(1.0, clamp(band, 0.0, 1.6), uToon);
  light = max(light + pts, uMinLight);
  vec3 col = mix(tex.rgb * light, tex.rgb, uUnlit);
  if (wetN > 0.0) col = col * (1.0 - 0.3 * wetN) + (spec * 1.6 + uSunCol * 0.16 * sh) * wetN;
  // 店門窗格在地板上的投影。斜照方向和光色隨早晚移動，桌椅和人物仍能遮光。
  if (uWindow85.x>0.0 && n.y>0.94 && abs(vPos.y)<.04) {
    float d=16.2-vPos.z;
    float x=vPos.x+d*uWindow;
    float pane=min(abs(x-2.6),abs(x-10.4));
    float k=(1.0-smoothstep(1.27,1.55,pane))*smoothstep(.37,1.32,d)
           *(1.0-smoothstep(.77,1.0,d/uWindow85.y));
    // 窗格遮住陽光，遠離玻璃時影子的半影更寬。
    float pen=.029+.019*max(0.0,d);
    k*=smoothstep(.029,.048+pen,pane)*smoothstep(.04,.064+pen,abs(d-uWindow85.y*.49));
    if(k>.002) {
      vec2 sway=vec2(.29*sin(uTime*1.7+d*.62),.19*cos(uTime*1.4+x*.4));
      float leaves=vn(vPos.xz*3.15+sway);
      if(uWindow85.w>.5){
        float branch=vn(vPos.xz*vec2(.93,1.21)+sway*.33);
        leaves=leaves*.64+branch*.70-.13;
      }
      float scatter=.39+.93*smoothstep(.25,.66,leaves);
      vec3 sun=mix(vec3(1.0,.83,.52),vec3(1.0,.48,.19),uWindow85.z);
      col+=(tex.rgb*.31+.059)*sun*k*scatter*(.13+.87*sh)*uWindow85.x;
    }
  }
  // 月光勾邊：朝月亮那一側的輪廓亮起來
  if (uRim.a > 0.0) { float e = tex.a - texture2D(uTex, vUV + uRimPx).a * uTint.a * uAlpha; col += uRim.rgb * clamp(e, 0.0, 1.0) * (0.25 + 0.75 * sh) * (1.0 - uUnlit); }
  // 貼著地面的薄霧
  if (uMist.a > 0.0) { float mk = exp(-max(vPos.y, 0.0) * 1.9) * smoothstep(0.35, 0.85, vn(vPos.xz * vec2(0.32, 0.5) + vec2(uTime * 0.09, 0.0)) * 0.65 + vn(vPos.xz * 1.1 - vec2(uTime * 0.06, 0.0)) * 0.35); col = mix(col, uMist.rgb, mk * uMist.a * (1.0 - uUnlit)); }
  float f = clamp((length(vPos - uCam) - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0);
  if (vPos.y>2.76 && uUnlit>0.68) {
    float farK=smoothstep(5.0,14.0,length(vPos-uCam))*(1.0-smoothstep(3.0,8.0,vPos.y));
    col+=farK*(vec3(0.17,0.052,0.048)*uHorizon.x+vec3(0.43,0.26,0.23)*uHorizon.y);
  }
  gl_FragColor = vec4(mix(col, uFogCol, f * f), tex.a);
}`;
const COL_VS = `
attribute vec3 aPos; attribute vec4 aCol; attribute vec2 aUV;
uniform mat4 uVP; varying vec4 vCol; varying vec2 vUV;
void main() { vCol = aCol; vUV = aUV; gl_Position = uVP * vec4(aPos, 1.0); }`;
const COL_FS = GLSL_HEAD + `
uniform sampler2D uTex; varying vec4 vCol; varying vec2 vUV;
void main() { gl_FragColor = texture2D(uTex, vUV) * vCol; }`;
// 後製
const PP_VS = `
attribute vec2 aPos; varying vec2 vUV;
void main() { vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
const DOWN_FS = GLSL_HEAD + `
uniform sampler2D uTex; uniform vec2 uPx; uniform float uThresh; uniform float uKnee; varying vec2 vUV;
void main() {
  vec3 c = texture2D(uTex, vUV + uPx * vec2(-1.0, -1.0)).rgb + texture2D(uTex, vUV + uPx * vec2(1.0, -1.0)).rgb
         + texture2D(uTex, vUV + uPx * vec2(-1.0, 1.0)).rgb + texture2D(uTex, vUV + uPx * vec2(1.0, 1.0)).rgb;
  c *= 0.25;
  if (uThresh > 0.0) { float b = max(max(c.r, c.g), c.b); float k = smoothstep(uThresh - uKnee, uThresh + uKnee, b); c *= k; }
  gl_FragColor = vec4(c, 1.0);
}`;
const BLUR_FS = GLSL_HEAD + `
uniform sampler2D uTex; uniform vec2 uDir; varying vec2 vUV;
void main() {
  vec3 c = texture2D(uTex, vUV).rgb * 0.2270270270;
  c += (texture2D(uTex, vUV + uDir * 1.3846153846).rgb + texture2D(uTex, vUV - uDir * 1.3846153846).rgb) * 0.3162162162;
  c += (texture2D(uTex, vUV + uDir * 3.2307692308).rgb + texture2D(uTex, vUV - uDir * 3.2307692308).rgb) * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}`;
const COMP_FS = GLSL_HEAD + `
uniform sampler2D uScene; uniform sampler2D uBloom; uniform sampler2D uBlur;
varying vec2 vUV;
uniform highp sampler2D uDepth;
uniform vec4 uLens; // 投影矩陣的 z 係數、對焦距離、鏡頭目標距離
uniform vec2 uRadius;
uniform vec3 uAir; uniform vec4 uLens84;
uniform vec4 uBeamA[2]; uniform vec4 uBeamB[2]; uniform float uFocus83;
// 以視線和光柱中心線的最近點估算散射，場景的實際深度會截短光路。
float shaft83(vec3 ray,float depth,vec4 a,vec4 b){
  vec3 axis=b.xyz-a.xyz;
  float inv=1.0/dot(ray,ray);
  vec3 lateral=axis-ray*(dot(ray,axis)*inv);
  float t=clamp(-dot(a.xyz,lateral)/max(0.015,dot(lateral,lateral)),0.0,1.0);
  vec3 p=a.xyz+axis*t;
  float along=dot(ray,p)*inv;
  float w=abs(b.w)*mix(0.16,1.0,t);
  float r=length(p-ray*along)/w;
  float clip=smoothstep(-w,w,depth-along)*smoothstep(0.0,1.0,along);
  if(b.w<0.0) {
    vec3 offset=(p-ray*along)/w;
    float bands=sin(dot(offset,vec3(14.,4.,11.))+uLens84.w*0.74)
               +sin(dot(offset,vec3(24.,6.,19.))-uLens84.w);
    clip*=0.26+0.74*smoothstep(-0.8,1.26,bands);
  }
  return a.w*(1.0-smoothstep(0.05,1.0,r))*clip*(1.0-0.77*t);
}
float viewDepth(vec2 uv) {
  return uLens.y / (texture2D(uDepth, uv).r * 2.0 - 1.0 + uLens.x);
}
// 只在高畫質室內取樣六角光圈，依深度排除前景，避免店貓外緣染上玻璃反光。
vec3 lens84(float z,float m,vec3 base) {
  vec3 sum=base;
  float weight=1.0;
  for(int i=0;i<6;i++){
    float a=1.0472*float(i);
    vec2 uv=vUV+vec2(cos(a),sin(a))*uLens84.xy*(1.5+6.0*m);
    vec3 col=texture2D(uScene,uv).rgb;
    float k=(1.0-smoothstep(0.34,1.45,abs(z-viewDepth(uv))))
            *(1.0+smoothstep(0.60,1.0,max(col.r,max(col.g,col.b))));
    sum+=k*col;
    weight+=k;
  }
  return sum/weight;
}
// 一對相反的視線一起估算遮蔽。同一個斜面上的斜率會抵銷，遠離接觸點的深度跳變也不留黑框。
float cavity(float z, vec2 offset, float radius) {
  vec2 delta = z - vec2(viewDepth(vUV+offset), viewDepth(vUV-offset));
  vec2 slope = delta * inversesqrt(delta * delta + radius * radius);
  float reach = 1.0 - smoothstep(0.22, 0.78, max(abs(delta.x), abs(delta.y)));
  return max(0.0, slope.x + slope.y - 0.09) * reach;
}
uniform float uBloomK; uniform vec2 uTilt; uniform float uVig; uniform vec3 uGrade; uniform float uSat; uniform vec2 uAspect; uniform float uFilm; uniform float uExp; uniform vec4 uPulse;
void main() {
  vec3 s = texture2D(uScene, vUV).rgb;
  vec3 bl = texture2D(uBlur, vUV).rgb;
  float y = vUV.y;
  float light83=0.0,tree84=0.0;
  float m = 1.0 - smoothstep(uTilt.x - 0.22, uTilt.x, y) + smoothstep(uTilt.y, uTilt.y + 0.18, y);
  if (uLens.z > 0.0) {
    float z = viewDepth(vUV);
    vec2 span = uRadius / max(z, 1.0);
    float occ = cavity(z, span * vec2(0.055, 0.0), 0.055) + cavity(z, span * vec2(0.0, 0.055), 0.055)
              + cavity(z, span * vec2(0.104, 0.104), 0.147) + cavity(z, span * vec2(0.104, -0.104), 0.147);
    if(uFocus83>0.0){
      float fine=cavity(z,span*vec2(0.024,0.024),0.033)+cavity(z,span*vec2(-0.024,0.024),0.033);
      occ+=0.39*fine;
      vec3 ray=vec3((vUV-0.5)/uRadius,-1.0);
      for(int j=0;j<2;j++)if(uBeamA[j].w>0.0){
        float v=shaft83(ray,z,uBeamA[j],uBeamB[j]);
        if(uBeamB[j].w<0.0)tree84+=v;else light83+=v;
      }
    }
    s *= 1.0 - vec3(0.93, 0.87, 0.76) * min(0.42, 0.153 * occ);
    // 依照世界距離對焦，保留主角附近的花和移動路線。高處遠景泛出一點空氣色。
    float d = z - uLens.z;
    float farBlur = smoothstep(1.55, 6.2, d);
    float nearBlur = smoothstep(1.6, 4.5, -d);
    m = (0.33+0.085*uFocus83)*farBlur+(0.48+0.07*uFocus83)*nearBlur;
    if (uFocus83>1.5) m+=0.20*smoothstep(0.8,3.9,abs(d));
    if(uFocus83>0.0 && uLens84.z>0.5 && abs(d)>0.95){
      m+=0.16*smoothstep(0.95,3.9,abs(d));
      bl=mix(bl,lens84(z,m,s),0.65);
    }
    float haze = smoothstep(0.45, 7.0, z - uLens.w);
    s = mix(s, uAir, haze * 0.34);
    bl = mix(bl, uAir, haze * 0.34);
  }
  vec3 c = mix(s, bl, clamp(m, 0.0, 1.0));
  c += texture2D(uBloom, vUV).rgb * uBloomK + vec3(1.0,0.73,0.43)*light83+vec3(0.42,0.67,1.0)*tree84;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, uSat) * uGrade;
  // 電影感：亮部柔和收住、暗部偏冷、亮部偏暖
  if (uFilm > 0.0) {
    vec3 f = c * uExp; f = clamp((f * (2.51 * f + 0.06)) / (f * (2.2 * f + 0.62) + 0.12), 0.0, 1.0);
    float k = smoothstep(0.05, 0.75, dot(f, vec3(0.299, 0.587, 0.114)));
    f = f * mix(vec3(0.94, 0.99, 1.08), vec3(1.05, 1.0, 0.94), k) + vec3(0.006, 0.01, 0.024) * (1.0 - k);
    c = mix(c, f, uFilm);
  }
  c = mix(c, vec3(dot(c, vec3(0.333))) * vec3(1.05, 0.98, 1.1) + uPulse.rgb, uPulse.a);
  vec2 q = (vUV - 0.5) * uAspect;
  c *= 1.0 - uVig * smoothstep(0.35, 1.05, length(q));
  gl_FragColor = vec4(c, 1.0);
}`;

// 動態網格沿用同一個緩衝。失去 WebGL 後舊的控制代碼已失效，留給 upload 重建。
function meshDirty(m) {
  m.bounds82 = m.sight86 = null;
  m.dynamic86 = true;
  if (!GL3.ok || !m.buf || m.gen !== GL3.gen) return;
  const gl = GL3.gl;
  gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data);
}

const GL3 = {
  q: 1, qPr: 1, ok: false, gl: null, cv: null, gen: 1, aa: false, maxTex: 2048, cssW: 1, cssH: 1, pr: 1, pitch: 0.9,
  // 自動降級仍保留主光源、雨水與遠景色。手動省電、舊版低畫質沿用最小配置。
  get sceneLight86() { return !!this.q || R3.qMode==='auto'; },
  get frugal83() { return this.q===0 || R3.qMode==='balanced' || R3.qMode==='auto' && R3.qLow>0; },
  init(canvas) {
    try {
      const at = { antialias: true, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }, g2 = canvas.getContext('webgl2', at);
      const gl = g2 || canvas.getContext('webgl', at) || canvas.getContext('experimental-webgl', { antialias: true, alpha: false });
      if (!gl) return false; this.gl2 = !!g2;   // 新版的 WebGL：立體角色可以直接畫在同一張顯示卡裡
      this.gl = gl; this.cv = canvas;
      canvas.addEventListener('webglcontextlost', e => {
        e.preventDefault();
        this.ok = false;
        if (R3.on) R3.lost86();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        if (!R3.on) return;
        try { this.setup(); } catch (error) { console.error(error); this.ok=false; }
        R3.restore86(this.ok);
      });
      return this.setup();
    } catch (e) { console.error(e); return false; }
  },
  setup() {
    const gl = this.gl;
    this.gen++; this.anis = undefined;
    this.shF=this.torchF=null;
    this.shOn=this.torchOn=this.flex83=this.inPuddle82=false;
    this.lastReveal82=null;this.revealing82=false;
    this.texMap = new WeakMap();
    this.lit = this.program(LIT_VS, LIT_FS, ['aPos', 'aNor', 'aUV']);
    this.col = this.program(COL_VS, COL_FS, ['aPos', 'aCol', 'aUV']);
    if (!this.lit || !this.col) return false;
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    this.shd = hp && hp.precision > 0 ? this.program(SHD_VS, SHD_FS, ['aPos', 'aNor', 'aUV']) : null; this.shF = null;
    this.ppDown = this.program(PP_VS, DOWN_FS, ['aPos']);
    this.ppBlur = this.program(PP_VS, BLUR_FS, ['aPos']);
    this.ppComp = this.program(PP_VS, COMP_FS, ['aPos']);
    this.white = makeCanvas(2, 2); { const g = this.white.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2); }
    this.dynBuf = gl.createBuffer(); this.colBuf = gl.createBuffer();
    this.quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    this.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
    const attr = gl.getContextAttributes();
    // 僅用來選擇角色貼圖的取樣方式，不儲存或傳出繪圖裝置資訊。
    this.software86 = false;
    try {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      this.software86 = !!info && /SwiftShader/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    } catch (_) { /* 隱私設定可能封鎖這項擴充，沿用標準 WebGL。 */ }
    this.aa = !!(attr && attr.antialias) && (gl.getParameter(gl.SAMPLES) || 0) > 1;
    this.fbos = null; this.post = !!(this.ppDown && this.ppBlur && this.ppComp);
    this.ok = true;
    return true;
  },
  program(vs, fs, attrs) {
    const gl = this.gl;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f);
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); return null; }
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); const name = info.name.replace('[0]', ''); u[name] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  },
  // 貼圖：canvas 第一次用到時上傳；canvas.__dirty = true 時重傳
  tex(canvas) {
    const gl = this.gl;
    if(canvas.__lw)Air84.touched.set(canvas,Air84.tick);
    let e = this.texMap.get(canvas);
    if (e && !canvas.__dirty) return e;
    if (!e) { e = gl.createTexture(); this.texMap.set(canvas, e); }
    gl.bindTexture(gl.TEXTURE_2D, e);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    const pow2 = (canvas.width & (canvas.width - 1)) === 0 && (canvas.height & (canvas.height - 1)) === 0;
    const filt = canvas.__pixel ? gl.NEAREST : gl.LINEAR;
    if (canvas.__mip && pow2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
    const wrap = canvas.__repeat && pow2 ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    if (canvas.__aniso) { const x = this.anis === undefined ? (this.anis = gl.getExtension('EXT_texture_filter_anisotropic')) : this.anis; if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }   // 貼著地面看也清楚
    canvas.__dirty = false;
    return e;
  },
  resize(cssW, cssH, dpr) {
    this.cssW = cssW; this.cssH = cssH;
    // 像素預算：太大的螢幕降一點解析度，手機才跑得動
    const ultra = R3.qMode === 'ultra';
    let pr = ultra ? clamp(dpr || 1, 1.25, 2.5) : Math.min(dpr || 1, R3.qMode === 'eco' ? 1.5 : 2);
    const budget = ultra ? 3.6e6 : !this.q ? 1.55e6 : this.frugal83 ? 2.0e6 : 2.4e6;
    if (cssW * cssH * pr * pr > budget) pr = Math.sqrt(budget / (cssW * cssH));
    this.pr = Math.min(this.maxTex/Math.max(cssW,cssH), Math.max(Math.min(0.75,pr),pr*(this.qPr||1)));
    const width=Math.max(1,Math.round(cssW*this.pr)),height=Math.max(1,Math.round(cssH*this.pr));
    if(this.cv.width!==width || this.cv.height!==height) {
      this.releasePost();
      this.cv.width=width;this.cv.height=height;
    }
    this.cv.style.width = cssW + 'px'; this.cv.style.height = cssH + 'px';
    this.aspect = cssW / cssH;
  },
  // 相機：看著 target，從南邊上方往下看
  camera(tx, ty, tz, dist, pitch, fov, near) {
    const e = [tx, ty + Math.sin(pitch) * dist, tz + Math.cos(pitch) * dist];
    this.camPos = e; this.fov = fov; this.pitch = pitch; this.target = [tx, ty, tz]; this.dist = dist;
    this.V = M4.lookAt(e, [tx, ty, tz], [0, 1, 0]);
    this.P = M4.persp(fov, this.aspect, near || Math.max(0.5, dist * 0.2), dist * 3 + 40);
    this.VP = M4.mul(this.P, this.V);
  },
  // 世界座標 → 螢幕（CSS 像素）
  project(x, y, z) {
    const m = this.VP;
    const cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15]; if (cw < 0.03) return [-9e3, -9e3, cw];   // 在鏡頭後面：看不到
    return [(cx / cw * 0.5 + 0.5) * this.cssW, (1 - (cy / cw * 0.5 + 0.5)) * this.cssH, cw];
  },
  // 一個 frame。env = {clear, amb, sky, sunDir, sunCol, fogCol, fog, toon, points:[{x,y,z,r,c}], spots:[{x,y,z,r,dx,dy,dz,cos,c}]}
  begin(env, post) {
    const gl = this.gl;
    this.useDepth = !!(this.gl2 && this.sceneLight86 && this.post && post && this.ensurePost() && this.fbos.depth);
    const fb = this.fbos;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.useDepth ? (fb.ms || fb).f : null);
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    const c = env.clear; gl.clearColor(c[0], c[1], c[2], 1);
    gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const L = this.lit; gl.useProgram(L.p);
    gl.uniformMatrix4fv(L.u.uVP, false, this.VP);
    gl.uniform3fv(L.u.uAmb, env.amb); gl.uniform3fv(L.u.uSkyCol, env.sky || [0, 0, 0]);
    gl.uniform3fv(L.u.uSunDir, env.sunDir); gl.uniform3fv(L.u.uSunCol, env.sunCol);
    gl.uniform3fv(L.u.uFogCol, env.fogCol || c); gl.uniform2fv(L.u.uFog, env.fog || [500, 600]); gl.uniform3fv(L.u.uCam, this.camPos);
    gl.uniform1f(L.u.uToon, env.toon || 0);
    const P = (env.points || []).slice(0, NPL), S = (env.spots || []).slice(0, NSL);
    const pl = new Float32Array(NPL * 4), plc = new Float32Array(NPL * 3);
    for (let i = 0; i < NPL; i++) { const p = P[i]; if (p) { pl.set([p.x, p.y, p.z, p.r], i * 4); plc.set(p.c, i * 3); } else pl[i * 4 + 3] = 0.001; }
    gl.uniform4fv(L.u.uPL, pl); gl.uniform3fv(L.u.uPLc, plc);
    const sl = new Float32Array(NSL * 4), sld = new Float32Array(NSL * 4), slc = new Float32Array(NSL * 3);
    for (let i = 0; i < NSL; i++) { const s = S[i]; if (s) { sl.set([s.x, s.y, s.z, s.r], i * 4); sld.set([s.dx, s.dy, s.dz, s.cos], i * 4); slc.set(s.c, i * 3); } else { sl[i * 4 + 3] = 0.001; sld[i * 4 + 3] = 2; } }
    gl.uniform4fv(L.u.uSL, sl); gl.uniform4fv(L.u.uSLd, sld); gl.uniform3fv(L.u.uSLc, slc);
    gl.uniform1i(L.u.uTex, 0);
    gl.uniform1i(L.u.uShadow, 3); gl.uniform1f(L.u.uShOn, this.shOn ? 1 : 0); gl.uniform1f(L.u.uTime, env.time || 0);
    gl.uniform1f(L.u.uShPx, this.shF ? 1 / this.shF.n : 1); gl.uniformMatrix4fv(L.u.uSVP, false, this.SVP || this.VP);
    gl.uniform2fv(L.u.uHorizon,env.horizon || [0,0]);
    const torch = this.shOn && this.torchOn && env.spots && env.spots[0]?.torch;
    gl.uniform1f(L.u.uTorchOn,torch?1:0);
    gl.uniformMatrix4fv(L.u.uTorchVP,false,torch?this.torchVP:this.VP);
    gl.uniform1i(L.u.uTorchMap,2);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,torch?this.torchF.t:this.tex(this.white));
    gl.uniform3fv(L.u.uBrush, env.brush || ZERO3);
    gl.uniform4fv(L.u.uWind85,env.wind85 || [0,0,0,0]);
    gl.uniform4fv(L.u.uWindow85,this.sceneLight86 && env.window85 || [0,1,0,0]);
    gl.uniform4fv(L.u.uBody84,env.body84 || [0,0,0,0]);
    gl.uniform4fv(L.u.uTrail84,env.trail84 || [0,0,0,0]);
    gl.uniform1f(L.u.uWindow, this.sceneLight86 ? env.windowLight || 0 : 0);
    gl.uniform1f(L.u.uCloud, env.cloud || 0); gl.uniform1f(L.u.uWet, !this.sceneLight86 ? 0 : env.wet || 0); gl.uniform4fv(L.u.uMist, env.mist || [0, 0, 0, 0]); gl.uniform1f(L.u.uAO, env.ao || 0);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.shOn ? this.shF.t : this.tex(this.white)); gl.activeTexture(gl.TEXTURE0);
    this.env = env;
  },
  useLit(o) {
    const gl = this.gl, L = this.lit;
    gl.useProgram(L.p);
    // 新的批次開始時才換狀態，不為每個花盆多上傳一次相同的向量。
    const reveal=(o.reveal || (o.blend && !o.keepSolid && !o.sprite)) && this.env?.reveal;
    if (!!reveal!==this.revealing82 || this.lastReveal82!==this.env?.reveal) {
      gl.uniform4fv(L.u.uReveal,reveal || [0,0,0,0]);
      this.revealing82=!!reveal; this.lastReveal82=this.env?.reveal;
    }
    const pane=o.puddle || o.mirror84;
    if (pane || this.inPuddle82) gl.uniform4fv(L.u.uPuddle,pane || [0,0,0,0]);
    if (pane) gl.uniform3fv(L.u.uPoolBasis,o.basis);
    if(o.ripples84)gl.uniform4fv(L.u.uRipples84,o.ripples84);
    if(this.pane84 || o.pane84)gl.uniform1f(L.u.uPane84,o.pane84 || 0);
    this.pane84=!!o.pane84;
    this.inPuddle82=!!pane;
    if(o.flex83 || this.flex83)gl.uniform3fv(L.u.uFlex83,o.flex83 || ZERO3);
    this.flex83=!!o.flex83;
    gl.uniform1f(L.u.uGlassShift, o.glassShift || 0);
    gl.uniform1f(L.u.uAlphaTest, o.alphaTest === undefined ? 0.5 : o.alphaTest);
    gl.uniform1f(L.u.uUnlit, o.unlit || 0);
    gl.uniform4fv(L.u.uTint, o.tint || [1, 1, 1, 1]);
    gl.uniform3fv(L.u.uMinLight, o.minLight || [0, 0, 0]);
    gl.uniform1f(L.u.uAlpha, o.alpha === undefined ? 1 : o.alpha);
    const sp = o.sprite, sd = this.env && this.env.sunDir;
    gl.uniform3fv(L.u.uOff, o.off || ZERO3); gl.uniform3fv(L.u.uScl, o.scl || ONE3); gl.uniform1f(L.u.uFat, 0); gl.uniform1f(L.u.uSway, o.hedge ? -1 : 0); gl.uniform4fv(L.u.uRim, sp && this.env.rim ? this.env.rim : [0, 0, 0, 0]);
    gl.uniform3fv(L.u.uShOff, sp && sd ? [sd[0] * 0.55, sd[1] * 0.55, sd[2] * 0.55] : [0, 0, 0]);
  },
  blend(mode) {
    const gl = this.gl;
    if (!mode) { gl.disable(gl.BLEND); gl.depthMask(true); return; }
    gl.enable(gl.BLEND); gl.depthMask(false);
    if (mode === 'add') gl.blendFunc(gl.SRC_ALPHA, gl.ONE); else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  },
  bindLitAttribs(buf) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
  },
  // 靜態網格：[x,y,z, nx,ny,nz, u,v] 一個頂點 8 個數
  mesh(verts) { return { data: new Float32Array(verts), n: verts.length / 8, buf: null, gen: 0 }; },
  upload(m) {
    const gl = this.gl;
    if (m.gen === this.gen && m.buf) return;
    m.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, m.data, m.dynamic86 ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); m.gen = this.gen;
  },
  drawMesh(m, canvas, o = {}) {
    if (!m || !m.n || (!o.reveal && this.env?.late82?.has(m))) return;
    const gl = this.gl;
    this.upload(m);
    this.useLit(o);
    if (o.blend) this.blend(o.blend);
    if (o.cull) gl.enable(gl.CULL_FACE);
    if (o.a2c && this.aa) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    this.bindLitAttribs(m.buf);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex(canvas || this.white));
    // 立體模型：跟其他角色一樣有深色描邊，晚上稍微亮一點才看得清楚
    if (canvas && canvas.__mdl) {
      const L = this.lit;
      if (!o.blend && this.q !== 0) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.uniform1f(L.u.uFat, o.fat === undefined ? 0.015 : o.fat); gl.uniform1f(L.u.uUnlit, 1); gl.uniform4f(L.u.uTint, 0.05, 0.05, 0.12, 1); gl.drawArrays(gl.TRIANGLES, 0, m.n); gl.cullFace(gl.BACK); gl.disable(gl.CULL_FACE); gl.uniform1f(L.u.uFat, 0); gl.uniform1f(L.u.uUnlit, 0); }
      const k = canvas.__gain || (this.env.rim ? 1.45 : 1.12), t = o.tint || [1, 1, 1, 1]; gl.uniform4f(L.u.uTint, t[0] * k, t[1] * k, t[2] * k, t[3]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, m.n);
    if (o.a2c && this.aa) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    if (o.cull) gl.disable(gl.CULL_FACE);
    if (o.blend) this.blend(null);
  },
  // 只寫深度、不上色：半透明的模型先畫這一次，才不會看到自己裡面的面
  depthOnly(m, canvas, o = {}) { const gl = this.gl; if (!m || !m.n) return; this.upload(m); this.useLit({ off: o.off, scl: o.scl, reveal:o.reveal, flex83:o.flex83, alphaTest: o.reveal?0.96:0.5 }); this.bindLitAttribs(m.buf); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex(canvas || this.white)); gl.colorMask(false, false, false, false); gl.drawArrays(gl.TRIANGLES, 0, m.n); gl.colorMask(true, true, true, true); },
  // 變淡的家具還是留一圈描邊，才看得出那裡有東西
  rimOnly(m, canvas, o = {}, al = 0.6) { const gl = this.gl; if (!m || !m.n || this.q === 0) return; this.useLit({ off: o.off, scl: o.scl, alphaTest: 0, alpha: al }); this.blend('alpha'); this.bindLitAttribs(m.buf); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex(canvas || this.white)); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.uniform1f(this.lit.u.uFat, 0.02); gl.uniform1f(this.lit.u.uUnlit, 1); gl.uniform4f(this.lit.u.uTint, 0.05, 0.05, 0.12, 1); gl.drawArrays(gl.TRIANGLES, 0, m.n); gl.cullFace(gl.BACK); gl.disable(gl.CULL_FACE); gl.uniform1f(this.lit.u.uFat, 0); this.blend(null); },
  // 立牌：list = [{img, v(48 floats), tint, minLight, unlit, alpha}]
  drawSprites(list, o = {}) {
    if (!list.length) return;
    const gl = this.gl, L = this.lit;
    const data = new Float32Array(list.length * 48);
    list.forEach((s, i) => data.set(s.v, i * 48));
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynBuf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    const a2c = this.aa && (!this.useDepth || this.fbos.ms) && o.a2c !== false && !o.blend;
    this.useLit({ alphaTest: o.alphaTest === undefined ? (a2c ? 0.1 : 0.5) : o.alphaTest, sprite: true });
    let lastSw = 0; const rs = this.env.sunDir ? Math.sign(this.env.sunDir[0]) || 1 : 1;
    if (o.blend) this.blend(o.blend);
    if (a2c) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    this.bindLitAttribs(this.dynBuf);
    gl.activeTexture(gl.TEXTURE0);
    let lastTint = null, lastMin = null, lastUnlit = 0, lastAlpha = 1;
    list.forEach((s, i) => {
      const tint = s.tint || null, mn = s.minLight || null, un = s.unlit || 0, al = s.alpha === undefined ? 1 : s.alpha;
      if (tint !== lastTint) { gl.uniform4fv(L.u.uTint, tint || [1, 1, 1, 1]); lastTint = tint; }
      if (mn !== lastMin) { gl.uniform3fv(L.u.uMinLight, mn || [0, 0, 0]); lastMin = mn; }
      if (un !== lastUnlit) { gl.uniform1f(L.u.uUnlit, un); lastUnlit = un; }
      if (al !== lastAlpha) { gl.uniform1f(L.u.uAlpha, al); lastAlpha = al; }
      const sw = s.sway || o.sway || 0; if (sw !== lastSw) { gl.uniform1f(L.u.uSway, sw); lastSw = sw; }
      const fl = s.v[6] > s.v[22] ? -1 : 1; gl.uniform2f(L.u.uRimPx, rs * fl * 2.6 / s.img.width, -2.2 / s.img.height);
      gl.bindTexture(gl.TEXTURE_2D, this.tex(s.img));
      gl.drawArrays(gl.TRIANGLES, i * 6, 6);
    });
    if (a2c) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    if (o.blend) this.blend(null);
  },
  // 彩色三角形（光錐、聲波、影子、光暈）：[x,y,z, r,g,b,a, u,v]
  drawColor(verts, canvas, mode = 'alpha', o = {}) {
    if (!verts.length) return;
    const gl = this.gl, C = this.col;
    gl.useProgram(C.p);
    gl.uniformMatrix4fv(C.u.uVP, false, this.VP); gl.uniform1i(C.u.uTex, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.colBuf); gl.bufferData(gl.ARRAY_BUFFER, verts instanceof Float32Array ? verts : new Float32Array(verts), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 36, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 36, 28);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex(canvas || this.white));
    this.blend(mode);
    if (o.depthTest === false) gl.disable(gl.DEPTH_TEST);
    if (o.offset) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); }
    if (o.depthFunc) gl.depthFunc(gl[o.depthFunc]);
    gl.drawArrays(gl.TRIANGLES, 0, verts.length / 9);
    if (o.depthFunc) gl.depthFunc(gl.LEQUAL);
    if (o.offset) gl.disable(gl.POLYGON_OFFSET_FILL);
    if (o.depthTest === false) gl.enable(gl.DEPTH_TEST);
    this.blend(null);
    gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
  },
  // 透過牆看到的剪影
  drawSilhouettes(list, rgba) {
    if (!list.length) return;
    const gl = this.gl, L = this.lit;
    const data = new Float32Array(list.length * 48);
    list.forEach((s, i) => data.set(s.v, i * 48));
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynBuf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    this.useLit({ alphaTest: 0.5, unlit: 1, tint: [0, 0, 0, 1] });
    this.blend('alpha');
    gl.depthFunc(gl.GREATER);
    this.bindLitAttribs(this.dynBuf);
    gl.activeTexture(gl.TEXTURE0);
    list.forEach((s, i) => {
      gl.uniform4fv(L.u.uTint, s.sil || rgba);
      gl.bindTexture(gl.TEXTURE_2D, this.tex(s.img));
      gl.drawArrays(gl.TRIANGLES, i * 6, 6);
    });
    gl.depthFunc(gl.LEQUAL);
    this.blend(null);
  },
  // ---------- 後製：光暈 + 移軸模糊 + 暗角 ----------
  // ---------- 影子圖 ----------
  bounds82(m) {
    if (m.bounds82) return m.bounds82;
    const a=m.data, q=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
    for(let i=0;i<a.length;i+=8) for(let j=0;j<3;j++) {
      q[j]=Math.min(q[j],a[i+j]); q[j+3]=Math.max(q[j+3],a[i+j]);
    }
    return m.bounds82=q;
  },
  releaseShadow83() {
    for(const key of ['shF','torchF']) {
      const t=this[key];this[key]=null;
      if(!t || t.gen!==this.gen)continue;
      this.gl.deleteFramebuffer(t.f);this.gl.deleteRenderbuffer(t.rb);this.gl.deleteTexture(t.t);
    }
    this.shOn=this.torchOn=false;
  },
  shadowTarget(torch=false, compact=false) {
    if (!this.shd || (!this.q && !compact)) return null;
    const key=torch?'torchF':'shF';
    if (this[key] && this[key].gen===this.gen) return this[key].ok?this[key]:null;
    const gl = this.gl, n = compact ? Math.min(this.maxTex,512) : torch ? 384 : this.maxTex >= 4096 && !this.frugal83 ? 2048 : 1024;
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of ['TEXTURE_MIN_FILTER', 'TEXTURE_MAG_FILTER']) gl.texParameteri(gl.TEXTURE_2D, gl[k], gl.NEAREST);
    for (const k of ['TEXTURE_WRAP_S', 'TEXTURE_WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl[k], gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, n, n);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this[key] = { gen:this.gen, ok,t,f,n,rb };
    return ok ? this[key] : null;
  },
  // meshes = [{mesh,img}]、sprites = 立牌（轉成面向月亮，影子才是完整的輪廓）
  shadowPass(env, meshes, sprites, fixedStage=null) {
    this.torchOn = this.shOn = false;
    const T = env.shadow ? this.shadowTarget(false,!this.q) : null;
    if (!T) return;
    // 快取跟著投影貼圖釋放。換場景、換畫質或還原 WebGL 後都會重建。
    if (fixedStage && T.fixedStage===fixedStage) {
      this.SVP=T.fixedVP; this.shOn=true; return;
    }
    const l0 = env.sunDir, ll = Math.hypot(l0[0], l0[1], l0[2]), L = l0.map(v => v / ll);
    const R = env.shadow;
    const [tx,tz] = fixedStage?.shadowCenter86 || [this.target[0],this.target[2]-R*.12];
    const V0 = M4.lookAt(L, [0, 0, 0], [0, 0, -1]);
    // 對齊到影子圖的格子，鏡頭移動時影子邊緣才不會抖
    const ps = R * 2 / T.n; const uy = env.shUp ? this.target[1] : 0; let ex = V0[0] * tx + V0[4] * uy + V0[8] * tz, ey = V0[1] * tx + V0[5] * uy + V0[9] * tz;
    ex = Math.round(ex / ps) * ps; ey = Math.round(ey / ps) * ps; const ez = V0[2] * tx + V0[6] * uy + V0[10] * tz;
    const D = 30, O = new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / D, 0, -ex / R, -ey / R, ez / D, 1]);
    this.SVP = M4.mul(O, V0);
    this.depthPass82(T, this.SVP, L, meshes, sprites,env);
    T.fixedStage=fixedStage;
    T.fixedVP=fixedStage?this.SVP:null;
    this.shOn = true;
    if (!this.q) return;
    const s=env.spots?.[0];
    if (!s?.torch || Math.hypot(s.x-this.target[0],s.z-this.target[2])>s.r+6) return;
    const tile=this.shadowTarget(true);
    if (!tile) return;
    this.torchVP=M4.mul(M4.persp(2*Math.acos(s.cos)+0.03,1,0.11,s.r),
      M4.lookAt([s.x,s.y,s.z],[s.x+s.dx,s.y+s.dy,s.z+s.dz],[0,1,0]));
    const close = meshes.filter(p=>{
      if (!p.mesh?.n) return false;
      const b=this.bounds82(p.mesh), a=p.o?.off || ZERO3;
      return !(a[0]+b[3]<s.x-s.r || a[0]+b[0]>s.x+s.r || a[2]+b[5]<s.z-s.r || a[2]+b[2]>s.z+s.r);
    });
    const actors=sprites.filter(p=>{
      const dx=(p.v[0]+p.v[16])*0.5-s.x, dz=(p.v[2]+p.v[18])*0.5-s.z;
      return dx*s.dx+dz*s.dz>0.08 && dx*dx+dz*dz<s.r*s.r;
    });
    this.depthPass82(tile,this.torchVP,[-s.dx,0,-s.dz],close,actors,env);
    this.torchOn=true;
  },
  depthPass82(T, vp, L, meshes, sprites,env) {
    const gl=this.gl,S=this.shd;
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.viewport(0, 0, T.n, T.n);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearColor(1, 1, 1, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(S.p); gl.uniformMatrix4fv(S.u.uVP, false, vp); gl.uniform1i(S.u.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    // 擺動草葉的網格與投影套用同一份當幀參數。
    gl.uniform1f(S.u.uTime,env.time||0);
    gl.uniform3fv(S.u.uBrush,env.brush || ZERO3);
    gl.uniform4fv(S.u.uWind85,env.wind85 || [0,0,0,0]);
    gl.uniform4fv(S.u.uBody84,env.body84 || [0,0,0,0]);
    gl.uniform4fv(S.u.uTrail84,env.trail84 || [0,0,0,0]);
    let bent=false,grass=false;
    for (const m of meshes) {
      if (!m.mesh?.n) continue;
      this.upload(m.mesh); this.bindLitAttribs(m.mesh.buf);
      gl.uniform3fv(S.u.uOff, m.o?.off || ZERO3);
      if(bent || m.o?.flex83)gl.uniform3fv(S.u.uFlex83,m.o?.flex83 || ZERO3);
      bent=!!m.o?.flex83;
      if(grass!==!!m.o?.hedge){grass=!!m.o?.hedge;gl.uniform1f(S.u.uSway,grass?-1:0);}
      gl.bindTexture(gl.TEXTURE_2D, this.tex(m.img || this.white)); gl.drawArrays(gl.TRIANGLES, 0, m.mesh.n);
    }
    if(grass)gl.uniform1f(S.u.uSway,0);
    if(bent) gl.uniform3fv(S.u.uFlex83,ZERO3);
    gl.uniform3fv(S.u.uOff, ZERO3);
    if (sprites.length) {
      const h = Math.hypot(L[0], L[2]) || 1, px = L[2] / h, pz = -L[0] / h, data = new Float32Array(sprites.length * 48), sq = Math.cos(this.pitch);
      // 環繞拍照時立牌可能側對 X 軸，用兩個底角的世界距離，投影就不會縮成一條線。
      sprites.forEach((s,i)=>{
        const v=s.v, cx=(v[0]+v[16])*0.5, cz=(v[2]+v[18])*0.5;
        const radius=0.5*Math.hypot(v[16]-v[0],v[18]-v[2]);
        data.set(v,i*48);
        for(let k=0;k<6;k++) {
          const j=i*48+k*8, w=k<2 || k===3 ? -radius : radius;
          data[j]=cx+px*w; data[j+2]=cz+pz*w; data[j+1]*=sq;
        }
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dynBuf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); this.bindLitAttribs(this.dynBuf);
      sprites.forEach((s, i) => { gl.bindTexture(gl.TEXTURE_2D, this.tex(s.img)); gl.drawArrays(gl.TRIANGLES, i * 6, 6); });
    }
  },
  makeFbo(w, h) {
    const gl = this.gl;
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if(!ok){gl.deleteFramebuffer(f);gl.deleteTexture(t);return null;}
    return {f,t,w,h};
  },
  // WebGL 2 高畫質使用真正的場景深度。舊裝置、低畫質或附件建立失敗時沿用原本的畫面複製。
  depthTarget(F) {
    const gl = this.gl, { W, H } = F;
    const depth = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, W, H, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, F.scene, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) {
      F.f = f; F.depth = depth;
      // 高像素密度螢幕省下多重取樣的記憶體。
      if (!this.frugal83 && this.aa && W * H <= 1100000 && this.pr < 1.6) {
        const counts = fmt => gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES) || [];
        const ds = counts(gl.DEPTH_COMPONENT24), n = counts(gl.RGBA8).find(v => v > 1 && v <= 4 && ds.includes(v));
        if (n) {
          const ms = { f: gl.createFramebuffer(), n };
          gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f);
          const attach = (format, slot) => {
            const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r);
            gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, format, W, H);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, r);
            return r;
          };
          ms.c = attach(gl.RGBA8, gl.COLOR_ATTACHMENT0); ms.d = attach(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT);
          gl.bindRenderbuffer(gl.RENDERBUFFER, null);
          if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) F.ms = ms;
          else this.releaseMS(ms);
        }
      }
    } else { gl.deleteTexture(depth); gl.deleteFramebuffer(f); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
  releaseMS(ms) {
    const gl = this.gl;
    gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d); gl.deleteFramebuffer(ms.f);
  },
  releasePost() {
    const gl = this.gl, F = this.fbos;
    if (!F) return;
    if (F.ms) this.releaseMS(F.ms);
    if (F.depth) { gl.deleteTexture(F.depth); gl.deleteFramebuffer(F.f); }
    for (const t of [F.a, F.b, F.c, F.d]) if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }
    gl.deleteTexture(F.scene); this.fbos = null;
  },
  ensurePost() {
    if (this.fbos && this.fbos.gen === this.gen) {
      if (this.fbos.q === this.q) return !!this.fbos.ok;
      this.releasePost();
    }
    const gl = this.gl, W = this.cv.width, H = this.cv.height;
    const q = Math.max(1, Math.round(W / 4)), r = Math.max(1, Math.round(H / 4));
    const sc = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sc);
    if (this.gl2 && this.sceneLight86) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = { gen: this.gen, q: this.q, scene: sc, W, H, a: this.makeFbo(q, r), b: this.makeFbo(q, r), c: this.makeFbo(q, r), d: this.q ? this.makeFbo(q, r) : null };
    fb.ok = !!(fb.a && fb.b && fb.c && (fb.d || !this.q));
    if (fb.ok && this.gl2 && this.sceneLight86) this.depthTarget(fb);
    if (!fb.depth) {
      // 預設畫布為 alpha:false。複製時沿用 RGB，否則 WebGL 2 會因缺少來源 alpha 拒絕複製。
      gl.bindTexture(gl.TEXTURE_2D, sc);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, W, H, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
    }
    this.fbos = fb;
    return fb.ok;
  },
  pass(prog, target, setup) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null);
    gl.viewport(0, 0, target ? target.w : this.cv.width, target ? target.h : this.cv.height);
    gl.useProgram(prog.p);
    setup(prog.u);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  },
  postFx(o, focus) {
    if (!this.post || !o || !this.ensurePost()) return;
    const gl = this.gl, F = this.fbos;
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(false);
    gl.activeTexture(gl.TEXTURE0);
    if (this.useDepth) {
      if (F.ms) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.ms.f);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.f);
        gl.blitFramebuffer(0, 0, F.W, F.H, 0, 0, F.W, F.H, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, F.scene);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, F.W, F.H);
    }
    const px = [1 / F.W, 1 / F.H];
    const down = (src, dst, th) => this.pass(this.ppDown, dst, u => { gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(u.uTex, 0); gl.uniform2fv(u.uPx, px); gl.uniform1f(u.uThresh, th); gl.uniform1f(u.uKnee, 0.12); });
    const blur = (src, dst, dx, dy) => this.pass(this.ppBlur, dst, u => { gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(u.uTex, 0); gl.uniform2fv(u.uDir, [dx / src.w, dy / src.h]); });
    // 光暈
    down(F.scene, F.a, o.thresh === undefined ? 0.72 : o.thresh);
    blur(F.a,F.b,1,0); blur(F.b,F.a,0,1);
    if(!this.frugal83){blur(F.a,F.b,2,0);blur(F.b,F.a,0,2);}
    // 景深模糊
    down(F.scene, F.c, 0);
    if(this.q){blur(F.c,F.d,1,0);blur(F.d,F.c,0,1);}
    this.pass(this.ppComp, null, u => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.scene); gl.uniform1i(u.uScene, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, F.a.t); gl.uniform1i(u.uBloom, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, F.c.t); gl.uniform1i(u.uBlur, 2);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.useDepth ? F.depth : F.scene); gl.uniform1i(u.uDepth, 3);
      gl.uniform4f(u.uLens, this.P[10], this.P[14], this.useDepth ? focus || this.dist : 0, this.dist);
      gl.uniform2f(u.uRadius, this.P[0] * 0.5, this.P[5] * 0.5);
      gl.uniform4f(u.uLens84,1/F.W,1/F.H,this.env?.indoor84?1:0,this.env?.time||0);
      gl.uniform3fv(u.uAir, this.env?.air84 || o.air || [0.28, 0.34, 0.5]);
      const rich=this.useDepth && !this.frugal83 && this.env?.beams83;
      gl.uniform1f(u.uFocus83,rich?(this.photo82?2:1):0);
      if(rich){
        const V=this.V, A=new Float32Array(8), B=new Float32Array(8);
        const camera=([x,y,z],k)=>[V[0]*x+V[4]*y+V[8]*z+V[12],V[1]*x+V[5]*y+V[9]*z+V[13],
          V[2]*x+V[6]*y+V[10]*z+V[14],k];
        rich.forEach(({a,b,k,r},j)=>{A.set(camera(a,k),4*j);B.set(camera(b,r),4*j);});
        gl.uniform4fv(u.uBeamA,A);gl.uniform4fv(u.uBeamB,B);
      }
      gl.uniform1f(u.uBloomK, o.bloom === undefined ? 0.8 : o.bloom);
      gl.uniform2fv(u.uTilt, o.tilt || [0.22, 0.86]);
      gl.uniform1f(u.uVig, o.vig === undefined ? 0.35 : o.vig);
      gl.uniform3fv(u.uGrade, o.grade || [1, 1, 1]);
      gl.uniform1f(u.uSat, o.sat === undefined ? 1.05 : o.sat);
      gl.uniform1f(u.uFilm, o.film || 0); gl.uniform1f(u.uExp, o.exp || 1); gl.uniform4fv(u.uPulse, o.pulse || [0, 0, 0, 0]);
      const a = this.cssW / this.cssH;
      gl.uniform2fv(u.uAspect, a > 1 ? [1, 1 / a] : [a, 1]);
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  },
};

// 網格組合器：把四邊形依貼圖分組，最後各自建成一個網格
class MeshBuilder {
  constructor() { this.groups = new Map(); }
  arr(canvas) { let g = this.groups.get(canvas); if (!g) { g = []; this.groups.set(canvas, g); } return g; }
  // p0 左上、p1 右上、p2 右下、p3 左下（從正面看）；uv = [u0,v0,u1,v1]
  quad(canvas, p0, p1, p2, p3, n, uv) {
    const g = this.arr(canvas);
    if (!n) {
      const ax = p3[0] - p0[0], ay = p3[1] - p0[1], az = p3[2] - p0[2], bx = p1[0] - p0[0], by = p1[1] - p0[1], bz = p1[2] - p0[2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1;
      n = [nx / l, ny / l, nz / l];
    }
    const [u0, v0, u1, v1] = uv || [0, 0, 1, 1];
    const V = (p, u, v) => g.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v);
    V(p0, u0, v0); V(p3, u0, v1); V(p2, u1, v1);
    V(p0, u0, v0); V(p2, u1, v1); V(p1, u1, v0);
  }
  tri(canvas, a, b, c, n, ua, ub, uc) {
    const g = this.arr(canvas);
    if (!n) {
      const ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = Math.hypot(nx, ny, nz) || 1;
      n = [nx / l, ny / l, nz / l];
    }
    for (const [p, uv] of [[a, ua], [b, ub], [c, uc]]) g.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1]);
  }
  // 方盒：f = {top, front(+z), back(-z), left(-x), right(+x)}，每面 {img, uv}
  box(x0, y0, z0, x1, y1, z1, f) {
    if (f.top) this.quad(f.top.img, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], f.top.uv);
    if (f.front) this.quad(f.front.img, [x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1], [0, 0, 1], f.front.uv);
    if (f.back) this.quad(f.back.img, [x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0], [0, 0, -1], f.back.uv);
    if (f.left) this.quad(f.left.img, [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0], [-1, 0, 0], f.left.uv);
    if (f.right) this.quad(f.right.img, [x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [1, 0, 0], f.right.uv);
  }
  // 直立圓柱（水塔、電線桿）
  cyl(img, cx, y0, cz, r, h, segs = 14, uv = [0, 0, 1, 1], cap) {
    const g = this.arr(img);
    const [u0, v0, u1, v1] = uv;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const x0 = cx + Math.sin(a0) * r, z0 = cz + Math.cos(a0) * r, x1 = cx + Math.sin(a1) * r, z1 = cz + Math.cos(a1) * r;
      const n0 = [Math.sin(a0), 0, Math.cos(a0)], n1 = [Math.sin(a1), 0, Math.cos(a1)];
      const ua = u0 + (u1 - u0) * (i / segs), ub = u0 + (u1 - u0) * ((i + 1) / segs);
      const P = (x, y, z, n, u, v) => g.push(x, y, z, n[0], n[1], n[2], u, v);
      P(x0, y0 + h, z0, n0, ua, v0); P(x0, y0, z0, n0, ua, v1); P(x1, y0, z1, n1, ub, v1);
      P(x0, y0 + h, z0, n0, ua, v0); P(x1, y0, z1, n1, ub, v1); P(x1, y0 + h, z1, n1, ub, v0);
    }
    if (cap) {
      const c = this.arr(cap.img); const [cu0, cv0, cu1, cv1] = cap.uv || [0, 0, 1, 1];
      const cu = (cu0 + cu1) / 2, cvv = (cv0 + cv1) / 2, ru = (cu1 - cu0) / 2, rv = (cv1 - cv0) / 2;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        const P = (x, z, u, v) => c.push(x, y0 + h, z, 0, 1, 0, u, v);
        P(cx, cz, cu, cvv);
        P(cx + Math.sin(a0) * r, cz + Math.cos(a0) * r, cu + Math.sin(a0) * ru, cvv + Math.cos(a0) * rv);
        P(cx + Math.sin(a1) * r, cz + Math.cos(a1) * r, cu + Math.sin(a1) * ru, cvv + Math.cos(a1) * rv);
      }
    }
  }
  build() {
    const out = [];
    for (const [img, verts] of this.groups) if (verts.length) out.push({ img, mesh: GL3.mesh(verts) });
    return out;
  }
}

// 立牌：直立、面向相機，高度補償俯角，底部中心在 (x, 0, z)
// w, h 是「看起來」的寬高（格），lift 是離地高度（也是看起來的）
function billboard(img, x, z, w, h, o = {}) {
  const k = 1 / Math.cos(GL3.pitch || 0.9);
  const lift = (o.lift || 0) * k, H = h * k;
  const x0 = x - w * (o.ax === undefined ? 0.5 : o.ax), x1 = x0 + w;
  const yb = lift, yt = lift + H;
  const zz = z + (o.dz || 0);
  const ny = 0.35, nz = 0.94;
  const [ua, ub] = o.flip ? [1, 0] : [0, 1];
  const v0 = o.v0 || 0, v1 = o.v1 === undefined ? 1 : o.v1;
  const v = new Float32Array(48);
  const P = (i, px, py, pz, u, vv) => { v.set([px, py, pz, 0, ny, nz, u, vv], i * 8); };
  P(0, x0, yt, zz, ua, v0); P(1, x0, yb, zz, ua, v1); P(2, x1, yb, zz, ub, v1);
  P(3, x0, yt, zz, ua, v0); P(4, x1, yb, zz, ub, v1); P(5, x1, yt, zz, ub, v0);
  return { img, v, tint: o.tint, minLight: o.minLight, unlit: o.unlit, alpha: o.alpha, sil: o.sil, z: zz };
}
// 地上的四邊形（花瓣、影子貼花）：中心 (x, z)，寬 w、深 d、旋轉 rot
function groundQuad(out, x, z, w, d, rot, col, y = 0.015) {
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
  const P = (u, v) => [x + (u * c - v * s), y, z + (u * s + v * c)];
  const a = P(-w / 2, -d / 2), b = P(w / 2, -d / 2), e = P(w / 2, d / 2), f = P(-w / 2, d / 2);
  const [r, g, bb, al] = col;
  out.push(
    ...a, r, g, bb, al, 0, 0, ...f, r, g, bb, al, 0, 1, ...e, r, g, bb, al, 1, 1,
    ...a, r, g, bb, al, 0, 0, ...e, r, g, bb, al, 1, 1, ...b, r, g, bb, al, 1, 0,
  );
}
// 立起來、面向相機的光暈（加法混色）
function glowQuad(out, x, y, z, r, col) {
  const [cr, cg, cb, ca] = col;
  const P = (dx, dy) => [x + dx, y + dy * Math.cos(GL3.pitch), z - dy * Math.sin(GL3.pitch)];
  const a = P(-r, r), b = P(r, r), e = P(r, -r), f = P(-r, -r);
  out.push(
    ...a, cr, cg, cb, ca, 0, 0, ...f, cr, cg, cb, ca, 0, 1, ...e, cr, cg, cb, ca, 1, 1,
    ...a, cr, cg, cb, ca, 0, 0, ...e, cr, cg, cb, ca, 1, 1, ...b, cr, cg, cb, ca, 1, 0,
  );
}

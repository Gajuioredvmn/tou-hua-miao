// ================= 立體角色的渲染器：人和貓共用 =================
// 骨架還是原本那一副（manSolve／catSolve 算出來的關節位置），換掉的是「皮」：從一片一片平塗，變成真的有體積的模型。
// 頭髮、衣服、手指、鞋子、貓的身體都是立體網格，跟著骨頭彎；光從一邊打過來，手會在身上留影子；臉上的五官是即時畫的貼圖。
// 兩個地方會用到：疊在最上面的 2D 畫面（CG，自己一張看不見的畫布）、晚上和花店的 3D 場景（CGW，直接畫進場景的顯示卡）。
const CG_NB = 47, CG_NM = 36, CG_UV = {}, CG_BIND = {};
const CG_LIB = {};   // 零件：名稱 → { n, f, P 位置, N 法線, A 環境遮蔽, I 索引, b 怎麼綁骨頭 }
// ---------- 解壓縮（deflate），不靠瀏覽器的新功能 ----------
function inflateRaw(src, outLen) {
  const out = new Uint8Array(outLen); let ip = 0, op = 0, bb = 0, bn = 0;
  const bits = n => { while (bn < n) { bb |= src[ip++] << bn; bn += 8; } const v = bb & ((1 << n) - 1); bb >>>= n; bn -= n; return v; };
  const mk = L => { const c = new Uint16Array(16), o = new Uint16Array(16), s = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; for (let i = 0; i < L.length; i++) if (L[i]) s[o[L[i]]++] = i; return { c, s }; };
  const sym = T => { let code = 0, first = 0, idx = 0; for (let l = 1; l < 16; l++) { if (!bn) { bb = src[ip++]; bn = 8; } code |= bb & 1; bb >>>= 1; bn--; const n = T.c[l]; if (code - n < first) return T.s[idx + code - first]; idx += n; first = (first + n) << 1; code <<= 1; } return -1; };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13]; let fl = null, fd = null;
  for (let last = 0; !last;) {
    last = bits(1); const t = bits(2); if (t === 0) { bb = bn = 0; const n = src[ip] | src[ip + 1] << 8; ip += 4; out.set(src.subarray(ip, ip + n), op); ip += n; op += n; continue; }
    let tl, td; if (t === 1) { if (!fl) { const L = new Uint8Array(288); L.fill(8, 0, 144); L.fill(9, 144, 256); L.fill(7, 256, 280); L.fill(8, 280); fl = mk(L); fd = mk(new Uint8Array(30).fill(5)); } tl = fl; td = fd; }
    else { const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], C = new Uint8Array(19); for (let i = 0; i < nc; i++) C[O[i]] = bits(3); const tc = mk(C), L = new Uint8Array(nl + nd); for (let i = 0; i < nl + nd;) { const s = sym(tc); if (s < 16) L[i++] = s; else { const p = s === 16 ? L[i - 1] : 0; let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L[i++] = p; } } tl = mk(L.subarray(0, nl)); td = mk(L.subarray(nl)); }
    for (;;) { const s = sym(tl); if (s < 256) out[op++] = s; else if (s === 256) break; else { const l = LB[s - 257] + bits(LX[s - 257]), e = sym(td), d = DB[e] + bits(DX[e]); for (let i = 0; i < l; i++, op++) out[op] = out[op - d]; } }
  }
  return out;
}
// 零件檔：位置是差值、高低位分開；索引是「比目前最大的少多少」
function charsLoad() {
  if (CG_LIB.head) return true;
  try {
    const s = atob(CHAR_B64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const D = inflateRaw(u, CHAR_LEN); let p = 0;
    for (const k in CHAR_IDX) {
      const [n, f, b] = CHAR_IDX[k], P = new Float32Array(n * 3), N = new Float32Array(n * 3), A = new Float32Array(n), I = new Uint16Array(f);
      for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < n; i++) { const z = D[p + i] | D[p + n + i] << 8; v += (z >>> 1) ^ -(z & 1); P[i * 3 + c] = v / 256; } p += n * 2; }
      for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < n; i++) { v = (v + D[p + i]) << 24 >> 24; N[i * 3 + c] = v / 63; } p += n; }
      { let v = 0; for (let i = 0; i < n; i++) { v = (v + D[p + i]) & 255; A[i] = v / 127; } p += n; }
      let hi = 0; for (let i = 0; i < f; i++) { const c = D[p + i] | D[p + f + i] << 8, x = hi - c; I[i] = x; if (c === 0) hi++; } p += f * 2; CG_LIB[k] = { n, f, P, N, A, I, b };
    }
    whiskers3(); return true;
  } catch (e) { console.error(e); return false; }
}
// ---------- 著色器 ----------
const CG_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aB; layout(location=3) in vec2 aT; layout(location=4) in vec3 aU;
uniform vec4 uB[${CG_NB * 3}]; uniform vec4 uV; uniform vec4 uW; uniform vec2 uPit; uniform float uLine; uniform mat4 uSM; uniform int uO; uniform vec4 uBmp[2]; uniform float uPart; uniform float uFlr; uniform vec4 uLeg[7];
out vec3 vN; out vec3 vR; out vec3 vRN; out vec3 vS; out float vA; out vec2 vT; out vec3 vU;
vec3 bone(int i, vec4 p) { return vec3(dot(uB[i * 3], p), dot(uB[i * 3 + 1], p), dot(uB[i * 3 + 2], p)); }
void main() {
  int a = int(aB.x + 0.5) + uO, b = int(aB.y + 0.5) + uO; float w = aB.z; vec3 rp = aP, rn = aN.xyz;
  if (uPart == 6.0 || uPart > 12.5) for (int i = 0; i < 2; i++) { vec3 d = aP - uBmp[i].xyz; float e = uBmp[i].w * exp(-dot(d, d) * 0.085); rp += aN.xyz * e; rn += (d - aN.xyz * dot(d, aN.xyz)) * e * 0.17; }   // 肩胛骨在皮膚底下拱起來
  vec4 p = vec4(rp, 1.0), n = vec4(rn, 0.0); vec3 P = bone(a, p) * (1.0 - w) + bone(b, p) * w, N = bone(a, n) * (1.0 - w) + bone(b, n) * w; float nl = length(N); N /= max(nl, 1e-5); if (uPart == 7.0) P += N * 1.8 * clamp(1.0 - nl, 0.0, 0.5);   // 尾巴彎的地方不會變細
  // 圍裙：腿抬起來、蹲下去的時候，布披在膝蓋外面，不會被腿戳穿
  // 貓的披風：大腿、尾巴從底下頂過來的時候，布跟著鼓起來，不會被戳穿
  if (uPart > 12.5) {
    vec3 ro = normalize(vec3(0.0, aP.y - 14.0, aP.z)), O = normalize(bone(a, vec4(ro, 0.0)) * (1.0 - w) + bone(b, vec4(ro, 0.0)) * w); float th = (dot(aN.xyz, ro) > 0.0 ? 0.85 : 0.35) + (uPart > 13.5 ? 0.22 : 0.0);
    for (int i = 0; i < 4; i++) { int j = i < 2 ? i * 2 : i + 2; vec4 A = uLeg[j], C = uLeg[j + 1]; vec3 e = C.xyz - A.xyz; float t = clamp(dot(P - A.xyz, e) / max(dot(e, e), 0.01), 0.0, 1.0); vec3 d = P - A.xyz - e * t; float m2 = dot(d, d), r = mix(A.w, C.w, t) + th, g = dot(d, O); if (m2 < r * r) P += O * (sqrt(g * g + r * r - m2) - g) * smoothstep(-0.9 * r, -0.2 * r, g) * (1.0 - smoothstep(0.5, 0.8, abs(dot(O, e)) / max(length(e), 0.01))); }
  }
  if (uPart > 10.5 && uPart < 12.5) {
    vec3 F = uLeg[6].xyz, nb = N; float th = 0.35 + 0.65 * smoothstep(-0.3, 0.3, aN.x) + (uPart > 11.5 ? 0.45 : 0.0), k0 = smoothstep(-0.5, 1.5, aP.x) * (1.0 - smoothstep(1.0, 4.5, aP.y)), go = 0.0;
    for (int i = 0; i < 4; i++) { int j = i < 2 ? i : i + 1; vec4 A = uLeg[j], C = uLeg[j + 1]; vec3 a = A.xyz - P, e = C.xyz - A.xyz; vec3 a1 = a - F * dot(a, F), e1 = e - F * dot(e, F); float t = clamp(-dot(a1, e1) / max(dot(e1, e1), 0.02), 0.0, 1.0);
      for (int h = 0; h < 2; h++) { if (h == 1) t = dot(e, F) > 0.0 ? 1.0 : 0.0; vec3 q = a + e * t; float f = dot(q, F); vec3 lt = q - F * f; float m = length(lt), r = mix(A.w, C.w, t), sq = sqrt(max(r * r - m * m, 0.0)), g = (f + sq + th) * (1.0 - smoothstep(r - 0.1, r + 1.6, m)); if (g > go) { go = g; nb = F * sq - lt; } } }
    P += F * go * k0; float kn = smoothstep(0.1, 1.2, go * k0) * 0.8; if (kn > 0.0) N = normalize(mix(N, normalize(nb + N * 0.2) * sign(dot(N, F) + 0.001), kn));
  }
  float fh = uPart == 9.0 ? 1.8 : 0.45, fy = P.y - uFlr; if (fy < fh) P.y = uFlr + fh * exp((fy - fh) / fh);   // 碰到地板就貼平，不會穿下去（鬍鬚彎得比較早，像真的彎過去）
  // 看出去的座標：x 往右、y 往上、z 朝鏡頭
  vec3 V = vec3(P.x, P.y * uPit.x - P.z * uPit.y, P.y * uPit.y + P.z * uPit.x), Nv = vec3(N.x, N.y * uPit.x - N.z * uPit.y, N.y * uPit.y + N.z * uPit.x);
  vN = Nv; vR = aP; vRN = aN.xyz; vA = aN.w; vT = aT; vU = aU;
  vec4 sp = uSM * vec4(P + N * 0.16, 1.0); vS = sp.xyz * 0.5 + 0.5;
  vec2 s = V.xy * uV.z + uV.xy; float z = -V.z * uV.w;
  if (uLine > 0.0) { float l = length(Nv.xy); vec2 d = l > 1e-4 ? Nv.xy / l : vec2(0.0); float cr = uPart == 2.0 || uPart == 3.0 ? 1.0 - smoothstep(-0.1, 0.35, uPart > 2.5 ? -aN.x : aN.x) * (1.0 - smoothstep(0.7, 1.3, abs(aB.x + aB.z - 2.0))) : 1.0; if (uPart == 6.0) cr *= mix(0.15, 1.0, smoothstep(0.80, 0.985, nl)); s += d * uLine * min(1.0, l * 3.0) * aB.w * cr; z += 0.0016 + 0.07 * (1.0 - cr); }   // 膝蓋後面摺起來的地方不要勾線
  gl_Position = vec4(s * uW.xy + uW.zw, z, 1.0);
}`;
const CG_FS = `#version 300 es
precision highp float; precision highp int;
in vec3 vN; in vec3 vR; in vec3 vRN; in vec3 vS; in float vA; in vec2 vT; in vec3 vU;
uniform vec4 uC; uniform vec4 uD; uniform vec4 uE; uniform vec3 uL; uniform vec3 uKey; uniform vec3 uSky; uniform vec3 uGnd; uniform vec4 uRim; uniform vec3 uRimD; uniform vec3 uShT;
uniform highp sampler2DShadow uSh; uniform float uShPx; uniform sampler2D uFace; uniform sampler2D uCoat; uniform float uFaceOn; uniform float uLine; uniform float uPart; uniform vec4 uSock; uniform vec4 uToe; uniform vec4 uLineC; uniform float uMo;
out vec4 o;
float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1137, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float shad() { if (vS.x < 0.0 || vS.y < 0.0 || vS.x > 1.0 || vS.y > 1.0) return 1.0; float s = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { float w = (2.0 - abs(float(i))) * (2.0 - abs(float(j))); s += w * texture(uSh, vec3(vS.xy + vec2(i, j) * uShPx * 2.1, vS.z - 0.003)); } return s / 16.0; }
void main() {
  vec3 base = uC.rgb; float ty = uC.a; vec4 D = uD, E = uE; vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  if (ty == 6.0) { base = texture(uCoat, vT).rgb * uC.rgb; if (vU.z > 0.0) base = mix(base, texture(uCoat, vU.xy).rgb, vU.z); } float sk = 0.0;
  if (uSock.a > 0.5 && (uPart == 2.0 || uPart == 3.0)) { float lu = (vT.x * 2048.0 - (uPart < 2.5 ? 1.0 : 515.0)) / 508.0, c0 = uPart < 2.5 ? 0.70 : 0.75; sk = smoothstep(c0, c0 + 0.008, lu); vec3 kc = uSock.rgb; float cu = smoothstep(c0 + 0.05, c0 + 0.042, lu); kc = mix(kc * (0.92 + 0.16 * smoothstep(0.2, 0.8, abs(fract(lu * 62.0) - 0.5) * 2.0)), kc * (1.18 + 0.1 * sin(vT.y * 700.0)) + 0.04, cu); if (uToe.a > 0.5) kc = mix(kc, uToe.rgb, smoothstep(0.938, 0.95, lu + (uPart < 2.5 ? 0.0 : -0.012))); base = mix(base, kc, sk); }
  if (uLine > 0.0) { o = vec4(mix(uLineC.rgb, base * 0.34, uLineC.a), 1.0); return; }
  // 花樣：D = 第二個顏色 + 種類
  int pt = int(E.w + 0.5); vec3 r = vR;
  if (pt == 1) { float k = sin(r.y * 9.0) * 0.5 + 0.5; base *= 1.0 - 0.05 * k; }                                                              // 針織
  else if (pt == 2) { float a = atan(r.z, r.x) * 6.0; vec2 q = vec2(a, r.y * 0.92); q.x += mod(floor(q.y / 1.75), 2.0) * 0.9; vec2 c = floor(q / 1.75) , f = (fract(q / 1.75) - 0.5) * 1.75; float h = h3(vec3(c, 3.0)); f += (vec2(h, fract(h * 7.3)) - 0.5) * 0.35; float an = atan(f.y, f.x) + h * 6.28, d = length(f), pe = 0.36 + 0.13 * cos(an * 5.0); float k = 1.0 - smoothstep(pe - 0.05, pe + 0.05, d); base = mix(base, D.rgb, k * 0.85); base = mix(base, D.rgb * vec3(1.05, 0.78, 0.4), (1.0 - smoothstep(0.1, 0.16, d)) * 0.9); } // 小碎花
  else if (pt == 3) { float k = smoothstep(0.42, 0.5, abs(fract(r.y / E.z) - 0.5) * 1.0 + 0.0); base = mix(base, D.rgb, k); }                    // 橫條
  else if (pt == 4) { float k = vn3(r * vec3(7.0, 2.2, 7.0)) * 0.6 + vn3(r * vec3(16.0, 5.0, 16.0)) * 0.4; base *= 0.9 + 0.2 * k; }              // 牛仔布
  else if (pt == 5) { float k = vn3(r * 5.5); base *= 0.95 + 0.1 * k; }
  else if (pt == 6) { float y = r.y, s = max(step(abs(y - 0.6), 0.95), step(abs(y - 4.6), 0.95)); s = max(s, step(abs(abs(r.z) - 3.6), 0.75) * step(4.6, y)); float g2 = max(step(abs(y - 0.6), 0.45), step(abs(y - 4.6), 0.45)); g2 = max(g2, step(abs(abs(r.z) - 3.6), 0.34) * step(5.5, y)); base = mix(base, D.rgb, s); base = mix(base, vec3(0.93, 0.95, 0.97), g2); }                                                                        // 布料的細粒
  else if (pt == 7) { vec2 q = vec2(abs(r.z), r.y); float k = min(length((q - vec2(2.62, 2.0)) / vec2(1.46, 1.49)), length((q - vec2(0.98, 3.35)) / vec2(1.54, 1.57))); base = mix(D.rgb, base, smoothstep(0.98, 1.06, k)); base *= 0.95 + 0.1 * vn3(r * 5.5); }
  else if (pt == 8) { vec2 q = E.z > 2.5 ? vec2(r.x, atan(r.z, r.y - 14.5) * 6.2) * 0.4 : vec2(r.z, r.y - r.x * 0.35) * 0.62 + 0.13; float ro = mod(floor(q.y), 2.0); q.x += ro * 0.5; vec2 c8 = floor(q), f = fract(q) - 0.5; float d = length(f), a2 = atan(f.y, f.x) + (E.z > 2.5 ? h3(vec3(c8, 5.0)) * 6.28 : 0.0), pe = E.z > 3.5 ? 0.15 + 0.11 * cos(a2 * 5.0) * cos(a2 * 5.0) : E.z > 2.5 ? 0.2 + 0.1 * abs(cos(a2 * 2.5)) : E.z > 1.5 ? 0.215 + 0.085 * cos(a2 * 5.0) : 0.165; base = mix(base, D.rgb, 1.0 - smoothstep(pe - 0.03, pe + 0.03, d)); if (E.z > 1.5 && E.z < 2.5) base = mix(base, vec3(1.0, 0.78, 0.3), 1.0 - smoothstep(0.055, 0.095, d)); }   // 布上的小花、圓點
  else if (pt == 9) { float a2 = atan(r.z, r.x), k = E.z > 2.5 ? smoothstep(0.1, 0.55, sin(a2 * 9.0 + sin(r.y * 2.2) * 0.7)) : E.z > 1.5 ? 0.45 * smoothstep(0.2, 0.9, abs(sin(a2 * 22.0))) + 0.2 * smoothstep(0.3, 0.9, sin(r.y * 11.0 + a2 * 44.0)) : 0.5 * smoothstep(0.1, 0.9, sin(length(r.xz) * 9.0 + r.y * 7.0)) * (0.6 + 0.4 * sin(a2 * 40.0)); base = mix(base, D.rgb, k); }   // 草編、毛線、西瓜紋
  else if (pt == 10) { vec2 q = vec2(r.x + r.y * 0.1, r.z * 0.8 + r.y * 0.6) / 2.6, f = abs(fract(q) - 0.5); float k = 0.42 * (step(0.34, f.x) + step(0.34, f.y)) + 0.3 * (step(f.x, 0.05) + step(f.y, 0.05)); base = mix(base, D.rgb, min(k, 0.9)); }   // 格紋
  else if (pt == 11) { float u = fract((r.x + 13.0) / 23.0) * 6.0; vec3 a3 = clamp(vec3(abs(u - 3.0) - 1.0, 2.0 - abs(u - 2.0), 2.0 - abs(u - 4.0)), 0.0, 1.0); base = mix(vec3(1.0), a3, 0.52) * vec3(1.0, 0.94, 0.98); }   // 彩虹
  else if (pt == 12) {
    // 美玲手縫的圍裙。花、葉和車線沿著布料的原始座標，蹲下也跟著彎。
    vec2 q = vec2(r.z, r.y);
    float aa = clamp(fwidth(q.y) * .6, .035, .28);
    vec3 thread = D.rgb;
    base *= .95 + .09 * vn3(r*5.2);
    if (uPart == 11.0) {
      float hem = q.y + 5.75 + .14*sin(q.x*1.65);
      base = mix(base, base * .73, 1.-smoothstep(-.2,.8,hem));
      float line = min(abs(hem),abs(q.y-12.05));
      float tick = 1.-smoothstep(.28,.4,abs(fract(q.x*1.78)-.5));
      base = mix(base,thread, (1.-smoothstep(.035,.06+aa,line))*tick*.89);
      float side = abs(q.x);
      float dotD = length(vec2(side-2.94,q.y-11.53));
      base = mix(base,vec3(1.,.74,.36),1.-smoothstep(.17,.23+aa,dotD));
      vec2 uv = q - vec2(.0,9.76);
      float ang=atan(uv.y,uv.x),d=length(uv);
      float petal = .99 + .22*cos(ang*7.-1.42);
      vec2 leaf = vec2(abs(uv.x)-1.42,uv.y+.90);
      float stem = abs(uv.x-.25*sin(uv.y*2.0)) + max(0.,abs(uv.y+1.36)-.88);
      float blade = length(vec2(leaf.x+.55*leaf.y,(leaf.y-.59*leaf.x)*2.75));
      base = mix(base,vec3(.68,.83,.45),max(1.-smoothstep(.71,.78+aa,blade),1.-smoothstep(.06,.09+aa,stem)));
      base = mix(base, mix(vec3(1.,.47,.42),vec3(1.,.83,.71),smoothstep(.2,1.25,d)), 1.-smoothstep(petal-aa,petal+aa,d));
      base = mix(base,vec3(1.,.78,.26),1.-smoothstep(.29,.36+aa,d));
      vec2 sprig = vec2(abs(q.x)-4.,q.y+3.8);
      d=length(sprig);ang=atan(sprig.y,sprig.x);
      petal=.49+.13*cos(ang*5.-1.57);
      base=mix(base,thread,1.-smoothstep(petal-aa,petal+aa,d));
      base=mix(base,vec3(1.,.57,.26),1.-smoothstep(.10,.17+aa,d));
    } else {
      if (q.y < 3. && r.x>4.) {
        base*=.83;
        float line = max(abs(q.x)/2.25, (.66-q.y)/1.72);
        base=mix(base,thread,.85*(1.-smoothstep(.022,.04+aa*.38,abs(line-1.)))*step(.29,fract((q.x+q.y)*1.9)));
        if(q.y>1.93)base=mix(thread,vec3(.9,.55,.28),.3);
      }
      if (abs(q.y-4.9)<.62) base=base*.64;
    }
  }
  float ao = ty == 6.0 ? mix(vA, max(vA, 0.94), vU.z) : vA; vec3 V = vec3(0.0, 0.0, 1.0);   // 腿跟身體接在一起的地方不要有一圈暗的
  float d = dot(n, uL), sh = shad(); float soft = ty == 1.0 ? 0.69 : 0.56; float lit = smoothstep(-0.48, soft, d) * mix(1.0, sh, smoothstep(-0.09, 0.36, d)*0.73);
  float hemi = n.y * 0.5 + 0.5; vec3 amb = mix(uGnd, uSky, hemi) * mix(0.62, 1.0, ao);
  float lum = dot(base, vec3(0.3, 0.59, 0.11)); vec3 st = ty == 1.0 ? vec3(0.97, 0.63, 0.58) : ty == 6.0 ? vec3(0.72, 0.57, 0.65) : uShT; if (ty == 2.0) st = mix(uShT, vec3(0.7, 0.62, 0.8), 0.5); st = mix(st, vec3(0.80, 0.78, 0.84), smoothstep(0.72, 0.95, lum) * 0.75);                                 // 陰影的顏色：皮膚偏紅、布偏冷
  vec3 dark = base * st, light = base * (1.0 + 0.055 * smoothstep(0.2, 1.0, d)); vec3 c = mix(dark, light * uKey, ty == 1.0 && uPart == 5.0 ? mix(0.30, 1.0, lit) : lit); c *= mix(vec3(1.0), amb, 0.55);
  if (ty == 1.0) { float tm = exp(-pow((d - 0.05) * 4.6, 2.0)) * 0.085 * sh; c += vec3(0.95, 0.30, 0.20) * tm * base; }                            // 皮膚的明暗交界透一點紅
  c *= mix(ty == 1.0 ? vec3(0.80, 0.60, 0.56) : ty == 6.0 ? vec3(0.52, 0.44, 0.44) : vec3(0.56, 0.5, 0.62), vec3(1.0), smoothstep(0.0, 1.0, ao));
  float fr = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.6);
  if (ty == 0.0) c += base * fr * 0.16;                                                                                                       // 布邊的絨光
  vec3 H = normalize(uL + V);
  if (ty == 2.0) { vec3 hn = normalize(vRN); if (E.y > 0.5) { float s = pow(max(dot(n, H), 0.0), 9.0); c += D.rgb * s * E.x * (0.25 + 0.75 * lit); c += base * fr * 0.5 * (0.4 + 0.6 * lit); c *= 0.94 + 0.12 * vn3(r * 2.6); }
    else { float a = atan(r.z, r.x), wv = sin(a * 9.0) * 0.05 + sin(a * 23.0 + 1.3) * 0.02 + (vn3(r * vec3(2.4, 0.5, 2.4)) - 0.5) * 0.14, y = hn.y + wv; float b1 = smoothstep(0.38, 0.56, y) * (1.0 - smoothstep(0.58, 0.80, y)); c += mix(D.rgb,base*1.4,.24) * b1 * E.x * .72 * (0.3 + 0.7 * lit) * smoothstep(-0.2, 0.5, dot(n, normalize(vec3(-0.35, 0.5, 0.8)))); c += base * fr * 0.4; c *= 0.92 + 0.16 * vn3(r * vec3(3.4, 0.7, 3.4)); } }
  else if (ty == 3.0) { float s = pow(max(dot(n, H), 0.0), E.y); c += vec3(1.0, 0.97, 0.92) * s * E.x * (0.25 + 0.75 * sh) + base * fr * 0.35; }
  else if (ty == 4.0) { vec3 R = reflect(-V, n); float e = smoothstep(-0.25, 0.3, R.y) * 0.75 + smoothstep(0.45, 0.8, R.y) * 0.6; c = mix(base * 0.42, base * 1.12 + 0.05, clamp(e, 0.0, 1.0)); c += vec3(1.0, 0.95, 0.8) * pow(max(dot(n, H), 0.0), 40.0) * 0.8; }
  else if (ty == 5.0) c = base;
  if (uFaceOn > 1.5 && uPart > 0.5 && uPart < 1.5 && r.y > -3.75) { vec2 uv = vec2(r.z, -r.y) / 16.0 + 0.5; float k = smoothstep(-0.05, 0.25, vRN.x) * smoothstep(1.5, 2.6, r.x); vec4 f = texture(uFace, uv); float s2 = mix(0.66, 1.0, lit); c = mix(c, f.rgb / max(f.a, 0.001) * mix(st, vec3(1.0), mix(0.35, 1.0, s2)), f.a * k); }
  if (uMo > 0.0 && uPart > 0.5 && uPart < 1.5 && r.x > 1.0) { float az = abs(r.z), ly = -(3.02 + 0.71 * az - 0.31 * az * az), k = smoothstep(ly + 0.02, ly - 0.16, r.y) * (1.0 - smoothstep(1.7, 2.15, az)) * uMo; c = mix(c, vec3(0.31, 0.075, 0.095) * mix(0.72, 1.0, lit), k); }   // 嘴張開：上嘴唇下面就是嘴巴裡面
  else if (uFaceOn > 0.5 && uPart == 5.0) { vec2 uv = vec2(r.z, -r.y) / 20.0 + 0.5; float k = smoothstep(0.02, 0.22, vRN.x); vec4 f = texture(uFace, uv); float s2 = mix(0.72, 1.0, lit) * mix(0.8, 1.0, ao); c = mix(c, f.rgb / max(f.a, 0.001) * mix(st, vec3(1.0), mix(0.55, 1.0, s2)), f.a * k); }
  if (ty == 1.0) { float s = pow(max(dot(n, H), 0.0), 26.0); c += vec3(1.0, 0.93, 0.86) * s * 0.036 * (0.3 + 0.7 * sh); }
  float rm = smoothstep(uRim.a, 1.0, 1.0 - clamp(n.z, 0.0, 1.0)) * smoothstep(-0.1, 0.55, dot(n, uRimD)); c += uRim.rgb * rm * mix(0.4, 1.0, ao);   // 背光的勾邊
  // 暖邊光和偏紫的補光，夜景仍由場景燈決定亮度。
  float edge = smoothstep(0.10,0.97, 1.-max(0.,n.z));
  float bounce = 1.0 - smoothstep(-.68, .28, n.y);
  c += (vec3(.072,.041,.085)*bounce+vec3(.097,.052,.032)*edge)*(1.-clamp(c,0.,1.));
  c += vec3(.135,.084,.028) * edge * max(0., -n.x*.72+n.y*.72);
  o = vec4(c, 1.0);
}`;
const CG_SVS = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=2) in vec4 aB; uniform vec4 uB[${CG_NB * 3}]; uniform mat4 uSM; uniform int uO;
vec3 bone(int i, vec4 p) { return vec3(dot(uB[i * 3], p), dot(uB[i * 3 + 1], p), dot(uB[i * 3 + 2], p)); }
void main() { int a = int(aB.x + 0.5) + uO, b = int(aB.y + 0.5) + uO; vec4 p = vec4(aP, 1.0); gl_Position = uSM * vec4(bone(a, p) * (1.0 - aB.z) + bone(b, p) * aB.z, 1.0); }`;
const CG_SFS = `#version 300 es
precision mediump float; void main() { }`;

// ---------- 畫的人：一份顯示卡環境一個 ----------
class CharGL {
  constructor(o) { Object.assign(this, { ok: false, tried: false, vaos: {}, T: new Map(), F: new Map(), shN: 1024, coatN: 2048, coatMax: 8, faceN: 512, faceMax: 8, n: 0 }, o); }
  // 自己開一張看不見的畫布
  init() {
    if (this.tried) return this.ok; this.tried = true;
    try {
      const cv = this.cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const gl = cv.getContext('webgl2', { alpha: true, antialias: true, depth: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); if (!gl) return false;
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; }); cv.addEventListener('webglcontextrestored', () => { try { this.setup(gl); } catch (e) { this.ok = false; } }); return this.setup(gl);
    } catch (e) { console.error(e); return this.ok = false; }
  }
  prog(v, f) { const gl = this.gl, mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }, p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, v)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(p, i); u[q.name.replace('[0]', '')] = gl.getUniformLocation(p, q.name); } return { p, u }; }
  texP(mip) { const gl = this.gl; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  setup(gl) {
    if (!charsLoad()) return this.ok = false; this.gl = gl; this.vaos = {}; this.T = new Map(); this.F = new Map(); this.ms = null; this.main = this.prog(CG_VS, CG_FS); this.shp = this.prog(CG_SVS, CG_SFS); const n = this.shN;
    this.sht = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.sht); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); this.texP(false); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.shf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sht, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('shadow fbo'); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.blankT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.blankT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); this.texP(false); return this.ok = true;
  }
  // 一個零件第一次用到的時候才送進顯示卡；跟哪根骨頭、毛色貼圖的位置也在這時候算
  vao(k) {
    let v = this.vaos[k]; if (v !== undefined) return v; const m = CG_LIB[k], gl = this.gl; if (!m) return this.vaos[k] = null; if (!m.F) { const n = m.n, B = CG_BIND[m.b] || CG_BIND.rigid, UV = CG_UV[m.b], U2 = CG_UV[m.b + '2'], F = m.F = new Float32Array(n * 16); for (let i = 0; i < n; i++) { const o = i * 16, x = m.P[i * 3], y = m.P[i * 3 + 1], z = m.P[i * 3 + 2], b = B(x, y, z); F[o] = x; F[o + 1] = y; F[o + 2] = z; F[o + 3] = m.N[i * 3]; F[o + 4] = m.N[i * 3 + 1]; F[o + 5] = m.N[i * 3 + 2]; F[o + 6] = m.A[i]; F[o + 7] = b[0]; F[o + 8] = b[1]; F[o + 9] = b[2]; F[o + 10] = b[3] === undefined ? 1 : b[3]; if (UV) { const t = UV(x, y, z, b[0] + b[2]); F[o + 11] = t[0]; F[o + 12] = t[1]; if (U2) { const w = U2(x, y, z, b[0] + b[2]); F[o + 13] = w[0]; F[o + 14] = w[1]; F[o + 15] = w[2]; } } } }
    v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.F, gl.STATIC_DRAW); [[0, 3, 0], [1, 4, 12], [2, 4, 28], [3, 2, 44], [4, 3, 52]].forEach(([l, c, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 64, o); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW); gl.bindVertexArray(null); return this.vaos[k] = v;
  }
  // 毛色貼圖：一種花色送一次；還沒畫好就先送簡單的，畫好了再換上去。太久沒用的丟掉
  coatTex(c) {
    const gl = this.gl; let e = this.T.get(c.key); if (e) { this.T.delete(c.key); this.T.set(c.key, e); if (e.full) return e.t; }
    let cv = c.ready(c.main ? this.coatN : Math.min(this.coatS || 1024, this.coatN)); const full = !!cv; if (!cv) { if (e) return e.t; cv = c.quick(); }
    if (!e) { e = { t: gl.createTexture() }; this.T.set(c.key, e); while (this.T.size > this.coatMax) { const [k, o] = this.T.entries().next().value; gl.deleteTexture(o.t); this.T.delete(k); } }
    e.full = full; gl.bindTexture(gl.TEXTURE_2D, e.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); this.texP(true); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); cv.width = cv.height = 1; return e.t;
  }
  // 臉：表情沒變就不用重畫、重傳。f = { own 誰的臉, key 表情, paint(寬) }
  faceTex(f) {
    const gl = this.gl; let e = this.F.get(f.own); if (e) { this.F.delete(f.own); this.F.set(f.own, e); } else { e = { t: gl.createTexture(), key: null }; gl.bindTexture(gl.TEXTURE_2D, e.t); this.texP(true); this.F.set(f.own, e); if (this.F.size > this.faceMax) { const [k, o] = this.F.entries().next().value; gl.deleteTexture(o.t); this.F.delete(k); } }
    if (e.key !== f.key) { e.key = f.key; const cv = f.paint(this.faceN); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); } return e.t;
  }
  // o = { list:[{ m 零件, at 骨頭從第幾根開始, mat 材質, flip 左右翻, part 特別的部位 }], bones, mats, k, W, H, ox, oy, th, L 光, line 線粗, face, coat }
  // tgt：畫進場景用的貼圖（沒有就畫在自己的畫布，回傳畫布）
  draw(o, tgt) {
    if (!this.ok) return null;  this.n++; const gl = this.gl, W = o.W, H = o.H, L = o.L, th = o.th, ct = Math.cos(th), st = Math.sin(th), Y0 = tgt ? 0 : (this.cv.width < W || this.cv.height < H ? (this.cv.width = Math.max(this.cv.width, W + 2), this.cv.height = Math.max(this.cv.height, H + 2)) : 0, this.cv.height - H), fy = tgt ? -1 : 1;
    const ms = tgt && this.msaa(W, H);
    if (tgt && !ms) return null;
    const V = o.list.map(p => this.vao(p.m)), fT = o.face ? this.faceTex(o.face) : null, cT = o.coat ? this.coatTex(o.coat) : null;
    // 影子圖：光的方向（畫面座標）換回世界
    const lv = L.v || (L.v = V3.norm(L.dir)), lw = [lv[0], lv[1] * ct + lv[2] * st, -lv[1] * st + lv[2] * ct], c = o.center || [0, 27, 0], R = o.rad || 34, up = Math.abs(lw[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], X = V3.norm(V3.cross(up, lw)), Y = V3.cross(lw, X), SM = new Float32Array([X[0] / R, Y[0] / R, -lw[0] / R, 0, X[1] / R, Y[1] / R, -lw[1] / R, 0, X[2] / R, Y[2] / R, -lw[2] / R, 0, -V3.dot(X, c) / R, -V3.dot(Y, c) / R, V3.dot(lw, c) / R, 1]);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true);
    // 一個一個零件畫；一樣的設定就不重複下
    const M = o.mats, each = (P, u, main, line) => {
      let mat = -1, part = -1, at = -1, flip = -1, vis = 1; const N = o.list.length;
      for (let i = 0; i < N; i++) {
        const p = o.list[i]; if (!V[i] || (main ? line && (p.noLine || p.depthOnly) : p.noSh || p.depthOnly)) continue;
        if (main) { const v = p.depthOnly ? 0 : 1; if (v !== vis) { vis = v; gl.colorMask(!!v, !!v, !!v, !!v); } if (p.mat !== mat) { mat = p.mat; const j = mat * 4; gl.uniform4f(u.uC, M.C[j], M.C[j + 1], M.C[j + 2], M.C[j + 3]); if (!line) { gl.uniform4f(u.uD, M.D[j], M.D[j + 1], M.D[j + 2], 0); gl.uniform4f(u.uE, M.E[j], M.E[j + 1], M.E[j + 2], M.E[j + 3]); } } const q = p.part || 0; if (q !== part) { part = q; gl.uniform1f(u.uPart, q); } }
        const f = p.flip ? 1 : 0, a = p.at || 0; if (f !== flip) { flip = f; gl.frontFace(!!f !== (main && fy < 0) ? gl.CW : gl.CCW); } if (a !== at) { at = a; gl.uniform1i(u.uO, a); } gl.bindVertexArray(V[i]); gl.drawElements(gl.TRIANGLES, CG_LIB[p.m].f, gl.UNSIGNED_SHORT, 0);
      } if (!vis) gl.colorMask(true, true, true, true);
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shf); gl.viewport(0, 0, this.shN, this.shN); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.shp.p); gl.uniform4fv(this.shp.u.uB, o.bones); gl.uniformMatrix4fv(this.shp.u.uSM, false, SM); gl.cullFace(gl.FRONT); each(this.shp, this.shp.u, false);
    const lc = o.lineC || CG_LINE; if (tgt) { gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.clearColor(lc[0], lc[1], lc[2], 0); } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); }
    gl.viewport(0, Y0, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.max(0, Y0 - 2), W + 2, H + 2); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.scissor(0, Y0, W, H); const P = this.main, u = P.u; gl.useProgram(P.p); gl.uniform4fv(u.uB, o.bones);
    gl.uniform4f(u.uV, o.ox, o.oy, o.k, 1 / 80); gl.uniform4f(u.uW, 2 / W, fy * 2 / H, -1, -fy); gl.uniform2f(u.uPit, ct, st); gl.uniformMatrix4fv(u.uSM, false, SM); gl.uniform1f(u.uShPx, 1 / this.shN); gl.uniform3fv(u.uL, lv); gl.uniform3fv(u.uKey, L.key); gl.uniform3fv(u.uSky, L.sky); gl.uniform3fv(u.uGnd, L.gnd); gl.uniform4fv(u.uRim, L.rim); gl.uniform3fv(u.uRimD, L.rv || (L.rv = V3.norm(L.rimD))); gl.uniform3fv(u.uShT, L.sh);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.sht); gl.uniform1i(u.uSh, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fT || this.blankT); gl.uniform1i(u.uFace, 1); gl.uniform1f(u.uFaceOn, fT ? o.faceK || 1 : 0); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, cT || this.blankT); gl.uniform1i(u.uCoat, 2); if (o.bump) gl.uniform4fv(u.uBmp, o.bump); gl.uniform1f(u.uMo, o.mo || 0); gl.uniform1f(u.uFlr, o.floor === undefined ? -1e4 : o.floor); if (o.leg) gl.uniform4fv(u.uLeg, o.leg);
    if (o.sock) { gl.uniform4f(u.uSock, ...hex3(o.sock.c), o.sock.boot ? 2 : 1); gl.uniform4f(u.uToe, ...hex3(o.sock.toe || o.sock.c), o.sock.toe ? 1 : 0); } else gl.uniform4f(u.uSock, 0, 0, 0, 0);
    gl.cullFace(gl.BACK); gl.uniform1f(u.uLine, 0); each(P, u, true); if (o.line > 0) { gl.cullFace(gl.FRONT); gl.uniform1f(u.uLine, o.line); gl.uniform4fv(u.uLineC, lc); each(P, u, true, true); }
    gl.colorMask(true, true, true, true); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    if (!tgt) return this.cv;
    if (tgt.w !== W || tgt.h !== H || !tgt.t) { if (tgt.t) gl.deleteTexture(tgt.t); if (!tgt.f) tgt.f = gl.createFramebuffer(); tgt.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tgt.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.texP(false); gl.bindFramebuffer(gl.FRAMEBUFFER, tgt.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tgt.t, 0); tgt.w = W; tgt.h = H; }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, tgt.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return tgt;
  }
  msaa(W, H) {
    const gl = this.gl;
    let m = this.ms;
    if (m && m.w >= W && m.h >= H) return m;
    const w = Math.max(512, W, m ? m.w : 0), h = Math.max(512, H, m ? m.h : 0);
    if (m) {
      gl.deleteRenderbuffer(m.c); gl.deleteRenderbuffer(m.d); gl.deleteFramebuffer(m.f);
    }
    // SwiftShader 在移動中的角色重新取樣時可能中斷。只改角色中間貼圖，
    // 場景、陰影、毛色和角色本身的解析度仍由原本的畫質設定決定。
    let n = 0;
    if (!GL3.software86) {
      const counts = fmt => gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES) || [];
      const ds = counts(gl.DEPTH_COMPONENT24);
      n = counts(gl.RGBA8).find(v => v > 1 && v <= 4 && ds.includes(v)) || 0;
    }
    m = this.ms = { w, h, n, f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() };
    gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
    const attach = (buffer, format, slot) => {
      gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
      if (m.n) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, m.n, format, w, h);
      else gl.renderbufferStorage(gl.RENDERBUFFER, format, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, buffer);
    };
    const allocate = () => {
      attach(m.c, gl.RGBA8, gl.COLOR_ATTACHMENT0);
      attach(m.d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT);
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    };
    allocate();
    const complete = () => gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    if (n && !complete()) { m.n = 0; allocate(); }
    if (!complete()) {
      // 共用目標連單次取樣也無法配置時，保留另一張畫布上的立體角色。
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteRenderbuffer(m.c); gl.deleteRenderbuffer(m.d); gl.deleteFramebuffer(m.f);
      this.ok = false;
      return this.ms = null;
    }
    return m;
  }
}
const CG_LINE = [0.16, 0.08, 0.12, 0.45], CG = new CharGL(), CGW = new CharGL({ shN: 512, coatN: 1024, coatMax: 10, coatS: 1024, faceN: 256, faceMax: 32 });   // CG：疊在上面的 2D 畫面；CGW：3D 場景裡

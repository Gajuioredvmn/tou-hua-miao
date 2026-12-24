# 用基本形堆出道具（小發財車、泡茶桌），從六個方向「拍照」當貼圖：顏色、角落的陰影、邊線都直接畫進去
# 用法：python3 bakeprop.py out.js  →  輸出跟 modeldata.js 一樣的格式
import sys, json, base64, io, math, numpy as np
sys.path.insert(0, '/home/claude/m3'); from sk import S, mesh, ao, I34, rot
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def union(parts):
    s = S()
    for _, p, _ in parts: s.push(); s.P += p.P; s.pop('+')
    return s
class G:   # 同時記兩份：S（拿來算顏色、陰影）、方盒（拿來做網格，平的地方才會真的平）
    def __init__(s): s.S = S(); s.B = []
    def box(s, c, h, r=0.3, ch=None): s.S.box(c, h, r); s.B.append((np.array(c, float), np.array(h, float), r if ch is None else ch)); return s
    @property
    def P(s): return s.S.P
    def d(s, p): return s.S.d(p)
def boxquads(c, h, r):   # 倒角方盒：六個大面＋十二條邊＋八個角
    Q = []; r = min(r * 0.75, *(h * 0.45)); ax = np.eye(3)
    for a in range(3):
        b, e = (a + 1) % 3, (a + 2) % 3
        for q in (-1, 1): n = ax[a] * q; o = c + n * h[a]; u = ax[b] * (h[b] - r); w = ax[e] * (h[e] - r) * q; Q.append(([o - u - w, o + u - w, o + u + w, o - u + w], n))
        if r > 0.02:
            for q in (-1, 1):
                for t in (-1, 1):
                    n = (ax[b] * q + ax[e] * t) / math.sqrt(2); l = ax[a] * (h[a] - r); p0 = c + ax[b] * q * h[b] + ax[e] * t * (h[e] - r); p1 = c + ax[b] * q * (h[b] - r) + ax[e] * t * h[e]; k = [p0 - l, p0 + l, p1 + l, p1 - l]; Q.append((k if np.cross(k[1] - k[0], k[3] - k[0]) @ n > 0 else k[::-1], n))
    if r > 0.02:
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1): s = np.array([sx, sy, sz], float); k = [c + s * (h - r) + ax[i] * s[i] * r for i in range(3)]; n = s / math.sqrt(3); k = k if np.cross(k[1] - k[0], k[2] - k[0]) @ n > 0 else k[::-1]; Q.append(([k[0], k[1], k[2], k[2]], n))
    return Q
# 視角：名稱、看的方向(往哪看)、右、上
VIEWS = {'z+': ((0, 0, -1), (1, 0, 0), (0, 1, 0)), 'z-': ((0, 0, 1), (-1, 0, 0), (0, 1, 0)), 'x+': ((-1, 0, 0), (0, 0, -1), (0, 1, 0)), 'x-': ((1, 0, 0), (0, 0, 1), (0, 1, 0)), 'y+': ((0, -1, 0), (1, 0, 0), (0, 0, -1)), 'y-': ((0, 1, 0), (1, 0, 0), (0, 0, 1))}
def noise(h, w, seed, cell):
    r = np.random.RandomState(seed); a = r.rand(h // cell + 3, w // cell + 3).astype(np.float32); im = Image.fromarray((a * 255).astype(np.uint8)).resize((w + cell * 2, h + cell * 2), Image.BICUBIC); return np.asarray(im, np.float32)[cell:cell + h, cell:cell + w] / 255
def shoot(U, parts, lo, hi, view, ppu, seed=1):
    d, r, u = [np.array(v, np.float32) for v in VIEWS[view]]; c = (lo + hi) / 2; hw = abs(np.dot(r, hi - lo)) / 2; hh = abs(np.dot(u, hi - lo)) / 2; dep = abs(np.dot(d, hi - lo)) / 2 + 1
    W = int(math.ceil(hw * 2 * ppu)); H = int(math.ceil(hh * 2 * ppu)); xs = (np.arange(W) + 0.5) / ppu - hw; ys = hh - (np.arange(H) + 0.5) / ppu; X, Y = np.meshgrid(xs, ys)
    P = (c + X[..., None] * r + Y[..., None] * u - d * dep).reshape(-1, 3).astype(np.float32); t = np.zeros(len(P), np.float32); alive = np.ones(len(P), bool); hit = np.zeros(len(P), bool)
    for _ in range(120):
        ix = np.where(alive)[0]
        if not len(ix): break
        q = P[ix] + d * t[ix, None]; s = U.d(q); h = s < 0.02; hit[ix[h]] = True; t[ix] += np.maximum(s, 0.01) * 0.9; al = ~h & (t[ix] < dep * 2); alive[ix] = al
    Q = (P + d * t[:, None]).astype(np.float32); D = np.stack([p.d(Q) for _, p, _ in parts], 1); m = D.argmin(1); N = U.grad(Q, 0.05); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6)
    A = np.ones(len(P), np.float32); ih = np.where(hit)[0]; A[ih] = ao([(U, I34)], (Q[ih] + N[ih] * 0.05).astype(np.float32), N[ih].astype(np.float32), 40, 5.0)
    base = np.stack([rgb(p[2]) for p in parts]); C = base[m]; k = (0.42 + 0.58 * np.clip(A, 0, 1) ** 0.85)[:, None]; C = C * k
    C = C.reshape(H, W, 3); M = np.where(hit, m, -1).reshape(H, W); Z = np.where(hit, t, 99).reshape(H, W); NN = N.reshape(H, W, 3)
    n = noise(H, W, seed, 26) * 0.6 + noise(H, W, seed + 9, 9) * 0.4; C *= (0.93 + 0.14 * n)[..., None]
    # 稜線亮一點、交界畫深一點（像手繪）
    e = np.zeros((H, W), np.float32); f = np.zeros((H, W), np.float32)
    for dy, dx in ((0, 1), (1, 0)):
        a = np.roll(M, (dy, dx), (0, 1)) != M; b = np.abs(np.roll(Z, (dy, dx), (0, 1)) - Z) > 0.35; e = np.maximum(e, (a | b).astype(np.float32)); f = np.maximum(f, np.clip((1 - (np.roll(NN, (dy, dx), (0, 1)) * NN).sum(-1)) * 1.6, 0, 1))
    E = np.asarray(Image.fromarray((e * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(ppu * 0.06)), np.float32) / 255; F = np.asarray(Image.fromarray((f * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(ppu * 0.05)), np.float32) / 255
    C = C * (1 - np.clip(E * 1.5, 0, 0.62))[..., None]; C = C + (1 - C) * np.clip(F * 0.5, 0, 0.22)[..., None]
    # 沒打到的地方往外抹，避免邊緣漏出底色
    C[~hit.reshape(H, W)] = 0.36
    im = Image.fromarray((np.clip(C, 0, 1) * 255).astype(np.uint8)); mk = Image.fromarray((hit.reshape(H, W) * 255).astype(np.uint8))
    for _ in range(3):
        bl = im.filter(ImageFilter.GaussianBlur(3)); bm = mk.filter(ImageFilter.GaussianBlur(3)); a = np.asarray(bl, np.float32); w = np.asarray(bm, np.float32)[..., None] / 255; src = np.asarray(im, np.float32); ma = np.asarray(mk, np.float32)[..., None] / 255
        im = Image.fromarray(np.clip(np.where(ma > 0.5, src, np.where(w > 0.02, a, src)), 0, 255).astype(np.uint8)); mk = Image.fromarray(((np.asarray(mk) > 127) | (w[..., 0] > 0.3)).astype(np.uint8) * 255)
    return dict(im=im, Z=Z, W=W, H=H, ppu=ppu, c=c, hw=hw, hh=hh, dep=dep, d=d, r=r, u=u)
def autoatlas(R, n):   # 把每個方向的照片排進一張圖
    I = sorted(list(R.items()) + [('pal', (n * 12 + 2, 66))], key=lambda e: -e[1][1]); best = None
    for W in range(max(w for _, (w, _) in I), 1100, 8):
        x = y = rh = 0; pos = {}; shelves = []
        for k, (w, h) in I:
            for sh in shelves:   # 有空位的架子先塞
                if sh[2] + w <= W and h <= sh[1]: pos[k] = (sh[2], sh[0]); sh[2] += w + 2; break
            else: y = sum(s[1] + 2 for s in shelves); shelves.append([y, h, w + 2]); pos[k] = (0, y)
        H = sum(s[1] + 2 for s in shelves); W8, H8 = (W + 7) // 8 * 8, (H + 7) // 8 * 8; a = W8 * H8 * (1 + 0.15 * max(W8 / H8, H8 / W8))
        if H8 <= 1100 and (best is None or a < best[0]): best = (a, W8, H8, pos)
    return best[1:]
def uv_of(V, p): q = p - V['c']; return ((q @ V['r'] + V['hw']) * V['ppu'], (V['hh'] - q @ V['u']) * V['ppu'], q @ V['d'] + V['dep'])
def bake(name, parts, lo, hi, h, tris, ppu, atlas, paint=None, scale=0.1, q=84, share=None, agg=6.0, nk=0.55):   # nk：頂點法線跟面差多少以內才用（方方的家具用 0.93，大平面才不會有怪怪的陰影）
    lo, hi = np.array(lo, np.float32), np.array(hi, np.float32); U = union(parts); share = share or {}; quads = []
    if any(isinstance(p, G) for _, p, _ in parts):   # 方盒的部分直接用方盒；圓的東西才算等值面
        for i, (_, p, _) in enumerate(parts):
            if isinstance(p, G): quads += [(q, m, i) for c, hh, r in p.B for q, m in boxquads(c, hh, r)]
        rest = [p for p in parts if not isinstance(p[1], G)]; v, n, f = mesh(union(rest), lo - 0.6, hi + 0.6, h, tris, agg=agg) if rest else (np.zeros((0, 3), np.float32), np.zeros((0, 3), np.float32), np.zeros((0, 3), np.int32))
    else: v, n, f = mesh(U, lo - 0.6, hi + 0.6, h, tris, agg=agg)
    print(name, 'v', len(v), 'f', len(f), '方盒面', len(quads))
    VW = {k: shoot(U, parts, lo, hi, k, p, 3 + i) for i, (k, p) in enumerate(ppu.items())}
    if paint: paint(VW)
    AW, AH, pos = atlas or autoatlas({k: (VW[k]['W'], VW[k]['H']) for k in VW}, len(parts)); img = Image.new('RGB', (AW, AH), (90, 90, 90)); [img.paste(VW[k]['im'], pos[k]) for k in VW]
    print('  圖的位置', {k: v for k, v in pos.items()}, '左上', round(float(lo[0]),2), round(float(hi[1]),2))
    # 看不到的面（車斗裡面…）：用色票，深淺＝陰影
    px, py = pos['pal']; cw = 12; ch = 64
    for i, p in enumerate(parts):
        c = rgb(p[2]); [img.paste(tuple(int(255 * x) for x in np.clip(c * (0.42 + 0.58 * (y / (ch - 1)) ** 0.85), 0, 1)), (px + i * cw, py + y, px + (i + 1) * cw, py + y + 1)) for y in range(ch)]
    A = ao([(U, I34)], (v + n * 0.05).astype(np.float32), n.astype(np.float32), 48, 5.0) if len(v) else []; D = np.stack([p.d(v.astype(np.float32)) for _, p, _ in parts], 1).argmin(1) if len(v) else []
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]) if len(f) else np.zeros((0, 3)); fn = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-9); ax = np.abs(fn).argmax(1) if len(f) else []; P, N, T = [], [], []; hid = 0
    for i, tri in enumerate(f):
        k = 'xyz'[ax[i]] + ('+' if fn[i, ax[i]] > 0 else '-'); kk = share.get(k, k); ok = kk in VW; uv = []
        if ok:
            V = VW[kk]
            for a in tri:
                p = v[a].copy()
                if kk != k: p['xyz'.index(k[0])] = 2 * V['c']['xyz'.index(k[0])] - p['xyz'.index(k[0])]
                x, y, z = uv_of(V, p); xi, yi = int(np.clip(x, 0, V['W'] - 1)), int(np.clip(y, 0, V['H'] - 1)); s = V['Z'][max(0, yi - 2):yi + 3, max(0, xi - 2):xi + 3]
                if z > s.max() + 0.5 if s.max() < 90 else z > s.min() + 0.9: ok = False
                uv.append(((np.clip(x, 0.5, V['W'] - 0.5) + pos[kk][0]) / AW, (np.clip(y, 0.5, V['H'] - 0.5) + pos[kk][1]) / AH))
        if ok:   # 三角形裡面也多看幾點：一半藏在別的面後面的，不要貼到外面那張圖
            t0, t1, t2 = [v[a].copy() for a in tri]
            for w in ((1/3, 1/3, 1/3), (0.6, 0.2, 0.2), (0.2, 0.6, 0.2), (0.2, 0.2, 0.6), (0.46, 0.46, 0.08), (0.46, 0.08, 0.46), (0.08, 0.46, 0.46)):
                p = t0 * w[0] + t1 * w[1] + t2 * w[2]
                if kk != k: p['xyz'.index(k[0])] = 2 * V['c']['xyz'.index(k[0])] - p['xyz'.index(k[0])]
                x, y, z = uv_of(V, p); s = V['Z'][int(np.clip(y, 0, V['H'] - 1)), int(np.clip(x, 0, V['W'] - 1))]
                if z > s + 0.45 and s < 90: ok = False; break
        if not ok: hid += 1; m = np.bincount(D[tri]).argmax(); uv = [((px + (m + 0.5) * cw) / AW, (py + 1 + (ch - 2.5) * float(np.clip(A[a], 0, 1))) / AH) for a in tri]
        for a, t in zip(tri, uv):
            nn = n[a] if (n[a] @ fn[i]) > nk else fn[i]; P.append(v[a]); N.append(nn); T.append(t)
    def cell(q, m, i, dep):
        a = int(np.abs(m).argmax()); k = 'xyz'[a] + ('+' if m[a] > 0 else '-'); kk = share.get(k, k); S5 = [(0, 0), (1, 0), (1, 1), (0, 1), (.5, .5), (.5, .04), (.5, .96), (.04, .5), (.96, .5)]; at = lambda s, t: (q[0] * (1 - s) + q[1] * s) * (1 - t) + (q[3] * (1 - s) + q[2] * s) * t; vis = []
        if kk in VW:
            V = VW[kk]
            for s, t in S5:
                p = at(min(max(s, 0.02), 0.98), min(max(t, 0.02), 0.98)).astype(np.float32)
                if kk != k: p[a] = 2 * V['c'][a] - p[a]
                x, y, z = uv_of(V, p); sz = V['Z'][max(0, int(np.clip(y, 0, V['H'] - 1)) - 1):int(np.clip(y, 0, V['H'] - 1)) + 2, max(0, int(np.clip(x, 0, V['W'] - 1)) - 1):int(np.clip(x, 0, V['W'] - 1)) + 2]; vis.append(z < sz.max() + 0.35 if sz.max() < 90 else z < sz.min() + 0.6)
        side = max(np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[3] - q[0]))
        if vis and not all(vis) and any(vis) and dep < 4 and side > 0.7:
            u, w = np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[3] - q[0]); cu = [0, .5, 1] if u > w * 0.6 else [0, 1]; cw = [0, .5, 1] if w > u * 0.6 else [0, 1]
            for a0, a1 in zip(cu, cu[1:]):
                for b0, b1 in zip(cw, cw[1:]): cell([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], m, i, dep + 1)
            return
        T4 = []
        if vis and sum(vis) >= len(vis) - 1:
            for p in q:
                p = np.array(p, np.float32)
                if kk != k: p[a] = 2 * VW[kk]['c'][a] - p[a]
                x, y, z = uv_of(VW[kk], p); T4.append(((np.clip(x, 0.5, VW[kk]['W'] - 0.5) + pos[kk][0]) / AW, (np.clip(y, 0.5, VW[kk]['H'] - 0.5) + pos[kk][1]) / AH))
        else: o = ao([(U, I34)], np.array([np.array(p) * 0.94 + sum(q) / 4 * 0.06 + m * 0.06 for p in q], np.float32), np.array([m] * 4, np.float32), 40, 5.0); T4 = [((px + (i + 0.5) * cw_) / AW, (py + 1 + (ch - 2.5) * float(np.clip(v_, 0, 1))) / AH) for v_ in o]
        for t in ((0, 1, 2), (0, 2, 3)):
            if t == (0, 2, 3) and np.allclose(q[2], q[3]): continue
            for j in t: P.append(np.array(q[j], float)); N.append(m); T.append(T4[j])
    cw_ = cw
    for q4, m4, i4 in quads: cell(q4, m4, i4, 0)
    P = np.array(P) * scale; N = np.array(N); T = np.array(T); sc = float(np.abs(P).max()); Pq = np.round(P / sc * 32767).astype('<i2'); Nq = np.round(N * 127).astype('i1'); Uq = np.clip(np.round(T * 65535), 0, 65535).astype('<u2')
    key = np.concatenate([Pq.astype(int), (Nq // 8).astype(int), Uq.astype(int) // 16], 1); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); first = np.full(len(ix), 10 ** 9)
    np.minimum.at(first, inv, np.arange(len(inv))); o = np.argsort(first); r = np.empty_like(o); r[o] = np.arange(len(o)); ix = ix[o]; inv = r[inv]
    b = io.BytesIO(); img.save(b, 'JPEG', quality=q, optimize=True); img.save('/home/claude/props/%s.png' % name); e = lambda a: base64.b64encode(a.tobytes()).decode(); d = dict(s=sc, nv=len(ix), p=e(Pq[ix]), n=e(Nq[ix]), u=e(Uq[ix]), i=e(inv.astype('<u2')), t=base64.b64encode(b.getvalue()).decode())
    print('  頂點', len(ix), '看不到的面', hid, '/', len(f), '貼圖', len(b.getvalue()) // 1024, 'KB 全部', len(json.dumps(d)) // 1024, 'KB  s=', round(sc, 4)); return d
class Pen:   # 直接用模型的座標在某一面上畫
    def __init__(s, V, ax=(0, 1)): s.V = V; s.K = 3; s.im = V['im'].resize((V['W'] * 3, V['H'] * 3), Image.LANCZOS).convert('RGBA'); s.o = Image.new('RGBA', s.im.size, (0, 0, 0, 0)); s.g = ImageDraw.Draw(s.o); s.cl = None
    def clip(s, x0=None, y0=None, x1=None, y1=None): A = s.p(x0, y0) if x0 is not None else None; B = s.p(x1, y1) if A else None; s.cl = None if not A else (int(min(A[0], B[0])), int(min(A[1], B[1])), int(max(A[0], B[0])), int(max(A[1], B[1])))   # 只畫在這一塊裡面
    def p(s, a, b): V = s.V; r = V['r']; c = V['c']; i = int(np.abs(r).argmax()); j = int(np.abs(V['u']).argmax()); return (((a - c[i]) * r[i] + V['hw']) * V['ppu'] * s.K, (V['hh'] - (b - c[j]) * V['u'][j]) * V['ppu'] * s.K)
    def poly(s, pts, col, a=255): s._add(lambda g: g.polygon([s.p(*q) for q in pts], fill=s.c(col, a)))
    def line(s, pts, col, w, a=255): L = [s.p(*q) for q in pts]; ww = max(1, int(w * s.V['ppu'] * s.K)); s._add(lambda g: (g.line(L, fill=s.c(col, a), width=ww, joint='curve'), [g.ellipse((x - ww / 2, y - ww / 2, x + ww / 2, y + ww / 2), fill=s.c(col, a)) for x, y in (L[0], L[-1])]))
    def rr(s, x0, y0, x1, y1, r, col, a=255, outline=None, w=0): A = s.p(x0, y0); B = s.p(x1, y1); bx = (min(A[0], B[0]), min(A[1], B[1]), max(A[0], B[0]), max(A[1], B[1])); k = s.V['ppu'] * s.K; s._add(lambda g: g.rounded_rectangle(bx, r * k, fill=s.c(col, a) if col else None, outline=s.c(outline, 255) if outline else None, width=max(1, int(w * k)) if outline else 0))
    def dot(s, x, y, r, col, a=255): c = s.p(x, y); k = r * s.V['ppu'] * s.K; s._add(lambda g: g.ellipse((c[0] - k, c[1] - k, c[0] + k, c[1] + k), fill=s.c(col, a)))
    def text(s, x, y, t, size, col, sp=0, stroke=None): k = s.V['ppu'] * s.K; f = ImageFont.truetype(FONT, int(size * k), index=3); c = s.p(x, y); s._add(lambda g: g.text(c, t, font=f, fill=s.c(col, 255), anchor='mm', stroke_width=int(stroke[1] * k) if stroke else 0, stroke_fill=s.c(stroke[0], 255) if stroke else None))
    def c(s, col, a): v = (rgb(col) * 255).astype(int); return (int(v[0]), int(v[1]), int(v[2]), int(a))
    def _add(s, fn):
        o = Image.new('RGBA', s.im.size, (0, 0, 0, 0)); fn(ImageDraw.Draw(o))
        if s.cl: m = Image.new('RGBA', o.size, (0, 0, 0, 0)); m.paste(o.crop(s.cl), s.cl[:2]); o = m
        s.o = Image.alpha_composite(s.o, o)
    def done(s, mul=True):   # 畫上去的東西也吃到原本的陰影
        b = np.asarray(s.im.convert('RGB'), np.float32) / 255; o = np.asarray(s.o, np.float32) / 255; a = o[..., 3:]; s.V['im'] = Image.fromarray((np.clip(b * (1 - a) + o[..., :3] * a, 0, 1) * 255).astype(np.uint8)).resize((s.V['W'], s.V['H']), Image.LANCZOS)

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
def uv_of(V, p): q = p - V['c']; return ((q @ V['r'] + V['hw']) * V['ppu'], (V['hh'] - q @ V['u']) * V['ppu'], q @ V['d'] + V['dep'])
def bake(name, parts, lo, hi, h, tris, ppu, atlas, paint=None, scale=0.1, q=84, share=None, agg=6.0):
    lo, hi = np.array(lo, np.float32), np.array(hi, np.float32); U = union(parts); v, n, f = mesh(U, lo - 0.6, hi + 0.6, h, tris, agg=agg); print(name, 'v', len(v), 'f', len(f)); share = share or {}
    VW = {k: shoot(U, parts, lo, hi, k, p, 3 + i) for i, (k, p) in enumerate(ppu.items())}
    if paint: paint(VW)
    AW, AH, pos = atlas; img = Image.new('RGB', (AW, AH), (90, 90, 90)); [img.paste(VW[k]['im'], pos[k]) for k in VW]
    # 看不到的面（車斗裡面…）：用色票，深淺＝陰影
    px, py = pos['pal']; cw = 12; ch = 64
    for i, p in enumerate(parts):
        c = rgb(p[2]); [img.paste(tuple(int(255 * x) for x in np.clip(c * (0.42 + 0.58 * (y / (ch - 1)) ** 0.85), 0, 1)), (px + i * cw, py + y, px + (i + 1) * cw, py + y + 1)) for y in range(ch)]
    A = ao([(U, I34)], (v + n * 0.05).astype(np.float32), n.astype(np.float32), 48, 5.0); D = np.stack([p.d(v.astype(np.float32)) for _, p, _ in parts], 1).argmin(1)
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-9); ax = np.abs(fn).argmax(1); P, N, T = [], [], []; hid = 0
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
            nn = n[a] if (n[a] @ fn[i]) > 0.55 else fn[i]; P.append(v[a]); N.append(nn); T.append(t)
    P = np.array(P) * scale; N = np.array(N); T = np.array(T); sc = float(np.abs(P).max()); Pq = np.round(P / sc * 32767).astype('<i2'); Nq = np.round(N * 127).astype('i1'); Uq = np.clip(np.round(T * 65535), 0, 65535).astype('<u2')
    key = np.concatenate([Pq.astype(int), (Nq // 8).astype(int), Uq.astype(int) // 16], 1); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); first = np.full(len(ix), 10 ** 9)
    np.minimum.at(first, inv, np.arange(len(inv))); o = np.argsort(first); r = np.empty_like(o); r[o] = np.arange(len(o)); ix = ix[o]; inv = r[inv]
    b = io.BytesIO(); img.save(b, 'JPEG', quality=q, optimize=True); img.save('/home/claude/props/%s.png' % name); e = lambda a: base64.b64encode(a.tobytes()).decode(); d = dict(s=sc, nv=len(ix), p=e(Pq[ix]), n=e(Nq[ix]), u=e(Uq[ix]), i=e(inv.astype('<u2')), t=base64.b64encode(b.getvalue()).decode())
    print('  頂點', len(ix), '看不到的面', hid, '/', len(f), '貼圖', len(b.getvalue()) // 1024, 'KB 全部', len(json.dumps(d)) // 1024, 'KB  s=', round(sc, 4)); return d
class Pen:   # 直接用模型的座標在某一面上畫
    def __init__(s, V, ax=(0, 1)): s.V = V; s.K = 3; s.im = V['im'].resize((V['W'] * 3, V['H'] * 3), Image.LANCZOS).convert('RGBA'); s.o = Image.new('RGBA', s.im.size, (0, 0, 0, 0)); s.g = ImageDraw.Draw(s.o)
    def p(s, a, b): V = s.V; r = V['r']; c = V['c']; i = int(np.abs(r).argmax()); j = int(np.abs(V['u']).argmax()); return (((a - c[i]) * r[i] + V['hw']) * V['ppu'] * s.K, (V['hh'] - (b - c[j]) * V['u'][j]) * V['ppu'] * s.K)
    def poly(s, pts, col, a=255): s._add(lambda g: g.polygon([s.p(*q) for q in pts], fill=s.c(col, a)))
    def line(s, pts, col, w, a=255): L = [s.p(*q) for q in pts]; ww = max(1, int(w * s.V['ppu'] * s.K)); s._add(lambda g: (g.line(L, fill=s.c(col, a), width=ww, joint='curve'), [g.ellipse((x - ww / 2, y - ww / 2, x + ww / 2, y + ww / 2), fill=s.c(col, a)) for x, y in (L[0], L[-1])]))
    def rr(s, x0, y0, x1, y1, r, col, a=255, outline=None, w=0): A = s.p(x0, y0); B = s.p(x1, y1); bx = (min(A[0], B[0]), min(A[1], B[1]), max(A[0], B[0]), max(A[1], B[1])); k = s.V['ppu'] * s.K; s._add(lambda g: g.rounded_rectangle(bx, r * k, fill=s.c(col, a) if col else None, outline=s.c(outline, 255) if outline else None, width=max(1, int(w * k)) if outline else 0))
    def dot(s, x, y, r, col, a=255): c = s.p(x, y); k = r * s.V['ppu'] * s.K; s._add(lambda g: g.ellipse((c[0] - k, c[1] - k, c[0] + k, c[1] + k), fill=s.c(col, a)))
    def text(s, x, y, t, size, col, sp=0, stroke=None): k = s.V['ppu'] * s.K; f = ImageFont.truetype(FONT, int(size * k), index=3); c = s.p(x, y); s._add(lambda g: g.text(c, t, font=f, fill=s.c(col, 255), anchor='mm', stroke_width=int(stroke[1] * k) if stroke else 0, stroke_fill=s.c(stroke[0], 255) if stroke else None))
    def c(s, col, a): v = (rgb(col) * 255).astype(int); return (int(v[0]), int(v[1]), int(v[2]), int(a))
    def _add(s, fn): o = Image.new('RGBA', s.im.size, (0, 0, 0, 0)); fn(ImageDraw.Draw(o)); s.o = Image.alpha_composite(s.o, o)
    def done(s, mul=True):   # 畫上去的東西也吃到原本的陰影
        b = np.asarray(s.im.convert('RGB'), np.float32) / 255; o = np.asarray(s.o, np.float32) / 255; a = o[..., 3:]; s.V['im'] = Image.fromarray((np.clip(b * (1 - a) + o[..., :3] * a, 0, 1) * 255).astype(np.uint8)).resize((s.V['W'], s.V['H']), Image.LANCZOS)

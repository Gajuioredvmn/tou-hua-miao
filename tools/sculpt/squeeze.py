# 模型檔縮小：位置、法線、貼圖座標、索引都改成「跟前一個差多少」，高低位分開，再用 deflate 壓起來（遊戲裡用 inflateRaw 解開）
# 用法：from squeeze import sq；或  python3 squeeze.py src/modeldata.js  （原地改寫 MODEL_DATA 那一行）
import base64, json, sys, zlib, numpy as np
def raw(b):
    best = None
    for lv, st in ((9, zlib.Z_DEFAULT_STRATEGY), (9, zlib.Z_FILTERED)):
        c = zlib.compressobj(lv, zlib.DEFLATED, -15, 9, st); o = c.compress(b) + c.flush(); best = o if best is None or len(o) < len(best) else best
    return best
def two(a): return bytes((a & 255).astype(np.uint8)) + bytes((a >> 8 & 255).astype(np.uint8))
def dz(a):   # 16 位元差值（繞一圈也沒關係）→ 之字形編碼
    d = np.diff(a.astype(np.int64), prepend=0); d = ((d + 32768) & 65535) - 32768; return ((d << 1) ^ (d >> 63)) & 65535
def sq(v, qp=8, qu=8):
    if 'z' in v: return v
    b = lambda k, t: np.frombuffer(base64.b64decode(v[k]), t)
    p = b('p', np.int16).reshape(-1, 3).astype(np.int64); n = b('n', np.int8).reshape(-1, 3).astype(np.int64); u = b('u', np.uint16).reshape(-1, 2).astype(np.int64); ix = b('i', np.uint16).astype(np.int64)
    p = np.clip(np.round(p / qp), -32768 // qp, 32767 // qp).astype(np.int64); u = np.clip(np.round(u / qu), 0, 65535 // qu).astype(np.int64); o = b''
    for c in range(3): o += two(dz(p[:, c]))
    for c in range(3): o += bytes((np.diff(n[:, c], prepend=0) & 255).astype(np.uint8))
    for c in range(2): o += two(dz(u[:, c]))
    hi = 0; x = np.zeros(len(ix), np.int64)
    for q, a in enumerate(ix): x[q] = hi - a; hi += int(a == hi)
    assert x.min() >= 0; o += two(x)
    r = {k: v[k] for k in v if k not in 'pnuit'}; r.update(nv=len(p), nf=len(ix), qp=qp, qu=qu, z=base64.b64encode(raw(o)).decode(), t=v['t']); return r
if __name__ == '__main__':
    for f in sys.argv[1:]:
        s = open(f, encoding='utf-8').read(); i = s.index('const MODEL_DATA = ') + len('const MODEL_DATA = '); d, e = json.JSONDecoder().raw_decode(s[i:]); a = len(s)
        s = s[:i] + json.dumps({k: sq(v) for k, v in d.items()}, separators=(',', ':')) + s[i + e:]; open(f, 'w', encoding='utf-8').write(s); print(f, a // 1024, '→', len(s) // 1024, 'KB')

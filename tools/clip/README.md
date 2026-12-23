# 穿模檢查

看貓和人的動作有沒有「手穿進臉」「尾巴穿過身體」，還有走路時有沒有倒退、有沒有穿過別人。

1. `gcc -O3 -march=native -shared -fPIC clip.c -o libclip.so -lm`、`python3 ../../build.py`、`python3 dumplib.py`（把零件存下來）
2. 貓：`python3 rec.py bob.pkl bob`（短尾巴）或 `long`（長尾巴）→ `python3 run2.py bob.pkl 1.2 0.6`；披風：`python3 capechk.py bob.pkl`
3. 人：`python3 mrec.py men.pkl all all 2.4` → `python3 mrun.py men.pkl 1.0 0.5`；手臂會不會一格一格跳：`python3 jit.py all`
4. 走路：`python3 roam.py 1,2,3 1,2,4 40`（用搖桿讓貓在巷子裡亂走，列出誰倒退走、誰疊在一起）

需要 Python 的 `playwright`、`numpy`、`Pillow`。

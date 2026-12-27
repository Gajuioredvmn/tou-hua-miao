// 左右手共用「離拇指那一側多遠」的設定，轉向時保留另一套排列。
const Access83 = {
  key: 'thm-pads83',
  groups: ['act', 'wait', 'skills', 'extra'],
  defaults() { return { hand: 'right', portrait: {}, landscape: {} }; },
  init() {
    this.safe = $('safe'); this.prefs = this.defaults();
    try {
      const data = JSON.parse(localStorage.getItem(this.key));
      if (data?.hand === 'left') this.prefs.hand = 'left';
      for (const orientation of ['portrait', 'landscape']) for (const k of this.groups) {
        const v = data?.[orientation]?.[k];
        if (Array.isArray(v) && v.length === 2 && v.every(n => Number.isFinite(n) && n >= 0 && n <= 1))
          this.prefs[orientation][k] = v;
      }
    } catch (_) {}
    this.refresh();
    if (typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(() => this.refresh());
      this.observer.observe(this.safe);
    } else window.addEventListener('resize', () => this.refresh());
  },
  save(prefs) {
    this.prefs = prefs;
    try { localStorage.setItem(this.key, JSON.stringify(prefs)); } catch (_) {}
    this.refresh();
  },
  // 直向讓月亮在上面，橫向矮螢幕則移到技能列上方。橘貓和月亮不會同時出現。
  measure() {
    const { width, height, left, bottom } = this.safe.getBoundingClientRect();
    const orientation = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
    const w = Math.floor(width), h = Math.min(350, Math.max(148, Math.min(height - 110, Math.max(236, height * .46))));
    const small = w < 330, a = small ? 70 : 78, gap = small ? 6 : 8;
    const sk = clamp(Math.floor((w - 94 - 2 * gap) / 3), 44, small ? 54 : 60);
    const row = sk * 3 + 2 * gap;
    const items = {
      act: { w: a, h: a, x: 0, y: 12 },
      wait: { w: 78, h: 42, x: 0, y: 22 + a },
      skills: { w: row, h: sk + 9, x: 92, y: 12 },
      extra: { w: 74, h: 78, x: 2, y: 74 + a }
    };
    if (h < items.extra.y + 78) Object.assign(items.extra, { x: 92, y: sk + 32 });
    if (h < items.extra.y + 78) Object.assign(items.extra, { x: 104 + row, y: 12 });
    if (w < 92 + row && h >= 235) {
      Object.assign(items.extra, { x: 92, y: 12 });
      Object.assign(items.skills, { x: 0, y: 145 });
    }
    return { w, h, left, bottom, orientation, items, sk, gap, a };
  },
  // 在碰撞邊界找距離手指最近的位置。替數量徽章、橘貓體力和按壓陰影保留空隙。
  fit(box, x, y, others, m) {
    const X = clamp(x, 0, Math.max(0, m.w - box.w)), Y = clamp(y, 10, Math.max(10, m.h - box.h));
    const xs = [X, 0, m.w - box.w], ys = [Y, 10, m.h - box.h];
    for (const b of others) {
      xs.push(b.x - box.w - 12, b.x + b.w + 12);
      ys.push(b.y - box.h - 10, b.y + b.h + 10);
    }
    let best = Infinity, pos;
    for (const u of xs) for (const v of ys) {
      const dist = (X - u) ** 2 + (Y - v) ** 2;
      if (dist >= best || u < 0 || v < 10 || u + box.w > m.w || v + box.h > m.h) continue;
      if (others.some(b => u < b.x+b.w+12 && b.x < u+box.w+12 && v < b.y+b.h+10 && b.y < v+box.h+10)) continue;
      best = dist; pos = { ...box, x: u, y: v };
    }
    return pos;
  },
  layout(m, prefs) {
    const placed = {};
    for (const k of this.groups) {
      const saved = prefs[m.orientation][k], b = m.items[k];
      const x = saved ? saved[0] * (m.w - b.w) : b.x;
      const y = saved ? 10 + saved[1] * (m.h - b.h - 10) : b.y;
      const p = this.fit(b, x, y, Object.values(placed), m);
      if (!p) return m.items; // 旋轉到極窄的視窗時，保留偏好，暫用預設。
      placed[k] = p;
    }
    return placed;
  },
  paint(el, m, boxes) {
    el.dataset.hand83 = this.prefs.hand;
    const set = (key, val) => el.style.setProperty('--pad-' + key, val + 'px');
    set('size', m.a); set('skill', m.sk); set('gap', m.gap);
    const used = Math.max(...Object.values(boxes).map(b => b.x + b.w)) + 12;
    set('occupied', used);
    el.classList.toggle('room83', m.w - used >= 190 && m.orientation === 'landscape');
    for (const [k, b] of Object.entries(boxes)) {
      set(k + '-x', b.x); set(k + '-y', b.y); set(k + '-top', b.y + b.h);
    }
  },
  // 分店會依裝修、店長及字型增加或減少按鈕，只在面板改變時重算安全位置。
  branch(panel) {
    this.store = panel;
    this.observer?.observe(panel);
    this.storeChanges = new MutationObserver(() => this.refresh());
    this.storeChanges.observe(panel, { childList:true, attributes:true, attributeFilter:['hidden'] });
  },
  clearStore(m, boxes) {
    const panel = this.store;
    if (!panel || panel.hidden) return boxes;
    const blocked = [];
    for (const node of panel.querySelectorAll('.fs-board,.sw-btn,.fs-btns,.fs-tag')) {
      const r = node.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const x = this.prefs.hand === 'left' ? r.left - m.left : m.left + m.w - r.right;
      blocked.push({ x, y:m.bottom - r.bottom, w:r.width, h:r.height+3 });
    }
    // 此處只有「跳／下來」鍵。現場避讓不會改寫玩家儲存的直橫向設定。
    const b = boxes.act, x = b.x, y = b.y;
    const safe = this.fit(b, x, y, blocked, m);
    if (safe) return { ...boxes, act:safe };
    const above = Math.max(10, ...blocked.map(r => r.y + r.h + 10));
    return { ...boxes, act:{ ...b, x:0, y:above } };
  },
  refresh() {
    const m = this.measure();
    this.safe.dataset.hand83 = this.prefs.hand;
    this.safe.classList.toggle('wide84',m.w >= 430);
    this.paint(this.safe, m, this.clearStore(m, this.layout(m, this.prefs)));
    const d = this.edit;
    if (!d) return;
    d.drag = null; d.m = m; d.boxes = this.layout(m, d.draft);
    Object.assign(d.board.style, { left: m.left+'px', top: (m.bottom-m.h)+'px', width: m.w+'px', height: m.h+'px' });
    d.label.textContent = (this.prefs.hand === 'left' ? '左手' : '右手') + '・' + (m.orientation === 'portrait' ? '直向' : '橫向');
    this.paint(d.board, m, d.boxes);
  },
  move(d, k, x, y) {
    const others = this.groups.filter(i => i !== k).map(i => d.boxes[i]);
    const b = d.boxes[k] = this.fit(d.boxes[k], x, y, others, d.m) || d.boxes[k];
    d.draft[d.m.orientation][k] = [b.x / Math.max(1, d.m.w - b.w), (b.y-10) / Math.max(1, d.m.h - b.h - 10)];
    this.paint(d.board, d.m, d.boxes);
  },
  open(back) {
    const draft = JSON.parse(JSON.stringify(this.prefs));
    const finish = keep => {
      delete this.edit;
      this.safe.classList.remove('editing83');
      if (keep) this.save(draft);
      back();
    };
    UI.modal(`<div class="padHint83"><div><b>拖曳調整按鈕</b><span></span></div>
      <p>拖動下方按鈕，或用方向鍵微調。直向和橫向分開記住。</p></div>
      <div class="board83">
        <button data-pad83="act" aria-label="移動動作鍵">互動</button>
        <button data-pad83="wait" aria-label="移動母雞蹲鍵">母雞蹲</button>
        <button data-pad83="skills" aria-label="移動整排技能"><i>技能 1</i><i>技能 2</i><i>技能 3</i></button>
        <button data-pad83="extra" aria-label="移動月亮與橘貓鍵"><i>☾</i>橘貓</button>
      </div>`, [
      { label:'復原', keep:true, onClick:() => { draft[this.edit.m.orientation] = {}; this.refresh(); } },
      { label:'取消', onClick:() => finish(false) },
      { label:'儲存', primary:true, onClick:() => finish(true) }
    ], { pause:true, cancel:1, cls:'padEditor83' });
    this.safe.classList.add('editing83');
    const card = UI.cardEl, board = card.querySelector('.board83');
    // 快速拖曳後瀏覽器可能略過下一次 click。只在同一按鈕內放開時啟動一次。
    for(const button of card.querySelectorAll('.btns .btn')){
      button.addEventListener('touchend',e=>{
        if(!e.cancelable || e.changedTouches.length!==1)return;
        e.preventDefault();
        const pt=e.changedTouches[0];
        if(!e.touches.length && button.contains(document.elementFromPoint(pt.clientX,pt.clientY)))button.click();
      },{passive:false});
    }
    const d = this.edit = { board, draft, label:card.querySelector('.padHint83 span') };
    this.refresh();
    const side = this.prefs.hand === 'left' ? 1 : -1;
    for (const b of board.querySelectorAll('[data-pad83]')) {
      const k = b.dataset.pad83;
      b.onpointerdown = e => {
        if (d.drag || e.button !== 0) return;
        b.setPointerCapture(e.pointerId);
        d.drag = { id:e.pointerId, x:e.clientX, y:e.clientY, b:d.boxes[k] };
      };
      b.onpointermove = e => {
        const a = d.drag;
        if (a?.id !== e.pointerId) return;
        this.move(d, k, a.b.x + side*(e.clientX-a.x), a.b.y + a.y-e.clientY);
      };
      b.onpointercancel = b.onlostpointercapture = b.onpointerup = e => {
        if (d.drag?.id === e.pointerId) d.drag = null;
      };
      b.onkeydown = e => {
        const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowDown:[0,-1], ArrowUp:[0,1]}[e.key];
        if (!delta) return;
        e.preventDefault();
        const step = e.shiftKey ? 12 : 3, p = d.boxes[k];
        this.move(d, k, p.x + step * delta[0] * side, p.y + step * delta[1]);
      };
    }
  }
};

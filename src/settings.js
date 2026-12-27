// 偏好跟著裝置，不隨遊戲進度匯入或回溯。
const Prefs81 = {
  distance: 1, haptic: 1,
  modes: { auto: '自動', ultra: '極致', balanced: '均衡', eco: '省電' },
  tips: {
    auto: '依裝置的幀率調整細節。',
    ultra: '提高解析度，適合效能充裕的裝置。',
    balanced: '保留光影，畫面每秒最多更新 45 次。',
    eco: '簡化光影並降低解析度，每秒最多更新 30 次。'
  },
  read() {
    try {
      const p = JSON.parse(localStorage.getItem('thm-prefs'));
      if (Number.isFinite(p?.distance)) this.distance = clamp(p.distance, .85, 1.25);
      if (Number.isFinite(p?.haptic)) this.haptic = clamp(p.haptic, 0, 1);
    } catch (_) {}
  },
  open(back) {
    const mode = ({high:'ultra',low:'eco'})[R3.qMode] || R3.qMode;
    const range = (k, label, value, min = 0, max = 100) =>
      `<label class="slider81">${label}<input type="range" data-range="${k}" min="${min}" max="${max}" step="5" value="${Math.round(value*100)}"><output>${Math.round(value*100)}%</output></label>`;
    const choices = Object.entries(this.modes).map(([k,name]) =>
      `<button data-mode="${k}" aria-pressed="${mode===k}">${name}</button>`).join('');
    const outputs = { headphones:'耳機', speaker:'手機喇叭' };
    const outputTips = {
      headphones:'戴上耳機，試聽貓咪四周與頭頂的聲音。',
      speaker:'縮小左右聲道差距，讓腳步和衣服摩擦聲更清楚。'
    };
    const samples = {
      '左前方': [-1.6, -1.2, 0], '右後方': [1.6, 1.2, 0], '頭頂': [0, -0.1, 2]
    };
    UI.modal(`<p class="eyebrow">這台裝置</p><h2>遊戲設定</h2>
      ${R3.on ? `<section><h3>畫質</h3><nav class="nav81">${choices}</nav><p id="tip81">${this.tips[mode]}</p>
        ${range('distance','鏡頭距離',this.distance,85,125)}</section>` : ''}
      <section><h3>聽聲辨位</h3>
        <nav class="nav81" aria-label="音效輸出">${Object.entries(outputs).map(([k,name]) =>
          `<button data-output="${k}" aria-pressed="${Soundscape.output===k}">${name}</button>`).join('')}</nav>
        <p id="outputTip82">${outputTips[Soundscape.output]}</p>
        ${SFX.muted ? '' : `<nav class="nav81" aria-label="方位試聽">${Object.keys(samples).map(name =>
          `<button data-preview="${name}" aria-label="試聽${name}">${name}</button>`).join('')}</nav>`}</section>
      <section><h3>音量</h3>${SFX.muted || !MUSIC.on ? `<p>${SFX.muted?'音效已關閉':'音樂已關閉'}，可從暫停選單開啟。</p>` : ''}
      ${range('music','背景音樂',Soundscape.levels.music)}
      ${range('ambient','環境聲',Soundscape.levels.ambient)}
      ${range('people','人物聲',Soundscape.levels.people)}</section>
      <section>${range('haptic','震動強度',this.haptic)}<p>以震動長短調整手感，0% 關閉。${navigator.vibrate?'':'此瀏覽器不支援震動。'}</p></section>`,
      [{ label: '完成', primary: true, onClick: back }], { cls: 'folio81', pause:true, cancel:0 });
    const card = UI.cardEl;
    const sound = card.querySelectorAll('[data-output]');
    for (const b of sound) b.onclick = () => {
      Soundscape.setOutput(b.dataset.output);
      sound.forEach(el => el.setAttribute('aria-pressed',el===b));
      card.querySelector('#outputTip82').textContent = outputTips[Soundscape.output];
    };
    for (const b of card.querySelectorAll('[data-preview]')) b.onclick = () => {
      const [x, y, height] = samples[b.dataset.preview];
      SFX.init(); SFX.resume();
      SFX.at('chime', { x, y }, height, true);
    };
    const tabs = card.querySelectorAll('[data-mode]');
    for (const b of tabs) b.onclick = () => {
      R3.setQ(b.dataset.mode);
      tabs.forEach(el => el.setAttribute('aria-pressed',el===b));
      card.querySelector('#tip81').textContent = this.tips[b.dataset.mode];
    };
    for (const i of card.querySelectorAll('[data-range]')) {
      const k = i.dataset.range;
      i.oninput = () => {
        const v = Number(i.value) / 100;
        i.nextElementSibling.value = i.value + '%';
        if (k in Soundscape.levels) Soundscape.setLevel(k,v);
        else {
          this[k] = v;
          try { localStorage.setItem('thm-prefs',JSON.stringify({ distance:this.distance,haptic:this.haptic })); } catch (_) {}
        }
      };
      if (k === 'haptic') i.onchange = () => vibrate(70);
    }
  }
};
Prefs81.read();

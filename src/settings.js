// 偏好跟著裝置，不隨遊戲進度匯入或回溯。
const Prefs81 = {
  distance: 1, haptic: 1, reduceFlashes: false,
  motion86: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),
  get dimFlashes() { return this.reduceFlashes || !!this.motion86?.matches; },
  // 一次性快門和技能特效也避免把整個螢幕洗成白色。
  flashAlpha(remaining) {
    return this.dimFlashes ? 0 : .3*Math.sin(Math.PI*clamp(remaining,0,1));
  },
  write() {
    const {distance,haptic,reduceFlashes}=this;
    try { localStorage.setItem('thm-prefs',JSON.stringify({distance,haptic,reduceFlashes})); }
    catch (_) { UI.toast('裝置空間不足或禁止儲存，這次的設定只在本頁生效。'); }
  },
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
      this.reduceFlashes = p?.reduceFlashes === true;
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
    const ears = { balance:'左右平衡', width:'音場寬度', depth:'前後差異', height:'高低差異' };
    const paths = {front:'前方靠近', rear:'後方靠近', up:'樓上', down:'樓下'};
    const walls = {near:'近處',far:'遠處',door:'隔著門',wall:'隔著牆'};
    const samples = {
      '左前方': [-1.6, -1.2, 0], '右後方': [1.6, 1.2, 0], '頭頂': [0, -0.1, 2]
    };
    UI.modal(`<p class="eyebrow">這台裝置　·　V87.1</p><h2>遊戲設定</h2>
      ${R3.on ? `<section><h3>畫質</h3><nav class="nav81">${choices}</nav><p id="tip81">${this.tips[mode]}</p>
        ${range('distance','鏡頭距離',this.distance,85,125)}</section>` : ''}
      <section><h3>閃光效果</h3>
        <nav class="nav81" aria-label="閃光效果">
          <button data-flash="auto">跟隨系統</button><button data-flash="reduce">減少閃光</button>
        </nav><p>減少雷電、拍照和技能的全畫面亮光，保留危險提示。開啟系統的減少動態效果時會自動套用。</p></section>
      <section><h3>慣用手</h3>
        <nav class="nav81 padChoices83" aria-label="按鈕位置">
          <button data-hand="left">左手</button><button data-hand="right">右手</button>
          <button data-pads="edit">調整位置</button><button data-pads="reset">復原</button>
        </nav><p id="handTip83"></p></section>
      <section><h3>聽聲辨位</h3>
        <nav class="nav81" aria-label="音效輸出">${Object.entries(outputs).map(([k,name]) =>
          `<button data-output="${k}" aria-pressed="${Soundscape.output===k}">${name}</button>`).join('')}</nav>
        <p id="outputTip82">${outputTips[Soundscape.output]}</p>
        ${SFX.muted ? '' : `<nav class="nav81" aria-label="方位試聽">${Object.keys(samples).map(name =>
          `<button data-preview="${name}" aria-label="試聽${name}">${name}</button>`).join('')}</nav>`}
        <details class="cal83" ${Soundscape.output==='speaker'?'hidden':''}>
          <summary>耳機方向校正</summary>
          <p>戴好耳機，輕點方位試聽。如果聲音來自相反方向，切換下方設定再試一次。只影響耳機。</p>
          ${SFX.muted ? '<p>請先從暫停選單打開音效。</p>' : `<nav class="nav81" aria-label="耳機校正試聽">
            ${['左','前','後','右'].map((k,i)=>`<button data-cal-test="${i}" aria-label="試聽${k}方">${k}</button>`).join('')}</nav>`}
          <nav class="nav81" aria-label="耳機方向">
            <button data-cal="swap">左右互換</button><button data-cal="reverse">前後互換</button>
            <button data-cal="reset">復原</button>
          </nav><p data-cal-info role="status"></p>
        </details>
        <details class="ears84">
          <summary>個人化試聽・<span data-ear-mode></span></summary>
          <p>兩種輸出各自儲存。${SFX.muted ? '請先從暫停選單開啟音效。' : '試聽腳步，調到容易分辨的程度。'}</p>
          ${Object.entries(ears).map(([k,label]) => {
            const [a,b] = Soundscape.limits[k];
            return `<label class="slider81">${label}<input type="range" data-ear="${k}" min="${a*100}" max="${b*100}" step="5"><output></output></label>`;
          }).join('')}
          ${SFX.muted ? '' : `<nav class="nav81" aria-label="試聽腳步">
            ${Object.entries(paths).map(([k,label])=>`<button data-walk84="${k}">${label}</button>`).join('')}</nav>
            <p>聽同一雙鞋踩在磁磚上。從背後走來時，鞋底的第二聲較沉。比一比遠近與門牆的差別。</p>
            <nav class="nav81" aria-label="試聽距離和遮音">
              ${Object.entries(walls).map(([k,label])=>`<button data-walk84="${k}">${label}</button>`).join('')}
            </nav>`}
          <nav class="nav81"><button data-ear-reset>復原這組音場</button></nav>
        </details>
      </section>
      <section><h3>音量</h3>${SFX.muted || !MUSIC.on ? `<p>${SFX.muted?'音效已關閉':'音樂已關閉'}，可從暫停選單開啟。</p>` : ''}
      ${range('music','背景音樂',Soundscape.levels.music)}
      ${range('ambient','環境聲',Soundscape.levels.ambient)}
      ${range('people','人物聲',Soundscape.levels.people)}
      <nav class="nav81"><button data-pulse></button></nav></section>
      <section>${range('haptic','震動強度',this.haptic)}<p>以震動長短調整手感，0% 關閉。${navigator.vibrate?'':'此瀏覽器不支援震動。'}</p></section>`,
      [{ label: '完成', primary: true, onClick: () => { Soundscape.stopPreview(); back(); } }], { cls: 'folio81', pause:true, cancel:0 });
    const card = UI.cardEl;
    const flashes=card.querySelectorAll('[data-flash]');
    const flashState=()=>flashes.forEach(b=>b.setAttribute('aria-pressed',this.reduceFlashes===(b.dataset.flash==='reduce')));
    flashState();
    for (const b of flashes) b.onclick=()=>{
      this.reduceFlashes=b.dataset.flash==='reduce';
      flashState();
      this.write();
    };
    const hands = card.querySelectorAll('[data-hand]');
    const handState = () => {
      const left = Access83.prefs.hand === 'left';
      hands.forEach(b => b.setAttribute('aria-pressed',b.dataset.hand === Access83.prefs.hand));
      card.querySelector('#handTip83').textContent = left ? '左手按鍵，右手拖曳移動。' : '右手按鍵，左手拖曳移動。';
    };
    handState();
    for (const b of hands) b.onclick = () => {
      Access83.save({ ...Access83.prefs, hand:b.dataset.hand });
      handState();
    };
    card.querySelector('[data-pads=edit]').onclick = () => {
      const scroll = card.scrollTop;
      Access83.open(() => { this.open(back); card.scrollTop = scroll; });
    };
    card.querySelector('[data-pads=reset]').onclick = () => {
      Access83.save(Access83.defaults()); handState();
      card.querySelector('#handTip83').textContent = '已恢復直向與橫向的右手預設位置。';
    };
    const cal = card.querySelector('.cal83'), pulse = card.querySelector('[data-pulse]');
    const audioState = () => {
      const {swap,reverse,heartbeat} = Soundscape.options;
      cal.querySelector('[data-cal=swap]').setAttribute('aria-pressed', swap);
      cal.querySelector('[data-cal=reverse]').setAttribute('aria-pressed', reverse);
      cal.querySelector('[data-cal-info]').textContent =
        (swap?'已對調左右':'左右正常') + '・' + (reverse?'已對調前後':'前後正常');
      pulse.textContent = '被發現時的心跳聲　' + (heartbeat?'開':'關');
      pulse.setAttribute('aria-pressed', heartbeat);
    };
    audioState();
    pulse.onclick = () => {
      Soundscape.configure({ heartbeat:!Soundscape.options.heartbeat });
      audioState();
    };
    for (const b of cal.querySelectorAll('[data-cal]')) b.onclick = () => {
      const k = b.dataset.cal;
      Soundscape.configure(k === 'reset' ? { swap:false, reverse:false } : { [k]:!Soundscape.options[k] });
      audioState();
    };
    for (const b of cal.querySelectorAll('[data-cal-test]')) b.onclick = () => {
      const point = [[-2,0],[0,-2],[0,2],[2,0]][b.dataset.calTest];
      Soundscape.previewSteps('direction',point);
    };
    const sliders = card.querySelectorAll('[data-ear]');
    const earsState = () => {
      card.querySelector('[data-ear-mode]').textContent = outputs[Soundscape.output];
      for (const i of sliders) {
        const key = i.dataset.ear, value = Math.round(100*Soundscape.ears[Soundscape.output][key]);
        i.value = value;
        const label = key !== 'balance' ? value+'%' : value === 0 ? '置中' : (value<0?'左':'右')+Math.abs(value);
        i.nextElementSibling.value = label;
        i.setAttribute('aria-valuetext',label);
      }
    };
    earsState();
    for (const i of sliders) i.oninput = () => {
      Soundscape.tune(Soundscape.output,{[i.dataset.ear]:Number(i.value)/100});
      earsState();
    };
    card.querySelector('[data-ear-reset]').onclick = () => {
      Soundscape.tune(Soundscape.output,Soundscape.defaults(Soundscape.output));
      earsState();
    };
    for (const b of card.querySelectorAll('[data-walk84]')) b.onclick = () => Soundscape.previewSteps(b.dataset.walk84);
    const sound = card.querySelectorAll('[data-output]');
    for (const b of sound) b.onclick = () => {
      Soundscape.setOutput(b.dataset.output);
      earsState();
      cal.hidden = Soundscape.output !== 'headphones';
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
      R3.setQ(b.dataset.mode,true);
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
          this.write();
        }
      };
      if (k === 'haptic') i.onchange = () => vibrate(70);
    }
  }
};
Prefs81.read();

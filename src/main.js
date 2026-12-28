// ================= 啟動 =================
const G = { S: null, maps: {}, bg: {}, run: null, scene: null, icons: {}, paused: false };

function stampDecor() {
  // 屋頂水塔、牆上的冷氣室外機
  const g = G.bg.night.getContext('2d');
  for (const [tx, ty] of ROOF_TOWERS) drawSpr(g, G.S.obj.tower, (tx + 0.5) * TS, (ty + 1) * TS - 1);
  const ac = buildSprite(['IIIIIIII', 'IiiiiiiI', 'IiIIIIiI', 'IiiiiiiI', 'IIIIIIII', '.i....i.'], PAL);
  for (const [tx, ty] of [[11, 11], [1, 21], [12, 31], [13, 11]]) {
    if (G.maps.night.at(tx, ty) === '#') drawSpr(g, ac, (tx + 0.5) * TS, (ty + 1) * TS - 3);
  }
  // 花店招牌
  const sg = g;
  sg.fillStyle = '#4a7a5a'; sg.fillRect(4 * TS + 2, 3 * TS + 2, 2 * TS - 4, 5);
  sg.fillStyle = '#fff3e8'; sg.fillRect(4 * TS + 3, 3 * TS + 3, 2 * TS - 6, 3);
  sg.fillStyle = '#ff8fae'; for (let i = 0; i < 4; i++) sg.fillRect(4 * TS + 5 + i * 4, 3 * TS + 4, 2, 1);
}
function makeIcons() {
  const big = (cv, k = 1) => {
    const c = document.createElement('canvas'); c.width = cv.width * k; c.height = cv.height * k;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, c.width, c.height);
    return c.toDataURL();
  };
  for (const k in G.S.icon) G.icons[k] = big(G.S.icon[k], 4);
  G.icons.can = big(G.S.obj.can, 4);
  G.icons.orange = big(buildSprite([
    '.O......O.', '.OO....OO.', '.OOOOOOOO.', 'OOEOOOOEOO', 'OOOOPPOOOO', '.OOOOOOOO.',
  ], PAL), 4);
  G.icons.catBig = big(G.S.cat.down[0], 6);
  try { Object.assign(G.icons, vectorIcons()); } catch (e) { console.error(e); }
}

// 出錯時：記下來、跳一次提示（方便截圖回報），不讓遊戲停住
const ERR_SEEN = {};
function reportErr(err, where) {
  const msg = (err && err.message) || String(err), key = where + msg;
  if (ERR_SEEN[key]) return; ERR_SEEN[key] = 1;
  console.error(err);
  const line = ((err && err.stack) || '').split('\n').find(l => /at /.test(l)) || '';
  try { UI.toast(`遊戲出了點小問題（可以截圖給我）：${msg} ${line.trim().slice(0, 60)}`, 9000); } catch (e) { }
  try {
    const frames = ((err && err.stack) || '').split('\n').filter(l => /at |@/.test(l)).slice(0, 3).map(l => l.trim().replace(/\(?(?:https?|blob|file):[^)]*?([^/]+:\d+:\d+)\)?/, '$1').slice(0, 70));
    const sc = G.scene, ctx = sc ? (sc.kind || '') + (G.run ? ` m${G.run.month || 1}n${sc.n || ''}` : '') + (sc.mode ? ' ' + sc.mode : '') : '';
    const L = JSON.parse(localStorage.getItem('thm-err') || '[]');
    L.unshift({ w: where, m: msg.slice(0, 120), f: frames, c: ctx, t: new Date().toLocaleString('zh-TW') });
    localStorage.setItem('thm-err', JSON.stringify(L.slice(0, 4)));
  } catch (e) { }
}
function boot(data) {
  if (R3.init($('gl'), $('screen'))) $('screen').classList.add('ov');
  View.init($('screen'));
  G.S = makeAllSprites();
  G.S.tabby = makeTabbySprites();
  G.S.bush = [makeBushSprite(1), makeBushSprite(2), makeBushSprite(3)];
  G.S.lamp = makeLampSprite(); G.S.camPole = makeCamPole();
  G.S.bubble = {}; for (const k in BUBBLE_ICONS) G.S.bubble[k] = makeBubbleSprite(k);
  G.maps.night = new TileMap(NIGHT_MAP); G.maps.shop = new TileMap(SHOP_MAP);
  G.bg.night = renderMap(G.maps.night); G.bg.shop = renderMap(G.maps.shop);
  stampDecor(); makeIcons();
  try { SFX.muted = localStorage.getItem('thm-mute') === '1'; const q = localStorage.getItem('thm-q'); if (Object.prototype.hasOwnProperty.call(Prefs81.modes,q) || q === 'low' || q === 'high') R3.setQ(q); } catch (e) { }
  UI.init();
  Offline84.init();
  Archive85.init();
  Progress86.init();
  Input.init($('touch'), $('stick'), $('knob'));
  Input.onAction = () => Flow.action();
  Input.onWait = () => Flow.wait();
  Input.onSkill = i => Flow.skill(i);
  Input.onPause = () => UI.pause();
  // 修改 canvas 的尺寸會清空內容，延到可以立即重畫的那一格執行。
  window.addEventListener('resize', () => {R3.resizePending86=true;});
  document.addEventListener('visibilitychange', () => { if (document.hidden) { SFX.tickSpace(); Day84.flush(); } if (document.hidden && G.scene && G.scene.kind === 'night' && G.scene.mode === 'play') UI.pause(); });

  window.addEventListener('pagehide', () => Day84.flush());

  // 換版時保留進度（只在 claude 檢視器裡有用）
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => ({ run: G.run, kind: G.scene && G.scene.kind, n: G.scene && G.scene.n })); } catch (e) { }
  if (data && data.run && data.kind && data.kind !== 'title') {
    G.run = data.run;
    if (data.kind === 'night') setScene(new NightScene(data.n));
    else setScene(new DayScene(data.n || 1));
  } else {
    setScene(new TitleScene(), 'none');
    const sv = loadSave(true);
    const showTitle = s => UI.title(() => { SFX.init(); SFX.resume(); setTimeout(() => SFX.play('trill'), 420); Flow.start(s); }, s, () => { SFX.init(); SFX.resume(); setTimeout(() => SFX.play('trill'), 420); Flow.resume(s); });
    showTitle(sv);
    // 雲端存檔比較新（或這台裝置沒有存檔）：標題畫面換成雲端的進度
    Cloud.load().then(cd => {
      const c = normSave(cd);
      if (!c || (sv && sv.t >= c.t)) return;
      if (G.scene && G.scene.kind === 'title' && UI.modalOpen && UI.cardEl.classList.contains('title')) showTitle(c);
    });
  }
  let last = performance.now(), nextFrame = 0, lastScene = null, lastZone = null, lastPaused = false, rafCount=0;
  const loop = now => {
    if (document.hidden || (R3.on && !GL3.ok)) {
      last=now;rafCount=0;nextFrame=0;requestAnimationFrame(loop);return;
    }
    if (R3.resizePending86) {R3.resizePending86=false;View.resize();nextFrame=0;}
    rafCount++;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    // 更新和畫面分開接錯：其中一邊出錯，另一邊照樣跑，不會整個卡住
    try { if (G.scene && !G.paused) {
        if(G.explore86&&G.scene.kind==='night'){G.scene.time=Progress86.time;G.scene.cat.inv=60;}
        G.scene.update(dt);
        if(G.explore86&&G.scene.kind==='night')G.scene.time=Progress86.time;
      } } catch (err) { reportErr(err, 'u'); }
    try {
      if (G.scene && !G.paused) {
        if (typeof Bond82 !== 'undefined') Bond82.tick(G.scene,dt);
        Life83.tick(G.scene,dt);
        Motion86.tick(G.scene,dt);
        Life86.tick(G.scene,dt);
        World84.step(G.scene,dt);
        if(G.scene.kind==='night'||G.scene.kind==='day'){
          Neighborhood85.tick(G.scene,dt);
          Ambient85.tick(G.scene,dt);
        }
        if(!G.explore86)Journey82.tick(G.scene,dt);
        Day84.tick(G.scene,dt);
      }
    } catch (err) { reportErr(err, 'journey'); }
    try {
      const changed=G.scene && (G.scene!==lastScene || G.scene.zone!==lastZone || G.paused!==lastPaused);
      if (G.scene && (changed || R3.redraw86 || now >= nextFrame - .5)) {
        lastScene=G.scene;lastZone=G.scene.zone;lastPaused=G.paused;
        // 只限制繪製頻率，偵測、輸入及空間音訊仍逐幀更新。
        const hz = GL3.photo82 ? 30 : G.paused ? 6 : Progress86.rate(G.scene,now) || ( (R3.qMode === 'eco' || (R3.qMode==='auto' && R3.qLow===3 && typeof Air84!=='undefined' && Air84.guard84()>0)) ? 30 : R3.qMode === 'balanced' ? 45 : 0);
        if (changed || R3.redraw86 || now-nextFrame>1000/(hz||60)) nextFrame=now;
        nextFrame=hz ? nextFrame+1000/hz : now;
        R3.cap86=hz;R3.rafCount86=rafCount;rafCount=0;
        if (R3.on && G.scene.render3D) { G.scene.render3D(); R3.redraw86=false; }
        else { G.scene.render(View.ctx); View.present(); }
      }
    } catch (err) { reportErr(err, 'r'); }
    try { Soundscape.update(G.scene, dt); SFX.tickSpace(); } catch (err) { reportErr(err, 'audio'); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  window.__TH = { Life86, Progress86, Motion86, Atmosphere86, endingScript, newMonthScript, Archive85, Cloud85, Courtyard85, Ambient85, Neighborhood85, Offline84, Day84, get Air84(){return typeof Air84==="undefined"?null:Air84;}, get World84(){return typeof World84==="undefined"?null:World84;}, Season83, Lounge83, Life83, Air83, Access83, Safe83, Bundles83, Journey82, Photo82, Decor82, Secrets82, get Bond82(){return typeof Bond82==='undefined'?null:Bond82;}, Vault81, Prefs81, Layout81, NightWalk81, Soundscape, saveGame, fsSave, ALX: { pkPlan, pkAll, pkLoose, pkTie, pkOf: { regularScript, evKids, evPropose, bouquetEval, flowerValue, RECIPES, FLOWERS }, PEOPLE, Human, MDL, TEX, TRIPS, tpGo, tpOf, FSH, fsGo, rtSky, rtWants, rtOf, rtPay, rtFree, SKV, FS_EV, bxGo, bzGo, bxOf, bxHit, bxHp,  gaGo, gaOf, gaNow, GF_SHAPE, swOf, swAt, SW_TALK, tdOf, tdAdd, tdLv, tdDay, tdModal, fsEvOf, FS_EVN, fsS, fsHas, fsCost, fsDay, WorldScene, CITIES, AL, AL_PAY, alOf, alS, alOk, alN, alStars, alIncome, alPay, alSave, alGo, StreetScene, STR, WorkScene, MsWork, AlMan }, MSX: { MSHOP, MS_IDS, MS_POST, msEnter, msGo, msOf, msS, msGot, msOpen, msTonight, msCut, msMorning, MsTrip, MsHome, MsPal, MsWalker, MsFlock, MsMaster, msCover, MS_FLOWER }, SF: { STAFF, SFJ, StaffCat, StaffJob, staffScript, staffPickup, Runner, wait, sfPerk, sfBookLine, sfOf, sfPick, sfSeat, SF_IDS, Film, FLOWERS }, RVX: { rvReward: (...a) => rvReward(...a), rvBookHTML, RV_TALE, RV_GIFT, rvCard, rvTaleArt, rvGiftArt, coatNow, iaiStart, chunSeen, gachaHTML, wardrobe, RV, HomeRival, hrOf, rvEnter, rvPlan, rvFace, tugStart, pounceStart, cposeQ, CPOSE, cuteCat, makeCanvas, withCat, rvPal, SHOP_CATS, MASTERS, rvBlock, rvFetch, rvOrders, RV_WAY, rvStemImg, rvBowImg, coatOf }, DUO: { bellCat, blockCat, HomeDuo, HomeFolk, duoBtn, bellPick, blockPick, MN_BELLS }, ACHX: { ACH, checkAchievements, accumNightStats }, HOME: { walkRound, SECRET_ART: { hmCardTicket, hmCardSweater, hmCardCollar, hmCardRabbit, hmCardSeeds, hmCardFur }, HOMES, Home, homeEnter, homeOf, bgKey: () => { CT_BG.key = ''; }, MDL, hideMesh, PROP_S, groundQuad, MeshBuilder, paintFlat }, DOG3D: { DogRig, DOG_COAT, dogDrive, toonDog, toonStray, Dog }, UND: { HIDES, startPeek, hideAt, LOOT, peekersOf }, BODY: { list: nightBodies, rec: bodyRec, gap: bodyGap }, SFX, CATV, CAT_SOUND, CT, CTHEME, cuteLay, ctBackdrop, CT_BG, Film, SKY: paintTownSky, MANX: { PROP3, ManRig, FACE, GEST, MITEM, MPROP, MRIGS, manSolve, drawMan, MAN_REST, PEOPLE, CM },
    C3: { coat3, CG, CGW, CG_LIB, Pic3, use3: v => { USE3 = v; }, light: v => { L3 = v; }, L3W, M3_LIGHT, sync: v => { COAT_SYNC = v; }, coatPump, warm: () => WARM3, CharGL, charsLoad, man3, cat3, manKits },
    GL3, CATX: { drawMeowArt2, drawBellyArt2, drawRubArt2, rigHead, cuteHead, toonGang, toonOrange, jhCatArt, rivalArt, GANG, orangeCloseup, withGear, Cat, VXR, CRIGS, CharmCut, CuteCut, RivalDuel, coatOf, ORANGE_HEAD, drawLogo }, loadSave, clearSave, G, Flow, UI, Input, Cam, View, R3, GL3, DayScene, NightScene, setScene, newRun, CuteGame, CharmCut, OrangeCat, ART, RP: { repOf, repLv, repDayEnd }, JH: { JH, jhOf, jhHas, jhInit, jhAction }, NB: { nab, NabCut }, RIG: { cuteCat, catShade, cposeQ, layPose, headOn, CPOSE, CCLIP, catSolve, drawCatRig, CatRig, CAT_REST, coatNow, gearNow, catGearFor, withGear, rigHead, ctHead, withCat, gaitRun, makeCanvas, lookArt, propList, wornGear, catGearFor },EM: { moodOf, reactTo, POSES, PEOPLE, FOLK_MOOD, MOOD_LRU },PP: { FOLK, FINDS, folkTalk, folkState, townTap, MUSIC }, TW: { townOf, BRANCHES: TBR, TownScene, WorldScene, CITIES, worldOf, Expo, brIncome, townGoal, moonInit }, MN: { MOONS, moonStart, moonRush, moonDraw, moonOf }, DU: { MASTERS, duelOf, duelHas, masterPower, playerPower, masterSpec, duelBookHTML },HS: { heistEnter, HE }, ST: { setBranch, mLv, hasCombo, hasLegend, MASTERY }, FV: (r, t, f) => flowerValue(r, t, f), BE: (r, s) => bouquetEval(r, s), BC: (s, k) => bouquetCanvas(s, k), RENT: rentFor, EX: { startExped, expOf, EXPEDS }, RV: { rivalOf, chainOf, initRival, startDuel, chainDayEnd }, BR: { startBreed, breedTick, breedOf, HYBRIDS, HYBRID_ORDER, royaltyOf }, ZN: { zoneEnter, zonesOf, LOST_ITEMS, ZONES }, OUT: { pullGacha, equipOutfit, exchangeOutfit, hasSet, activeSets, wardrobe, OUTFITS }, GEAR: { drawMeowArt2, drawBellyArt2, drawRubArt2, VXR, orangeCloseup, cuteHead, withGear, catGearFor, catRefArt, toonOrangePal: ORANGE_PAL, TAB } };
}

(function start() {
  const go = d => { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot(d || {})); else boot(d || {}); };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(go); else go(hot && hot.data ? hot.data : {});
})();

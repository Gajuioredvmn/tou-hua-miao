// ================= 十隻店貓：每一隻的絕招和弱點 =================
// at：在誰家、搶哪一盆（pot）；t：要的花；motto：出場時的一句話；hint：輸過一次以後的提示；weak：圖鑑上的弱點（贏過才看得到）
// take／think／opt／tick／snatch…：換掉預設的做法（見 homerival.js）
const RV = {
  ji: { at: { home: 'wang', pot: 'table' }, t: 'starflower', fresh: 1, gear: { glass: 'goldstar', hband: 1 }, walk: 17, run: 34, motto: '看到什麼都想要', bye: '這個也是我的～', quit: '……今天先讓你。', hint: '把東西推下去看看，牠什麼都想要', weak: '聽到東西掉下來，就會放下花跑去撿' },
  gui: { at: { home: 'wang', pot: 'sink' }, t: 'tanhua', fresh: 1.5, gear: { hat: 'guihua' }, fat: 1.34, walk: 14, run: 26, dash: 42, tug: { s: 1.5, st: 1.7, pa: 1.0 }, motto: '三條街外的罐罐都聞得到', bye: '（打了一個飽嗝）', quit: '……吃飽了，回家。', hint: '牠的鼻子只聞得到吃的。開一個罐罐試試', weak: '罐罐一開，什麼花都忘了' },
  rose: { at: { home: 'lin', pot: 'side' }, t: 'desertrose', fresh: 1, gear: { hat: 'rosepin', scarf: 4 }, walk: 18, run: 37, brave: 1, tug: { s: 1.35, st: 1.1, pa: 0.7 }, motto: '誰擋路，就撞誰', bye: '哼，礙事。', quit: '……下次再撞你！', hint: '等牠衝過來，再往旁邊閃', weak: '衝起來停不住，往旁邊一閃就自己撞牆' },
  kui: { at: { home: 'lin', pot: 'island' }, t: 'sakura', fresh: 1.6, gear: { glass: 'pinkheart', bow: 1 }, walk: 16, run: 33, tug: { s: 0.85, st: 1.2, pa: 1.1 }, motto: '大家都要看我', bye: '謝謝大家收看～', quit: '……這張不能發。', hint: '牠擺好姿勢等拍照的時候，站到牠旁邊', weak: '拍照的時候被搶鏡頭，就氣得什麼都不要了' },
  kevin: { fix: 1, at: { home: 'lin', pot: 'side' }, t: 'orchid', fresh: 1.1, gear: { glass: 'scope', scarf: 5 }, walk: 20, run: 27, motto: '照最佳路線，準時取件', bye: '取件完成。', quit: '……異常。請洽總公司。', hint: '站在那條藍線上，牠就要重新規劃路線', weak: '路線被擋住就當機；當機的時候，背後的花隨便你拿' },
  liu: { at: { home: 'bo', pot: 'mag' }, t: 'camellia', fresh: 3, gear: { hat: 'kasa', scarf: 5 }, walk: 16, run: 40, motto: '只出一刀', bye: '……慢了。', quit: '……好眼力。', hint: '等花瓣碰到地板的那一刻再動', weak: '只出一刀。看準花瓣落地的瞬間，就能比牠快' },
  lin: { at: { home: 'bo', pot: 'calla' }, t: 'ghostorchid', fresh: 1, gear: { glass: 'oldround', scarf: 7 }, walk: 13, run: 24, dash: 30, motto: '聽得見花開的聲音', bye: '年輕人，腳步太重了。', quit: '……很輕的腳步。', hint: '慢慢走過去，不要踩到會叫的地板', weak: '耳朵太好了，旁邊一吵就分不清楚' },
  bai: { wt: 12, at: { home: 'mansion', pot: 'din' }, t: 'iceflower', fresh: 1, gear: { hat: 'snowmuff', scarf: 6 }, walk: 18, run: 36, motto: '一點灰塵都不行', bye: '……請不要碰我。', quit: '……髒。我不要了。', hint: '壁爐前面有炭灰。腳踩黑了，牠就不敢靠近', weak: '怕髒。腳上有炭灰的貓一靠近，牠就跑' },
  peony: { at: { home: 'mansion', pot: 'desk' }, t: 'peony', fresh: 2.4, gear: { hat: 'fugui', capeO: 'royal' }, fat: 1.14, walk: 14, run: 28, motto: '有人替我開門', bye: '送客。', quit: '……這種地方，我不會再來了。', hint: '在牠旁邊弄掉東西，管家會以為是牠', weak: '太有名了：旁邊有東西掉下來，大家都看牠' },
  saint: { at: { home: 'mansion', pot: 'pia' }, t: 'moonbell', fresh: 0.9, gear: { hat: 'springcrown', capeO: 'springleaf' }, walk: 26, run: 36, dash: 40, motto: '沒有人看過牠走路', bye: '……', quit: '……（點頭）', hint: '看著牠，牠就不會動。一轉頭，牠就在你後面了', weak: '有人看著的時候，一步也不動' },
};
// 贏了：名冊上蓋章、小卡片
let rvReward = () => { };   // homerival5.js

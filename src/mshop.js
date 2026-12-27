// ================= 溜進十位高手的花店：偷鎮店花 =================
// 風雲榜十大高手，每一家店裡都有一盆不賣的花。晚上，那家的店貓會在花店旁邊等你，帶你走屋脊過去。
//   ・每一家的樣子、偷法都不一樣（ms_*.js 一家一個檔）：看懂店裡的規矩，沒學技能也偷得到
//   ・只叼走一枝，原本那盆還在；卡住的時候，可以拜託店貓幫一次忙，也可以跟牠碰鼻子，聽牠怎麼說
//   ・三顆星：拿到鎮店花、沒被發現、看完主人的兩個回憶
//   ・隔天早上，主人會到花店來。……好像也沒有很生氣？從那天起，店裡每天都多一枝那種花可以賣
// 屋子用的是「巨人的家」那一套（Home）：走路、跳家具、躲底下、視線、聲音都一樣
const MSHOP = {}, MS_IDS = MASTERS.map(M => M.id), msM = id => MASTERS.find(M => M.id === id), msCat = id => SHOP_CATS[id].name;
const MS_POST = { x: 5.7, z: 5.75, out: [6.5, 6.3] };   // 店貓在巷子裡哪裡等你、回來的時候站哪
const msOf = run => run.ms || (run.ms = { s: {}, tn: null, gift: null });
const msS = (run, id) => { const A = msOf(run).s; return A[id] || (A[id] = { n: 0, got: 0, st: [0, 0, 0] }); };
const msGot = (run, id) => !!(run && run.ms && run.ms.s[id] && run.ms.s[id].got), msN = run => MS_IDS.filter(k => msGot(run, k)).length;
const msStar = (run, id) => { const s = run && run.ms && run.ms.s[id]; return s ? s.st[0] + s.st[1] + s.st[2] : 0; };
// 誰的店進得去：阿吉的第五晚起；再來是上一家的店貓介紹的、來花店上過班的、論劍打贏過的。一枝春要九家都去過
function msOpen(run, id) {
  const i = MS_IDS.indexOf(id); if (!MSHOP[id] || !R3.on || !homeReady(run)) return false; if (msGot(run, id)) return true;
  if (id === 'saint') return MS_IDS.every(k => k === 'saint' || msGot(run, k)); if (i === 0) return (run.nightIdx || 1) >= 5 || (run.month || 1) > 1;
  return msGot(run, MS_IDS[i - 1]) || sfN(run, id) > 0 || ((run.duel || {}).beaten || 0) > i;
}
// 今晚是哪一隻來等你：還沒拿到的先（昨晚去過沒成功，就換一家）；都拿到了，偶爾帶你回去補星星
function msTonight(run) {
  const A = msOf(run), N = run.nightIdx || 1; if (A.tn && A.tn.n === N) return A.tn.id; const L = MS_IDS.filter(k => msOpen(run, k)), nw = L.filter(k => !msGot(run, k)); let id = null;
  if (nw.length) id = nw.length > 1 && A.last === nw[0] ? nw[1] : nw[0]; else if (L.length && N % 3 !== 0) { const r = L.filter(k => msStar(run, k) < 3), P = r.length ? r : L; id = P[N % P.length]; }
  A.tn = { n: N, id }; return id;
}

// ---------- 每位主人的台詞 ----------
Object.assign(CUTE, {
  m_ji: { name: '阿吉', base: { belly: 0.6, rub: 0.55, meow: 0.66 }, intel: null, win: ['哈哈哈！好啦好啦，看在你這麼會演，走啦！', '來，香腸給你，花不能給你。', '厚，我被貓騙了啦！'], fail: ['欸！我的花！小偷貓！', '老闆娘──有貓偷花啦──', '夜市的規矩：先付錢！'] },
  m_rose: { name: 'Rose 姐', base: { belly: 0.35, rub: 0.62, meow: 0.5 }, intel: null, win: ['……算你有眼光。', '不要以為我心軟。……門沒關。', '哼。膽子不小，我喜歡。'], fail: ['玫瑰是有刺的。', '出去。', '我的女王，你也敢碰？'] },
  m_kui: { name: '小葵', base: { belly: 0.72, rub: 0.5, meow: 0.7 }, intel: null, win: ['家人們！牠翻肚了！！快截圖！', '好可愛好可愛好可愛！', '你要不要當我的來賓？'], fail: ['啊！我的鎮店花！家人們幫我抓牠！', '不可以！這個是要抽獎的！', '嗚，直播事故啦……'] },
  m_liu: { name: '劉師傅', base: { belly: 0.4, rub: 0.6, meow: 0.55 }, intel: null, win: ['……腳步很輕。不錯。', '嗯。像剪刀小時候。', '去吧。這次沒聽到。'], fail: ['聽到了。', '腳步太重。再練。', '……花放下。'] },
  m_gui: { name: '桂嬸', base: { belly: 0.64, rub: 0.7, meow: 0.66 }, intel: null, win: ['哎唷，是來討吃的啦！來來來。', '聞起來就是乖孩子。', '好啦，桂花糕給你一塊。'], fail: ['我就說有小魚乾的味道！', '花不能吃啦！吐出來！', '鼻子一聞就知道是你！'] },
  m_kevin: { name: 'Kevin', base: { belly: 0.5, rub: 0.45, meow: 0.6 }, intel: null, win: ['這個互動數據……非常好。', '好吧，列入「公關支出」。', '……不要跟總部講。'], fail: ['保全！有未登錄的商品！', '這個不在庫存裡。', '請到櫃台辦理退貨。'] },
  m_bai: { name: '白先生', base: { belly: 0.48, rub: 0.38, meow: 0.62 }, intel: null, win: ['……毛很乾淨。可以。', '好，我就當作沒有看到這個腳印。', '你……要不要擦個手再走？'], fail: ['腳！你的腳！', '請不要碰，那是白的。', '三天，我擦了三天！'] },
  m_lin: { name: '林老', base: { belly: 0.66, rub: 0.72, meow: 0.6 }, intel: null, win: ['呵呵，跟蘭蘭一樣，不說話最會說。', '乖，慢慢走，地上滑。', '你也喜歡蘭花啊？'], fail: ['小朋友，蘭花怕手，也怕嘴喔。', '哎，花要用看的。', '來，我帶你出去。'] },
  m_peony: { name: '牡丹夫人', base: { belly: 0.52, rub: 0.58, meow: 0.64 }, intel: null, win: ['這隻的品味，比有些客人好多了。', '呵，看我看呆了是不是？', '好吧，今晚我心情好。'], fail: ['我在鏡子裡，看你很久了。', '姚黃不是你叼得起的。', '富貴！怎麼讓外面的貓進來？'] },
  m_saint: { name: '一枝春', base: { belly: 0.6, rub: 0.6, meow: 0.6 }, intel: null, win: ['……坐。', '你比他們，多等了一下。', '呵。'], fail: ['太急。', '花還沒開。', '……再等等。'] },
});
Object.assign(CUTE_FACE_WIN, { m_ji: 'meat', m_rose: 'blush', m_kui: 'phone', m_liu: 'heart', m_gui: 'heart', m_kevin: 'phone', m_bai: 'blush', m_lin: 'tears', m_peony: 'heart', m_saint: 'heart' });
Object.assign(CUTE_MUTTER, {
  m_ji: ['欸欸，站住！', '咦？你在學誰啊？', '哈哈哈，這隻可以！'], m_rose: ['手……爪子拿開。', '……看什麼看。', '（嘴角動了一下）'], m_kui: ['你是誰家的貓！', '等一下，這個角度好好看！', '不行我要融化了！'], m_liu: ['站住。', '……嗯？', '……這孩子。'], m_gui: ['抓到你了喔！', '唉唷，肚子餓了？', '好乖好乖～'],
  m_kevin: ['請出示會員卡。', '這個……可以做成貼圖。', '轉換率好高……'], m_bai: ['不要動！會掉毛！', '……竟然沒有掉。', '（默默戴上手套想摸）'], m_lin: ['哎？是誰啊？', '呵呵，好可愛的小傢伙。', '來，爺爺看看。'], m_peony: ['好大的膽子。', '……倒是挺會打扮。', '呵呵，有意思。'], m_saint: ['……', '……呵。', '……坐吧。'],
});
Object.assign(CUTE_CAUGHT, { m_ji: ['欸！我的滿天星！', '抓到你了齁！'], m_rose: ['誰准你碰的？', '……好大的膽子。'], m_kui: ['家人們你們看到了嗎！', '有貓！真的有貓！'], m_liu: ['……聽到了。', '第三塊地板。'], m_gui: ['小魚乾的味道！', '就知道有貓！'], m_kevin: ['偵測到異常。', '請問您是哪個部門？'], m_bai: ['腳印！', '不要踩！！'], m_lin: ['哎，小傢伙。', '是誰在那邊啊？'], m_peony: ['鏡子裡那隻，是誰？', '我看到你了。'], m_saint: ['急了。', '……你動了。'] });
Object.assign(NAB_SAY.home, { m_ji: ['走啦走啦，送你回美玲那邊！', '下次來買啦！'], m_rose: ['這隻，還給妳。', '告訴牠，玫瑰會記仇。'], m_kui: ['我用外送送你回家喔！', '掰掰，記得按讚！'], m_liu: ['……回去練。', '……輕一點。'], m_gui: ['先吃飽再回去啦！', '不可以再偷摘喔！'], m_kevin: ['退回寄件人。', '運費到付。'], m_bai: ['我幫你擦過腳了。', '……請簽收。'], m_lin: ['我送你回去，慢慢走。', '晚上風大喔。'], m_peony: ['來人，備車。', '下次走正門。'], m_saint: ['……回去吧。', '明年再來。'] });
Object.assign(PEEKER, {
  m_ji: { sp: 0.7, rec: 0.9, again: 0.3, a: ['咦？下面有老鼠？', '誰在下面？'], no: ['沒有啦，嚇我一跳。', '可能是風。'], yes: '欸！是花店那隻！', oc: '唷，橘貓喔。', shoe: '紅色的布鞋……是阿吉' },
  m_rose: { sp: 0.62, rec: 0.8, again: 0.4, a: ['……刺刺？', '誰在那裡？'], no: ['……沒事。', '哼。'], yes: '……是你。', oc: '……橘色的。', shoe: '紅色的高跟鞋……是 Rose 姐' },
  m_kui: { sp: 0.75, rec: 1.0, again: 0.3, a: ['網美？妳在下面嗎？', '奇怪，掉到哪了？'], no: ['沒有耶～', '好吧，家人們我們繼續！'], yes: '哇！有貓貓！！', oc: '橘貓！加一！', shoe: '白色的球鞋……是小葵' },
  m_liu: { sp: 0.4, rec: 0.9, again: 0.6, a: ['……有聲音。', '剪刀？'], no: ['……聽錯了。', '老了。'], yes: '……找到了。', oc: '……橘的。', shoe: '黑色的布鞋……是劉師傅' },
  m_gui: { sp: 0.5, rec: 0.9, again: 0.4, a: ['桂圓，你又躲在下面？', '這裡有味道……'], no: ['沒有啊，鼻子壞了。', '是我的糕餅啦。'], yes: '唉唷！抓到了！', oc: '橘貓也來啦？', shoe: '咖啡色的包鞋……是桂嬸' },
  m_kevin: { sp: 0.8, rec: 0.75, again: 0.4, a: ['這裡有不明物體。', '貨架底下請保持淨空。'], no: ['確認完畢。', '沒有異常。'], yes: '發現未登錄商品！', oc: '……橘色商品一件。', shoe: '亮亮的皮鞋……是 Kevin' },
  m_bai: { sp: 0.55, rec: 0.8, again: 0.6, a: ['有灰塵嗎？', '……毛？'], no: ['很好，很乾淨。', '還是再擦一次好了。'], yes: '貓！腳！', oc: '橘色的毛……！', shoe: '白到發亮的皮鞋……是白先生' },
  m_lin: { sp: 0.38, rec: 1.2, again: 0.3, a: ['蘭蘭，妳在下面嗎？', '是不是烏龜跑出來了？'], no: ['呵，老花眼囉。', '沒有就好。'], yes: '哎呀，是隻小虎斑。', oc: '橘貓啊，乖。', shoe: '黑色的舊布鞋……是林老' },
  m_peony: { sp: 0.55, rec: 0.8, again: 0.4, a: ['我的耳環呢？', '富貴，不要躲了。'], no: ['……沒有。', '算了，再買一副。'], yes: '哎呀，小賊。', oc: '……橘的，不搭。', shoe: '金色的高跟鞋……是牡丹夫人' },
  m_saint: { sp: 0.3, rec: 1.2, again: 0, a: ['……'], no: ['……'], yes: '……你。', oc: '……', shoe: '草鞋……是誰？' },
});
Object.assign(HM_TALK, {
  m_ji: { miss: ['咦？這邊的花咧？', '賣掉了嗎？我怎麼沒收到錢？'], missEnd: ['算了啦，可能送人了。', '夜市人多，正常啦！'], drop: '唉唷，什麼掉下來了？', turn: ['…'], hangBed: ['下面有東西？'], hangSofa: ['下面有東西？'], woke: ['誰？'], dream: '……做夢啦。' },
  m_rose: { miss: ['……少了一枝。', '誰拿走的？'], missEnd: ['……哼。', '總有一天會抓到。'], drop: '……又掉了。', turn: ['…'], hangBed: ['……誰？'], hangSofa: ['……誰？'], woke: ['……誰？'], dream: '……沒事。' },
  m_kui: { miss: ['咦咦？花花不見了？', '家人們，剛剛有人看到嗎？'], missEnd: ['可能是下播忘記收了吧～', '算了，再補一把！'], drop: '哎呀，小心小心！', turn: ['…'], hangBed: ['有東西？'], hangSofa: ['有東西？'], woke: ['誰呀？'], dream: '嚇我一跳～' },
  m_liu: { miss: ['……少了一枝。'], missEnd: ['……手腳很快。'], drop: '……什麼掉了？', turn: ['……'], hangBed: ['……'], hangSofa: ['……'], woke: ['……誰。'], dream: '……風。' },
  m_gui: { miss: ['唉唷，我的花呢？', '味道淡了……少一盆！'], missEnd: ['桂圓，是不是你？', '算了，我去煮茶。'], drop: '唉唷喂，掉下來了！', turn: ['…'], hangBed: ['有味道喔。'], hangSofa: ['有味道喔。'], woke: ['誰啊？'], dream: '老了，聽錯了。' },
  m_kevin: { miss: ['庫存對不上……少一件。'], missEnd: ['先列報廢，明天再查。'], drop: '發生工安事件！', turn: ['…'], hangBed: ['……？'], hangSofa: ['……？'], woke: ['會議開始了？'], dream: '……是夢，太好了。' },
  m_bai: { miss: ['這裡……空了一塊。', '不對稱了！'], missEnd: ['……再重新排一次好了。'], drop: '地板！！', turn: ['…'], hangBed: ['……毛？'], hangSofa: ['……毛？'], woke: ['有灰塵？'], dream: '……還好，是白的。' },
  m_lin: { miss: ['咦，這裡本來有一盆的啊？'], missEnd: ['老囉，記錯了。', '花有腳，自己去玩了。'], drop: '哎呀，什麼掉了？', turn: ['…'], hangBed: ['蘭蘭？'], hangSofa: ['蘭蘭？'], woke: ['嗯？天亮了？'], dream: '呵，還早。' },
  m_peony: { miss: ['我的花呢？', '……誰動過這裡？'], missEnd: ['再叫人送一車來。'], drop: '哎，那是法國的……', turn: ['…'], hangBed: ['富貴？'], hangSofa: ['富貴？'], woke: ['幾點了？'], dream: '……美容覺。' },
  m_saint: { miss: ['……'], missEnd: ['……'], drop: '……', turn: ['……'], hangBed: ['……'], hangSofa: ['……'], woke: ['……'], dream: '……' },
});
// 口袋裡的東西（摸走）
Object.assign(LOOT, {
  m_ji: { id: 'coins', name: '一把零錢', use: '夜市的零錢，亮晶晶的。NT$ 300', q: '咦？我的零錢咧？', f: sc => { sc.run.money += 300; } }, m_rose: { id: 'lipst', name: '紅色口紅', use: '口紅可以在鏡子上寫字。罐罐 +3', q: '……我的口紅呢？', f: sc => { sc.run.cans += 3; } },
  m_kui: { id: 'pshoot', name: '手機自拍棒', use: '拿去拍橘貓。罐罐 +3', q: '咦？自拍棒呢？', f: sc => { sc.run.cans += 3; } }, m_liu: { id: 'sbeans', name: '一包花生米', use: '劉師傅的下酒菜。罐罐 +3', q: '……花生。', f: sc => { sc.run.cans += 3; } },
  m_gui: { id: 'gcake', name: '桂花糕', use: '還是熱的。罐罐 +3', q: '我的糕呢？', f: sc => { sc.run.cans += 3; } }, m_kevin: { id: 'badge', name: '員工識別證', use: '花漾連鎖的員工價！NT$ 400', q: '我的識別證！', f: sc => { sc.run.money += 400; } },
  m_bai: { id: 'cloth9', name: '白手帕', use: '香香的，拿去墊紙箱。罐罐 +3', q: '……我的手帕！', f: sc => { sc.run.cans += 3; } }, m_lin: { id: 'candy', name: '沙士糖', use: '林老口袋裡都是糖。罐罐 +3', q: '哎？糖果呢？', f: sc => { sc.run.cans += 3; } },
  m_peony: { id: 'earr', name: '珍珠耳環', use: '改天放回她家門口好了。罐罐 +5', q: '我的耳環？', f: sc => { sc.run.cans += 5; } },
});
Object.assign(LOOT_DRAW, {
  coins(g) { for (const [x, y] of [[22, 40], [42, 41], [32, 28]]) { g.fillStyle = '#f0c23a'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffe48a'; g.beginPath(); g.arc(x - 2, y - 2, 6.5, 0, 7); g.fill(); } }, lipst(g) { g.save(); g.translate(32, 32); g.rotate(0.4); g.fillStyle = '#2a2630'; CM.rr(g, -9, 2, 18, 22, 3); g.fill(); g.stroke(); g.fillStyle = '#d8aa50'; g.fillRect(-7, -6, 14, 9); g.strokeRect(-7, -6, 14, 9); g.fillStyle = '#d8263c'; g.beginPath(); g.moveTo(-5.5, -6); g.lineTo(-5.5, -18); g.quadraticCurveTo(2, -26, 5.5, -16); g.lineTo(5.5, -6); g.closePath(); g.fill(); g.stroke(); g.restore(); },
  pshoot(g) { g.lineWidth = 6; g.beginPath(); g.moveTo(14, 52); g.lineTo(38, 26); g.stroke(); g.lineWidth = 4; g.save(); g.translate(42, 20); g.rotate(0.3); g.fillStyle = '#ff9ac0'; CM.rr(g, -9, -14, 18, 28, 4); g.fill(); g.stroke(); g.fillStyle = '#bfe6ff'; g.fillRect(-6, -10, 12, 19); g.restore(); }, sbeans(g) { g.fillStyle = '#e8d8b0'; g.beginPath(); g.moveTo(18, 18); g.lineTo(46, 18); g.lineTo(50, 52); g.lineTo(14, 52); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c8303a'; g.fillRect(17, 30, 30, 11); for (const [x, y] of [[24, 16], [33, 13], [41, 17]]) { g.fillStyle = '#d8a060'; g.beginPath(); g.ellipse(x, y, 6, 4, 0.4, 0, 7); g.fill(); g.stroke(); } },
  gcake(g) { g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(10, 34); g.lineTo(32, 22); g.lineTo(54, 34); g.lineTo(32, 46); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f0c860'; g.beginPath(); g.moveTo(10, 34); g.lineTo(32, 46); g.lineTo(32, 56); g.lineTo(10, 44); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(54, 34); g.lineTo(32, 46); g.lineTo(32, 56); g.lineTo(54, 44); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff9a3a'; for (const [x, y] of [[28, 32], [36, 36], [38, 29]]) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } },
  badge(g) { g.strokeStyle = '#2aa08c'; g.beginPath(); g.moveTo(18, 6); g.lineTo(32, 22); g.lineTo(46, 6); g.stroke(); g.strokeStyle = CM.ink; g.fillStyle = '#ffffff'; CM.rr(g, 16, 20, 32, 38, 4); g.fill(); g.stroke(); g.fillStyle = '#2aa08c'; g.fillRect(18, 22, 28, 9); g.fillStyle = '#8a5a3a'; g.beginPath(); g.arc(32, 41, 7, 0, 7); g.fill(); g.fillStyle = '#5a6a7a'; g.fillRect(23, 51, 18, 3); }, cloth9(g) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(12, 24); g.quadraticCurveTo(32, 12, 52, 22); g.quadraticCurveTo(58, 40, 50, 52); g.quadraticCurveTo(30, 58, 14, 50); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#8fb0dc'; g.beginPath(); g.moveTo(18, 29); g.quadraticCurveTo(32, 20, 47, 28); g.stroke(); },
  candy(g) { for (const [x, y, c] of [[24, 28, '#c86a3a'], [40, 40, '#e8b04a']]) { g.fillStyle = '#fff4dc'; g.beginPath(); g.moveTo(x - 20, y - 7); g.lineTo(x - 9, y); g.lineTo(x - 20, y + 7); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 20, y - 7); g.lineTo(x + 9, y); g.lineTo(x + 20, y + 7); g.closePath(); g.fill(); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.stroke(); } }, earr(g) { for (const x of [21, 43]) { g.lineWidth = 3; g.strokeStyle = '#d8aa50'; g.beginPath(); g.arc(x, 18, 6, 1.6, 7.4); g.stroke(); g.strokeStyle = CM.ink; g.lineWidth = 4; g.fillStyle = '#fbf4ee'; g.beginPath(); g.arc(x, 38, 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - 3, 34, 3.5, 0, 7); g.fill(); } },
});

// ---------- 這家的店貓：在巷子裡等你、在店裡陪你 ----------
class MsPal extends StaffCat {
  constructor(S, id) { super(S, id); this.gear = RV[id].gear || {}; this.script = null; this.home = null; this.bub = null; this.said = 0; }
  say(s, d = 2.4) { this.bub = { s, t: 0, d }; SFX.play(this.id === 'saint' ? 'chime' : 'meowR'); }
  *walk(pts, sp = 40) { this.go(pts, sp); while (this.P.length) yield; }
  *leap(x, z, h = 0, o) { this.hop(x, z, h, o); while (this.J) yield; }
  *hold(t, f) { while (t > 0) { const dt = yield; t -= dt; if (f && f(dt, t) === false) return; } }
  run(g) { this.script = g; g.next(); }
  update(dt) {
    const S = this.S, c = this.oc; SfCat.prototype.update.call(this, dt); if (S.folk && !this.J && (c.h || 0) < 0.3 && this.P.length) for (const n of S.folk) { if (n.hidden) continue; const dx = (c.x - n.x) / TS, dz = (c.y - n.y) / TS * 1.2, d = Math.hypot(dx, dz) || 0.01; if (d < 0.44) { const k = (0.44 - d) * TS / d; c.x += dx * k; c.y += (dz || 0.1) * k; } }   // 從人的腳邊繞過去
    if (this.bub && (this.bub.t += dt) > this.bub.d) this.bub = null;
    if (this.script) { if (this.script.next(dt).done) this.script = null; return; } if (this.J || this.P.length) return; if (this.home) { this.home(this, dt); return; }
    const d = Math.hypot(S.cat.x - c.x, S.cat.y - c.y) / TS, look = clamp((S.cat.x - c.x) / TS * 0.8, -1, 1), t = this.t; if (d < 2.6 && (S.cat.h || 0) < 1.2) { c.play = { n: 'sit', o: { look, eo: 1, smile: this.id === 'rose' ? 0 : 0.5, lid: this.id === 'rose' ? 0.35 : 0.05, mo: this.bub && this.bub.t < 0.5 ? 0.6 * Math.sin(Math.min(1, this.bub.t * 2) * Math.PI) : 0 }, k: 1.3 }; this.clipA = null; return; }
    const a = Math.floor(t / 7) % 3, clip = ['look', this.id === 'gui' || this.id === 'peony' ? 'loafLook' : 'groom', 'look2'][a]; if (this.clipA !== a || !c.play || c.play.done || !c.play.clip) { this.clipA = a; c.play = { clip }; }
  }
  // 頭上的泡泡
  over(g, W, H) {
    const o = this.oc, b = this.bub; if (this.off || (!b && !o.emote)) return; const [x, y] = R3.at(o.x, o.y + 0.5, 0.95 * CZ + (o.h || 0) * Math.cos(R3.pitch)); if (x < -30 || x > W + 30 || y < 60 || y > H) return; const s = (R3.ppu || 60) / 60;
    if (o.emote) CM.emote(g, x, y - 4, o.emote, s); if (b) CT.bubble(g, b.s, x, y - 34 * Math.max(0.8, s), clamp(15 * s, 13, 18), x, y - 4, { k: smooth(clamp(Math.min(b.t / 0.16, (b.d - b.t) / 0.14), 0, 1)), W });
  }
}

// ================= 一家店 =================
class MsHome extends Home {
  constructor(sc, D) { super(sc, D); this.ms = 1; this.mid = D.mid; this.MS = msS(sc.run, D.mid); this.spotN = 0; this.kingOut = false; this.kingT = 0; this.palUsed = false; if (D.start) D.start(this); }
  get event() { return null; }   // 花店裡不會停電、下雨
  capacity() { const o = this.target && this.target.o; return this.sc.capacity() + (o && o.king ? 1 : 0); }   // 鎮店花不佔嘴巴的位子
  get king() { return this.flowers.find(f => f.king); }
  get kingOn() { return this.cat.carry.some(f => f.pot && f.pot.king); }
  seen(n) { if (this.D.cover && this.D.cover(this, n)) return 0; if (this.D.see) { const v = this.D.see(this, n); if (v !== undefined) return v; } return super.seen(n); }
  caught(n) { this.spotN++; super.caught(n); }
  passOut() { if (this.kingOn) this.kingOut = true; super.passOut(); }
  findTarget() {
    super.findTarget(); const b = this.target; if (b && b.kind === 'gate' && this.kingOn) UI.setAction('帶花回家');
    // 店貓旁邊：碰鼻子，牠會告訴你一點什麼
    const P = this.pal, c = this.cat; if (!b && !this.tr && !this.doll && !this.hs && !c.jump && P && !P.off && !P.script && !P.J && Math.abs((c.h || 0) - P.h) < 0.4 && Math.hypot(c.x / TS - P.X, (c.y / TS - P.Z) * 0.9) < 0.95) { this.target = { kind: 'pal', o: { x: P.X, z: P.Z, h: P.h } }; UI.setAction(`問${P.name}`); }
  }
  action() {
    const b = this.target; if (!this.card && !this.tr && b && !this.cat.jump) { if (b.kind === 'pal') { this.askPal(); return; } if (b.kind === 'gate' && this.kingOn) { this.leave(); return; } } super.action();
  }
  askPal() { const P = this.pal, L = this.D.tips(this), i = (this.tipN = (this.tipN || 0) + 1) - 1; P.say(L[Math.min(i, L.length - 1) % L.length], 3.4); this.cat.dir = P.X < this.cat.x / TS ? 'left' : 'right'; P.mood('note', 1); }
  skills() { super.skills(); }
  skill(id) { if (id === 'pal') { if (!this.palUsed && !this.card && !this.tr && !this.cat.jump) this.palHelp(); return; } super.skill(id); }
  palHelp() { this.palUsed = true; const P = this.pal; CATV.say('mew', { vol: 0.6 }); P.mood('ex', 1); P.oc.play = null; P.run(this.D.help(this, P)); }
  closeCard() {
    if (!this.card || this.card.t < 0.5) return; const m = this.card.m, first = this.card.first; this.card = null; Input.game = null; Input.release(); if (!first || !m.id) return; this.run.cans += 3; SFX.play('heart');
    const n = this.mems.filter(q => this.S.mem[q.id]).length; UI.toast(n >= this.mems.length ? `${this.D.who}的回憶都找到了！　罐罐 +3` : `找到${this.D.who}的回憶 ${n}/${this.mems.length}　罐罐 +3`, 3000);
  }
  leave(o = {}) {
    if (this.left) return; const sc = this.sc, MS = this.MS, run = this.run; if (!o.kicked && this.kingOn) this.kingOut = true; super.leave(o); if (this.D.bye) this.D.bye(this); if (o.kicked) { msOf(run).last = this.mid; return; }
    if (!this.kingOut) { msOf(run).last = this.mid; return; }
    const st = [1, this.spotN ? 0 : 1, this.mems.every(m => this.S.mem[m.id]) ? 1 : 0], first = !MS.got, nw = st.map((v, i) => (v && !MS.st[i] ? 1 : 0)), i = MS_IDS.indexOf(this.mid), cans = nw.reduce((a, b) => a + b, 0) * 10 + (first ? 20 + i * 5 : 0);
    MS.got = 1; MS.st = MS.st.map((v, i) => v || st[i]); MS.spot = Math.min(MS.spot === undefined ? 99 : MS.spot, this.spotN); run.cans += cans; run.stats.msKing = (run.stats.msKing || 0) + 1; if (first) msOf(run).gift = this.mid; sc.msBack = { id: this.mid, st, nw, first, cans, spot: this.spotN, t: MS_FLOWER[this.mid] };
  }
}
// 把一家店登記進來：店貓、泡泡、共用的動作都在這裡接好
const MS_B = {}; function msArt(id, A) { const B = MS_B[id], D = MSHOP[id]; for (const k in A) { if (k === 'draw') B.draw = A.draw; else if (k === 'overlay') B.over = A.overlay; else D[k] = A[k]; } }   // 畫面的部分寫在另一個檔（ms_*art.js）
function msShop(id, D) {
  const M = msM(id), B = MS_B[id] = { init: D.init, tick: D.tick, draw: D.draw, over: D.overlay, use: D.use, sk: D.skills, take: D.onTake };
  Object.assign(D, {
    id: 's_' + id, mid: id, owner: 'public', who: M.name, outName: '巷子', slow: D.slow || 0.16, alley: { x: MS_POST.x, z: MS_POST.z, dz: MS_POST.z, out: MS_POST.out },
    init(hm) { hm.pal = new MsPal(hm, id); const k = hm.flowers.find(f => f.king); if (k && !k.own) k.own = 2; if (B.init) B.init(hm); }, tick(hm, dt) { hm.pal.update(dt); if (hm.kingT > 0) hm.kingT += dt; if (B.tick) B.tick(hm, dt); },
    draw(hm, st, F, L, vis) { if (B.draw) B.draw(hm, st, F, L, vis); if (vis(hm.pal.Z)) hm.pal.draw(F); const k = hm.king; if (k && k.own === 2 && !k.hid && vis(k.z)) { const A = homeVase(k.t, k.vase, true), q = (k.avail ? 1.34 : 1.12) * (k.big || 1); pushSprite(F.sprites, Object.assign({}, A, { w: A.w * q, h: A.h * q, lift: (A.lift || 0) * q }), k.x * TS, k.z * TS, { lift: k.h * Math.cos(R3.pitch), minLight: [0.5, 0.46, 0.5], alpha: k.on && hm.fd[k.on] < 0.9 ? Math.max(0.34, hm.fd[k.on]) : undefined }); shadowAt(F, k.x * TS, k.z * TS, 0.42, 0.2, 0.8, k.h); if (k.avail) for (let i = 0; i < 3; i++) { const u = (hm.t * 0.45 + i / 3) % 1; glowQuad(F.glow, k.x + Math.sin(i * 2.6 + hm.t * 0.6) * 0.3, k.h + 0.3 + u * 0.7, k.z + 0.08, 0.09, [1, 0.92, 0.6, 0.85 * Math.sin(u * Math.PI)]); } } if (k && k.avail && !k.hid && vis(k.z)) { const p = 0.5 + 0.5 * Math.sin(hm.t * 2.2); glowQuad(F.glow, k.x, k.h + 0.5, k.z + 0.05, 0.95, [1, 0.86, 0.5, 0.16 + p * 0.1]); } },
    overlay(hm, g, W, H) { if (B.over) B.over(hm, g, W, H); if (lowK(hm) < 0.5) hm.pal.over(g, W, H); msKingMark(hm, g, W, H); },
    skills(hm, L) { if (B.sk) B.sk(hm, L); if (!hm.palUsed && !hm.pal.off && D.help && !(D.helpNo && D.helpNo(hm))) L.push({ id: 'pal', label: `找${hm.pal.name}`, n: '' }); },
    use(hm, k, o) { if (B.use) B.use(hm, k, o); },
    onTake(hm, f) {
      if (!f.king) { hm.missed = f; if (B.take) B.take(hm, f); return; } hm.kingT = 0.001; SFX.play('chime'); SFX.play('heart'); vibrate([20, 40, 20]); hm.fx.hearts(f.x * TS, f.z * TS, 5); const first = !hm.MS.got; UI.toast(D.takeSay || (first ? `只叼走一枝，那盆還好好的。快回${D.hole ? '洞口' : '貓門'}！` : '又一枝！快走！'), 3000); if (D.onKing) D.onKing(hm, f);
    },
  });
  if (!D.gate) D.gate = { x: 1.4, z: D.L - 0.5 }; MSHOP[id] = D; return D;
}
// 鎮店花不在畫面裡的時候：邊邊有一個小箭頭指著它
function msKingMark(hm, g, W, H) {
  const k = hm.king; if (!k || !k.avail || hm.card || lowK(hm) > 0.4 || hm.sc.mode !== 'zone' || hm.cine) return; const [x, y] = GL3.project(k.x, k.h + 0.5, k.z), m = 34, y0 = 150, y1 = H - 210; if (x > 8 && x < W - 8 && y > 74 && y < H - 60) return;
  const cx = W / 2, cy = H / 2, a = Math.atan2(y - cy, x - cx), ex = clamp(x, m, W - m), ey = clamp(y, ex > W - 92 ? 184 : y0, y1), p = 0.5 + 0.5 * Math.sin(hm.t * 3); g.save(); g.globalAlpha = 0.86; g.translate(ex, ey); g.fillStyle = 'rgba(24,14,40,0.62)'; g.beginPath(); g.arc(0, 0, 21, 0, 7); g.fill(); g.strokeStyle = `rgba(255,214,110,${0.6 + p * 0.4})`; g.lineWidth = 2.5; g.stroke(); CT.flower(g, k.t, 0, 2, 30, 0); g.rotate(a); g.fillStyle = '#ffd66e'; g.beginPath(); g.moveTo(31 + p * 3, 0); g.lineTo(23 + p * 3, -6); g.lineTo(23 + p * 3, 6); g.closePath(); g.fill(); g.restore();
}

// ================= 主人 =================
// 一直看著某個方向，左右慢慢掃
HomeFolk.prototype.sweep = function (dt, a, amp, sp = 0.8) { this.ang = angTurn(this.ang, a + Math.sin(this.hm.t * sp) * amp, dt * 3); this.dir = angToDir(this.ang); this.turning = 0.16; this.moving = false; };
class MsMaster extends HomeFolk {
  constructor(hm, o) { super(hm, 'm_' + hm.D.mid, 'm_' + hm.D.mid, Object.assign({ speed: 21, range: 5 }, o)); this.deaf = 0; }
  leaveSeat() { this.lookAng = undefined; this.wantSit = false; }
  resume() { super.resume(); this.lookAng = undefined; }
  // 打斷現在的事，先做這件事，做完再回去過日子
  cut(g) { this.path = []; this.state = 'live'; this.lookAng = undefined; this.moving = false; this.range = this.range0; this.half = this.half0; this.blind = false; const self = this; this.script = (function* () { if (self.sitK > 0) yield* self.rise(); yield* g; })(); this.script.next(); }
  hearHome(x, y, r, src, hm) {
    if (this.y > (hm.L - 0.3) * TS || !this.active() || this.state === 'alert') return; if (this.peek) { this.hear(x, y, hm); return; } if (this.deaf > 0 || this.busy) return; if (this.state !== 'live' && !/investigate|look/.test(this.state)) return;
    const f = src === 'obj' && hm.lastPush && hm.falls.find(q => q.o === hm.lastPush.o && !q.clean); if (f) { this.setEmote('ex', 1); this.cut(this.tidy(hm, f)); return; } this.goSee(x, y, 1.15);
  }
}
// 路過的人：不會看到貓（貓比較矮），可是腳很大。跟著 MsFlock 一群一群走
class MsWalker extends HomeFolk {
  constructor(hm, key, o = {}) { super(hm, key, 'wang', Object.assign({ x: -40, y: 12, speed: 13 }, o)); this.blind = true; this.extra = 1; this.sitK = 0; this.vz = 0; }
  active() { return false; } hearHome() { } hear() { return false; } spot() { } goSee() { }
  update(dt) { Human.prototype.update.call(this, dt); if (this.peekSay) { this.peekSay.t += dt; if (this.peekSay.t > this.peekSay.d) this.peekSay = null; } if (this.script) { if (this.script.next(dt).done) this.script = null; } }
}
// 一群人：dir 往哪邊走、off 每個人的位置。貓走在中間就會被腳擋住
class MsFlock {
  constructor(hm, o) { Object.assign(this, { hm, x: 0, z: 8, dir: 1, sp: 1.05, gap: 3, W: hm.W, stop: 0, L: [] }, o); this.L = o.keys.map((k, i) => { const w = new MsWalker(hm, k); w.off = o.off[i % o.off.length]; w.flock = this; w.ph = i * 1.7; hm.folk.push(w); return w; }); this.tick(0); }
  get span() { return Math.max(...this.L.map(w => Math.abs(w.off[0]))); }
  tick(dt) {
    const hm = this.hm, c = hm.cat, cx = c.x / TS, cz = c.y / TS, low = (c.h || 0) < 0.4; if (this.stop > 0) this.stop -= dt; else this.x += this.dir * this.sp * dt; const e = this.span + 1.4; if (this.dir > 0 ? this.x > this.W + e + this.gap : this.x < -e - this.gap) { this.x = this.dir > 0 ? -e : this.W + e; if (this.onLap) this.onLap(this); }
    for (const w of this.L) {
      if (w.script) continue; const tx = this.x + this.dir * w.off[0], tz = this.z + w.off[1] + (w.dz || 0) + Math.sin(hm.t * 0.5 + w.ph) * 0.04; let want = 0; const dx = (cx - tx) * this.dir, dz = cz - tz; if (low && dx > -0.3 && dx < 0.62 && Math.abs(dz) < 0.34) want = dz > 0 ? -0.3 : 0.3;   // 貓在腳邊：往旁邊讓一步
      w.vz += (want - w.vz) * Math.min(1, dt * 4); const mv = this.stop <= 0; w.x = tx * TS; w.y = (tz + w.vz) * TS; w.hidden = tx < -1.5 || tx > this.W + 1.5; w.moving = mv; if (mv) { w.ang = this.dir > 0 ? 0 : Math.PI; w.dir = this.dir > 0 ? 'right' : 'left'; }
    }
  }
}
// 路人剛好站在貓前面：上半身變淡，看得到腳邊的貓
{ const df = Home.prototype.drawFolk; Home.prototype.drawFolk = function (n, F, L, vis, cp, sp) {
  if (!n.extra) return df.call(this, n, F, L, vis, cp, sp); const c = this.cat, dz = (n.y - c.y) / TS, dx = Math.abs(n.x - c.x) / TS, hid = dz > 0.02 && dz < 3.1 + (c.h || 0) * 1.6 && dx < 0.62, a = n.fadeK = (n.fadeK === undefined ? 1 : n.fadeK) + ((hid ? 0.3 : 1) - (n.fadeK === undefined ? 1 : n.fadeK)) * Math.min(1, R3.dt * 9); if (!vis(n.y / TS)) return;
  const A = ART.human(n), b = pushSprite(F.sprites, A, n.x, n.y + 0.04 * TS, { minLight: [0.34, 0.31, 0.36], alpha: a > 0.97 ? undefined : a }); if (b) b.npc = true; shadowAt(F, n.x, n.y + 0.04 * TS, 0.72, 0.28);
}; }
// 貓在人群的腳中間：0 沒有、1 完全被擋住
function msCover(hm) { const c = hm.cat; if ((c.h || 0) > 0.4 || c.jump) return 0; let k = 0; for (const n of hm.folk) if (n.extra && !n.hidden) { const d = Math.hypot(n.x - c.x, (n.y - c.y) * 1.15) / TS; k += Math.max(0, 1 - d / 1.12); } return clamp((k - 0.35) / 0.45, 0, 1); }

// ================= 走屋脊的短片（去的時候、帶著花回來的時候） =================
class MsTrip {
  constructor(sc, id, kind, res) { this.ms = 1; this.sc = sc; this.id = id; this.kind = kind; this.R = res; this.M = msM(id); this.D = MSHOP[id]; this.t = 0; this.done = false; this.dur = kind === 'go' ? 5.4 : 999; this.out = 0; this.st = 0; this.fx = new CuteFx(); this.C = {}; this.pt = kind === 'go' && id === 'saint' && partyOn(sc.run); }
  input(type) { if (!/^(down|key|tap|press)$/.test(type)) return; if (this.kind === 'go') { if (this.t > 0.5 && !this.out) this.out = this.t; } else if (this.t < 2.7) this.t = 2.7; else if (this.t > 3.1 && !this.out) this.out = this.t; }
  update(dt) {
    const t0 = this.t; this.t += dt; const t = this.t; if (this.kind === 'go') { if (Math.floor(t * 5.2) !== Math.floor(t0 * 5.2)) SFX.noise(0.03, { vol: 0.035, freq: 900 }); for (const g of this.gaps || []) if (t0 < g && t >= g) SFX.play('jump'); if (!this.out && t > this.dur - 0.35) this.out = t; }
    else { [0, 1, 2].forEach(i => { const a = 0.9 + i * 0.34; if (t0 < a && t >= a && this.R.st[i]) { SFX.play('coin'); SFX.tone(880 * Math.pow(1.26, i), 0.25, { vol: 0.09, type: 'triangle' }); } }); if (t0 < 0.3 && t >= 0.3) SFX.play('chime'); }
    if (this.out && t - this.out > 0.35) this.done = true;
  }
  mc(g, key, Q, psi, x, y, s, o = {}) { let J; g.save(); CUTE_DIRECT = g; CUTE_PRE = 'ms'; CUTE_AT = null; CUTE_SHADE = o.shade || 0; CUTE_LIFT = o.lift || 0; try { J = cuteCat(g, key, this.t, Q, psi, x, y, s, { k: o.k || 2, walk: o.walk }); } finally { CUTE_DIRECT = null; CUTE_PRE = ''; CUTE_SHADE = CUTE_LIFT = 0; g.restore(); } return J; }
  pal(fn) { return withCat(SHOP_CATS[this.id].pal, RV[this.id].gear || {}, fn); }
  layer(k, w, h, fn) { const z = Math.min(R3.dpr || 1, 2), id = k + Math.round(w) + 'x' + Math.round(h); if (this.C[id]) return this.C[id]; const c = makeCanvas(Math.max(2, Math.round(w * z)), Math.max(2, Math.round(h * z))), g = c.getContext('2d'); g.scale(z, z); g.lineJoin = g.lineCap = 'round'; fn(g, w, h); return (this.C[id] = c); }
  // 天空、遠遠的街屋、近的屋頂
  sky(W, H) {
    return this.layer('sky', W, H, (g, w, h) => {
      NBG.sky(g, w, h, '#0d1440', '#33408a', '#a878a8'); const R = rng(5); for (let i = 0; i < 110; i++) { g.globalAlpha = 0.25 + R() * 0.7; g.fillStyle = '#fff'; const s = 0.6 + R() * 1.5; g.fillRect(R() * w, R() * h * 0.6, s, s); } g.globalAlpha = 1; const m = Math.min(w, h); NBG.moon(g, w * 0.7, h * (this.kind === 'go' ? 0.2 : 0.34), m * (this.kind === 'go' ? 0.12 : 0.26));
      for (let i = 0; i < 6; i++) { const x = R() * w, y = h * (0.12 + R() * 0.36), r = m * (0.1 + R() * 0.12); g.fillStyle = 'rgba(190,190,240,0.1)'; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + (j - 2) * r * 0.7, y + Math.sin(j * 2) * r * 0.1, r * 0.7, r * 0.2, 0, 0, 7); g.fill(); } }
    });
  }
  town(W, H, near) {
    return this.layer(near ? 'mid' : 'far', W * 2, H * 0.5, (g, w, h) => {
      const R = rng(near ? 21 : 9), col = near ? ['#2c2d62', '#33306a', '#28305e'] : ['#4a4a8c', '#534e92', '#454c8a'], N = near ? 11 : 17, bw = w / N;
      for (let i = 0; i < N; i++) {
        const x = i * bw, hh = h * (near ? 0.34 + R() * 0.3 : 0.4 + R() * 0.42), y = h - hh, c = col[i % 3]; g.fillStyle = c; g.fillRect(x, y, bw + 1, hh); g.fillStyle = shade(c, 0.12); g.fillRect(x, y, bw + 1, 3);
        for (let a = 0; a < 5; a++) for (let b = 0; b < 9; b++) if (R() < (near ? 0.32 : 0.24)) { const wx = x + bw * (0.12 + a * 0.17), wy = y + 14 + b * hh / 8.5; if (wy < h - 6) { g.fillStyle = R() < 0.75 ? 'rgba(255,214,130,0.85)' : 'rgba(170,220,255,0.7)'; g.fillRect(wx, wy, bw * 0.09, near ? 7 : 4.5); } }
        const k = R(); g.fillStyle = shade(c, -0.12); if (k < 0.4) { const tw = bw * 0.24, tx = x + bw * (0.2 + R() * 0.4); g.fillRect(tx, y - tw * 1.15, tw, tw * 0.9); g.beginPath(); g.ellipse(tx + tw / 2, y - tw * 1.15, tw / 2, tw * 0.18, 0, 0, 7); g.fill(); for (const q of [0.12, 0.8]) g.fillRect(tx + tw * q, y - tw * 0.3, tw * 0.08, tw * 0.3); g.fillStyle = 'rgba(220,226,255,0.3)'; g.fillRect(tx + tw * 0.16, y - tw * 1.1, tw * 0.12, tw * 0.78); }
        else if (k < 0.7) { g.beginPath(); g.moveTo(x + bw * 0.1, y); g.lineTo(x + bw * 0.1, y - bw * 0.2); g.lineTo(x + bw * 0.8, y - bw * 0.32); g.lineTo(x + bw * 0.8, y); g.fill(); } else { g.strokeStyle = shade(c, -0.12); g.lineWidth = near ? 2.4 : 1.6; g.beginPath(); g.moveTo(x + bw * 0.5, y); g.lineTo(x + bw * 0.5, y - bw * 0.42); for (const q of [0.2, 0.3, 0.4]) { g.moveTo(x + bw * 0.38, y - bw * q); g.lineTo(x + bw * 0.62, y - bw * q); } g.stroke(); }
      }
    });
  }
  // 屋脊：紅瓦、綠鐵皮、水泥女兒牆，一段一段接起來
  roof(W, H) {
    const up = this.id === 'saint' && this.kind === 'go', L = this.segs || (this.segs = up ? [[0, 1.5, 0], [1.72, 1.34, 3], [3.28, 1.42, 3], [4.92, 2.4, 3]] : [[0, 1.5, 0], [1.72, 1.34, 1], [3.28, 1.42, 2], [4.92, 2.4, 0]]); return this.layer('roof', W * 7.4, H * 0.42, (g, w, h) => {
      for (const [x0, l, k] of L) {
        const x = x0 * W, ww = l * W, y = 26; if (k === 0) {   // 紅瓦
          g.fillStyle = '#7a3a40'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + ww + 6, y); g.lineTo(x + ww + 26, h); g.lineTo(x - 26, h); g.closePath(); g.fill(); for (let j = 0; j < 12; j++) { const yy = y + 10 + j * 19; for (let i = 0; i * 21 < ww + 60; i++) { const xx = x - 30 + i * 21 + (j % 2) * 10; if (xx < x - 24 - j || xx > x + ww + 6 + j * 1.5) continue; g.fillStyle = ['#8c444a', '#96505a', '#813c46'][(i * 3 + j) % 3]; g.beginPath(); g.arc(xx + 10, yy, 11, 0, Math.PI); g.fill(); g.strokeStyle = 'rgba(40,14,30,0.5)'; g.lineWidth = 1.4; g.stroke(); } }
          g.fillStyle = '#a85a5c'; CM.rr(g, x - 12, y - 8, ww + 24, 16, 8); g.fill(); g.strokeStyle = '#2a1230'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,200,200,0.35)'; g.fillRect(x - 4, y - 5, ww + 8, 3);
        } else if (k === 3) {   // 雲
          const R = rng(40 + Math.round(x0 * 10)); for (const [dy, c0, a] of [[34, '#8794cc', 0.9], [18, '#b4c0e6', 0.95], [0, '#e8eefc', 1]]) { g.fillStyle = c0; g.globalAlpha = a; for (let i = 0; i * 26 < ww + 10; i++) { const r = 20 + R() * 12; g.beginPath(); g.ellipse(x + i * 26 + (R() - 0.5) * 10, y + dy + r * 0.62 - 4, r * 1.25, r * 0.72, 0, 0, 7); g.fill(); } CM.rr(g, x - 8, y + dy + 5, ww + 16, 40, 20); g.fill(); } g.globalAlpha = 1; for (let i = 0; i < 26; i++) { const r = 26 + R() * 34; g.fillStyle = ['rgba(150,164,214,0.5)', 'rgba(196,208,240,0.45)', 'rgba(110,124,184,0.5)'][i % 3]; g.beginPath(); g.ellipse(x + R() * ww, y + 62 + R() * h * 0.5, r * 1.5, r * 0.62, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i * 44 < ww - 20; i++) { g.beginPath(); g.ellipse(x + 20 + i * 44, y + 2, 16, 3.4, 0, 0, 7); g.fill(); }
        } else if (k === 1) {   // 綠鐵皮
          g.fillStyle = '#2f6a62'; g.fillRect(x - 8, y, ww + 16, h); for (let i = 0; i * 16 < ww + 16; i++) { g.fillStyle = i % 2 ? '#3a7a70' : '#2a5f58'; g.fillRect(x - 8 + i * 16, y, 8, h); } g.fillStyle = '#4a9284'; g.fillRect(x - 12, y - 7, ww + 24, 12); g.strokeStyle = '#12242e'; g.lineWidth = 3; g.strokeRect(x - 12, y - 7, ww + 24, 12); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(180,110,70,0.35)'; g.beginPath(); g.ellipse(x + ww * (0.1 + i * 0.2), y + 40 + i % 2 * 30, 16, 26, 0, 0, 7); g.fill(); }
        } else {   // 女兒牆＋盆栽
          g.fillStyle = '#5c5a78'; g.fillRect(x - 6, y, ww + 12, h); g.fillStyle = '#7a789a'; g.fillRect(x - 12, y - 7, ww + 24, 13); g.strokeStyle = '#1e1c36'; g.lineWidth = 3; g.strokeRect(x - 12, y - 7, ww + 24, 13); for (let i = 0; i < 6; i++) { g.fillStyle = '#4e4c6a'; g.fillRect(x + ww * (0.06 + i * 0.16), y + 26, ww * 0.1, h * 0.4); } for (let i = 0; i < 3; i++) { const px = x + ww * (0.2 + i * 0.3); g.fillStyle = '#9a5a48'; g.fillRect(px - 9, y + 14, 18, 15); g.fillStyle = '#4f9a6a'; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(px + (j - 2) * 6, y + 8 - (j % 2) * 5, 6, 9, (j - 2) * 0.3, 0, 7); g.fill(); } }
        }
      }
    });
  }
  render3D(g, W, H) {
    const t = this.t, z = Math.min(W / 412, H / 640), wd = W > H * 1.15, ks = smooth(clamp(t / 0.35, 0, 1)) * (this.out ? 1 - smooth(clamp((t - this.out) / 0.32, 0, 1)) : 1); g.save(); g.drawImage(this.sky(W, H), 0, 0, W, H); const go = this.kind === 'go', v = go ? W * 1.02 : 0, cam = go ? t * v : W * 5.1, ry = H * (wd ? 0.74 : go ? 0.66 : 0.75), up = go && this.id === 'saint' ? smooth(clamp((t - 0.7) / 2.4, 0, 1)) : 0;
    for (const [near, k] of [[0, 0.1], [1, 0.26]]) { const im = this.town(W, H, near), off = (cam * k) % (W * 2), y = ry - H * 0.5 + H * (near ? 0.1 : 0.04) + (go ? up * H * (near ? 0.62 : 0.5) : H * 0.12); g.drawImage(im, -off, y, W * 2, H * 0.5); g.drawImage(im, W * 2 - off, y, W * 2, H * 0.5); }
    { const q = g.createLinearGradient(0, ry - H * 0.2, 0, ry + H * 0.06); q.addColorStop(0, 'rgba(150,120,180,0)'); q.addColorStop(1, 'rgba(120,100,170,0.5)'); g.fillStyle = q; g.fillRect(0, ry - H * 0.2, W, H * 0.3); } g.fillStyle = '#1a1c44'; g.fillRect(0, ry + 20, W, H); if (up > 0) { g.globalAlpha = up; const q = g.createLinearGradient(0, ry - H * 0.1, 0, H); q.addColorStop(0, 'rgba(90,108,186,0)'); q.addColorStop(0.3, '#5a6cba'); q.addColorStop(1, '#2a3574'); g.fillStyle = q; g.fillRect(0, ry - H * 0.1, W, H); for (let i = 0; i < 12; i++) { const r = W * (0.16 + (i % 4) * 0.05), x = ((i * 0.37 * W * 1.6 - t * (30 + i % 3 * 22)) % (W * 1.7) + W * 1.7) % (W * 1.7) - W * 0.35, y = ry - H * 0.05 + (i % 5) * H * 0.045; for (let j = 0; j < 5; j++) { g.fillStyle = ['rgba(170,184,232,0.34)', 'rgba(206,216,246,0.3)'][i % 2]; g.beginPath(); g.ellipse(x + (j - 2) * r * 0.42, y + Math.abs(j - 2) * r * 0.05, r * 0.42, r * 0.2, 0, 0, 7); g.fill(); } } g.globalAlpha = 1; } g.drawImage(this.roof(W, H), -cam, ry - 26 + 8, W * 7.4, H * 0.42);
    const S = (go ? 2.35 : 3.3) * z * (wd ? 1.2 : 1); if (go) this.run2(g, W, H, ry, S, cam, z); else this.sit2(g, W, H, ry, S, z, wd);
    { const q = g.createLinearGradient(0, 0, 0, H * 0.3); q.addColorStop(0, 'rgba(10,8,36,0.6)'); q.addColorStop(1, 'rgba(10,8,36,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H * 0.3); } if (go) this.title(g, W, H, z, wd); else this.result(g, W, H, z, wd);
    if (ks < 1) { g.fillStyle = `rgba(10,6,24,${1 - ks})`; g.fillRect(0, 0, W, H); } g.restore();
  }
  // 兩隻貓一前一後，跑過屋脊；遇到空隙就跳
  run2(g, W, H, ry, S, cam, z) {
    const t = this.t, L = this.segs; const gap = X => { let u = 0; for (let i = 1; i < L.length; i++) { const a = (L[i - 1][0] + L[i - 1][1]) * W, b = L[i][0] * W, c = (a + b) / 2, r = (b - a) / 2 + 44 * z, d = (X - c) / r; if (Math.abs(d) < 1) u = Math.max(u, 1 - d * d); } return u; };
    if (!this.gaps) this.gaps = L.slice(1).map((s, i) => ((L[i][0] + L[i][1]) * W - 40 * z - W * 0.36) / (W * 1.02));
    for (const [who, x] of [['p', W * (W > H ? 0.66 : 0.73) + Math.sin(t * 1.3) * W * 0.015], ['c', W * (W > H ? 0.33 : 0.25) + Math.sin(t * 1.1 + 1) * W * 0.015]]) {
      const u = gap(cam + x), y = ry - u * 62 * z, Q = Object.assign(u > 0.08 ? Object.assign({}, CAT_REST, gaitRun(0.42 + u * 0.05)) : gaitRun(t * 2.7 + (who === 'p' ? 0.3 : 0)), { eo: 1.05, lid: 0.05, er: 0.6, el: 0.6, cam: who === 'c' ? 0.3 : 0.2, smile: 0.4 }); g.fillStyle = `rgba(16,8,36,${0.36 * (1 - u)})`; g.beginPath(); g.ellipse(x, ry + 3, 34 * z, 5 * z, 0, 0, 7); g.fill();
      const f = () => this.mc(g, who, Q, 0.22, x, y, S * (who === 'p' ? 1 + (RV[this.id].fat || 0) * 0.06 : 1), { k: 3, walk: 1, shade: 0.24 }); if (who === 'p') this.pal(f); else f(); if (u < 0.05 && Math.random() < R3.dt * 14) this.fx.add({ k: 'puff', x: x - 24 * z, y: ry, vx: -60 - Math.random() * 60, vy: -10 - Math.random() * 20, life: 0.5, s: 3 + Math.random() * 4, c: 'rgba(220,214,246,0.55)' });
    } this.fx.draw(g, R3.dt);
  }
  title(g, W, H, z, wd) {
    const t = this.t, M = this.M, D = this.D, fs = clamp(W * (wd ? 0.026 : 0.043), 14, 20); if (t < 3.0) CT.strip(g, this.pt ? `跟著${msCat(this.id)}，再往上跑一次……` : this.id === 'saint' ? `跟著${msCat(this.id)}，跑到屋頂的上面、再上面……` : `跟著${msCat(this.id)}，跑過好幾排屋頂……`, W / 2, H * (wd ? 0.16 : 0.13), fs, { k: smooth(clamp((t - 0.3) / 0.2, 0, 1)) * (1 - smooth(clamp((t - 2.75) / 0.2, 0, 1))) + 0.001 }); if (t < 3.0) return;
    // 店的招牌掉下來，晃兩下
    const u = clamp((t - 3.0) / 0.5, 0, 1), y = H * (wd ? 0.3 : 0.27), sw = Math.sin((t - 3) * 7) * 0.05 * Math.exp(-(t - 3) * 2), bw = Math.min(W * 0.8, 360 * Math.max(1, z)), bh = bw * 0.36; g.save(); g.translate(W / 2, -10); g.rotate(sw); g.translate(0, y * (1 - Math.pow(1 - u, 3)) - (1 - u) * bh); g.strokeStyle = CT.ink; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * bw * 0.36, -bh / 2); g.lineTo(s * bw * 0.36, -H); g.stroke(); }
    CT.glow(g, 0, 0, bw * 0.75, M.col, 0.5); CT.box(g, -bw / 2, -bh / 2, bw, bh, 12, shade(M.col, -0.45), 5); CT.box(g, -bw / 2 + 9, -bh / 2 + 9, bw - 18, bh - 18, 7, '#fff6e2', 3); const n = this.pt ? '賞花會' : D.name; CT.ink2(g, n, 0, -bh * 0.1, Math.min(bw * 0.12, (bw - 46) / n.length), shade(M.col, -0.55)); CT.ink2(g, this.pt ? '今晚，不偷花' : D.motto, 0, bh * 0.22, clamp(bw * 0.045, 12, 17), '#7a5a5a', { weight: 700 }); g.restore();
  }
  // 回來：坐在屋脊上看月亮
  sit2(g, W, H, ry, S, z, wd) {
    const t = this.t, cx = wd ? W * 0.7 : W * 0.5, d = 50 * z * (wd ? 1.25 : 1); for (const x of [cx - d, cx + d]) { g.fillStyle = 'rgba(16,8,36,0.36)'; g.beginPath(); g.ellipse(x, ry + 3, 38 * z, 6 * z, 0, 0, 7); g.fill(); }
    this.pal(() => this.mc(g, 'ps', cposeQ(this.id === 'gui' ? 'loaf' : 'sit', { look: -0.6, cam: 0.6, eo: t % 3.4 < 0.14 ? 0.05 : 1, smile: 0.7, np: 1.1 + Math.sin(t * 1.6) * 0.03, ty: 0.9 + Math.sin(t * 1.4) * 0.4, tb: 0.4 }), 1.75, cx + d, ry, S * (1 + (RV[this.id].fat || 0) * 0.06), { k: 1.5, shade: 0.14 }));
    const J = this.mc(g, 'cs', cposeQ('sit', { cam: 0.72, eo: t % 4.1 < 0.14 ? 0.05 : 1, smile: 0.6, np: 1.12 + Math.sin(t * 1.4 + 1) * 0.03, ty: 0.9 + Math.sin(t * 1.2) * 0.4, tb: 0.35 }), 1.15, cx - d, ry, S, { k: 1.5, shade: 0.14 }); if (J && J.hj) { const m = J.hj(0, -3.2, 7.4), x = cx - d + m[0] * S, y = ry + m[1] * S; CT.glow(g, x, y, 46 * z, '#ffe6a0', 0.6 + 0.2 * Math.sin(t * 3)); CT.flower(g, this.R.t, x + 8 * z, y - 3 * z, 50 * z, 1.2 + Math.sin(t * 1.8) * 0.04); }
    for (let i = 0; i < 6; i++) { const u = (t * 0.32 + i / 6) % 1, a = i * 2.3; CT.spark(g, cx - d + Math.cos(a) * 56 * z * (0.5 + u), ry - 60 * z + Math.sin(a) * 40 * z - u * 24 * z, 7 * z * Math.sin(u * Math.PI) + 0.1, i % 2 ? '#ffe08a' : '#ffffff'); }
  }
  result(g, W, H, z, wd) {
    const t = this.t, R = this.R, X = wd ? W * 0.29 : W / 2, y0 = H * (wd ? 0.2 : 0.12), fs = clamp(W * (wd ? 0.045 : 0.085), 24, 40); CT.word(g, FLOWERS[R.t].name, X, y0, Math.min(fs, (W * (wd ? 0.46 : 0.9)) / [...FLOWERS[R.t].name].length), { t: t - 0.3, col: ['#fff6d0', '#ffd25a'], out: '#8a4a7a' });
    const LB = ['拿到鎮店花', '沒有被發現', '看完回憶'], w = Math.min(W * (wd ? 0.15 : 0.27), 118); [0, 1, 2].forEach(i => { const k = clamp((t - 0.9 - i * 0.34) / 0.2, 0, 1); if (k <= 0) return; const x = X + (i - 1) * w, y = y0 + fs * 1.55, s = 17 * (k < 0.6 ? lerp(0.3, 1.3, k / 0.6) : lerp(1.3, 1, (k - 0.6) / 0.4)) * Math.max(0.9, z); CT.star(g, x, y, s, R.st[i] ? '#ffd23a' : 'rgba(40,30,70,0.75)', 3, R.st[i] ? Math.sin(t * 2 + i) * 0.06 : 0); CM.text(g, x, y + 31 * Math.max(0.9, z), LB[i], R.st[i] ? '#fff4d8' : 'rgba(230,220,250,0.6)', clamp(W * 0.032, 11.5, 14), k); });
    const L = []; if (R.cans) L.push(`罐罐 +${R.cans}`); if (R.first) L.push('從明天起，店裡每天多一枝這種花可以賣'); else if (!R.nw.some(v => v)) L.push('又一枝！明天可以賣個好價錢'); if (R.spot && !R.st[1]) L.push(`這次被發現了 ${R.spot} 次`); const k = smooth(clamp((t - 2.1) / 0.3, 0, 1)); L.forEach((s, i) => CM.text(g, X, y0 + fs * 1.55 + 64 * Math.max(0.9, z) + i * 23, s, i ? '#ffe9c4' : '#a8f0bc', clamp(W * 0.036, 13, 16), k)); if (t > 3.1) CM.text(g, W / 2, H - 34, '點一下回巷子', '#fff4e0', 14, 0.6 + 0.3 * Math.sin(t * 4));
  }
}
function msCut(sc, cut, cb) {
  if (sc.nab || !R3.on) { cb(); return; } sc.cat.moving = false; Input.release(); UI.setAction(null); UI.setWait(false, false); UI.setSkills([]); sc.nab = cut; cut.cb = () => { if (Input.game === sc.nabIn) Input.game = null; Input.release(); cb(); }; sc.nabIn = Input.game = type => { if (sc.nab) sc.nab.input(type); return true; };
}

// ================= 進去、出來 =================
function msGo(sc) {
  const P = sc.msg; if (!P || sc.zone || sc.nab) return; const id = P.id; Journey82.save(sc); sc.mode = 'homefade'; Input.release(); UI.setAction(null); UI.setSkills([]); UI.setWait(false, false); if (sc.waiting) sc.stopWait(); Bundles83.warm(MSHOP[id].id); CATV.say('mew', { vol: 0.6 }); SFX.play('meowR'); msCut(sc, new MsTrip(sc, id, 'go'), () => msEnter(sc, id));
}
function msEnter(sc, id) {
  const D = MSHOP[id]; if (!D || sc.zone) return; const c = sc.cat; sc.mode = 'homefade';
  UI.fade(() => MDL.only(D.id).then(ok => {
    if(!ok)return;
    if (G.scene !== sc || sc.mode !== 'homefade') return; const hm = new MsHome(sc, D), g = D.gate; hm.S.n++; hm.MS.n++; sc.zone = hm; sc.mode = 'zone'; const z0 = Math.min(g.z + 0.5, hm.L - 0.2); Object.assign(c, { box: null, pose: null, top: false, h: 0, hidden: false, home: false, und: null, play: null, climb: null, inv: 1.6, dir: 'up', x: g.x * TS, y: z0 * TS, jump: { x0: g.x * TS, y0: z0 * TS, x1: (g.x + (g.in ? g.in[0] : 0)) * TS, y1: (g.z + (g.in ? g.in[1] : -0.55)) * TS, t: 0, dur: 0.42, h0: 0, h1: 0, top: false, hopPx: 5 } }); hm.flap = 0.8; sc.snapCam = true; R3.cam.ready = false; if (D.enter) D.enter(hm, sc);
    UI.banner(hm.pt ? '賞花會' : D.name); const hi = typeof D.hello === 'function' ? D.hello(hm) : D.hello; setTimeout(() => { if (sc.zone === hm && hi) UI.toast(hi, 5200); }, 1300);
  }));
}
{
  const P = NightScene.prototype, up = P.update, ft = P.findTarget, oa = P.onAction, mr = moonRender3D, mo = moonOverlay;
  P.update = function (dt) {
    const n = this.nab; if (n && n.ms) { n.update(Math.min(dt, 0.05)); if (n.done) { this.nab = null; n.cb(); } return; }
    if (this.zone && this.zone.ms && this.time > this.end - 6) this.time = this.end - 6;   // 在高手的店裡，天不會突然亮
    if (this.msBack && this.mode === 'play' && !this.zone && !this.cute) { const R = this.msBack; this.msBack = null; if (this.msg) { this.msg.off = true; this.msg = null; } msCut(this, new MsTrip(this, R.id, 'back', R), () => { if (R.first) UI.toast(`${FLOWERS[R.t].name}放上「鎮店花台」了！　${msN(this.run)}/10`, 3600); checkAchievements(this.run); }); return; }
    if (this.kind === 'night' && !this.msg0 && this.mode === 'play' && !this.zone && R3.on) { this.msg0 = 1; const id = msTonight(this.run); if (id) { const g = this.msg = new MsPal(this, id); g.put(MS_POST.x, MS_POST.z, 0, 'right'); g.t = 3; this.msgT = 0; } }
    const r = up.call(this, dt), g = this.msg; if (g && !this.zone && this.mode === 'play') {
      g.update(Math.min(dt, 0.05)); this.msgT += dt; const d = Math.hypot(this.cat.x - g.oc.x, this.cat.y - g.oc.y) / TS; if (this.msgT > 7 && !g.said) { g.said = 1; if (d < 7) UI.toast(`${g.name}坐在花店旁邊，一直看著你。牠好像想帶你去一個地方……`, 4200); } if (d < 2.6 && !(g.callT > g.t)) { g.callT = g.t + 6; g.say(partyOn(this.run) && g.id === 'saint' ? '（……今晚，大家都在。）' : this.run.ms && msGot(this.run, g.id) ? '喵！（再去一次？）' : '喵！（跟我來！）', 2.4); }
    } return r;
  };
  P.findTarget = function () { ft.call(this); const g = this.msg, c = this.cat; if (!g || this.mode !== 'play' || this.zone || c.top || c.jump || c.und || c.carry.length) return; if (Math.hypot(c.x - g.oc.x, c.y - g.oc.y) / TS > 1.15) return; this.target = { kind: 'ms', ref: { x: g.oc.x, y: g.oc.y } }; UI.setAction('跟牠走'); };
  P.onAction = function () { const t = this.target; if (this.mode === 'play' && t && t.kind === 'ms' && !this.cat.jump) { msGo(this); return; } return oa.call(this); };
  moonRender3D = function (sc, F, L) { mr.call(this, sc, F, L); const g = sc.msg; if (!g || sc.zone || Math.abs(MS_POST.z - R3.cam.z) > 12) return; g.draw(F); glowQuad(F.glow, g.X, 0.3, g.Z - 0.1, 0.9 + Math.sin(g.t * 2.4) * 0.05, [1, 0.84, 0.5, 0.16]); };
  moonOverlay = function (sc, g) { mo.call(this, sc, g); const p = sc.msg; if (!p || sc.zone || sc.mode !== 'play' || lowK(sc) > 0.3) return; if (!(sc.target && sc.target.kind === 'ms') && !p.bub) { const [x, y] = GL3.project(p.X, 0.98, p.Z); if (x > 14 && x < R3.W - 14 && y > 80 && y < R3.H - 110) CM.marker(g, x, y, p.t); } p.over(g, R3.W, R3.H); };
}

// ================= 隔天早上：主人到花店來 =================
// say：[台詞, 誰說（0 主人、1 美玲）, 表情動作]
function* msMorning(S) {
  const run = S.run, A = run.ms, id = A && A.gift; if (!id || !MSHOP[id] || !MSHOP[id].visit) return false; A.gift = null; const D = MSHOP[id], M = msM(id), fl = FLOWERS[MS_FLOWER[id]].name, on = S.shopOn; S.shopOn = false; { let w = 0; yield { update: dt => { w += dt; return w > 5 || !S.shoppers.length; } }; }
  UI.banner(`${M.name}來了`); yield wait(0.9); const w = S.customer('m_' + id); yield S.walkIn(w, COUNTER_SPOT2); Film.keep = true; S.play = 1; try { for (const q of D.visit) { const [text, me, md] = typeof q === 'string' ? [q, 0, D.moods && D.moods[D.visit.indexOf(q)]] : q; yield S.line(me ? S.meiling : w, me ? '美玲' : M.name, text, { mood: md ? M_(md) : undefined, listener: me ? w : S.meiling }); } } finally { Film.keep = false; S.play = 0; } Film.L = null; Film.end(); UI.hideDialog(); yield until(() => !Film.on && Film.k < 0.3); S.cat.pose = 'meow'; S.fx.hearts(S.cat.x, S.cat.y - 10, 6); SFX.play('heart'); CATV.say('mew'); yield wait(1.0); S.cat.pose = null; UI.hideDialog(); UI.toast(`從今天起，每天早上都多一枝${fl}可以賣`, 4200); SFX.play('chime'); yield S.walkOut(w); if (on) S.startShop(); return true;
}
{ const h0 = homeGiftScript; homeGiftScript = function* (S) { const r = yield* msMorning(S); if (r) return true; return yield* h0(S); }; }
// 每天早上：鎮店花台上有的花，各多一枝可以賣
{ const gn = gradeNight; gradeNight = function (run, res, R) { const r = gn(run, res, R); if (run.stock && run.ms) for (const k of MS_IDS) if (msGot(run, k)) run.stock.push({ t: MS_FLOWER[k], fresh: 1.2, owner: 'public', ms: 1 }); return r; }; }

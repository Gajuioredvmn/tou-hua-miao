// ================= 每晚評價＋成就 =================
// 天亮結算時依照表現給 S / A / B / C；成就跨周目保留（重新開始也帶著），解開有罐罐或現金。
function gradeNight(run, res, R) {
  const own = res.deposited.filter(f => !f.gang), st = res.stats || {};
  const checks = [
    { ok: own.length >= 6, half: own.length >= 3, txt: `帶回 ${own.length} 朵`, w: 2 },
    { ok: (st.caught || 0) === 0, half: (st.caught || 0) <= 1 && (st.cuteWin || 0) >= (st.caught || 0), txt: (st.caught || 0) ? `被發現 ${st.caught} 次` : '沒被發現', w: 2 },
    { ok: (st.petals || 0) === 0 && own.length > 0, txt: '花瓣一片都沒掉', w: 1 },
    { ok: !res.lost && !res.timeUp, txt: '天亮前回到家', w: 1 },
    { ok: R.oRes.length > 0 && R.oRes.every(o => o.ok), txt: '訂單全部達成', w: 1 },
    { ok: own.some(f => ['tanhua', 'orchid', 'peony'].includes(f.t)), txt: '偷到稀有的花', w: 1 },
  ];
  let score = 0; for (const c of checks) score += c.ok ? c.w : c.half ? c.w / 2 : 0;
  const g = score >= 7 ? 'S' : score >= 5 ? 'A' : score >= 3 ? 'B' : 'C';
  const cans = { S: 10, A: 5, B: 2, C: 0 }[g];
  run.cans += cans;
  const S = run.stats;
  S.grades = S.grades || {}; S.grades[g] = (S.grades[g] || 0) + 1;
  S.sStreak = g === 'S' ? (S.sStreak || 0) + 1 : 0;
  S.bestStreak = Math.max(S.bestStreak || 0, S.sStreak);
  if (score >= 8) S.perfect = (S.perfect || 0) + 1;
  return { g, score, checks, cans };
}
function gradeHTML(G2) {
  if (!G2) return '';
  return `<div class="grade grade-${G2.g}"><b class="grade-l">${G2.g}</b><div class="grade-c">${G2.checks.map(c => `<span class="${c.ok ? 'ok' : c.half ? 'half' : ''}">${c.ok ? '✔' : c.half ? '△' : '✕'} ${esc(c.txt)}</span>`).join('')}${G2.cans ? `<em>評價獎勵：罐罐 +${G2.cans}</em>` : ''}</div></div>`;
}
// 晚上的小統計累加到整局
function accumNightStats(run, st) {
  const S = run.stats;
  for (const k of ['bridges', 'calls', 'tunnels', 'knocks', 'tucked', 'rides', 'dognap', 'tiger', 'climbs', 'climbTop', 'drawers', 'nests', 'quilts', 'cuddle', 'tops', 'veil', 'boo', 'chand', 'lift', 'chute', 'cloche', 'dome', 'crown', 'piano', 'bells', 'duo', 'tag', 'ocRobo', 'ocPiano', 'ocHome', 'photos', 'rvWin', 'rvEvict', 'rvTug', 'rvTug3', 'rvStatue', 'rvPounce', 'rvBlock', 'rvTrick', 'rvIaiWin', 'rvBomb', 'rvCan', 'rvSoot', 'rvPoke', 'rvHush', 'rvBlame', 'rvMata', 'rvRam', 'rvRacket', 'rvDoor', 'rvLate']) S[k] = (S[k] || 0) + (st[k] || 0);
  S.maxCombo = Math.max(S.maxCombo || 0, st.maxCombo || 0);
}

// ---------- 成就 ----------
const duoDid = (r, home, id) => (((r.homes || {})[home] || {}).duo || {})[id] || 0;   // 橘貓在這個家做過這件事幾次
const DUO_ALL = [['wang', ['tv', 'slip']], ['lin', ['keys', 'lap', 'tag', 'robo']], ['bo', ['borub']], ['mansion', ['bell', 'piano', 'letter', 'block']]];
const ACH = [
  // 街坊故事、見聞
  { id: 'fk1', name: '好聽眾', desc: '聽完第一位居民的故事', c: r => Object.values((r.town || {}).folk || {}).some(n => n >= 4), cans: 20 },
  { id: 'fk6', name: '小鎮的朋友', desc: '六位居民的故事都聽完', c: r => Object.values((r.town || {}).folk || {}).filter(n => n >= 4).length >= 6, cans: 120, title: '大家的貓' },
  { id: 'fnd', name: '好奇心', desc: '找到全部的小鎮見聞', c: r => Object.keys((r.town || {}).finds || {}).length >= 18, cans: 50 },
  // 小鎮、花博、全世界
  { id: 'br1', name: '第一家分店', desc: '開了第一家分店', c: r => Object.keys((r.town || {}).b || {}).length >= 1, cans: 15 },
  { id: 'br5', name: '花滿小鎮', desc: '五個街區都有美玲花坊', c: r => Object.keys((r.town || {}).b || {}).length >= 5, cans: 80 },
  { id: 'brown', name: '再也沒有房東', desc: '買下老店面', c: r => !!(r.town || {}).own, cans: 100, title: '老闆貓' },
  { id: 'expo8', name: '當代藝術', desc: '一晚從花博夜館帶回 8 朵花', c: r => ((r.town || {}).expoBest || 0) >= 8, cans: 30 },
  { id: 'expoC', name: '花博冠軍花', desc: '偷到花博正中央那一盆', c: r => ((r.town || {}).crown || 0) >= 1, cans: 40, title: '展品本人' },
  { id: 'wd4', name: '跨國企業', desc: '在 4 個城市開分店', c: r => Object.keys((r.town || {}).w || {}).length >= 4, cans: 100 },
  { id: 'wdall', name: '統治全世界花店', desc: '連月球都開了分店', c: r => Object.keys((r.town || {}).w || {}).length >= 8, cans: 300, title: '世界花店之王' },
  // 鑽進巨人的家
  { id: 'hm1', name: '從貓門進來', desc: '第一次鑽進鄰居的家', c: r => Object.values(r.homes || {}).some(h => h.n > 0), cans: 5 },
  { id: 'hm3', name: '每一家都熟', desc: '三位鄰居的家都鑽進去過', c: r => ['wang', 'lin', 'bo'].every(k => ((r.homes || {})[k] || {}).n > 0), cans: 15 },
  { id: 'hmtuck', name: '我是布偶', desc: '被王太太抱去睡覺', c: r => (r.stats.tucked || 0) >= 1, cans: 20 },
  { id: 'hmride', name: '專屬司機', desc: '坐上林先生家的掃地機器人', c: r => (r.stats.rides || 0) >= 1, cans: 10 },
  { id: 'hmdog', name: '借躺一下', desc: '在小柴的窩裡跟牠一起睡', c: r => (r.stats.dognap || 0) >= 1, cans: 15 },
  { id: 'hmtiger', name: '阿虎的位子', desc: '在阿伯的藤椅上睡著，他沒有吵你', c: r => (r.stats.tiger || 0) >= 1, cans: 20 },
  { id: 'hmgift', name: '留一朵花', desc: '找齊三個家的回憶，每一家都留過一朵花', c: r => ['wang', 'lin', 'bo'].every(k => ((r.homes || {})[k] || {}).gift > 0), cans: 80, title: '送花的貓' },
  { id: 'hmtops', name: '最高的地方', desc: '拿到三個家最高的那盆花：跳舞蘭、捕蠅草、達摩蘭', c: r => HOME_TOPS.slice(0, 3).every(t => bookOf(r).flowers[t]), cans: 60, title: '樑上君子' },
  { id: 'hmsec', name: '他們藏起來的東西', desc: '找齊抽屜和棉被裡的六件東西', c: r => ['wang', 'lin', 'bo'].every(k => Object.keys(((r.homes || {})[k] || {}).sec || {}).length >= 2), cans: 80 },
  { id: 'hmcud', name: '暖腳的', desc: '窩在巨人腳邊陪他睡 3 次', c: r => (r.stats.cuddle || 0) >= 3, cans: 20 },
  { id: 'hmdraw', name: '抽屜裡有貓', desc: '躲進抽屜 5 次', c: r => (r.stats.nests || 0) >= 5, cans: 15 },
  // 大宅裡面
  { id: 'mz1', name: '從地窖進來', desc: '第一次鑽進大宅裡面', c: r => ((r.homes || {}).mansion || {}).n > 0, cans: 10 },
  { id: 'mzlamp', name: '今晚特別重', desc: '跳上大宅的水晶燈', c: r => (r.stats.chand || 0) >= 1, cans: 10 },
  { id: 'mzlift', name: '上樓用電梯，下樓用滑的', desc: '坐過送菜的小電梯，也溜過洗衣滑道', c: r => (r.stats.lift || 0) >= 1 && (r.stats.chute || 0) >= 1, cans: 10 },
  { id: 'mzcookie', name: '會動的餅乾', desc: '躲在餐蓋底下，讓管家親手端上樓', c: r => (r.stats.cloche || 0) >= 1, cans: 25 },
  { id: 'mzdome', name: '三把鑰匙', desc: '湊齊三把鑰匙，打開大宅的玻璃罩', c: r => (r.stats.dome || 0) >= 1, cans: 40 },
  { id: 'mzpoppy', name: '一輩子只開一次', desc: '拿到大宅鎮館的綠絨蒿', c: r => !!bookOf(r).flowers.bluepoppy, cans: 60, title: '怪盜花喵' },
  { id: 'mztold', name: '三個人都有空的那一天', desc: '躲起來，聽他們在玻璃罩前面把話說完', c: r => !!((r.homes || {}).mansion || {}).told, cans: 60 },
  { id: 'mzgift', name: '第四副碗筷', desc: '找齊大宅的回憶，在空著的椅子上放一朵花', c: r => ((r.homes || {}).mansion || {}).gift > 0, cans: 40, title: '第四位客人' },
  // 橘貓也進屋
  { id: 'dz1', name: '兩隻貓，一扇門', desc: '和橘貓一起鑽進別人家', c: r => !!r.flags.ocHome, cans: 5 },
  { id: 'dztv', name: '比八點檔好看', desc: '讓橘貓坐在王太太的電視上', c: r => duoDid(r, 'wang', 'tv') >= 1, cans: 10 },
  { id: 'dzlap', name: '腳麻了也沒關係', desc: '讓橘貓窩在林先生的腿上', c: r => duoDid(r, 'lin', 'lap') >= 1, cans: 10 },
  { id: 'dzbo', name: '跟以前那隻好像', desc: '讓橘貓去陪院子裡的阿伯', c: r => duoDid(r, 'bo', 'borub') >= 1, cans: 10 },
  { id: 'dzbell', name: '僅此一次', desc: '讓管家摸到橘貓三次', c: r => (r.flags.ocBell || 0) >= 3, cans: 25 },
  { id: 'dzpiano', name: '彈錯的那個音', desc: '讓夫人聽橘貓彈琴', c: r => !!r.flags.ocMad, cans: 20 },
  { id: 'dzcush', name: '會呼吸的抱枕', desc: '讓五個人都看過那個橘色的抱枕', c: r => ['wang', 'lin', 'bo', 'butler', 'madam'].every(k => r.flags['cush_' + k]), cans: 25, title: '抱枕的主人' },
  { id: 'dzph1', name: '不要動，三秒', desc: '和橘貓一起入鏡，拍第一張合照', c: r => Object.keys(r.photos || {}).length >= 1, cans: 10 },
  { id: 'dzph6', name: '全家福', desc: '收滿相簿裡的六張照片', c: r => PHOTOS.every(p => (r.photos || {})[p.id]), cans: 80, title: '上鏡的貓' },
  { id: 'dzall', name: '分工合作', desc: '橘貓在別人家會做的十二件事，全部都叫牠做過', c: r => DUO_ALL.every(([k, L]) => L.every(id => duoDid(r, k, id) > 0)) && ['wang', 'lin', 'bo', 'mansion'].some(k => duoDid(r, k, 'nap') > 0), cans: 60, title: '橘貓的老闆' },
  // 月光之夜
  { id: 'mn1', name: '月下花開', desc: '第一次發動「月下花開」', c: r => ((r.moon || {}).rushes || 0) >= 1, cans: 5 },
  { id: 'mn8', name: '一口氣', desc: '盛開連擊 8 朵', c: r => ((r.moon || {}).best || 0) >= 8, cans: 15 },
  { id: 'mn15', name: '停不下來', desc: '盛開連擊 15 朵', c: r => ((r.moon || {}).best || 0) >= 15, cans: 40 },
  { id: 'mnr', name: '百花齊放', desc: '一次月下花開收到 10 朵', c: r => ((r.moon || {}).rush || 0) >= 10, cans: 30 },
  { id: 'mnall', name: '讀月的貓', desc: '十二張月籤都選過', c: r => Object.keys((r.moon || {}).seen || {}).length >= 12, cans: 60, title: '讀月的貓' },
  // 偷花
  { id: 'first', name: '第一朵花', desc: '偷到第一朵花', c: r => r.stats.stolen >= 1, cans: 3 },
  { id: 'hundred', name: '百花大盜', desc: '累計偷到 100 朵花', c: r => r.stats.stolen >= 100, cans: 20 },
  { id: 'thousand', name: '千花怪盜', desc: '累計偷到 1,000 朵花', c: r => r.stats.stolen >= 1000, cans: 80, title: '千花怪盜' },
  { id: 'gradeS', name: '無聲無息', desc: '拿到一次 S 評價', c: r => (r.stats.grades || {}).S >= 1, cans: 10 },
  { id: 'streak3', name: '影子大盜', desc: '連續三晚 S 評價', c: r => (r.stats.bestStreak || 0) >= 3, cans: 30, title: '影子大盜' },
  { id: 'perfect', name: '完美之夜', desc: '一晚全部評價項目都達成', c: r => (r.stats.perfect || 0) >= 1, cans: 25 },
  { id: 'tanhua', name: '曇花一現', desc: '偷到曇花', c: r => !!bookOf(r).flowers.tanhua, cans: 8 },
  { id: 'orchid', name: '溫室潛入', desc: '偷到大宅的蝴蝶蘭', c: r => !!bookOf(r).flowers.orchid, cans: 12 },
  { id: 'peony', name: '富貴牡丹', desc: '偷到牡丹', c: r => !!bookOf(r).flowers.peony, cans: 12 },
  { id: 'allflowers', name: '花的圖鑑', desc: '每一種花都偷過', c: r => FLOWER_ORDER.every(t => bookOf(r).flowers[t]), cans: 50, title: '花博士' },
  { id: 'whitecat', name: '神秘白貓', desc: '摸到神秘的白貓', c: r => (r.stats.whiteCat || 0) >= 1, cans: 20 },
  { id: 'rare4', name: '奇妙的夜晚', desc: '四種稀有的夜晚都遇過', c: r => Object.keys(RARE_NIGHTS).every(k => (r.rareSeen || {})[k]), cans: 40, title: '夜之貓' },
  // 賣萌
  { id: 'cute10', name: '萌翻全巷', desc: '賣萌成功 10 次', c: r => r.stats.cuteWin >= 10, cans: 15 },
  { id: 'cute50', name: '萌力無邊', desc: '賣萌成功 50 次', c: r => r.stats.cuteWin >= 50, cans: 40, title: '萌到犯規' },
  { id: 'combo5', name: '萌連擊', desc: '一晚萌連擊 5 次', c: r => (r.stats.maxCombo || 0) >= 5, cans: 20 },
  // 花店
  { id: 'm2', name: '撐過第一個月', desc: '繳清第一個月房租', c: r => (r.month || 1) >= 2, cans: 5 },
  { id: 'm6', name: '半年老店', desc: '撐到第六個月', c: r => (r.month || 1) >= 6, cans: 30, money: 10000 },
  { id: 'm12', name: '一週年', desc: '撐到第十二個月', c: r => (r.month || 1) >= 12, cans: 100, money: 50000, title: '巷弄老店' },
  { id: 'million', name: '百萬花店', desc: '帶回的花累計價值 NT$ 1,000,000', c: r => (r.nightTotals || []).reduce((a, b) => a + b, 0) >= 1000000, cans: 60, title: '百萬花店' },
  { id: 'flagship', name: '旗艦店', desc: '花店擴建到最高級', c: r => (storeOf(r).expand || 0) >= 4, cans: 40 },
  { id: 'glass', name: '玻璃花房', desc: '頂樓花園蓋到最高級', c: r => gardenOf(r).lv >= 5, cans: 40 },
  { id: 'nmstar', name: '夜市之星', desc: '夜市花攤升到人氣招牌攤', c: r => nmOf(r).lv >= 3, cans: 30 },
  { id: 'cathouse', name: '貓咖啡', desc: '蓋好貓咪小屋', c: r => (storeOf(r).catcorner || 0) >= 3, cans: 30 },
  // 鄰居
  { id: 'fan1', name: '第一位粉絲', desc: '有鄰居變成粉絲', c: r => (r.fans || []).length >= 1, cans: 8 },
  { id: 'fan4', name: '人見人愛', desc: '四位鄰居都變成粉絲', c: r => (r.fans || []).length >= 4, cans: 30 },
  { id: 'story', name: '巷子的故事', desc: '鄰居的 12 段故事全部看完', c: r => storyProgress(r).every(p => p.done >= 3), cans: 60, title: '巷子的守護神' },
  { id: 'vip4', name: '熟客滿堂', desc: '四位熟客都變成 VIP', c: r => REGULARS.every(x => (regOf(r)[x.id] || 0) > VIP_AT - 1), cans: 30 },
  { id: 'comm3', name: '接案高手', desc: '完成 3 次大型委託', c: r => (r.stats.comms || 0) >= 3, cans: 30 },
  // 花喵幫、本事
  { id: 'gang5', name: '花喵幫全員到齊', desc: '收編全部五隻流浪貓', c: r => gangMembers(r).length >= 5, cans: 40, title: '花喵老大' },
  { id: 'strays10', name: '巷子的朋友', desc: '流浪貓好感 10', c: r => (r.strays || 0) >= 10, cans: 15 },
  { id: 'bridge30', name: '屋頂上的貓', desc: '屋頂過橋 30 次', c: r => (r.stats.bridges || 0) >= 30, cans: 20 },
  { id: 'call30', name: '腹語大師', desc: '喵喵廣播 30 次', c: r => (r.stats.calls || 0) >= 30, cans: 20 },
  { id: 'tunnel20', name: '地道戰', desc: '鑽貓道 20 次', c: r => (r.stats.tunnels || 0) >= 20, cans: 20 },
  // 新區域
  { id: 'sewer', name: '地底探險', desc: '第一次鑽進下水道', c: r => ((r.zones || {}).visits || {}).sewer >= 1, cans: 8 },
  { id: 'zones4', name: '城市漫遊者', desc: '下水道、公園、隔壁巷、清晨市場都去過', c: r => ['sewer', 'park', 'nb', 'market'].every(k => ((r.zones || {}).visits || {})[k]), cans: 40, title: '城市漫遊貓' },
  { id: 'lost6', name: '失物招領', desc: '下水道的六樣失物都找到', c: r => Object.keys(LOST_ITEMS).every(k => ((r.zones || {}).lostSeen || {})[k]), cans: 40 },
  { id: 'return3', name: '好心的貓', desc: '把失物還給失主 3 次', c: r => (r.stats.returned || 0) >= 3, cans: 25 },
  { id: 'king', name: '老鼠王的朋友', desc: '收服下水道的老鼠王', c: r => !!(r.zones || {}).kingFriend, cans: 20 },
  { id: 'dogfr', name: '阿福的朋友', desc: '用一條魚收買隔壁巷的柴犬', c: r => !!(r.zones || {}).dogFriend, cans: 20 },
  { id: 'ghost', name: '黑暗中的光', desc: '偷到幽靈蘭', c: r => !!bookOf(r).flowers.ghostorchid, cans: 25 },
  { id: 'lotus', name: '踩著荷葉', desc: '偷到公園的荷花', c: r => !!bookOf(r).flowers.lotus, cans: 15 },
  // 配種
  { id: 'hy1', name: '世界上沒有的花', desc: '配出第一個新品種', c: r => Object.keys((r.breed || {}).found || {}).length >= 1, cans: 15 },
  { id: 'hy6', name: '育種家', desc: '配出 6 個新品種', c: r => Object.keys((r.breed || {}).found || {}).length >= 6, cans: 40 },
  { id: 'hyall', name: '育種大師', desc: '全部新品種都配出來（包括第二代）', c: r => HYBRID_ORDER.every(k => ((r.breed || {}).found || {})[k]), cans: 100, title: '育種大師' },
  { id: 'hyq3', name: '三顆星', desc: '把一個新品種選育到 ★★★', c: r => Object.values((r.breed || {}).q || {}).some(q => q >= 3), cans: 25 },
  { id: 'gold', name: '花展金牌', desc: '社區花展拿到金牌', c: r => (((r.breed || {}).medals || {})[3] || 0) >= 1, cans: 40 },
  // 對手
  { id: 'duel1', name: '不服來戰', desc: '對決贏過煤炭一次', c: r => ((r.rival || {}).wins || 0) >= 1, cans: 10 },
  { id: 'coal', name: '巷子的老大', desc: '屋頂決戰打贏煤炭，牠加入花喵幫', c: r => !!(r.rival || {}).friend, cans: 50, title: '巷子老大' },
  { id: 'chain', name: '以小搏大', desc: '把對面的連鎖花店打到收掉', c: r => !!(r.chain || {}).closed, cans: 60, money: 20000, title: '巷口的傳奇' },
  // 四季
  { id: 'season1', name: '季節限定', desc: '完成一季的季節任務', c: r => (r.seasonsDone || 0) >= 1, cans: 25 },
  { id: 'season4', name: '四季的貓', desc: '春夏秋冬的季節任務都完成過', c: r => (r.seasonsDone || 0) >= 4, cans: 80, title: '四季的貓' },
  // 遠征
  { id: 'exp1', name: '出發吧', desc: '第一次遠征平安回來', c: r => ((r.exped || {}).done || 0) >= 1, cans: 10 },
  { id: 'exp10', name: '遠征隊長', desc: '完成 10 次遠征', c: r => ((r.exped || {}).done || 0) >= 10, cans: 40 },
  { id: 'souv', name: '紀念品收藏家', desc: '六個遠征地點的紀念品都收集到', c: r => EXPEDS.every(d => ((r.exped || {}).seen || {})[d.id]), cans: 60, title: '旅行貓' },
  { id: 'lv5', name: '身經百戰', desc: '有一隻花喵幫的貓升到 Lv.5', c: r => Object.values(r.gang || {}).some(st => st && memberLv(st) >= 5), cans: 30 },
  // 口碑
  { id: 'rep5', name: '區域人氣店', desc: '口碑升到 Lv.5', c: r => r.rep && repLv(r) >= 5, cans: 30 },
  { id: 'rep10', name: '傳說中的花店', desc: '口碑升到 Lv.10', c: r => r.rep && repLv(r) >= 10, cans: 100, money: 50000, title: '傳說花店' },
  { id: 'five', name: '五星好評', desc: '收到 10 則五顆星的評論', c: r => ((r.rep || {}).reviews || []).filter(x => x.s >= 5).length >= 10, cans: 20 },
  // 本事進階
  { id: 'branch1', name: '走自己的路', desc: '選了第一條進階路線', c: r => Object.keys(r.branch || {}).length >= 1, cans: 15 },
  { id: 'branch6', name: '全面進化', desc: '六個技能都選了進階路線', c: r => Object.keys(r.branch || {}).length >= 6, cans: 60 },
  { id: 'combo1', name: '組合技', desc: '學會第一個組合技', c: r => COMBOS.some(x => hasCombo(r, x.id)), cans: 20 },
  { id: 'master5', name: '熟能生巧', desc: '一個技能的熟練度練到 Lv.5', c: r => MASTERY.some(m => masteryLv(r, m) >= 5), cans: 30 },
  { id: 'legend3', name: '傳說中的貓', desc: '學會 3 個傳說技能', c: r => LEGENDS.filter(L => L.ok(r)).length >= 3, cans: 50, title: '傳說之貓' },
  // 屋頂任務
  { id: 'heist1', name: '老屋的花', desc: '屋頂任務：把九盆花全部救出來', c: r => ((r.heist || {}).clears || 0) >= 1, cans: 25 },
  { id: 'heistP', name: '來無影去無蹤', desc: '屋頂任務：一次都沒被發現就全部救出來', c: r => ((r.heist || {}).perfect || 0) >= 1, cans: 50, title: '屋頂上的影子' },
  // 破解、設備
  { id: 'counter4', name: '見招拆招', desc: '學會 4 招破解技能', c: r => OBSTACLES.filter(o => r.upg[o.skill]).length >= 4, cans: 40 },
  { id: 'counter8', name: '防貓設施剋星', desc: '八招破解技能全部學會', c: r => OBSTACLES.every(o => r.upg[o.skill]), cans: 100, title: '防貓剋星' },
  { id: 'equip4', name: '設備齊全', desc: '花店買了 4 樣新設備', c: r => EQUIPS.filter(e => (r.store || {})[e.id]).length >= 4, cans: 40 },
  { id: 'equip8', name: '什麼都難不倒', desc: '花店的新設備全部買齊', c: r => EQUIPS.every(e => (r.store || {})[e.id]), cans: 100, money: 50000 },
  // 花界風雲榜
  { id: 'wl1', name: '初入江湖', desc: '花藝論劍：打敗第一位高手', c: r => ((r.duel || {}).beaten || 0) >= 1, cans: 15 },
  { id: 'wl5', name: '名震一方', desc: '風雲榜打進前五名', c: r => ((r.duel || {}).beaten || 0) >= 6, cans: 50 },
  { id: 'wl10', name: '天下第一花店', desc: '打敗花聖一枝春，坐上風雲榜第一', c: r => ((r.duel || {}).beaten || 0) >= 10, cans: 150, title: '天下第一' },
  { id: 'wlarena3', name: '擂台霸主', desc: '天下第一的擂台守住 3 次', c: r => (((r.duel || {}).arena || {}).wins || 0) >= 3, cans: 80 },
  { id: 'jh1', name: '江湖朋友', desc: '巷子江湖：交到第一個朋友', c: r => JH.some(j => ((r.jh || {}).solved || {})[j.id]), cans: 10 },
  { id: 'jh4', name: '人脈很廣', desc: '巷子江湖：交到 4 個朋友', c: r => JH.filter(j => ((r.jh || {}).solved || {})[j.id]).length >= 4, cans: 40 },
  { id: 'jh8', name: '巷子新老大', desc: '巷子江湖：八個角色全部變成朋友', c: r => JH.every(j => ((r.jh || {}).solved || {})[j.id]), cans: 100, title: '巷子老大' },
  // 扭蛋
  { id: 'wd1', name: '第一件新衣', desc: '扭蛋扭到第一件衣服', c: r => Object.keys((r.wardrobe || {}).own || {}).length >= 1, cans: 5 },
  { id: 'wdset', name: '整套穿上', desc: '穿齊一整套套裝', c: r => r.wardrobe && activeSets(r).length >= 1, cans: 20 },
  { id: 'wdssr', name: '傳說降臨', desc: '扭到傳說等級的衣服', c: r => OUTFITS.some(o => o.r === 'SSR' && ((r.wardrobe || {}).own || {})[o.id]), cans: 20 },
  { id: 'wrall', name: '時尚大貓', desc: '衣櫃裡每一件都收集到', c: r => OUTFITS.every(o => ((r.wardrobe || {}).own || {})[o.id]), cans: 80, title: '時尚大貓' },
  { id: 'gear', name: '全副武裝', desc: '老貓攤的本事全部學到滿級', c: r => UPGRADES.every(u => (r.upg[u.id] || 0) >= u.max || (u.need && !r.intel[u.need])), cans: 50 },
];
function checkAchievements(run) {
  const A = run.ach || (run.ach = {}), got = [];
  for (const a of ACH) {
    if (A[a.id]) continue;
    let ok = false; try { ok = a.c(run); } catch (e) { }
    if (!ok) continue;
    A[a.id] = Date.now(); got.push(a);
    if (a.cans) run.cans += a.cans;
    if (a.money) run.money += a.money;
  }
  if (got.length) {
    got.forEach((a, i) => setTimeout(() => { UI.toast(`🏆 成就：${a.name}（${[a.cans ? `罐罐 +${a.cans}` : '', a.money ? money(a.money) : '', a.title ? `稱號「${a.title}」` : ''].filter(Boolean).join('、')}）`, 3000); SFX.play('chime'); }, 600 + i * 3200));
  }
  return got;
}
function achTitle(run) {
  const A = run.ach || {};
  const t = ACH.filter(a => a.title && A[a.id]).sort((a, b) => A[b.id] - A[a.id])[0];
  return t ? t.title : null;
}
function achBookHTML(run) {
  const A = run.ach || {}, n = ACH.filter(a => A[a.id]).length;
  return `<p class="lead">成就重新開始也會留著。解開會給罐罐，有的還有稱號。</p>
    <div class="bk-goal">已解開 <b class="px">${n}/${ACH.length}</b>${achTitle(run) ? `　目前稱號：<b>${esc(achTitle(run))}</b>` : ''}</div>
    <ul class="ach-list">${ACH.map(a => `<li class="${A[a.id] ? 'got' : ''}"><b>${A[a.id] ? '🏆 ' : ''}${esc(a.name)}</b><span>${esc(a.desc)}</span><i>${a.cans ? `罐罐 +${a.cans}` : ''}${a.money ? ` ${money(a.money)}` : ''}${a.title ? ` 稱號` : ''}</i></li>`).join('')}</ul>`;
}

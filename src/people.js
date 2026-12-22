// ================= 街坊故事：小鎮居民的支線 =================
// 每個人四段。頭上有光點就是有話想說；有的人想要一種花，昨晚偷到了，今天傍晚就能拿給他。
// 不趕時間、不會錯過，想聽再聽。聽完會留下一點真的改變。
const FOLK = [
  { id: 'zhou', name: '老周', job: '退休站長', skin: 'zhou', pos: [8.9, 24.62], m: 2, want: ['sunflower', null, 'jasmine'], gift: '車站前店的生意永遠多兩成', ch: [
    { t: ['「這位……貓乘客，末班車六點就開走了喔。」', '老周退休七年了，還是每天傍晚來月台站著，帽子戴得端端正正。', '「我在等人。她說，等向日葵開了就回來。」他看了看空空的手，「可是我不會種花。」'], ask: '他想要一朵向日葵' },
    { t: ['老周把向日葵別在站長帽上，對著月台的玻璃照了好久。', '「她叫阿滿，在福利社賣便當。每天幫我留一顆滷蛋。」', '「有一天她搭上往北的車，說想去看看別的地方。我是站長，我幫她吹的哨子。」'], opt: [['「你有叫她留下來嗎？」', '「沒有。我說，祝您旅途愉快。」他笑了一下，「站長都這樣說的。」'], ['蹭蹭他的褲管', '他蹲下來摸摸花喵的頭：「你倒是比我會挽留人。」']] },
    { t: ['今天老周拿著一封信，信封都黃了，沒有拆。', '「三十年前寄來的。我怕裡面寫的是她不回來了。」', '花喵用爪子把信封勾開。裡面只有一張便當的收據，背面寫：「滷蛋還欠你一顆。茉莉開的時候，月台見。」', '沒有寫是哪一年。'], ask: '他想要一朵茉莉' },
    { t: ['六點零二分，最後一班車進站。老周舉起茉莉，手一直抖。', '下車的是一位三十幾歲的小姐，提著便當盒。', '「請問……您是周站長嗎？我媽說，欠您一顆滷蛋，一定要我親手拿來。」', '「她說她每年茉莉開的時候，都有想起這個月台。」', '老周吹了一聲哨子，很長很長。那天之後，他還是每天來。不過，是來教小朋友認火車了。'] } ] },
  { id: 'yu', name: '小雨', job: '攝影社的大學生', skin: 'yu', pos: [7.9, 15.7], m: 2, want: ['periwinkle', 'hydrangea', null], gift: '口碑大幅上升，她每晚都會幫忙拍照宣傳', ch: [
    { t: ['「不要動！對，就是這個不屑的表情……好了！」', '小雨蹲在斑馬線旁邊，鏡頭快貼到花喵鼻子上。', '「社團成發要拍『小鎮上沒有人注意的東西』。你知道路邊那種粉紅色小花叫什麼嗎？我想拍它。」'], ask: '她想要一朵日日春' },
    { t: ['「日日春……原來它有名字。天天開花，所以沒有人看它。」', '她拍了四十張，每一張都有點糊。', '「其實我想拍一個人。他每天坐圖書館靠窗的位子，窗台上有一盆藍色的繡球花，花謝了他都沒發現。」'], ask: '她想要一朵繡球花' },
    { t: ['窗台換上了新的繡球花。小雨躲在樹後面，相機舉了又放下。', '「他發現了！他在找是誰放的……花喵，我要不要過去？」'], opt: [['推她一把', '花喵用頭頂了她一下。她踉蹌跌出樹叢，手裡還抓著相機。他看著她說：「妳就是一直在拍貓的那個人。我也在拍妳。」'], ['先陪她坐著', '他們隔著一扇窗坐了一下午，誰都沒說話。天黑的時候，他在玻璃上貼了一張紙條：「明天也會來嗎？」']] },
    { t: ['攝影展開幕了，叫《沒有人注意的東西》。', '入口第一張是日日春，第二張是窗台的繡球花，最後一張，是一隻虎斑貓叼著花、回頭看鏡頭。', '「這張拍到你做壞事了喔。」小雨小聲說，「可是我覺得，這是整個展覽最溫柔的一張。」', '展覽的留言本第一頁寫著：「請問這隻貓的花店在哪裡？」'] } ] },
  { id: 'hua', name: '無名', job: '在花博外面畫畫的人', skin: 'hua', pos: [5.9, 5.0], m: 2, want: ['lisianthus', 'rose', 'peony'], gift: '花喵的畫像掛進店裡，每筆生意多 3%', ch: [
    { t: ['「我畫不出來了。」畫布上什麼都沒有，只有一枚貓腳印。', '「啊，是你踩的。……嗯，這是我這半年畫得最好的東西。」', '「我想要一種紫色。不是顏料的紫，是那種，花自己決定要紫的紫。」'], ask: '他想要一朵桔梗' },
    { t: ['他盯著桔梗看到天黑，畫了一塊歪歪的紫色。', '「以前我的畫賣很好。有人教我，紅色要多一點，客廳才喜歡。」', '「後來我每一張都很紅，紅到我自己都不想看。……你可以帶紅玫瑰來嗎？我想跟紅色和好。」'], ask: '他想要一朵紅玫瑰' },
    { t: ['紅玫瑰畫好了，不大，就在桔梗旁邊，靠著。', '「原來紅色可以不用那麼大聲。」', '「最後一個。我想畫一種很滿的東西，滿到不好意思的那種。」'], ask: '他想要一朵牡丹' },
    { t: ['畫完成了。紫色、紅色、滿到畫布外面的牡丹，中間坐著一隻貓。', '「有人出很高的價錢要買。」他把畫包好，塞給花喵，「我說，這是模特兒的薪水。」', '「我決定去旅行，去畫別的貓。你不要吃醋。」', '右下角終於有了簽名。不是名字，是一枚很小很小的腳印。'] } ] },
  { id: 'fen', name: '阿芬', job: '大夜班護理師', skin: 'fen', pos: [5.0, 13.7], m: 3, want: ['babys', null, 'carnation'], gift: '每天傍晚，醫院的窗台會留 4 個罐罐給你', ch: [
    { t: ['「欸，醫院不能帶……算了，你坐那邊就好，不要說是我准的。」', '阿芬剛下大夜班，一邊吃冷掉的飯糰一邊打瞌睡。', '「三樓有個小朋友叫小豆，每天趴在窗戶看你走過去。他說你是夜行俠。」', '「他想要星星，可是他出不來。有沒有哪一種花，長得像星星？」'], ask: '她想要滿天星' },
    { t: ['小豆把滿天星一小朵一小朵貼在天花板上，關燈躺著看。', '「他說有一顆是你。」阿芬指指最歪的那一顆。', '「他下禮拜要動手術。他問我會不會痛。我說會，可是夜行俠會在外面站崗。」'], opt: [['在窗下坐一整夜', '那天晚上花喵沒有出去偷花。三樓的燈亮到四點，窗簾後面有一隻小小的手在揮。'], ['叼一條小魚放窗台', '隔天早上，窗台上的小魚不見了，多了一張畫：一隻披披風的貓，標題是「我的朋友」。']] },
    { t: ['手術很順利。阿芬坐在樓梯間哭，哭完把妝補好，再上樓。', '「不可以在病房哭，會被學姊唸。」她擤擤鼻子。', '「小豆說想送他媽媽一朵花，因為媽媽睡在折疊椅上睡了四十天。」'], ask: '她想要一朵康乃馨' },
    { t: ['小豆出院了。他站在醫院門口，比花喵想像的還要小一點。', '「夜行俠。」他很認真地敬禮，然後把一個罐頭放在地上，「這是保護費。」', '他媽媽手上拿著那朵康乃馨，花瓣都捏皺了，還是沒有放開。', '後來三樓的窗台，每天都會有人放罐頭。阿芬說不是她。那個窗台下面排了好幾雙小小的拖鞋。'] } ] },
  { id: 'shui', name: '阿水伯', job: '湯圓攤老闆', skin: 'shui', pos: [10.6, 14.75], m: 4, want: ['osmanthus', null, 'osmanthus'], gift: '宵夜暖暖的，每晚多 10 分鐘可以偷花', ch: [
    { t: ['「賣完了。……沒有，其實是沒人買。」', '阿水伯的湯圓攤擺了四十年，招牌只剩一個「圓」字會亮。', '「以前有一味桂花湯圓，要排隊排到橋頭。是我太太煮的。她走了以後，我怎麼煮都不對。」'], ask: '他想要桂花' },
    { t: ['第一鍋太甜，第二鍋太香，第三鍋他自己不敢吃。', '「她都說，桂花要最後放。我都有最後放啊。」', '花喵聞了聞鍋子，打了一個噴嚏，把蓋子撥了下來。'], opt: [['把蓋子蓋回去', '悶了三分鐘再打開，整個攤子的燈都像亮了一點。「……是悶的。她不是忘了講，她以為我知道。」'], ['跳上她以前坐的椅子', '椅子底下黏著一張紙條：「放花，蓋鍋，數到一百八。數快一點你會燙到。」阿水伯看了很久，數到了三百。']] },
    { t: ['「差一點點。就差一點點。」', '阿水伯嚐了一口，眼睛紅紅的，「味道對了，可是還沒對。花不夠。她每次都多放一把，說這樣才不會有人覺得沒有吃到。」'], ask: '他想要再多一點桂花' },
    { t: ['那天晚上，「圓」字旁邊的「湯」也亮了。', '第一碗，阿水伯端到對面的空椅子前面放好。第二碗給花喵，雖然貓不能吃。', '第三碗給了一個路過的國中生。他吃了一口，說：「好像我阿嬤煮的。」', '隔天，隊伍排到了橋頭。'] } ] },
  { id: 'yan', name: '小嚴', job: '大宅的小少爺', skin: 'yan', pos: [12.4, 5.6], m: 5, want: ['camellia', 'orchid', null], gift: '大宅的花你可以光明正大拿：花喵得到「朋友證」，大宅的警戒每晚降低', ch: [
    { t: ['「你就是一直偷我們家花的貓。」', '圍牆後面探出一顆頭，西裝領結，手上有鋼琴課的講義。', '「不用跑，我沒有按鈴。……我按了也沒有人會來。他們都在忙。」', '「你可以幫我偷一朵外面的花嗎？我只看過我們家的。」'], ask: '他想要一朵山茶花（隔壁巷才有）' },
    { t: ['他把山茶花藏在鋼琴裡。後來每次彈琴，都會掉一點點花粉出來。', '「老師說我彈錯了。可是我覺得錯的那個音比較好聽。」', '「我想送我媽媽一朵我們家的蘭花。不是買的，是『拿』的。你教我。」'], ask: '帶他一起偷一朵蝴蝶蘭' },
    { t: ['行動代號：晚安曲。小嚴穿著襪子，花喵走前面。', '管家的手電筒掃過來，兩個影子同時不動。', '「剛剛……那個，」回到圍牆邊，他喘著氣，眼睛亮得嚇人，「是我今年最好玩的一天。」'], opt: [['跟他擊掌', '小小的手掌碰上小小的肉球。他說他一個禮拜都不要洗手。'], ['把蘭花推回給他', '「對，這是要給媽媽的。」他把領結拆下來，綁在花梗上。']] },
    { t: ['隔天，大宅夫人胸口別著一朵綁著領結的蘭花，去開了一整天的會。', '晚上，她沒有去應酬。鋼琴聲傳出來，彈的是那首「錯的」曲子，四隻手一起錯。', '圍牆上多了一個小洞，剛好是一隻貓的大小。旁邊有一塊手寫的牌子：', '「貓用門。請進。　——嚴」'] } ] },
];
function folkOf(run) { const T = townOf(run); return T.folk || (T.folk = {}); }
function folkStep(run, p) { return folkOf(run)[p.id] || 0; }
function folkDone(run, id) { return ((((run || {}).town || {}).folk || {})[id] || 0) >= 4; }
// 這個人現在有沒有話要說
function folkState(run, p) {
  if ((run.month || 1) < p.m) return 'no'; const s = folkStep(run, p), T = townOf(run); if (s >= 4) return 'end';
  const need = s ? p.want[s - 1] : null; if (T.folkDay && T.folkDay[p.id] === dayKey(run)) return 'wait';
  if (need && !(T.lastTypes || []).includes(need)) return 'want'; return 'talk';
}
// 每一段話的表情和動作：[第幾章][第幾句]
const FOLK_MOOD = {
  zhou: [['firm salute', 'tender hold', 'sad droop'], ['happy salute', 'tender heart', 'sad droop'], ['worry hold', 'worry please', 'shock mouth', 'moved heart'], ['moved hold', 'shock mouth', 'moved heart', 'tender nod', 'cry salute'], { opt: ['sad shrug', 'tender hold'] }],
  yu: [['firm photo', 'happy photo', 'smile explain'], ['tender chin', 'think photo', 'shy cheeks'], ['shy photo', 'shock whisper'], ['proud hips', 'happy point', 'laugh whisper', 'love clap'], { opt: ['shy cheeks', 'tender heart'] }],
  hua: [['sad droop', 'shock mouth', 'think chin'], ['think paint', 'sad shrug', 'worry please'], ['tender paint', 'smile nod', 'shy scratch'], ['proud hips', 'tender hold', 'laugh wave', 'moved nod']],
  fen: [['doubt whisper', 'sleepy mouth', 'tender point', 'worry please'], ['tender hold', 'smile point', 'worry heart'], ['cry wipe', 'worry wipe', 'tender heart'], ['happy clap', 'laugh salute', 'moved heart', 'proud shrug'], { opt: ['moved wave', 'love hold'] }],
  shui: [['sad droop', 'sad stir', 'tender heart'], ['worry stir', 'doubt scratch', 'shock mouth'], ['think chin', 'cry wipe'], ['happy clap', 'tender hold', 'moved wipe', 'laugh cheer'], { opt: ['moved mouth', 'cry heart'] }],
  yan: [['doubt cross', 'shy whisper', 'sad droop', 'worry please'], ['tender hold', 'think chin', 'firm fists'], ['firm whisper', 'shock mouth', 'laugh cheer'], ['proud clap', 'love cheeks', 'happy point', 'tender wave'], { opt: ['laugh wave', 'tender hold'] }],
};
// 平常在小鎮裡做自己的事
function folkIdle(p, s, t) {
  const k = (t * 0.22 + p.pos[0] * 0.7) % 3, A = { zhou: ['firm salute', 'think look', 'tender hold'], yu: ['firm photo', 'happy photo', 'smile look'], hua: ['think paint', 'think chin', 'smile paint'], fen: ['sleepy mouth', 'smile hold', 'sleepy droop'], shui: ['smile stir', 'tender stir', 'think wipe'], yan: ['shy whisper', 'think look', 'smile hold'] }[p.id];
  return M_(s === 'talk' && k > 2 ? 'happy wave' : s === 'want' && k > 2 ? 'think chin' : s === 'end' && k > 2 ? 'laugh wave' : A[Math.floor(k)]);
}
const FolkFace = { cv: null, key: null, mood: null, t0: 0, on: false, loop() { const F = FolkFace; if (!F.cv || !F.cv.isConnected || !UI.modalOpen) { F.on = false; return; } const t = (performance.now() - F.t0) / 1000; drawPortrait(F.cv, F.key, F.mood, t, F.talk && t < 1.8); setTimeout(() => requestAnimationFrame(F.loop), 70); } };
function folkFace(cv, p, mood, talk) { Object.assign(FolkFace, { cv, key: p.skin, mood: M_(mood || 'smile nod'), t0: performance.now(), talk }); drawPortrait(cv, p.skin, FolkFace.mood, 0, talk); if (!FolkFace.on) { FolkFace.on = true; FolkFace.loop(); } }
function folkTalk(S, p) {
  const run = S.run, st = folkState(run, p), i = folkStep(run, p), T = townOf(run); if (st === 'no') return;
  const head = `<div class="fk-h"><canvas width="216" height="200" class="fk-c"></canvas><div><b>${p.name}</b><small>${p.job}</small><span>${'●'.repeat(Math.min(4, i))}${'○'.repeat(4 - Math.min(4, i))}</span></div></div>`;
  const show = (body, btns, mood, talk) => { UI.modal(head + body, btns, { pause: true, cls: 'folk' }); const c = UI.cardEl.querySelector('.fk-c'); if (c) folkFace(c, p, mood, talk); };
  if (st === 'want') { show(`<p class="fk-p">「不急，等你。」</p><p class="tw-want">${p.ch[i - 1].ask}：<span><img src="${G.icons[p.want[i - 1]]}" alt="">${FLOWERS[p.want[i - 1]].name}</span></p><p class="hint">晚上偷到帶回店裡，明天傍晚再來找${p.name}。（${FLOWERS[p.want[i - 1]].where || ''}）</p>`, [{ label: '知道了', primary: true }], 'tender nod', true); return; }
  if (st === 'wait') { show(`<p class="fk-p">${p.name}向花喵揮揮手。明天再來聊吧。</p>`, [{ label: '喵', primary: true }], 'happy wave'); return; }
  if (st === 'end') { show(`<p class="fk-p">${p.ch[3].t[p.ch[3].t.length - 1]}</p><p class="hint">${p.gift}</p>`, [{ label: '喵', primary: true }], 'laugh wave'); return; }
  const C = p.ch[i]; let k = 0; const need = i ? p.want[i - 1] : null;
  const finish = () => {
    folkOf(run)[p.id] = i + 1; (T.folkDay || (T.folkDay = {}))[p.id] = dayKey(run); SFX.play('heart'); if (i === 3) { SFX.tone(784, 0.8, { vol: 0.1, type: 'sine' }); SFX.tone(1175, 1.2, { delay: 0.25, vol: 0.08, type: 'sine' }); if (p.id === 'yu') repOf(run).xp += 40; UI.banner(`${p.name}的故事`); setTimeout(() => UI.toast(p.gift, 4600), 1500); run.cans += 20; checkAchievements(run); }
    else if (C.ask) UI.toast(C.ask, 3200); S.ui();
  };
  const FM = FOLK_MOOD[p.id], md = () => FM[i][Math.min(k, FM[i].length - 1)], tk = () => C.t[k].startsWith('「');
  const step = () => {
    const last = k >= C.t.length - 1, tx = (k === 0 && need ? `<p class="fk-g"><img src="${G.icons[need]}" alt="">給了${p.name}一朵${FLOWERS[need].name}</p>` : '') + C.t.slice(0, k + 1).map((s, j) => `<p class="fk-p ${j === k ? 'new' : 'old'}">${s}</p>`).join('');
    if (!last) show(tx, [{ label: '繼續聽', primary: true, keep: true, onClick: () => { k++; step(); } }], md(), tk());
    else if (C.opt) show(tx, C.opt.map((o, q) => ({ label: o[0], keep: true, onClick: () => { show(`<p class="fk-p new">${o[1]}</p>`, [{ label: '喵', primary: true, onClick: finish }], (FM[4] ? FM[4].opt : [])[q], o[1].startsWith('「')); } })), md(), tk());
    else show(tx, [{ label: '喵', primary: true, onClick: finish }], md(), tk()); UI.cardEl.scrollTop = 9999;
  };
  step();
}
// ---------- 小鎮見聞：到處點點看 ----------
const FINDS = [
  { p: [3.2, 3.6, 2.6], n: '大向日葵', t: ['花博的大向日葵會慢慢轉頭。它不是在找太陽，是在找那隻一直偷花的貓。', '它又轉過來了。假裝沒看到。'] }, { p: [3.2, 0.9, 1.9], n: '玻璃溫室', t: ['玻璃上有十七個貓腳印。其中十二個不是你的。', '第十八個了。'] },
  { p: [7.5, 25.2, 0.3], n: '鐵軌', t: ['耳朵貼在鐵軌上，可以聽見下一班車在唱歌。', '這班車唱得有點走音。'] }, { p: [7.5, 23.3, 1.7], n: '車站屋頂', t: ['屋頂上有一把沒人認領的傘，在這裡住了三年，曬得很黑。', '傘今天開著。可能在晾心事。'] },
  { p: [11.3, 23.75, 1.0], n: '紅色攤子', t: ['烤魷魚攤。老闆每次都說「最後一串」，說了十年。', '「真的最後一串。」他眨眨眼。'] }, { p: [1.7, 23.65, 1.0], n: '藍色攤子', t: ['撈金魚攤。金魚們記得每一隻貓，正在開會。', '會議結論：繼續裝作只有七秒記憶。'] }, { p: [3.9, 23.75, 1.0], n: '黃色攤子', t: ['射氣球攤。最大獎是一隻布偶貓，牠看起來比你還不屑。', '布偶貓好像對你點了一下頭。'] },
  { p: [14.3, 10.1, 3.1], n: '水塔', t: ['水塔裡住了一個回音。你說喵，它說「喵……喵……咪？」', '回音學會說「早安」了。現在是傍晚。'] }, { p: [10.35, 21.5, 3.1], n: '高高的屋頂', t: ['有人在屋頂偷偷種番茄。旁邊立了牌子：「貓：請勿。謝謝。」', '番茄紅了一顆。牌子換成：「貓：好啦，一顆。」'] },
  { p: [7.5, 11.4, 0.2], n: '十字路口', t: ['這個路口的紅綠燈壞過一次。大家互相讓來讓去，讓了一整個早上，沒有人生氣。', '現在燈修好了。大家有點懷念。'] }, { p: [7.5, 8.0, 0.2], n: '斑馬線', t: ['只踩白色的地方，就會有好事發生。你踩了，好事是：你做到了。', '這次倒著走。難度加倍。'] },
  { p: [6.3, 13.9, 1.2], n: '路燈', t: ['這盞燈每天比別人早亮三十秒。它不是壞掉，是比較愛這條路。', '它對你閃了兩下。在街燈的語言裡，這是「你好」。'] }, { p: [14.0, 3.6, 1.6], n: '山上的別墅', t: ['圍牆上的貓抓痕，排起來剛好是一個笑臉。', '有人幫笑臉加了鬍鬚。'] },
  { p: [7.5, 4.95, 1.4], n: '土地公廟', t: ['土地公面前有一盤小魚乾。香爐的灰寫著：「慢慢吃。」', '今天多了一顆橘子。橘子上有貼貼紙，貼紙是貓。'] }, { p: [9.75, 16.4, 2.2], n: '國小的鐘', t: ['國小的鐘慢三分鐘。校長說，那三分鐘是送給遲到的小朋友的。', '噹——噹——今天它準時了，反而大家都不習慣。'] },
  { p: [1.0, 6.6, 0.8], n: '樹叢', t: ['樹叢裡有一座迷你小屋，門牌寫：「麻雀公寓・客滿」。', '門牌改了：「麻雀公寓・頂樓有一間」。'] }, { p: [12.1, 21.5, 2.7], n: '晾衣服的屋頂', t: ['有一雙襪子，永遠只晾一隻。另一隻，在老貓那裡當枕頭。', '老貓說他會還。他說了四年。'] }, { p: [2.55, 21.5, 2.6], n: '彈吉他的窗', t: ['三樓有人在練吉他，永遠卡在同一小節。整條街都會唱那一小節了。', '今天他過了那一小節！整條街安靜了一秒，然後有人鼓掌。'] },
];
function townTap(S, sx, sy) {
  const run = S.run, T = townOf(run); let b = null, bd = 40;
  for (const p of FOLK) if (folkState(run, p) !== 'no') { const [x, y] = GL3.project(p.pos[0], 0.7, p.pos[1]), d = Math.hypot(x - sx, y - sy); if (d < bd + 6) { bd = d; b = { folk: p }; } }
  if (!b) for (let i = 0; i < FINDS.length; i++) { const f = FINDS[i], [x, y] = GL3.project(f.p[0], f.p[2] * 0.8, f.p[1]), d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; b = { i, f }; } }
  if (!b) { S.taps = S.taps || []; S.taps.push({ x: sx, y: sy, t: 0 }); SFX.tone(500 + Math.random() * 500, 0.06, { vol: 0.04, type: 'sine' }); return; }
  if (b.folk) { SFX.play('ui'); folkTalk(S, b.folk); return; }
  const F = T.finds || (T.finds = {}), n = F[b.i] = (F[b.i] || 0) + 1, c = Object.keys(F).length; S.found = { i: b.i, t: 0 }; SFX.tone(1175, 0.15, { vol: 0.09, type: 'triangle' }); SFX.tone(1568, 0.2, { delay: 0.08, vol: 0.07, type: 'triangle' });
  UI.toast(`${b.f.n}：${b.f.t[n > 1 ? 1 : 0]}${n === 1 ? `（小鎮見聞 ${c}/${FINDS.length}，罐罐 +2）` : ''}`, 5200); if (n === 1) { run.cans += 2; if (c === FINDS.length) setTimeout(() => { run.cans += 40; UI.toast('整個小鎮都被你摸透了！罐罐 +40', 4000); checkAchievements(run); }, 5400); }
}
document.addEventListener('click', e => { const s = G.scene; if (!s || s.kind !== 'town' || s.phase !== 'idle' || UI.modalOpen || s.finale || !R3.on || (e.target.closest && e.target.closest('button, .tw-card, .tw-top, #modal'))) return; const r = GL3.cv.getBoundingClientRect(); townTap(s, e.clientX - r.left, e.clientY - r.top); });
// 小鎮畫面：居民、光點、發現
function folkRender(S, F) {
  const run = S.run, t = S.t; for (const p of FOLK) { const s = folkState(run, p); if (s === 'no') continue; const A = ART.human({ key: p.skin, dir: 'down', moving: false, t: t + p.pos[0], mood: folkIdle(p, s, t), moodT: 1 }), k = 0.78 * (PEOPLE[p.skin].kid || 1); pushSprite(F.sprites, Object.assign({}, A, { w: A.w * k, h: A.h * k, lift: A.lift * k }), p.pos[0] * TS, p.pos[1] * TS, { minLight: [0.62, 0.58, 0.56] }); if (s === 'talk' || s === 'want') { if (s === 'talk') ringVerts(F.decalAdd, p.pos[0], p.pos[1], 0.5 + (t % 1.2) * 0.4, 0.07, [1, 0.85, 0.4, 0.8 * (1 - (t % 1.2) / 1.2)]); } }
  const D = townOf(run).finds || {}; FINDS.forEach((f, i) => { if (!D[i] && ((t * 0.7 + i * 1.3) % 6) < 0.8) glowQuad(F.glow, f.p[0], f.p[2] + 0.2, f.p[1], 0.2, [1, 1, 0.85, 0.75 * Math.sin(((t * 0.7 + i * 1.3) % 6) / 0.8 * 3.14)]); });
  if (S.found) { const q = S.found, f = FINDS[q.i]; q.t += R3.dt; if (q.t > 1) S.found = null; else for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; glowQuad(F.glow, f.p[0] + Math.cos(a) * q.t * 1.3, f.p[2] + 0.2 + Math.sin(a) * q.t * 1.1, f.p[1], 0.13, [1, 0.9, 0.5, 1 - q.t]); } }
}
// ---------- 故事留下的改變 ----------
{
  const _b = brIncome; brIncome = function (run, B, o) { const v = _b(run, B, o); return B.id === 'station' && folkDone(run, 'zhou') ? Math.round(v * 0.12) * 10 : v; };
  const _s = DayScene.prototype.sell; DayScene.prototype.sell = function (v, pot, w) { return _s.call(this, v > 0 && folkDone(this.run, 'hua') ? v * 1.03 : v, pot, w); };
  const _n = Flow.nightDone; Flow.nightDone = function (res) { const run = G.run; if (run.town) run.town.lastTypes = [...new Set(res.deposited.map(f => f.t))]; if (folkDone(run, 'fen')) run.cans += 4; if (folkDone(run, 'yu')) repOf(run).xp += 2; if (folkDone(run, 'yan')) heatAdd(run, 'mansion', -12); return _n.call(this, res); };
  const _u = NightScene.prototype.update; NightScene.prototype.update = function (dt) { if (!this.shuiIn) { this.shuiIn = 1; if (folkDone(this.run, 'shui')) this.end += 10; } return _u.call(this, dt); };
}
// 花喵畫像：掛在店裡牆上
function toonPortrait() { return toonFrameInfo(toonFrame('folkpic', 26, 26, () => { O.blobO([[-12, -25], [12, -25], [12, -1], [-12, -1]], '#c8963a'); O.blobO([[-10, -23], [10, -23], [10, -3], [-10, -3]], '#e8dcf4'); O.e(-6, -18, 3.4, 3, '#9a6ad0'); O.e(6.4, -18.5, 3.2, 3, '#e8394d'); O.e(0, -7, 9.5, 4, '#ff9fc2'); O.eo(0, -12, 4.6, 4, '#d8924a'); O.p([[-4.4, -14], [-3.4, -19], [-0.8, -15.6]], '#d8924a'); O.p([[4.4, -14], [3.4, -19], [0.8, -15.6]], '#d8924a'); O.dot(-1.7, -12.4, 0.7, '#2a1a14'); O.dot(1.7, -12.4, 0.7, '#2a1a14'); O.dot(0, -10.8, 0.5, '#ff8a9a'); }), false, 0.5, 0.62); }

// 防誤觸：視窗剛跳出來的 0.35 秒內，不接受點擊（免得點街景時按到花錢的選項）
(() => { let was = false, at = 0; const chk = () => { if (UI.modalOpen && !was) at = performance.now(); was = UI.modalOpen; requestAnimationFrame(chk); }; chk();
  document.addEventListener('click', e => { const s = G.scene; if (s && s.kind === 'town' && UI.modalOpen && e.isTrusted && performance.now() - at < 350 && e.target.closest && e.target.closest('#modal')) { e.stopPropagation(); e.preventDefault(); } }, true); })();

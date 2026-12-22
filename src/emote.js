// ================= 人物的表情與動作：跟著劇情和對話走 =================
// 一種心情 = 表情 e + 動作 p。台詞進來先看有沒有指定，沒有就從字句判斷。
// 手的位置：[x, y, 是否畫在臉前面]；w 是動作的節拍（0、1、0、-1）
const POSES = {
  talk: w => ({ R: [12.5, -24.5 - w * 1.6] }),
  explain: w => ({ L: [-12.5, -24 - w * 1.4], R: [12.5, -24 + w * 1.4] }),
  wave: w => ({ R: [14.5 + w * 2.6, -45] }),
  point: w => ({ R: [16.5, -31 + w * 0.7], finger: 1 }),
  chin: () => ({ L: [3.4, -23, 1], R: [4.2, -32.4, 1], tilt: 0.07 }),
  mouth: w => ({ R: [2.6, -33.2 + w * 0.3, 1], dy: Math.abs(w) * 0.5 }),
  scratch: w => ({ R: [9.8, -47 + w * 0.9], tilt: -0.07 }),
  clap: w => ({ L: [-1.8 - Math.abs(w) * 3, -26, 1], R: [1.8 + Math.abs(w) * 3, -26, 1], dy: -Math.abs(w) * 0.6 }),
  cheer: w => ({ L: [-13.5, -46 - w * 1.6], R: [13.5, -46 - w * 1.6], dy: -Math.abs(w) * 0.8 }),
  hips: () => ({ L: [-8.6, -17.5], R: [8.6, -17.5], out: 1 }),
  cross: () => ({ L: [5.2, -23.2, 1], R: [-5.2, -24.6, 1] }),
  droop: w => ({ L: [-7.2, -15.6], R: [7.2, -15.6], dy: 1.8 + Math.abs(w) * 0.3 }),
  please: w => ({ L: [-1.3, -27.5, 1], R: [1.3, -27.5, 1], dy: 1 + Math.abs(w) * 0.8 }),
  cheeks: w => ({ L: [-7.8, -35.4, 1], R: [7.8, -35.4, 1], tilt: w * 0.05 }),
  wipe: w => ({ R: [4.4 + w * 0.8, -38.6, 1], dy: 1 }),
  facepalm: () => ({ R: [0.6, -42.6, 1], dy: 1.4 }),
  shrug: w => ({ L: [-14.5, -28 - Math.abs(w)], R: [14.5, -28 - Math.abs(w)], dy: 0.6 }),
  bow: () => ({ L: [-2.8, -17.5, 1], R: [2.8, -17.5, 1], dy: 3.2 }),
  salute: () => ({ R: [8.8, -46.4, 1] }),
  hold: w => ({ L: [-2.8, -23.5, 1], R: [2.8, -23.5, 1], dy: Math.abs(w) * 0.3 }),
  photo: w => ({ L: [-4.6, -36.5, 1], R: [4.6, -36.5, 1], prop: 'cam', flash: w === 1 }),
  phone: () => ({ R: [5.4, -27, 1], prop: 'phone', dy: 0.8 }),
  whisper: () => ({ R: [7.2, -34.2, 1], tilt: 0.08 }),
  heart: w => ({ L: [-2.2, -26.4, 1], R: [2.2, -25.6, 1], tilt: w * 0.03 }),
  nod: w => ({ dy: Math.max(0, w) * 1.8 }),
  stir: w => ({ R: [5 + w * 2.6, -22, 1], L: [-6.5, -21, 1], prop: 'ladle' }),
  paint: w => ({ R: [12 + w, -32 + w * 2], L: [-7, -23, 1], prop: 'brush' }),
  look: w => ({ R: [6.6, -44.6, 1], tilt: w * 0.05 }),
  fists: w => ({ L: [-7, -28 - Math.abs(w) * 1.4, 1], R: [7, -28 - Math.abs(w) * 1.4, 1], dy: -Math.abs(w) * 0.4 }),
};
const POSE_STILL = { chin: 1, hips: 1, cross: 1, facepalm: 1, bow: 1, salute: 1, whisper: 1, phone: 1 };
// 側面時手往前伸
const POSE_SIDE = { talk: [10.5, -25], explain: [11, -25], wave: [11, -45], point: [15, -31], chin: [7, -32], mouth: [8.4, -33], scratch: [3, -48], clap: [8, -26], cheer: [9, -46], hips: [-3.5, -18], cross: [6, -24], droop: [2.5, -15.5], please: [7, -27.5], cheeks: [7, -35], wipe: [7.6, -38], facepalm: [8, -42], shrug: [11, -28], bow: [6, -18], salute: [7, -46], hold: [8, -23.5], photo: [11, -36], phone: [8, -27], whisper: [10, -34], heart: [5, -26], stir: [9, -22], paint: [13, -32], look: [8, -45], fists: [7, -28] };

// ---------- 臉 ----------
function drawExpression(S, side, hy, e, talk, f) {
  const Y = hy + 1.6, ex = side ? [5.2] : [-3.9, 3.9], sg = side ? [1] : [-1, 1], ink = CM.ink, mx = side ? 6.8 : 0, my = hy + 6.6, tw = side ? 0.7 : 1;
  const brow = (inner, outer, w = 1.25) => ex.forEach((x, i) => O.curve([[x - sg[i] * 2, Y - 3.9 + inner], [x + sg[i] * 2, Y - 3.9 + outer]], S.brows ? '#d9d9e0' : shade(S.hair, -0.35), S.brows ? w + 0.4 : w));
  const arc = k => ex.forEach(x => O.curve([[x - 2, Y + 0.5 * k], [x, Y - 1.3 * k], [x + 2, Y + 0.5 * k]], ink, 1.25));
  const eye = (dx = 0, dy = 0, r = 1) => ex.forEach(x => { O.e(x + dx, Y + dy, 1.35 * r, 1.9 * r, ink); O.dot(x + dx - 0.4, Y + dy - 0.8 * r, 0.55 * r, '#ffffff'); });
  const half = (dx = 0) => ex.forEach(x => { O.e(x + dx, Y + 0.5, 1.35, 1.3, ink); O.curve([[x - 2, Y - 0.7], [x + 2, Y - 0.7]], ink, 1.2); });
  const blush = a => (side ? [3.2] : [-6.3, 6.3]).forEach(x => O.e(x, hy + 5, 2.2, 1.25, `rgba(255,105,130,${a})`));
  const smile = d => O.curve([[mx - 2.3 * tw, my - 0.6], [mx, my + d], [mx + 2.3 * tw, my - 0.6]], ink, 1.05);
  const frown = d => O.curve([[mx - 2 * tw, my + 1], [mx, my + 1 - d], [mx + 2 * tw, my + 1]], ink, 1.05);
  const open = (w, h, dy = 0) => { O.e(mx, my + dy, w * tw, h, ink); O.e(mx, my + dy + h * 0.32, w * 0.62 * tw, h * 0.52, '#e06a7a'); };
  const grin = () => { O.blob([[mx - 3 * tw, my - 1], [mx + 3 * tw, my - 1], [mx + 1.7 * tw, my + 2], [mx - 1.7 * tw, my + 2]], ink); O.e(mx, my + 1.2, 1.4 * tw, 0.8, '#e06a7a'); };
  const drop = (x, y, k = 1) => O.blobO([[x, y - 2.6 * k], [x + 1.4 * k, y + 0.4 * k], [x, y + 1.6 * k], [x - 1.4 * k, y + 0.4 * k]], '#9fd8ff');
  const tx = side ? 10 : 11.8, ty = hy - 8;
  switch (e) {
    case 'happy': arc(1); if (talk) open(1.9, 1.6); else smile(1.6); blush(0.6); break;
    case 'laugh': arc(1.15); grin(); blush(0.7); if (f % 2) for (const k of [-1, 1]) O.curve([[k * 12.4, hy - 3], [k * 14.6, hy - 4.6]], '#ffd84d', 1.2); break;
    case 'tender': arc(-0.8); if (talk) open(1.4, 1.1); else smile(1.1); blush(0.5); break;
    case 'love': ex.forEach(x => O.blob([[x, Y + 2.2], [x - 2.6, Y - 0.3], [x - 1.4, Y - 2.1], [x, Y - 1.1], [x + 1.4, Y - 2.1], [x + 2.6, Y - 0.3]], '#ff5a8a')); if (talk) grin(); else smile(1.8); blush(0.75); break;
    case 'shy': eye(1.1, 0.5, 0.9); brow(-0.6, 0.3, 1); O.curve([[mx - 2, my], [mx - 0.7, my + 0.7], [mx + 0.7, my - 0.1], [mx + 2, my + 0.5]], ink, 1); if (talk) O.e(mx, my + 1, 0.9, 0.7, ink); blush(0.95); break;
    case 'sad': eye(0, 0.6, 0.88); brow(-1.3, 0.6); if (talk) open(1.3, 1, 0.6); else frown(1.5); break;
    case 'cry': arc(-0.9); brow(-1.4, 0.6); if (talk) open(1.8, 1.4, 0.5); else frown(1.6); ex.forEach(x => { const d = (f % 2) * 1.1; O.blob([[x - 0.9, Y + 1.4], [x + 0.9, Y + 1.4], [x + 1.2, Y + 5 + d], [x, Y + 6.2 + d], [x - 1.2, Y + 5 + d]], '#9fd8ff'); }); blush(0.4); break;
    case 'moved': eye(0, 0, 1.25); ex.forEach(x => { O.dot(x + 0.6, Y + 0.9, 0.5, '#ffffff'); O.e(x, Y + 2.5, 1.7, 0.7, '#bfe8ff'); }); brow(-1.1, 0.4); if (talk) open(1.3, 1); else smile(1.1); blush(0.6); break;
    case 'angry': eye(0, 0.4, 0.95); brow(1.6, -0.7, 1.7); if (talk) open(2, 1.5); else frown(1.4); { const s = f % 2 ? 1.12 : 0.92; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; O.curve([[tx - 3 + Math.cos(a - 0.35) * 2.5 * s, ty + 1 + Math.sin(a - 0.35) * 2.5 * s], [tx - 3 + Math.cos(a) * 1 * s, ty + 1 + Math.sin(a) * 1 * s], [tx - 3 + Math.cos(a + 0.35) * 2.5 * s, ty + 1 + Math.sin(a + 0.35) * 2.5 * s]], '#ff3a4a', 1.2); } } break;
    case 'shock': ex.forEach(x => { O.eo(x, Y, 2.1, 2.6, '#ffffff'); O.e(x, Y, 0.8, 0.95, ink); }); brow(-1.4, -1.1); open(1.5, 2, 0.6); if (f % 2) for (const [a, b] of [[-0.5, 0], [0, 0.6], [0.5, 0]]) O.curve([[tx + a * 5, ty - b], [tx + a * 8, ty - 2.6 - b]], '#ffd84d', 1.3); break;
    case 'worry': eye(0, 0.2, 0.95); brow(-1.3, 0.5); if (talk) open(1.2, 1, 0.3); else O.curve([[mx - 2.2 * tw, my + 0.6], [mx - 0.8 * tw, my - 0.2], [mx + 0.7 * tw, my + 0.7], [mx + 2.2 * tw, my]], ink, 1); drop(side ? 8.4 : 8.2, hy - 5.6 + (f % 2) * 0.6, 0.85); break;
    case 'think': eye(0.7, -0.9, 0.95); brow(-0.3, -0.9, 1.2); if (talk) open(1, 0.9); else O.curve([[mx - 1.2, my + 0.2], [mx + 1.7 * tw, my - 0.3]], ink, 1); for (let i = 0; i < 3; i++) O.dot(tx - 1 + i * 2.3, ty - (f % 4 === i ? 1 : 0), 0.85, '#fff6e0', {}); break;
    case 'doubt': half(0.5); brow(1, -0.6, 1.3); O.curve([[mx - 1.8 * tw, my + 0.5], [mx + 1.8 * tw, my - 0.4]], ink, 1.1); if (talk) O.e(mx + 0.4, my + 0.6, 1, 0.8, ink); break;
    case 'proud': arc(-0.6); brow(-0.9, -1.2, 1.3); if (talk) open(1.5, 1.2); else O.curve([[mx - 1.8 * tw, my + 0.2], [mx + 0.4, my + 0.9], [mx + 2.6 * tw, my - 0.9]], ink, 1.1); { const k = f % 2 ? 1 : 0.7; O.p([[tx, ty - 3 * k], [tx + 0.8 * k, ty - 0.8 * k], [tx + 3 * k, ty], [tx + 0.8 * k, ty + 0.8 * k], [tx, ty + 3 * k], [tx - 0.8 * k, ty + 0.8 * k], [tx - 3 * k, ty], [tx - 0.8 * k, ty - 0.8 * k]], '#ffe27a'); } break;
    case 'firm': eye(0, 0, 1.05); brow(0.9, -0.7, 1.6); if (talk) open(1.6, 1.2); else O.curve([[mx - 2 * tw, my], [mx + 2 * tw, my]], ink, 1.2); break;
    case 'sleepy': half(); brow(-0.5, 0.6, 1); if (talk || f % 4 === 1) open(1.4, 1.8, 0.3); else O.curve([[mx - 1, my], [mx + 1, my]], ink, 1); break;
    case 'smile': eye(); if (talk) open(1.7, 1.4); else smile(1.3); blush(0.35); break;
    default: return false;
  }
  return true;
}
// 手上的東西、角色自己的小配件
function drawPoseProp(k, P, S) {
  if (k === 'cam') { O.blobO([[-6, -41], [6, -41], [6.4, -33.4], [-6.4, -33.4]], '#3a3f52'); O.eo(0, -37.2, 2.9, 2.9, '#8fb8e0'); O.dot(-1, -38.2, 0.8, '#ffffff'); O.blobO([[2.6, -42.6], [5, -42.6], [5, -41], [2.6, -41]], P.flash ? '#fffbe0' : '#e8c46a'); if (P.flash) for (let i = 0; i < 6; i++) { const a = i * 1.047; O.curve([[3.8 + Math.cos(a) * 2.4, -42 + Math.sin(a) * 2.4], [3.8 + Math.cos(a) * 5, -42 + Math.sin(a) * 5]], '#fff2a0', 1.2); } }
  if (k === 'phone') O.blobO([[2.6, -33], [7, -33.6], [7.8, -26], [3.4, -25.4]], '#2f3448');
  if (k === 'ladle') { O.limb(5, -23, 1.5, -13, 1.3, '#b8bcc8'); O.blobO([[-9, -17], [9, -17], [7.5, -9.5], [-7.5, -9.5]], '#8a8f9e'); O.e(0, -17, 7.6, 1.8, '#fff2dc'); for (const x of [-4, 0.5, 4.4]) O.e(x, -17.2, 1.4, 1, '#ffffff'); }
  if (k === 'brush') { O.limb(12, -33, 15.5, -40, 1.2, '#c98d4a'); O.e(15.9, -41, 1.2, 1.8, '#9a6ad0'); O.eo(-7.5, -22.5, 5.4, 3.6, '#e8c89a'); [['#e8394d', -10], ['#ffc61a', -7.4], ['#7aa2e8', -4.8]].forEach(([c, x]) => O.dot(x, -23, 1, c)); }
}
function drawExtras(S, view, shY) {
  if (view === 'up') return; const side = view === 'right';
  if (S.cam) { O.curve(side ? [[-2, shY], [3, shY + 9]] : [[-5.5, shY], [0, shY + 9], [5.5, shY]], '#8a4a3a', 1.4); const x = side ? 4 : 0; O.blobO([[x - 4, shY + 7], [x + 4, shY + 7], [x + 4, shY + 12], [x - 4, shY + 12]], '#3a3f52'); O.eo(x, shY + 9.6, 1.6, 1.6, '#8fb8e0'); }
  if (S.badge && !side) { O.blobO([[3, shY + 6], [6.4, shY + 6], [6.4, shY + 10], [3, shY + 10]], '#ffffff'); O.blob([[4.7, shY + 9.4], [3.5, shY + 7.8], [4.1, shY + 7], [4.7, shY + 7.5], [5.3, shY + 7], [5.9, shY + 7.8]], '#ff6a8a'); }
  if (S.bow && !side) { O.p([[0, shY + 1.4], [-3.6, shY - 0.6], [-3.6, shY + 3.4]], '#d63a4a'); O.p([[0, shY + 1.4], [3.6, shY - 0.6], [3.6, shY + 3.4]], '#d63a4a'); O.dot(0, shY + 1.4, 1.1, '#a82a3a'); }
  if (S.spots) [['#9a6ad0', -4, 5], ['#e8394d', 3, 9], ['#ffc61a', -2, 12], ['#7aa2e8', 5, 4]].forEach(([c, x, y]) => O.dot(x, shY + y, 1.1, c));
}
function drawHeadband(S, side, hy) { if (S.towel) { O.limb(side ? -8 : -9, hy - 4.6, side ? 8.4 : 9, hy - 4.6, 2.6, '#ffffff'); if (!side) for (const x of [-5, 0, 5]) O.dot(x, hy - 4.6, 0.8, '#5a8fd0'); } }

// 小鎮居民照他們自己的故事打扮
Object.assign(PEOPLE, {
  zhou: { skin: '#e9b48e', hair: '#d9d9e0', hairStyle: 'cap', cap: '#2b3a5c', shirt: '#34507c', clothes: 'suit', pants: '#2a3350', shoes: '#1f1f2a', brows: true, mustache: true },
  yu: { skin: '#f6d2b4', hair: '#2a2230', hairStyle: 'pony', shirt: '#f4f4f0', clothes: 'polo', pants: '#2f3f7a', shoes: '#f4f4f0', blush: true, cam: true },
  hua: { skin: '#e8b892', hair: '#2a2230', hairStyle: 'cap', cap: '#e8394d', shirt: '#e8e2d4', clothes: 'plain', pants: '#3a5a8a', shoes: '#8a5a3a', spots: true },
  fen: { skin: '#efc6a2', hair: '#3a2a20', hairStyle: 'pony', shirt: '#8fd4c6', clothes: 'plain', pants: '#7ac0b2', shoes: '#f4f4f0', badge: true },
  shui: { skin: '#e2ab84', hair: '#d0d0d8', hairStyle: 'bald', shirt: '#5a86b8', clothes: 'apron', extra: '#f4ead0', pants: '#4a4a5a', shoes: '#4a3a30', brows: true, towel: true },
  yan: { skin: '#f7d6ba', hair: '#3a2a24', hairStyle: 'short', shirt: '#3a3f58', clothes: 'suit', pants: '#3a3f58', shoes: '#1f1f2a', blush: true, bow: true, kid: 0.8 },
});

// ---------- 從台詞讀心情 ----------
// 順序很重要：越前面越優先
const MOOD_RULES = [
  [/舉起茉莉|眼睛紅紅|哭|淚|垂頭喪氣|擤/, 'cry', 'wipe'],
  [/太太走了|走了三年|走了七年|她走了|要是還在|搬家的時候沒帶走|收起來了|要變/, 'sad', 'heart'],
  [/對不起|歹勢|不好意思|抱歉/, 'worry', 'please'],
  [/敬禮|是，|站長/, 'firm', 'salute'],
  [/被偷了！|根本就是|誰敢|誰還敢|不要亂|想得美|抓到|給我回去|我才會那麼生氣|超兇|禁止/, 'angry', 'point'],
  [/（.*(叮咚|傳來).*）|手機|傳訊息|直播|打卡|鏡頭|拍一張|拍照|拍幾張|好拍/, 'happy', 'phone'],
  [/！？|？！|什麼？|嚇一跳|咦|哇靠|掙脫|！！|突然/, 'shock', 'mouth'],
  [/哈哈|呵呵|開玩笑/, 'laugh', 'mouth'],
  [/輸得心服|認輸|輸了|果然名不虛傳|不虛傳/, 'moved', 'bow'],
  [/切磋|一刀|勝負|三招|挑戰|踢館|真功夫|風雲榜第|我會加油|勇氣|想辦法|更努力|可別輸|練了/, 'firm', 'fists'],
  [/天下第一|贏了|第一！|考了|保住了|成功|不用付了|搶回來/, 'laugh', 'cheer'],
  [/求婚|嘴硬|秘密|小聲/, 'shy', 'scratch'],
  [/拜託|可以嗎|好嗎？|幫忙嗎|請妳幫|想請|能不能/, 'worry', 'please'],
  [/謝謝|多謝|感謝/, 'tender', 'bow'],
  [/好香|香香|香了|好漂亮|漂亮！|好可愛|超可愛|可愛可愛|漂亮～|好亮|天香國色|好美/, 'love', 'cheeks'],
  [/還差|房租|錢不夠|沒花|沒有花|沒賣|沒什麼生意|預算|撐不|被搶|搶妳|便宜|漲價|寒流|好冷|颱風/, 'worry', 'droop'],
  [/唉|可惜|失望|沒湊齊|好吧|只剩|沒關係……|棄權|今天沒有|批不到|收掉/, 'sad', 'droop'],
  [/鬼鬼祟祟|怪怪的|該不會|認得|看錯|是誰|難道|聽說|跟妳說|秘密|超靈|超高|其實/, 'doubt', 'whisper'],
  [/睡不著|晚安|早安|打瞌睡|大夜班|一整晚|好累/, 'sleepy', 'mouth'],
  [/以前|年輕的時候|三十年|四十年|小時候|想起|還是.*在等|一模一樣|還會再見/, 'tender', 'heart'],
  [/恭喜|太好了|太棒|好耶|歡迎|熱鬧|春天來了|開滿|紅包|都來|好開心|超好|大賣|人氣/, 'happy', 'clap'],
  [/哈囉|您好|妳好|你好|好久不見|早啊|大家好|再見|下次再來|下個月見|慢慢用/, 'smile', 'wave'],
  [/那當然|最新鮮|全世界只有|最穩|真的配出來|花王|權利金|連鎖|旗艦|八十家/, 'proud', 'hips'],
  [/^……|嗯……|想一下|不知道|說不定|要是|如果|還是說/, 'think', 'chin'],
  [/去.{1,8}看看|那間|那邊|從今晚|記得|對了|妳看|你看|這張|這個/, 'smile', 'point'],
  [/送|給妳|給你|給花喵|收著|拿去|這是/, 'tender', 'hold'],
  [/罐罐|乖乖|好乖|花喵/, 'tender', 'talk'],
  [/想訂|想買|一枝|兩枝|三朵|一朵|幾朵|訂一|多少/, 'smile', 'talk'],
  [/！$|～$/, 'happy', 'explain'], [/？$/, 'think', 'talk'], [/……$/, 'think', 'chin'],
];
// 一定要對的關鍵句：直接指定
const MOOD_LINES = {
  '那個管家超兇': 'smile whisper',
  '最近巷子怪怪的': 'angry cross',
  '評審們': 'smile clap',
  '天下第一的位子': 'firm fists',
  '天下第一，我先拿走了': 'proud hips',
  '天下第一，從今天起是妳的了': 'moved bow',
  '房租夠了！可是': 'happy nod',
  '房租夠了！這個月': 'laugh cheer',
  '太好了，拜託妳了': 'happy bow',
  '好吧！歡迎加入': 'laugh cheer',
  '好吧，花喵老大': 'laugh shrug',
  '還妳。剪下來的枝': 'tender hold',
  '花喵，早安。': 'sad droop',
  '玫瑰不是隨便': 'doubt cross',
  '下個月，帶真正的紅玫瑰': 'proud point',
  '下個月，我再來看妳的刀': 'firm nod',
  '沒有蘭，談什麼花藝': 'doubt cross',
  '美玲，最近巷子一直有花被偷': 'worry chin',
  '這條巷子的客人……': 'proud nod',
  '我們的花都是大量進貨': 'proud hips',
  '妳家花喵要是碰到牠': 'firm fists',
  '美玲！小柴昨天晚上': 'shock explain',
  '美玲啊，妳家頂樓晚上亮晶晶的': 'love point',
  '哇靠……我擺攤': 'shock bow',
  '同學都問我': 'proud whisper',
  '我發現你每天晚上叼回來的花': 'happy point',
  '……妳的玫瑰，比我的': 'moved nod',
  '……不過我最受不了小貓': 'shy whisper',
  '……我什麼都沒說喔': 'worry shrug',
  '花喵！我昨天在頂樓': 'happy explain',
  '妳的花，真的不一樣': 'moved nod',
  '妳的蘭花，養得比我還好': 'moved bow',
  '這麼慘……': 'worry shrug',
  '歹勢……最近都批不到貨': 'worry please',
  '今天要繳房租了': 'worry chin',
  '月底要繳兩萬塊': 'worry droop',
  '美玲啊，我女兒下禮拜結婚': 'happy clap',
  '我每天晚上都在窗邊追劇': 'laugh talk',
  '對了，你們家貓好可愛': 'love cheeks',
  '他走了七年了': 'sad heart',
  '所以花被偷的時候': 'worry heart',
  '跟妳說，我昨天……去收容所': 'shy scratch',
  '聽說隔壁巷有隻橘貓': 'doubt whisper',
  '我手機': 'happy phone',
  '打擾了。我是巷底大宅的管家': 'firm bow',
  '蝴蝶蘭有多少我收多少': 'happy explain',
  '妳就是讓我們大宅': 'doubt cross',
  '妳就是那個「花店小精靈」': 'doubt hips',
  '老闆娘，妳的花要「好拍」': 'proud phone',
  '……小姑娘': 'doubt cross',
  '美玲啊，妳店裡怎麼都沒什麼味道': 'doubt chin',
  '我還是輸了': 'moved bow',
  '這次不比市佔率': 'firm fists',
  '呵呵，年輕人': 'laugh nod',
  '老夫一枝春': 'proud nod',
  '老朽林某': 'proud nod',
  '咦？貓門口有一朵山茶花': 'shock point',
  '小柴好像很開心': 'happy explain',
  '我也開始覺得貓': 'shy scratch',
  '隔壁攤': 'happy hold',
  '對面的花好便宜喔': 'shy scratch',
  '煤炭退了一步': 'happy fists',
  '今天賣了': 'happy clap',
  '那隻花貓……我在溫室裡看過牠': 'tender chin',
  '……聽說妳頂樓蓋了溫室': 'tender look',
  '曇花、蘭花、桂花': 'sad heart',
  '那就是插枝呀': 'proud point',
  '哎唷～翻肚': 'love cheeks',
  '今天門口還是沒有花': 'sad droop',
  '唉，今天一朵花都沒賣出去': 'sad droop',
  '唉，我家院子': 'think chin',
  '老闆！我、我今天晚上要求婚！': 'shy fists', '她會喜歡的。': 'tender hold', '我太太走了三年了。': 'sad heart', '以前我也養過一隻貓，最愛蹭我的腳……': 'tender heart',
  '人老了睡不著，半夜都拿手電筒在院子走來走去。': 'sleepy scratch', '嗯……這湯好香，跟我家那朵一樣香。': 'tender hold', '美玲！我的曇花昨晚被偷了！': 'cry wipe', '……昨晚那隻花貓，該不會就是你吧？': 'doubt point',
  '我們家花喵很乖的啦！': 'worry shrug', '我們家花喵每天晚上都在睡覺啦。': 'worry shrug', '我是狗派的啦，貓咪撒嬌對我沒用……': 'proud cross', '等一下……這根本就是我家的玫瑰！': 'angry point', '老闆！我考了全班第一！': 'laugh cheer',
  '……算了。種花的人不會是壞人。': 'tender nod', '花喵，對不起，花店要收起來了。': 'cry wipe', '房東說不能再等了……花喵，對不起，花店要收起來了。': 'cry wipe', '花喵，謝謝你每天晚上都乖乖陪著我。': 'moved heart',
  '……原來那些花都是去偷的啊。哈哈哈。': 'laugh mouth', '阿虎要是還在，也會想看的。': 'cry wipe', '……謝謝。真的謝謝。': 'moved bow', '阿伯年輕的時候也有一間。': 'tender heart', '有雜色。心不靜。': 'doubt cross', '白。我只認白色。': 'firm cross',
  '我只出一刀。一刀，定勝負。': 'firm cross', '手太慢了。花是不等人的。': 'doubt cross', '……很白。很乾淨。': 'moved nod', '玫瑰是有刺的。拿得起，才配說自己會包花。': 'proud hips', '唉唷，聞起來都是塑膠袋的味道啦。': 'doubt mouth',
  '哈哈，小姐，花束要大把才有人買啦！': 'laugh hips', '數字不會騙人的，美玲老闆。': 'proud cross', '……開玩笑的。我是牡丹夫人，風雲榜第二。': 'proud mouth', '記住：花不是用偷的，是用心的……': 'doubt point', '夠了！房租夠了！花店保住了！': 'moved cheer',
  '……總公司決定，這間分店收掉了。': 'sad droop', '（垂頭喪氣地走了）': 'cry droop', '總共是…… ': 'worry fists', '蝴蝶蘭……！好、好的！': 'shock mouth', '花喵，看鏡頭～': 'happy cheeks', '嗯，我只收白色的花。': 'firm cross',
};
const MOOD_CACHE = new Map();
function M_(s) { const [e, p] = s.split(' '); return { e, p }; }
function moodOf(text) {
  if (!text) return null; let m = MOOD_CACHE.get(text); if (m !== undefined) return m;
  m = null; for (const k in MOOD_LINES) if (text.startsWith(k)) { m = M_(MOOD_LINES[k]); break; }
  if (!m) for (const [re, e, p] of MOOD_RULES) if (re.test(text)) { m = { e, p }; break; }
  m = m || { e: 'smile', p: 'talk' }; if (MOOD_CACHE.size > 400) MOOD_CACHE.clear(); MOOD_CACHE.set(text, m); return m;
}
// 聽的人也會有反應
const REACT = { happy: 'smile nod', laugh: 'laugh mouth', tender: 'tender nod', love: 'happy cheeks', shy: 'happy mouth', sad: 'worry heart', cry: 'worry heart', moved: 'moved heart', angry: 'worry please', shock: 'shock mouth', worry: 'worry nod', think: 'think chin', doubt: 'worry scratch', proud: 'happy clap', firm: 'firm nod', sleepy: 'tender nod', smile: 'smile nod' };
function reactTo(m) { return m ? M_(REACT[m.e] || 'smile nod') : null; }
function setMood(h, m, t = 1.4) { if (!h || !m) return; if (typeof m === 'string') m = M_(m); if (!h.mood || h.mood.e !== m.e || h.mood.p !== m.p) h.moodAt = h.t; h.mood = m; h.moodT = t; }

// 沒人說話的時候：依照他正在做的事
function idleMood(h) {
  const t = h.t || 0;
  if (h.type === 'npc') {
    if (h.state === 'alert') return M_('angry point'); if (h.state === 'pet') return M_('love cheeks'); if (h.state === 'investigate') return M_('doubt look');
    if (h.state === 'look') return M_(h.susp > 0.35 ? 'doubt look' : 'think look'); if (h.susp > 0.35) return M_('doubt look'); if (h.state === 'chat') return M_(t % 5 < 2.5 ? 'happy explain' : 'laugh mouth');
    if (h.type === 'npc' && !h.moving && t % 9 > 7.6) return M_('sleepy mouth'); return null;
  }
  if (h.shop) {
    const S = h.shop;
    if (S.st === 'browse') return M_(S.want === 'bouquet' ? 'love cheeks' : S.t < 0.7 ? 'think chin' : 'happy point'); if (S.st === 'pay') return M_('smile hold');
    if (S.st === 'queue') return S.t > 9 ? M_('doubt cross') : S.t > 5 ? M_('think chin') : null; if (S.st === 'out') return M_(S.outB ? 'love hold' : h.emote === 'q' ? 'sad shrug' : 'happy wave'); return null;
  }
  return null;
}
const MOOD_LRU = new Map();
function moodFrameKeep(key, cv) {
  if (MOOD_LRU.has(key)) { MOOD_LRU.delete(key); MOOD_LRU.set(key, cv); return; } MOOD_LRU.set(key, cv);
  if (MOOD_LRU.size > 150) { const k = MOOD_LRU.keys().next().value, c = MOOD_LRU.get(k); MOOD_LRU.delete(k); TOON_CACHE.delete(k); try { const e = GL3.texMap && GL3.texMap.get(c); if (e) { GL3.gl.deleteTexture(e); GL3.texMap.delete(c); } } catch (er) { } }
}
// ---------- 說話框旁邊的大頭 ----------
const NAME_KEY = { '美玲': 'meiling', '王太太': 'wang', '林先生': 'lin', '阿伯': 'bo', '里長': 'chief', '管家': 'butler' };
function drawPortrait(cv, key, mood, t, talk) {
  try {
    const a = toonHuman({ key, dir: 'down', moving: false, t, bubble: talk, mood, moodT: 9, moodAt: 0 }), g = cv.getContext('2d'), im = a.img, K = (PEOPLE[key] || {}).kid || 1, sw = im.width * 0.94, sh = sw * cv.height / cv.width, pop = 1 + Math.max(0, 0.12 - t) * 0.9;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.translate(cv.width / 2, cv.height); g.scale(pop, 2 - pop); g.imageSmoothingQuality = 'high'; g.drawImage(im, (im.width - sw) / 2, im.height * (K < 1 ? 0.1 : 0), sw, sh, -cv.width / 2, -cv.height, cv.width, cv.height);
  } catch (e) { }
}
const Portrait = {
  cv: null, key: null, mood: null, t0: 0, dur: 0, raf: 0,
  show(name, text, o) {
    const key = o.who || NAME_KEY[name.replace(/[「」]/g, '')]; const d = UI.dialogEl; if (!this.cv) { this.cv = document.createElement('canvas'); this.cv.width = 168; this.cv.height = 156; this.cv.className = 'd-face'; d.appendChild(this.cv); }
    const ok = !!(key && PEOPLE[key]); d.classList.toggle('has-face', ok); this.cv.hidden = !ok; this.key = ok ? key : null; if (!ok) return;
    this.mood = o.mood || moodOf(text); this.t0 = performance.now(); this.dur = Math.min(3.2, text.replace(/[…。，！？「」～ ]/g, '').length * 0.1 + 0.2); d.dataset.mood = this.mood.e; if (!this.raf) this.loop();
  },
  loop() { const P = Portrait; if (UI.dialogEl.hidden || !P.key) { P.raf = 0; return; } const t = (performance.now() - P.t0) / 1000; drawPortrait(P.cv, P.key, P.mood, t, t < P.dur); P.raf = setTimeout(() => requestAnimationFrame(P.loop), 70); },
};

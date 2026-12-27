"""Run python3 build.py, then python3 tools/test_flower_shop.py (Playwright + Chromium)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    page = browser.new_page()
    url = 'http://shop.test/'
    page.route('**/*', lambda route: route.fulfill(path=game) if route.request.url == url else route.abort())
    page.goto(url)
    page.wait_for_function('window.__TH')
    page.evaluate("""() => {
      const {G, UI, Flow, newRun, DayScene, NightScene, RP, RV, DU, ALX} = window.__TH;
      const {pkAll, pkPlan, pkLoose, pkTie, pkOf: {bouquetEval, evKids, RECIPES}} = ALX;
      const check = (ok, msg) => { if (!ok) throw Error(msg); };
      const flowers = types => types.map(t => ({t, fresh: 1, owner: 'public'}));
      function shop(types, month = 2) {
        G.run = newRun();
        G.run.month = month;
        G.run.stock = flowers(types);
        const s = new DayScene(2);
        s.request = null;
        return s;
      }

      const s = shop(['rose', 'rose', 'rose', 'orchid', 'babys']);
      s.request = {kind: 'recipe', id: 'love', bonus: 600};
      const sale = pkAll(s);
      check(s.request.done && sale.sold.name === '熱戀', '指定配方優先於高價配方');
      check(sale.left === 1 && s.stock.length === 1 && !s.bouquets.length, '指定花束的餘花留在庫存');
      check(sale.nw === 2 && sale.cans === 9, '新配方和新配色各算一次');
      check(bouquetEval(s.run, {stems: ['rose', 'dahlia', 'iceflower']}).scheme === 'comp', '跨過零度的對比色');

      const types = ['bluerose', 'sunflower', 'carnation', 'jasmine', 'orchid', 'babys'];
      const full = shop(types, 4);
      RV.chainOf(full.run).open = true;
      pkAll(full);
      check(RP.repDayEnd(full).parts.some(x => x[1] === '新品種'), '包好花束仍有新品種加分');
      check(RV.chainDayEnd(full).parts.some(x => x[1] === '花的種類多'), '包好花束仍有品種數加分');
      const tie = pkLoose(full, () => true);
      check(tie === 6 && full.stock.length === 6, '論劍拆包');
      pkTie(full, tie);
      check(!full.stock.length && full.bouquets.length === 2, '論劍後回包');

      const kids = shop(['rose', 'rose', 'carnation', 'jasmine', 'babys']);
      kids.run.rosePending = true;
      pkAll(kids);
      kids.walkIn = kids.walkOut = kids.say = () => {};
      kids.talk = function* () {};
      Array.from(evKids(kids));
      check(kids.daySales > 0 && !kids.bouquets.length, '校外教學可買不足六枝的花');
      check(kids.stock.length === 2 && kids.stock.every(f => f.t === 'rose'), '劇情玫瑰保留');

      const late = shop(['orchid', 'orchid', 'orchid'], 7);
      late.run.store.online = 1;
      const wrapped = pkAll(late);
      const last = {shop: {st: 'queue', carry: flowers(['jasmine'])}, goTo() {}};
      late.shoppers.push(last);
      late.queue.push(last);
      const lastPayment = ALX.pkOf.flowerValue(late.run, 'jasmine', 1);
      const closing = late.closeShop();
      check(closing.next().value.update(8), '打烊等候逾時');
      closing.next();
      check(!late.queue.length && last.shop.st === 'out', '打烊先結清排隊中的花');
      check(late.daySales === wrapped.total * 1.1 + lastPayment && !late.closingSale, '只有庫存享網購加成');

      for (const beaten of [0, 1]) {
        const run = newRun();
        DU.duelOf(run).beaten = beaten;
        for (const r of RECIPES) {
          const a = Object.entries(r.need).flatMap(([t, n]) => Array(n).fill(t));
          for (const t of ['jasmine', 'babys', 'sunflower', 'orchid', 'rose', 'peony', 'hydrangea']) {
            a.push(t);
            const plan = pkPlan(run, flowers(a), {kind: 'recipe', id: r.id}, 0);
            check(plan.every(p => p.stems.length >= 3 && p.stems.length <= 5 + beaten), '每束枝數');
            check(bouquetEval(run, plan[0]).recipe.id === r.id, '指定配方 ' + r.name);
            const left = a.slice();
            for (const t of plan.flatMap(p => p.stems)) {
              const i = left.indexOf(t);
              check(i >= 0, '不可重複用花');
              left.splice(i, 1);
            }
            check(a.length < 6 || left.length === 0, '可分束時不可剩花');
          }
        }
      }

      const order = shop(['rose', 'rose']);
      order.run.orders[2] = ['甲', '乙'].map(who => ({who, n: 2, mode: 'all', reward: 200, t: 'rose'}));
      const night = Object.assign(Object.create(NightScene.prototype), {
        run: order.run, orders: order.run.orders[2], deposited: order.stock,
        n: 2, time: 1390, end: 1560, cat: {carry: []}
      });
      night.checkOrders(['rose']);
      UI.nightHud(night);
      check(night.orders.filter(o => o.doneAt).length === 1, '同種花不能重複完成訂單');
      check(UI.ordersEl.querySelectorAll('.done').length === 1, '訂單進度和提示一致');
      Flow.nightDone({n: 2, deposited: night.deposited, stats: {}, heatHit: {}});
      check(order.run.lastNight.ordersBonus === 200 && !order.run.stock.length, '訂單結算和提示一致');
    }""")
    browser.close()
print('花店回歸測試通過')

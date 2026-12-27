"""Run python3 build.py, then python3 tools/test_controls_save.py (Playwright + Chromium)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    page = browser.new_page()
    url = 'http://controls.test/'
    page.route('**/*', lambda route: route.fulfill(path=game) if route.request.url == url else route.abort())
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    # 手動推進遊戲，避免場景和教學計時器影響按鍵測試。保留實際的轉場與存檔。
    page.add_init_script("""window.requestAnimationFrame = () => 0;
      localStorage.setItem('thm-mute', '1');""")

    def wait(condition):
        page.wait_for_function(condition, polling=25, timeout=8000)

    def title():
        page.goto(url)
        wait('window.__TH && __TH.UI.modalOpen && __TH.UI.cardEl.classList.contains("title")')

    def continue_shop():
        title()
        page.keyboard.press('Enter')
        wait('__TH.UI.modalOpen && __TH.UI.cardEl.classList.contains("shop")')
        assert page.evaluate("""() => {
          const {scene, run} = __TH.G;
          return scene.kind === 'day' && scene.n === 1 && scene.evening && run.month === 2;
        }"""), '跨月後應回到第二個月第一天傍晚，不可重跑白天'

    title()
    page.evaluate("""() => {
      const run = __TH.newRun();
      Object.assign(run, {ach: {gear: 12345}, month: 3, money: 1459});
      localStorage.setItem('thm-save-v1', JSON.stringify({v: 1, kind: 'night', n: 2, t: 123, run}));
    }""")
    title()
    page.evaluate("document.querySelector('.btns button').focus()")
    page.keyboard.down('Enter')
    assert page.evaluate("__TH.UI.cardEl.classList.contains('small')"), '重開前必須確認'
    page.keyboard.down('Enter')  # 長按同一鍵送出 repeat
    page.keyboard.up('Enter')
    assert page.evaluate("__TH.UI.modalOpen && __TH.UI.cardEl.classList.contains('small')"), '長按不能跳過確認'
    page.keyboard.press('Enter')
    assert page.evaluate("__TH.UI.cardEl.classList.contains('title')"), '確認視窗預設選取取消'
    page.evaluate("document.querySelector('.btns button').click()")
    page.evaluate("document.querySelector('.btns button.primary').click()")
    wait("__TH.G.scene.kind === 'day'")
    assert page.evaluate("""() => {
      const {G, loadSave} = __TH;
      return G.run.month === 1 && G.run.money === 0 && G.run.ach?.gear === 12345 &&
             loadSave().run.ach?.gear === 12345;
    }"""), '重開後保留原成就並寫入新存檔'

    page.evaluate("""() => {
      const {UI, Input} = __TH;
      window.picks = [];
      UI.orangeChoice([{id: 'help', key: '2', ok: true, name: '幫忙', desc: '引開鄰居'}],
                      1, id => picks.push(id));
      window.orangeKey = Input.onKey;
    }""")
    page.keyboard.press('p')
    assert page.evaluate('__TH.UI.modalOpen && __TH.G.paused'), 'P 暫停'
    page.keyboard.press('2')
    assert page.evaluate('picks.length === 0'), '暫停選單不可觸發橘貓指令'
    page.keyboard.press('Escape')
    assert page.evaluate('!__TH.UI.modalOpen && !__TH.G.paused && __TH.Input.onKey === orangeKey'), 'Esc 恢復橘貓指令'
    page.keyboard.press('2')
    assert page.evaluate('picks') == ['help'], '恢復後橘貓指令只觸發一次'
    page.evaluate("""() => {
      const {UI, Input} = __TH;
      window.gameKeys = [];
      Input.game = (type, key) => { gameKeys.push([type, key]); };
      UI.pause();
    }""")
    page.keyboard.press('e')
    page.keyboard.press('Escape')
    assert page.evaluate('gameKeys') == [], '暫停時按鍵不可穿透到小遊戲'
    assert page.evaluate('!__TH.UI.modalOpen'), '小遊戲暫停時仍可按 Esc 繼續'
    page.evaluate('__TH.Input.game = null')

    # 跨月那天的場景仍標記為第 5 天，但新月份是從第一晚開始。
    outfit, cans = page.evaluate("""() => {
      const {G, Flow, loadSave} = __TH;
      G.run.month = 2;
      G.run.cans = 90;
      G.run.orders[1] = [{t: 'rose', n: 2, who: '客人', mode: 'each', reward: 50}];
      G.scene.n = 5;
      G.scene.monthStart = true;
      Flow.dayDone(1);
      document.querySelector('[data-tab="cat"]').click();
      const before = G.run.cans;
      document.querySelector('[data-gacha="1"]').click();
      const save = loadSave();
      const bonus = 5 + (G.run.ach.wdssr ? 20 : 0);  // 第一件新衣、傳說降臨
      if (save.kind !== 'shop' || save.n !== 1 || save.run.cans !== before - 30 + bonus ||
          save.run.wardrobe.pulls !== 1) throw Error('抽完扭蛋立即記錄傍晚進度');
      return [G.run.wardrobe.own, G.run.cans];
    }""")
    assert outfit, '抽到的裝備已收入衣櫃'
    continue_shop()
    assert page.evaluate('__TH.G.run.wardrobe.own') == outfit, '讀檔後保留扭蛋結果'
    assert page.evaluate('__TH.G.run.cans') == cans, '讀檔後罐罐數量一致'
    assert page.evaluate('__TH.G.run.orders[1]?.[0]?.n === 2'), '保留原訂單'

    # 舊版的月初扭蛋會存成 day 5，真正月底（已過第四晚）則不能改成商店。
    page.evaluate("""() => {
      const save = __TH.loadSave();
      Object.assign(save, {kind: 'day', n: 5, release: 82});
      for (const night of [4, 0]) {
        save.run.night = night;
        localStorage.setItem('thm-save-v1', JSON.stringify(save));
        const d = __TH.loadSave();
        if (night === 4 && (d.kind !== 'day' || d.n !== 5)) throw Error('保留真正月底進度');
        if (night === 0 && (d.kind !== 'shop' || d.n !== 1)) throw Error('修復舊版月初進度');
      }
    }""")
    continue_shop()
    assert page.evaluate('__TH.G.run.wardrobe.own') == outfit, '修復舊檔後保留裝備'

    page.evaluate("""() => {
      const {G, UI, NightScene, setScene} = __TH;
      UI.closeModal();
      setScene(new NightScene(1));
      G.scene.update(1 / 60);  // 初始化月光按鈕及按鍵
      G.scene.mn.gauge = G.scene.mn.need;
      window.actions = 0;
      G.scene.onAction = () => actions++;
    }""")
    page.keyboard.press('e')
    assert page.evaluate('actions === 1 && !__TH.G.scene.mn.rush'), 'E 只互動，不消耗滿月光'
    page.keyboard.press('m')
    assert page.evaluate('actions === 1 && !!__TH.G.scene.mn.rush && __TH.G.scene.mn.gauge === 0'), 'M 發動月下花開'
    assert not errors, errors
    browser.close()
print('操作與存檔回歸測試通過')

"""Playwright regression for evening rewards. Pass the built HTML path or run after build.py."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    page = b.new_page()
    url = 'http://evening.test/'
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.fulfill(path=game) if r.request.url == url else r.abort())
    page.add_init_script("""window.requestAnimationFrame = () => 0;
      localStorage.setItem('thm-mute','1'); localStorage.setItem('thm-music','0');""")

    def load():
        page.goto(url)
        page.wait_for_function('window.__TH && __TH.UI.modalOpen', polling=30, timeout=10000)
        page.evaluate("""() => {
          const {G, UI, loadSave, Vault81, ALX, TW} = __TH;
          UI.closeModal();
          window.check = (value, label) => {if (!value) throw Error(label)};
          window.reloadRun = () => {
            const d = Vault81.parse(localStorage.getItem('thm-save-v1'));
            check(d.kind === 'shop' && d.n === 2, 'kept evening checkpoint');
            return G.run = d.run;
          };
          // 真實的結算流程，數秒長的開場和操作改由固定星數取代。停在結果畫面，模擬立刻關閉遊戲。
          window.score = (id, stars, flowers=0) => {
            const work = new ALX.WorkScene(G.run, id, () => {});
            const noop = () => {}, skip = function*() {};
            const target = {
              run:G.run, id2:id, film:noop, shout:noop,
              AL: {intro:skip, time:0, start:hm=>{hm.score=flowers}, reset:noop, end:skip, stars:()=>stars, react:skip},
              result:function*(){yield 'scored'}
            };
            check(work.zone.constructor.prototype.flow.call(target).next().value === 'scored', 'result screen');
          };
          window.street = () => {
            const sc = G.scene = new ALX.StreetScene(G.run,2);
            sc.ui = sc.intro = () => {}; sc.update(.01);
            return sc;
          };
          window.town = () => {
            const sc = G.scene = new TW.TownScene(G.run,2);
            sc.ui = sc.intro = sc.event = () => {};
            return sc;
          };
        }""")

    load()
    page.evaluate("""() => {
      const {G,newRun,saveGame,ACHX}=__TH;
      const r=G.run=newRun();
      r.month=3; r.money=10000; r.night=1; r.nightIdx=9;
      ACHX.checkAchievements(r); r.cans=0;
      saveGame('shop',2);
      score('ji',1);
    }""")
    load()
    page.evaluate("""() => {
      const r=reloadRun();
      check(r.al.s.ji.st === 1 && r.stats.alPlay === 1 && r.cans === 30 && r.ach.al1,'first star plus its achievement');
      score('ji',1);
      check(reloadRun().cans === 30,'same star cannot award twice');
      score('ji',3);
      check(reloadRun().cans === 80,'two extra stars plus achievement');
      const s=street();
      check(s.pay.length === 1 && s.coins.length === 0,'immediate exit during coin animation');
    }""")
    load()
    page.evaluate("""() => {
      const {ALX, G, fsSave, MSX}=__TH;
      const r=reloadRun(), total=10000+ALX.alIncome(r);
      check(r.money===total && r.al.earn===total-10000,'payout before animation');
      street();
      check(r.money===total,'street income claimed once');
      score('tokyo',1,7);
      const t=reloadRun();
      check(t.stats.trip===1 && t.ach.tp1 && t.cans===120,'trip cans and achievement');
      check(t.fs.tokyo.fl===7, 'trip flowers stocked before cutscene');
      score('tokyo',1,96);
      const cap=reloadRun();
      check(cap.fs.tokyo.fl===99 && cap.cans===120, 'shelf capacity and repeat stars');
      cap.rt={n:1,lv:{'paris>tokyo':1},d:'n9',le:''}; cap.stats.rtN=1; fsSave(cap);
      const u=reloadRun();
      check(u.ach.rt1 && u.stats.rtN===1 && u.cans===140,'delivery achievement');
      for (const id of MSX.MS_IDS.slice(0,9)) u.al.s[id]={st:1,n:1};
      ALX.alSave(u);
      const before=u.cans;
      score(MSX.MS_IDS[9],1);
      const v=reloadRun();
      check(v.al.all && v.al.finalePending && v.ach.al10 && v.cans===before+15+160+200,'ten flags before film');
      ALX.alSave(v);
      check(reloadRun().cans===v.cans,'ten flags only once');
    }""")
    load()
    page.evaluate("""() => {
      const saved=reloadRun(), finale=street();
      check(finale.film?.k === 'all','finale resumed on street');
      finale.ending=()=>{};
      finale.update(1);
      window.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
      check(finale.film.t > 14, 'skip resumed finale');
      finale.update(7);
      const ended=reloadRun();
      check(!ended.al.finalePending && ended.cans===saved.cans && !street().film,'finish once');
      const {G,TW,ALX,saveGame,newRun,loadSave}=__TH, r=G.run=newRun();
      r.month=5; r.money=2000000; r.night=1; r.nightIdx=17;
      ALX.alOf(r).s.ji={st:1,n:1};
      ALX.tpOf(r).s.tokyo={st:1,n:1}; ALX.fsS(r,'tokyo').fl=24;
      const t=TW.townOf(r), B=TW.BRANCHES[0];
      t.seen=1; t.b[B.id]={lv:1,mg:null};
      saveGame('shop',2);
      const s=town(); s.update(1); s.update(.2);
      check(s.phase==='pay' && r.money>2000000 && loadSave().run.money===2000000,'no partial payout');
      const u=reloadRun(), again=town();
      for(let i=0;i<12;i++) again.update(1);
      const total=u.money, v=reloadRun();
      check(v.al.paid==='5-2' && v.town.paid===v.al.paid && v.money===total && v.al.earn===ALX.alIncome(v),'combined payout saved');
      check(v.fs.tokyo.fl===12, 'branch flowers sold once');
      const second=town(); for(let i=0;i<12;i++) second.update(1);
      check(v.money===total && v.fs.tokyo.fl===12,'town income and inventory not repeated');
      second.upgrade(B);
      const after=reloadRun();
      check(after.town.b[B.id].lv===2 && after.money===v.money && after.money<total,'purchase and balance saved together');
    }""")
    assert not errors, errors
    b.close()
print('花街、巡店、花路成就、分紅與分店升級存檔測試通過')

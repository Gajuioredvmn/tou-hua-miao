"""Exercise 100 months of sales and billing in an isolated offline game.

Run with python tools/test_century86.py dist/test.html after building the game.
The fixture supplies the night's flowers and a rent reserve, and advances past
dialogue and animations. The shop, settlement and persistence code are real.
"""
from pathlib import Path
from shutil import which
import sys

from playwright.sync_api import sync_playwright


GAME = (Path(sys.argv[1]) if len(sys.argv) > 1 else
        Path(__file__).resolve().parents[1] / 'index.html').resolve()
URL = 'http://century.test/tou-hua-miao/'
BATCH = r"""async ({start,count,cash}) => {
  const {G,UI,newRun,DayScene,setScene,Flow,Day84,loadSave,Vault81,Archive85,Safe83,RENT,Life86}=__TH;
  let month=start, checkpoints=0, sales=0, paid=0;
  const check=(ok,label)=>{if(!ok)throw Error('Month '+month+': '+label);};
  const raw=()=>localStorage.getItem('thm-save-v1');
  UI.closeModal();
  UI.fade=fn=>fn();
  UI.toast=UI.banner=()=>{};
  if(start===1){
    G.run=newRun();
    // A fixed cash reserve isolates repeat billing from the game's difficulty curve.
    G.run.money=cash;
  }else{
    const d=loadSave();
    check(d?.kind==='shop'&&d.n===1&&d.run.month===start&&d.run.money===cash,'restart');
    G.run=d.run;
  }

  function read(kind,n,m,rentCount,step){
    const d=loadSave(), file=Vault81.parse(raw(),true);
    for(const record of [d,file]){
      check(record?.kind===kind&&record.n===n&&record.run.month===m,'checkpoint '+kind+'/'+n);
      check(record.run.money===cash&&record.run.rentPaid.length===rentCount,'balance after read');
      check(record.run.rentPaid.every((v,i)=>v===RENT(i+1)),'rent history');
      if(kind==='day'){
        check(record.day84?.step===step&&Day84.valid(record.day84),'day step '+step);
        check(record.day84.sales===G.scene.daySales,'receipts');
      }
      if(record.run.life86!=null)check(Life86?.valid(record.run.life86),'invalid life86');
    }
    check(!Safe83.conflict&&!Vault81.rescue84,'save conflict or fallback');
    checkpoints++;
    return d;
  }

  function snapshot(step){
    check(Day84.save(G.scene),'save step '+step);
    return read('day',G.scene.n,month,month-1,step);
  }

  // Advance actual game generators, skipping the wait for text and walking animations.
  function advanceUntil(scene,done,label){
    for(let k=0;k<64;k++){
      if(done())return;
      check(!scene.runner.done,'premature exit '+label);
      scene.runner.advance();
    }
    throw Error('Stalled '+label+' in month '+month);
  }

  for(;month<start+count;month++){
    const r=G.run;
    check(r.month===month&&r.money===cash,'month opening');
    Object.assign(r,{night:1,nightIdx:(month-1)*4+1,
      stock:['orchid','rose','chrysanthemum'].map(t=>({t,fresh:1,owner:'public'}))});
    let s=new DayScene(2);
    setScene(s,undefined,true);
    Object.assign(s,{opened84:true,step84:79,orderCount84:1,delivered84:1,remaining84:5});
    s.startShop();
    s.bouquets=[{spec:{stems:['rose','rose','rose'],paper:'kraft',ribbon:'twine'},value:250,name:'紅玫瑰'}];
    snapshot(79);
    const buyer=()=>({shop:{carry:[s.stock.pop()],carryB:s.bouquets.pop()},goTo(){}});
    s.queue.push(buyer());
    const unpaid=snapshot(79);
    check(unpaid.run.stock.length===2&&unpaid.day84.unpaid.length===1&&
      unpaid.day84.bouquets.length===1&&!unpaid.day84.sales,'pending inventory');
    Flow.resume(unpaid);
    s=G.scene;
    check(s.stock.length===3&&s.bouquets.length===1&&!s.queue.length&&s.remaining84===5,'unpaid return');
    s.queue.push(buyer());
    s.checkoutFirst();
    const ticket=s.daySales;
    check(ticket>250&&G.run.money===cash+ticket,'checkout');
    cash+=ticket;
    const bought=snapshot(79);
    check(!bought.day84.unpaid.length&&!bought.day84.bouquets.length&&bought.run.stock.length===2,'paid inventory');
    Flow.resume(bought);
    s=G.scene;
    check(!s.queue.length&&!s.bouquets.length&&s.daySales===ticket&&s.stock.length===2,'checkout restored');
    advanceUntil(s,()=>s.step84>=80,'close');
    const total=s.daySales;
    check(total>ticket&&Math.abs(G.run.money-(cash+(total-ticket)))<1e-6&&!s.stock.length,'closing sale');
    cash=G.run.money;  // Check every persisted copy against the exact in-game balance.
    sales+=total;
    const closed=snapshot(s.step84);
    Flow.resume(closed);
    s=G.scene;
    check(s.daySales===total&&G.run.money===cash&&!s.stock.length,'closing sale replay');
    const replay=s.closeShop();
    for(let i=0;i<8;i++){
      if(replay.next().done)break;
      check(i!==7,'stalled closing');
    }
    check(s.daySales===total&&G.run.money===cash,'double clearance');
    snapshot(s.step84);

    G.run.night=4;
    G.run.nightIdx=month*4;
    s=new DayScene(5);
    setScene(s,undefined,true);
    s.opened84=true;
    const before=snapshot(0);
    Flow.resume(before);
    s=G.scene;
    const due=RENT(month);
    advanceUntil(s,()=>G.run.rentPaid.length===month,'rent');
    cash-=due;
    paid+=due;
    check(s.settling84&&G.run.money===cash&&G.run.debt===0,'rent');
    const settled=read('day',5,month,month,86);
    Flow.resume(settled);
    s=G.scene;
    advanceUntil(s,()=>G.run.month===month+1&&G.run.orders[1]?.length===1&&
      JSON.parse(raw()).kind==='shop','next month');
    const next=read('shop',1,month+1,month);
    check(next.run.orders[1]?.length===1&&next.run.night===0,'order for new month');
    G.run=next.run;
  }

  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('IndexedDB timeout')),10000);
    Archive85.pending.then(()=>{clearTimeout(timer);resolve();},reject);
  });
  const mirror=Safe83.inspect(Archive85.items.last);
  check(mirror?.kind==='shop'&&mirror.run.money===cash&&mirror.run.month===month,'IndexedDB mirror');
  return {cash,checkpoints,sales,paid};
}"""


def main():
    errors = []
    reserve = 100_000_000
    cash = reserve
    readings = sales = paid = 0
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
        ctx = browser.new_context(viewport={'width': 375, 'height': 690}, is_mobile=True,
                                  has_touch=True, service_workers='block')
        ctx.route('**/*', lambda route: route.fulfill(path=GAME) if route.request.url == URL
                  else route.abort())
        ctx.add_init_script("""const raf=window.requestAnimationFrame;
            window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
            localStorage.setItem('thm-mute','1');localStorage.setItem('thm-music','0');""")
        page = ctx.new_page()
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto(URL)
        for start in range(1, 101, 5):
            page.wait_for_function('window.__TH && __TH.UI.modalOpen')
            result = page.evaluate(BATCH, dict(start=start, count=5, cash=cash))
            cash = result['cash']
            readings += result['checkpoints']
            paid += result['paid']
            sales += result['sales']
            # Aggregate in a different order. Floating point sales can carry fractional NT$.
            assert abs(cash - (reserve + sales - paid)) < 1e-5, (start, result)
            assert not errors, errors
            # Full reload every five months, including after the final bill.
            page.reload()
        page.wait_for_function('window.__TH && __TH.UI.modalOpen')
        result = page.evaluate("""() => {
            const d=__TH.loadSave();
            return [d.kind,d.run.month,d.run.rentPaid.length,d.run.money,d.run.orders[1].length];
        }""")
        assert result == ['shop', 101, 100, cash, 1], result
        assert readings == 800 and sales > 0 and paid > 0, (readings, sales, paid)
        assert not errors, errors
        browser.close()
    print(f'100 paid months, {readings} checkpoints, 20 reloads, sales {sales}, rent {paid}, cash {cash}')


if __name__ == '__main__':
    main()

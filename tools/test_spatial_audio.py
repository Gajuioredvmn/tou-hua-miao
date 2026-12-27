"""Run python3 build.py, then python3 tools/test_spatial_audio.py (Playwright + Chromium)."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    page = browser.new_page()
    url = 'http://audio.test/'
    page.route('**/*', lambda route: route.fulfill(path=game) if route.request.url == url else route.abort())
    page.goto(url)
    page.wait_for_function('window.__TH')
    result = page.evaluate("""async () => {
      const {SFX, G, R3, GL3, CATV, CAT_SOUND, NightScene, Soundscape: mix} = window.__TH;
      const check = (ok, why) => { if (!ok) throw Error(why); };
      // 停下遊戲迴圈，直接量測離線混音的左右兩聲道。
      window.requestAnimationFrame = () => 0;
      window.__TH.PP.MUSIC.on = false;
      await new Promise(resolve => setTimeout(resolve, 60));
      G.paused = false;
      const scene = G.scene = {cat: {x: 0, y: 0}, map: {opaquePx: () => false}};
      const sample = async (x, y, fallback = 0, name = 'light', height) => {
        const ctx = SFX.ctx = new OfflineAudioContext(2, 24000, 48000);
        SFX.master = ctx.createGain(); SFX.master.connect(ctx.destination);
        if (fallback) ctx.createPanner = () => {throw Error('no HRTF')};
        if (fallback > 1) ctx.createStereoPanner = undefined;
        if (height !== undefined) SFX.at(name, {x,y}, height);
        else NightScene.prototype.sfxNear.call(scene, x, y, name);
        check(SFX.emitters.size === 1, 'one emitter per event');
        const [e] = SFX.emitters;
        const wave = await ctx.startRendering();
        const energy = i => wave.getChannelData(i).reduce((a, v) => a + v * v, 0);
        SFX.tickSpace();
        check(!SFX.emitters.size, 'finished emitter cleanup');
        return {l: energy(0), r: energy(1), model: e.pan?.panningModel, material:e.material, dy:e.pan?.positionY?.value, cutoff: e.filter.frequency.value};
      };
      const left = await sample(-36, 0), right = await sample(36, 0);
      check(left.model === 'HRTF' && left.l > 2 * left.r && right.r > 2 * right.l, 'HRTF left/right');
      const front = await sample(0, -36), rear = await sample(0, 36);
      check(front.cutoff > rear.cutoff, 'front/back');
      const far = await sample(-120, 0);
      check(far.l + far.r < (left.l + left.r) * 0.45, 'distance');
      scene.map.opaquePx = () => true;
      const wall = await sample(-36, 0);
      check(wall.cutoff < left.cutoff / 3, 'occlusion');
      scene.map.opaquePx = () => false;
      scene.cat.und = {k: 'truck'};
      const truck = await sample(-36, 0);
      check(truck.cutoff < left.cutoff / 6 && truck.l < left.l, 'muffled under the truck');
      scene.cat.und = null;
      const stereo = await sample(36, 0, 1), mono = await sample(36, 0, 2);
      check(stereo.r > stereo.l && mono.r === mono.l && mono.l > 0, 'fallback');
      check(mix.output === 'headphones', 'headphone default');
      mix.setOutput('speaker');
      const speaker = await sample(36, 0), phoneMono = await sample(36, 0, 2);
      check(!speaker.model && speaker.r > speaker.l && speaker.r/speaker.l < stereo.r/stereo.l, 'speaker stereo width');
      check(phoneMono.l === phoneMono.r && phoneMono.l > 0 && phoneMono.l !== mono.l, 'speaker EQ with mono fallback');
      mix.setOutput('headphones');
      // 實際王家門面，從相同距離聽穿牆、木門和玻璃的差別。
      const mock = scene.map;
      scene.map = G.maps.night;
      const facade = (tile, height = 1.02) => {
        scene.cat.x = (tile+.5)*12; scene.cat.y = 23.7*12;
        return sample(scene.cat.x, 21.74*12, 0, 'light', height);
      };
      const brick = await facade(1), pane = await facade(2), door = await facade(3);
      check(brick.material === 'wall' && pane.material === 'glass' && door.material === 'door', 'Wang house facade');
      check(brick.cutoff < door.cutoff && door.cutoff < pane.cutoff && brick.l < door.l && door.l < pane.l, 'material response');
      scene.cat.h = 2; scene.cat.top = true; scene.topAt = () => ({ h:2 });
      check((await facade(1, 2.1)).material === 'open', 'sound above roof');
      check((await facade(1, 0.2)).material === 'wall', 'roof still shields low sound');
      delete scene.topAt;
      scene.cat = { x:0, y:0 }; scene.map = mock;
      scene.zone = { isHome:true, vis:[[1.2,0,-1,1.4,1.1,1]] };
      check((await sample(36, 0)).material === 'furniture', 'furniture height');
      scene.cat.hop = 12; scene.cat.jump = {big: true};
      const leaping = await sample(36, 0);
      check(leaping.material === 'open' && Math.abs(right.dy - leaping.dy - 1.5) < 0.01, 'jump and elevation');
      scene.zone = null; scene.cat = { x:0, y:0 };
      R3.on = true; GL3.V = [-1, 0, 0, 0, 0, 1, 0, 0, 0];
      const reversed = await sample(36, 0);
      check(reversed.l > reversed.r, 'camera orientation');
      R3.on = false;
      const ctx = SFX.ctx = new OfflineAudioContext(2, 24000, 48000);
      SFX.master = ctx.createGain(); SFX.master.connect(ctx.destination);
      SFX.play('ui');
      check(!SFX.emitters.size, 'buttons stay centred');
      const source = {x: -36, y: 0};
      SFX.at('bark', source);
      const [e] = SFX.emitters;
      check(e.pan.positionX.value === -3, 'world coordinates');
      source.x = 36;
      SFX.place(e, false);
      await ctx.startRendering();
      check(e.pan.positionX.value > 2.9, 'moving source');
      SFX.tickSpace();
      const recording = SFX.ctx = new OfflineAudioContext(2, 48000, 48000);
      SFX.master = recording.createGain(); SFX.master.connect(recording.destination);
      const clip = Uint8Array.from(atob(CAT_SOUND.clips.o1), c => c.charCodeAt(0));
      CATV.buf.o1 = await recording.decodeAudioData(clip.buffer);
      SFX.at(() => CATV.play('o1'), source);
      const [voice] = SFX.emitters;
      check(voice.end > 0.1 && voice.pan.positionX.value === 3, 'recorded voice');
      SFX.muted = true;
      SFX.tickSpace();
      SFX.at('bark', source);
      check(!SFX.emitters.size, 'muted');
      SFX.muted = G.paused = false;
      scene.mode = 'play';
      const render = async (fn, seconds = 0.5) => {
        const ctx = SFX.ctx = new OfflineAudioContext(2, 48000 * seconds, 48000);
        SFX.master = ctx.createGain(); SFX.master.connect(ctx.destination);
        fn(ctx);
        const data = (await ctx.startRendering()).getChannelData(0);
        SFX.tickSpace();
        check(!SFX.emitters.size, 'soundscape cleanup');
        return (start = 0, end = seconds) => data.subarray(start * 48000, end * 48000).reduce((a, v) => a + v * v, 0);
      };
      // 使用短脈衝量測兩次反射，切換室內時確認沒有殘留。
      const pulse = ctx => {
        const src = ctx.createBufferSource();
        src.buffer = ctx.createBuffer(1, 32, 48000); src.buffer.getChannelData(0)[0] = 1;
        SFX.at(() => SFX.route(src, 0.02), source);
        src.start();
      };
      scene.kind = 'night';
      const outside = await render(pulse);
      scene.zone = {isHome: true};
      const inside = await render(pulse);
      check(outside(.045, .08) > outside(.099, .14) && outside(.099, .14) > 0 && inside(.045) === 0, 'alley echoes');
      scene.zone = null;
      mix.setLevel('ambient', 0);
      const silent = await render(pulse);
      const alert = await render(() => SFX.at('ex', source));
      const preview = await render(() => SFX.at('light', {x: 0, y: -1}, 0, true));
      check(!silent() && alert() && preview(), 'independent world, people and preview');
      mix.setLevel('people', 0); mix.setLevel('ambient', 1);
      check(!(await render(() => SFX.at('ex', source)))() && (await render(pulse))(), 'people only muted');
      mix.setLevel('people', 1);
      const old = window.__TH.PP.MUSIC; clearInterval(old.timer); old.on = true;
      const musicPulse = ctx => {
        const src = ctx.createBufferSource(); src.buffer = ctx.createBuffer(1, 32, 48000);
        src.buffer.getChannelData(0)[0] = 1; src.connect(mix.bus('music')); src.start();
      };
      mix.setLevel('music', 0.25);
      check(Math.abs((await render(musicPulse))() - 0.0625) < 1e-5, 'music level');
      old.on = false;
      check(!(await render(musicPulse))(), 'legacy music toggle');
      check(mix.surface({kind:'day', run:{store:{decor:1}}}, source) === 'wood', 'renovated shop');
      check(mix.surface({isHome:true, D:{id:'wang'}, room:()=>({id:'dine'})}, source) === 'tile', 'dining room');
      scene.map.at = () => '"';
      check(mix.surface(scene, source) === 'grass', 'lawn');
      scene.lin = {x: 37, y: 0, moving: true};
      const approach = await render(() => {
        mix.update(scene, .04);
        check(!SFX.emitters.size, 'no movement');
        scene.lin.x -= 9;
        mix.update(scene, .04);
        const events = [...SFX.emitters];
        check(events.length === 3 && events.every(e => e.source === scene.lin), 'steps, keys and breath follow the walker');
        scene.lin.x -= 0.5; mix.update(scene, .04);
        check(SFX.emitters.size === 3, 'cooldowns');
      }, 1.5);
      check(approach(.3, 1) > 0, 'breath tail');
      scene.lin = {x:26, y:0, moving:true};
      const close = await render(() => {
        mix.update(scene, .04); scene.lin.x -= 9; mix.update(scene, .04);
        const events = [...SFX.emitters];
        check(events.some(e=>e.height === 1.1) && events.some(e=>e.height === 0.04), 'close clothing and heel');
        check(events.every(e => e.channel === 'people'), 'all pedestrian sounds share people level');
      }, 1.5);
      check(close(.079, .16) > 0, 'close step details');
      scene.lin = {x:17, y:0, moving:false, peek:{ph:'kneel',t:.8}};
      await render(() => {
        mix.update(scene, .04);
        const [breath] = [...SFX.emitters].filter(e=>e.height===1.62);
        check(breath && breath.pan.positionY.value < 0.2, 'stationary searcher breath close to ground');
        scene.lin.peek = {ph:'up',t:.4}; SFX.place(breath, true);
        check(breath.pan.positionY.value > 1.2, 'breath rises when standing');
      }, 1.5);
      delete scene.lin;
      scene.wang = {wins:[[2,21]],wi:0,state:'pre'};
      scene.map = G.maps.night; scene.cat = {x:30, y:23.7*12};
      await render(() => {
        mix.update(scene, .04); mix.update(scene, .04);
        const [curtain] = SFX.emitters;
        check(SFX.emitters.size === 1 && curtain.material === 'glass', 'single window rustle behind the glass');
      });
      delete scene.wang; scene.map = mock; scene.cat = {x:0, y:0};
      scene.weather81 = {id: 'storm', strike: 1, flash: 1};
      const thunder = await render(() => {
        G.paused = true; mix.update(scene, .04); G.paused = false;
        check(!SFX.emitters.size, 'paused');
        mix.update(scene, .04); mix.update(scene, .04);
        check(SFX.emitters.size === 2, 'one weather bed and one thunder per strike');
      }, 4);
      check(thunder(2.3, 2.8) > 0, 'rolling thunder');
      mix.setLevel('ambient', -1); mix.setLevel('people', 2);
      // 暫停可試聽，真實的遊戲音效仍維持靜音。
      __TH.Prefs81.open(() => {});
      const card = __TH.UI.cardEl;
      await render(() => {
        card.querySelector('[data-preview="頭頂"]').click();
        const [above] = SFX.emitters;
        check(above?.preview && above.pan.positionY.value === 2 && G.paused, 'vertical preview while paused');
        card.querySelector('[data-output="speaker"]').click();
        check(!SFX.emitters.size && card.querySelector('[data-output="speaker"]').ariaPressed === 'true', 'switch output in settings');
        card.querySelector('[data-preview="左前方"]').click();
        const [leftPhone] = SFX.emitters;
        check(leftPhone.speaker && leftPhone.pan.pan.value < 0, 'speaker preview');
      }, 1);
      return {glass: pane.cutoff, door:door.cutoff, brick:brick.cutoff, alley: outside(.045), truck: truck.cutoff, breath: approach(.3, 1), thunder: thunder(2.3, 2.8)};
    }""")
    page.reload()
    page.wait_for_function('window.__TH')
    assert page.evaluate('window.__TH.Soundscape.levels') == {'music': 0.25, 'ambient': 0, 'people': 1}
    assert page.evaluate('window.__TH.Soundscape.output') == 'speaker'
    browser.close()
print('方位音效測試通過', result)

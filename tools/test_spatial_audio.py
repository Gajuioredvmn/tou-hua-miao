"""Run python3 build.py, then python3 tools/test_spatial_audio.py (Playwright + Chromium)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    page = browser.new_page()
    url = 'http://audio.test/'
    page.route('**/*', lambda route: route.fulfill(path=game) if route.request.url == url else route.abort())
    page.goto(url)
    page.wait_for_function('window.__TH')
    result = page.evaluate("""async () => {
      const {SFX, G, R3, GL3, CATV, CAT_SOUND, NightScene} = window.__TH;
      const check = (ok, why) => { if (!ok) throw Error(why); };
      // 停下遊戲迴圈，直接量測離線混音的左右兩聲道。
      window.requestAnimationFrame = () => 0;
      window.__TH.PP.MUSIC.on = false;
      await new Promise(resolve => setTimeout(resolve, 60));
      const scene = G.scene = {cat: {x: 0, y: 0}, map: {opaquePx: () => false}};
      const sample = async (x, y, fallback = 0, name = 'light') => {
        const ctx = SFX.ctx = new OfflineAudioContext(2, 24000, 48000);
        SFX.master = ctx.createGain(); SFX.master.connect(ctx.destination);
        if (fallback) ctx.createPanner = () => {throw Error('no HRTF')};
        if (fallback > 1) ctx.createStereoPanner = undefined;
        NightScene.prototype.sfxNear.call(scene, x, y, name);
        check(SFX.emitters.size === 1, 'one emitter per event');
        const [e] = SFX.emitters;
        const wave = await ctx.startRendering();
        const energy = i => wave.getChannelData(i).reduce((a, v) => a + v * v, 0);
        SFX.tickSpace();
        check(!SFX.emitters.size, 'finished emitter cleanup');
        return {l: energy(0), r: energy(1), model: e.pan?.panningModel, cutoff: e.filter.frequency.value};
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
      const stereo = await sample(36, 0, 1), mono = await sample(36, 0, 2);
      check(stereo.r > stereo.l && mono.r === mono.l && mono.l > 0, 'fallback');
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
      return {left, right, front, rear, far, stereo, mono};
    }""")
    browser.close()
print('方位音效測試通過', result)

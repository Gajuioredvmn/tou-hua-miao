import os, sys, json, hashlib, base64
from pathlib import Path
ROOT = os.path.dirname(os.path.abspath(__file__))
order = ['sprites.js','world.js','engine.js','vec.js','cat.js','catrig.js','catpose.js','cateat.js','catgear.js','gl.js','paint.js','modeldata.js','propsdata.js','integrity87.js','bundles83.js','models.js','stage.js','r3.js','toon.js','emote.js','manrig.js','gear.js','props.js','shopdeco.js','flowers2.js','flowers3.js','flowers4.js','art.js','data.js','actors.js','night.js','partner.js','nightplus.js','day.js','ui.js','bouquet.js','bqui.js','progress.js','garden.js','catskills.js','shopexp.js','events.js','gang.js','nightmarket.js','story.js','roofway.js','clients.js','shopwin.js','items.js','achieve.js','newskills.js','rare.js','outfit.js','comic.js','cutegame.js','cutemoves.js','greenery.js','scene3d.js','zones.js','breed.js','rival.js','seasons.js','expedition.js','rep.js','skilltree.js','heist.js','obstacles.js','duel.js','jianghu.js','moon.js','town.js','expo.js','worldmap.js','people.js','manact.js','catlive.js','instinct.js','catcute.js','catfine.js','cutecast.js','catsound.js','catvoice.js','cutestage.js','cutepaint.js','cuteshow.js','cuteplay.js','cutedemo.js','opening.js','film.js','townsky.js','folkfilm.js','folkscript.js','cutecaught.js','staredown.js','nabbed.js','charsdata.js','char3d.js','man3d.js','cat3d.js','gear3d.js','use3d.js','dog3d.js','close3d.js','music.js','bodies.js','catview.js','under.js','giants.js','home.js','homewang.js','homepets.js','home3d.js','homewangart.js','homelin.js','homelinart.js', 'homebo.js', 'homeboart.js', 'homeout.js','homeskillart.js','homeskill.js','homefloor.js','homemansion.js','homemansionart.js','homeduo.js','homeduo2.js','homephoto.js','homerival.js','homerivaltug.js','homerivalui.js','homerival2.js','homerival3.js','homerival4.js','homerival5.js','homerival6.js','masters.js','staff.js','staffjobs1.js','staffjobs2.js','mshop.js','ms_ji.js','ms_jiart.js','ms_rose.js','ms_kui.js','ms_liu.js','ms_gui.js','ms_kevin.js','ms_bai.js','ms_lin.js','ms_linart.js','ms_peony.js','ms_peonyart.js','ms_saint.js','ms_saintart.js','ms_party.js','al_core.js','al_ji.js','al_rose.js','al_kui.js','al_liu.js','al_gui.js','al_kevin.js','al_bai.js', 'al_lin.js', 'al_peony.js', 'al_saint.js','al_street.js','trip.js','tr_tokyo.js','tr_paris.js','tr_ams.js','tr_ny.js','tr_dubai.js','branch.js','br_tokyo.js', 'br_paris.js', 'br_ams.js', 'br_ny.js', 'br_dubai.js','route.js','rt_sky.js','fs_ev.js','trend.js','swap.js','gala.js','gala2.js','boss.js','boss2.js','packall.js','mswall.js','soundscape.js','settings.js','keepsake.js','nightwalk.js','layout.js','bond82.js','scenery82.js','journey82.js','photo82.js','decor82.js','secrets82.js','safe83.js','season83.js','lounge83.js','life83.js','air83.js','access83.js','paws84.js','air84.js','checkpoint84.js','world84.js','archive85.js','cloud85.js','courtyard85.js','ambient85.js','neighborhood85.js','motion86.js','atmosphere86.js','life86.js','progress86.js','atlas86.js','recovery87.js','main.js']
js = '\n'.join(open(os.path.join(ROOT,'src',f),encoding='utf-8').read() for f in order)
head = open(os.path.join(ROOT,'src','head.html'),encoding='utf-8').read()
head = head.replace('</style>',''.join(Path(ROOT,'src',k).read_text(encoding='utf-8') for k in ('journal83.css','access83.css','update84.css','living85.css','neighborhood85.css','life86.css','atlas86.css','recovery87.css'))+'\n</style>')
page = head + "\n<script>\n(function () {\n'use strict';\n" + js + "\n})();\n</script>\n"
os.makedirs(os.path.join(ROOT,'dist'), exist_ok=True)
open(os.path.join(ROOT,'dist','touhuamiao.html'),'w',encoding='utf-8').write(page)
# 本機測試用：補上發布時才會加的外框
test = ('<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
        '<style>:root{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style>'
        '</head><body>' + page + '</body></html>')
open(os.path.join(ROOT,'dist','test.html'),'w',encoding='utf-8').write(test)
open(os.path.join(ROOT,'dist','game.js'),'w',encoding='utf-8').write("(function () {\n'use strict';\n" + js + "\n})();\n")
print('built', len(page), 'bytes')

# 需要更新 GitHub Pages 入口時，沿用原本外框和遊戲版面。
if '--index' in sys.argv:
    wrapper = '<!doctype html>\n<html lang="zh-Hant">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<style>:root{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0}[hidden]{display:none!important}</style>\n</head>\n<body>\n'
    Path(ROOT,'dist','offline.html').write_text(wrapper+page+'\n</body>\n</html>\n',encoding='utf-8')
    # 先寫入帶有內容版本的道具包，再更新網站。測試與離線頁保留所有內容。
    props=Path(ROOT,'src','propsdata.js').read_text(encoding='utf-8')
    read=json.JSONDecoder().raw_decode
    data=read(props.split('MODEL_DATA, ',1)[1])[0]
    rooms=read(props.split('const PROP_HOME = ',1)[1])[0]
    packs={room:[] for room in rooms}
    folder=Path(ROOT,'assets','props')
    folder.mkdir(parents=True,exist_ok=True)
    # 以共同使用的場景集合分組，跨場景共用的道具只下載一次。
    groups={}
    def checksum(data):
        return base64.b64encode(hashlib.sha256(data).digest()).decode('ascii')
    hashes={}
    for k in list(data):
        where=tuple(room for room,names in rooms.items() if k in names)
        if where: groups.setdefault(where,{})[k]=data.pop(k)
    for rooms_using,items in groups.items():
        payload='window.installProps83('+json.dumps(items,separators=(',',':'))+');\n'
        path=folder/(hashlib.sha256(payload.encode()).hexdigest()[:16]+'.js')
        path.write_bytes(payload.encode())
        hashes[path.relative_to(ROOT).as_posix()]=checksum(payload.encode())
        for room in rooms_using: packs[room].append([path.relative_to(ROOT).as_posix(),list(items)])
    startup='Object.assign(MODEL_DATA,'+json.dumps(data)+');\n'+props[props.index('const PROP_S ='): ]+'\nconst PROP_PACKS83='+json.dumps(packs)+';'
    manifest='const HASH87='+json.dumps(hashes,separators=(',',':'))+';\n'
    page=page.replace(props,manifest+startup,1)
    print('Web entry',len(page.encode()),'bytes with',len(groups),'on-demand packs')
    worker = manifest+''.join(Path(ROOT,'src',name).read_text(encoding='utf-8') for name in ('integrity87.js','cache84.js'))
    version = hashlib.sha256((wrapper+page+worker).encode()).hexdigest()[:16]
    page = page.replace('const PROP_PACKS83=', 'const THM_BUILD85="'+version+'";const PROP_PACKS83=',1)
    entry=(wrapper+page+'\n</body>\n</html>\n').encode()
    Path(ROOT,'index.html').write_bytes(entry)
    worker=worker.replace('VERSION84',version).replace('ENTRYHASH87',checksum(entry))
    Path(ROOT,'sw84.js').write_text(worker,encoding='utf-8')

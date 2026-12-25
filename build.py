import os, re
ROOT = os.path.dirname(os.path.abspath(__file__))
order = ['sprites.js','world.js','engine.js','vec.js','cat.js','catrig.js','catpose.js','cateat.js','catgear.js','gl.js','paint.js','modeldata.js','propsdata.js','models.js','stage.js','r3.js','toon.js','emote.js','manrig.js','gear.js','props.js','shopdeco.js','flowers2.js','flowers3.js','flowers4.js','art.js','data.js','actors.js','night.js','partner.js','nightplus.js','day.js','ui.js','bouquet.js','bqui.js','progress.js','garden.js','catskills.js','shopexp.js','events.js','gang.js','nightmarket.js','story.js','roofway.js','clients.js','shopwin.js','items.js','achieve.js','newskills.js','rare.js','outfit.js','comic.js','cutegame.js','cutemoves.js','scene3d.js','zones.js','breed.js','rival.js','seasons.js','expedition.js','rep.js','skilltree.js','heist.js','obstacles.js','duel.js','jianghu.js','moon.js','town.js','expo.js','worldmap.js','people.js','manact.js','catlive.js','catcute.js','catfine.js','cutecast.js','catsound.js','catvoice.js','cutestage.js','cutepaint.js','cuteshow.js','cuteplay.js','cutedemo.js','opening.js','film.js','townsky.js','folkfilm.js','folkscript.js','cutecaught.js','staredown.js','nabbed.js','charsdata.js','char3d.js','man3d.js','cat3d.js','gear3d.js','use3d.js','dog3d.js','close3d.js','music.js','bodies.js','catview.js','under.js','giants.js','home.js','homewang.js','homepets.js','home3d.js','homewangart.js','homelin.js','homelinart.js', 'homebo.js', 'homeboart.js', 'homeout.js','homeskillart.js','homeskill.js','homefloor.js','homemansion.js','homemansionart.js','homeduo.js','homeduo2.js','homephoto.js','homerival.js','homerivaltug.js','homerivalui.js','homerival2.js','homerival3.js','homerival4.js','homerival5.js','homerival6.js','masters.js','staff.js','staffjobs1.js','staffjobs2.js','mshop.js','ms_ji.js','ms_jiart.js','ms_rose.js','ms_kui.js','ms_liu.js','ms_gui.js','ms_kevin.js','ms_bai.js','ms_lin.js','ms_linart.js','ms_peony.js','ms_peonyart.js','ms_saint.js','ms_saintart.js','ms_party.js','al_core.js','al_ji.js','al_rose.js','al_kui.js','al_liu.js','al_street.js','mswall.js','main.js']
js = '\n'.join(open(os.path.join(ROOT,'src',f),encoding='utf-8').read() for f in order)
head = open(os.path.join(ROOT,'src','head.html'),encoding='utf-8').read()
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

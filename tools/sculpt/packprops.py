# 把烤好的道具包成 src/propsdata.js
import json
KEYS='truck truckw teatable stool hatch sofa ctable tvcab tv flamp shoecab plant dtable bowls stobox dchair counter fridge cupboard bed quilt quiltb nstand dresser vstool wardrobe toybench bear bunny desk monitor2 gchair lbed lquilt lquiltb lsofa lctable island bstool lcounter lfridge sideb robot rdock dogbed monstera bookcase triplamp foodbin carton rattan altar basen orchidst orchidpt radiocab efan gauze tansu trunk bobed chabu sidet bbench domeped plinth console jar dumbw ydesk scope ybed yquilt yquiltb ynight toyb tent tallbook pdesk mchair globe globeb firepl mside ltable hbchair gstair gclock chand piano pbench settee throwb armour mondesk mstool kcount stove icebox wtable sstair winch basket chutep wrack barrel wcrate'.split()
from squeeze import sq
A=lambda a,b: KEYS[KEYS.index(a):KEYS.index(b)+1]
HOME={'wang': A('sofa','bunny'), 'lin': A('desk','carton')+['shoecab','nstand'], 'bo': A('rattan','bbench')+['shoecab'], 'mansion': A('domeped','wcrate')+['plant']}   # 哪一家用哪些家具：進去的時候才解壓縮，離開換別家就丟掉
# 十位高手的花店（homeprops5.py 以後）
S5={'s_ji':'jtable jpole jroof jfish jboard jcrate jreel jcool','s_rose':'rcage rbase rbuck rgram rthorn rrack','s_kui':'kring ktable karch krack ktree','s_liu':'qbench qrack qbasin qstep qjar','s_gui':'gsieve gheap gtree gsteam gjars','s_kevin':'vconv vgate vkiosk vlabel vagv vshelf vcase','s_bai':'wped wsand wsofa wtrol wshelf','s_lin':'orock ostep oturt opad olotus olant obench obell opipe ohang obask ojar','s_peony':'pvan pmir pmirc pped ppouf pscr pvase pbox pform','s_saint':'stree sstump shut sfeast'}
EX={'s_rose':['mchair','mside','wtable'],'s_kui':['desk','monitor2','carton'],'s_liu':['gclock','tansu','mstool','bbench','wcrate'],'s_gui':['efan','rattan','basket','wtable','wcrate'],'s_kevin':['monitor2','desk','jcool'],'s_bai':['mstool'],'s_lin':['mstool','sidet'],'s_peony':['mstool','settee','mside'],'s_saint':['carton']}   # 借別家的家具
for k,v in S5.items(): KEYS+=v.split(); HOME[k]=v.split()+EX.get(k,[])
HOME['street']='aji arose akui aliu agui akevin abai alin apeony asaint asign'.split(); KEYS+=HOME['street']   # 花街（homeprops8.py）
HOME['s_tokyo']='ttaxi tmaneki tstall tkasa tvend tsig'.split(); KEYS+=HOME['s_tokyo']   # 世界巡店（homeprops9.py）
HOME['s_ams']='nmill nclog nbike'.split(); KEYS+=HOME['s_ams']   # 世界巡店 荷蘭（homeprops10.py）
HOME['s_b_tokyo']='bneko bpaw btorii bsaku bbrid tmaneki'.split(); KEYS+=[k for k in HOME['s_b_tokyo'] if k not in KEYS]   # 海外分店 東京（homeprops11.py）
HOME['s_b_paris']='phorse pstat'.split(); HOME['s_b_ams']='nmill nclog'.split(); KEYS+=[k for k in HOME['s_b_paris']+HOME['s_b_ams'] if k not in KEYS]   # 海外分店 巴黎、荷蘭（homeprops12.py）
HOME['s_b_ny']='nlib piano ttaxi'.split(); HOME['s_dubai']='dcam dcleg dpalm'.split(); HOME['s_b_dubai']='dcam dcleg dpalm'.split(); KEYS+=[k for k in ['nlib','dcam','dcleg','dpalm'] if k not in KEYS]   # 紐約、杜拜（homeprops13.py）
HOME['s_sky']='rgull rgoose rwing rwhale'.split(); KEYS+=HOME['s_sky']   # 貓咪花路（homeprops14.py）
for k in ('tokyo','paris','ams','ny','dubai'): HOME['s_b_'+k]=HOME['s_b_'+k]+['rwing']
HOME['s_ga_ams']='bneko rwhale nlib'.split(); HOME['s_ga_paris']=[]; HOME['s_ga_ny']=['nlib']   # 世界大活動
HOME['s_bx']=[]; HOME['s_bz']='bneko bpaw rwing rgull'.split()   # 不謝花集團
out={}; sc={}
for k in KEYS:
    d=json.load(open('/home/claude/props/%s.json'%k)); sc[k]=round(d['s'],4); out[k]=sq(d)
js='// ================= 自己用基本形捏的道具（tools/sculpt/homeprops*.py 做的，packprops.py 打包）=================\nObject.assign(MODEL_DATA, '+json.dumps(out,separators=(',',':'))+');\nconst PROP_S = '+json.dumps(sc)+';   // 原尺寸（1＝一格）\nconst PROP_HOME = '+json.dumps(HOME)+';   // 每一家要用的家具\n'
open('/home/claude/touhua-repo/src/propsdata.js','w').write(js); print(len(js)//1024,'KB'); print({k:len(json.dumps(v))//1024 for k,v in out.items()})

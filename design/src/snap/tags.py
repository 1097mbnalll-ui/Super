import json,sys
sys.path.insert(0,'../gp/tools/daily');import update
W=dict(tide='x8700216242943',rice='x8906001090021',flour='x6287019400234',flour2='x6287017150377',pasta='x6287043030681',oil='x6291003304293',clx='x6281065519124',fairy='x8001090609144',tom='x8033844983453',catch='x6281804002498',lays='x6281036113108',lays2='x6281036113207',dor='x6281036560209',abc='x6281039825213',pepsi='x12000057342',coke='x5449000276308',kdd='x6271002205159',rab='x6281026105069',ulk='x6281100353409',kln='x6281002507559',v_tomato='v_tomato',v_banana='v_banana',v_lettuce='v_lettuce',v_cucumber='v_cucumber',v_lemon='v_lemon')
P={p['id']:p for p in json.load(open('../gp/data.json'))['products']};X={str(c):pr for c,n,u,q,pr in update.read_rows('../daily1223.xlsx')}
T={}
for n,i in W.items():
    p=P[i];c=X.get(str(p.get('bc') or i[1:]));T[n]=[p['name'],f"{p['price']:g}"];print(n,p['name'],p.get('unit'),p['price'],'كاشير',c,'' if c is None or abs(c-p['price'])<.01 else '<<<<',p.get('old') or '')
json.dump(T,open('tags.json','w'),ensure_ascii=False)
R=open('tex.html').read().split("const R='")[1].split("';")[0]
h='<!doctype html><meta charset=utf-8><link rel=stylesheet href=fonts.css><style>*{box-sizing:border-box;margin:0}body{font-family:"IBM Plex Sans Arabic";direction:rtl;width:900px}.t{width:340px;height:170px;background:#fffdf7;border-bottom:16px solid #e2701c;display:grid;place-content:center;text-align:center;color:#0d4f41;overflow:hidden}.t b{font:800 92px/1 Alexandria;display:flex;gap:14px;align-items:center;justify-content:center;direction:rtl}.t svg{width:50px;height:58px}#p{width:480px;height:960px;background:#fbf7f0;position:relative;text-align:center;color:#0d4f41}#p>*{position:absolute}#p .t{left:127px;width:227px;height:114px;border-bottom-width:11px;border-radius:10px;box-shadow:0 0 0 5px #e2701c}#p .t b{font-size:62px;gap:9px}#p .t svg{width:34px;height:40px}</style>'
def tag(n):return f'<div class=t id="t-{n}"><b>{T[n][1]} {R}</b></div>'
h+=''.join(tag(n) for n in T)
h+=f'''<div id=p><img src=emblem.svg style="width:62px;right:112px;top:92px"><div style="right:186px;top:98px;font:800 36px/1.4 Alexandria">متاجر أحد</div>
<img src="a/tide.png" style="height:386px;left:50%;transform:translateX(-50%);top:TOPpx"><div class=t style="top:TAGpx"><b>{T['tide'][1]} {R}</b></div>
<div style="left:0;right:0;top:752px;font-size:32px;font-weight:700">تايد 2.5 كيلو</div><div style="left:40px;right:40px;top:822px;height:84px;border-radius:26px;background:#e2701c;color:#fff;font-size:34px;font-weight:700;display:grid;place-items:center">أضف للسلة</div></div>'''
open('tags.html','w').write(h.replace('TOP','212').replace('TAG','618'))

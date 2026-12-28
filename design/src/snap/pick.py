import json,sys,os
sys.path.insert(0,'gp/tools/daily');import update
from PIL import Image,ImageDraw
d=json.load(open('gp/data.json'));P=d['products'];X={}
for c,n,u,q,pr in update.read_rows('daily1223.xlsx'):X[c]=pr
hi=[];lo=0;n=0
for p in P:
    f=X.get(str(p.get('bc') or p['id'][1:]))
    if not f or p.get('packs'):continue
    n+=1
    if p['price']>f+.001:hi.append((p['name'],p.get('unit'),p['price'],f,p['id']))
    elif p['price']<f-.001:lo+=1
print('compared',n,'higher',len(hi),'lower',lo);print(*hi[:25],sep='\n')
for c in('veg','bakery','roast'):
    L=[p for p in P if p.get('cat')==c];print(c,len(L),'available',sum(p.get('stock')!=False and p['price']>0 for p in L),'soon',sum(bool(p.get('soon')) for p in L),[(p['name'],p['price']) for p in L if p['price']>0][:18])
C=[]
def pick(ws,k,cat):
    r=[p for p in P if p.get('cat')==cat and any(w in p['name'] for w in ws) and p.get('stock')!=False and os.path.exists('gp/pc/%s.webp'%p['id'])];r.sort(key=lambda p:-(p.get('rk') or 0));C.extend(r[:k])
pick(['أرز'],6,'grains');pick(['دقيق'],4,'grains');pick(['زيت'],4,'pantry');pick(['مكرونة','تونة'],5,'pantry');pick(['فيري','تايد','كلوركس','فلاش','داوني'],8,'clean');pick(['حليب'],5,'dairy');pick(['بيض'],2,'dairy');pick(['شاي'],4,'tea');pick(['شوكولاتة','كيت','جالكسي','سنيكرز'],7,'sweets');pick(['بسكويت','أوريو'],6,'biscuits');pick(['عصير'],6,'juice');pick(['ليز','بطاطس'],5,'snacks')
S=Image.new('RGB',(11*200,6*225),'#789');D=ImageDraw.Draw(S)
for k,p in enumerate(C[:66]):
    m=Image.open('gp/pc/%s.webp'%p['id']).convert('RGBA');m.thumbnail((190,200));S.paste(m,(k%11*200+4,k//11*225+18),m);D.text((k%11*200+4,k//11*225+3),str(k));print(k,p['id'],p['name'],end=' · ')
S.save('five/prod.png')
V=[f for f in sorted(os.listdir('gp/p')) if f.startswith('v_')];print('\n',V[:40])

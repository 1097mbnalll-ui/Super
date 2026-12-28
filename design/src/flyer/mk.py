import re,segno,io,urllib.request,os
E=re.sub(r'<\?xml.*?\?>','',open('../emblem.svg').read())
g=re.search(r'<svg[^>]*>(.*)</svg>',E,re.S).group(1)
g=g.replace('#e28d3e','#E67A22').replace('#48a08d','#43A588')
vb='140 180 1740 1680'
def emb(cls): return f'<svg class="{cls}" viewBox="{vb}">{g}</svg>'
def qr(u):
    b=io.BytesIO();segno.make(u,error='m',micro=False).save(b,kind='svg',border=0,dark='#12211d',xmldecl=False,svgns=True,omitsize=True);return b.getvalue().decode()
css=open('f.css').read()
d=re.search(r'"(M750.*?Z)"',open('sar.txt').read()).group(1)
SAR=f'<svg class="sar" viewBox="40 0 1144 1270"><path d="{d}"/></svg>'
H=f'''<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>عرض خاص · متاجر أحد</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&display=block"><style>{css}</style><body class="@@">
<svg class="top" viewBox="0 0 908 250" preserveAspectRatio="none"><path class="ln" d="M-10 162Q454 326 918 162"/><path class="hd" d="M0 0H908V150Q454 308 0 150Z"/></svg>
<div class="ttl"><h1>عرض خاص</h1><p>PROMOTION</p></div>
<div class="bx q"><svg class="bs" viewBox="0 0 268 118"><rect class="f1" width="268" height="118" rx="22"/><path class="f2" d="M184 4H246A18 18 0 0 1 264 22V96A18 18 0 0 1 246 114H184Z"/><path class="f3" d="M184 4H22A18 18 0 0 0 4 22V96A18 18 0 0 0 22 114H184Z"/></svg><b>العدد</b><i></i></div><div class="bx p"><svg class="bs" viewBox="0 0 268 118"><rect class="f1" width="268" height="118" rx="22"/><path class="f2" d="M184 4H246A18 18 0 0 1 264 22V96A18 18 0 0 1 246 114H184Z"/><path class="f3" d="M184 4H22A18 18 0 0 0 4 22V96A18 18 0 0 0 22 114H184Z"/></svg><b>السعر</b><i>{SAR}</i></div>
<footer>
<div class="g"><div class="qr">{qr('https://apps.apple.com/sa/app/id6833559955')}</div><div class="t"><small>حمّل التطبيق</small><b>تطبيقنا متاجر أحد</b><span>وفّر أكثر، تسوّق أذكى</span></div></div>
<div class="g"><div class="qr">{qr('https://wa.me/966554796032')}</div><div class="t"><small>واتساب</small><b>خدمة سريعة لين بابك</b><span>سعر مناسب وجودة مضمونة</span></div></div>
<div class="lg">{emb('em')}<div><b>متاجر أحد</b><span dir="ltr">MATAJER OHOD</span></div></div>
</footer></body></html>'''
for k in 'abc': open(f'{k}.html','w').write(H.replace('@@',k))

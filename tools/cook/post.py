# يقص الصورة ويحط الظل ويحفظ ban/cook-<id>.webp: python3 tools/cook/post.py kabsa burger ... (من مجلد صور render.py)
from PIL import Image,ImageFilter,ImageEnhance,ImageChops
import sys,os
for k in sys.argv[1:]:
    m=Image.open(k+'.png').convert('RGBA');a=m.split()[3];b=a.getbbox();m=m.crop(b)
    c=ImageEnhance.Contrast(ImageEnhance.Color(m.convert('RGB')).enhance(1.28)).enhance(1.05);a=m.split()[3];c.putalpha(a)
    W=720;s=(W-64)/c.width
    if c.height*s>520:s=520/c.height
    c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS);H=c.height+64;o=Image.new('RGBA',(W,H),(0,0,0,0));x=(W-c.width)//2
    # ظل ناعم تحت الصحن: من شكله نفسه، مضغوط لتحت
    sh=Image.new('L',(W,H),0);al=c.split()[3];hh=int(c.height*.62);sh.paste(al.resize((c.width,hh)),(x,c.height-hh+26));sh=sh.filter(ImageFilter.GaussianBlur(15)).point(lambda v:int(v*.34))
    d=Image.new('RGBA',(W,H),(60,34,10,0));d.putalpha(sh);o=Image.alpha_composite(o,d);t=Image.new('RGBA',(W,H),(0,0,0,0));t.paste(c,(x,12));o=Image.alpha_composite(o,t)
    o.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../ban',f'cook-{k}.webp'),quality=84,method=6);print(k,o.size)

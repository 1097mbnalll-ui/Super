import os
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from scipy import ndimage as nd
G='../gp/'
def save(m,n):
    m=m.crop(m.getchannel('A').point(lambda v:255*(v>12)).getbbox());k=max(1,900/max(m.size));m=m.resize((int(m.width*k),int(m.height*k)),Image.LANCZOS)
    r,g,b,a=m.split();c=Image.merge('RGB',(r,g,b)).filter(ImageFilter.UnsharpMask(3,70,2));m=Image.merge('RGBA',(*c.split(),a));m.save('a/%s.png'%n);return m.size
PC=dict(yog='x6281007040655',cream='x6281007031196',cheese='x6281007042765',choc='x6281039172119',kiri='x3073780767897',pepsi='x12000057342',coke='x5449000276308',rab='x6281026105069',rabbox='x6281026165100',sun='x6281012046086',kdd='x6271002205159',lays='x6281036113108',abc='x6281039825213',lays2='x6281036113207',dor='x6281036560209',mm='x5000159471725',oil='x6291003304293',tom='x8033844983453',catch='x6281804002498',kln='x6281002507559',tide='x8700216242943',ice='x6281100390534')
for n,i in PC.items():save(Image.open(G+'pc/%s.webp'%i).convert('RGBA'),n)
for v in 'banana lettuce cucumber lemon mint carrot pepper_green orange tomato apple onion_red pomegranate mango grapes_green parsley'.split():
    for q in(G+'pc/v_%s.webp'%v,G+'p/v_%s.webp'%v):
        if os.path.exists(q):save(Image.open(q).convert('RGBA'),'v_'+v);break
W=dict(rice='x8906001090021',rice2='x6281100200475',flour='x6287019400234',flour2='x6287017150377',pasta='x6287043030681',nut='x8000500359358',ulk='x6281100353409',snk='x6221134012880',bue='x80052760',clx='x6281065519124',fairy='x8001090609144',milk='x6281057010011',oreo='x7622201765286',eggs='x6287038430045',samoli='b_samoli',bread='b_khubz_white',bur='b_khubz_bur',maa='b_maamoul_wg')
import json
IMG={p['id']:p.get('img') for p in json.load(open(G+'data.json'))['products']}
for n,i in W.items():
    f=next(q for q in(G+'p/%s-std.webp'%i,G+str(IMG.get(i)),G+'pc/%s.webp'%i) if os.path.isfile(q))
    m=Image.open(f).convert('RGBA');A=np.asarray(m).astype(int)
    if A[...,3].min()>200:
        w=(A[...,:3].min(2)>236)&(np.ptp(A[...,:3],axis=2)<14);L,_=nd.label(w);E=set(np.r_[L[0],L[-1],L[:,0],L[:,-1]])-{0}
        bg=np.isin(L,list(E));fg=nd.binary_opening(nd.binary_fill_holes(~bg),iterations=2);L,k=nd.label(fg);s=nd.sum(fg,L,range(1,k+1));fg=nd.binary_erosion(np.isin(L,[j+1 for j in range(k) if s[j]>max(s)*.2]))
        a=nd.gaussian_filter(fg.astype(float),.7)*255;A[...,3]=a;m=Image.fromarray(A.astype('uint8'),'RGBA')
    print(n,f.split('/')[-1],m.size,save(m,n))
L=sorted(os.listdir('a'));S=Image.new('RGB',(11*170,-(-len(L)//11)*185),'#2b6b5a');D=ImageDraw.Draw(S)
for k,f in enumerate(L):
    m=Image.open('a/'+f);m.thumbnail((160,160));S.paste(m,(k%11*170+4,k//11*185+16),m);D.text((k%11*170+4,k//11*185+2),f[:-4])
S.save('cut.png')

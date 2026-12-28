import sys
N=sys.argv[1];TH=sys.argv[2] if len(sys.argv)>2 else '1'
s=open('sc.py').read();h=s[:s.index("F=-6.4;wc")];TAIL=s[s.rindex("sc.render.engine='CYCLES'"):]
sys.argv=['x',N,'1080','36',TH];exec(h);F=-6.4;wc,ws='#ffffff',.48;TR=True
def L1():light(-13,-19,17,7,5600,'#fff1dc');light(15,-14,8,9,1700,'#ffd9a8')
if N=='shelf':
    TR=False;b=s[s.index("if K=='7':\n")+11:];b=b[:b.index("sc.render.engine='CYCLES'")];K='7'
    b='\n'.join(l for l in b.split('\n') if 'phone(' not in l);exec('if 1:\n'+b)
elif N=='ph1':L1();phone(3.9,7.8,'t-p.png',emp(0,-3.4,-1.95))
elif N=='green':TR=False;stage('#0f5a49','#0f5a49');L1()
elif N=='cream':TR=False;stage('#f7ead2','#f7ead2');light(-13,-20,17,7,4300,'#fff6e8');light(15,-14,9,10,1300,'#ffe7c6');ws=.6
elif N=='ph2':L1();phone(5.3,9.5,'t-f.png',emp(0,0,F+4.75))
elif N=='awn':L1();awning(7.4,2.3,1.35,8,emp(0,.15,F+9.95))
elif N=='crate':
    L1();crate(3.7,-1.3,F,2.8,1.15,1.7,rz=-6)
    for n,x,y,z,q in(('v_lettuce',3.05,-1.0,.55,1.9),('v_banana',4.2,-1.0,.7,1.45),('v_tomato',3.25,-1.6,.55,1.35),('v_lemon',4.3,-1.7,.55,1.2)):prod(n,x,y,F+z,h=q,rz=-5)
elif N=='bag':
    light(-13,-20,17,7,4600,'#fff6e8');light(15,-14,9,10,1500,'#ffe7c6');ws=.6;bag(0,0,F,6.6,4.4,2.6,logo=.4,lz=.5)
elif N=='ph4':L1();phone(4.85,9.7,'t-u.png',emp(2.35,0,F+4.75,rz=-7))
elif N=='pay':
    L1();b=s[s.index("    c=emp(-3.35"):];b=b[:b.index("    # بديل")];exec('if 1:\n'+b)
elif N=='wall':
    TR=False;stage('#0c4a3c','#0c4a3c',back=5);light(-12,-19,10,9,4300,'#ffe9c9');light(13,-16,2,10,1700,'#ffcf98');ws=.5
    box(0,-.2,F+.2,13.5,4.6,.5,mat('#c98a4b',.5),.08);box(0,-2.3,F-2.2,13.5,.3,4.4,mat('#a9682f',.65),.05)
else:
    light(-12,-19,10,9,4300,'#ffe9c9');light(13,-16,2,10,1700,'#ffcf98');ws=.5;C5=F+.45
    if N=='awn5':awning(13.6,5.0,2.6,9,emp(0,2.6,9.9),val=1.0)
    if N=='disc':disc(0,1.9,3.35,2.05,mat('#fffaf0',.5),.4);disc(0,2.05,3.35,2.22,mat('#e2701c',.4),.3);img('emb.png',0,1.66,3.35,3.1)
    if N in('bag5','crate5','arrow'):
        b=s[s.index("if K=='5':\n    box(0,-.2"):];b=b[:b.index("if K=='6'")].split('\n')
        i=[k for k,l in enumerate(b) if l.startswith('    C5=')][0];b=b[i:]
        j=[k for k,l in enumerate(b) if l.startswith('    crate(')][0];q=[k for k,l in enumerate(b) if l.startswith('    m=mat(')][0]
        exec('if 1:\n'+'\n'.join({'bag5':b[:j],'crate5':b[j:q],'arrow':b[q:]}[N]))
TAIL=TAIL.replace("os.path.abspath('r%s.png'%K)","os.path.abspath('v/%s.png'%N)").replace("bpy.ops.render.render","sc.render.film_transparent=TR;sc.render.image_settings.color_mode='RGBA' if TR else 'RGB';bpy.ops.render.render")
exec(TAIL)

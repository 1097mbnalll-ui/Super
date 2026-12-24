# رسم صور «طبختك جاهزة»: python3 tools/cook/render.py <الطبخة> <العرض 860> <العينات 44> [الأنوية]، ثم post.py. يحتاج: pip install bpy
import bpy,sys,os,math,random
import numpy as np
from mathutils import Vector,noise,Matrix,Euler
from math import sin,cos,pi
K=sys.argv[1];W=int(sys.argv[2]);S=int(sys.argv[3]);random.seed(7);np.random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return[*[c/12.92 if c<.04045 else((c+.055)/1.055)**2.4 for c in v],1]
def mat(c,r=.5,coat=0,sss=0,c2=None,c3=None,sc_=3,bump=0,bs=12,m=0,lo=.35,hi=.65,obj=True,alpha=1):
    M=D.materials.new('m');M.use_nodes=True;n=M.node_tree;b=n.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=lin(c);I['Roughness'].default_value=r;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.15;I['Metallic'].default_value=m
    if sss:I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.1,.06,.03);I['Subsurface Scale'].default_value=.5
    if alpha<1:I['Transmission Weight'].default_value=1-alpha
    tc=n.nodes.new('ShaderNodeTexCoord');co=tc.outputs['Object']
    if c2:
        t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc_;t.inputs['Detail'].default_value=6;n.links.new(co,t.inputs['Vector'])
        q=n.nodes.new('ShaderNodeValToRGB');e=q.color_ramp.elements;e[0].position=lo;e[0].color=lin(c);e[1].position=hi;e[1].color=lin(c3 or c2)
        if c3:x=e.new((lo+hi)/2);x.color=lin(c2)
        n.links.new(t.outputs['Fac'],q.inputs[0]);n.links.new(q.outputs[0],I['Base Color'])
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bs;t.inputs['Detail'].default_value=5;n.links.new(co,t.inputs['Vector'])
        u=n.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.05;n.links.new(t.outputs['Fac'],u.inputs['Height']);n.links.new(u.outputs[0],I['Normal'])
    return M
def ob(v,f,m,smooth=True,sub=0):
    me=D.meshes.new('o');me.from_pydata([tuple(x) for x in v],[],f);me.materials.append(m);me.update()
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=D.objects.new('o',me);sc.collection.objects.link(o)
    if sub:x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=sub
    return o
def lathe(P,m,n=72,loc=(0,0,0),lump=0,ls=2,sx=1,sy=1,rot=None,seed=0):
    v=[];f=[]
    for r,z in P:
        for i in range(n):
            a=i*2*pi/n;p=Vector((r*cos(a)*sx,r*sin(a)*sy,z))
            if lump:p=p*(1+lump*noise.noise(p*ls+Vector((seed,seed,0))))
            v.append(p)
    k=len(P)
    for j in range(k-1):
        for i in range(n):q=(i+1)%n;f.append((j*n+i,j*n+q,j*n+n+q,j*n+n+i))
    o=ob(v,f,m);o.location=loc
    if rot:o.rotation_euler=rot
    return o
def blob(s,m,loc,rot=(0,0,0),lump=.18,ls=1.6,seed=0,n=40):
    P=[(max(1e-4,sin(t*pi/n)),-cos(t*pi/n)) for t in range(n+1)];v=[];f=[]
    for r,z in P:
        for i in range(n):
            a=i*2*pi/n;p=Vector((r*cos(a),r*sin(a),z));p*=1+lump*noise.fractal(p*ls+Vector((seed*3.1,seed,seed*7)),1,2,3);v.append((p.x*s[0],p.y*s[1],p.z*s[2]))
    for j in range(n):
        for i in range(n):q=(i+1)%n;f.append((j*n+i,j*n+q,j*n+n+q,j*n+n+i))
    o=ob(v,f,m);o.location=loc;o.rotation_euler=rot;return o
# حبات كثيرة في شبكة وحدة: T=[(pos,rot euler,scale)]
def many(T,m,ax=(1,1,1),k=6,rings=4):
    base=[];bf=[]
    for j in range(rings+1):
        t=j*pi/rings
        for i in range(k):a=i*2*pi/k;base.append((max(.02,sin(t))*cos(a)*ax[0],max(.02,sin(t))*sin(a)*ax[1],-cos(t)*ax[2]))
    for j in range(rings):
        for i in range(k):q=(i+1)%k;bf.append((j*k+i,j*k+q,j*k+k+q,j*k+k+i))
    base=np.array(base);V=[];F=[];c=0;L=len(base)
    for p,r,s in T:
        V.append(base@np.array(Euler(r).to_matrix()).T*s+np.array(p));F+=[tuple(x+c for x in y) for y in bf];c+=L
    return ob(np.concatenate(V).tolist(),F,m)
def chicken(kind,loc,rot,s=1,seed=0):
    m=SK
    if kind=='leg':
        P=[(.001,-1.25),(.13,-1.24),(.17,-1.12),(.12,-1.0),(.13,-.8),(.2,-.55),(.36,-.25),(.52,.1),(.6,.45),(.56,.75),(.4,.98),(.2,1.08),(.001,1.1)]
        Q=[]
        for a,b in zip(P,P[1:]):
            for t in range(4):u=t/4;Q.append((a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u))
        Q.append(P[-1]);Q=[(sum(Q[max(0,min(len(Q)-1,i+d))][0] for d in(-2,-1,0,1,2))/5 if 2<i<len(Q)-3 else Q[i][0],Q[i][1]) for i in range(len(Q))]
        o=lathe(Q,m,44,loc,.12,2.2,1,.85,rot,seed);o.scale=(s,)*3
    else:o=blob((.95*s,.68*s,.46*s),m,loc,rot,.3,1.3,seed)
    return o
def leaf(m,loc,s=.16,r=None):
    # بقدونس: ثلاث وريقات مسننة
    v=[(0,0,0)];f=[]
    for a0 in(-.9,0,.9):
        b=len(v)
        for i in range(9):
            t=i/8*2-1;rad=(1-abs(t)**1.5*.75)*(1+.18*(-1)**i);a=a0+t*.42;v.append((sin(a)*rad,cos(a)*rad,.12*sin(i*2.1)+.1*rad))
        f+=[(0,b+i+1,b+i) for i in range(8)]
    o=ob(v,f,m,False);o.scale=(s,)*3;o.location=loc;o.rotation_euler=r or(random.uniform(-.5,.5),random.uniform(-.5,.5),random.uniform(0,6.3));return o
def plate(R_,m,depth=.35,rim=.5):
    return lathe([(.001,0),(R_*.62,0),(R_*.7,.05),(R_-rim*.3,depth*.8),(R_,depth),(R_+.04,depth+.04),(R_,depth+.08),(R_-rim*.35,depth*.8+.09),(R_*.68,.14),(R_*.6,.1),(.001,.1)],m,128)
def scat(n,R_,h,pw=2,RH=None):# نقط على كومة
    o=[]
    while len(o)<n:
        x,y=random.uniform(-1,1),random.uniform(-1,1);d=math.hypot(x,y)
        if d<1:o.append((x*R_,y*R_,h*(1-(d*R_/(RH or R_))**pw)+h*.10*noise.noise(Vector((x*3,y*3,1)))))
    return o
def mound(R_,h,m,pw=2,z=.1,n=60):
    P=[(R_*i/n,h*(1-(i/n)**pw)+z) for i in range(n+1)][::-1];P[-1]=(.001,P[-1][1]);return lathe(P,m,90,lump=.02,ls=3)
def rr(sx,sy,r,k=10):
    o=[]
    for cx,cy,a0 in((1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,1.5*pi)):
        for i in range(k+1):a=a0+i*pi/2/k;o.append((cx*(sx-r)+r*cos(a),cy*(sy-r)+r*sin(a)))
    return o
def loft(L,m,cap=True):
    v=[];f=[];n=len(L[0][0])
    for R_,z in L:v+=[(x,y,z) for x,y in R_]
    for j in range(len(L)-1):
        for i in range(n):q=(i+1)%n;f.append((j*n+i,j*n+q,j*n+n+q,j*n+n+i))
    f.append(tuple(range(n))[::-1]);
    if cap:f.append(tuple(range(len(v)-n,len(v))))
    return ob(v,f,m)
def box(s,m,loc,rot,lump=.06,seed=0):# وحدة بطاطس/طماط مدورة الحواف
    v=[];f=[];N=7
    def add(o,u,w):
        b=len(v)
        for i in range(N+1):
            for j in range(N+1):
                p=Vector(o)+Vector(u)*(i/N*2-1)+Vector(w)*(j/N*2-1);q=p.normalized()*1.25;p=p*.72+q*.32;p*=1+lump*noise.noise(p*2+Vector((seed,0,seed)));v.append((p.x*s[0],p.y*s[1],p.z*s[2]))
        for i in range(N):
            for j in range(N):a=b+i*(N+1)+j;f.append((a,a+N+1,a+N+2,a+1))
    for o,u,w in(((0,0,1),(1,0,0),(0,1,0)),((0,0,-1),(0,1,0),(1,0,0)),((1,0,0),(0,1,0),(0,0,1)),((-1,0,0),(0,0,1),(0,1,0)),((0,1,0),(0,0,1),(1,0,0)),((0,-1,0),(1,0,0),(0,0,1))):add(o,u,w)
    o=ob(v,f,m);o.location=loc;o.rotation_euler=rot;return o
def tube(P,r,m,flat=1,k=8):
    c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;s=c.splines.new('NURBS');s.points.add(len(P)-1);s.use_endpoint_u=True;s.order_u=4
    for i,p in enumerate(P):s.points[i].co=(*p,1)
    o=D.objects.new('c',c);c.materials.append(m);sc.collection.objects.link(o);return o
def slab(R_,h,m,loc,sx=1,lump=0,n=80,edge=.06,seed=0):
    return lathe([(.001,0),(R_-edge,0),(R_,edge),(R_,h-edge),(R_-edge,h),(.001,h)],m,n,loc,lump,2.5,1,sx,None,seed)
def ruffle(R_,m,loc,amp=.12,fr=11,seed=0,droop=.15):
    v=[];f=[];n=160;q=9
    for j in range(q):
        t=j/(q-1);
        for i in range(n):a=i*2*pi/n;r=R_*(.55+.45*t)*(1+.05*sin(a*5+seed));v.append((r*cos(a),r*sin(a),amp*t*t*sin(a*fr+seed+sin(a*3)*2)-droop*t**3))
    for j in range(q-1):
        for i in range(n):k=(i+1)%n;f.append((j*n+i,j*n+k,j*n+n+k,j*n+n+i))
    o=ob(v,f,m);x=o.modifiers.new('t','SOLIDIFY');x.thickness=.025;o.location=loc;return o
def lemon(loc,s=.3,rz=0,seed=0):
    P=[(.001,-1.42),(.13,-1.38),(.2,-1.22),(.34,-1.05),(.66,-.75),(.9,-.35),(.97,0),(.9,.35),(.66,.75),(.36,1.05),(.2,1.2),(.12,1.33),(.001,1.36)];Q=[]
    for a,b in zip(P,P[1:]):
        for t in range(3):u=t/3;Q.append((a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u))
    Q.append(P[-1]);o=lathe(Q,LEM,36,loc,.03,3,1,1,(pi/2-.1,0,rz),seed);o.scale=(s,)*3;return o
SK=mat('#8A3D12',.42,.35,.1,'#C8741F','#E3A045',2.2,.5,9)
WH=mat('#F4F1EA',.25,.4);GR=mat('#2F7D32',.5,0,.2,'#4FA03A',None,4);TOM=mat('#C9240F',.25,.6,.3);TOMI=mat('#D9402A',.3,.5,.3,'#F07A55',None,6)
POT=mat('#D79A2B',.45,.15,.2,'#F2CF6A','#F7DD8C',2.5,.25,14);CAR=mat('#E8741A',.4,.2,.2,'#F2902F',None,5);LEM=mat('#F2C200',.42,.3,.15,'#F7D21E',None,2,.35,26)
CAM=(0,-9.6,8.6);TGT=(0,0,.25);LENS=62;Z=0
def tomcube(loc,s=.17,seed=0):return box((s,s*.8,s*.6),TOMI if seed%2 else TOM,loc,(random.random()*3,random.random()*3,random.random()*3),.2,seed)
if K=='kabsa':
    plate(3.1,mat('#B7BDC2',.28,0,m=1),.32,.6);h=1.0;mound(2.45,h,mat('#E0A13E',.7),2.2,.12)
    for c,n in(('#F3C870',5200),('#E9A640',3600),('#F9E2A8',2400),('#D98324',900)):
        many([((x,y,z+.15+random.uniform(-.02,.07)),(random.uniform(1.1,2),random.uniform(-.4,.4),random.uniform(0,6.3)),random.uniform(.85,1.1)) for x,y,z in scat(n,2.55,h,2.2)],mat(c,.45,.1,.25),(.036,.036,.125))
    chicken('thigh',(-.72,.25,1.32),(.25,-.15,.5),1.02,2);chicken('leg',(.75,.42,1.42),(1.45,.1,2.4),.92,5);chicken('leg',(-.15,-.75,1.38),(1.5,-.1,-1.95),.92,9);chicken('thigh',(.95,-.62,1.13),(.35,.35,-.5),.75,12)
    many([((x,y,z+.27),(random.uniform(1.2,1.9),0,random.uniform(0,6.3)),1) for x,y,z in scat(60,2.3,h,2.2,2.55)],mat('#E2B070',.5,.1,.1),(.075,.045,.17),10,8)
    many([((x,y,z+.25),(random.uniform(1.2,1.9),0,random.uniform(0,6.3)),1) for x,y,z in scat(52,2.25,h,2.2,2.55)],mat('#3A1710',.45,.3,bump=.8,bs=20),(.075,.06,.12),10,8)
    for x,y,z in scat(34,2.2,h,2.2,2.55):leaf(GR,(x,y,z+.27),.15)
    for a in(.3,2.8,4.2):lemon((2.3*cos(a),2.3*sin(a),.56),.3,a+.9)
if K=='tray':
    O=mat('#1F4E5F',.3,.6);sx,sy=3.0,2.1
    loft([(rr(sx-.35,sy-.35,.5),0),(rr(sx-.1,sy-.1,.6),.5),(rr(sx,sy,.65),.85),(rr(sx+.12,sy+.12,.7),.9),(rr(sx+.12,sy+.12,.7),.98),(rr(sx-.05,sy-.05,.6),.96),(rr(sx-.18,sy-.18,.55),.5),(rr(sx-.4,sy-.4,.45),.12)],O)
    loft([(rr(sx-.2,sy-.2,.55),.3),(rr(sx-.2,sy-.2,.55),.42)],mat('#A34A12',.15,.8,c2='#C96A1C',sc_=2))
    for i in range(46):
        x,y=random.uniform(-2.5,2.5),random.uniform(-1.6,1.6);box((.36,.22,.17),POT,(x,y,random.uniform(.5,.78)),(random.uniform(-.5,.5),random.uniform(-.5,.5),random.uniform(0,6)),.12,i)
    for i in range(20):
        x,y=random.uniform(-2.5,2.5),random.uniform(-1.6,1.6);o=slab(.2,.1,CAR,(x,y,random.uniform(.75,.92)),edge=.02,n=30);o.rotation_euler=(random.uniform(-.6,.6),random.uniform(-.6,.6),0)
    chicken('leg',(-1.55,.35,1.12),(1.5,.1,2.7),1.0,3);chicken('leg',(1.6,-.35,1.12),(1.5,-.1,-.5),1.0,6);chicken('thigh',(.1,.55,1.18),(.15,.1,.3),1.05,8);chicken('thigh',(-.35,-.8,1.1),(.2,-.1,2.8),.95,11);chicken('leg',(1.35,.95,1.05),(1.5,0,1.9),.85,15)
    for i in range(14):
        a=random.random()*6.3;blob((.2,.2,.18),TOM,(random.uniform(-2.4,2.4),random.uniform(-1.6,1.6),.92),(0,0,a),.03,1,i,20)
    for i in range(34):leaf(GR,(random.uniform(-2.4,2.4),random.uniform(-1.6,1.6),1.05+random.uniform(0,.25)),.13)
    for x,y in((-2.25,-1.2),(2.3,1.15)):lemon((x,y,.98),.32,x*.4)
if K=='bechamel':
    O=mat('#F2EDE2',.22,.6);sx,sy=2.9,2.0
    loft([(rr(sx-.3,sy-.3,.4),0),(rr(sx,sy,.5),1.0),(rr(sx+.16,sy+.16,.55),1.05),(rr(sx+.16,sy+.16,.55),1.13),(rr(sx-.04,sy-.04,.45),1.1),(rr(sx-.35,sy-.35,.35),.1)],O)
    N=130;v=[];f=[];T=mat('#F6E2A6',.38,.35,.15,'#EDB95A','#8E4310',2.6,.35,18,lo=.42,hi=.72)
    for i in range(N+1):
        for j in range(N+1):
            x=(i/N*2-1);y=(j/N*2-1);p=Vector((x*2.9,y*2,0));e=min(1,(1-max(abs(x),abs(y)))*9);v.append((x*2.86,y*1.96,.78+.3*e+.12*noise.fractal(p*1.4,1,2,3)+.03*noise.noise(p*6)))
    f=[(a:=i*(N+1)+j,a+N+1,a+N+2,a+1) for i in range(N) for j in range(N)];ob(v,f,T)
    for i in range(30):leaf(GR,(random.uniform(-2.2,2.2),random.uniform(-1.4,1.4),1.2),.12)
    # قطعة مقطوعة قدام على صحن
    PZ=(1.5,-2.75);p=plate(1.45,WH,.18,.35);p.location=(PZ[0],PZ[1],0);PM=mat('#F0CF82',.45,.1,.2);ME=mat('#5A2410',.6,.2,c2='#9A3C18',sc_=6,bump=.9,bs=12)
    B=(.92,.62)
    def cut(z0,z1,m,g=0):o=loft([(rr(B[0]+g,B[1]+g,.1,4),z0),(rr(B[0]+g,B[1]+g,.1,4),z1)],m);o.location=(*PZ,0);o.rotation_euler=(0,0,.25);return o
    def pens(z):
        T=[]
        for y in range(5):
            for x in range(9):T.append((x*.2-.8,y*.24-.5))
        for x,y in T:
            r=Matrix.Rotation(.25,3,'Z')@Vector((x,y,0));o=lathe([(.075,-.02),(.1,0),(.1,.24),(.075,.26),(.06,.2),(.06,0)],PM,14,(PZ[0]+r.x,PZ[1]+r.y-0,z));o.rotation_euler=(pi/2+random.uniform(-.12,.12),0,.25+random.uniform(-.2,.2))
    for lv,z in((0,.24),(1,.42),(2,.84)):
        for x in range(9):
            for y in range(4):
                r=Matrix.Rotation(.25,3,'Z')@Vector((x*.205-.82,y*.36-.42,0));o=lathe([(.06,0),(.095,0),(.095,.34),(.06,.34),(.06,0)],PM,16,(PZ[0]+r.x,PZ[1]+r.y,z));o.rotation_euler=(pi/2,0,.25+random.uniform(-.15,.15))
    cut(.12,.5,mat('#EFD9A0',.5),-.06);cut(.55,.76,ME,0);cut(.76,.96,mat('#EFD9A0',.5),-.06);o=cut(.96,1.2,mat('#F8E9BF',.4,.2,.2),.01)
    v=[];M=40
    for i in range(M+1):
        for j in range(M+1):x=(i/M*2-1)*B[0];y=(j/M*2-1)*B[1];v.append((x,y,1.21+.05*noise.fractal(Vector((x,y,3))*2.4,1,2,3)))
    o=ob(v,[(a:=i*(M+1)+j,a+M+1,a+M+2,a+1) for i in range(M) for j in range(M)],T);o.location=(*PZ,0);o.rotation_euler=(0,0,.25);TGT=(0,-.75,.3);LENS=56
if K=='white':
    lathe([(.001,0),(1.2,0),(1.9,.35),(2.6,.95),(2.75,1.15),(2.8,1.2),(2.74,1.24),(2.62,1.12),(1.85,.5),(1.1,.16),(.001,.16)],mat('#2C3E46',.35,.4),128)
    SA=mat('#F4E3B8',.28,.5,.3);mound(2.35,.65,SA,2.4,.62)
    for i in range(190):
        a=random.random()*6.3;r=random.uniform(.2,1.75);cx,cy=r*cos(a),r*sin(a);z=.75+.72*(1-(r/2.3)**2)+random.uniform(-.05,.18);R1=random.uniform(.35,.75);t0=random.random()*6.3;L=random.uniform(2,5)
        P=[]
        for k in range(12):
            t=t0+k/11*L;x=cx+R1*cos(t);y=cy+R1*sin(t)*.85;d=math.hypot(x,y)
            if d>2.25:x*=2.25/d;y*=2.25/d;d=2.25
            P.append((x,y,.72+.75*(1-(d/2.4)**2)+random.uniform(-.03,.1)+.04*sin(t*3)))
        o=tube(P,.055,SA)
    CH=mat('#F0D3A0',.45,.2,.2,'#D79345','#9A5520',3.4,.4,10,lo=.45,hi=.75)
    for i,(x,y,r) in enumerate(((-.9,.5,.4),(-.35,-.1,.9),(.35,.55,.2),(.75,-.35,1.3),(-.5,-.95,-.4),(1.25,.45,.7),(.2,-1.05,.1),(-1.45,-.3,1.2))):box((.5,.2,.13),CH,(x,y,1.52-.12*(x*x+y*y)*.9),(.15,.1,r),.2,i)
    MU=mat('#D9BE92',.5,.1,.2,'#B8915C',None,4)
    for i in range(17):
        a=random.random()*6.3;r=random.uniform(.3,1.8);o=slab(.25,.07,MU,(r*cos(a),r*sin(a),1.5-.15*r*r*.9),.8,edge=.03,n=30);o.rotation_euler=(random.uniform(-.4,.4),random.uniform(-.4,.4),a)
    for i in range(48):
        a=random.random()*6.3;r=random.uniform(0,2);leaf(GR,(r*cos(a),r*sin(a),1.62-.17*r*r),.12)
    many([((r_*cos(a),r_*sin(a),1.6-.17*r_*r_),(0,0,0),1) for a,r_ in((random.random()*6.3,random.uniform(0,2)) for _ in range(120))],mat('#2A211C',.7),(.018,.018,.018))
if K=='burger':
    o=lathe([(.001,0),(2.6,0),(2.65,.06),(2.65,.2),(2.6,.26),(.001,.26)],mat('#8A5A2E',.55,.1,c2='#A9743F',sc_=2),128);z=.26
    BU=mat('#C87A2A',.38,.25,.1,'#B4631C','#DB9440',1.6,.12,20);IN=mat('#F1D9A6',.7);R_=1.5
    lathe([(.001,z),(R_-.25,z),(R_-.02,z+.12),(R_,z+.28),(R_-.08,z+.42),(R_-.2,z+.44),(.001,z+.44)],BU);z+=.44
    ruffle(1.72,mat('#5DA83A',.45,.15,.3,'#86C957',None,2),(0,0,z+.1),.13,13);PA=mat('#3B1B0E',.6,.25,c2='#6B3216',sc_=5,bump=1,bs=9)
    CS=mat('#F7A81B',.35,.25,.3)
    def cheese(z,r):
        v=[];N=24
        for i in range(N+1):
            for j in range(N+1):
                x=(i/N*2-1)*1.38;y=(j/N*2-1)*1.38;d=math.hypot(x,y);v.append((x,y,-max(0,d-1.42)**1.0*.95))
        o=ob(v,[(a:=i*(N+1)+j,a+N+1,a+N+2,a+1) for i in range(N) for j in range(N)],CS);q=o.modifiers.new('t','SOLIDIFY');q.thickness=.05;o.location=(0,0,z);o.rotation_euler=(0,0,r)
    for k in range(1):
        lathe([(.001,z+.12),(1.3,z+.12),(1.5,z+.2),(1.55,z+.32),(1.5,z+.45),(1.35,z+.52),(.001,z+.52)],PA,110,lump=.035,ls=4,seed=k);z+=.44;cheese(z+.14,.5+k*.75);z+=.08
    for x,y in((-.62,-.55),(.65,-.5),(0,.6)):slab(.74,.13,TOM,(x,y,z+.1),edge=.04)
    z+=.22;ruffle(1.6,mat('#5DA83A',.45,.15,.3,'#86C957',None,2),(0,0,z+.06),.1,12,2);z+=.1
    P=[(1.42,z+.02),(1.55,z+.12)]+[(1.58*cos(t)**.75 if t<1.55 else .001,z+.14+1.0*sin(t)) for t in [i/24*pi/2 for i in range(25)]];lathe([(.001,z+.02)]+P,BU,110)
    T=[]
    while len(T)<150:
        a=random.random()*6.3;t=random.uniform(.45,1.5);r=1.58*cos(t)**.75
        if random.random()<r/1.3:T.append(((r*1.005*cos(a),r*1.005*sin(a),z+.15+1.0*sin(t)),(random.uniform(-.3,.3)+(pi/2-t)*0,pi/2,random.random()*6.3),1))
    many(T,mat('#F8E7BE',.5),(.022,.038,.07),8,6)
    FR=mat('#E9B343',.5,.1,.2,'#F4CF6E',None,2)
    for i in range(24):
        x=2.55+random.uniform(-.55,.55);o=box((.72,.085,.085),FR,(x*(1 if i%2 else 1),random.uniform(-1.3,.7),.1+(i%4)*.16),(random.uniform(-.1,.1),random.uniform(-.15,.15),random.uniform(-.9,.9)),.05,i)
    CAM=(0,-11.5,3.6);TGT=(.5,0,1.05);LENS=60
if K=='shakshuka':
    PN=mat('#22252A',.4,.3);lathe([(.001,0),(2.35,0),(2.6,.25),(2.75,.75),(2.82,.8),(2.78,.86),(2.68,.8),(2.5,.28),(.001,.14)],PN,128)
    loft([([(x,y*.8) for x,y in rr(.34,.12,.1)],0),([(x,y*.8) for x,y in rr(.34,.12,.1)],0.01)],PN)
    o=box((1.15,.24,.1),PN,(3.75,.55,.8),(0,-.06,.14),0);R_=2.62;SAU=mat('#A81E08',.22,.7,.2,'#C93A12','#E0641F',3,.7,7)
    v=[(0,0,.62)];f=[];n=150;q=60
    EG=[(-.95,.75),(.95,.8),(0,-.85),(-1.45,-.75),(1.5,-.7)]
    for j in range(1,q+1):
        for i in range(n):
            a=i*2*pi/n;r=j/q*R_;x,y=r*cos(a),r*sin(a);p=Vector((x,y,0));h=.6+.13*noise.fractal(p*2.3,1,2,4)
            for ex,ey in EG:h-=.1*math.exp(-((x-ex)**2+(y-ey)**2)/.35)
            v.append((x,y,h))
    f=[(0,i+1,(i+1)%n+1) for i in range(n)]+[(1+j*n+i,1+j*n+n+i,1+j*n+n+(i+1)%n,1+j*n+(i+1)%n) for j in range(q-1) for i in range(n)];ob(v,f,SAU)
    EW=mat('#FBF6EA',.25,.5,.4);YO=mat('#F49A0B',.15,.9,.4,'#F8B021',None,2)
    for k,(x,y) in enumerate(EG):blob((.68,.6,.13),EW,(x,y,.66),(0,0,k),.55,1.5,k+3,60);blob((.27,.27,.2),YO,(x+.05,y,.74),(0,0,0),.02,1,k)
    PE=mat('#3E8E2C',.35,.4,.2)
    for i in range(26):
        a=random.random()*6.3;r=random.uniform(.2,2.35);x,y=r*cos(a),r*sin(a)
        if min(math.hypot(x-p,y-q_) for p,q_ in EG)>.62:tomcube((x,y,.7),.16,i) if i%2 else box((.22,.07,.06),PE,(x,y,.72),(.2,.2,a),.1,i)
    for i in range(46):
        a=random.random()*6.3;r=2.35*random.random()**.5;leaf(GR,(r*cos(a),r*sin(a),.84),.13)
    TGT=(.85,0,.3);LENS=50
if K=='foul':
    CL=mat('#9C4A22',.6,.15,c2='#B8602E',sc_=2);lathe([(.001,0),(1.3,0),(1.9,.4),(2.3,1.0),(2.4,1.2),(2.48,1.24),(2.44,1.34),(2.3,1.3),(2.1,.95),(.001,.6)],CL,128)
    G=mat('#7A4522',.35,.5,.1,'#935A2C',None,3,.6,6);mound(2.22,.18,G,2,1.0)
    for c,n in(('#6A3517',190),('#8A5024',170),('#532611',90)):many([((x,y,1.02+z+random.uniform(0,.12)),(random.uniform(1.1,2),0,random.random()*6.3),random.uniform(.85,1.1)) for x,y,z in scat(n,2.08,.2)],mat(c,.3,.5,.1),(.13,.1,.2),14,10)
    many([((x,y,1.18+z*.8),(0,0,0),random.uniform(.6,1.6)) for x,y,z in scat(26,1.9,.12)],mat('#C9A21A',.05,1,alpha=.4),(.13,.13,.035),20,8)
    for i in range(30):r=.95*random.random()**.5;a=random.random()*6.3;tomcube((r*cos(a),r*sin(a),1.38+.15*(1-r)),.14,i)
    ON=mat('#F2E6EA',.35,.3,.3,'#C98BA6',None,5)
    for i in range(16):r=1.0*random.random()**.5;a=random.random()*6.3;box((.12,.1,.05),ON,(r*cos(a),r*sin(a),1.48),(a,a,a),.1,i)
    for i in range(40):r=1.7*random.random()**.5;a=random.random()*6.3;leaf(GR,(r*cos(a),r*sin(a),1.5-.1*r),.13)
    BR=mat('#F0D49A',.7,0,.1,'#E2AE62','#9A5A22',3,.3,9,lo=.4,hi=.78)
    for k,(x,y,zr) in enumerate(((2.9,-.9,.3),(2.65,-1.75,.9),(-2.95,-.7,2.6))):
        v=[];N=30
        for i in range(N+1):
            for j in range(N+1):
                u=i/N;t=(j/N-.5)*1.5;r=u*1.55;p=Vector((r*cos(t),r*sin(t),0));v.append((p.x-.7,p.y,.16+.1*noise.noise(p*2+Vector((k,0,0)))+.05*u))
        o=ob(v,[(a:=i*(N+1)+j,a+N+1,a+N+2,a+1) for i in range(N) for j in range(N)],BR);q=o.modifiers.new('t','SOLIDIFY');q.thickness=.1;o.location=(x,y,.08*k);o.rotation_euler=(0,-.12,zr)
    TGT=(0,-.1,.5);LENS=47
if K=='tuna':
    o=loft([(rr(3.0,1.9,.4),0),(rr(3.05,1.95,.42),.08),(rr(3.05,1.95,.42),.2),(rr(3.0,1.9,.4),.26)],mat('#8A5A2E',.55,.1,c2='#A9743F',sc_=1.6))
    BU=mat('#C4782C',.42,.2,.1,'#B0621E','#DDA050',1.3,.15,16);IN=mat('#F6E8C4',.75,bump=.4,bs=14);TU=mat('#E9CDA6',.5,.2,.2,'#D6AC7C','#F6E6CB',5,.8,9);LT=mat('#62AE3C',.45,.15,.3,'#90CF60',None,2)
    def samoli(cx,cy,rz,sd):
        G=[]
        def half(top):
            v=[];f=[];N=44;M=24
            for i in range(N+1):
                u=i/N*2-1;w=max(.02,(1-abs(u)**3.2))**.6
                for j in range(M+1):
                    t=j/M*pi;y=cos(t)*.72*w;z=sin(t)*(.62 if top else -.42)*w;p=Vector((u*1.75,y,z));p*=1+.03*noise.noise(p*2+Vector((sd,0,0)));v.append(p)
            for i in range(N):
                for j in range(M):a=i*(M+1)+j;f.append((a,a+1,a+M+2,a+M+1))
            o=ob(v,f,BU);G.append(o)
            v=[];
            for i in range(N+1):
                u=i/N*2-1;w=max(.02,(1-abs(u)**3.2))**.6;v+=[(u*1.75,.71*w,0),(u*1.75,-.71*w,0)]
            q=ob(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N)],IN);G.append(q);return o,q
        E=D.objects.new('e',None);sc.collection.objects.link(E)
        for x in half(False):x.parent=E;x.location=(0,0,0)
        for x in half(True):x.parent=E;x.location=(0,.16,.42);x.rotation_euler=(.42,0,0)
        for i in range(13):
            x=(i-6)*.235;o=ruffle(.42,LT,(x,-.5,.1),.1,5,i*1.7,.12);o.rotation_euler=(.35,0,i);o.parent=E
        for i in range(74):
            x=random.uniform(-1.45,1.45);o=blob((.17,.13,.11),TU,(x,random.uniform(-.66,.05),.24+random.uniform(0,.2)),(random.random()*3,random.random()*3,random.random()*3),.5,2,i,14);o.parent=E
        for i in range(5):
            o=slab(.31,.07,TOM,((i-2)*.56,-.42,.5),edge=.02,n=40);o.rotation_euler=(.55,.1*(i-2),0);o.parent=E
        for i in range(12):l=leaf(GR,(random.uniform(-1.3,1.3),-.62,.52),.1);l.parent=E
        E.location=(cx,cy,.68);E.rotation_euler=(-.05,0,rz)
    samoli(-.15,.72,.12,1);samoli(.2,-.75,.12,4)
    for x,y in((2.5,1.3),(-2.5,-1.3)):lemon((x,y,.56),.34,x*.3)
    CAM=(0,-10.6,6.6);TGT=(0,0,.55);LENS=62
# أرضية تلتقط الظل بس
g=ob([(-30,-30,Z),(30,-30,Z),(30,30,Z),(-30,30,Z)],[(0,1,2,3)],mat('#ffffff',1),False);g.is_shadow_catcher=True;g.hide_render=True
def area(l,s,e,c):
    x=D.lights.new('l','AREA');x.size=s;x.energy=e;x.color=lin(c)[:3];o=D.objects.new('l',x);sc.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector((0,0,.4))-Vector(l)).to_track_quat('-Z','Y').to_euler()
area((-5,4.5,7.5),3.2,900,'#FFF1DC');area((6,-3,6),6,230,'#E8F0FF');area((0,-8,5),7,170,'#FFF6E8')
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.93,1);w.node_tree.nodes['Background'].inputs[1].default_value=.42
c=D.cameras.new('c');co=D.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;co.location=CAM;co.rotation_euler=(Vector(TGT)-Vector(CAM)).to_track_quat('-Z','Y').to_euler();c.lens=LENS
r=sc.render;r.engine='CYCLES';r.resolution_x=W;r.resolution_y=int(W*.82);r.film_transparent=True;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA'
sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;r.threads_mode='FIXED';r.threads=int(sys.argv[4]) if len(sys.argv)>4 else 1
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.45
r.filepath=os.path.abspath(f'{K}.png');bpy.ops.render.render(write_still=True);print('OK',K)

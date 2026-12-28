import bpy,sys,math,os
from math import sin,cos,pi,radians as R
from mathutils import Vector
K=sys.argv[1];W=int(sys.argv[2]);S=int(sys.argv[3]);H=W*16//9
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return[*[c/12.92 if c<.04045 else((c+.055)/1.055)**2.4 for c in v],1]
MC={}
def mat(c,r=.5,m=0,e=0,coat=0):
    k=(c,r,m,e,coat)
    if k in MC:return MC[k]
    M=D.materials.new(c);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat
    if e:b.inputs['Emission Color'].default_value=lin(c);b.inputs['Emission Strength'].default_value=e
    MC[k]=M;return M
def tex(f,emit=0,alpha=True,r=.55,gray=False):
    M=D.materials.new(f);M.use_nodes=True;n=M.node_tree;b=n.nodes['Principled BSDF'];t=n.nodes.new('ShaderNodeTexImage');t.image=D.images.load(os.path.abspath(f));o=t.outputs['Color']
    if gray:
        h=n.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=0;h.inputs['Value'].default_value=.8;n.links.new(o,h.inputs['Color']);o=h.outputs[0]
    n.links.new(o,b.inputs['Base Color']);b.inputs['Roughness'].default_value=r;b.inputs['Specular IOR Level'].default_value=.25
    if emit==1:
        for l in list(n.links):
            if l.to_socket==b.inputs['Base Color']:n.links.remove(l)
        b.inputs['Base Color'].default_value=(0,0,0,1)
    if emit:n.links.new(o,b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit
    if alpha:n.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
    M['a']=t.image.size[0]/t.image.size[1];return M
def ob(n,v,f,m,par=None,uv=None,smooth=False):
    me=D.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(m)
    if uv:
        l=me.uv_layers.new()
        for p in me.polygons:
            for i in p.loop_indices:l.data[i].uv=uv[me.loops[i].vertex_index]
    if smooth:
        for p in me.polygons:p.use_smooth=True
    o=D.objects.new(n,me);sc.collection.objects.link(o);o.parent=par;return o
def emp(x,y,z,rx=0,ry=0,rz=0):
    o=D.objects.new('e',None);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(R(rx),R(ry),R(rz));return o
def box(x,y,z,w,d,h,m,bev=.06,par=None):
    v=[(x+a*w/2,y+b*d/2,z+c*h/2) for a in(-1,1) for b in(-1,1) for c in(-1,1)];o=ob('b',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,par)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=4
    return o
def rr(w,h,r,n=14):
    P=[]
    for cx,cz,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        P+=[(cx+r*cos(R(a+90*i/n)),cz+r*sin(R(a+90*i/n))) for i in range(n+1)]
    return P
def slab(w,h,d,r,m,par,y=0,bev=.12):
    P=rr(w,h,r);n=len(P);v=[(a,y-d/2,b) for a,b in P]+[(a,y+d/2,b) for a,b in P]
    o=ob('s',v,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],m,par)
    q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=5;q.limit_method='ANGLE';q.angle_limit=R(50);return o
def phone(w,h,scr,par,body='#14201d'):
    slab(w,h,.46,.62,mat(body,.28,.75),par)
    a,b=w-.3,h-.3;P=rr(a,b,.5);ob('scr',[(x,-.245,z) for x,z in P],[tuple(range(len(P)))],tex(scr,emit=1,alpha=False,r=.4),par,uv=[(x/a+.5,z/b+.5) for x,z in P])
    slab(1.15,.3,.02,.15,mat('#050807',.3),par,y=-.262,bev=.003).location.z=h/2-.52
def prod(f,x,y,z,h=None,w=None,rz=0,ry=0,gray=False,par=None):
    M=tex('a/%s.png'%f,emit=.12,gray=gray);A=M['a'];h=h or w/A;w=h*A;n=12
    # انحناء خفيف عشان ما يبان مسطّح
    v=[];uv=[];F=[]
    for i in range(n+1):
        u=i/n;t=(u-.5);yy=.16*w*(t*t*4)
        for k in(0,1):v.append((t*w,yy,k*h));uv.append((u,k))
    for i in range(n):F.append((2*i,2*i+2,2*i+3,2*i+1))
    o=ob(f,v,F,M,par,uv,True);o.location=(x,y,z);o.rotation_euler=(R(-3),R(ry),R(rz));return o
def awning(w,d,h,n,par,a='#e2701c',b='#fff4e2',val=.75,bulbs=True):
    for s in range(n):
        x0=-w/2+w*s/n;x1=x0+w/n;P=[]
        for i in range(11):
            t=i/10;P.append((-d*sin(t*pi/2)**.9,-h*(1-cos(t*pi/2)**.9 if t<1 else 1)))
        v=[(x,y,z) for y,z in P for x in(x0,x1)];F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(10)]
        m=mat(a if s%2==0 else b,.75);o=ob('aw',v,F,m,par,smooth=True);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.07
        r=(x1-x0)/2;V=[(x0,-d,-h),(x1,-d,-h)]+[((x0+x1)/2+r*cos(R(-k*15)),-d-.02,-h-val+r*.0-r*.55*sin(R(k*15))) for k in range(13)]
        o=ob('vl',V,[tuple([0,1]+list(range(2,15)))],m,par);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.08
    box(0,.05,.06,w+.12,.24,.24,mat('#0b3d33',.4),.05,par)
def disc(x,y,z,r,m,d=.3,par=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=d,location=(x,y,z),rotation=(pi/2,0,0));o=bpy.context.object;o.data.materials.append(m);o.parent=par
    q=o.modifiers.new('b','BEVEL');q.width=.07;q.segments=4;q.limit_method='ANGLE';return o
def img(f,x,y,z,w,par=None,emit=.25):
    M=tex(f,emit=emit);h=w/M['a'];return ob(f,[(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],[(0,1,2,3)],M,par,uv=[(0,0),(1,0),(1,1),(0,1)])
def crate(x,y,z,w,h,d=1.8,rz=0):
    e=emp(x,y,z,rz=rz);m=mat('#c98a4b',.7);m2=mat('#a9682f',.75)
    for k in range(3):
        for yy in(-d/2,d/2):box(0,yy,h*(k+.5)/3,w,.12,h/3-.1,m,.03,e)
    for s in(-1,1):
        for yy in(-d/2-.09,):box(s*(w/2-.17),yy,h/2,.3,.1,h,m2,.03,e)
        box(s*w/2,0,h/2,.12,d,h,m,.03,e)
    return e
def bag(x,y,z,w,h,d,col='#0f5a49',rz=0,logo=.52,lz=.47):
    e=emp(x,y,z,rz=rz);m=mat(col,.8);t=.05
    box(0,-d/2,h/2,w,t,h,m,.02,e);box(0,d/2,h/2,w,t,h,m,.02,e)
    for s in(-1,1):
        ob('sd',[(s*w/2,-d/2,0),(s*w/2,d/2,0),(s*(w/2-.0),d/2,h),(s*(w/2),-d/2,h),(s*(w/2-.35),0,h*.98),(s*(w/2-.02),0,h*.25)],[(0,3,4,5),(5,4,2,1),(0,5,1)],mat('#0b4a3c',.8),e)
    for yy in(-d/2-.04,d/2+.04):box(0,yy,h-.2,w+.02,.05,.4,mat('#17705c',.8),.02,e)
    for k in(-.5,.5):
        a=[(w*.16*cos(pi*i/16)*1.0+0,-d/2-.09,h-.25-1.05*sin(pi*i/16)) for i in range(17)] if 0 else None
    disc(0,-d/2-.06,h*lz,w*logo/2,mat('#fffaf0',.6),.06,e);img('emb.png',0,-d/2-.1,h*lz,w*logo*.78,e);return e
def stage(wall,floor,z=-6.4,r=4,back=9):
    P=[(-34,z)]+[(back-r+r*sin(R(a)),z+r-r*cos(R(a))) for a in range(0,91,6)]+[(back,46)]
    v=[(x,y,q) for y,q in P for x in(-60,60)];M=mat(wall,.95)
    ob('cyc',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(P)-1)],M,smooth=True)
def light(x,y,z,s,p,c='#ffffff',t=(0,0,-2)):
    l=D.lights.new('l','AREA');l.size=s;l.energy=p;l.color=lin(c)[:3];o=D.objects.new('l',l);sc.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
F=-6.4;wc,ws='#ffffff',.45
if K=='1':
    stage('#b9bcc1','#b9bcc1');light(-14,-20,18,7,5200);light(16,-14,6,10,900)
    e=emp(1.15,0,F+4.95,rx=-4,ry=4,rz=-10);phone(4.95,9.9,'t-g.png',e,'#5a5e64')
    # سهم الأسعار: درج يطلع ورا الجوال
    m=mat('#d2433b',.35,coat=.4);pts=[(-6.6,-4.6),(-4.7,-2.6),(-3.7,-3.5),(-1.2,1.6)]
    pts=[(-5.6,-5.2),(-3.9,-2.7),(-2.75,-3.8),(-2.75,-3.8)]
    pts=[(-6.4,-4.2),(-4.0,-1.3),(-3.0,-2.5),(-1.0,.4),(.1,-.7),(3.5,2.35)]
    y=2.6
    for q_,(a,b) in enumerate(zip(pts,pts[1:])):
        y=2.6+.012*q_
        dx,dz=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dz);g=emp((a[0]+b[0])/2,y,(a[1]+b[1])/2,ry=-math.degrees(math.atan2(dz,dx)));box(0,0,0,L+.75,.85,.8,m,.14,g)
    dx,dz=pts[-1][0]-pts[-2][0],pts[-1][1]-pts[-2][1];g=emp(pts[-1][0]+.25,y,pts[-1][1]+.3,ry=-math.degrees(math.atan2(dz,dx)))
    t=ob('hd',[(-.2,-.45,1.35),(-.2,-.45,-1.35),(1.75,-.45,0),(-.2,.45,1.35),(-.2,.45,-1.35),(1.75,.45,0)],[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],m,g);q=t.modifiers.new('b','BEVEL');q.width=.14;q.segments=4
    # سلة ناقصة: كم غرض رمادي على الأرض
    for a in(('bread',-3.7,-2.2,1.5,10),('v_tomato',-2.55,-3.1,1.05,-8)):prod(a[0],a[1],a[2],F,h=a[3],rz=a[4],gray=True)
if K=='2':
    stage('#0f5a49','#0f5a49');light(-13,-19,17,7,6200,'#fff1dc');light(15,-14,8,9,1700,'#ffd9a8');ws=.48
    e=emp(0,0,F+4.75);phone(5.3,9.5,'t-f.png',e);a=emp(0,.15,F+9.95);awning(7.4,2.3,1.35,8,a)
    c=crate(3.85,-1.3,F,2.6,1.15,1.7,rz=-8)
    for n,x,y,z,h in(('v_lettuce',3.3,-1.0,.55,1.9),('v_banana',4.35,-1.0,.7,1.4),('v_tomato',3.55,-1.6,.55,1.35),('v_orange2',0,0,0,0),('v_lemon',4.4,-1.7,.55,1.2)):
        if h:prod(n,x,y,F+z,h=h,rz=-6)
    prod('rice',-3.75,-.5,F,h=2.9,rz=8);prod('oil',-4.6,-1.5,F,h=2.1,rz=8);prod('tide',-3.4,-1.8,F,h=1.6,rz=10);prod('samoli',-2.0,-2.7,F,h=1.5,rz=4)
if K=='3':
    stage('#f7ead2','#f7ead2');light(-13,-20,17,7,4300,'#fff6e8');light(15,-14,9,10,1300,'#ffe7c6');ws=.6
    B=F;bag(0,0,B,6.6,4.4,2.6,logo=.4,lz=.54)
    T=B+4.4
    for n,x,y,z,h,r in(('rice',-2.0,.95,-.8,4.9,5),('flour',.45,1.0,-.6,4.5,0),('clx',2.35,1.0,-.9,4.6,-6),
        ('oil',-.75,.6,-1.0,4.3,3),('pasta',1.4,.5,-1.2,3.7,-4),('v_lettuce',-1.75,.1,-.6,2.6,4),('tide',2.2,.1,-1.0,2.7,-7),
        ('samoli',-.95,-.35,-.95,2.9,-4),('dor',1.05,-.3,-1.0,2.7,7),('v_banana',-2.05,-.75,-.7,1.75,-4),('tom',.1,-.7,-1.0,2.1,2),('bue',1.95,-.8,-.25,.95,-12)):prod(n,x,y,T+z,h=h,ry=r)
    prod('rabbox',-3.85,-1.9,B,w=2.5,rz=6);prod('v_tomato',-2.5,-3.0,B,w=1.8);prod('v_cucumber',-4.3,-3.4,B,w=1.7,rz=5)
    prod('ulk',.35,-3.1,B,w=1.9,rz=-3)
if K=='4':
    stage('#12614f','#12614f');light(-13,-19,17,7,6000,'#fff1dc');light(15,-14,8,9,1500,'#ffd9a8');ws=.42
    e=emp(2.35,0,F+4.75,rz=-7);phone(4.85,9.7,'t-u.png',e)
    # دبوس الموقع
    g=emp(-.62,-2.4,-5.55+.05,rz=10);g.scale=(.55,.55,.55);o=mat('#e2701c',.25,coat=.6);v=[];Fc=[];pr=[(.02,-1.75),(.3,-1.2),(.72,-.45),(.98,.15),(1.05,.6),(.98,1.02),(.74,1.4),(.4,1.62),(.02,1.7)]
    n=48
    for r_,z_ in pr:v+=[(r_*cos(2*pi*i/n),r_*.62*sin(2*pi*i/n),z_) for i in range(n)]
    for k in range(len(pr)-1):Fc+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
    p=ob('pin',v,Fc,o,g,smooth=True);q=p.modifiers.new('s','SUBSURF');q.levels=q.render_levels=2
    disc(0,-.62,.6,.46,mat('#fff8ec',.5),.12,g)
    # بطاقة وعملات (كاش أو شبكة)
    c=emp(-3.35,-1.0,-5.05,rx=-14,ry=-9,rz=8);slab(2.7,1.72,.1,.2,mat('#e9a04f',.35,coat=.5),c,bev=.03);box(-.8,-.07,.12,.5,.05,.4,mat('#f7e3b4',.3,.6),.04,c);box(.35,-.07,-.45,1.4,.03,.13,mat('#fff4e2',.5),.02,c)
    for i in range(4):
        bpy.ops.mesh.primitive_cylinder_add(vertices=72,radius=.55,depth=.16,location=(-1.75+.03*(i%2),-1.8,F+.08+i*.17));t=bpy.context.object;t.data.materials.append(mat('#d9b25a' if i%2 else '#cfd3d2',.3,.85));q=t.modifiers.new('b','BEVEL');q.width=.03;q.segments=3
    # بديل: منتج ناقص ← اقتراح
    box(-2.95,.2,-.62,4.3,1.5,.16,mat('#c98a4b',.6),.04)
    prod('oreo',-1.85,-.1,-.54,w=1.75,gray=True);prod('ulk',-4.1,-.1,-.54,w=1.75)
if K=='5':
    stage('#0c4a3c','#0c4a3c',back=5);light(-12,-19,10,9,4300,'#ffe9c9');light(13,-16,2,10,1700,'#ffcf98');ws=.5
    a=emp(0,2.6,9.9);awning(13.6,5.0,2.6,9,a,val=1.0)
    disc(0,1.9,3.55,2.05,mat('#fffaf0',.5),.4);disc(0,2.05,3.55,2.22,mat('#e2701c',.4),.3);img('emb.png',0,1.66,3.55,3.1)
    for x in(-3.9,3.9):
        l=D.lights.new('sp','SPOT');l.energy=1500;l.spot_size=R(75);l.spot_blend=.9;l.shadow_soft_size=.5;l.color=lin('#ffd9a0')[:3];o=D.objects.new('sp',l);sc.collection.objects.link(o);o.location=(x,-.5,6.4);o.rotation_euler=(Vector((x*.8,3.5,-3))-o.location).to_track_quat('-Z','Y').to_euler()
if K=='5':
    box(0,-.2,F+.2,13.5,4.6,.5,mat('#c98a4b',.5),.08);box(0,-2.3,F-2.2,13.5,.3,4.4,mat('#a9682f',.65),.05)
    C5=F+.45;bag(-3.5,-.5,C5,2.5,2.0,1.2,logo=.5)
    for n,x,y,z,h,r in(('rice',-4.05,.1,1.4,1.75,5),('v_lettuce',-3.15,-.1,1.4,1.5,-4),('samoli',-3.75,-.55,1.4,1.3,-5),('dor',-2.85,-.5,1.4,1.2,7)):prod(n,x,y,C5+z,h=h,ry=r)
    crate(3.5,-.6,C5,2.9,1.0,1.4,rz=-5)
    for n,x,y,z,h in(('v_banana',2.8,-.3,.6,1.45),('v_grapes_green',4.25,-.3,.65,1.4),('v_tomato',2.95,-.8,.45,1.2),('v_lemon',4.1,-.8,.45,1.2)):prod(n,x,y,C5+z,h=h)
    m=mat('#ff8a2a',.3,coat=.5,e=.15);P=[(0,2.2),(1.05,1.05),(.42,1.05),(.42,0),(-.42,0),(-.42,1.05),(-1.05,1.05)];n=len(P)
    t=ob('up',[(a,-.25,b) for a,b in P]+[(a,.25,b) for a,b in P],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m);t.location=(0,-.9,C5+.12);q=t.modifiers.new('b','BEVEL');q.width=.09;q.segments=4
if K=='6':
    zz,rr_,bk=-6.4,4,7
    P=[(-34,zz)]+[(bk-rr_+rr_*sin(R(q)),zz+rr_-rr_*cos(R(q))) for q in range(0,91,6)]+[(bk,46)]
    for x0,x1,col in((-60,0,'#0f5a49'),(0,60,'#6d7279')):ob('w',[(x,y,q) for y,q in P for x in(x0,x1)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(P)-1)],mat(col,.95),smooth=True)
    light(-13,-19,17,7,5200,'#fff1dc');light(15,-15,9,9,1700,'#eef2f8');ws=.45
    br=mat('#e0b45c',.28,.85);T_=17;L_=2.95;pz=2.55
    def cyl(p,q,r,m):
        p,q=Vector(p),Vector(q);d=q-p;bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=r,depth=d.length,location=(p+q)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m)
        for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
        return o
    def ball(p,r,m):bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=r,location=p);o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_smooth()
    cyl((0,.6,F+.3),(0,.6,pz+.35),.15,br);ball((0,.6,pz+.55),.3,br)
    for r,z,h in((1.35,.12,.24),(.95,.34,.2),(.4,.55,.25)):
        o=cyl((0,.6,F+z-h/2),(0,.6,F+z+h/2),r,br);q=o.modifiers.new('b','BEVEL');q.width=.05;q.segments=3;q.limit_method='ANGLE'
    g=emp(0,.45,pz,ry=T_);box(0,0,0,L_*2+.3,.22,.3,br,.09,g);disc(0,.25,pz,.36,br,.2)
    for sg in(-1,1):
        X=sg*L_*cos(R(T_));Z=pz-sg*L_*sin(R(T_));B=Z-4.55;pm=mat('#e2701c' if sg<0 else '#5e636a',.35,.0,coat=.4)
        ball((X,.45,Z),.17,br)
        for dx,dy in((-1.9,0),(1.9,0),(0,1.55)):cyl((X,.45,Z-.1),(X+dx,.45+dy-.45,B+.28),.028,br)
        pr=[(0.01,-.3),(.7,-.28),(1.4,-.12),(1.85,.12),(2.0,.3),(1.92,.3),(1.75,.16),(1.3,0),(.01,-.1)];n=72;v=[]
        for r,z in pr:v+=[(X+r*cos(2*pi*i/n),.0+r*.8*sin(2*pi*i/n),B+z) for i in range(n)]
        ob('pan',v,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(len(pr)-1) for i in range(n)],pm,smooth=True)
        for f,x,y,z,h in(('rice',-.75,.45,0,2.75),('oil',.45,.55,0,2.6),('tide',1.0,.0,.0,1.75),('samoli',-.6,-.45,.0,1.45),('v_tomato',.62,-.75,.02,1.05)):prod(f,X+x,y,B+z,h=h)
        if sg>0:
            import random;random.seed(4)
            def coin(x,y,z,rx=0,ry=0,i=0):
                bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.36,depth=.11,location=(x,y,z),rotation=(R(rx),R(ry),0));t=bpy.context.object;t.data.materials.append(mat('#e3b64f' if i%3 else '#d9dcdb',.26,.85));q=t.modifiers.new('b','BEVEL');q.width=.025;q.segments=3
            for cx,cy,nn in((-1.5,-.6,8),(1.55,-.55,10),(-.95,-1.2,3),(-.15,-1.42,2),(.65,-1.36,3),(1.25,-1.05,5)):
                for i in range(nn):coin(X+cx+random.uniform(-.03,.03),cy,B+.12+i*.118,i=i)
            for i,(x,y,rx,ry) in enumerate(((2.0,-2.4,0,0),(3.4,-2.9,0,0),(3.9,-2.0,0,0),(2.55,-3.1,0,0),(4.45,-2.8,0,0))):coin(x,y,F+.06,rx,ry,i)
if K=='7':
    F=-9.55;bp=mat('#fff0d2',.9);wd=mat('#c08447',.55);wd2=mat('#a56a33',.6)
    box(0,1.7,-1,16,.2,24,bp,0);box(0,-1,F-.1,30,14,.2,mat('#d9c4a0',.6),0)
    light(-10,-22,14,8,3600,'#fff3e2');light(11,-18,6,9,1500,'#ffe9cd');ws=.55
    box(0,-.55,7.1,16,1.6,5.3,mat('#0f5a49',.7),.1);box(0,-1.42,4.42,16,.14,.22,mat('#e2701c',.4),.05)
    rows=((1.05,2.5),(-3.2,2.9),(-6.75,2.3))
    for z,_ in rows:
        box(0,.2,z-.12,16,3.0,.24,wd,.04);box(0,-1.36,z-.36,16,.12,.62,mat('#0f5a49',.5),.03)
        l=D.lights.new('s','AREA');l.shape='RECTANGLE';l.size=10;l.size_y=.3;l.energy=170;l.color=lin('#ffe6bd')[:3];o=D.objects.new('s',l);sc.collection.objects.link(o);o.location=(0,-1.0,z+3.45)
    box(0,.2,-8.3,16,2.6,2.4,wd2,.04)
    def row(z,items):
        for n,x,h,k,st in items:
            for i in range(k):
                for y in(.55,-.55):prod(n,x+i*st,y+.02*i,z,h=h)
            img('a/t-%s.png'%n,x+(k-1)*st/2,-1.46,z-.36,1.25,emit=.5)
    row(1.05,(('rice',-4.3,2.75,1,1),('fairy',-2.65,2.5,1,1),('flour',-1.0,2.6,1,1),('flour2',.85,2.65,1,1),('oil',2.6,2.6,1,1),('clx',4.25,2.65,1,1)))
    row(-6.75,(('lays',-4.4,1.9,1,1),('dor',-2.75,2.0,1,1),('pepsi',2.75,1.85,1,1),('ulk',4.35,1.0,1,1)))
    prod('ulk',4.35,-.5,-5.72,h=1.0)
    row(-6.75,(('lays2',-.95,1.8,1,1),('coke',.95,1.95,1,1)))
    for x in(-4.75,-2.4,0,2.4,4.75):
        for y in(.6,-.5):prod('tide',x,y,-3.2,h=2.9)
    for x in(-3.55,0,3.55):img('a/t-tide.png',x,-1.52,-3.62,1.72,emit=.6)
    e=emp(0,-3.4,-1.95);phone(3.9,7.8,'t-p.png',e)
    for x,n in((-3.55,('v_tomato','v_cucumber')),(3.55,('v_banana','v_lemon'))):
        crate(x,-3.2,F,3.5,1.1,1.5)
        prod(n[0],x-.75,-3.0,F+.7,h=1.3);prod(n[1],x+.8,-3.1,F+.7,h=1.2)
        for q,dx in zip(n,(-.8,.8)):img('a/t-%s.png'%q,x+dx,-4.12,F+.55,1.0,emit=.5)
sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=S;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.max_bounces=5;c.transparent_max_bounces=24;c.sample_clamp_indirect=4
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='Standard';sc.render.threads_mode='FIXED';sc.render.threads=int(sys.argv[4]) if len(sys.argv)>4 else 4
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=lin(wc);w.node_tree.nodes['Background'].inputs[1].default_value=ws
cam=D.cameras.new('c');co=D.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.lens=75;cam.clip_end=300
p=R(6);co.location=(0,-60*cos(p),60*sin(p));co.rotation_euler=(pi/2-p,0,0)
sc.render.filepath=os.path.abspath('r%s.png'%K);bpy.ops.render.render(write_still=True)

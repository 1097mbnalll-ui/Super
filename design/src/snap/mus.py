import mido,subprocess,numpy as np,wave
R=44100;N=28*R;mid=mido.MidiFile(ticks_per_beat=480);E=[]
def n(ch,p,b,d,v):E.append((int(b*480),1,ch,p,int(v)));E.append((int((b+d)*480),0,ch,p,0))
# 120 نبضة: المشاهد على ٠، ٦، ١٠، ١٦، ٢٢ ثانية = نبضة ٠، ١٢، ٢٠، ٣٢، ٤٤
CH=[(53,57,60,64),(50,57,60,65),(46,53,58,62),(48,55,58,64)]
for bar in range(14):
    b=bar*4;c=CH[bar%4];lv=0 if bar<3 else 1 if bar<5 else 2 if bar<8 else 1 if bar<11 else 2
    if bar==13:
        for p in(41,53,57,60,65,72):n(0,p,b,3.5,88)
        n(1,77,b,2,90);n(9,49,b,2,84);n(9,36,b,.5,112);n(2,29,b,3,104);continue
    for q in((0,1.5,2.5) if lv else(0,2)):
        for p in c:n(0,p+12,b+q,.9 if lv else 1.8,58+lv*8)
    rf=[0,2,3,2,1,3,2,1] if bar%2 else [2,3,1,2,0,2,3,1]
    for i,k in enumerate(rf):
        if lv or i%2==0:n(1,c[k]+24,b+i*.5,.45,66+lv*9+(8 if i%4==0 else 0))
    if lv:
        for q,d in((0,.7),(1.5,.4),(2,.7),(3.5,.4)):n(2,c[0]-12 if c[0]>47 else c[0],b+q,d,94)
    if lv==2:
        for p in(c[1],c[2],c[3]):n(3,p+12,b,3.9,48)
    for i in range(8):
        if bar>=1:n(9,70 if lv<2 else 42,b+i*.5,.1,(38,62)[i%2]+lv*5)
    for q in(0,2) if lv else(0,):n(9,36,b+q,.2,104 if lv else 84)
    if lv==2:n(9,36,b+2.5,.2,78)
    if lv:
        for q in(1,3):n(9,39,b+q,.2,86);n(9,37,b+q,.2,60)
    if bar in(2,4,7,10):
        for i in range(4):n(9,[48,47,45,43][i],b+3+i*.25,.2,78+i*9)
    if bar in(3,5,8,11):n(9,49,b,2,70)
for ch,pr,vol,pan in((0,4,92,54),(1,12,104,76),(2,33,108,64),(3,48,74,64),(9,0,100,64)):
    E+= [(0,2,ch,('p',pr),0),(0,2,ch,(7,vol),0),(0,2,ch,(10,pan),0),(0,2,ch,(91,42),0)]
tr=mido.MidiTrack();mid.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000));l=0
for t,k,ch,p,v in sorted(E,key=lambda e:(e[0],-(e[1]==2),e[1])):
    d=t-l;l=t
    if k==2:tr.append(mido.Message('program_change',channel=ch,program=p[1],time=d) if p[0]=='p' else mido.Message('control_change',channel=ch,control=p[0],value=p[1],time=d))
    else:tr.append(mido.Message('note_on',channel=ch,note=p,velocity=min(127,v),time=d))
mid.save('m.mid')
import glob;sf=(glob.glob('/usr/share/sounds/sf2/FluidR3*')+glob.glob('/usr/share/sounds/sf2/*.sf2'))[0]
subprocess.run(['fluidsynth','-ni','-g','0.7','-r','44100','-F','m.wav',sf,'m.mid'],capture_output=True)
w=wave.open('m.wav');M=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768;M=np.vstack([M,np.zeros((N,2))])[:N];M=M/abs(M).max()*.62
X=np.zeros((N,2));rg=np.random.default_rng(3);T=lambda d:np.arange(int(d*R))/R
def add(t,s,g,p=0):
    i=int(t*R);s=s[:N-i]*g;X[i:i+len(s),0]+=s*(1-max(0,p));X[i:i+len(s),1]+=s*(1+min(0,p))
def nz(d,lo,hi):
    k=int(d*R);f=np.fft.rfft(rg.standard_normal(k));q=np.fft.rfftfreq(k,1/R);f[(q<lo)|(q>hi)]=0;y=np.fft.irfft(f,k);return y/abs(y).max()
def whoosh(t,d=.5,g=.3):u=T(d);add(t,nz(d,300,5200)[:len(u)]*np.sin(np.pi*u/d)**2,g)
def pop(t,f=420,g=.26,p=0):u=T(.12);add(t,np.sin(2*np.pi*(f*u+1500*u*u))*np.exp(-u*34),g,p);v=T(.09);add(t,np.sin(2*np.pi*120*v)*np.exp(-v*40),g,p)
def ding(t,f=1318,g=.2):
    u=T(1);add(t,(np.sin(2*np.pi*f*u)+.5*np.sin(2*np.pi*f*2.01*u)+.25*np.sin(2*np.pi*f*3*u))*np.exp(-u*5),g)
def thud(t,f=62,g=.7):u=T(.3);add(t,np.sin(2*np.pi*(f*u+20*(1-np.exp(-u*30))/30))*np.exp(-u*14),g);add(t,nz(.08,200,3000)*np.exp(-T(.08)*50),g*.5)
whoosh(1.85,.55,.3);thud(2.45,80,.35);ding(3.6);ding(3.72,1760,.16);ding(4.6,1318,.1)
whoosh(5.9,.6,.4);thud(7.05,70,.6)
for i in range(4):pop(7.5+i*.16,360+50*i,.24,-.4)
thud(7.76,95,.35)
whoosh(9.95,.5,.34)
for i in range(12):pop(10.9+i*.2,330+38*i,.2,(-.3,.3)[i%2])
thud(14.2,55,.95);add(14.2,nz(.2,900,6000)*np.exp(-T(.2)*26),.35)
whoosh(15.95,.5,.34)
for i,a in enumerate((17.35,18.0,18.65)):u=T(.04);add(a,np.sin(2*np.pi*1900*u)*np.exp(-u*120),.25);pop(a+.53,520+90*i,.24,.2)
whoosh(18.75,.5,.2);pop(19.78,480,.24,-.3);ding(20.62,1568,.15);whoosh(20.7,.4,.22);pop(21.15,300,.22,-.3)
whoosh(21.95,.5,.36);thud(22.6,75,.5);ding(22.98,1046,.16);pop(23.56,340,.22,-.4);pop(23.76,400,.22,.4);pop(24.3,560,.24)
for i in range(3):pop(25.6+i,620,.09)
Y=M+X*.8;Y=np.tanh(Y*1.25)/np.tanh(1.25);Y*=.86/abs(Y).max();f=int(.35*R);Y[-f:]*=np.linspace(1,0,f)[:,None]
o=wave.open('a.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(R);o.writeframes((Y*32767).astype(np.int16).tobytes());o.close();print('ok',abs(M).max(),abs(X).max())

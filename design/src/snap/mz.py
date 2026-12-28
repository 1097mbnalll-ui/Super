import mido,subprocess,numpy as np,wave,glob,os,sys
from scipy import signal as sg
from concurrent.futures import ThreadPoolExecutor
R=44100;N=28*R;rg=np.random.default_rng(11)
MS=next(iter(glob.glob('/usr/share/sounds/sf3/MuseScore_General*.sf3')),None);FL='/usr/share/sounds/sf2/FluidR3_GM.sf2';MS=MS or FL
# ١٢٠ نبضة، المازورة = ثانيتين. t = المازورة*2 + موضع السدس عشر*0.125
Tk={}
def trk(n,prog,sf=MS,ch=0):Tk[n]=dict(p=prog,sf=sf,ch=ch,e=[])
DL=[]
def nt(n,bar,s,d,p,v,hum=.006):
    if n=='per' and p in(64,66):DL.append((max(0,bar*2+s*.125+rg.normal(0,.002)),v));return
    t=max(0,bar*2+s*.125+rg.normal(0,hum));Tk[n]['e'].append((t,d*.125,int(p),int(np.clip(v+rg.normal(0,3),8,127))))
trk('oud',24);trk('oud2',25);trk('qan',15);trk('harp',46);trk('str',48);trk('vln',40);trk('piz',45);trk('ney',73);trk('bass',32);trk('per',0,ch=9);trk('per2',0,FL,9);trk('one',0,ch=9);Tk['one']['e']=[(.0,1,64,118)]
# اللحن: ٣-٣-٢ خليجي، سؤال وجواب
A=[(0,3,69),(3,3,69),(6,2,70),(8,2,69),(10,2,67),(12,4,65)]
B=[(0,3,67),(3,3,67),(6,2,69),(8,2,67),(10,2,65),(12,4,62)]
C=[(0,3,65),(3,3,65),(6,2,67),(8,2,69),(10,2,72),(12,4,69)]
D=[(0,3,67),(3,3,65),(6,2,64),(8,2,67),(10,2,64),(12,4,60)]
E_=[(0,3,70),(3,3,70),(6,2,72),(8,2,70),(10,2,69),(12,2,67),(14,2,64)]
def oud(bar,mel,v=100,tr=True,o=0):
    for i,(s,d,p) in enumerate(mel):
        acc=v+(10 if s in(0,3,6,12) else -4)
        if s in(0,6,12):nt('oud',bar,s-.32,.35,p+o-(1 if p%12 in(10,5,0) else 2),acc-34,.002)   # زخرفة ريشة
        if d>=4 and tr:
            for k in range(8):nt('oud',bar,s+k*.5,.55,p+o,acc-6-(0 if k%2==0 else 16)+k,.002)     # رشّ
        else:nt('oud',bar,s,d*.95,p+o,acc);
        if d==3:nt('oud',bar,s+2,.9,p+o,acc-30)
        nt('oud2',bar,s,d*.9,p+o-12,acc-22)
CH=dict(Dm=(38,[62,65,69]),Bb=(34,[62,65,70]),F=(41,[60,65,69]),C=(36,[60,64,67]))
H=['Dm','Bb','C','Dm','Bb','F','C','Dm','Bb','F','C','Dm','E','Dm']
def bass(bar,c,v=100):
    r=CH[c][0]
    for s,d,o,q in((0,2.6,0,8),(3,2.4,0,0),(6,1.6,7,-6),(8,2.4,0,4),(11,2,0,-2),(14,1.6,12 if r<40 else 7,-8)):nt('bass',bar,s,d,r+o,v+q,.004)
def strings(bar,c,v=74):
    for p in CH[c][1]:nt('str',bar,0,15.5,p,v,.01);nt('str',bar,0,15.5,p+12,v-14,.01)
def stab(bar,ss,ps,v=104):
    for s in ss:
        for p in ps:nt('vln',bar,s,1.1,p,v-6,.004);nt('piz',bar,s,1.2,p,v)
DUM,DM2,TEK,KA,SL=64,66,62,60,61
def perc(bar,lv):
    # دم-دم-تك ٣٣٢ + زخارف كا
    for s in(0,3,8,11):nt('per',bar,s,1,DUM,(108 if s in(0,8) else 92)-(0 if lv else 14),.003)
    for s in(6,14):nt('per',bar,s,1,TEK,104,.003)
    if lv:
        for s in(2,4,5,7,10,12,13,15):nt('per',bar,s,.8,KA if s%2 else SL,56+rg.integers(0,16),.004)
        for s in range(16):nt('per2',bar,s,.5,70,(62,34,48,36)[s%4],.004)
        for s in(4,12):nt('per2',bar,s,1,54,78,.004)
def clap(bar,lv):
    # تصفيق خليجي: صفّين يردون على بعض
    for s in((4,12) if lv==0 else(2,4,6,10,12,14)):
        for k in range(3):nt('per2',bar,s+rg.uniform(-.06,.1),1,39,(92 if s in(4,12) else 64)-k*12,.006)
    if lv>1:
        for s in(3,7,11,15):nt('per2',bar,s,1,39,46,.008)
# ٠–٦: العود لحاله يخطف من أول لحظة، والتصفيق يبني
oud(0,A,104);clap(0,0)
for s in(0,8):nt('per',0,s,1,DUM,84)
oud(1,B,104);clap(1,1);perc(1,0);bass(1,'Bb',88)
for k in range(24):nt('oud',2,k*.5,.55,[67,69,70,72][k//6],72+k*1.4-(k%2)*10,.002)
nt('oud',2,12,3,73,112);clap(2,1);perc(2,1);bass(2,'C',92)
for p in(60,64,67):nt('str',2,0,12,p,46+p%7,.01)
for i in range(8):nt('per',2,12+i*.5,.5,[60,61,60,62,64,62,64,66][i],74+i*6,.002)
# ٦–١٦: الجملة كاملة
for b,m in((3,A),(4,B),(5,C),(6,D),(7,A)):
    oud(b,m,102);bass(b,H[b],104);strings(b,H[b],70 if b<5 else 80);perc(b,1);clap(b,2 if b>=5 else 1)
    ps=CH[H[b]][1]
    if b in(4,6):stab(b,(13,14.5),[p+12 for p in ps[1:]])
    if b in(3,5,7):
        for i,s in enumerate(range(0,16,2)):nt('qan',b,s+1,1.6,ps[(i*2)%3]+(24 if i%4>1 else 12),70+(i%2)*10)
    if b>=5:
        for s,d,p in m:nt('vln',b,s,d*.97,p+12,84 if s in(0,6,12) else 74,.008)
for i in range(4):nt('per',7,14+i*.5,.5,[60,62,64,66][i],90+i*6,.002)
# ١٦–٢٢: يهدأ، القانون والناي
for b in(8,9,10):
    r,ps=CH[H[b]];ar=[0,1,2,1,2,0,1,2,0,2,1,2,0,1,2,1]
    for s in range(16):nt('qan',b,s,1.8,ps[ar[s]]+12+(12 if s%8>4 else 0),84-(s%2)*16+(6 if s in(0,3,6,8,11,14) else 0),.003)
    for s in(0,6,8):nt('harp',b,s,4,ps[0]-12 if s!=6 else ps[2]-12,76)
    nt('bass',b,0,5,r,92);nt('bass',b,6,5,r,82);nt('bass',b,11,4,r+7 if r<40 else r,80)
    for s in(4,12):nt('per2',b,s,1,39,60);nt('per',b,s,1,TEK,62)
    for s in range(0,16,2):nt('per2',b,s,.5,70,46)
    for s in(0,8):nt('per',b,s,1,DUM,80)
for b,L in((8,[(0,6,74),(6,2,72),(8,4,70),(12,4,72)]),(9,[(0,6,72),(6,2,69),(8,4,67),(12,4,69)]),(10,[(0,4,67),(4,4,72),(8,3,76)])):
    for s,d,p in L:nt('ney',b,s,d*1.02,p,86,.012)
for k in range(16):nt('oud',10,8+k*.5,.55,[67,69,70,72][k//4]+0,66+k*2.6-(k%2)*8,.002);
for i in range(16):nt('per',10,8+i*.5,.5,[60,61,62,64][i//4],52+i*4,.002)
for p in(60,64,67,72):nt('str',10,4,11.5,p,72,.01)
# ٢٢–٢٨: الختام
oud(11,A,108);oud(11,A,84,False,12);oud(12,E_,108,False);oud(12,E_,84,False,12)
for b,m in((11,A),(12,E_)):
    perc(b,1);clap(b,2)
    for s,d,p in m:nt('vln',b,s,d*.97,p+12,96,.006);nt('vln',b,s,d*.97,p,84,.006)
bass(11,'Dm',108);strings(11,'Dm',88)
for s,r in((0,34),(3,34),(6,41),(8,36),(11,36),(14,36)):nt('bass',12,s,2.4,r,106)
for p in(62,65,70):nt('str',12,0,7.8,p,88);nt('str',12,0,7.8,p+12,76)
for p in(60,64,67):nt('str',12,8,7.6,p,94);nt('str',12,8,7.6,p+12,82)
for p in(50,57,62,65,69,74):nt('str',13,0,7,p,98);nt('piz',13,0,3,p,112)
for i,p in enumerate((38,45,50,57,62,65,69,74)):nt('oud',13,i*.14,10,p,112,.001);nt('harp',13,i*.2,10,p+12,84,.001)
nt('bass',13,0,8,38,114)
for x in(DUM,DM2,TEK):nt('per',13,0,1,x,116)
for k in range(4):nt('per2',13,.05*k,1,39,108-k*10)
nt('per2',13,0,6,49,82)
# توقيع صوتي: ثلاث نغمات
for s,p in((6,69),(8,70),(10,69)):nt('oud',13,s,2,p,96);nt('qan',13,s,3,p+12,80)
for k in range(5):nt('oud',13,12+k*.0+k*.5,.6,62,92-k*12,.002)
nt('qan',13,12,4,74,86);nt('per',13,12,1,DUM,96);nt('per2',13,12,1,39,86)
os.makedirs('st',exist_ok=True)
def ren(n):
    q=Tk[n];m=mido.MidiFile(ticks_per_beat=960);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000));ev=[(0,0,mido.Message('program_change',channel=q['ch'],program=q['p']))]
    for t,d,p,v in q['e']:ev+=[(int(t*1920),2,mido.Message('note_on',channel=q['ch'],note=p,velocity=v)),(int((t+max(.03,d))*1920),1,mido.Message('note_off',channel=q['ch'],note=p))]
    l=0
    for t,_,x in sorted(ev,key=lambda e:e[:2]):x.time=t-l;l=t;tr.append(x)
    m.save(f'st/{n}.mid');subprocess.run(['fluidsynth','-ni','-g','0.5','-R','0','-C','0','-r','44100','-F',f'st/{n}.wav',q['sf'],f'st/{n}.mid'],capture_output=True)
    w=wave.open(f'st/{n}.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768;return n,np.vstack([a,np.zeros((N,2))])[:N]
S=dict(ThreadPoolExecutor(4).map(ren,Tk))
f=lambda x,k,hz,o=2:sg.sosfilt(sg.butter(o,hz,k,fs=R,output='sos'),x,axis=0)
def bell(x,hz,db,q=1.):
    A_=10**(db/40);w=2*np.pi*hz/R;al=np.sin(w)/(2*q);b=[1+al*A_,-2*np.cos(w),1-al*A_];a=[1+al/A_,-2*np.cos(w),1-al/A_];return sg.lfilter(np.array(b)/a[0],np.array(a)/a[0],x,axis=0)
def rms(x):
    y=np.abs(x).max(1);return np.sqrt((x[y>1e-3]**2).mean()) if (y>1e-3).any() else 1
def ir(d,lo,hi):
    n=int(d*R);x=rg.standard_normal((n,2))*np.exp(-6.9*np.arange(n)/n)[:,None];x=f(f(x,'high',lo),'low',hi);return x/np.sqrt((x**2).sum(0))
def rev(x,I,pre=.018):
    y=np.stack([sg.fftconvolve(x[:,c],I[:,c])[:N] for c in(0,1)],1);k=int(pre*R);return np.vstack([np.zeros((k,2)),y])[:N]
def pan(x,p,w=1.):
    m=x.mean(1,keepdims=True);x=m+(x-m)*w;a=(p+1)*np.pi/4;return x*np.array([np.cos(a),np.sin(a)])*1.414
#         مستوى  مكان  تصفية  صدى
MX=dict(oud=(.150,-.06,120,.13),oud2=(.050,.3,110,.10),qan=(.058,.38,260,.26),harp=(.046,-.4,120,.26),str=(.056,0,190,.30),vln=(.054,-.22,280,.28),piz=(.052,.2,160,.22),ney=(.082,.05,300,.36),bass=(.125,0,34,.0),per=(.085,-.18,90,.12),dum=(.120,-.04,45,.09),per2=(.075,.14,240,.12))
o1=S.pop('one')[:int(.6*R)].mean(1);r_=146.8/259.1;o1=np.interp(np.arange(int(len(o1)/r_))*r_,np.arange(len(o1)),o1)
o1*=np.exp(-np.arange(len(o1))/R*7);o1/=np.abs(o1).max();DS=np.zeros((N,2))
for t,v in DL:
    i=int(t*R);x=o1[:N-i]*(v/110)**1.6;DS[i:i+len(x)]+=x[:,None]
S['dum']=DS
S['oud']=bell(bell(S['oud'],210,2.5),2900,3.,.8);S['vln']=bell(S['vln'],3200,-2.5);S['bass']=bell(S['bass'],850,3);S['dum']=bell(S['dum'],1900,3);S['per2']=bell(S['per2'],1400,1.5)
room=ir(.5,250,7500);hall=ir(1.7,280,6500);dry=np.zeros((N,2));wr=dry.copy();wh=dry.copy()
kick=np.zeros(N)  # دم عميق تحت الإيقاع اليدوي
def sub(t,g):
    u=np.arange(int(.24*R))/R;s=np.sin(2*np.pi*(52*u+34*(1-np.exp(-u*42))/42))*np.exp(-u*13)*g;i=int(t*R);s=s[:N-i];kick[i:i+len(s)]+=s
for b in(3,4,5,6,7,11,12):
    for s in(0,3,8,11):sub(b*2+s*.125,.30 if s in(0,8) else .2)
sub(26,.4)
env=np.abs(kick);env=sg.lfilter([1],[1,-np.exp(-1/(.07*R))],env);duck=1-.32*env/env.max()
for n,x in S.items():
    g,p,lo,rv=MX[n];x=pan(f(x,'high',lo),p)*g/rms(x)
    if n in('str','vln','bass'):x=x*duck[:,None]
    dry+=x;wr+=x*rv*.9;wh+=x*rv
MUS=dry+rev(wr,room)*.75+rev(wh,hall)*.95+kick[:,None]
np.save('mus.npy',MUS)
# المؤثرات من النسخة السابقة، مدوزنة على مقام اللحن
s=open('mus.py').read();s=s[s.index("X=np.zeros"):s.index("Y=M+X")].replace('1318','1174.7').replace('1568','1760').replace('1046','1174.7')
g={'np':np,'R':R,'N':N};exec(s,g);X=g['X']
Y=MUS/rms(MUS)*.16;X=X*.42
Y=Y+X
Y=f(Y,'high',30);Y=bell(bell(Y,330,-2.5,.8),3300,3.2,.7);Y=Y+f(Y,'high',7000)*.3;Y[26*R:]*=.72
env=sg.filtfilt(*sg.butter(1,18,fs=R),np.abs(Y).max(1));gr=np.minimum(1,(.42/np.maximum(env,1e-6))**.45);Y=Y*gr[:,None]
Y=np.tanh(Y*1.35)/np.tanh(1.35);pk=np.abs(Y).max();Y=Y/pk*.84;q=int(.25*R);Y[-q:]*=np.linspace(1,0,q)[:,None];Y[:60]*=np.linspace(0,1,60)[:,None]
o=wave.open('a2.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(R);o.writeframes((Y*32767).astype(np.int16).tobytes());o.close()

bp=lambda x:f(f(x,'high',350),'low',3500)
LD={'oud':(.150,-.06,120),'vln':(.054,-.22,280),'ney':(.082,.05,300),'qan':(.058,.38,260)}
lead={k:bp(pan(f(S[k],'high',v[2]),v[1])*v[0]/rms(S[k])) for k,v in LD.items()};tot=bp(MUS)
E=lambda x,i:np.sqrt((x[i*2*R:(i+1)*2*R]**2).mean())+1e-9
print('lead vs rest dB',[round(20*np.log10(E(sum(lead[k] for k in(('ney','qan') if i in(8,9,10) else ('oud','vln'))),i)/E(tot-sum(lead[k] for k in(('ney','qan') if i in(8,9,10) else ('oud','vln'))),i)),1) for i in range(14)])
print('stems',{k:round(float(rms(v)),3) for k,v in S.items()})
print('bars dB',[round(20*np.log10(np.sqrt((Y[i*2*R:(i+1)*2*R]**2).mean())),1) for i in range(14)])
P=np.abs(np.fft.rfft(Y.mean(1)))**2;q=np.fft.rfftfreq(N,1/R);T=P.sum();print('bands',{f'{a}-{b}':round(10*np.log10(P[(q>=a)&(q<b)].sum()/T),1) for a,b in((30,80),(80,200),(200,500),(500,2000),(2000,5000),(5000,16000))})

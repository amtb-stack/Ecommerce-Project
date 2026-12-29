# "Balang Terakhir" - lagu trailer asal: joget raya moden, D major, 132 BPM, rasa triplet (12/8). Disintesis sepenuhnya.
import numpy as np, json
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; Q=60/132; TK=Q/3; rng=np.random.default_rng(30)
BAR=json.load(open('masa.json')); T=BAR['T']; END=T[-1]; N=int((END+2)*SR)
bus={k:np.zeros((N,2)) for k in('dram','bass','gambus','akor','biola','pad','fx')}
NOTE={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def hz(n):
    a=0; m=NOTE[n[0]]; i=1
    while n[i] in '#b': m+=1 if n[i]=='#' else -1; i+=1
    return 440*2**((m+12*(int(n[i:])+1)-69)/12)
def filt(x,kind,f,o=2): return sosfilt(butter(o,np.array(f)/(SR/2),kind,output='sos'),x)
def put(b,x,t,v=1,pan=0):
    i=int(round(t*SR))
    if i<0 or i>=N: return
    x=x[:N-i]; a=(pan+1)*np.pi/4; bus[b][i:i+len(x),0]+=x*v*np.cos(a)*1.414; bus[b][i:i+len(x),1]+=x*v*np.sin(a)*1.414
def env(n,a,r):
    e=np.ones(n); a=max(1,int(a*SR)); r=min(n-1,max(1,int(r*SR))); a=min(a,n); e[:a]=np.linspace(0,1,a); e[-r:]*=np.linspace(1,0,r)**1.5; return e
KS={}
def petik(f,d,terang=.5):                      # tali dipetik (Karplus-Strong)
    key=(round(f,2),round(d,3),terang)
    if key in KS: return KS[key]
    p=SR/f; L=int(p); n=int(d*SR); b=rng.uniform(-1,1,L); b=filt(np.r_[b,b],'low',min(9000,2500+terang*9000),1)[L:]; k=int(L*.18); b=b-np.roll(b,k)*.7
    out=np.empty(n); buf=b.copy(); g=.996-.0016*(f/440); i=0
    while i<n:
        m=min(L,n-i); out[i:i+m]=buf[:m]; buf=g*(.5+.5*terang*.6)*buf+g*(.5-.5*terang*.6)*np.roll(buf,1); i+=L
    r=p/(L+.5-.3*terang); idx=np.arange(n)*1/r; out=np.interp(np.clip(idx,0,n-1),np.arange(n),out)
    KS[key]=out*env(n,.001,.04); return KS[key]
def gambus(n,t,d,v=1,pan=-.25):
    f=hz(n); x=petik(f*.9985,min(1.6,d+.5),.55)
    y=petik(f*1.0022,min(1.6,d+.5),.45); z=x[:len(y)]+y[:len(x)]; z=z+.5*filt(z,'band',[180,420],1); put('gambus',z,t+rng.normal(0,.003),.30*v,pan)
def tremolo(n,t,d,v=1):
    s=TK/2; k=0
    while k*s<d-.01: gambus(n,t+k*s,s,v*(.6+.4*(k%2==0)+rng.uniform(-.06,.06))); k+=1
def reed(f,d,cut,vib=0,det=(.9965,1,1.0035)):
    n=int(d*SR); t=np.arange(n)/SR; x=np.zeros(n)
    w=1+vib*.006*np.sin(2*np.pi*5.6*t)*np.clip(t*5-.5,0,1)
    for k in det:
        ph=np.cumsum(f*k*w)/SR+rng.random(); h=int(min(24,cut*1.6/f))
        for m in range(1,h+1): x+=np.sin(2*np.pi*m*ph)/m**1.05*(1/(1+(m*f/cut)**2))
    return x/len(det)
def akordion(n,t,d,v=1,pan=.22): x=reed(hz(n),d+.03,3600); x*=env(len(x),.014,.05); put('akor',x,t,.17*v,pan)
def biola(n,t,d,v=1,pan=.05):
    x=reed(hz(n),d+.06,4200,1,(.998,1.002)); x=x*.5+filt(x,'band',[900,3200],1)*.9; x*=env(len(x),.035,.08); put('biola',x,t,.16*v,pan)
def bass(n,t,d,v=1):
    f=hz(n); m=int(d*SR); q=np.arange(m)/SR; x=np.sin(2*np.pi*f*q)+.45*np.sin(4*np.pi*f*q)*np.exp(-q*5)+.2*np.sin(6*np.pi*f*q)*np.exp(-q*9); x=np.tanh(x*1.5*np.exp(-q*2.2)); put('bass',x*env(m,.004,.04),t,.34*v)
# ---- gendang
def nois(d): return rng.uniform(-1,1,int(d*SR))
def membran(f,d,drop=1.5,dec=12): t=np.arange(int(d*SR))/SR; fr=f*(1+(drop-1)*np.exp(-t*55)); ph=2*np.pi*np.cumsum(fr)/SR; return sum(a*np.sin(ph*k)*np.exp(-t*dec*k**.7) for k,a in((1,1),(1.59,.45),(2.14,.28),(2.65,.15)))
BUM=[membran(f,.34,1.5,13)+.25*filt(nois(.34),'low',900)*np.exp(-np.arange(int(.34*SR))/SR*60) for f in(158,171,149,183)]
def slap(f): n=.2; t=np.arange(int(n*SR))/SR; return filt(nois(n),'band',[1300,5200])*np.exp(-t*48)*1.5+membran(f,n,1.1,34)*.55
PAK=[slap(f) for f in(390,430,365,460)]
def kompang(kind,t,v=1):                      # empat pemain, sedikit tidak serentak
    for i,p in enumerate((-.6,-.2,.25,.6)): put('dram',(BUM if kind=='b' else PAK)[(i+rng.integers(2))%4],t+abs(rng.normal(0,.0045)),v*(.2 if kind=='b' else .17)*rng.uniform(.85,1.1),p)
def kick(t,v=1): n=int(.42*SR); q=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(48+110*np.exp(-q*38))/SR)*np.exp(-q*8.5); x[:200]+=rng.uniform(-1,1,200)*.25; put('dram',np.tanh(x*1.7),t,.52*v)
def tepuk(t,v=1):
    for d in(0,.011,.023): x=filt(nois(.16),'band',[900,3800])*np.exp(-np.arange(int(.16*SR))/SR*(80 if d<.02 else 26)); put('dram',x,t+d,.30*v,rng.uniform(-.3,.3))
def shaker(t,v=1): n=int(.07*SR); x=filt(nois(.07),'high',6000)*np.sin(np.linspace(0,np.pi,len(nois(.07))))**2; put('dram',x,t,.11*v,.45)
def simbal(t,v=1,d=1.6): q=np.arange(int(d*SR))/SR; x=filt(nois(d),'high',4200)*np.exp(-q*3)+.3*filt(nois(d),'band',[2500,4500])*np.exp(-q*5); put('fx',x,t,.22*v)
def gong(t,v=1): q=np.arange(int(2.6*SR))/SR; x=sum(a*np.sin(2*np.pi*f*q+3*np.exp(-q*4)*np.sin(2*np.pi*3*q)*.2)*np.exp(-q*k) for f,a,k in((73.4,1,1.2),(146.4,.6,1.7),(199,.4,2.2),(286,.25,3),(391,.13,4))); put('fx',np.tanh(x),t,.42*v)
def naik(t0,t1,v=1): n=int((t1-t0)*SR); q=np.linspace(0,1,n); x=rng.uniform(-1,1,n); a=filt(x,'band',[500,1500]); b=filt(x,'band',[1500,6000]); put('fx',(a*(1-q)+b*q)*q**2.2,t0,.34*v)
# ---- corak, satu sukatan = 2 beat = 6 triplet
def rentak(t,lv=2,isi=False):
    """1 ringan, 2 joget penuh, 3 kemuncak"""
    P=['b..p.p','b.pb.p']; m=int(round(t/(2*Q)))%2
    for k,c in enumerate(P[m]):
        if c!='.': kompang('b' if c=='b' else 'p',t+k*TK,(1 if k in(0,3) else .75)*(.6 if lv==1 else 1))
    if lv>=2:
        kick(t,.9); 
        if lv==3: kick(t+Q,.9); kick(t+Q-TK,.45); tepuk(t+Q)
        else: tepuk(t+Q,.55)
    for k in range(6): shaker(t+k*TK,(1 if k%3==0 else .55)*(1 if lv>1 else .6))
    if isi:
        for k in range(6): kompang('p',t+Q+k*TK/2,.45+.1*k)
def bs(r,t,v=1): n=r+'2'; f={'D':'A2','G':'D2','A':'E2','B':'F#2','E':'B1'}[r[0]]; bass(n,t,Q*.95,v); bass(f if r[0]!='D' else 'A1',t+Q,2*TK*.95,v*.85); bass(n,t+Q+2*TK,TK*.9,v*.7)
CH={'D':['D4','F#4','A4'],'G':['D4','G4','B4'],'A':['C#4','E4','A4'],'B':['D4','F#4','B4'],'Dm':['D4','F4','A4'],'Gm':['D4','G4','Bb4']}
def cak(c,t,v=1,lagi=True):
    for k in((2,3,5) if lagi else (3,)):
        for n in CH[c]: akordion(n,t+k*TK,TK*.6,.55*v)
def lagu(mel,t,fn,v=1,okt=0,leg=.95):
    for n,d in mel:
        if n!='-': fn(n[:-1]+str(int(n[-1])+okt),t,d*TK*leg,v)
        t+=d
        t+=d*TK-d
M=2*Q
A=[('D',[('F#5',2),('G5',1),('A5',2),('F#5',1)]),('D',[('A5',1),('B5',1),('A5',1),('F#5',2),('D5',1)]),('G',[('B5',2),('B5',1),('D6',2),('B5',1)]),('A',[('A5',4),('-',1),('A5',1)]),
   ('D',[('D6',2),('C#6',1),('B5',2),('A5',1)]),('B',[('F#5',1),('G5',1),('F#5',1),('D5',2),('F#5',1)]),('A',[('E5',2),('F#5',1),('G5',1),('F#5',1),('E5',1)]),('D',[('D5',4),('A5',1),('B5',1)])]
B=[('D',[('D6',1),('D6',1),('D6',1),('A5',2),('F#5',1)]),('G',[('B5',1),('D6',1),('B5',1),('G5',2),('B5',1)]),('A',[('A5',1),('C#6',1),('E6',1),('D6',2),('C#6',1)])]
S=[('Dm',[('A5',1),('Bb5',1),('C#6',1),('D6',1),('C#6',1),('Bb5',1)]),('Gm',[('D6',1),('E6',1),('F6',1),('E6',1),('D6',1),('C#6',1)]),('A',[('A5',1),('C#6',1),('E6',1),('A5',1),('E6',1),('G6',1)])]
# 0: senja, telefon berdering. gambus gentar di jauh
for n in('D3','A3'): tremolo(n,T[0]+Q*.0,4*Q-.05,.42)
for k,n in enumerate(['A4','Bb4','A4','F#4','D4']): gambus(n,T[0]+2*Q+k*TK,TK,.55)
for k in range(6): kompang('p',T[0]+3*Q+k*TK/2,.25+.13*k)
naik(T[0]+2*Q,T[1],.8)
# 1-4: lagu utama
gong(T[1]); simbal(T[1])
for i in range(8):
    c,m=A[i]; t=T[1]+i*M; rentak(t,2,i in(3,7)); bs(c,t); cak(c,t); lagu(m,t,akordion,1.0)
    lagu(m,t,gambus,.75)
    if i>=4: lagu(m,t,biola,.55)
# 5: tiga kampung (3 sukatan) naik setangga
for i,(c,ns) in enumerate((('G','B5'),('A','C#6'),('B','D6'))):
    t=T[5]+i*M; rentak(t,2,i==2); bs(c,t); cak(c,t); simbal(t,.5,.8)
    lagu([(ns,2),(ns,1),(ns,2),({'B5':'D6','C#6':'E6','D6':'F#6'}[ns],1)],t,akordion); lagu([(ns,2),(ns,1),(ns,2),(ns,1)],t,gambus,.8,-1); lagu([(ns,6)],t,biola,.6)
# 6: langgar - lagu tergelincir, lalu gulung ke kemuncak
t=T[6]; kick(t); bass('D2',t,Q*.8); [akordion(n,t,TK*1.5,.8) for n in CH['D']]
for k,n in enumerate(['A5','G#5','G5','F#5','F5','E5']): gambus(n,t+Q+k*TK*.5,TK*.5,.5,.1)
for k in range(12): kompang('p',t+2*Q+k*TK/2,.2+.075*k)
for k in range(2): kick(t+2*Q+k*Q,.7)
[biola(n,t+2*Q,2*Q-.06,.5) for n in('A4','C#5','E5','G5')]; naik(t+Q,T[7],1.1)
# 7: MOTOR PADU, kemuncak
gong(T[7],1.2); simbal(T[7],1.2)
for i in range(3):
    c,m=B[i]; t=T[7]+i*M; rentak(t,3,i==2); bs(c,t,1.1); cak(c,t,1.1); lagu(m,t,akordion,1.05); lagu(m,t,biola,.9); lagu(m,t,gambus,.8,-1)
# 8: huru-hara, minor & rapat
for i in range(3):
    c,m=S[i]; t=T[8]+i*M; rentak(t,3); r={'Dm':'D','Gm':'G','A':'A'}[c]
    for k in range(6): bass(r+'2',t+k*TK,TK*.8,.8); kompang('b' if k%3==0 else 'p',t+k*TK+TK/2,.35)
    cak(c,t,1,False); lagu(m,t,biola,1); lagu(m,t,gambus,.9,-1); lagu(m,t,akordion,.6)
naik(T[8]+M,T[9]-.1,.7)
# 9: alahai - senyap, biola sedih mengada-ngada selepas trombon
# 10: kirim kuih - lembut
for i,(c,m) in enumerate((('G',[('D5',2),('G5',1),('B5',3)]),('D',[('A5',1),('B5',1),('D6',1),('F#6',3)]),('A',[('E6',2),('D6',1),('C#6',3)]))):
    t=T[10]+i*M; lagu(m,t,gambus,1.1); lagu(m,t,akordion,.35 if i==0 else .7)
    for k,n in enumerate((CH[c]*2)[:6]): gambus(n,t+k*TK,TK,.45,.35)
    [biola(n,t,M-.03,.28) for n in CH[c]]; bass(c+'2',t,M*.9,.7)
    if i: rentak(t,1,i==2)
naik(T[10]+2*M,T[11],.8)
# 11-12: korus akhir penuh
simbal(T[11],1.1); gong(T[11],.7)
for i in range(6):
    c,m=A[[0,2,4,5,6,7][i]]; t=T[11]+i*M; rentak(t,3,i==5); bs(c,t,1.05); cak(c,t); lagu(m,t,akordion,1.05); lagu(m,t,biola,.8); lagu(m,t,gambus,.8,-1); [biola(n,t,M-.03,.2,-.3) for n in CH[c]]
# 13: penutup
for i,(c,m) in enumerate((A[4],('A',[('E5',1),('F#5',1),('G5',1),('A5',1),('B5',1),('C#6',1)]))):
    t=T[13]+i*M; rentak(t,3,i==1); bs(c,t); cak(c,t); lagu(m,t,akordion,1.05); lagu(m,t,biola,.9); lagu(m,t,gambus,.8,-1)
t=T[13]+2*M; gong(t,1.2); simbal(t,1.2); kick(t); kompang('b',t,1.3); tepuk(t); bass('D2',t,1.6)
[akordion(n,t,Q*2.2,.7) for n in('D4','F#4','A4','D5')]; biola('D6',t,Q*2.4,.9); [gambus(n,t+k*.03,1.2,.9) for k,n in enumerate(('D3','A3','D4','F#4','A4','D5'))]
for k,p in enumerate((0,TK*2,Q)): kompang('p',t+Q+p,.7) if k<3 else 0
# ---- adunan
def rev(x,d=1.3,lo=350):
    n=int(d*SR); q=np.arange(n)/SR; o=np.zeros_like(x)
    for c in(0,1): ir=rng.normal(0,1,n)*np.exp(-q*4.6/d*1.1); ir=filt(filt(ir,'low',6500),'high',lo); ir/=np.sqrt((ir**2).sum()); o[:,c]=fftconvolve(x[:,c],ir)[:len(x)]
    return o
G=dict(dram=.78,bass=.8,gambus=1.55,akor=1.7,biola=1.5,pad=1,fx=.7); SEND=dict(dram=.10,gambus=.16,akor=.14,biola=.24,fx=.12)
wet=rev(sum(bus[k]*G[k]*s for k,s in SEND.items())); mus=sum(bus[k]*G[k] for k in bus)+wet
mus[:,0]=filt(mus[:,0],'high',30); mus[:,1]=filt(mus[:,1],'high',30)
i=int((T[9]-.02)*SR); j=int(T[10]*SR); mus[i:j]*=np.linspace(1,0,j-i)[:,None]**14          # alahai: lagu terhenti
mus=np.tanh(mus/np.percentile(np.abs(mus),99.7)*.8)
np.save('lagu.npy',mus[:int(END*SR)].astype(np.float32)); r=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
print('dB bahagian',[r(mus[int(T[i]*SR):int(T[i+1]*SR)]) for i in range(len(T)-1)]); print('dB bas',{k:r(bus[k]*G[k]) for k in bus})

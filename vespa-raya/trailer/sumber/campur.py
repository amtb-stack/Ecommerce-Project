
import json,subprocess as sp,numpy as np
d=json.load(open('sfx.json'));T,Q,TQ=d['T'],d['Q'],d['TQ'];SR=48000;N=int(T[-1]*SR);A='/home/user/Ecommerce-Project/vespa-raya/assets/'
def mp3(f): return np.frombuffer(sp.run(['ffmpeg','-v','quiet','-i',A+f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
k,t=mp3('lagu-ketupat.mp3'),mp3('lagu-ketupat-tegang.mp3');OFF=.25;o=np.zeros((N,2))
def put(src,s,a,b,fi=.004,fo=.02):
    i,j=int(a*SR),min(N,int(b*SR));x=src[int(s*SR):int(s*SR)+j-i].copy();n=len(x);e=np.ones(n);f=int(fi*SR);g=int(fo*SR);e[:f]=np.linspace(0,1,f);e[-g:]*=np.linspace(1,0,g);o[i:i+n]+=x*e[:,None]
B=4*Q
put(k,OFF,T[1],T[5]);put(t,OFF+25*4*TQ,T[5],T[6]-.18)
# lagu "terhenti": gelincir laju ke bawah
n=int(.35*SR);p=np.cumsum(np.linspace(1,0.05,n));b0=int((OFF+25*4*TQ+T[6]-.18-T[5])*SR);i=int((T[6]-.18)*SR);o[i:i+n]+=t[b0+p.astype(int)]*np.linspace(1,.2,n)[:,None]
put(k,OFF+24*B,T[7],T[-1],fo=.55)
s=np.frombuffer(open('sfx.raw','rb').read(),np.int16).reshape(-1,2)/32768.;m=np.zeros((N,2));m[:min(N,len(s))]=s[:N]
x=o*.62+m*.8
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','raw.wav'],input=x.astype(np.float32).tobytes(),check=True)
r=sp.run(['ffmpeg','-hide_banner','-i','raw.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):])
sp.run(['ffmpeg','-v','error','-y','-i','raw.wav','-af',f"loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}",'-ar',str(SR),'mix.wav'],check=True)
print(sp.run("ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E ' I:|Peak:'",shell=True,capture_output=True,text=True).stdout)
r=lambda a,b:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9),1);print('dB babak',[r(T[i],T[i+1]) for i in range(10)])

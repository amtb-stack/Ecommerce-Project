
import json,subprocess as sp,numpy as np
d=json.load(open('masa.json'));T,Q=d['T'],d['Q'];SR=48000;N=int(T[-1]*SR);o=np.zeros((N,2));l=np.load('lagu.npy');o[:min(N,len(l))]=l[:N];n=int(.5*SR);o[-n:]*=np.linspace(1,0,n)[:,None]
s=np.frombuffer(open('sfx.raw','rb').read(),np.int16).reshape(-1,2)/32768.;m=np.zeros((N,2));m[:min(N,len(s))]=s[:N]
m[-n:]*=np.linspace(1,0,n)[:,None];x=o*.7+m*.62
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','raw.wav'],input=x.astype(np.float32).tobytes(),check=True)
r=sp.run(['ffmpeg','-hide_banner','-i','raw.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):])
sp.run(['ffmpeg','-v','error','-y','-i','raw.wav','-af',f"loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}",'-ar',str(SR),'mix.wav'],check=True)
print(sp.run("ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E ' I:|Peak:'",shell=True,capture_output=True,text=True).stdout)
r=lambda a,b:round(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9),1);print('dB babak',[r(T[i],T[i+1]) for i in range(len(T)-1)])

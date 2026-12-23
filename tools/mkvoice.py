# 剪真貓錄音：去低頻、對齊音量、收頭尾 → mono 32k MP3 → out/voice.json（內容就是 src/catsound.js 的 CAT_SOUND）
# 原始錄音不放在這個專案裡，出處見 README「貓叫聲的出處」；先把它們轉成 wav，放到 gh/wav/ 和 raw/ 再執行
import numpy as np,subprocess,base64,json,os
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,resample_poly,iirpeak,lfilter
SR=32000
def load(p):
    sr,x=wavfile.read(p); x=x.astype(np.float64)/32768; x=x.mean(1) if x.ndim>1 else x
    from math import gcd; g=gcd(sr,SR); return resample_poly(x,SR//g,sr//g)
def bell(x,f,db,q):
    A=10**(db/40); w=2*np.pi*f/SR; a=np.sin(w)/(2*q); b=[1+a*A,-2*np.cos(w),1-a*A]; c=[1+a/A,-2*np.cos(w),1-a/A]; return lfilter(np.array(b)/c[0],np.array(c)/c[0],x)
def shape(x,rms,hp=130,peak=.93,fin=.004,fout=.05):
    x=sosfiltfilt(butter(3,hp,'hp',fs=SR,output='sos'),x); e=np.abs(x); act=x[e>e.max()*.08]; x=x*(rms/np.sqrt((act**2).mean())); k=.72; a=np.abs(x); y=np.where(a>k,np.sign(x)*(k+(peak-k)*np.tanh((a-k)/(peak-k))),x)
    n=int(fin*SR); y[:n]*=np.linspace(0,1,n)**2; n=int(fout*SR); y[-n:]*=(.5+.5*np.cos(np.linspace(0,np.pi,n))); return y
def cut(p,a,b,rms=.2,**k): x=load(p); return shape(x[int(a*SR):int(b*SR)].copy(),rms,**k)
G='gh/wav/'; R='raw/'
C={ # 名稱: 剪好的波形
 'a1':cut(G+'kitten-attention.wav',.235,.665), 'a2':cut(G+'kitten-attention.wav',1.075,1.64), 'a3':cut(G+'kitten-attention.wav',2.285,2.53), 'a4':cut(G+'kitten-attention.wav',2.895,3.44),
 'b1':cut(G+'kitten-small.wav',.10,.64), 'c1':cut(G+'meow-classic.wav',.005,.90,fout=.08), 'd1':cut(R+'5-214759-A-5.wav',.0,.82), 'd2':cut(R+'5-214759-B-5.wav',2.41,3.22), 'sg':cut(R+'5-214759-B-5.wav',.13,.76),
 's1':cut(G+'meow-double.wav',.015,.175), 's2':cut(G+'meow-double.wav',.845,1.02), 's3':cut(G+'meow-squeaky.wav',.015,.32), 's4':cut(G+'meow-reiterated.wav',.0,.27),
 't1':cut(G+'happy-twit-hello.wav',.02,.385), 't2':cut(G+'happy-twit-quick.wav',.02,.36), 't3':cut(G+'happy-twitter.wav',.005,.53),
 'o1':cut(G+'meow-simple.wav',.03,.76), 'o2':cut(G+'meow-young.wav',.005,.649,fout=.07),
 'r1':cut(G+'meow-resigned.wav',.03,.575), 'hs':cut(G+'angry-hiss-sharp.wav',.16,1.2,.15,hp=300,fout=.12), 'yw':cut(G+'fight-howl-one.wav',.15,1.32,.17,fout=.2), 'gr':cut(G+'fight-howl-one.wav',3.0,4.3,.16,fin=.08,fout=.25), 'rr':cut(G+'fight-roar-1.wav',.02,.95,.15,hp=250,fout=.1),
}
# 呼嚕：找一段頭尾最像的，做成無縫循環
x=load(G+'purr-loud.wav'); x=sosfiltfilt(butter(3,75,'hp',fs=SR,output='sos'),x); x=bell(x,420,5,.7); x=bell(x,1100,5,.8)
h=int(.02*SR); fr=np.array([x[i:i+h*2] for i in range(0,len(x)-h*2,h)]); S=np.log(np.abs(np.fft.rfft(fr*np.hanning(h*2),axis=1))[:,1:90]+1e-3); S=S-S.mean(0); w=8; best=(9e9,)
for i in range(10,S.shape[0]-w-120):
    for j in range(i+110,min(S.shape[0]-w-6,i+190)):
        d=np.abs(S[i:i+w]-S[j:j+w]).mean()
        if d<best[0]: best=(d,i,j)
_,i,j=best; a,b=i*h,j*h; L=b-a; xf=int(.16*SR); loop=x[a:b].copy(); r=np.linspace(0,1,xf); 
# 尾巴接到開頭：等功率淡入淡出
loop[:xf]=x[a:a+xf]*np.sqrt(r)+x[b:b+xf]*np.sqrt(1-r); print('呼嚕循環 %.2f–%.2f 長 %.3fs 差 %.3f'%(a/SR,b/SR,L/SR,best[0]))
loop*=.2/np.sqrt((loop**2).mean()); k=.72; aa=np.abs(loop); loop=np.where(aa>k,np.sign(loop)*(k+.2*np.tanh((aa-k)/.2)),loop)
pre=int(.12*SR); C['pu']=np.concatenate([loop[-pre:],loop,loop[:int(.12*SR)]])
out={}; tot=0
for n,y in C.items():
    p='out/%s.wav'%n; wavfile.write(p,SR,(np.clip(y,-1,1)*32767).astype(np.int16)); br='48k' if n!='pu' else '56k'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-ac','1','-ar',str(SR),'-c:a','libmp3lame','-b:a',br,'-write_xing','0','-id3v2_version','0','-map_metadata','-1','out/%s.mp3'%n],check=True); d=open('out/%s.mp3'%n,'rb').read(); tot+=len(d); out[n]=base64.b64encode(d).decode()
json.dump({'clips':out,'loop':L/SR},open('out/voice.json','w')); print('總大小 %d KB，base64 %d KB'%(tot//1024,sum(map(len,out.values()))//1024)); print({n:round(len(y)/SR,2) for n,y in C.items()})

"""Add localized captions and original Foley to the exported sample."""
import os, pathlib, re, numpy as np, wave, subprocess
base=pathlib.Path(__file__).parent
out=base/'out'
legacy=os.getenv('LEGACY')=='1'
asset=os.getenv('CARROT_ASSET')=='1'
auto=os.getenv('AUTO_CAMERA')=='1'
beats=(base/'src/checkout/beats.ts').read_text()
beep=float(re.search(r'successAt=([\d.]+)',beats)[1])
rows=re.findall(r"from:([\d.]+),to:([\d.]+),caption:'([^']+)'",beats)
assert len(rows)==6 and all(rows[i][1]==rows[i+1][0] for i in range(5))
assert float(rows[4][0])<beep<float(rows[4][1])
def stamp(t):
 ms=int(round(float(t)*1000));m,ms=divmod(ms,60000);sec,ms=divmod(ms,1000)
 return f'00:{m:02d}:{sec:02d},{ms:03d}'
srt='\n\n'.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n'+c.replace(r'\n','\n') for i,(a,b,c) in enumerate(rows,1))
(out/'checkout.srt').write_text(srt+'\n',encoding='utf8')
rate=48000; samples=int(float(rows[-1][1])*rate)
rng=np.random.default_rng(225); t=np.arange(samples)/rate
wav=.010*np.sin(2*np.pi*90*t)+.006*np.sin(2*np.pi*180*t)+.004*rng.normal(size=samples)
def sound(at,d,freq=None,strength=.1):
 n=int(d*rate); x=np.arange(n)/rate
 buf=(np.sin(2*np.pi*freq*x)+.19*np.sin(2*np.pi*freq*2*x)) if freq else np.diff(rng.normal(size=n+1))*.35
 onset=np.minimum(x/.007,1); tail=np.clip((d-x)/.033,0,1)
 start=int(at*rate); wav[start:start+n]+=strength*onset*tail*np.exp(-x/(d*.65))*buf
for at,d,vol in [(1.10,.22,.045),(4.0,.25,.05),(7.08,.07,.08),(7.46,.07,.07),(8.8,.27,.06),(9.25,.32,.07),(12.48,.16,.04)]:
 sound(at,d,strength=vol)
sound(beep,.18,1120,.24)
fade=np.minimum(np.minimum(t/.1,(t[-1]-t)/.14),1);wav*=fade
with wave.open(str(out/'checkout.wav'),'wb') as f:
 f.setparams((1,2,rate,0,'NONE','not compressed'))
 f.writeframes((np.clip(wav,-1,1)*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i',('out/checkout-auto-camera-raw.mp4' if auto else 'out/checkout-carrot-sides-raw.mp4' if asset else 'out/checkout-prop-v3-raw.mp4' if legacy else 'out/checkout-palette-raw.mp4'),'-i','out/checkout.wav','-vf',"subtitles=out/checkout.srt:force_style='FontName=Noto Sans CJK SC,FontSize=13,Bold=1,PrimaryColour=&H00FFF7E0,OutlineColour=&H00202227,BorderStyle=3,Outline=2,Shadow=0,MarginV=24'",'-c:v','libx264','-preset','fast','-crf','19','-c:a','aac','-b:a','100k','-movflags','+faststart','-shortest',('out/一根葱的身份证-原库运镜自动选镜.mp4' if auto else 'out/一根葱的身份证-CarrotTrain收银站位修正版.mp4' if asset else 'out/一根葱的身份证-重新表演版.mp4' if legacy else 'out/一根葱的身份证-配色规则版.mp4')],cwd=base,check=True)

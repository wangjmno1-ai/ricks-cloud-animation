from pathlib import Path
from PIL import Image
import json, sys
from statistics import median
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'out/reference-stage'
CARD=ROOT/'src/reference-stage/ricks-living-room.json'
S={
 'curtain': ((171,214,209,274),(166,215,201,275)),
 'sofaSeat': ((125,448,183,476),(87,459,157,483)),
 'sofaBack': ((126,398,187,414),(100,400,181,421)),
 'sofaEdge': ((123,481,174,492),(95,494,152,504)),
 'wallControl': ((234,96,332,112),(234,96,332,112)),
}
def rgb(p):return '#'+''.join('%02X'%v for v in p)
def analyze(img,box):
 a=list(img.crop(box).getdata())
 y=sorted(a,key=lambda p:p[0]*.2126+p[1]*.7152+p[2]*.0722)
 n=len(a)
 def center(x):return tuple(round(median(ch)) for ch in zip(*x))
 return {'mid':center(a),'shade':center(y[int(.05*n):int(.20*n)]),'lit':center(y[int(.80*n):int(.95*n)])}
def report(target,before,after):
 err=lambda x,y:round(sum(abs(p-q) for p,q in zip(x,y))/3,1)
 return {k:{'reference':rgb(v['mid']),'before':rgb(before[k]['mid']),'after':rgb(after[k]['mid']),
  'rgbErrorBefore':err(v['mid'],before[k]['mid']),'rgbErrorAfter':err(v['mid'],after[k]['mid'])} for k,v in target.items()}
def read(p):return Image.open(p).convert('RGB')
target={k:analyze(read(OUT/'reference.png'),b[0]) for k,b in S.items()}
if '--distill' in sys.argv:
 data=json.loads(CARD.read_text())
 data['screenTones']={k:{'sourceSeconds':45,'roi':list(S[k][0]),**{n:rgb(v) for n,v in q.items()}} for k,q in target.items() if k!='wallControl'}
 CARD.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
else:
 before={k:analyze(read(OUT/'before-tone.png'),b[1]) for k,b in S.items()}
 after={k:analyze(read(OUT/'rebuilt.png'),b[1]) for k,b in S.items()}
 checks=report(target,before,after)
 data=json.dumps(checks,ensure_ascii=False,indent=2)
 (OUT/'tone-audit.json').write_text(data+'\n')
 print(data)
 if '--verify' in sys.argv:
  for k in ('curtain','sofaSeat','sofaBack'):
   if checks[k]['rgbErrorAfter']>10 or checks[k]['rgbErrorAfter']>=checks[k]['rgbErrorBefore']:raise SystemExit('目标色校验未通过 '+k)
  assert checks['wallControl']['before']==checks['wallControl']['after'], '非目标墙面不应随曝光变动'

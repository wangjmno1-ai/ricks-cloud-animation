from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
p=Path('out/reference-stage')
w,h=300,533
out=Image.new('RGB',(w*3,h+169),'#172232')
d=ImageDraw.Draw(out)
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
top=ImageFont.truetype(F,20,index=2)
minor=ImageFont.truetype(F,14,index=2)
j=json.loads((p/'tone-audit.json').read_text())
spec=[('reference.png','原片 00:45','reference',(120,125,229,395),(105,383,228,496)),('before-tone.png','修正前','before',(143,125,211,383),(69,365,181,505)),('rebuilt.png','色阶修正后','after',(143,125,211,383),(69,365,181,505))]
for i,(src,title,k,_,__) in enumerate(spec):
 x=i*w; a=Image.open(p/src).convert('RGB')
 d.text((x+12,8),title,font=top,fill='#fff3e5')
 out.paste(a.resize((w,h),Image.Resampling.LANCZOS),(x,42))
 for row,(n,label) in enumerate([('curtain','窗帘中间色'),('sofaSeat','沙发坐垫'),('sofaBack','沙发靠背')]):
  y=h+49+row*34; c=j[n][k];d.rounded_rectangle((x+13,y,x+83,y+25),radius=4,fill=c)
  d.text((x+92,y+1),label+'  '+c,font=minor,fill='white')
out.save(p/'R客厅-原片旧版新版色阶对照.jpg',quality=96)

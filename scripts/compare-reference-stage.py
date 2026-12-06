from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
p=Path('out/reference-stage')
w,h=420,746
im=Image.new('RGB',(w*2,h+47),'#172232')
d=ImageDraw.Draw(im)
f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',21,index=2)
for i,(src,title) in enumerate([('reference.png','R 原片 · 00:45.00'),('rebuilt.png','代码重建 · 同一目标帧')]):
 x=i*w
 im.paste(Image.open(p/src).convert('RGB').resize((w,h),Image.Resampling.LANCZOS),(x,44))
 d.text((x+14,8),title,font=f,fill='white')
im.save(p/'R客厅-原片与代码重建.jpg',quality=96)

# surat va o'yin yorqinligi taqsimoti (kontrast) solishtiruvi
from PIL import Image
import numpy as np
PH='/home/claude/dl/map_tashkent-3d/public/places/tashkent-city-park/'
for p,g,b in(('3.jpg','c_cam3.png',(0,.1,1,1)),('2.jpg','c_cam4.png',(.1,.52,.93,.98))):
    for n,f in(('surat',PH+p),('oyin',g)):
        a=np.asarray(Image.open(f).convert('RGB').resize((1280,960))).astype(float);h,w=a.shape[:2];a=a[int(b[1]*h):int(b[3]*h),int(b[0]*w):int(b[2]*w)];L=a@[.2126,.7152,.0722];s=a.max(2)-a.min(2)
        print(f'{p} {n:6s} yorqinlik foizlari 2/10/25/50/75/90/98:',np.percentile(L,[2,10,25,50,75,90,98]).round(),'rang toʻyinganligi',s.mean().round(1))

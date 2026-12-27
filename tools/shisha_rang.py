# JW Marriott shishasi: haddan tashqari ko'kligi kamaytiriladi (faqat silliq shisha joylari, g'adir-budurlik xaritasidan)
from PIL import Image
import numpy as np
a=np.asarray(Image.open('t/jw.webp').convert('RGB')).astype(np.float32);r=np.asarray(Image.open('t/jw_r.webp').convert('RGB').resize((a.shape[1],a.shape[0]),Image.BILINEAR))[...,1]
m=np.clip((90-r.astype(np.float32))/40,0,1)[...,None];l=(a@np.array([.3,.59,.11],np.float32))[...,None]
b=l+(a-l)*.6+np.array([2,0,3],np.float32);a=a*(1-m)+b*m
Image.fromarray(np.clip(a,0,255).astype('uint8')).save('t/jw.webp',quality=92,method=6)

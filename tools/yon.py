import sys
from PIL import Image
PH='/home/claude/dl/map_tashkent-3d/public/places/tashkent-city-park/'
f,g,out=sys.argv[1:4];a=Image.open(PH+f).convert('RGB');b=Image.open(g).convert("RGB");s=a.width/1280;s2=b.width/1280;R=[]
for c in sys.argv[4:]:
    x,y,W,H=map(int,c.split(','));R.append([i.crop(tuple(int(v*k) for v in(x,y,x+W,y+H))).resize((900,int(900*H/W)),Image.LANCZOS) for i,k in((a,s),(b,s2))])
O=Image.new('RGB',(1812,sum(r[0].height+10 for r in R)),'white');y=0
for p,q in R: O.paste(p,(0,y));O.paste(q,(912,y));y+=p.height+10
O.save(out)

# yakuniy rasmlar: python3 yakun.py
from v import *
W="(async()=>{if(!window.__w){window.__w=1;for(let i=0;i<150&&mallik.length<12;i++)await new Promise(r=>setTimeout(r,500))}const g=__game;"
G=W+"g.vaqt(%s);g.S.from=1;g.start();g.go(%d);for(let i=0;i<4;i++){g.safe(1);g.step(.02);g.draw(.1)}%sfor(let i=0;i<%d;i++){g.safe(1);g.step(.02);if(i%%10==0)g.draw(.05)}__game.safe(0);for(let i=0;i<4;i++)g.draw(.02);g.hud();document.getElementById('hint').hidden=true})()"
L=[('1-mall-kunduz','false',690,'',30),('2-eskalator','false',625,"g.act('left');",75),('3-avtosalon','false',735,'',75),('4-kocha-kunduz','false',1168,'',30),('5-bulvar-kech','true',3120,'',30),('6-hilton-kech','true',1080,'',30),('7-bog-kech','true',2392,'',30),('8-mall-kech','true',690,'',30),('0-yangi-yil-kech','true',566,'',14),('9-nest-one-kech','true',1750,'',30)]
import sys
if len(sys.argv)>1: L=[l for l in L if l[0][0] in sys.argv[1]]
go([G%(k,s,a,n) for _,k,s,a,n in L],'yak.png',cols=5,tw=500,dpr=3)
import os;os.makedirs('rasm2',exist_ok=True)
for i,l in enumerate(L): Image.open(f'z{i}.png').convert('RGB').save(f'rasm2/{l[0]}.jpg',quality=92,subsampling=0)

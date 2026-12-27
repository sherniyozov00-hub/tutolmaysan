from v import *
# qahramonni eskalatorga chiqarib ko'rsatadi: yo'lakcha l, masofa s
J="(async()=>{const g=__game;if(!window.__w){window.__w=1;for(let i=0;i<150&&mallik.length<12;i++)await new Promise(r=>setTimeout(r,500))}g.start();g.go(%d);for(let i=0;i<4;i++){g.safe(1);g.step(.02);g.draw(.1)}%sfor(let i=0;i<%d;i++){g.safe(1);g.step(.02);}for(let i=0;i<3;i++)g.draw(.02);g.hud();document.getElementById('hint').hidden=true})()"
import sys
go([J%(625,"g.act('left');",70),J%(625,"g.act('left');",130),J%(735,"",60),J%(735,"",120),J%(845,"g.act('right');",95)],sys.argv[1],cols=5,tw=600,dpr=2)

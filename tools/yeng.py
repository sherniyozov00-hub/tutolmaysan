import re
s=open('v.py').read().replace('''window.__stop=1"''','''window.__stop=1;localStorage.setItem('tutol-ochiq','1')"''')
exec(s)
J="(()=>{const g=__game;g.start();g.go(%d);for(let i=0;i<10;i++){g.safe(1);g.step(.02);g.draw(.1)}g.hud()})()"
go([J%60,J%760,"[YENGIL,localStorage.getItem('tutol-yengil'),__game.renderer.getPixelRatio()]"],'ye.png',cols=3,tw=780,dpr=3)

from v import *
import sys
S=[int(v) for v in sys.argv[2].split(',')]
J="(async()=>{const g=__game;g.start();if(!window.__w){window.__w=1;await new Promise(r=>setTimeout(r,14000))}g.go(%d);for(let i=0;i<10;i++){g.safe(1);g.step(.02);g.draw(.1)}for(const w of walkers)w.on=0;for(let i=0;i<60;i++)life(.03,%d+4,0);g.draw(.001);g.hud();document.getElementById('hint').hidden=true})()"
go([J%(s,s) for s in S],sys.argv[1],cols=len(S),tw=600,dpr=3)

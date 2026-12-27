from v import *
J="(()=>{const g=__game;g.start();g.go(%d);for(let i=0;i<10;i++){g.safe(1);g.step(.02);g.draw(.1)}g.hud();document.getElementById('hint').hidden=true})()"
import sys;S=[int(v) for v in sys.argv[2].split(',')]
go(["(()=>{__game.vaqt(true)})()"]+[J%s for s in S],sys.argv[1],cols=len(S),tw=780,dpr=2)

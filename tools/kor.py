from v import *
import sys
K=sys.argv[2];S=[int(v) for v in sys.argv[3].split(',')]
J="(()=>{const g=__game;g.vaqt(%s);g.start();g.go(%d);for(let i=0;i<9;i++){g.safe(1);g.step(.02);g.draw(.1)}__game.safe(0);g.draw(.02);for(const q of document.querySelectorAll('#hud,#hint,#toast'))q.style.visibility='hidden'})()"
go([J%(K,s) for s in S],sys.argv[1],cols=8,tw=390,dpr=1.5)

from v import *
import sys
P="(()=>{const g=__game;g.vaqt(%s);g.S.from=1;g.start();g.go(%d);for(let i=0;i<70;i++){g.safe(1);g.step(.017);if(i%%8==0)g.draw(.05)}g.hud();document.getElementById('hint').hidden=true})()"
go([P%(k,s) for k in ('false','true') for s in (640,700,745)],sys.argv[1],cols=6,tw=600,dpr=2)

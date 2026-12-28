from v import *
import sys
W="(async()=>{if(!window.__w){window.__w=1;for(let i=0;i<150&&mallik.length<18;i++)await new Promise(r=>setTimeout(r,500))}const g=__game;"
J=W+"g.vaqt(%s);g.S.from=1;g.start();g.go(%d);for(let i=0;i<60;i++){g.safe(1);g.step(.02);if(i%%9==0)g.draw(.05)}g.safe(0);for(let i=0;i<3;i++)g.draw(.02);document.getElementById('hint').hidden=true})()"
go([J%(sys.argv[2],int(s)) for s in sys.argv[3].split(',')],sys.argv[1],cols=4,tw=600,dpr=2)

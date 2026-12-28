# yaqin ko'rinish: python3 yaq.py OUT s,... : kamera qahramon orqasida past
from v import *
import sys
J="""(()=>{const g=__game,V=(x,y,z)=>new THREE.Vector3(x,y,z);g.vaqt(false);g.start();g.go(%d);for(let i=0;i<9;i++){g.safe(1);g.step(.02);g.draw(.1)}g.safe(0);for(const s of document.querySelectorAll('.scr,#toast,#hint,#hud'))s.style.visibility='hidden';g.cam.position.set(%s);g.cam.lookAt(%s);g.cam.updateProjectionMatrix();g.renderer.render(g.scene,g.cam)})()"""
A=[]
for a in sys.argv[2:]:
    s,p,t=a.split(':');A.append(J%(int(s),p,t))
go(A,sys.argv[1],w=600,h=600,cols=3,tw=900,dpr=1.5)

from v import *
import sys
J="""(()=>{const g=__game;g.vaqt(false);g.start();g.go(%d);for(let i=0;i<4;i++){g.safe(1);g.step(.02);g.draw(.1)}for(const s of document.querySelectorAll('.scr,#toast,#hint,#hud'))s.style.visibility='hidden';g.scene.fog.far=9000;g.cam.position.set(%s);g.cam.lookAt(%s);g.cam.fov=60;g.cam.updateProjectionMatrix();g.renderer.render(g.scene,g.cam)})()"""
A=[]
for a in sys.argv[2:]:
    s,p,t=a.split(':');A.append(J%(int(s),p,t))
go(A,sys.argv[1],w=700,h=700,cols=3,tw=900,dpr=1.3)

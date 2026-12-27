# marshrut bo'ylab yon tomonga qarab ko'rik: s,burchak(gradus),balandlik
from v import *
import sys
J="""(()=>{const g=__game,V=(x,y,z)=>new THREE.Vector3(x,y,z);g.start();g.go(%d);for(let i=0;i<5;i++){g.safe(1);g.step(.02);g.draw(.05)}for(const q of document.querySelectorAll('.scr,#toast,#hint,#hud'))q.style.visibility='hidden';g.heroes.yigit.g.visible=g.guard.g.visible=false;const a=%f*Math.PI/180,P=V(0,%f,0);g.cam.position.copy(P);g.cam.up.set(0,1,0);g.cam.lookAt(V(Math.sin(a)*10,P.y+%f,-Math.cos(a)*10));g.cam.fov=62;g.cam.updateProjectionMatrix();g.renderer.render(g.scene,g.cam)})()"""
S=[tuple(float(v) for v in q.split(':')) for q in sys.argv[2].split(',')]
go([J%(s,a,2.6,t) for s,a,t in S],sys.argv[1],w=800,h=800,cols=4,tw=600,dpr=1.5)

# python3 kam.py OUT [kech] s:x,y,z>x,y,z@fov ... shahar koordinatasida
from v import *
import sys
J="""(()=>{const g=__game,V=(x,y,z)=>new THREE.Vector3(x,y,z);g.vaqt(%s);g.start();g.go(%s);for(let i=0;i<4;i++){g.safe(1);g.step(.02);g.draw(.1)}for(const s of document.querySelectorAll('.scr,#toast,#hint,#hud'))s.style.visibility='hidden';g.heroes.yigit.g.visible=g.guard.g.visible=false;const W=(x,y,z)=>g.city.localToWorld(V(x,y,z));g.city.updateMatrixWorld(true);g.cam.position.copy(W(%s));g.cam.lookAt(W(%s));g.cam.fov=%s;g.cam.far=4000;g.cam.updateProjectionMatrix();g.renderer.render(g.scene,g.cam)})()"""
a=sys.argv[2:];k='false'
if a[0]=='kech': k='true';a=a[1:]
def P(q):
    s,r=q.split(':');p,r=r.split('>');t,f=r.split('@');return J%(k,s,p,t,f)
go([P(q) for q in a],sys.argv[1],w=900,h=1200,cols=4,tw=900,dpr=1.5)

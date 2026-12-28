# python3 nst.py OUT nx,nz,y,tx,ty,tz,fov ... : Nest One mahalliy koordinatasida kamera
from v import *
import sys
J="""(()=>{const g=__game,V=(x,y,z)=>new THREE.Vector3(x,y,z);g.vaqt(%s);g.start();g.go(1720);for(let i=0;i<4;i++){g.safe(1);g.step(.02);g.draw(.1)}for(const s of document.querySelectorAll('.scr,#toast,#hint,#hud'))s.style.visibility='hidden';g.heroes.yigit.g.visible=g.guard.g.visible=false;if(%d)forest.g&&(forest.g.visible=false);const c=Math.cos(-.076),s=Math.sin(-.076),W=(x,y,z)=>g.city.localToWorld(V(-841+x*c+z*s,y,1379-x*s+z*c));g.city.updateMatrixWorld(true);g.cam.position.copy(W(%s));g.cam.lookAt(W(%s));g.cam.fov=%s;g.cam.far=4000;g.cam.updateProjectionMatrix();g.renderer.render(g.scene,g.cam)})()"""
a=sys.argv[2:];k='false'
if a[0]=='kech': k='true';a=a[1:]
def P(s):
    x,z,y,tx,ty,tz,f=s.split(',');return J%(k,0,f'{x},{y},{z}',f'{tx},{ty},{tz}',f)
go([P(s) for s in a],sys.argv[1],w=900,h=1200,cols=4,tw=900,dpr=1.5)

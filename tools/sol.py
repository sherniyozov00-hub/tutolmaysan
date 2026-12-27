# haqiqiy surat bilan yonma-yon
from v import *
import numpy as np,sys
def solish(cam,W,H,foto,out,s=600,local=True,extra='',dpr=1):
    cx,cy,cz,ya,pi,ro,f=[float(v) for v in cam];fov=2*np.degrees(np.arctan(H/2/f))
    J="""(()=>{const g=__game,V=(x,y,z)=>new THREE.Vector3(x,y,z);g.start();g.go(%d);for(let i=0;i<6;i++){g.safe(1);g.step(.02);g.draw(.1)}for(const q of document.querySelectorAll('.scr,#toast,#hint,#hud'))q.style.visibility='hidden';g.heroes.yigit.g.visible=g.guard.g.visible=false;%s
    const C=%s,c=Math.cos(C.ry),n=Math.sin(C.ry),L=(X,Y,Z)=>V(C.x+X*c+Z*n,Y,C.z-X*n+Z*c),D=[%f,%f,%f];const p=L(D[0],D[1],D[2]),q=L(D[0]+Math.sin(%f)*Math.cos(%f),D[1]+Math.sin(%f),D[2]+Math.cos(%f)*Math.cos(%f));
    g.city.updateMatrixWorld(true);g.forest&&g.forest(p.x,p.z);const P=g.city.localToWorld(p),Q=g.city.localToWorld(q);g.cam.position.copy(P);g.cam.up.set(0,1,0);g.cam.lookAt(Q);g.cam.rotateZ(%f);g.cam.fov=%f;g.cam.aspect=%f;g.cam.updateProjectionMatrix();g.shadow&&g.shadow(P);g.renderer.render(g.scene,g.cam);})()"""%(s,extra,'g.RT.C' if local else '{x:0,z:0,ry:0}',cx,cy,cz,ya,pi,pi,ya,pi,-ro,fov,W/H)
    go([J],out,w=W,h=H,cols=1,tw=W,dpr=dpr)
    if foto:
        a=Image.open(foto).convert('RGB');b=Image.open('/home/claude/t/z0.png').convert('RGB').resize(a.size,Image.LANCZOS);R=Image.new('RGB',(a.width*2+10,a.height));R.paste(a,(0,0));R.paste(b,(a.width+10,0));R.save(out)
PH='/home/claude/dl/map_tashkent-3d/public/places/'
if __name__=='__main__':
    solish(np.load('/home/claude/bake/cam3.npy'),1280,960,PH+'tashkent-city-park/3.jpg',sys.argv[1] if len(sys.argv)>1 else 'sol.png',s=560)

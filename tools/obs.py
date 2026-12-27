from v import *
J="""(()=>{const g=__game;for(const s of document.querySelectorAll('.scr,#toast,#hint,#hud'))s.style.visibility='hidden';g.start();g.go(%d);for(let i=0;i<6;i++){g.safe(1);g.step(.02);g.draw(.1)}
const L=%s;const sc=new THREE.Scene();sc.environment=g.scene.environment;sc.background=new THREE.Color('#b9bdc0');const h=new THREE.HemisphereLight('#fff','#999',1.7),d=new THREE.DirectionalLight('#fff',2.6);d.position.set(-3,8,6);sc.add(h,d);let x=0;for(const f of L){const m=f();m.position.set(x,0,0);sc.add(m);x+=2.8}const c=g.cam;c.position.set((x-2.8)/2,2.4,x*.55+3);c.up.set(0,1,0);c.lookAt((x-2.8)/2,.7,0);c.fov=44;c.aspect=2;c.updateProjectionMatrix();g.renderer.render(sc,c)})()"""
import sys
go([J%(700,l) for l in sys.argv[2:]],sys.argv[1],w=1200,h=600,cols=1,tw=1800,dpr=1.5)

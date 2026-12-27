from v import *
J="""(()=>{const g=__game;for(const s of document.querySelectorAll('.scr,#toast,#hint,#hud'))s.style.visibility='hidden';g.start();g.go(640);for(let i=0;i<6;i++){g.safe(1);g.step(.02);g.draw(.1)}
const sc=new THREE.Scene();sc.environment=g.scene.environment;sc.background=new THREE.Color('#cfd3d6');const h=new THREE.HemisphereLight('#fff','#999',1.6),d=new THREE.DirectionalLight('#fff',2);d.position.set(-3,8,-4);sc.add(h,d);
const b=new Builder();supa(b,(x,z,r,y)=>b.at(x,z,r,y),0,0,0,1,%d,{ry:%s});b.at();sc.add(b.done()());const c=g.cam;c.position.set(%s);c.up.set(0,1,0);c.lookAt(0,.65,0);c.fov=38;c.aspect=1.5;c.updateProjectionMatrix();g.renderer.render(sc,c);let n=0;sc.traverse(e=>{if(e.isMesh)n+=e.geometry.attributes.position.count/3});return n})()"""
go([J%(i,r,p) for i,r,p in [(2,'.62','-1,1.7,-7.5'),(3,'.62','2,1.5,-7'),(7,'-.62','-2,1.5,-7')]],'av.png',w=900,h=600,cols=3,tw=900,dpr=1.5)

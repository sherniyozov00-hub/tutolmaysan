from v import *
J="""(()=>{const g=__game;g.vaqt(%s);g.start();g.go(1500);g.safe(1);g.draw(.1);const o=steelRamp();window.__o&&__o.removeFromParent();window.__o=o;const f=RT.at(1512,{});o.position.set(f.x,.02,f.z);o.rotation.y=-f.h;city.add(o);g.draw(.02)})()"""
go([J%'false',J%'true'],'sy.png',w=600,h=800,cols=2,tw=800,dpr=2)

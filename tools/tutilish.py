# yo'l davomida yangi shader yig'ilishi va tekstura yuklanishi qayerda bo'lishini topadi
from v import *
go(["""(async()=>{const g=__game,r=g.renderer,o=[];g.start();await new Promise(q=>setTimeout(q,9000));let p=r.info.programs.length,t=r.info.memory.textures,ge=r.info.memory.geometries;o.push(['boshi',p,t,ge]);g.go(6);for(let s=6;s<3300;s+=30){g.go(s);for(let i=0;i<2;i++){g.safe(1);g.step(.016);g.draw(.016)}const a=[r.info.programs.length,r.info.memory.textures,r.info.memory.geometries];if(a[0]!==p||a[1]!==t)o.push([s,a[0]-p,a[1]-t,a[2]-ge]);[p,t,ge]=a}return o})()"""],'x.png')

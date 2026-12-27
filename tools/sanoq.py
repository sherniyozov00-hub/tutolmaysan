# kadrdagi uchburchak va chizish soni: marshrutning turli joylarida
from v import *
import sys
go(["""(()=>{const g=__game,o=[];g.start();for(const s of [60,300,560,720,900,1150,1500,1900,2300,2600,2925,3150]){g.go(s);for(let i=0;i<8;i++){g.safe(1);g.step(.02);g.draw(.1)}const r=g.renderer.info;r.autoReset=false;r.reset();g.scene.traverse(e=>{});const n=()=>[r.render.triangles/1000|0,r.render.calls];g.draw(.016);const a=n();r.reset();g.draw(.016);const b=n();r.autoReset=true;o.push([s,...b])}return o})()"""],'x.png')

from v import *
go(["""(()=>{const f=(n)=>{const b=new Builder();const t=performance.now();n(b);let k=0;const o={};for(const m in b.b){o[m]=Math.round(b.b[m][0].length/9);k+=o[m]}return [k,Math.round(performance.now()-t),o]};return [f(b=>nestMinora(b,0,0,0)),f(b=>nestOfis(b,0,0,0))]})()"""],'x.png',w=400,h=400)

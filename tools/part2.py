from v import *
go(["""(()=>{const o=[];for(const g of [37,38,40,42]){const G=partG(g);let r,m=0,n=0,L=[];do{const a=performance.now();r=G.next();const t=performance.now()-a;m=Math.max(m,t);n++;if(t>8)L.push(Math.round(t))}while(!r.done);city.remove(r.value);o.push([g*80,n,Math.round(m),L])}return o})()"""],'x.png')

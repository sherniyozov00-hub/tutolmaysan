# Fizika o'lchovi: yo'lak almashish vaqti, sakrash balandligi, buferlar, kadr tezligiga bog'liq emasligi
from v import *
go(["""(()=>{const G=__game,out={};G.S.mute=true;const boshla=()=>{G.start();G.go(1500);G.st.obs.length=0};
const run=(dt,n,f)=>{for(let i=0;i<n;i++){G.st.obs.length=0;G.safe(9);G.step(dt);if(f&&f(i,G.st)===false)break}};
for(const hz of [120,60,30]){const dt=1/hz;boshla();run(dt,20);G.act('right');let t90=0,mx=0;run(dt,Math.round(hz*.7),(i,s)=>{if(!t90&&s.px>2.07)t90=(i+1)*dt;mx=Math.max(mx,s.px)});
boshla();run(dt,20);G.act('up');let h=0,ta=0;run(dt,hz*2,(i,s)=>{h=Math.max(h,s.py);ta=(i+1)*dt;if(i>2&&s.grounded)return false});out[hz]=[+t90.toFixed(3),+(mx-2.3).toFixed(3),+h.toFixed(2),+ta.toFixed(3)]}
boshla();run(1/60,20);G.act('up');run(1/60,99,(i,s)=>{if(s.vy<0&&s.py<.8){G.act('up');return false}});let q=0;run(1/60,30,(i,s)=>{q=Math.max(q,s.py)});out.bufer=+q.toFixed(2);
boshla();run(1/60,20);G.act('up');run(1/60,10);G.act('down');run(1/60,20,(i,s)=>{if(s.grounded){out.pastgaSirp=+s.slide.toFixed(2);return false}});
return out})()""",
"""(()=>{const G=__game;G.S.mute=true;const o=[];for(let k=0;k<40&&o.length<1;k++){G.start();G.go(1180);for(let i=0;i<900;i++){const s=G.st;if(s.mode!=='run')break;const l=s.obs.find(q=>q.kind==='low'&&!q.mk.ogir&&q.s-s.dist<14&&q.s>s.dist);if(l&&l.l!==s.lane)G.act(l.l<s.lane?'left':'right');G.safe(l&&l.s-s.dist<2?0:1);G.step(1/60);const u=s.obs.find(q=>q.uch);if(u){for(let j=0;j<11;j++){G.safe(1);G.step(1/60)}G.draw(.03);G.hud();o.push([s.dist,u.uch.y,u.s-s.dist]);break}}}return o})()"""],'fz.png',cols=2,tw=780,dpr=2)

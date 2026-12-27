from v import *
J="""(async()=>{const g=__game;for(const s of document.querySelectorAll('.scr,#toast,#hint,#hud'))s.style.visibility='hidden';g.start();g.go(700);for(let i=0;i<6;i++){g.safe(1);g.step(.02);g.draw(.1)}
const sc=new THREE.Scene();sc.environment=g.scene.environment;sc.background=new THREE.Color('#1a1613');sc.add(new THREE.HemisphereLight('#ffe9cc','#6a5a4a',2.0));for(const x of [-6,-2,2,6]){const l=new THREE.PointLight('#ffe2b4',34,16);l.position.set(x,3.4,1.6);sc.add(l)}
const b=new Builder();b.box(16,.1,9,0,-.1,-1,'#3c342c',{m:'shine'}).box(16,4.2,.1,0,0,-4.4,'#d09a66',{m:'yog'});for(const x of [-5.6,-3.9,3.9,5.6])b.box(.06,3.6,.06,x,.2,-4.3,'#ffdca0',{glow:1});for(let i=0;i<3;i++)b.box(15.4,.04,.16,0,3.93,-3+i*2,'#fff0d2',{glow:1});b.box(16,.1,9,0,4,-1,'#2a221b');b.box(5.4,.95,.06,0,2.72,-4.3,'#14110e').harf('AVTOSALON',4.2,0,3.2,-4.24,0,'#e8c987','600 $px Rubik, Arial, sans-serif',6,0);
b.at(1.95,-1.7,-Math.PI/2-.42);avto(b,'retro','#8e1f2c',{ikkinchi:'#efe6d2',disk:'#d9dde0'});b.at();sc.add(b.done()());
const k=KON[3];k.a.visible=true;const c0=k.g.clone();c0.visible=true;c0.children.slice(1).forEach(q=>q.visible=false);c0.children[0].visible=true;c0.position.set(-1.75,0,-.7);c0.rotation.set(0,Math.PI+.62,0);sc.add(c0);
const c=new THREE.PerspectiveCamera(22.5,2,.1,50);c.position.set(0,2.0,10.4);c.lookAt(0,1.72,0);g.renderer.shadowMap.enabled=false;g.renderer.render(sc,c)})()"""
go([J],'x.png',w=768,h=384,cols=1,tw=768,dpr=2)
im=Image.open('/home/claude/t/z0.png').convert('RGB');print(im.size)
from PIL import ImageDraw
d=ImageDraw.Draw(im)
for i in range(4): x=int(i*512); d.rectangle((x-7,0,x+7,768),fill='#15120f')
d.rectangle((0,0,1536,9),fill='#15120f');d.rectangle((0,757,1536,768),fill='#15120f')
im.save('/home/claude/runner/t/salonv.webp',quality=90,method=6);im.save('lv.png')

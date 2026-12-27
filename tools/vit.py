# Vitrinalarni o'yin dvigatelida 3D sahna qilib, 4x4 m darchadan suratga oladi
from v import *
import base64,cv2,numpy as np
JS=r"""(async(K)=>{const G=__game,R3=new THREE.Scene(),b=new Builder(),M={m:'metal'},W={m:'yog'},P=Math.random;let sd=11+K*7;const r=()=>(sd=sd*16807%2147483647)/2147483647;
const wall=['#efe9de','#d9d2c6','#e7e2da','#ece7e1'][K],acc=['#8a6a48','#2c3a44','#7b5a3c','#40464a'][K];
b.box(4.4,.1,4,0,-.1,-2,'#d9cdb9',{m:'zal'}).box(4.4,.1,4,0,4,-2,'#f4f1ea').box(4.4,4.2,.1,0,0,-3.6,wall,{m:'suvoq'}).box(.1,4.2,4,-2.05,0,-2,wall,{m:'suvoq'}).box(.1,4.2,4,2.05,0,-2,wall,{m:'suvoq'});
const cols=[['#1f2a3a','#8c2f34','#d8cfbf','#4c5a4a','#b9895a','#2b2b2e'],['#e6ded2','#c9a9a0','#8fa3b0','#5b2f45','#d9c08a','#f2efe8'],['#a86a3a','#c99a4a','#e8dcc4','#5c7a55','#8c3b2c','#3c4a55'],['#1b1d20','#c9ccce','#2f6fa8','#e8e6e1','#d0522f','#6d7276']][K];
const rack=(x,z,w,n)=>{b.cyl(.018,.018,w,x,1.62-w/2,z,'#b7b9ba',10,{...M,rz:Math.PI/2});for(const s of[-1,1])b.cyl(.018,.018,1.62,x+s*w/2,0,z,'#b7b9ba',10,M).box(.04,.03,.5,x+s*w/2,0,z,'#b7b9ba',M);for(let i=0;i<n;i++){const xx=x-w/2+.06+(w-.12)*i/(n-1),h=.62+r()*.42,c=cols[Math.floor(r()*6)];b.rbox(.028,h,.44,xx,1.55-h,z,c,.012,{ry:(r()-.5)*.25}).cyl(.004,.004,.09,xx,1.54,z,'#999',5,M);}};
const shelf=(x,y,z,w,d,f)=>{b.box(w,.035,d,x,y,z,'#b98c61',W);f(x,y+.035,z,w);};
const fold=(x,y,z,w)=>{for(let i=0;i<Math.floor(w/.34);i++){const n=2+Math.floor(r()*4);for(let k=0;k<n;k++)b.rbox(.28,.045,.26,x-w/2+.2+i*.34,y+k*.047,z,cols[Math.floor(r()*6)],.02);}};
const bags=(x,y,z,w)=>{for(let i=0;i<Math.floor(w/.42);i++){const c=cols[Math.floor(r()*6)],X=x-w/2+.24+i*.42;b.rbox(.3,.22+r()*.05,.14,X,y,z,c,.035,{m:'shine'}).add(new THREE.TorusGeometry(.085,.009,8,20,Math.PI),X,y+.25,z,c).box(.05,.03,.01,X,y+.15,z+.075,'#d6b46a',M);}};
const shoes=(x,y,z,w)=>{for(let i=0;i<Math.floor(w/.3);i++){const c=cols[Math.floor(r()*6)],X=x-w/2+.17+i*.3;for(const s of[-.055,.055])b.add(new THREE.SphereGeometry(.05,14,10),X+s,y+.045,z+.05,c,{m:'shine',sx:.8,sy:.75,sz:2}).add(new THREE.SphereGeometry(.045,14,10),X+s,y+.08,z-.03,c,{m:'shine',sy:1.2,sz:1.1}).box(.075,.018,.25,X+s,y,z+.03,'#efece6');}};
const jars=(x,y,z,w)=>{for(let i=0;i<Math.floor(w/.13);i++){const c=cols[Math.floor(r()*6)],X=x-w/2+.08+i*.13,h=.1+r()*.14;b.cyl(.04,.045,h,X,y,z,c,14,{m:'shine'}).cyl(.022,.022,.035,X,y+h,z,'#d6b46a',12,M).box(.05,h*.45,.004,X,y+h*.25,z+.044,'#f7f4ee');}};
const spot=()=>{for(let i=0;i<4;i++){b.cyl(.05,.05,.12,-1.4+i*.93,3.7,-1.1,'#222',14).cyl(.042,.042,.01,-1.4+i*.93,3.69,-1.1,'#fff6e0',14,{glow:1}).box(.02,.28,.02,-1.4+i*.93,3.8,-1.1,'#222');}b.box(3.6,.03,.03,0,3.95,-1.1,'#222').box(3.7,.05,.06,0,3.55,-3.5,'#fff1d8',{glow:1});};spot();
let who=[];
if(K===0){rack(-1.05,-2.3,1.6,24);rack(1.05,-2.3,1.6,24);for(const y of[2.05,2.55,3.05])shelf(0,y,-3.35,3.7,.36,y>2.9?bags:fold);b.box(3.9,.16,1.15,0,0,-.75,acc,W);who=[['yigit','m07',-1.2,.35],['qiz','f05',0,-.1],['yigit','m20',1.2,-.4]];}
if(K===1){rack(0,-2.6,3.2,44);b.box(1.5,.8,.6,0,0,-2,'#f3efe7',{m:'plita'});bags(0,.8,-2,1.4);for(const y of[2.1,2.6,3.1])shelf(0,y,-3.35,3.7,.36,bags);b.box(3.9,.12,1.1,0,0,-.75,'#e9e4da',{m:'plita'});who=[['qiz','f04',-1.15,.4],['qiz','f07',1.15,-.35]];b.add(new THREE.TorusGeometry(.75,.03,12,60),0,2.75,-1.4,'#fff0d2',{glow:1});}
if(K===2){for(let k=0;k<6;k++)shelf(0,.45+k*.5,-3.3,3.7,.34,k%2?jars:(x,y,z,w)=>{let X=x-w/2+.05;while(X<x+w/2-.08){const t=.025+r()*.035,h=.2+r()*.13;b.box(t,h,.2,X+t/2,y,z,cols[Math.floor(r()*6)]);X+=t+.003;}});b.box(2.6,1,.75,0,0,-1.7,'#a97c55',W).box(2.7,.05,.85,0,1,-1.7,'#efece6',{m:'plita'});jars(-.5,1.05,-1.55,1.2);b.rbox(.42,.4,.34,.75,1.05,-1.75,'#c9ccce',.05,M).box(.3,.1,.05,.75,1.2,-1.56,'#1b1d20');for(let i=0;i<3;i++)b.cyl(.008,.008,1.1,-.8+i*.8,2.9,-1.6,'#222',6).add(new THREE.ConeGeometry(.2,.24,24,1,true),-.8+i*.8,2.85,-1.6,acc,M).ball(.07,-.8+i*.8,2.77,-1.6,'#fff0cc',{glow:1});who=[['qiz','f01',.05,0,-2.35]];for(const s of[-1,1])b.cyl(.36,.36,.03,s*1.4,.74,-.7,'#c9a37c',28,W).cyl(.025,.03,.74,s*1.4,0,-.7,'#444',10,M).cyl(.04,.03,.07,s*1.4,.77,-.7,'#fff',14);}
if(K===3){for(const s of[-1,1])for(let k=0;k<5;k++)shelf(s*1.1,.5+k*.55,-3.3,1.7,.34,k<3?shoes:bags);b.box(3,.45,.7,0,0,-1.9,'#f0ede7',{m:'plita'});shoes(0,.45,-1.9,2.9);b.box(3.9,.12,1.1,0,0,-.75,'#d9dadb',{m:'plita'});b.box(.95,1.7,.05,0,1.5,-3.45,'#17191b',{m:'shine'}).box(.89,1.62,.02,0,1.54,-3.41,'#2f7fc0',{glow:1}).box(.5,.08,.02,0,2.6,-3.395,'#fff',{glow:1}).box(.62,.62,.02,0,1.75,-3.395,'#ffb84a',{glow:1});who=[['yigit','m10',-1.2,.35],['qiz','s02',1.2,-.35]];}
R3.add(b.done(1)());R3.environment=G.scene.environment;
const key=new THREE.SpotLight('#ffeccc',55,14,1.05,.7,1.6);key.position.set(0,3.9,1.6);key.target.position.set(0,.9,-1.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=4;key.shadow.bias=-.0006;R3.add(key,key.target,new THREE.HemisphereLight('#fff7ea','#cbb89a',1.9));const bk=new THREE.PointLight('#ffe3b5',9,5,1.4);bk.position.set(0,3.2,-2.4);R3.add(bk);
for(const [t,id,x,ry,z] of who){const p=person(t);await p.show(id,null,0,1);p.g.position.set(x,K===2?0:.14,z||-.75);p.g.rotation.y=Math.PI+ry;frameDt=9;for(let i=0;i<3;i++)p.pose('idle',2+x);if(K!==2)p.g.traverse(o=>{if(o.isMesh&&o.material.map&&(o.material.type==='MeshStandardMaterial')){const m=o.material;if(m===Object.values(p.g.children[0].userData)[0])return;}});R3.add(p.g);}
const S=1024,c=G.renderer,cam=new THREE.PerspectiveCamera();const d=7,ey=1.6,n=1;cam.projectionMatrix.makePerspective(-2*n/d,2*n/d,(4-ey)*n/d,-ey*n/d,n,60);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.position.set(0,ey,d);cam.updateMatrixWorld();
const o=c.toneMappingExposure;c.toneMappingExposure=1.05;c.setPixelRatio(1);c.setSize(S,S,false);c.render(R3,cam);const u=c.domElement.toDataURL('image/png');c.toneMappingExposure=o;return u;})"""
def shoot():
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':600,'height':600});pg.set_default_timeout(200000)
        pg.on('pageerror',lambda e:print('ERR',str(e)[:600]));pg.route('**/fonts.g*/**',lambda r:r.abort());pg.add_init_script("window.__stop=1");pg.goto('http://127.0.0.1:8123/index.html');pg.wait_for_function("window.__game",timeout=60000);o=[]
        for k in range(4): o.append(cv2.imdecode(np.frombuffer(base64.b64decode(pg.evaluate(f"({JS})({k})").split(',')[1]),np.uint8),1))
        b.close();return o
im=shoot();T=[]
for k,a in enumerate(im):
    a=a.astype(np.float32);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);sh=np.clip(1-np.abs((x+y*.45-420-k*90)%900-120)/95,0,1)*.075+np.clip(1-np.abs((x+y*.45-420-k*90)%900-300)/40,0,1)*.05;a=a*(1-sh[...,None])+sh[...,None]*np.array([255,250,240])
    def rc(x0,y0,x1,y1,c): a[y0:y1,x0:x1]=c
    F=(40,36,34)
    for z in(0,508,1010): rc(z,0,z+15,h,F);rc(z+3,0,z+5,h,(92,86,82))
    rc(0,0,w,18,F);rc(0,h-34,w,h,(58,54,50));rc(0,h-34,w,h-31,(110,104,98));rc(0,250,w,258,F) if k in(2,3) else 0
    if k in(2,): rc(492,560,498,760,(205,200,196));rc(526,560,532,760,(205,200,196))
    T.append(a)
cv2.imwrite('/home/claude/runner/t/vitrina.webp',np.clip(np.hstack(T),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite('/home/claude/t/vit.png',cv2.resize(np.hstack(T).astype(np.uint8),(2400,600)))

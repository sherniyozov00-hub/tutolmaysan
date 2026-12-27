import numpy as np,cv2,math
O='/home/claude/runner/t/'
def noise(w,h,f,oct=5,s=0,per=.5):
    r=np.random.RandomState(s);o=np.zeros((h,w),np.float32);a=1;t=0
    for k in range(oct):
        q=f*2**k
        if q>=min(w,h): break
        g=r.rand(q,q).astype(np.float32);g=np.pad(g,2,mode='wrap');zx,zy=w/q,h/q;m=cv2.resize(g,None,fx=zx,fy=zy,interpolation=cv2.INTER_CUBIC);px,py=int(round(2*zx)),int(round(2*zy));o+=a*m[py:py+h,px:px+w];t+=a;a*=per
    return o/t
KICH={'summitN':.62,'summitG':.66,'jw':.70,'turar':.66,'hiltonG':.70,'sqb':.70,'lamel':.70,'aloqaC':.72,'nestK':.68,'nestJ':.68,'nestG':.66,'uchbur':.72,'parkinn':.8,'park8':.75,'slab19':.8,'qora':.85}
C=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def nrm(h,k):
    dx=np.roll(h,-1,1)-np.roll(h,1,1);dy=np.roll(h,-1,0)-np.roll(h,1,0);v=np.dstack([-dx*k,dy*k,np.ones_like(h)]);return v
class F:
    # px/m - aniqlik; a: rang, h: balandlik, g: shisha niqobi (1 shisha), tl: oyna qiyaligi
    def __init__(s,wm,hm,W,H,col,seed):
        s.W,s.H=W,H;s.kx,s.ky=W/wm,H/hm;s.a=np.zeros((H,W,3),np.float32)+C(col);s.h=np.zeros((H,W),np.float32);s.g=np.zeros((H,W),np.float32);s.m=np.zeros((H,W),np.float32);s.t=np.zeros((H,W,2),np.float32);s.r=np.random.RandomState(seed);s.seed=seed;s.a*=(1+(noise(W,H,5,6,seed)-.5)*.10+(noise(W,H,60,3,seed+1)-.5)*.05)[...,None]
    def S(s,x,y,w,h): return slice(max(0,int(round(s.H-(y+h)*s.ky))),max(0,int(round(s.H-y*s.ky)))),slice(max(0,int(round(x*s.kx))),max(0,int(round((x+w)*s.kx))))
    def rect(s,x,y,w,h,col,z=0,metal=0,shade=1):
        q=s.S(x,y,w,h);s.a[q]=(C(col) if isinstance(col,str) else np.array(col,np.float32))*shade;s.h[q]=z;s.g[q]=0;s.m[q]=metal
    def shadow(s,x,y,w,h,k): s.a[s.S(x,y,w,h)]*=k
    def glass(s,x,y,w,h,col,z=-6,curt=.3,tilt=.02,room=.5,vr=.10):
        q=s.S(x,y,w,h);n=s.a[q].shape[:2]
        if 0 in n: return
        r=s.r;yy=np.linspace(1,0,n[0])[:,None];xx=np.linspace(0,1,n[1])[None];b=C(col);vr=vr*.45;b=b*(1-vr+2*vr*r.rand());v=b[None,None]*(1-.35*yy[...,None]*0)*np.ones((*n,3),np.float32)
        v*= (.95+.09*yy*r.rand()+.03*xx)[...,None]
        k=r.rand()
        if k<curt: # parda yoki jalyuzi
            cc=C(['#cfc8b8','#b9b4a8','#a9b2b5','#d8d4ca'][r.randint(4)]);
            if r.rand()<.5: e=(yy>1-r.rand()*.8).astype(np.float32)*np.ones_like(xx);e=e*(.20+.05*np.sin(np.arange(n[0])*1.1)[:,None])
            else: ww=.12+.25*r.rand();e=((xx<ww)|(xx>1-ww)).astype(np.float32)*np.ones_like(yy);e=e*(.24+.08*np.sin(np.arange(n[1])*.55)[None])
            v=v*(1-e[...,None])+cc*e[...,None]
        elif k<curt+.15*room: v+=C('#6b5330')*(.5*yy**3)[...,None]*r.rand()
        s.a[q]=v;s.h[q]=z;s.g[q]=1;s.t[q]=(r.randn(2)*tilt).astype(np.float32)
    def save(s,n,q=92,dirt=.06,ns=1,gm=.76,gr=.06,mr=.62,sz=None):
        st=cv2.blur(noise(s.W,s.H,48,3,s.seed+5),(1,121));a=s.a*(1+(st-.5)*dirt*(1-s.g*.7))[...,None]+np.random.RandomState(1).randn(s.H,s.W,1).astype(np.float32)*.006
        # telefon xotirasi: uzoqdan ko'rinadigan minoralar 88 px/m, yaqindan ko'rinadiganlari to'liq
        kk=KICH.get(n,1);A8=(np.clip(a,0,1)[...,::-1]*255).astype(np.uint8);A8=A8 if kk==1 else cv2.resize(A8,(int(s.W*kk)//4*4,int(s.H*kk)//4*4),interpolation=cv2.INTER_AREA)
        cv2.imwrite(O+n+'.webp',A8,[cv2.IMWRITE_WEBP_QUALITY,q])
        wv=(noise(s.W,s.H,7,3,s.seed+7)-.5);v=nrm(cv2.GaussianBlur(s.h,(0,0),.9),.16*ns);wx=nrm(wv,3.2);v[...,:2]*=(1-s.g*.85)[...,None];v/=np.linalg.norm(v,axis=2,keepdims=True);v=v*.5+.5
        orm=np.dstack([np.ones_like(s.g),s.g*gr+(1-s.g)*np.where(s.m>0,.38,mr),s.g*gm+(1-s.g)*s.m]);z=(int(s.W*kk/2)//4*4,int(s.H*kk/2)//4*4);zr=(z[0]//2,z[1]//2)
        cv2.imwrite(O+n+'_n.webp',(cv2.resize(v,z,interpolation=cv2.INTER_AREA)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92]);cv2.imwrite(O+n+'_r.webp',(cv2.resize(orm,zr,interpolation=cv2.INTER_AREA)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])

# SUMMIT shimoliy yuzi: 10.4 m da bitta bronza qovurg'a bog'lami, orasi moviy-yashil shisha, och gorizontal oynalar
def shisha(f,wm,nx,fl,col,tr,fr,sp=None,vr=.12,curt=.12,th=.05,h=3.6,sel=.05,ltr='#7fa4ae'):
    pw=wm/nx
    for j in range(fl):
        for i in range(nx):
            x,y=i*pw,j*h;f.glass(x+th/2,y+.95,pw-th,h-.95-.05,col,vr=vr,curt=curt);f.glass(x+th/2,y+.05,pw-th,.86,sp or tr,vr=vr*.5,curt=0,room=0)
            if f.r.rand()<sel: f.glass(x+th/2,y+.95,pw-th,h-1.0,ltr,vr=.12,curt=0,room=0)
        f.rect(0,j*h-.025,wm,.06,fr,1,.5);f.rect(0,j*h+.905,wm,.045,fr,1,.5)
# shimoliy yuz: to'q ko'k shisha, bronza bog'lam (2 och chiziq orasida to'q tirqish) va shisha ustida yakka och qovurg'alar
f=F(10.4,14.4,1536,2048,'#1a2833',11);shisha(f,10.4,8,4,'#40505a','#38474f','#5c6b72',curt=.05,sel=.07,ltr='#6f98a4')
for d,w,c in((0,.13,'#d8c6a4'),(.13,.17,'#6b5d4a'),(.30,.10,'#2f2a24'),(.40,.20,'#9c8768'),(.60,.10,'#2f2a24'),(.70,.17,'#6b5d4a'),(.87,.13,'#cdb995')): f.rect(4.68+d,0,w,14.4,c,8 if c[1] in 'cd9' else 1,.35)
for x in(2.6,3.9,7.15,8.45): f.rect(x-.035,0,.07,14.4,'#b8b09c',5,.4)
f.shadow(5.68,0,.22,14.4,.5);f.save('summitN',gm=.70)
# g'arbiy yuz: moviy-yashil shisha, ingichka och to'r
f=F(9.6,14.4,1280,1920,'#22323c',21);shisha(f,9.6,8,4,'#5f8a93','#58808a','#a9c0bd',vr=.24,curt=.06,sel=.09,ltr='#a8cfca')
for i in range(8): f.rect(i*1.2-.02,0,.045,14.4,'#86a7ab' if i%2 else '#3a5560',1,.5)
f.save('summitG',gm=.70)
# JW: 3.6 m li oraliq, ichida och oyna va to'q ustun; 3 qavatli oq qovurg'alar har ustunda bir qavat surilgan
f=F(14.4,14.4,1792,1792,'#152431',12)
for j in range(4):
    for i in range(4):
        x,y=i*3.6,j*3.6;f.glass(x+.06,y+.95,1.10,2.55,'#304f60',vr=.08,curt=.05);f.glass(x+1.22,y+.95,1.12,2.55,'#57848f',vr=.14,curt=.14);f.glass(x+2.40,y+.95,1.12,2.55,'#426b7c',vr=.12,curt=.08);f.glass(x+.06,y+.08,3.46,.80,'#2a4553',vr=.05,curt=0,room=0)
        f.rect(x+1.17,y+.9,.05,2.65,'#7d9aa8',1,.5);f.rect(x+2.35,y+.9,.05,2.65,'#5d7a89',1,.5);f.rect(x+1.17,y+.90,2.4,.05,'#86a2ae',1,.5);f.rect(x+1.17,y+3.5,1.2,.05,'#6d8a98',1,.5)
    f.rect(0,j*3.6-.03,14.4,.07,'#3d5969',1,.5)
for i in range(4):
    for k in range(3): f.rect(i*3.6-.07 if i else 0,((k+i)%4)*3.6,.14,3.6,'#c5d0d4',6,.4)
f.save('jw',gm=.70)
# Turar joy: har oraliqda juft kichik to'q deraza, orasi moviy shisha
f=F(9.6,14.4,1280,1920,'#182733',13);shisha(f,9.6,8,4,'#466777','#3b5866','#566f7c',vr=.14,curt=.04,sel=.03,ltr='#6f9db2')
for j in range(4):
    for i in (1,2,5,6):
        x,y=i*1.2+(.12 if i%2 else .0),j*3.6;f.rect(x+.04,y+1.45,1.0,1.45,'#0b1015',-9);f.rect(x+.04,y+1.45,1.0,.06,'#6f8590',2);f.rect(x+.12,y+1.51,.84,.42,'#26323b',0)
for i in (0,3,4,7): f.rect(i*1.2+.55,0,.09,14.4,'#6f8fa0',5,.5)
f.save('turar',gm=.70)
# Hilton oynasi: 1.5 x 1.2 m li bir tekis to'r, har qavatda ikki yo'g'onroq to'q chiziq
f=F(12,14.4,1536,1843,'#141d26',14)
for j in range(12):
    for i in range(8): f.glass(i*1.5+.045,j*1.2+.04,1.41,1.12,['#5a6b75','#52626c','#5f717b'][j%3],vr=.16,curt=.03,room=.4)
    f.rect(0,j*1.2-.035,12,.07 if j%3 else .15,'#17212b' if j%3 else '#101820',2,.4)
for i in range(8): f.rect(i*1.5-.035,0,.07,14.4,'#17212b',2,.4)
f.save('hiltonG',gm=.72)
# Hilton podiumi va Kongress-xoll: jonli "to'r" - tartibsiz yumaloq katakli alyumin panjara
from scipy.spatial import cKDTree
def torr(n,cols,W,seed,back,face,name):
    r=np.random.RandomState(seed);p=[]
    for j in range(cols):
        for i in range(cols): p.append([(i+.5*(j%2)+.5+r.randn()*.17)%cols,(j+.5+r.randn()*.17)%cols])
    p=np.array(p)/cols*W;Q=np.concatenate([p+[a*W,b*W] for a in(-1,0,1) for b in(-1,0,1)]);yy,xx=np.mgrid[0:W,0:W];d,ix=cKDTree(Q).query(np.stack([xx.ravel(),yy.ravel()],1),k=3)
    d=d.reshape(W,W,3);c=W/cols;e=(d[...,1]-d[...,0])/c;e3=(d[...,2]-d[...,0])/c;thick=.13+.10*(noise(W,W,3,3,seed+2)-.3)
    # burchaklari yumaloq teshik
    m=np.minimum(e,1.0)-.22*np.exp(-(e3/.30)**2);b=np.clip((thick*1.7-m)/.035,0,1).astype(np.float32);f=F(n,n,W,W,back,seed)
    hole=1-b;f.a=f.a*(1-.0*hole)[...,None];sh=np.roll(np.roll(b,int(W*.012),0),int(W*.007),1);f.a*=(1-.55*np.clip(sh-b,0,1))[...,None]
    tone=1+(noise(W,W,6,4,seed+3)-.5)*.10;f.a=f.a*(1-b[...,None])+C(face)*tone[...,None]*b[...,None];f.h=cv2.GaussianBlur(b,(0,0),2.2)*14;f.m=b*.45;f.g=(1-b)*.0;f.save(name,sz=(W,W),mr=.42,ns=1.3);im=cv2.imread(O+name+'.webp');cv2.imwrite(O+name+'.webp',np.dstack([np.clip(np.where(b[...,None]>.3,im,cv2.GaussianBlur(im*(b[...,None]>.5),(0,0),9)*1.0+0),0,255).astype(np.uint8),(b*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,90])
torr(6.4,9,1536,31,'#b9b7ae','#cbc8bc','tor')
# SQB: 1.5 m qadamli qora tik qovurg'a, orasida moviy shisha va har qavatda och gorizontal belbog'
f=F(9,14.4,1152,1843,'#141d26',15)
for j in range(4):
    for i in range(6): x,y=i*1.5,j*3.6;f.glass(x+.03,y+1.05,.70,2.5,'#566672',vr=.16,curt=.08);f.glass(x+.76,y+1.05,.70,2.5,'#566672',vr=.16,curt=.08);f.glass(x+.03,y+.05,1.44,.95,'#8c9ba4',vr=.12,curt=0,room=0)
    f.rect(0,j*3.6-.02,9,.06,'#24323d',1,.5)
for i in range(6): f.rect(i*1.5-.02,0,.25,14.4,'#0e151b',7,.3);f.shadow(i*1.5+.23,0,.12,14.4,.6);f.rect(i*1.5-.02,0,.04,14.4,'#4b5a66',7,.4)
f.save('sqb',gm=.70)
# AloqaBank/BoMI: oq tik lamel, orasi qora shisha
f=F(8,14.4,1024,1843,'#0a0e12',16)
for j in range(4):
    for i in range(6): x,y=i*8/6,j*3.6;f.glass(x+.36,y+.5,.95,3.05,'#1d2831',curt=.05,vr=.2)
    f.rect(0,j*3.6,8,.46,'#0c1014',0)
for i in range(6): f.rect(i*8/6,0,.32,14.4,'#c9cdd0',10);f.shadow(i*8/6+.32,0,.18,14.4,.35)
f.save('lamel',gm=.70)
# BoMI pasti: qora ko'zgu shisha
f=F(9.6,14.4,1024,1536,'#0b1015',17)
for j in range(4):
    for i in range(8): x,y=i*1.2,j*3.6;f.glass(x+.02,y+.03,1.16,3.54,'#39424c',curt=.03,vr=.12,tilt=.03)
f.save('qora',gm=.62,gr=.06)
# Mall yuqori qavati: osmonni aks ettiruvchi kulrang-siyohrang ko'zgu shisha, ingichka to'r
f=F(12,6.4,1536,820,'#2b2f38',44)
for j in range(2):
    for i in range(8): f.glass(i*1.5+.018,j*3.2+.018,1.464,3.164,'#65666f',curt=0,vr=.10,room=0)
f.save('kuzgu',gm=.76,gr=.05)
# AloqaBank o'rtasi: kulrang-moviy shisha, har qavatda ingichka och belbog'
f=F(9,14.4,1080,1728,'#2a3a40',18)
for j in range(4):
    for i in range(6): x,y=i*1.5,j*3.6;f.glass(x+.02,y+.95,1.46,2.6,'#55646a',vr=.12,curt=.06);f.glass(x+.02,y+.05,1.46,.86,'#86a5a9',vr=.06,curt=0,room=0)
    f.rect(0,j*3.6-.02,9,.06,'#3d5058',1,.4);f.rect(0,j*3.6+.9,9,.05,'#3d5058',1,.4)
f.save('aloqaC',gm=.68)
# Nest One: uch qavatli guruhlar - tik ustunlar, har 3 qavatda och gorizontal belbog', ayrim oraliqda balkon
def nest(n,seed,ust,bel,dev,sh,wp,gm):
    f=F(9.6,10.8,1280,1440,dev,seed)
    for i in range(4):
        x=i*2.4
        for j in range(3):
            y=j*3.6;bal=(i==2);f.rect(x+wp,y+.0,2.4-wp,3.6,dev,-4);p=(2.4-wp-.06)/2
            if bal:
                f.rect(x+wp,y+1.05,2.4-wp,2.3,'#171c21',-14);f.glass(x+wp+.1,y+1.1,1.0,2.15,sh,z=-14,vr=.1,curt=.3);f.rect(x+wp,y+.10,2.4-wp,.98,'#a4a9ae',3);f.rect(x+wp,y+1.04,2.4-wp,.06,'#d8dadb',4);f.shadow(x+wp,y+2.9,2.4-wp,.45,.45)
            else:
                for a in range(2): f.glass(x+wp+.03+a*(p+.03),y+.62,p-.02,2.72,sh,vr=.18,curt=.22);f.rect(x+wp+.03+a*(p+.03),y+1.02,p-.02,.05,'#59616a',-3)
                f.rect(x+wp,y+.06,2.4-wp,.54,'#6f7780' if wp<.4 else '#5d5751',-3)
            f.shadow(x+wp,y+3.3,2.4-wp,.12,.6)
    for i in range(4): f.rect(i*2.4,0,wp,10.8,ust,9);f.shadow(i*2.4+wp,0,.14,10.8,.5)
    f.rect(0,0,9.6,.42,bel,12);f.shadow(0,10.5,9.6,.3,.55);f.save(n,gm=gm)
nest('nestK',19,'#c3c6cd','#dcdee2','#4a4f55','#70757a',.26,.42)
nest('nestJ',20,'#ab9c8f','#d2c5b8','#3b3835','#414a52',.62,.42)
# Nest One yuqori shaftlari: och kulrang-moviy silliq to'r, bir ustunida to'q lodjiyalar
f=F(9.6,10.8,1280,1440,'#7f8894',26)
for j in range(6):
    for i in range(8):
        x,y=i*1.2,j*1.8;f.glass(x+.03,y+.03,1.14,1.74,['#a3a3a2','#959697'][(i+j)%2],vr=.10,curt=.06,room=.2)
for j in range(3):
    for i in (3,4): x,y=i*1.2,j*3.6;f.rect(x+.04,y+1.2,1.12,2.0,'#1b2128',-12);f.rect(x+.04,y+1.2,1.12,.07,'#c2c7cd',3);f.glass(x+.1,y+1.95,1.0,1.15,'#4d5763',z=-12,vr=.2,curt=.3)
for i in range(9): f.rect(i*1.2-.02,0,.05,10.8,'#a9b1ba',2,.4)
for j in range(7): f.rect(0,j*1.8-.02,9.6,.05,'#a9b1ba',2,.4)
f.save('nestG',gm=.38)
# Boulevard: klassik fasad - pilyastr, sandrik, ravoqli oynalar, gipschi naqsh
W,H=1920,2112;f=F(12,13.2,W,H,'#e2d9c7',22);K=W/12;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/K;Y=(H-yy)/K
def arch(cx,y0,w,h,col,z,glass=False): # yarim doira tepali shakl
    m=(np.abs(X-cx)<w/2)&(Y>y0)&((Y<y0+h-w/2)|((X-cx)**2+(Y-(y0+h-w/2))**2<(w/2)**2));f.a[m]=C(col)*(1 if not glass else 1);f.h[m]=z;f.g[m]=1 if glass else 0;return m
# travertin: yotiq qatlam va mayda g'ovaklar
_n=cv2.resize(noise(480,2112,5,6,71,.62)[:, :],(W,H));_v=cv2.resize(cv2.blur(noise(1024,1024,96,3,72),(181,1)),(W,H));f.a*=(1+(_v-.5)*.34+(_n-.5)*.10)[...,None];_p=(cv2.resize(cv2.blur(np.random.RandomState(73).rand(1056,960).astype(np.float32),(9,1)),(W,H))>.80);f.a[_p]*=.84;f.h[_p]-=1.2
def moz(cx,y0,w,h): # sharqona mozaika panno: feruza-ko'k, oltin, oq
    q=f.S(cx-w/2,y0,w,h);yy_,xx_=np.mgrid[0:f.a[q].shape[0],0:f.a[q].shape[1]];u=xx_/K;v=yy_/K;P=.34;a=np.abs((u/P)%1-.5);b=np.abs((v/P)%1-.5);st=np.minimum(np.maximum(a,b)/.30,(a+b)/(.30*1.4142));c=np.where((st<.42)[...,None],C('#d9a83c'),np.where((st<.62)[...,None],C('#f3efe2'),np.where((st<1)[...,None],C('#1f6f9c'),C('#2fa3ab'))));ed=(np.abs(st-1)<.06)|(np.abs(st-.62)<.05);c=np.where(ed[...,None],C('#f3efe2'),c)
    t=((xx_%5==0)|(yy_%5==0));c=c*(1-.16*t[...,None])*(1+(f.r.rand(*c.shape[:2],1)-.5)*.10);f.a[q]=c.astype(np.float32);f.h[q]=1;f.g[q]=.45
for j in range(4):
    y=j*3.3;top=j==3
    for k in range(5): f.shadow(0,y+.55+k*.5,12,.018,.84)
    f.rect(0,y+3.0,12,.3,'#efe8da',7);f.rect(0,y+3.12,12,.07,'#d3c8b3',4);f.shadow(0,y+2.88,12,.12,.62)
    for i in range(4):
        cx=i*3+1.5
        if (i+j)%2==0 or top: # ravoqli oyna
            arch(cx,y+.38,1.94,2.52,'#f1ebde',6);arch(cx,y+.46,1.56,2.26,'#352f28',-3);m=arch(cx,y+.52,1.40,2.14,'#6b7c88',-7,True);q=np.where(m);f.a[m]*=(.7+.5*(Y[m]-y)/3.3)[...,None]
            f.rect(cx-.03,y+.5,.06,2.1,'#e9e3d6',0);f.rect(cx-.7,y+1.92,1.4,.06,'#e9e3d6',0);f.rect(cx-.12,y+2.62,.24,.36,'#f6f1e6',9)
        else: # to'rtburchak oyna, uchburchak sandrik
            f.rect(cx-.95,y+.38,1.9,2.2,'#f1ebde',5);f.rect(cx-.74,y+.46,1.48,2.02,'#352f28',-3)
            for a in(0,1): f.glass(cx-.69+a*.71,y+.52,.66,1.28,'#6b7c88',curt=.55,z=-7);f.glass(cx-.69+a*.71,y+1.86,.66,.56,'#6b7c88',curt=.3,z=-7)
            t=(np.abs(X-cx)<1.1*(1-(Y-(y+2.58))/.36))&(Y>y+2.58)&(Y<y+2.94);f.a[t]=C('#f3ede1');f.h[t]=8;t2=(np.abs(X-cx)<.8*(1-(Y-(y+2.63))/.22))&(Y>y+2.63)&(Y<y+2.85);f.a[t2]=C('#d6ccb8');f.h[t2]=5
        if j in(1,3): f.rect(cx-1.02,y-.02,2.04,.36,'#f3ede1',5);moz(cx,y+.02,1.94,.28)
        else:
            for sx in(-.5,0,.5):
                R2=(X-cx-sx)**2+(Y-(y+.2))**2;an=np.arctan2(Y-(y+.2),X-cx-sx);t=R2<(.10+.035*np.cos(an*6))**2;f.a[t]=C('#f3ede1');f.h[t]=7
    if True:
        for i in range(5):
            x=(i*3)%12;f.rect(x-.17 if x else 0,y,.34 if x else .17,3.0,'#ece4d5',6)
            for q in(-.08,0,.08):
                if x: f.shadow(x+q-.012,y+.4,.024,2.2,.82)
            if x: f.rect(x-.24,y+2.66,.48,.3,'#f5efe3',9);f.rect(x-.22,y+.1,.44,.22,'#f2ebdd',8);f.shadow(x+.17,y+.3,.06,2.3,.72)
            else: f.rect(11.83,y,.17,3.0,'#ece4d5',6)
f.save('blvd',gm=.5,ns=1.2)
# Park in Mall / Park Inn
f=F(12,14.4,1152,1382,'#b9bcbd',18)
for j in range(4):
    for i in range(4):
        x,y=i*3,j*3.6;f.rect(x+.2,y+.5,2.6,2.6,'#3a3f44',-1);f.glass(x+.26,y+.56,1.6,2.48,'#8aa0ac',curt=.4);f.glass(x+1.92,y+.56,.82,2.48,'#8aa0ac',curt=.4);f.shadow(x+.2,y+2.95,2.6,.15,.5)
        if (i*3+j*5)%7==0: f.rect(x+1.92,y+.56,.82,2.48,'#c07a2c',1)
    f.shadow(0,y,12,.03,.7)
f.save('parkinn',gm=.66)
# Uch bo'lakli uzun bino: har qavatda och pushti-oq belbog', orasi qora shisha (suratdan)
f=F(12,12.8,1200,1280,'#14181c',41)
for j in range(4):
    y=j*3.2
    for i in range(8): f.glass(i*1.5+.03,y+1.02,1.44,2.1,'#39434c',vr=.25,curt=.30)
    f.rect(0,y-.02,12,1.04,'#d9d1cd',12);f.rect(0,y+.94,12,.1,'#ebe5e1',14);f.shadow(0,y+.02,12,.05,.6);f.shadow(0,y+2.9,12,.28,.45)
    for i in range(4): f.shadow(i*3,y,.02,1.02,.7)
for i in range(2): f.rect(i*6-.0,0,.14,12.8,'#6e5f60',6)
f.save('slab19',gm=.6)
# Park shimolidagi 8 qavatli uylar: oq devor, jigarrang tik tasma, lodjiya
f=F(12,12.8,1536,1638,'#dcdcd6',42)
for j in range(4):
    y=j*3.2;f.rect(0,y-.03,12,.09,'#c9c9c3',2)
    # 0-3: lodjiya, 3-4.2 jigarrang tasma, 4.2-7.2 oyna, 7.2-10.8 lodjiya, 10.8-12 oyna
    for x,w in((.2,2.7),(7.5,3.1)):
        f.rect(x,y+.12,w,2.86,'#4b4f52',-14);f.glass(x+.1,y+1.1,w*.55,1.75,'#6d7d88',curt=.45,z=-16);f.glass(x+.16+w*.55,y+.2,w*.38,2.65,'#6d7d88',curt=.3,z=-16);f.shadow(x,y+2.2,w,.78,.55);f.rect(x-.06,y+.06,w+.12,1.0,'#eeeeea',9);f.rect(x-.06,y+1.03,w+.12,.05,'#a9adae',10,.5);f.shadow(x,y+.5,w,.02,.8)
    f.rect(3.15,y,1.0,3.2,'#8a6250',5);f.shadow(3.15,y,1.0,.03,.7)
    for x,w in((4.7,1.7),(11.0,.8)):
        f.rect(x-.07,y+.85,w+.14,1.75,'#f3f3ef',4);f.rect(x,y+.92,w,1.6,'#33393d',-4)
        n=2 if w>1 else 1
        for a in range(n): f.glass(x+.05+a*w/n,y+.97,w/n-.1,1.5,'#6d7d88',curt=.45,z=-7)
        f.rect(x-.12,y+.78,w+.24,.07,'#d9d9d4',9)
    if j%2==0: f.rect(6.62,y+.5,.62,.5,'#e9e9e6',12);cv2.circle(f.a,(int(6.93*f.kx),int(f.H-(y+.75)*f.ky)),20,(.55,.57,.58),-1)
f.save('park8',gm=.5)
# Kongress va podium ichki devori: poldan shiftgacha shisha, iliq yorug' foye
f=F(12,6,1536,768,'#2a2f33',43)
for i in range(8):
    x=i*1.5;f.glass(x+.03,.05,1.44,2.85,'#5d6260',vr=.14,curt=.05,room=3);f.glass(x+.03,3.05,1.44,2.9,'#666a66',vr=.12,curt=0,room=3)
    q=f.S(x+.03,2.5,1.44,.4);f.a[q]=f.a[q]*.5+C('#ffe2a8')*.38;q=f.S(x+.03,5.5,1.44,.45);f.a[q]=f.a[q]*.45+C('#ffe2a8')*.42
f.save('foye',gm=.25)
# Mall: 1.6 m li oq uchburchak panellar; bo'rtma piramidalar o'yinda haqiqiy hajm bilan qo'yiladi
s_=1.6;hh=s_*math.sqrt(3)/2;WM,HM=s_*6,hh*6;W=1440;H=int(round(W*HM/WM));f=F(WM,HM,W,H,'#eef0f0',23);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/W*WM;Y=(H-yy)/H*HM
v=Y/hh;row=np.floor(v);fv=v-row;u=X/s_-(row%2)*.5-fv*.5;cu=np.floor(u);fu=u-cu;up=(fu+fv<1);l0=np.where(up,fv,1-fv);l1=np.where(up,fu,1-fu);l2=1-l0-l1;m=np.minimum(np.minimum(l0,l1),l2)*hh
key=f.r.rand(6,6,2);kk=key[row.astype(int)%6,cu.astype(int)%6,up.astype(int)];f.a*=(1+(f.r.rand(6,6,2)[row.astype(int)%6,cu.astype(int)%6,up.astype(int)]-.5)*.022)[...,None];f.a*=(.60+.40*np.clip((m-.006)/.012,0,1))[...,None];f.h=np.minimum(m,.025)*180
f.save('uchbur',dirt=.02,ns=1.6,mr=.40,sz=(W,H))
# Oq yirik plita (soyabon, ustun)
f=F(4.8,4.8,1024,1024,'#e4e3df',21)
for j in range(4):
    for i in range(2): x=i*2.4+(j%2)*1.2;q=f.r.randn()*.018;f.a[f.S(x%4.8,j*1.2,2.4,1.2)]*=1+q;f.shadow(x%4.8,j*1.2,.018,1.2,.55)
    f.shadow(0,j*1.2,4.8,.018,.55)
f.save('plita',mr=.35)
# Mall poli: yirik jilo berilgan marmar
W=H=1536;f=F(6,6,W,H,'#ddd7cc',22);r=f.r
for j in range(5):
    for i in range(5):
        q=f.S(i*1.2,j*1.2,1.2,1.2);n=f.a[q].shape[:2];ve=noise(320,320,3,6,100+i*7+j*31,.62);x0,y0=r.randint(0,20),r.randint(0,20);v=np.abs(cv2.resize(ve,(n[1],n[0]))-.5);w=np.abs(cv2.resize(noise(320,320,5,5,300+i*5+j*17,.6),(n[1],n[0]))-.47)
        f.a[q]*=(1+r.randn()*.022)*(1-.16*np.exp(-v*55)-.07*np.exp(-w*90))[...,None]
    
for i in range(5): f.shadow(i*1.2,0,.007,6,.72);f.shadow(0,i*1.2,6,.007,.72)
f.save('zal',q=90)

# Yog'och reyka (balkon qoplamasi)
f=F(2.4,2.4,1024,1024,'#2c1a10',24)
for i in range(24):
    t=f.r.randn()*.07;x=i*.1;f.rect(x+.012,0,.074,2.4,C('#a9744a')*(1+t),8);q=f.S(x+.012,0,.074,2.4);g=noise(1024,1024,4,5,400+i,.6);f.a[q]*=(1+(cv2.resize(g[:, :80],(f.a[q].shape[1],1024))-.5)*.35)[...,None];f.shadow(x+.012,0,.012,2.4,.75)
f.save('reyka',mr=.5)
# Girih: 8 qirrali yulduz to'ri, jez chiziq och marmarda
W=1024;f=F(1.2,1.2,W,W,'#efe6d4',25);yy,xx=np.mgrid[0:W,0:W].astype(np.float32);b=np.zeros((W,W));fil=np.zeros((W,W))
for ox,oy in((.5,.5),(0,0),(0,1),(1,0),(1,1)):
    cx=xx/W-ox;cy=yy/W-oy;a=np.abs(cx)+np.abs(cy);mx=np.maximum(np.abs(cx),np.abs(cy));st=np.minimum(mx/.25,a/(.25*1.41421));b=np.maximum(b,np.clip((.055-np.abs(st-1))/.02,0,1));b=np.maximum(b,np.clip((.05-np.abs(st-.55))/.02,0,1));fil=np.maximum(fil,(st<.55)*1.);f.a[(st>=.62)&(st<.93)]=C('#2f6f86')*1.0
f.a[fil>0]=C('#e9dcc0')
for sx,sy in((1,1),(1,-1)):
    d=np.abs((xx/W-.5)*sx-(yy/W-.5)*sy);w=np.minimum(np.abs(d),np.abs(d-.5));b=np.maximum(b,np.clip((.014-w)/.005,0,1)*((np.abs(xx/W-.5)+np.abs(yy/W-.5))>.36))
f.a=f.a*(1-b[...,None]).astype(np.float32)+C('#b9924f')*b[...,None].astype(np.float32);f.h=(b*8).astype(np.float32);f.m=(b*.8).astype(np.float32);f.save('girih',mr=.35,sz=(W,W))
# LED ekran: ko'k, oq-siyoh, yashil to'lqinlar
W,H=3072,512;xx,yy=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H));n1=cv2.resize(noise(1536,512,4,5,5),(W,H));n2=cv2.resize(noise(1536,512,6,5,6),(W,H));a=np.zeros((H,W,3),np.float32)
y1=.36+.02*np.sin(xx*3);y2=.62+.02*np.sin(xx*3+.4);top=yy<y1;bot=yy>y2
bl=C('#0b3aa6')+(np.clip((n1-.47)*11,0,1)*np.clip(1.3-np.abs(yy-.2)*6,0,1))[...,None]*C('#2fa6d8');gr=C('#063a1a')+(np.clip((n2-.5+.12*np.sin(xx*60+n1*9))*24,0,1)*np.clip(1.6-np.abs(yy-.74)*8,0,1))[...,None]*C('#1fd23a')
a[:]=C('#8a86e8')*(1+.05*(n1-.5))[...,None];a[top]=bl[top];a[bot]=gr[bot];ln=np.minimum(np.abs(yy-y1),np.abs(yy-y2));a=a*(1-np.exp(-(ln/.006)**2))[...,None]+C('#c2264a')*np.exp(-(ln/.006)**2)[...,None];a*=(.94+.06*((np.arange(W)%4>0)[None]*1.))[...,None]
cv2.imwrite(O+'led.webp',(np.clip(a,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
import glob,os
for n in('summit','hilton','nest','panj'):
    for e in('','_n','_r'):
        if os.path.exists(O+n+e+'.webp'): os.remove(O+n+e+'.webp')
fs=['summitN','summitG','jw','turar','hiltonG','tor','sqb','lamel','qora','aloqaC','nestK','nestJ','nestG','blvd','slab19','park8','foye','uchbur','reyka','girih'];print({n:[os.path.getsize(O+n+e+'.webp')//1000 for e in('','_n','_r')] for n in fs})
cv2.imwrite('/home/claude/t/tx.png',np.vstack([np.hstack([cv2.resize(cv2.imread(O+n+'.webp')[-1000:,:1000],(620,620)) for n in fs[k:k+8]]) for k in(0,8)]))

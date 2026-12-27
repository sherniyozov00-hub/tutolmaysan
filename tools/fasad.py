import numpy as np,cv2,math
O='/home/claude/runner/t/'
def noise(w,h,f,oct=5,s=0,per=.5):
    r=np.random.RandomState(s);o=np.zeros((h,w),np.float32);a=1;t=0
    for k in range(oct):
        q=f*2**k
        if q>=min(w,h): break
        g=r.rand(q,q).astype(np.float32);g=np.pad(g,2,mode='wrap');zx,zy=w/q,h/q;m=cv2.resize(g,None,fx=zx,fy=zy,interpolation=cv2.INTER_CUBIC);px,py=int(round(2*zx)),int(round(2*zy));o+=a*m[py:py+h,px:px+w];t+=a;a*=per
    return o/t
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
        cv2.imwrite(O+n+'.webp',(np.clip(a,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
        wv=(noise(s.W,s.H,7,3,s.seed+7)-.5);v=nrm(cv2.GaussianBlur(s.h,(0,0),.9),.16*ns);wx=nrm(wv,3.2);v[...,:2]*=(1-s.g*.85)[...,None];v/=np.linalg.norm(v,axis=2,keepdims=True);v=v*.5+.5
        orm=np.dstack([np.ones_like(s.g),s.g*gr+(1-s.g)*np.where(s.m>0,.38,mr),s.g*gm+(1-s.g)*s.m]);z=sz or (s.W//2,s.H//2)
        cv2.imwrite(O+n+'_n.webp',(cv2.resize(v,z,interpolation=cv2.INTER_AREA)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92]);cv2.imwrite(O+n+'_r.webp',(cv2.resize(orm,z,interpolation=cv2.INTER_AREA)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])

# SUMMIT shimoliy yuzi: 10.4 m da bitta bronza qovurg'a bog'lami, orasi moviy-yashil shisha, och gorizontal oynalar
def shisha(f,wm,nx,fl,col,tr,fr,sp=None,vr=.12,curt=.12,th=.05,h=3.6):
    pw=wm/nx
    for j in range(fl):
        for i in range(nx):
            x,y=i*pw,j*h;f.glass(x+th/2,y+.95,pw-th,h-.95-.06,col,vr=vr,curt=curt);f.glass(x+th/2,y+.06,pw-th,.84,sp or tr,vr=vr*.6,curt=0,room=0)
            if f.r.rand()<.3: f.glass(x+th/2,y+h-.75,pw-th,.68,tr,vr=.08,curt=0,room=0)
        f.rect(0,j*h-.02,wm,.07,fr,1,.5);f.rect(0,j*h+.90,wm,.05,fr,1,.5)
f=F(10.4,14.4,1248,1728,'#22323c',11);shisha(f,10.4,8,4,'#4d7f94','#6d9aa5','#2b3b44')
for d,w,c in((0,.16,'#b39b79'),(.16,.10,'#5f5140'),(.26,.13,'#c4ad8a'),(.39,.12,'#5a4c3c'),(.51,.16,'#b39b79'),(.67,.10,'#665743'),(.77,.13,'#bda683')): f.rect(4.75+d,0,w,14.4,c,8 if c[1] in 'bc' else 2,.45)
f.shadow(5.65,0,.16,14.4,.55);f.save('summitN',gm=.72)
f=F(9.6,14.4,1152,1728,'#22323c',21);shisha(f,9.6,8,4,'#5a93a8','#80b0b8','#33454e',vr=.16);f.save('summitG',gm=.72)
# JW: to'q ko'k-moviy, mayda to'r
f=F(9.6,14.4,1152,1728,'#1c2a34',12)
for j in range(4):
    for i in range(8):
        x,y=i*1.2,j*3.6;f.glass(x+.03,y+1.0,1.14,2.5,'#477c97',vr=.10,curt=.08);f.glass(x+.03,y+.06,1.14,.88,'#37667f',vr=.05,curt=0,room=0)
    f.rect(0,j*3.6-.03,9.6,.08,'#8a989f',2,.6);f.rect(0,j*3.6+.94,9.6,.05,'#5a6a74',1,.6)
for i in range(8): f.rect(i*1.2-.02,0,.05,14.4,'#6d7c85',2,.6)
f.save('jw',gm=.72)
# Turar joy: ko'k shisha ustunlar orasida to'q kvadrat lodjiyalar
f=F(9.6,14.4,1152,1728,'#1c2a34',13);shisha(f,9.6,8,4,'#4a7d97','#7fa9b8','#3a4b5a',vr=.12)
for j in range(4):
    for i in (1,2,5,6):
        x,y=i*1.2,j*3.6;f.rect(x+.02,y+1.35,1.16,1.55,'#0f1519',-9);f.rect(x+.02,y+1.35,1.16,.07,'#9aa7ad',2);f.rect(x+.12,y+1.42,.94,.5,'#3d4a54',0)
for i in (0,3,4,7): f.rect(i*1.2+.5,0,.12,14.4,'#a9b8bf',6,.5)
f.save('turar',gm=.72)
# Hilton oynasi: kulrang-ko'k kvadrat to'r
f=F(12,14.4,1536,1843,'#18222c',14)
for j in range(4):
    for i in range(8):
        x,y=i*1.5,j*3.6;f.glass(x+.05,y+1.25,1.40,2.1,'#5b7180',vr=.16,curt=.10);f.glass(x+.03,y+.06,1.44,1.1,'#40525e',vr=.06,curt=0,room=0)
        f.rect(x-.03,y,.07,3.6,'#1b2631',2,.4)
    f.rect(0,j*3.6-.04,12,.10,'#1b2631',3,.4);f.rect(0,j*3.6+1.17,12,.08,'#223040',1,.4);f.rect(0,j*3.6+3.35,12,.06,'#223040',1,.4)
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
# SQB: zich ingichka tik chiziq, qavatlar och yo'l
f=F(9,14.4,1152,1843,'#1d2a35',15)
for j in range(4):
    for i in range(12): x,y=i*.75,j*3.6;f.glass(x+.03,y+.95,.69,2.6,'#4a606d',vr=.09,curt=.10);f.glass(x+.03,y+.06,.69,.84,'#647c87',vr=.05,curt=0,room=0)
    f.rect(0,j*3.6-.02,9,.06,'#3b4a56',1,.5)
for i in range(12): f.rect(i*.75-.02,0,.075,14.4,'#b9c4cb',6,.6);f.shadow(i*.75+.055,0,.06,14.4,.55)
f.save('sqb',gm=.72)
# AloqaBank/BoMI: oq tik lamel, orasi qora shisha
f=F(8,14.4,1024,1843,'#0d1217',16)
for j in range(4):
    for i in range(8): x,y=i,j*3.6;f.glass(x+.3,y+.5,.66,3.05,'#2b3a47',curt=.08,vr=.2)
    f.rect(0,j*3.6,8,.46,'#10151a',0)
for i in range(8): f.rect(i,0,.28,14.4,'#d5d9dc',10);f.shadow(i+.28,0,.14,14.4,.4)
f.save('lamel',gm=.72)
# BoMI pasti: qora ko'zgu shisha
f=F(9.6,14.4,1024,1536,'#0b1015',17)
for j in range(4):
    for i in range(8): x,y=i*1.2,j*3.6;f.glass(x+.02,y+.03,1.16,3.54,'#39424c',curt=.03,vr=.12,tilt=.03)
f.save('qora',gm=.62,gr=.06)
# Mall yuqori qavati: osmonni aks ettiruvchi kulrang-siyohrang ko'zgu shisha, ingichka to'r
f=F(12,6.4,1536,820,'#2b2f38',44)
for j in range(2):
    for i in range(8): f.glass(i*1.5+.018,j*3.2+.018,1.464,3.164,'#80838c',curt=0,vr=.05,room=0)
f.save('kuzgu',gm=.74,gr=.05)
# AloqaBank o'rtasi: och yashil-moviy, har qavatda oq-shaffof belbog'
f=F(9,14.4,1080,1728,'#2a3a40',18)
for j in range(4):
    for i in range(6): x,y=i*1.5,j*3.6;f.glass(x+.02,y+1.3,1.46,2.25,'#5b757b',vr=.09,curt=.12);f.glass(x+.02,y+.05,1.46,1.2,'#8ea8aa',vr=.05,curt=0,room=0)
    f.rect(0,j*3.6-.02,9,.06,'#5a6c72',1,.4);f.rect(0,j*3.6+1.25,9,.05,'#5a6c72',1,.4)
f.save('aloqaC',gm=.66)
# Nest One: kulrang ramka, oynalar, balkon bo'laklari
f=F(9.6,14.4,1152,1728,'#bcbdc3',19)
for j in range(4):
    for i in range(4):
        x,y=i*2.4,j*3.6;bal=i==2
        f.rect(x+.16,y+.12,2.1,3.3,'#3a424c',-3)
        for a in range(2): f.glass(x+.22+a*1.02,y+1.0,.96,2.36,'#5c656e',vr=.16,curt=.22);f.glass(x+.22+a*1.02,y+.18,.96,.76,'#8b9099',vr=.05,curt=0,room=0)
        if bal: f.rect(x+.16,y+1.05,2.1,2.35,'#20262c',-12);f.rect(x+.16,y+.3,2.1,.95,'#9ba1aa',4);f.shadow(x+.16,y+3.0,2.1,.4,.5)
        f.shadow(x+.16,y+3.32,2.1,.1,.6)
    f.rect(0,j*3.6-.05,9.6,.15,'#cfd0d5',3)
for i in range(4): f.rect(i*2.4-.03,0,.2,14.4,'#d2d3d8',5);f.shadow(i*2.4+.17,0,.07,14.4,.6)
f.save('nestK',gm=.42)
# Nest One jigarrang qismi: tik pilyastr, ikki qavatli tor oynalar
f=F(9.6,14.4,1152,1728,'#93857b',20)
for j in range(2):
    for i in range(6):
        x,y=i*1.6,j*7.2;f.rect(x+.42,y+.35,.86,6.5,'#2a2a2c',-8)
        for a in range(2): f.glass(x+.46,y+.55+a*3.25,.78,2.7,'#4a525b',vr=.16,curt=.22)
        f.rect(x+.42,y+3.3,.86,.5,'#7d6f66',-2);f.shadow(x+.42,y+6.65,.86,.2,.5)
    f.rect(0,j*7.2-.1,9.6,.3,'#a89a90',4);f.shadow(0,j*7.2-.2,9.6,.1,.6)
for i in range(6): f.rect(i*1.6-.12,0,.3,14.4,'#a3958b',9);f.shadow(i*1.6+.18,0,.08,14.4,.6)
f.save('nestJ',gm=.42)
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
bl=C('#0d2f9c')+(np.clip((n1-.45)*5,0,1)*np.clip(1.3-np.abs(yy-.2)*6,0,1))[...,None]*C('#2fa6d8');gr=C('#07381c')+(np.clip((n2-.5+.12*np.sin(xx*60+n1*9))*7,0,1)*np.clip(1.6-np.abs(yy-.74)*8,0,1))[...,None]*C('#15c24a')
a[:]=C('#b9b0f0')*(1+.05*(n1-.5))[...,None];a[top]=bl[top];a[bot]=gr[bot];ln=np.minimum(np.abs(yy-y1),np.abs(yy-y2));a=a*(1-np.exp(-(ln/.006)**2))[...,None]+C('#c2264a')*np.exp(-(ln/.006)**2)[...,None];a*=(.94+.06*((np.arange(W)%4>0)[None]*1.))[...,None]
cv2.imwrite(O+'led.webp',(np.clip(a,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
import glob,os
for n in('summit','hilton','nest','panj'):
    for e in('','_n','_r'):
        if os.path.exists(O+n+e+'.webp'): os.remove(O+n+e+'.webp')
fs=['summitN','summitG','jw','turar','hiltonG','tor','sqb','lamel','qora','aloqaC','nestK','nestJ','blvd','slab19','park8','foye','uchbur','reyka','girih'];print({n:[os.path.getsize(O+n+e+'.webp')//1000 for e in('','_n','_r')] for n in fs})
cv2.imwrite('/home/claude/t/tx.png',np.vstack([np.hstack([cv2.resize(cv2.imread(O+n+'.webp')[-1000:,:1000],(620,620)) for n in fs[k:k+8]]) for k in(0,8)]))

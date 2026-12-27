import numpy as np,cv2,math
O='/home/claude/runner/t/'
def noise(w,h,f,oct=5,s=0,per=.5):
    r=np.random.RandomState(s);o=np.zeros((h,w),np.float32);a=1;t=0
    for k in range(oct):
        q=f*2**k
        if q>=min(w,h): break
        g=r.rand(q,q).astype(np.float32);g=np.pad(g,2,mode='wrap');zx,zy=w/q,h/q;m=cv2.resize(g,None,fx=zx,fy=zy,interpolation=cv2.INTER_CUBIC);px,py=int(round(2*zx)),int(round(2*zy));o+=a*m[py:py+h,px:px+w];t+=a;a*=per
    return o/t
KICH={'summitN':.75,'summitG':.75,'jw':.86,'turar':.7,'turarJ':1,'hiltonG':.86,'sqb':.70,'lamel':.70,'aloqaC':.72,'nestS':.8,'turarOq':.7,'uchbur':.72,'parkinn':.8,'park8':.75,'slab19':.8,'qora':.85}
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

def arch(cx,y0,w,h,col,z,glass=False): # yarim doira tepali shakl
    m=(np.abs(X-cx)<w/2)&(Y>y0)&((Y<y0+h-w/2)|((X-cx)**2+(Y-(y0+h-w/2))**2<(w/2)**2));f.a[m]=C(col);f.h[m]=z;f.g[m]=1 if glass else 0;return m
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
for d,w,c in((0,.13,'#b3a17e'),(.13,.17,'#6b5d4a'),(.30,.10,'#2f2a24'),(.40,.20,'#7d6d54'),(.60,.10,'#2f2a24'),(.70,.17,'#6b5d4a'),(.87,.13,'#a89675')): f.rect(4.68+d,0,w,14.4,c,8 if c[1] in 'cd9' else 1,.35)
for x in(2.6,3.9,7.15,8.45): f.rect(x-.035,0,.07,14.4,'#8f8877',5,.4)
f.shadow(5.68,0,.22,14.4,.5);f.save('summitN',gm=.70)
# g'arbiy yuz: moviy-yashil shisha, ingichka och to'r
f=F(9.6,14.4,1280,1920,'#22323c',21);shisha(f,9.6,8,4,'#5f8a93','#58808a','#a9c0bd',vr=.24,curt=.06,sel=.09,ltr='#a8cfca')
for i in range(8): f.rect(i*1.2-.02,0,.045,14.4,'#86a7ab' if i%2 else '#3a5560',1,.5)
f.save('summitG',gm=.70)
# JW (213-surat, 8256 px): to'q ko'k-yashil silliq shisha, 1.2 m qadamli ingichka och tik chiziq, har qavatda nozik gorizontal, ba'zi joyda parda
f=F(14.4,14.4,1792,1792,'#12222b',12)
for j in range(4):
    for i in range(12):
        x,y=i*1.2,j*3.6;f.glass(x+.02,y+.86,1.16,2.72,['#2b5666','#254d5e','#30606f'][(i*5+j*3)%3],vr=.16,curt=.07,room=.5);f.glass(x+.02,y+.03,1.16,.79,'#214554',vr=.08,curt=0,room=0)
    f.rect(0,j*3.6-.015,14.4,.04,'#5b7a86',1,.5);f.rect(0,j*3.6+.82,14.4,.035,'#4d6c78',1,.5)
for i in range(12): f.rect(i*1.2-.02 if i else 0,0,.045,14.4,'#7f9aa4',2,.5)
f.save('jw',gm=.72)
# Turar joy janubiy yuzi: chetlarida juft derazali ustunlar, o'rtasi silliq (52 m)
f=F(52,14.4,2080,576,'#12222b',131)
for j in range(4):
    for i in range(40):
        x,y=i*1.3,j*3.6;f.glass(x+.03,y+.05,1.24,3.5,['#2b5666','#254d5e','#30606f'][(i*7+j*3)%3],vr=.16,curt=0,room=.4)
    for cx in(2.6,6.2,9.8,42.2,45.8,49.4):
        for q in(-.62,.62): f.rect(cx+q-.5,j*3.6+.95,1.0,1.75,'#8fa3a8',3);f.rect(cx+q-.40,j*3.6+1.05,.8,1.55,'#0a1216',-5)
    f.rect(0,j*3.6-.03,52,.07,'#5b7a86',1,.5);f.rect(0,j*3.6+1.8,52,.05,'#4d6c78',1,.5)
for i in range(40): f.rect(i*1.3,0,.06,14.4,'#7f9aa4',2,.5)
f.save('turarJ',gm=.72)
# Boulevard bog' tomoni: birinchi qavat arkali galereya
f=F(4.2,4.4,768,804,'#e6dac4',33);yy,xx=np.mgrid[0:804,0:768].astype(np.float32);X=xx/768*4.2;Y=(804-yy)/804*4.4
arch(2.1,-.2,3.2,4.05,'#f0e6d3',5);arch(2.1,-.2,2.86,3.86,'#2a2723',-16);m=arch(2.1,-.2,2.6,3.7,'#3a3630',-20);f.a[m]*=(1.25-.22*Y[m])[...,None];f.glass(1.0,.1,1.0,2.4,'#6f7f86',z=-20,vr=.1,curt=.2);f.glass(2.15,.1,1.0,2.4,'#6f7f86',z=-20,vr=.1,curt=.2)
f.rect(1.88,3.62,.44,.5,'#f7efe0',9);f.rect(0,4.14,4.2,.26,'#f4ead8',10);f.shadow(0,4.04,4.2,.1,.6);f.rect(0,2.05,.5,.18,'#f7efe0',8);f.rect(3.7,2.05,.5,.18,'#f7efe0',8);f.rect(0,0,.5,.35,'#d9ccb4',6);f.rect(3.7,0,.5,.35,'#d9ccb4',6)
f.save('ark',gm=.3)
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
    for i in range(8): f.glass(i*1.5+.045,j*1.2+.04,1.41,1.12,['#6d8596','#61788a','#7690a1'][(j+i)%3],vr=.26,curt=.12 if j%3 else 0,room=.5,tilt=.03)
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
# Hilton podiumi va Kongress-xoll panjarasi (40-surat): tik chiziqli teng tomonli uchburchaklar, har qirraning ikki yonida yarim oy teshik
s0=1.1;hh0=s0*math.sqrt(3)/2;TW,TH=hh0*4,s0*4;W=1024;H=int(round(W*TH/TW));yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/W*TW;Y=(H-yy)/H*TH
v=X/hh0;col=np.floor(v);fv=v-col;u=Y/s0-np.mod(col,2)*.5-fv*.5;cu=np.floor(u);fu=u-cu;up=(fu+fv<1)
# uch qirragacha masofa (d) va qirra bo'ylab o'rin (t)
b=np.stack([np.where(up,fv,1-fv),np.where(up,fu,1-fu)],-1);c3=1-b[...,0]-b[...,1];L=[b[...,0],b[...,1],c3];hole=np.zeros((H,W),bool);dm=np.full((H,W),9.,np.float32)
for k in range(3):
    d=L[k]*hh0;t=(L[(k+1)%3]-L[(k+2)%3])/2*s0;dm=np.minimum(dm,d);hole|=((np.abs(t)/(.255*s0))**2.4+((d-.075)/(.125*s0))**2<1)&(d>.075)
al=1-cv2.GaussianBlur(hole.astype(np.float32),(0,0),1.1);f=F(TW,TH,W,H,'#aaa798',31);f.a*=(1-.42*np.exp(-(dm/.011)**2))[...,None];sh=np.clip(np.roll(np.roll(1-al,7,0),5,1)-(1-al),0,1);f.a*=(1+.22*sh)[...,None]
f.h=cv2.GaussianBlur(al,(0,0),2)*12-np.exp(-(dm/.014)**2)*3;f.m=np.full((H,W),.35,np.float32);f.save('tor',sz=(W,H),mr=.45,ns=1.1);im=cv2.imread(O+'tor.webp');cv2.imwrite(O+'tor.webp',np.dstack([im,(np.clip((al-.5)*2.2+.5,0,1)*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,90])
# SQB: 1.5 m qadamli qora tik qovurg'a, orasida moviy shisha va har qavatda och gorizontal belbog'
f=F(9,14.4,1152,1843,'#141d26',15)
for j in range(4):
    for i in range(6): x,y=i*1.5,j*3.6;f.glass(x+.03,y+1.05,.70,2.5,'#6b8596',vr=.18,curt=.08);f.glass(x+.76,y+1.05,.70,2.5,'#6b8596',vr=.18,curt=.08);f.glass(x+.03,y+.05,1.44,.95,'#a3b7c3',vr=.12,curt=0,room=0)
    f.rect(0,j*3.6-.02,9,.06,'#24323d',1,.5)
for i in range(6): f.rect(i*1.5-.02,0,.25,14.4,'#1d2931',7,.3);f.shadow(i*1.5+.23,0,.12,14.4,.6);f.rect(i*1.5-.02,0,.04,14.4,'#4b5a66',7,.4)
f.save('sqb',gm=.70)
# AloqaBank/BoMI: oq tik lamel, orasi qora shisha
f=F(8,14.4,1024,1843,'#0a0e12',16)
for j in range(4):
    for i in range(6): x,y=i*8/6,j*3.6;f.glass(x+.36,y+.5,.95,3.05,'#1d2831',curt=.05,vr=.2)
    f.rect(0,j*3.6,8,.46,'#0c1014',0)
for i in range(6): f.rect(i*8/6,0,.32,14.4,'#c9cdd0',10);f.shadow(i*8/6+.32,0,.18,14.4,.35)
f.save('lamel',gm=.70)
# BoMI pasti: qora ko'zgu shisha
f=F(9.6,14.4,1024,1536,'#1a2027',17)
for j in range(4):
    for i in range(8): x,y=i*1.2,j*3.6;f.glass(x+.02,y+.03,1.16,3.54,'#4b545d',curt=.05,vr=.12,tilt=.03)
f.save('qora',gm=.62,gr=.06)
# Mall yuqori qavati: osmonni aks ettiruvchi kulrang-siyohrang ko'zgu shisha, ingichka to'r
f=F(12,6.4,1536,820,'#2b2f38',44)
for j in range(2):
    for i in range(8): f.glass(i*1.5+.018,j*3.2+.018,1.464,3.164,'#65666f',curt=0,vr=.10,room=0)
f.save('kuzgu',gm=.76,gr=.05)
# AloqaBank o'rtasi: kulrang-moviy shisha, har qavatda ingichka och belbog'
f=F(9,14.4,1080,1728,'#2a3a40',18)
for j in range(4):
    for i in range(6): x,y=i*1.5,j*3.6;f.glass(x+.02,y+.95,1.46,2.6,'#55646a',vr=.12,curt=.06);f.glass(x+.02,y+.05,1.46,.86,'#8b9fa3',vr=.06,curt=0,room=0)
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
# (0-surat, yaqin kesim) oq shaft: oq belbog' har IKKI qavatda bitta, orasida ikki qavat bo'yi tik oynalar; o'rta balandlikda to'q panel; balkon ustuni
f=F(9.6,7.2,1408,1056,'#c3c8cc',19)
x=0
for w,kind in((.42,'w'),(.40,'d'),(1.16,'g'),(.20,'w'),(.40,'d'),(.98,'q'),(.28,'w'),(1.72,'b'),(.28,'w'),(1.02,'g'),(.40,'d'),(.20,'w'),(.98,'q'),(.40,'d'),(.76,'w')):
    if kind in 'gq':
        for a in range(2):
            pw=w/2
            f.glass(x+a*pw+.02,.70,pw-.035,2.72,'#a7b2bd',vr=.22,curt=.20,tilt=.03);f.glass(x+a*pw+.02,4.10,pw-.035,2.80,'#aab5c0',vr=.22,curt=.20,tilt=.03)
        f.rect(x+.01,3.42,w-.02,.68,'#2b3138' if kind=='q' else '#b9c0c6',-3);f.rect(x+.01,1.34,w-.02,.05,'#5d666e',-2);f.rect(x+.01,4.72,w-.02,.05,'#5d666e',-2)
    elif kind=='d': f.glass(x+.03,.68,w-.06,6.24,'#2d353d',vr=.15,curt=.0,room=0);f.rect(x+.03,3.42,w-.06,.10,'#5a636b',-2);f.shadow(x,.62,.05,6.3,.6)
    elif kind=='b':
        for y in(.62,3.86):
            f.rect(x,y+.0,w,3.24,'#1d2226',-18);f.glass(x+.12,y+1.02,.98,2.0,'#55616b',z=-18,vr=.15,curt=.35);f.rect(x+1.14,y+1.0,.50,2.05,'#8d9498',-16);f.rect(x,y,w,1.02,'#cfd3d6',4);f.rect(x,y+1.0,w,.05,'#eceeef',5);f.shadow(x,y+2.72,w,.52,.45);f.rect(x,y+.48,w,.02,'#a9afb4',3)
        f.rect(x,3.80,w,.10,'#e4e6e8',4)
    else: f.rect(x,.62,w,6.4,'#d3d7da',4);f.shadow(x+w,.62,.05,6.3,.62);f.rect(x+w*.5-.006,.62,.012,6.4,'#b4babe',3)
    x+=w
f.rect(0,0,9.6,.64,'#e9ebec',14);f.rect(0,.30,9.6,.02,'#c6cbce',12);f.rect(0,.60,9.6,.05,'#f6f7f7',15);f.shadow(0,6.86,9.6,.34,.52)
for i in range(4): f.rect(i*2.4+1.2,0,.014,.62,'#b9bfc3',11)
f.save('nestK',gm=.42)
# (0-surat, yaqin kesim) jigarrang shaft: har ikki qavatda qalin bej to'sin, keng bej ustunlar; oraliqda ikki yoki uch tavaqali oyna, bitta ustun - balkon; qavatlar orasida to'q panel
f=F(9.6,7.2,1408,1056,'#94785f',20)
def ust(x,w): f.rect(x,0,w,7.2,'#9a7d63',10);f.rect(x+.05,0,.03,7.2,'#927963',8);f.rect(x+w-.08,0,.03,7.2,'#927963',8);f.shadow(x+w,.5,.14,6.6,.5)
def oy(x,w,n):
    pw=w/n
    for a in range(n):
        f.glass(x+a*pw+.03,.62,pw-.05,2.70,['#8a95a2','#838e9b','#929ca8'][a%3],vr=.22,curt=.22,tilt=.03);f.glass(x+a*pw+.03,4.02,pw-.05,2.86,['#8893a0','#919ba7','#828d9a'][a%3],vr=.22,curt=.22,tilt=.03)
    f.rect(x,3.32,w,.70,'#2e3136',-4);f.rect(x,3.30,w,.04,'#6d6259',-2);f.rect(x,1.22,w,.05,'#54575c',-2);f.rect(x,4.62,w,.05,'#54575c',-2);f.shadow(x,6.5,w,.4,.7)
oy(.55,2.0,2);oy(4.66,2.45,3);oy(7.66,1.94,2)
for y in(.55,3.80):
    f.rect(2.93,y,1.35,3.25,'#191b1d',-20);f.glass(3.03,y+1.05,.85,1.95,'#4f5a63',z=-20,vr=.15,curt=.35);f.rect(2.93,y,1.35,.98,'#947964',5);f.rect(2.93,y+.96,1.35,.05,'#b9a28b',6);f.shadow(2.93,y+2.7,1.35,.55,.4)
for x,w in((0,.55),(2.55,.38),(4.28,.38),(7.11,.55)): ust(x,w)
f.rect(0,0,9.6,.58,'#a5896f',14);f.rect(0,.54,9.6,.05,'#c4ad96',15);f.rect(0,.27,9.6,.018,'#8d7560',12);f.shadow(0,6.88,9.6,.32,.5);f.save('nestJ',gm=.42)
# sharqiy minora: kulrang-ko'k silliq oyna, har qavatda surilib boradigan to'q tirqishlar
f=F(9.6,14.4,1280,1920,'#5f6c78',27)
for j in range(4):
    y=j*3.6
    for i in range(8): x=i*1.2;f.glass(x+.02,y+.78,1.16,2.79,'#8d9ba8',vr=.10,curt=.05,room=.3);f.glass(x+.02,y+.03,1.16,.71,'#99a6b1',vr=.05,curt=0,room=0)
    for x in((.55,5.35),(2.95,7.75),(1.75,6.55),(4.15,8.95))[j]: f.rect(x,y+.78,.34,2.79,'#20272e',-6)
    f.rect(0,y-.02,9.6,.05,'#56626d',1,.4);f.rect(0,y+.74,9.6,.045,'#56626d',1,.4)
f.save('nestS',gm=.62)
# uning asosi: oq tosh ustunlar orasida uch qavatli tik oynalar
f=F(4.8,14.4,768,2304,'#dcdbd6',28)
for i in range(2):
    x=i*2.4;f.rect(x+.62,1.1,1.78,12.4,'#20262b',-14)
    for j in range(3):
        for a in range(2): f.glass(x+.68+a*.86,1.25+j*4.1,.8,3.75,'#4b565f',z=-14,vr=.2,curt=.2)
f.rect(0,0,4.8,1.1,'#e6e5e1',8);f.rect(0,13.5,4.8,.9,'#e6e5e1',8);f.shadow(0,13.2,4.8,.3,.6)
for i in range(2): f.rect(i*2.4,0,.62,14.4,'#e3e2dd',10);f.shadow(i*2.4+.62,1.1,.14,12.4,.5)
f.save('nestB',gm=.4)
# g'arbiy past korpus: oq olti burchak naqshli fasad
f=F(7.2,7.2,960,960,'#e4e4e1',29);yy,xx=np.mgrid[0:960,0:960].astype(np.float32);X=xx/960*7.2;Y=(960-yy)/960*7.2
for r in range(-1,6):
    for i in range(-1,5):
        cx=i*1.8+(r%2)*.9;cy=r*1.8;m=(np.abs(X-cx)<.77)&(np.abs(Y-cy)<1.10-np.abs(X-cx)*.62);f.a[m]=C(['#2b333b','#3a454f','#8794a0'][(i*2+r*3)%3])*1.0;f.h[m]=-10;f.g[m]=1
f.save('uya',gm=.4)
# g'arbiy oq turar joy minorasi
f=F(9.6,12.4,1280,1653,'#e6e7e6',30)
for j in range(4):
    y=j*3.1
    for i,(x,w) in enumerate(((.35,1.5),(2.3,.8),(3.5,1.7),(5.7,.8),(6.9,1.7))):
        f.rect(x-.06,y+.55,w+.12,2.2,'#f2f3f2',3);f.glass(x,y+.62,w,2.06,'#48535d',vr=.25,curt=.3);f.rect(x+w/2-.03,y+.62,.06,2.06,'#e8eaea',2)
    f.rect(8.9,y+.1,.6,2.9,'#3c444c',-2);f.rect(3.1+((j%2)*2.3),y+.1,.32,2.9,'#6b747c',-1);f.rect(0,y-.03,9.6,.08,'#cfd1d0',0)
f.save('turarOq',gm=.4)
# toj: kulrang tik lamellar, tartibsiz oq bo'laklar
f=F(9.6,9.6,960,960,'#4b5157',32)
for i in range(32):
    f.rect(i*.3,0,.17,9.6,'#7c838a',8);y=0
    while y<9.6:
        l=1.2+f.r.rand()*3.2
        if f.r.rand()<.26: f.rect(i*.3,y,.17,l,'#d5d9dc',9)
        y+=l
f.save('toj',gm=.3)
# Nest One orqa yuqori shafti (0-surat tepasi): to'q grafit-ko'k silliq shisha, ingichka och to'r, ayrim ochiq tavaqa
f=F(9.6,10.8,1408,1584,'#2a333d',26)
for j in range(6):
    for i in range(8):
        x,y=i*1.2,j*1.8;f.glass(x+.025,y+.025,1.15,1.75,['#46535f','#3d4954','#4e5b67'][(i*3+j*2)%3],vr=.22,curt=.07,room=.4)
        if (i*7+j*5)%19==0: f.rect(x+.03,y+.3,1.14,.05,'#8a949d',2);f.rect(x+.03,y+1.4,1.14,.05,'#8a949d',2)
for i in range(9): f.rect(i*1.2-.018,0,.04,10.8,'#76828d',2,.4)
for j in range(7): f.rect(0,j*1.8-(.03 if j%2==0 else .015),9.6,.07 if j%2==0 else .035,'#76828d',2,.4)
f.save('nestG',gm=.60)
# Boulevard: klassik fasad - pilyastr, sandrik, ravoqli oynalar, gipschi naqsh
W,H=1920,2112;f=F(12,13.2,W,H,'#e2d9c7',22);K=W/12;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/K;Y=(H-yy)/K

# travertin: yotiq qatlam va mayda g'ovaklar
_n=cv2.resize(noise(480,2112,5,6,71,.62)[:, :],(W,H));_v=cv2.resize(cv2.blur(noise(1024,1024,96,3,72),(181,1)),(W,H));f.a*=(1+(_v-.5)*.34+(_n-.5)*.10)[...,None];_p=(cv2.resize(cv2.blur(np.random.RandomState(73).rand(1056,960).astype(np.float32),(9,1)),(W,H))>.80);f.a[_p]*=.84;f.h[_p]-=1.2
# (93-surat) krem tosh: har qavatda hoshiyali to'rtburchak oyna, ustida kichik karniz; tepa qavatda ravoqli oyna; oraliqda ariqchali yassi ustun
for j in range(4):
    y=j*3.3;top=j==3
    for k in range(6): f.shadow(0,y+.4+k*.45,12,.014,.88)
    f.rect(0,y+3.02,12,.28,'#efe8d9',7);f.rect(0,y+3.14,12,.05,'#cfc4ae',3);f.shadow(0,y+2.90,12,.12,.66)
    for i in range(4):
        cx=i*3+1.5
        if top and i%2==0:
            arch(cx,y+.30,1.9,2.6,'#f1eade',6);arch(cx,y+.38,1.5,2.34,'#332e28',-4);m=arch(cx,y+.44,1.36,2.22,'#5b6a74',-9,True);q=np.where(m);f.a[m]*=(.7+.5*(Y[m]-y)/3.3)[...,None];f.rect(cx-.03,y+.42,.06,2.1,'#ddd5c6',0);f.rect(cx-.13,y+2.62,.26,.34,'#f6f0e4',9)
        else:
            f.rect(cx-.86,y+.14,1.72,2.5,'#f0e9dc',5);f.rect(cx-.66,y+.2,1.32,2.3,'#332e28',-4)
            for a in(0,1): f.glass(cx-.61+a*.63,y+.25,.58,1.55,'#5b6a74',curt=.55,z=-9);f.glass(cx-.61+a*.63,y+1.86,.58,.58,'#5b6a74',curt=.3,z=-9)
            f.rect(cx-1.0,y+2.64,2.0,.16,'#f5efe3',9);f.shadow(cx-.95,y+2.54,1.9,.10,.6);f.rect(cx-.92,y+.06,1.84,.1,'#f5efe3',8)
    for i in range(5):
        x=(i*3)%12;L0=x-.2 if x else 0
        for x0,w in (((x-.2,.4),) if x else ((0,.2),(11.8,.2))):
            f.rect(x0,y,w,3.02,'#ece4d4',6);f.rect(x0-(.05 if x else 0),y+2.72,w+(.1 if x else 0),.3,'#f5efe3',9);f.rect(x0-(.04 if x else 0),y,w+(.08 if x else 0),.22,'#f1eadc',8)
        if x:
            for q in(-.1,0,.1): f.shadow(x+q-.012,y+.3,.024,2.35,.80)
            f.shadow(x+.2,y+.3,.06,2.35,.72)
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
# Park shimolidagi Gardens Residence (213-surat): oq ramkalar, har qavatda oq plita, orasida to'q oynali lodjiya, yog'och-jigarrang tik panellar
f=F(12,12.8,1536,1638,'#d9dcdb',42)
for j in range(4):
    y=j*3.2
    for x,w in((.35,3.3),(5.35,2.9),(8.75,2.9)):
        f.rect(x,y+.2,w,2.92,'#24292d',-15);n=3
        for a in range(n): f.glass(x+.06+a*w/n,y+.3,w/n-.1,2.7,'#5b6c77',curt=.35,z=-16,vr=.2)
        f.shadow(x,y+2.3,w,.82,.5);f.glass(x,y+.2,w,.95,'#8fa3ab',z=2,vr=.05,curt=0,room=0);f.rect(x,y+1.13,w,.05,'#eef0ef',4)
    f.rect(3.95,y+.0,1.1,3.2,'#6d4334',4);[f.shadow(3.95+k*.18,y,.02,3.2,.75) for k in range(1,6)];f.rect(4.2,y+.75,.6,1.7,'#20262b',-4);f.glass(4.24,y+.8,.52,1.6,'#5b6c77',z=-6,vr=.1,curt=.4)
    f.rect(0,y-.04,12,.26,'#f2f3f1',9);f.shadow(0,y+3.05,12,.11,.6)
for x in(0,3.68,5.08,8.32,11.72): f.rect(x,0,.28,12.8,'#f0f1ef',10)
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
fs=['turarJ','ark','summitN','summitG','jw','turar','hiltonG','tor','sqb','lamel','qora','aloqaC','nestK','nestJ','nestG','nestS','nestB','uya','turarOq','toj','blvd','slab19','park8','foye','uchbur','reyka','girih'];print({n:[os.path.getsize(O+n+e+'.webp')//1000 for e in('','_n','_r')] for n in fs})
cv2.imwrite('/home/claude/t/tx.png',np.vstack([np.hstack([cv2.resize(cv2.imread(O+n+'.webp')[-1000:,:1000],(620,620)) for n in fs[k:k+8]]) for k in(0,8)]))

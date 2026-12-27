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
    def glass(s,x,y,w,h,col,z=-6,curt=.3,tilt=.02,room=.5):
        q=s.S(x,y,w,h);n=s.a[q].shape[:2]
        if 0 in n: return
        r=s.r;yy=np.linspace(1,0,n[0])[:,None];xx=np.linspace(0,1,n[1])[None];b=C(col);b=(b*.72+b.mean()*.28)*(.8+.3*r.rand());v=b[None,None]*(1-.35*yy[...,None]*0)*np.ones((*n,3),np.float32)
        v*= (.82+.36*yy*r.rand()+.1*xx)[...,None]
        k=r.rand()
        if k<curt: # parda yoki jalyuzi
            cc=C(['#cfc8b8','#b9b4a8','#a9b2b5','#d8d4ca'][r.randint(4)]);
            if r.rand()<.5: e=(yy>1-r.rand()*.8).astype(np.float32)*np.ones_like(xx);e=e*(.32+.05*np.sin(np.arange(n[0])*1.1)[:,None])
            else: ww=.12+.25*r.rand();e=((xx<ww)|(xx>1-ww)).astype(np.float32)*np.ones_like(yy);e=e*(.40+.12*np.sin(np.arange(n[1])*.55)[None])
            v=v*(1-e[...,None])+cc*e[...,None]
        elif k<curt+.15*room: v+=C('#6b5330')*(.5*yy**3)[...,None]*r.rand()
        s.a[q]=v;s.h[q]=z;s.g[q]=1;s.t[q]=(r.randn(2)*tilt).astype(np.float32)
    def save(s,n,q=88,dirt=.06,ns=1,gm=.76,gr=.06,mr=.62,sz=None):
        st=cv2.blur(noise(s.W,s.H,48,3,s.seed+5),(1,121));a=s.a*(1+(st-.5)*dirt*(1-s.g*.7))[...,None]+np.random.RandomState(1).randn(s.H,s.W,1).astype(np.float32)*.006
        cv2.imwrite(O+n+'.webp',(np.clip(a,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
        wv=(noise(s.W,s.H,7,3,s.seed+7)-.5);v=nrm(cv2.GaussianBlur(s.h,(0,0),.9),.16*ns);wx=nrm(wv,3.2);v[...,0]+=(s.t[...,0]+wx[...,0])*s.g;v[...,1]+=(s.t[...,1]+wx[...,1])*s.g;v/=np.linalg.norm(v,axis=2,keepdims=True);v=v*.5+.5
        orm=np.dstack([np.ones_like(s.g),s.g*gr+(1-s.g)*np.where(s.m>0,.38,mr),s.g*gm+(1-s.g)*s.m]);z=sz or (s.W//2,s.H//2)
        cv2.imwrite(O+n+'_n.webp',(cv2.resize(v,z,interpolation=cv2.INTER_AREA)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite(O+n+'_r.webp',(cv2.resize(orm,z,interpolation=cv2.INTER_AREA)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
# SUMMIT: ko'k shisha, tik bronza qovurg'alar
f=F(9,14.4,1024,1638,'#22303c',11)
for j in range(4):
    for i in range(6):
        x,y=i*1.5,j*3.6;f.glass(x+.04,y+.06,1.42,2.5,'#527a98');f.glass(x+.04,y+2.62,1.42,.92,'#7ba6c2',curt=0,room=0)
    f.rect(0,j*3.6,9,.06,'#38444e',0,.5)
for i in range(2):
    for d,w,c in((0,.34,'#a88f6c'),(.34,.05,'#5d4c38'),(.62,.13,'#b59c78'),(1.0,.08,'#8f7858')): f.rect(i*4.5+d,0,w,14.4,c,7,.55)
f.save('summit')
# JW: mayda to'rli ko'k shisha
f=F(9.6,14.4,1024,1536,'#26323c',12)
for j in range(4):
    for i in range(8):
        x,y=i*1.2,j*3.6;f.glass(x+.05,y+.95,1.1,2.55,'#44657f');f.glass(x+.05,y+.08,1.1,.8,'#2c4a66',curt=0,room=0)
    f.rect(0,j*3.6-.04,9.6,.1,'#7d8a94',2,.6);f.rect(0,j*3.6+.86,9.6,.07,'#4f5d68',1,.6)
for i in range(4): f.rect(i*2.4-.03,0,.09,14.4,'#8d9aa3',4,.6)
f.save('jw')
# Hilton: yotiq qora qovurg'alar
f=F(12,14.4,1024,1229,'#26343f',13)
for j in range(4):
    for i in range(8):
        x,y=i*1.5,j*3.6;f.glass(x+.03,y+.06,1.44,3.5,'#54809f')
    for k in range(4): f.rect(0,j*3.6+k*.9,12,.13 if k else .26,'#2c353d' if k else '#46525c',6,.5);f.shadow(0,j*3.6+k*.9-.09,12,.09,.6)
f.save('hilton')
# SQB: zich tik panjara
f=F(9,14.4,1024,1638,'#2a3742',14)
for j in range(4):
    for i in range(6): x,y=i*1.5,j*3.6;f.glass(x+.03,y+.5,1.44,3.05,'#4a7496');f.glass(x+.03,y+.05,1.44,.42,'#27384a',curt=0,room=0)
    f.rect(0,j*3.6+.46,9,.05,'#6f7d88',1,.6)
for i in range(12): f.rect(i*.75,0,.085,14.4,'#a9b4bb',6,.6);f.shadow(i*.75+.085,0,.07,14.4,.6)
f.save('sqb')
# AloqaBank/BoMI: oq tik lamellar
f=F(8,14.4,1024,1843,'#22282e',15)
for j in range(4):
    for i in range(8): x,y=i*1,j*3.6;f.glass(x+.03,y+.45,.95,3.1,'#35516b',curt=.15)
    f.rect(0,j*3.6,8,.42,'#2d343b',0)
for i in range(8): f.rect(i*1,0,.24,14.4,'#dfe2e2',9);f.shadow(i+.24,0,.12,14.4,.5)
f.save('lamel')
# Nest One: och pilyastr, ikki oyna, terrakota belbog'
f=F(9.6,14.4,1024,1536,'#cbc6ba',16)
for j in range(4):
    for i in range(4):
        x,y=i*2.4,j*3.6;f.rect(x+.42,y+.2,1.72,3.2,'#6d7278',-2);f.glass(x+.5,y+.75,.76,2.55,'#4b6f90');f.glass(x+1.32,y+.75,.76,2.55,'#4b6f90');f.rect(x+.5,y+.25,1.58,.45,'#9a6a4c',-1);f.shadow(x+.42,y+3.28,1.72,.12,.55)
    f.rect(0,j*3.6-.05,9.6,.16,'#b8b2a5',2)
for i in range(2): f.rect(i*4.8,0,.4,14.4,'#d9d4c9',9);f.shadow(i*4.8+.4,0,.1,14.4,.65)
f.save('nest')
# Boulevard: klassik och fasad
f=F(12,13.2,1229,1352,'#dcd2bf',17)
for j in range(4):
    y=j*3.3
    for k in range(6): f.shadow(0,y+k*.55,12,.02,.86)
    f.rect(0,y+3.02,12,.28,'#eee7d9',6);f.shadow(0,y+2.9,12,.12,.66)
    for i in range(4):
        x=i*3+.75;f.rect(x-.2,y+.42,1.9,2.36,'#f0eadd',4);f.rect(x-.3,y+2.66,2.1,.17,'#f5f0e5',7);f.shadow(x-.2,y+2.58,1.9,.08,.7);f.rect(x,y+.5,1.5,2.1,'#3b342c',-3)
        for a in(0,1): f.glass(x+.07+a*.72,y+.57,.64,1.3,'#4a5f70',curt=.55,z=-7);f.glass(x+.07+a*.72,y+1.93,.64,.6,'#4a5f70',curt=.4,z=-7)
        f.shadow(x,y+2.45,1.5,.15,.5)
        if (i+j)%2:
            f.rect(x-.28,y+.38,2.06,.1,'#e8e1d2',9);f.rect(x-.24,y+1.32,1.98,.05,'#23211f',8,.5)
            for q in range(14): f.rect(x-.22+q*.148,y+.48,.03,.84,'#23211f',8,.5)
f.save('blvd',gm=.5,ns=1.2)
# Park in Mall / Park Inn
f=F(12,14.4,1024,1229,'#b9bcbd',18)
for j in range(4):
    for i in range(4):
        x,y=i*3,j*3.6;f.rect(x+.2,y+.5,2.6,2.6,'#3a3f44',-1);f.glass(x+.26,y+.56,1.6,2.48,'#486b86',curt=.4);f.glass(x+1.92,y+.56,.82,2.48,'#486b86',curt=.4);f.shadow(x+.2,y+2.95,2.6,.15,.5)
        if (i*3+j*5)%7==0: f.rect(x+1.92,y+.56,.82,2.48,'#c07a2c',1)
    f.shadow(0,y,12,.03,.7)
f.save('parkinn')
# Mall: uchburchak oq panellar
W,H=1229,1064;f=F(6,5.196,W,H,'#e9eae8',19);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);s=1.2;hh=s*math.sqrt(3)/2;X=xx/W*6;Y=(H-yy)/H*5.196
v=Y/hh;row=np.floor(v);fv=v-row;u=X/s-(row%2)*.5-fv*.5*(1);cu=np.floor(u);fu=u-cu;up=(fu+fv<1);l0=np.where(up,fv,1-fv);l1=np.where(up,fu,1-fu);l2=1-l0-l1;m=np.minimum(np.minimum(l0,l1),l2)*hh
r=f.r;K=r.rand(12,12,2);key=K[(row.astype(int)%6),((cu+row*0).astype(int)%5),up.astype(int)];tone=1+(r.rand(12,12,2)[(row.astype(int)%6),(cu.astype(int)%5),up.astype(int)]-.5)*.05
f.a*=tone[...,None];jn=np.clip((m-.006)/.010,0,1);f.a*=(.45+.55*jn)[...,None]
rs=key<.16;f.h=np.where(rs,np.minimum(m,.22)*260,0)*1.0+np.minimum(m,.02)*160;tr=(key>.93)&(m>.08);f.a[tr]=C('#8d8f8c');f.save('uchbur',ns=2.2,mr=.42,sz=(W,H))
# Hilton podiumi: oltinrang geometrik panjara
W=H=1024;f=F(4.8,4.8,W,H,'#2a2622',20);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);b=np.zeros((H,W),np.float32)
for ox in(0,.5):
    for oy in(0,.5):
        if (ox==0)!=(oy==0): continue
        cx=((xx/W*2-ox+.5)%1-.5);cy=((yy/H*2-oy+.5)%1-.5)
        for k in range(2):
            a=k*math.pi/4;px=np.abs(cx*math.cos(a)+cy*math.sin(a));py=np.abs(-cx*math.sin(a)+cy*math.cos(a));d=np.abs(np.maximum(px,py)-.27);b=np.maximum(b,np.clip((.026-d)/.008,0,1)*(np.hypot(cx,cy)<.5))
gd=np.minimum(np.abs(((xx/W*4)+.5)%1-.5),np.abs(((yy/H*4)+.5)%1-.5));b=np.maximum(b,np.clip((.022-gd)/.008,0,1))
f.a=f.a*(1-b[...,None])+C('#c4a877')*(1+(noise(W,H,8,4,3)-.5)*.2)[...,None]*b[...,None];sh=np.roll(np.roll(b,9,0),6,1);f.a*=(1-.45*np.clip(sh-b,0,1))[...,None];f.h=b*9;f.m=b*.7;f.save('panj',sz=(W,H))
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
# LED ekran
W,H=2048,512;xx,yy=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H));a=np.zeros((H,W,3));n=noise(W,H,3,4,5)
base=np.stack([.10+.5*xx,.12+.22*(1-yy),.55+.3*np.sin(xx*5+n*4)],2)
for k in range(9): y=.25+.07*k+.10*np.sin(xx*(4+k*.35)+k*.7+n*2.5);base+=np.exp(-((yy-y)/.011)**2)[...,None]*C(['#38e0c0','#7a5cff','#ff5ca0','#ffc34d'][k%4])*.55
im=(np.clip(base,0,1)*255).astype(np.uint8)[...,::-1].copy();cv2.imwrite(O+'led.webp',im,[cv2.IMWRITE_WEBP_QUALITY,90])
import glob,os;fs=['summit','jw','hilton','sqb','lamel','nest','blvd','parkinn','uchbur','panj','plita','zal'];print({n:[os.path.getsize(O+n+e+'.webp')//1000 for e in('','_n','_r')] for n in fs})
cv2.imwrite('/home/claude/t/tx.png',np.vstack([np.hstack([cv2.resize(cv2.imread(O+n+'.webp')[-900:,:900],(520,520)) for n in fs[k:k+6]]) for k in(0,6)]))

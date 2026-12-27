# Daraxt teksturalari: ez-tree (MIT, Daniel Greenheck) barg va po'stloq suratlaridan yig'iladi -> runner/t/
import numpy as np,cv2,random,math
S='/home/claude/dl/ez/package/src/lib/assets/';O='/home/claude/runner/t/'
L={n:cv2.imread(S+f'leaves/{n}_color.png',-1).astype(np.uint8) for n in ['ash','aspen','oak','pine']}
def crop(a):
    ys,xs=np.where(a[...,3]>40);return a[ys.min():ys.max()+1,xs.min():xs.max()+1]
L={k:crop(v) for k,v in L.items()}
def hsv(a,h=None,ds=1,dv=1,sh=0):
    b=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32)
    if h is not None: b[...,0]=h+(b[...,0]-np.median(b[...,0][a[...,3]>128]))*.6
    b[...,0]=(b[...,0]+sh)%180;b[...,1]=np.clip(b[...,1]*ds,0,255);b[...,2]=np.clip(b[...,2]*dv,0,255)
    return np.dstack([cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_HSV2BGR),a[...,3]])
def put(C,s,x,y,ang,h,v=1,flip=False,sx=1):
    # s: shoxcha surati, pastki o'rtasi (x,y) nuqtaga, ang - tikdan og'ish, h - balandligi (piksel)
    if flip: s=s[:,::-1]
    H,W=s.shape[:2];k=h/H
    # tagidagi poyani topish
    r=s[int(H*.97):,:,3];xs=np.where(r.max(0)>60)[0];cx=xs.mean() if len(xs) else W/2
    c,n=math.cos(ang),math.sin(ang);A=np.array([[c*k*sx,-n*k],[n*k*sx,c*k]]);t=np.array([x,y])-A@np.array([cx,H])
    M=np.hstack([A,t[:,None]]);N=C.shape[0]
    pm=s.astype(np.float32);pm[...,:3]*=pm[...,3:]/255
    q=max(1,int(round(1/k/1.2)))
    if q>1: pm=cv2.blur(pm,(q,q))
    w=cv2.warpAffine(pm,M,(C.shape[1],N),flags=cv2.INTER_LINEAR);w[...,:3]*=v
    a=w[...,3:]/255;C[...,:3]=C[...,:3]*(1-a)+w[...,:3];C[...,3:]=C[...,3:]*(1-a)+w[...,3:]
def tugat(C,name,q=88,col=None):
    a=np.clip(C[...,3]/255,0,1);rgb=C[...,:3]/np.maximum(a[...,None],1e-3)
    # shaffof joyga atrofdagi rang yoyiladi (qora hoshiya chiqmasin)
    m=(a>.5).astype(np.float32);acc=rgb*m[...,None];w=m.copy();out=acc.copy();ow=w.copy()
    for r in (3,7,15,31,63,127):
        b=cv2.blur(acc,(r,r));bw=cv2.blur(w,(r,r));f=(ow<.5)&(bw>1e-3);out[f]=b[f]/bw[f][:,None];ow[f]=1
    miss=ow<.5;out[miss]=rgb[m>0].mean(0);out[m>0]=rgb[m>0]
    im=np.dstack([np.clip(out,0,255),a*255]).astype(np.uint8)
    from PIL import Image
    Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA)).save(O+name+'.webp',quality=q,alpha_quality=92,exact=True,method=6);print(name,(a>.5).mean().round(3),im.shape)
def fan(name,srcs,n,seed,spread=1.15,h=(.42,.62),N=768,stem=(52,66,84)):
    rnd=random.Random(seed);C=np.zeros((N,N,4),np.float32)
    # asosiy novda
    pts=[(N*.5+math.sin(i/9*2.2+seed)*N*.02*i/9,N*(1-.80*i/9)) for i in range(10)]
    lay=C.copy()
    for i in range(9): cv2.line(lay,tuple(int(v) for v in pts[i]),tuple(int(v) for v in pts[i+1]),(*stem,255),max(2,int(N*.012*(1-i/11))),cv2.LINE_AA)
    C[:]=lay
    L2=[]
    for i in range(n):
        t=.06+.80*(i/(n-1))**.9;s=1 if i%2 else -1;a=s*spread*(1-t*.72)*rnd.uniform(.75,1.15) if i<n-1 else rnd.uniform(-.1,.1);k=t*9;j=min(8,int(k));f=k-j;x=pts[j][0]*(1-f)+pts[j+1][0]*f;y=pts[j][1]*(1-f)+pts[j+1][1]*f
        L2.append((x,y,a,N*rnd.uniform(*h)*(1-.42*t),t))
    # orqa qatlam to'qroq, oldingisi yorug'
    for z,(v,ks) in enumerate(((.62,1.0),(.98,.94))):
        for x,y,a,hh,t in L2: put(C,rnd.choice(srcs),x,y,a+(rnd.uniform(-.45,.45) if z==0 else 0),hh*ks,v*rnd.uniform(.88,1.12),rnd.random()<.5)
    return C
oak=hsv(L['oak'],sh=1,ds=.80,dv=.92);ash=hsv(L['ash'],ds=.86,dv=1.12);asp=hsv(L['aspen'],h=44,ds=.66,dv=.72);pine=hsv(L['pine'],h=46,ds=.72,dv=.98)
tugat(fan('chinor',[oak],8,3),'dbchinor')
tugat(fan('terak',[asp],8,5,spread=.85,h=(.46,.62)),'dbterak')
tugat(fan('orik',[ash],10,8,h=(.40,.60)),'dborik')
tugat(fan('buta',[ash,hsv(L['ash'],ds=.8,dv=.95)],13,11,spread=1.4,h=(.34,.5)),'dbbuta')
# archa: yassi shox - yon novdalari pastga qarab osilgan
C=np.zeros((768,768,4),np.float32);rnd=random.Random(4)
for z,v in ((0,.55),(1,.95)):
    for i in range(13):
        t=i/12;s=1 if i%2 else -1;put(C,pine,384+rnd.uniform(-6,6),750-t*560,s*(1.25-.75*t)*rnd.uniform(.85,1.1) if i<12 else 0,768*(.44-.20*t)*(1.06 if z==0 else 1),v*rnd.uniform(.88,1.12),rnd.random()<.5,.62)
tugat(C,'dbarcha')
# tol: osilgan ingichka novdalar. Bittalab barg ash shoxchasidan olinadi
lf=None;a=L['ash'];n,lab,st,_=cv2.connectedComponentsWithStats((a[...,3]>128).astype(np.uint8))
H,W=1024,512;C=np.zeros((H,W,4),np.float32)
def barg(cx,cy,ang,l,w,col):
    # tol bargi: ingichka, o'rta tomirli
    T=np.linspace(0,1,14);wd=np.sin(np.pi*T**.8)*w/2;c,s=math.cos(ang),math.sin(ang);bend=np.sin(T*1.6)*l*.05
    P=[(cx+t*l*c-(b+u)*s,cy+t*l*s+(b+u)*c) for t,u,b in zip(T,wd,bend)]+[(cx+t*l*c-(b-u)*s,cy+t*l*s+(b-u)*c) for t,u,b in reversed(list(zip(T,wd,bend)))]
    cv2.fillPoly(C,[np.round(np.array(P)*16).astype(np.int32)],(*col,255),cv2.LINE_AA,4)
    m=[(cx+t*l*c-b*s,cy+t*l*s+b*c) for t,b in zip(T,bend)];cv2.polylines(C,[np.round(np.array(m)*16).astype(np.int32)],False,(*[min(255,q*1.28) for q in col],255),1,cv2.LINE_AA,4)
rnd=random.Random(6)
for z in (0,1,2):
    for k in range(5):
        x=W*(.12+.76*(k+rnd.random()*.7)/5);ph=rnd.random()*6;v=(.55,.8,1)[z];ln=H*rnd.uniform(.72,.99);y=4;pr=None
        while y<ln:
            t=y/H;xx=x+math.sin(t*3.1+ph)*W*.05
            if pr: cv2.line(C,(int(pr[0]),int(pr[1])),(int(xx),int(y)),(int(60*v),int(112*v),int(118*v),255),2,cv2.LINE_AA)
            for s in (-1,1):
                if rnd.random()<.9:
                    g=v*rnd.uniform(.82,1.15);barg(xx,y,math.pi/2+s*rnd.uniform(.28,.75),rnd.uniform(52,84)*(1-.35*t),rnd.uniform(9,13),(int(52*g),int(132*g),int(112*g)))
            pr=(xx,y);y+=rnd.uniform(13,20)
tugat(C,'dbtol')
# po'stloqlar
from PIL import Image
def bark(n): return cv2.imread(S+f'bark/{n}_color_1k.jpg').astype(np.float32),cv2.imread(S+f'bark/{n}_normal_1k.jpg'),cv2.imread(S+f'bark/{n}_ao_1k.jpg',0).astype(np.float32)/255
def save(im,nm,name,sz=512):
    im=np.clip(im,0,255).astype(np.uint8);cv2.imwrite(O+name+'.webp',cv2.resize(im,(sz,sz),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite(O+name+'_n.webp',cv2.resize(nm,(sz,sz),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,86])
def noise(n,cells,seed):
    r=np.random.RandomState(seed);o=np.zeros((n,n),np.float32);a=1
    for c in cells:
        g=r.rand(c,c).astype(np.float32);g=np.pad(g,2,mode='wrap');g=cv2.resize(g,None,fx=n/c,fy=n/c,interpolation=cv2.INTER_CUBIC);k=int(2*n/c);o+=a*g[k:k+n,k:k+n];a*=.55
    return (o-o.min())/(o.max()-o.min())
o,on,oa=bark('oak');w,wn,wa=bark('willow');p,pn,pa=bark('pine');bi,bn,ba=bark('birch')
gray=lambda x:x.mean(2,keepdims=True)
o2=o*.45+gray(o)*np.array([.86,.96,1.06])*.55;save(o2*(.55+.45*oa[...,None])*1.12,on,'dpjigar')
save((w*.7+gray(w)*np.array([.9,.98,1.05])*.3)*(.6+.4*wa[...,None])*1.05,wn,'dptol')
save(p*.7+gray(p)*np.array([.85,.95,1.08])*.3,pn,'dparcha')
save(bi*np.array([.90,.97,1.0]),bn,'dpterak')
# chinor: ko'chib tushadigan olachipor po'stloq (qaymoq, zaytun, kulrang)
n1=noise(1024,(5,11,23,47),3);n2=noise(1024,(7,15,31),9);det=gray(w)/gray(w).mean();det=1+(det-1)*.45
c=np.zeros((1024,1024,3),np.float32)+np.array([150,186,200]);e=lambda n,t:np.clip((n-t)*38,0,1)[...,None]
a1,a2,a3=e(n1,.50),e(n2,.56),e(n1*.6+n2*.4,.63);c=c*(1-a1)+np.array([112,146,150])*a1;c=c*(1-a2)+np.array([104,128,140])*a2;c=c*(1-a3)+np.array([84,104,118])*a3
hh=(a1[...,0]+a2[...,0]+a3[...,0]);hh=cv2.GaussianBlur(hh,(0,0),1.6);gx=cv2.Sobel(hh,cv2.CV_32F,1,0)*.9;gy=cv2.Sobel(hh,cv2.CV_32F,0,1)*.9;edge=np.clip(np.hypot(gx,gy)*.35,0,.35)[...,None]
nn=np.dstack([np.ones_like(gx),gy,-gx]);nn/=np.linalg.norm(nn,axis=2,keepdims=True);wnf=(wn.astype(np.float32)/127.5-1);mx=nn+wnf*np.array([0,.35,.35]);mx/=np.linalg.norm(mx,axis=2,keepdims=True)
save(c*det*(1-edge),((mx+1)*127.5).astype(np.uint8),'dpchinor')
# Buta devor (jonli to'siq): choksiz qalin barg
N=512;rnd=random.Random(12);C=np.zeros((N*3,N*3,4),np.float32);C[...,:3]=(14,30,20);C[...,3]=255
sp=[hsv(L['ash'],ds=.86,dv=1.0),hsv(L['ash'],ds=.9,dv=.9,sh=2)]
for z,v in ((0,.42),(1,.68),(2,1.0)):
    for i in range((60,70,58)[z]):
        x=rnd.random()*N;y=rnd.random()*N;a=rnd.uniform(-1.3,1.3);h=N*rnd.uniform(.26,.40);s=rnd.choice(sp);vv=v*rnd.uniform(.85,1.15);f=rnd.random()<.5
        for ox in (0,1,2):
            for oy in (0,1,2):
                X,Y=x+ox*N,y+oy*N
                if N*.55<X<N*2.45 and N*.55<Y<N*2.45: put(C,s,X,Y,a,h,vv,f)
im=np.clip(C[N:2*N,N:2*N,:3],0,255).astype(np.uint8);cv2.imwrite(O+'butad.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88])
g=cv2.GaussianBlur(cv2.cvtColor(np.tile(im,(3,3,1)),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1.5)[N:2*N,N:2*N] if False else cv2.GaussianBlur(cv2.cvtColor(np.tile(im,(3,3,1)),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1.5)
gx=cv2.Sobel(g,cv2.CV_32F,1,0)[N:2*N,N:2*N]*.03;gy=cv2.Sobel(g,cv2.CV_32F,0,1)[N:2*N,N:2*N]*.03;nn=np.dstack([np.ones_like(gx),gy,-gx]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
cv2.imwrite(O+'butad_n.webp',((nn+1)*127.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])

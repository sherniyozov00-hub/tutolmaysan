# Blender tasvirlariga mayda dona, dog' va eskirish qo'shib, o'yin teksturasiga aylantiradi; asfalt va po'stloq ham shu yerda
import cv2,numpy as np,sys
R=np.random.default_rng(11);T='/home/claude/runner/t/'
def per(n,k,o=1,seed=0):
    # davriy silliq shovqin
    r=np.random.default_rng(seed);f=np.fft.fftfreq(n)*n;X,Y=np.meshgrid(f,f);q=np.hypot(X,Y);A=np.exp(-((q-k)/(k*.5))**2) if o==1 else 1/(1+(q/k)**o);A[0,0]=0;w=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*A).real;return (w/w.std()).astype(np.float32)
def rd(n,s): 
    a=cv2.imread(f'out/{n}_{s}.png',-1).astype(np.float32)/65535;return cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA)
def wb(n,a,q=90): cv2.imwrite(T+n+'.webp',(a.clip(0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def nrm(a,k=1,H=None,hk=0):
    v=a[...,::-1]*2-1
    v=np.stack([v[...,0]*k,v[...,1]*k,np.maximum(v[...,2],.2)],-1)
    if H is not None:
        gx=np.roll(H,-1,1)-np.roll(H,1,1);gy=np.roll(H,-1,0)-np.roll(H,1,0);v[...,0]-=gx*hk;v[...,1]+=gy*hk
    v/=np.linalg.norm(v,axis=-1,keepdims=True);return (v*.5+.5)[...,::-1]
def donador(seed,ks=((210,.5),(120,.35),(330,.35))): return sum(per(1024,k,1,seed+i)*w for i,(k,w) in enumerate(ks))
def mean_to(a,m,k=1.): g=np.array(m,np.float32)/255/a.mean((0,1));return a*(g*k+g.mean()*(1-k))
def toza(a,k): m=a.mean((0,1));return m+(a-m)*k
if __name__=='__main__':
    for n,m,amp in(('brus',(134,143,150),.055),('brusq',(86,103,138),.06),('gran',(166,172,175),.05)):
        a=rd(n,'c');g=donador(20+len(n));st=per(1024,5,1,7)*.02+per(1024,22,1,8)*.018
        if n=='gran':
            # granit: mayda qora slyuda, oq kvarts, pushti dala shpati
            f=per(1024,190,1,41);q=per(1024,150,1,42);p=per(1024,130,1,43);a=a*(1+g[...,None]*amp);a*=1-.42*np.clip((f-1.35)*2,0,1)[...,None];a*=1+.16*np.clip((q-1.2)*2,0,1)[...,None];a*=1+np.clip((p-1.1)*2,0,1)[...,None]*np.array([-.05,-.01,.05])
        else: a=a*(1+g[...,None]*amp)
        a*=1+st[...,None];a=mean_to(a,m,.0 if n=='brusq' else .8);a=toza(a,.8) if n!='gran' else a;wb(n,a,92);wb(n+'_n',nrm(rd(n,'n'),.9,g,.018 if n!='gran' else .006),90)
    a=rd('mays','c');a=np.maximum(a,.0)**.8;a=mean_to(a,(56,110,92));a=np.clip((a-a.mean())*1.12+a.mean(),0,1);wb('mays',a,90);wb('mays_n',nrm(rd('mays','n'),.55),84)
    # Asfalt: turli kattalikdagi tosh donalari bitum ichida
    N=2048;S=3.75
    def tosh(cnt,seed):
        r=np.random.default_rng(seed);P=r.random((cnt,2))*N;im=np.ones((N,N),np.uint8);lab=None
        for dx in(-N,0,N):
            for dy in(-N,0,N):
                q=(P+[dx,dy]).round().astype(int);k=((q>=0)&(q<N)).all(1);im[q[k,1],q[k,0]]=0
        t=cv2.copyMakeBorder(im,64,64,64,64,cv2.BORDER_WRAP);d,l=cv2.distanceTransformWithLabels(t,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);return d[64:-64,64:-64],l[64:-64,64:-64]
    H=np.zeros((N,N),np.float32);C=np.zeros((N,N,3),np.float32)+np.array([.082,.079,.076])
    for cnt,rad,z,br in((90000,2.3,.35,.125),(42000,3.6,.62,.14),(15000,5.4,.9,.152)):
        d,l=tosh(cnt,cnt);r=np.random.default_rng(cnt+1);M=l.max()+1;rr=rad*(.55+.65*r.random(M))[l];d2=d+per(N,240,1,cnt)*.35;k=np.clip((rr-d2)*1.1,0,1);show=(r.random(M)<.72)[l];k=k*show;dome=np.sqrt(np.clip(1-(d2/np.maximum(rr,.5))**2,0,1))*z*show
        ton=(r.normal(0,.15,M))[l];hue=r.normal(0,.05,M)[l];c=br*np.exp(ton)[...,None]*np.stack([1-hue,np.ones_like(hue),1+hue],-1);up=k[...,None]*(dome>=H)[...,None];C=C*(1-up)+c*up;H=np.maximum(H,dome)
    H+=per(N,300,1,3)*.03;ao=np.clip(1-(cv2.GaussianBlur(H,(0,0),5,borderType=cv2.BORDER_REFLECT)-H)*.9,.45,1.25);C*=ao[...,None];sm=cv2.resize(per(1024,4,1,9)*.03+per(1024,14,1,10)*.035,(N,N));C*=1+sm[...,None]
    C=cv2.resize(C,(1024,1024),interpolation=cv2.INTER_AREA);C=np.where(C<.0031,C*12.9,1.055*np.maximum(C,1e-5)**(1/2.4)-.055).astype(np.float32);C=mean_to(C,(90,92,93));wb('asph',C,93)
    h=cv2.resize(H,(1024,1024),interpolation=cv2.INTER_AREA);z=np.zeros((1024,1024,3),np.float32);z[...,0]=1;z[...,1:]=.5;wb('asph_n',nrm(z,1,h,.55),90)
    # Chinor po'stlog'i: och krem ustida ko'chgan yirik kulrang-jigarrang bo'laklar, qirrasi yumshoq
    n=512;pp=lambda k,s,st=2.1:cv2.resize(per(n,k,1,s),(n,int(n*st)))[:n]
    def wr(a): 
        w=np.linspace(0,1,64)[:,None];a=a.copy();b=np.roll(a,n//2,0);return a
    f1=per(n,5,1,61)*.8+per(n,11,1,62)*.45+per(n,30,1,63)*.12;f2=per(n,6,1,71)*.8+per(n,14,1,72)*.4+per(n,34,1,73)*.12
    st=np.random.default_rng(81).normal(size=(n,n)).astype(np.float32);st=cv2.GaussianBlur(np.tile(st,(3,3)),(0,0),sigmaX=1.0,sigmaY=9)[n:2*n,n:2*n];gr=st/st.std()*.045+per(n,34,1,82)*.02;base=np.array([.60,.70,.74],np.float32);zz=np.zeros((n,n,3),np.float32)+base;zz*=1+(per(n,3,1,91)*.05+gr)[...,None]
    k1=1/(1+np.exp(-(f1-.25)*9));k2=1/(1+np.exp(-(f2-.75)*9));c1=np.array([.50,.60,.63]);c2=np.array([.40,.49,.54]);zz=zz*(1-k1[...,None]*.85)+c1*(1+gr[...,None])*k1[...,None]*.85;zz=zz*(1-k2[...,None]*.85)+c2*(1+gr[...,None]*1.5)*k2[...,None]*.85
    h=k1*.5+k2*.6+gr*1.5;ed=np.clip(np.abs(cv2.GaussianBlur(h,(0,0),2)-h),0,.3);zz*=1-ed[...,None]*.7;wb('dpchinor',zz.astype(np.float32),92);z=np.zeros((n,n,3),np.float32);z[...,0]=1;z[...,1:]=.5;wb('dpchinor_n',nrm(z,1,h,1.1),90)
    o=[cv2.resize(cv2.imread(T+k+'.webp'),(512,512),interpolation=cv2.INTER_AREA) for k in('brus','brusq','gran','mays')];o2=[cv2.imread(T+k+'.webp')[:512,:512] for k in('asph','brus','gran')]+[cv2.imread(T+'dpchinor.webp')];cv2.imwrite('/home/claude/t/tx.jpg',np.vstack([np.hstack(o),np.hstack(o2)]))

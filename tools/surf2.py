import numpy as np,cairocffi as cairo,math,cv2
from scipy.spatial import cKDTree
O='/home/claude/runner/t/';R=np.random.RandomState(5)
def noise(n,f,oct=5,s=0,per=.5):
    r=np.random.RandomState(s);o=np.zeros((n,n),np.float32);a=1;t=0
    for k in range(oct):
        q=min(n,f*2**k);g=r.rand(q,q).astype(np.float32);g=np.pad(g,2,mode='wrap');z=n/q
        m=cv2.resize(g,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);p=int(round(2*z));o+=a*m[p:p+n,p:p+n];t+=a;a*=per
    return o/t
def nrm(h,k):
    dx=np.roll(h,-1,1)-np.roll(h,1,1);dy=np.roll(h,-1,0)-np.roll(h,1,0);v=np.dstack([-dx*k,dy*k,np.ones_like(h)]);v/=np.linalg.norm(v,axis=2,keepdims=True);return v*.5+.5
def save(n,a,q=86): cv2.imwrite(O+n+'.webp',(np.clip(a,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def C(h): return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def voro(n,cnt,s):
    r=np.random.RandomState(s);p=r.rand(cnt,2)*n;P=np.concatenate([p+[i*n,j*n] for i in(-1,0,1) for j in(-1,0,1)]);y,x=np.mgrid[0:n,0:n];d,i=cKDTree(P).query(np.stack([x.ravel(),y.ravel()],1),k=2,workers=-1);return (i[:,0]%cnt).reshape(n,n),d[:,0].reshape(n,n).astype(np.float32),d[:,1].reshape(n,n).astype(np.float32)
n=1024
# asfalt: 3.9 m
i,d1,d2=voro(n,42000,1);r=np.random.RandomState(2);tone=r.rand(42000)**2.2;e=np.clip((d2-d1)/2.2,0,1)
st=tone[i]*e;big=noise(n,3,4,3);mid=noise(n,24,4,4)
v=.27+.16*st+.05*(mid-.5)+.025*(big-.5);warm=r.rand(42000)[i]-.5
a=np.dstack([v*(1.02+.05*warm),v,v*(.975-.05*warm)]);h=e*.6+tone[i]*.5+mid*1.2
cr=np.zeros((n,n),np.float32)
for q in range(5):
    x,y=R.rand(2)*n;an=R.rand()*6.28
    for k in range(260):
        an+=R.randn()*.28;nx,ny=x+math.cos(an)*3.4,y+math.sin(an)*3.4
        for ox in(-n,0,n):
            for oy in(-n,0,n): cv2.line(cr,(int(x+ox),int(y+oy)),(int(nx+ox),int(ny+oy)),1,1 if k%3 else 2,cv2.LINE_AA)
        x,y=nx%n,ny%n

save('asph',a);save('asph_n',nrm(h,1.15),80)
# bruschatka: 2.4 m, har g'isht alohida tusda
def pavers(nx,ny,cols,gap,seed,sand,herr=False,off=True,speck=.12):
    r=np.random.RandomState(seed);img=np.zeros((n,n,3),np.float32)+C(sand);H=np.zeros((n,n),np.float32);w=n/nx;hh=n/ny;y,x=np.mgrid[0:n,0:n].astype(np.float32);wx=x+(noise(n,40,3,seed+1)-.5)*3;wy=y+(noise(n,40,3,seed+2)-.5)*3
    row=np.floor(wy/hh).astype(int);xs=(wx+(row%2)*(w/2 if off else 0));col=np.floor(xs/w).astype(int);u=xs-col*w;v=wy-row*hh;m=np.minimum(np.minimum(u,w-u),np.minimum(v,hh-v));k=np.clip((m-gap)/2.2,0,1)
    row%=ny;col%=nx;ci=r.randint(0,len(cols),(ny,nx));T=r.normal(0,.055,(ny,nx));tilt=r.normal(0,.010,(ny,nx,2));P=np.array([C(c) for c in cols])
    g=noise(n,200,3,seed+3)-.5;dirt=noise(n,5,5,seed+4)
    b=P[ci[row,col]]*(1+T[row,col]+g*speck*3+(dirt-.5)*.10)[...,None];b=b*(.82+.18*np.clip((m-gap)/9,0,1))[...,None]
    img=img*(.6+.5*noise(n,120,3,seed+5))[...,None];img=img*(1-k[...,None])+b*k[...,None]
    H=np.clip((m-gap)/5,0,1)**.6*5+g*2.2+tilt[row,col,0]*u*3+tilt[row,col,1]*v*3+r.normal(0,.6,(ny,nx))[row,col];return img,nrm(H,.55)
a,h=pavers(10,20,['#a39c92','#9a9389','#aba49a','#8f8a83','#a5958a'],1.6,20,'#8b8173');save('brus',a);save('brus_n',h,80)
a,h=pavers(10,20,['#8d5b4a','#96634f','#83523f','#a06e58','#8a6a5c','#a39c92'],1.6,30,'#8f8272');save('brusq',a);save('brusq_n',h,80)
a,h=pavers(4,8,['#b9b5ae','#b1ada7','#c0bbb3','#aaa7a2'],1.2,40,'#8c867d',speck=.22);save('gran',a);save('gran_n',h,78)
a,h=pavers(8,32,['#c4a77d','#b99a70','#cdb189','#b28f66','#c0a181'],1.8,50,'#b5a78f');save('gisht',a);save('gisht_n',h,78)
# zal poli
a,_=pavers(4,4,['#cfc6b8','#cbc1b2','#d3cabd'],.9,60,'#a79e90',off=False,speck=.03)
ve=np.abs(noise(n,4,6,61,.6)-.5);a*=(1-.13*np.exp(-ve*60))[...,None];save('zal',a)
# suvoq devor
v=noise(n,4,6,70);f=noise(n,150,3,71);a=np.dstack([np.ones((n,n))]*3)*(.86+.16*(v-.5)+.08*(f-.5))[...,None];st=noise(n,9,4,72);y=np.linspace(0,1,n)[:,None];save('suvoq',a);save('suvoq_n',nrm(f*3+v*4,.5),76)
# maysa
i,d1,d2=voro(n,9000,80);base=noise(n,6,5,81);a=np.zeros((n,n,3),np.float32);a[:]=C('#3c4a22');G=[C(c) for c in('#5d7432','#6d8440','#4c632a','#7f8f4d','#8b8a52')]
im=(a*255).astype(np.uint8).copy()
for q in range(46000):
    x,yq=R.rand(2)*n;L=6+R.rand()*15;an=-1.57+R.randn()*.75;c=G[R.randint(5)]*(.75+.5*R.rand());p2=(int(x+math.cos(an)*L),int(yq+math.sin(an)*L));cv2.line(im,(int(x),int(yq)),p2,tuple(float(z*255) for z in c),1,cv2.LINE_AA)
a=im/255.*(.72+.6*base)[...,None];save('mays',a)

import glob
for nm,k,gm in(('asph',1.12,.92),('mays',1.1,.95)):
    f=O+nm+'.webp';a=cv2.imread(f).astype(np.float32)/255;a=np.clip((a**gm)*k,0,1);cv2.imwrite(f,(a*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])

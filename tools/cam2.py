import sys;sys.path.insert(0,'/home/claude/bake')
import json,numpy as np,cv2
from scipy.optimize import least_squares
import cam
from cam import proj,W,U,back
im=cv2.imread('/home/claude/dl/map_tashkent-3d/public/places/tashkent-city-park/1.jpg');h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
m=((h[...,0]>85)&(h[...,0]<102)&(h[...,1]>150)&(h[...,2]>170)).astype(np.uint8);m[:430]=0;m[540:]=0;m[:,:255]=0;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)))
n,l,s,_=cv2.connectedComponentsWithStats(m);k=1+s[1:,4].argmax();m=(l==k).astype(np.uint8);print(s[k])
dt=cv2.distanceTransform(1-cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((3,3))),cv2.DIST_L2,5)
d=json.load(open('/home/claude/runner/city.json'));L=max((g for g in d['G'] if g[0]==1),key=lambda g:len(g[1]) if True else 0)
for g in d['G']:
    if g[0]==1: print(len(g[1]),np.reshape(g[1],(-1,2)).mean(0)/10)
L=np.reshape(L[1],(-1,2))/10;Q=np.concatenate([np.linspace(a,b,max(2,int(np.hypot(*(b-a))/4)),endpoint=False) for a,b in zip(L,np.roll(L,-1,0))]);Q=np.c_[Q[:,0],0*Q[:,0]-.5,Q[:,1]];Q=Q[Q[:,0]>-1238]
def f(p):
    q=proj(p,Q);u=np.clip(q[:,0],0,1278);v=np.clip(q[:,1],0,851);i,j=u.astype(int),v.astype(int);a,b=u-i,v-j
    e=dt[j,i]*(1-a)*(1-b)+dt[j,i+1]*a*(1-b)+dt[j+1,i]*(1-a)*b+dt[j+1,i+1]*a*b
    return np.r_[np.clip(e,0,25),(.6*(proj(p,W)-U)).ravel()]
r=least_squares(f,cam.p,loss='soft_l1',f_scale=3,x_scale=[50,50,50,.1,.1,.05,200],diff_step=1e-4);p=r.x;print(p,r.cost);print((proj(p,W)-U).round(1).tolist());np.save('/home/claude/bake/cam.npy',p);cam.p=p
S=3;x0,z0,x1,z1=-1380,650,-900,1240;xs,zs=np.meshgrid(np.arange((x1-x0)*S)/S+x0,np.arange((z1-z0)*S)/S+z0);q=proj(p,np.c_[xs.ravel(),0*xs.ravel(),zs.ravel()]).astype(np.float32).reshape(*xs.shape,2)
o=cv2.remap(im,q[...,0],q[...,1],cv2.INTER_CUBIC,borderValue=0);cv2.imwrite('/home/claude/t/orto_raw.png',o)
P=lambda a:((np.asarray(a,float).reshape(-1,2)/10-[x0,z0])*S).round().astype(np.int32)
for g in d['G']:
    if g[0]==1: cv2.polylines(o,[P(g[1])],True,(0,0,255),2)
for g in d['R']:
    if g[0]==4: cv2.polylines(o,[P(g[2])],False,(255,255,255),1)
for b in d['B']: cv2.polylines(o,[P(b[0])],True,(0,255,255),1)
for x in range(-1350,-900,50): cv2.putText(o,str(x),(int((x-x0)*S),14),0,.5,(255,255,255),1);cv2.line(o,(int((x-x0)*S),0),(int((x-x0)*S),20),(200,200,200),1)
for z in range(700,1240,50): cv2.putText(o,str(z),(2,int((z-z0)*S)),0,.5,(255,255,255),1);cv2.line(o,(0,int((z-z0)*S)),(20,int((z-z0)*S)),(200,200,200),1)
cv2.imwrite('/home/claude/t/orto.png',o)

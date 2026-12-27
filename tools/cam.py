import json,numpy as np,cv2
from scipy.optimize import least_squares
C=[(-985,0,1045,578,632),(-1122,0,885,508,473),(-1186,0,956,363,497),(-980,0,787,704,454),(-1115,0,968,437,522),(-935,0,1105,630,727),(-1081,91,1164,183,493),(-1092,0,983,467,530),(-985,0,913,682,518),(-1019,0,875,653,493)]
C=np.array(C,float);W=C[:,:3];U=C[:,3:]
def proj(p,X):
    cx,cy,cz,ya,pi,ro,f=p;d=X-[cx,cy,cz];c,s=np.cos(ya),np.sin(ya)
    # oldinga yo'nalish: (sin ya, 0, -cos ya)
    fx=d[:,0]*s-d[:,2]*c;rx=d[:,0]*c+d[:,2]*s;uy=d[:,1];c2,s2=np.cos(pi),np.sin(pi);z=fx*c2-uy*s2;y=fx*s2+uy*c2
    c3,s3=np.cos(ro),np.sin(ro);a,b=rx*c3-y*s3,rx*s3+y*c3;return np.c_[640+f*a/z,426-f*b/z]
best=None
for y in (150,200,250):
  for ya in (-.6,-.4,-.2):
    r=least_squares(lambda p:np.clip((proj(p,W)-U).ravel(),-400,400),[-845,y,1385,ya,.3,0,900],loss='soft_l1',f_scale=6,x_scale=[50,50,50,.1,.1,.05,200])
    if best is None or r.cost<best.cost: best=r
p=best.x;print(p,best.cost);print((proj(p,W)-U).round(1).tolist())
np.save('/home/claude/bake/cam.npy',p)
def back(u,v,h=0):
    # piksel -> yer nuqtasi
    cx,cy,cz,ya,pi,ro,f=p;a=(u-640)/f;b=(426-v)/f;c3,s3=np.cos(ro),np.sin(ro);rx=a*c3+b*s3;y=-a*s3+b*c3;c2,s2=np.cos(pi),np.sin(pi);fx=c2+y*s2;uy=-s2+y*c2;c,s=np.cos(ya),np.sin(ya);d=np.array([fx*s+rx*c,uy,-fx*c+rx*s]);t=(h-cy)/uy;return cx+d[0]*t,cz+d[2]*t
if __name__=='__main__':
    im=cv2.imread('/home/claude/dl/map_tashkent-3d/public/places/tashkent-city-park/1.jpg');S=2;out=np.full((int(900*S),int(1000*S),3),0,np.uint8)
    xs,zs=np.meshgrid(np.arange(out.shape[1])/S-1560,np.arange(out.shape[0])/S+500);q=proj(p,np.c_[xs.ravel(),0*xs.ravel(),zs.ravel()]).astype(np.float32).reshape(*xs.shape,2)
    out=cv2.remap(im,q[...,0],q[...,1],cv2.INTER_CUBIC,borderValue=0)
    d=json.load(open('/home/claude/runner/city.json'));P=lambda a:((np.asarray(a,float).reshape(-1,2)/10-[-1560,500])*S).round().astype(np.int32)
    for g in d['G']:
        if g[0]==1: cv2.polylines(out,[P(g[1])],True,(0,0,255),1)
    for b in d['B']: cv2.polylines(out,[P(b[0])],True,(0,255,255),1)
    for x in range(-1500,-600,100): cv2.putText(out,str(x),(int((x+1560)*S),14),0,.5,(255,255,255),1);cv2.line(out,(int((x+1560)*S),0),(int((x+1560)*S),out.shape[0]),(200,200,200),1)
    for z in range(600,1400,100): cv2.putText(out,str(z),(2,int((z-500)*S)),0,.5,(255,255,255),1);cv2.line(out,(0,int((z-500)*S)),(out.shape[1],int((z-500)*S)),(200,200,200),1)
    cv2.imwrite('/home/claude/t/orto.png',out)

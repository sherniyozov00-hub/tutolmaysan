from route import *
import heapq
def sp(a,b):
    d={a:0};pr={};h=[(0,a)]
    while h:
        c,u=heapq.heappop(h)
        if u==b: break
        if c>d[u]: continue
        for v,w,i in adj[u]:
            nc=c+w
            if nc<d.get(v,1e18): d[v]=nc;pr[v]=u;heapq.heappush(h,(nc,v))
    o=[b]
    while o[-1]!=a: o.append(pr[o[-1]])
    return o[::-1]
A=[(497,1168),'D',(655,1181),'M',(676,1325),'D',(640,1323),'D',(632,1424),'D',(712,1439),'D',(903,1446),('R',960,1449),('R',1012,1461),('R',1060,1484),'D',(1102,1505),'D',(1146,1519),'D',(1187,1397),'D',(1385,1465),'D',('R',1412,1477),('R',1435,1488),('R',1458,1491),('R',1478,1485),('R',1491,1468),('R',1496,1444),('R',1493,1422),('R',1480,1403),'D',(1458,1385),(1481,1240),(1219,1161),(1025,1099),(745,1074),(418,1038),(236,1023),(101,918),'D',(217,776),(318,793),'D',(410,976),'D',(417,1038),'D',(398,1200),'D',(394,1330),'D',(406,1398),('R',420,1419),('R',560,1424),'D',(632,1427),'D',(712,1439)]
pts=[];cur=None;mode=None;mk={}
for w in A:
    if w=='M': pts+=[(-8420,7300),(-7985,7640),(-7950,7890),(-8130,10480),(-8175,10800)];mode='D';continue
    if w=='D': mode='D';continue
    if w[0]=='R': pts.append(tuple(P(w[1:])));mode='D';continue
    n=near(P(w)); n=(int(n[0]),int(n[1]))
    if cur is None or mode=='D': pts.append(n)
    else: pts+=[tuple(map(int,q)) for q in sp(cur,n)[1:]]
    cur=n;mode=None
    mk[w]=len(pts)-1
p=np.array(pts,float)/10
# zich nuqtalar, burchaklarni yumaloqlash
def resample(p,st):
    keep=[0]+[i for i in range(1,len(p)) if np.hypot(*(p[i]-p[i-1]))>.05];p=p[keep];L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=int(L[-1]/st);t=np.linspace(0,L[-1],n+1);return np.c_[np.interp(t,L,p[:,0]),np.interp(t,L,p[:,1])]
q=resample(p,2.)
raw=q.copy()
from scipy.ndimage import gaussian_filter1d
q=gaussian_filter1d(q,7,axis=0,mode='nearest');q=resample(q,2.);q=gaussian_filter1d(q,4,axis=0,mode='nearest');q=resample(q,2.)
h=np.unwrap(np.arctan2(*np.gradient(q,axis=0).T));k=np.abs(np.gradient(h))/2
print([(int(a)*2,round(float(1/k[a]),1)) for a in np.where(k>1/13)[0]]);print(len(q)*2,'m; max egrilik radiusi',1/k.max(),'burilishlar',(k>1/60).sum()*2)
np.save('route.npy',q)
if __name__=='__main__':
    im=cv2.imread('/home/claude/t/map.png');T=lambda a:((np.asarray(a)*10+28500)/30).astype(np.int32)
    cv2.polylines(im,[T(q)],False,(255,0,255),4,cv2.LINE_AA)
    for m in range(0,len(q),250): cv2.putText(im,str(m*2),tuple(int(v) for v in T(q[m])),0,.55,(200,0,0),2)
    cv2.imwrite('/home/claude/t/map2.png',im[700:1700,0:1700])

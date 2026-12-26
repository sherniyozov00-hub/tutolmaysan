import json,numpy as np,cv2
from scipy.spatial import cKDTree
D=json.load(open('/home/claude/dl/map_toshkent-gta/data/tashkent.json'));q=np.load('route.npy');N=len(q);SEC=20 # 40 m
kd=cKDTree(q);A=lambda p:np.asarray(p,float).reshape(-1,2)/10
g=np.gradient(q,axis=0);g/=np.linalg.norm(g,axis=1,keepdims=True)
# loop nuqtasi: oxirgi nuqtaga eng yaqin birinchi o'tish
d=np.hypot(*(q[:N//4]-q[-1]).T);loop=int(d.argmin());print('halqa',loop*2,d.min(),'uzunlik',N*2)
def inpoly(P,x): return cv2.pointPolygonTest(P.astype(np.float32).reshape(-1,1,2),(float(x[0]),float(x[1])),False)>=0
mallP=[A(b['p']) for b in D['buildings'] if len(b['p'])==26 and b['h']==120 and abs(b['p'][0]+8614)<3][0]
ins=[i for i in range(N) if inpoly(mallP,q[i])];ins=[i for i in ins if i<N//4];m0,m1=ins[0],ins[-1];print('mall',m0*2,m1*2)
B=[];tall=[];S=[[] for _ in range(N//SEC+1)];skip=0
def passes(P,R):
    # yo'lning shu nesha yaqin o'tgan har bir bo'lagi uchun bitta kesim
    dd=np.full(N,1e9);
    for x in P: dd=np.minimum(dd,np.hypot(q[:,0]-x[0],q[:,1]-x[1]))
    ok=np.where(dd<R)[0]
    if not len(ok): return [],1e9
    out=[];gr=np.split(ok,np.where(np.diff(ok)>60)[0]+1)
    for z in gr: out.append(int(z[dd[z].argmin()])//SEC)
    return out,float(dd.min())
def dens(P,st=6):
    o=[];n=len(P)
    for i in range(n):
        a,b=P[i],P[(i+1)%n];k=max(1,int(np.hypot(*(b-a))/st));o+=[a+(b-a)*t/k for t in range(k)]
    return np.array(o)
import re
for b in D['buildings']:
    P=A(b['p']);h=b['h']/10
    if len(P)<3: continue
    c=P.mean(0);dc=kd.query(c)[0]
    if dc>(800 if h>=40 else 220): continue
    if abs(c[0]+800)<95 and 770<c[1]<1053 and (P[:,0]>-890).all() and (P[:,0]<-705).all() and (P[:,1]>768).all() and (P[:,1]<1054).all(): skip+=1;continue
    E=dens(P);ps,dm=passes(E,125)
    if dm<6.5 or any(inpoly(P,x) for x in q[kd.query_ball_point(c,60)][::3]): skip+=1;continue
    if h>=40: tall.append(len(B))
    elif not ps: continue
    B.append([[int(round(v)) for v in b['p']],b['h'],b['s'],b['c'],b['rc'],int(dm)])
    if h<40:
        for k in ps: S[k].append(len(B)-1)
print('bino',len(B),'baland',len(tall),'olib tashlandi',skip,'kesimda max',max(map(len,S)))
# yo'llar: koridor ichida
R=[]
for r in D['roads']:
    P=A(r['p'])
    dd=kd.query(dens(P)[:-1] if len(P)>2 else P)[0]
    if dd.min()>150: continue
    # uzoq qismini kesish
    keep=kd.query(P)[0]<260;i=0
    while i<len(P):
        if not keep[i]: i+=1;continue
        j=i
        while j+1<len(P) and keep[j+1]: j+=1
        a,b=max(0,i-1),min(len(P)-1,j+1)
        if b>a: R.append([r['t'],r['w'],[int(round(v*10)) for v in P[a:b+1].ravel()]])
        i=j+1
G=[]
for k,src in(('greens',D['greens']),('water',D['water']),('plazas',D['plazas'])):
    for a in src:
        P=A(a['p'])
        if len(P)<3 or kd.query(dens(P))[0].min()>170: continue
        G.append([{'greens':0,'water':1,'plazas':2}[k],[int(v) for v in a['p']],[[int(v) for v in h] for h in a.get('ho',[])]])
WW=[[w['w'],[int(v) for v in w['p']]] for w in D['waterways'] if kd.query(A(w['p']))[0].min()<150]
print('yol',len(R),'yashil',len(G),'suv yoli',len(WW))
# asosiy yo'l kengligi va nomi har 40 m da
RP=[];RI=[]
for i,r in enumerate(D['roads']):
    if r['t']>2: continue
    P=dens(A(r['p']),5)[:-1] if len(r['p'])>4 else A(r['p']);
    P=np.concatenate([np.linspace(a,b,max(2,int(np.hypot(*(b-a))/4))) for a,b in zip(A(r['p']),A(r['p'])[1:])]);RP.append(P);RI+=[i]*len(P)
RP=np.concatenate(RP);RI=np.array(RI);rk=cKDTree(RP);sec=[]
for k in range(N//SEC+1):
    i=min(N-1,k*SEC+SEC//2);dd,j=rk.query(q[i],k=12);best=None
    for a,b in zip(dd,j):
        r=D['roads'][RI[b]]
        if a<9 and (best is None or r['w']>best[0]): best=(r['w'],r['n'],r['t'])
    nm=''
    if best and best[1]>=0: nm=D['names'][best[1]]
    if not nm:
        for a,b in zip(*rk.query(q[i],k=40)):
            n=D['roads'][RI[b]]['n'];n=D['names'][n] if n>=0 else ''
            if n and a<25: nm=n;break
    sec.append([max(80,min(165,best[0])) if best else 90,nm])
# yugurish yo'lagi o'ng bordyur yonida: o'q o'ngga suriladi
from scipy.ndimage import gaussian_filter1d as gf
hw=np.array([max(4.3,sec[min(len(sec)-1,i//SEC)][0]/20) for i in range(N)]);off=np.maximum(0,hw-4.5)
kk=np.abs(np.gradient(np.unwrap(np.arctan2(g[:,1],g[:,0]))))/2;tight=gf((kk>1/45).astype(float),6);off=off*np.clip(1-tight*1.4,0,1);off[max(0,m0-20):m1+20]=0
hw=gf(hw,7);off=gf(off,9);right=np.c_[-g[:,1],g[:,0]];q0=q.copy();q=q+right*off[:,None]
LR=[[int(round((hw[i]+off[i])*10)),int(round((hw[i]-off[i])*10))] for i in range(0,N,5)]
d=np.hypot(*(q[:N//4]-q[-1]).T);loop=int(d.argmin());print('halqa2',loop*2,d.min());kd=cKDTree(q)
from itertools import groupby
print([(n,len(list(g))*40) for n,g in groupby(s[1] for s in sec)])
# chorrahalar: boshqa ko'cha yo'l o'qini kesgan joylar
X=set()
for r in D['roads']:
    if r['t']>4 or r['w']<40: continue
    P=A(r['p']);P=np.concatenate([np.linspace(a,b,max(2,int(np.hypot(*(b-a))/2))) for a,b in zip(P,P[1:])]);dd,ix=kd.query(P);t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9
    ang=np.abs((t*g[ix]).sum(1));ok=(dd<9)&(ang<.75)
    for i in np.unique(ix[ok]): X.add(int(i))
X=sorted(X);cr=[];
for i in X:
    if cr and i-cr[-1][1]<=4: cr[-1][1]=i
    else: cr.append([i,i])
cr=[[max(0,a-3),b+3] for a,b in cr];print('chorraha',len(cr))
# daraxtlar
T=A(D['trees']);dd,ix=kd.query(T);rng=np.random.RandomState(3)
bt=[cv2.boundingRect((A(b[0])*1).astype(np.float32).reshape(-1,1,2)) for b in B]
TT=[[] for _ in S];cn=0
order=np.argsort(dd);last={}
for i in order:
    if dd[i]<6.5 or dd[i]>42 or -(hw[ix[i]]+off[ix[i]])-1<float((T[i]-q[ix[i]])@right[ix[i]])<(hw[ix[i]]-off[ix[i]])+1: continue
    if m0-6<ix[i]<m1+6 : continue
    k=int(ix[i])//SEC
    if len(TT[k])>=(15): continue
    if dd[i]<8 and rng.rand()<.3: continue
    c=(int(T[i][0]//4),int(T[i][1]//4))
    if c in last: continue
    last[c]=1
    for j in S[k]:
        if inpoly(A(B[j][0]),T[i]): break
    else: TT[k]+=[int(round(T[i][0]*10)),int(round(T[i][1]*10))] if False else [(int(round(T[i][0]*10)),int(round(T[i][1]*10)))];cn+=1
print('daraxt',cn)
bs=[p for p in (np.array(D['busStops'])/10) if kd.query(p)[0]<28];mt=[[m['n'],*[int(v) for v in e]] for m in D['metro'] for e in m['e'] if kd.query(np.array(e)/10)[0]<70]
print('bekat',len(bs),'metro',mt)
lat0,lon0=D['origin']['lat'],D['origin']['lon'];LM=[];
for l in json.load(open('/home/claude/dl/map_tashkent-3d/content/landmarks.json')) if isinstance(json.load(open('/home/claude/dl/map_tashkent-3d/content/landmarks.json')),list) else json.load(open('/home/claude/dl/map_tashkent-3d/content/landmarks.json'))['landmarks']:
    p=l.get('position') or l;la=l.get('lat',p.get('lat'));lo=l.get('lon',p.get('lon'));x=(lo-lon0)*D['origin']['mLon'];z=-(la-lat0)*D['origin']['mLat'];dd,i=kd.query((x,z));LM.append([l['id'],round(x,1),round(z,1),l.get('rotationDeg',0)]);print(l['id'],round(x),round(z),'masofa',round(dd),'s',i*2)
out=dict(LR=[v for p in LR for v in p],att='© OpenStreetMap contributors (ODbL)',step=2,loop=loop,mall=[m0,m1],mallP=[int(v*10) for v in mallP.ravel()],route=[int(round(v*10)) for v in q.ravel()],B=B,tall=tall,S=S,sec=sec,X=cr,R=R,G=G,W=WW,T=[[v for p in t for v in p] for t in TT],bus=[[int(v*10) for v in p] for p in bs],metro=mt,lm=LM)
json.dump(out,open('city.json','w'),separators=(',',':'),ensure_ascii=False);import os,gzip;print(os.path.getsize('city.json'),len(gzip.compress(open('city.json','rb').read())))

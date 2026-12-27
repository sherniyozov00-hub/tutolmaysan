# Faqat Tashkent City markazi: yopiq halqa marshrut va atrofdagi xarita (OpenStreetMap, ODbL)
import json,numpy as np,cv2
from scipy.spatial import cKDTree
D=json.load(open('/home/claude/dl/map_toshkent-gta/data/tashkent.json'));A=lambda p:np.asarray(p,float).reshape(-1,2)/10
# burchak nuqtalari: x, z, burilish radiusi, keyingi bo'lak nomi, turi, yarim eni, o'qdan o'ngga surilish
Y="Yangi Toshkent ko'chasi"
Bg="Tashkent City bog'i";Qz="Qizil yo'lak"
W=[(-1440,644,26,"Gulobod ko'chasi",'k',0),(-783,707,24,"City Mall kirishi",'p',7),(-820,1128,24,Y,'k',0),(-1233,1092,24,"Kongress-xoll yo'li",'k',0),(-1258,1424,26,"Islom Karimov ko'chasi",'k',0),(-956,1434,26,"Botir Zokirov ko'chasi",'k',0),(-934,1118,24,Y,'k',0),(-1024,1109,24,Bg,'p',4.4),(-1056,1068,60,Bg,'p',4.4),(-1054,1008,26,Qz,'p',4.4),(-1080,995,60,Qz,'p',4.4),(-1113,998,90,Qz,'p',4.4),(-1147,995,90,Qz,'p',4.4),(-1183,983,90,Qz,'p',4.4),(-1215,966,90,Qz,'p',4.4),(-1250,945,90,Qz,'p',4.4),(-1290,908,20,Bg,'p',4.4),(-1370,1062,22,"Bulvarga kirish",'p',4.4),(-1412,1043.5,40,"Bulvarga kirish",'p',4.4),(-1495,1036.5,20,"Boulevard",'p',5.6),(-1466,641,24,"Gulobod ko'chasi",'k',0)]
P=np.array([w[:2] for w in W],float);n=len(P);seg=[];lab=[]
for i in range(n):
    a,b,c=P[i-1],P[i],P[(i+1)%n];u=(a-b)/np.linalg.norm(a-b);v=(c-b)/np.linalg.norm(c-b);r=W[i][2];ang=np.arccos(np.clip(u@v,-1,1))
    if np.pi-ang<.02: seg+= [b];lab+=[i];continue
    t=r/np.tan(ang/2);t=min(t,.48*min(np.linalg.norm(a-b),np.linalg.norm(c-b)));r=t*np.tan(ang/2);bi=(u+v)/np.linalg.norm(u+v);o=b+bi*r/np.sin(ang/2);p0,p1=b+u*t,b+v*t
    a0=np.arctan2(*(p0-o)[::-1]);a1=np.arctan2(*(p1-o)[::-1]);d=(a1-a0+np.pi)%(2*np.pi)-np.pi
    for q in np.linspace(0,1,14): seg.append(o+r*np.array([np.cos(a0+d*q),np.sin(a0+d*q)]));lab.append(i if q>.5 else (i-1)%n)
seg=np.array(seg);seg=np.vstack([seg,seg[:1]]);lab.append(lab[0]);L=np.r_[0,np.cumsum(np.hypot(*np.diff(seg,axis=0).T))]
# boshlanish: park shimolidagi ko'cha
N=int(round(L[-1]/40))*20;st=L[-1]/N;print('uzunlik',L[-1],'qadam',st)
from scipy.ndimage import gaussian_filter1d as gf
s=np.arange(N)*st;q=np.c_[np.interp(s,L,seg[:,0]),np.interp(s,L,seg[:,1])];li=np.array([lab[min(len(lab)-1,np.searchsorted(L,x+1e-6)-1)] for x in s])
k0=int(np.argmin(np.hypot(q[:,0]+1330,q[:,1]-655)));q=np.roll(q,-k0,0);li=np.roll(li,-k0)
q=np.c_[gf(q[:,0],2.2,mode='wrap'),gf(q[:,1],2.2,mode='wrap')]
g=np.roll(q,-1,0)-np.roll(q,1,0);g/=np.linalg.norm(g,axis=1,keepdims=True)
# ko'cha kengligi
RP=[];RI=[]
for i,r in enumerate(D['roads']):
    if r['t']>2: continue
    a=A(r['p'])
    if np.hypot(*(a-[-1100,1000]).T).min()>800: continue
    p=np.concatenate([np.linspace(x,y,max(2,int(np.hypot(*(y-x))/3))) for x,y in zip(a,a[1:])]);RP.append(p);RI+=[i]*len(p)
RP=np.concatenate(RP);RI=np.array(RI);rk=cKDTree(RP);hw=np.zeros(N);off=np.zeros(N)
for i in range(N):
    w=W[li[i]]
    if w[4]=='p': hw[i]=w[5];continue
    dd,j=rk.query(q[i],k=20);b=[D['roads'][RI[z]]['w']/20 for a,z in zip(dd,j) if a<9 and abs(np.dot(1,1))];hw[i]=np.clip(max(b) if b else 7,6.5,8.2)
off=np.where(hw>4.6,hw-4.7,0);off[[W[z][4]=='p' for z in li]]=0
hw=gf(hw,7,mode='wrap');off=gf(off,9,mode='wrap');right=np.c_[-g[:,1],g[:,0]];q=q+right*off[:,None]
q=np.c_[gf(q[:,0],1.5,mode='wrap'),gf(q[:,1],1.5,mode='wrap')]
qc=np.vstack([q,q[:1]]);d=np.hypot(*np.diff(qc,axis=0).T);LL=np.r_[0,np.cumsum(d)];N2=int(round(LL[-1]/40))*20;ss=np.linspace(0,LL[-1],N2+1);step=ss[1];f=lambda v:np.interp(ss,LL,np.r_[v,v[0]]);q=np.c_[np.interp(ss,LL,qc[:,0]),np.interp(ss,LL,qc[:,1])];hw=f(hw);off=f(off);li=np.r_[li,li[0]][np.clip(np.searchsorted(LL,ss),0,len(li))]
N=N2+1;print('nuqta',N,'qadam',step,'uzunlik',ss[-1]);g=np.gradient(q,axis=0);g/=np.linalg.norm(g,axis=1,keepdims=True);right=np.c_[-g[:,1],g[:,0]]
kd=cKDTree(q[:-1]);SEC=20
LR=[[int(round((hw[i]+off[i])*10)),int(round((hw[i]-off[i])*10))] for i in list(range(0,N,5))+[N-1]]
sec=[]
for k in range((N-1)//SEC+1):
    w=W[li[min(N-1,k*SEC+SEC//2)]];sec.append([round(hw[min(N-1,k*SEC+10)]*20),w[3],w[4]])
# mall ichi: yo'lning shu qismi
ml=[i for i in range(N) if W[li[i]][3]=="City Mall kirishi" and 789<q[i][1]<1046];m0,m1=ml[0],ml[-1]
# chorrahalar
X=set()
for r in D['roads']:
    if r['t']>3 or r['w']<55: continue
    p=A(r['p']);p=np.concatenate([np.linspace(a,b,max(2,int(np.hypot(*(b-a))/2))) for a,b in zip(p,p[1:])]);dd,ix=kd.query(p);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9;ok=(dd<9)&(np.abs((t*g[ix]).sum(1))<.7)
    for i in np.unique(ix[ok]):
        if W[li[i]][4]=='k': X.add(int(i))
cr=[]
for i in sorted(X):
    if cr and i-cr[-1][1]<=4: cr[-1][1]=i
    else: cr.append([i,i])
cr=[[max(0,a-3),b+3] for a,b in cr if not m0-20<a<m1+20];print('chorraha',cr,'mall',m0*step,m1*step)
# binolar: maxsus yasaladiganlari chiqarib tashlanadi
OWN=set(range(5802,5818))|set(range(12309,12316))|{5420,10901,10902,12601,21282,21778,21779,21781,5673,12310,12604,12605,12602,12603,21283,21284,12172,21423,5811,5810,5808,5816,5813,5817,5814,5815,5812,5809,12167,21424,21783,21784,12166,12153,12158,12159,12161,12164,12151,20425}
MALL=np.array([[-899,765],[-700,765],[-725,1115],[-905,1100]],np.float32).reshape(-1,1,2);BL={5635,5643,5651,24535,24550,24545,24540,24556}
def dens(p,s=6):
    o=[]
    for i in range(len(p)):
        a,b=p[i],p[(i+1)%len(p)];k=max(1,int(np.hypot(*(b-a))/s));o+=[a+(b-a)*t/k for t in range(k)]
    return np.array(o)
B=[];S=[[] for _ in sec];far=0;skip=[]
for i,b in enumerate(D['buildings']):
    p=A(b['p']);h=b['h']/10
    if i in OWN or len(p)<3: continue
    c=p.mean(0);dc=kd.query(c)[0]
    if dc>1000 or cv2.pointPolygonTest(MALL,(float(c[0]),float(c[1])),False)>=0: continue
    ar=abs(cv2.contourArea(p.astype(np.float32)));e=dens(p);dd,ix=kd.query(e);dm=dd.min()
    if dc>230 and (h<9 or ar<220): continue
    if dc>600 and h<18: continue
    lo=min(q[ix[dd.argmin()]][0]*0+hw[ix[dd.argmin()]]+off[ix[dd.argmin()]]+5.4,30) if ((e[dd.argmin()]-q[ix[dd.argmin()]])@right[ix[dd.argmin()]])<0 else hw[ix[dd.argmin()]]-off[ix[dd.argmin()]]+5.2
    if i in BL or (h>18.5 and h<22.6 and -1510<c[0]<-1370 and 660<c[1]<1125): lo=6.6
    if -1352<c[0]<-905 and 668<c[1]<1086 and h<14: lo=6.4
    if dm<lo-1.2 or any(cv2.pointPolygonTest(p.astype(np.float32).reshape(-1,1,2),(float(z[0]),float(z[1])),False)>=0 for z in q[::5]): skip.append((i,round(h),round(float(dm),1)));continue
    B.append([[int(round(v)) for v in b['p']],b['h'],5 if (i in BL or (-1590<c[0]<-1370 and 660<c[1]<1210)) else b['s'],b['c'],b['rc'],int(min(dm,999))])
    if dm<70:
        for k in sorted({int(z)//SEC for z in ix[dd<70]}): S[min(k,len(S)-1)].append(len(B)-1)
# ichida alohida qismlari bor tashqi kontur: 15 sm ichkariga suriladi va mayda bezaklari qismlardan olinadi
PG=[A(b[0]) for b in B];CN=[p.mean(0) for p in PG];AR=[abs(cv2.contourArea(p.astype(np.float32))) for p in PG];nn=0
for i,p in enumerate(PG):
    if AR[i]<150: continue
    inn=[j for j in range(len(PG)) if j!=i and AR[j]<AR[i]*.97 and np.hypot(*(CN[j]-CN[i]))<120 and cv2.pointPolygonTest(p.astype(np.float32).reshape(-1,1,2),(float(CN[j][0]),float(CN[j][1])),False)>0]
    if not inn: continue
    n=len(p);sg=1 if cv2.contourArea(p.astype(np.float32),True)<0 else -1;Q=[]
    for k in range(n):
        e1=p[k]-p[k-1];e2=p[(k+1)%n]-p[k];n1=np.array([-e1[1],e1[0]])/(np.hypot(*e1)+1e-9);n2=np.array([-e2[1],e2[0]])/(np.hypot(*e2)+1e-9);v=n1+n2;Q.append(p[k]+v/(max(.6,v@v/2))*.15*sg)
    Q=np.array(Q)
    if abs(cv2.contourArea(Q.astype(np.float32)))>AR[i]: Q=2*p-Q
    B[i][0]=[round(float(v)*10,1) for v in Q.ravel()];nn+=1
    if B[i][2]==5 and sum(AR[j] for j in inn)>AR[i]*.55: B[i][5]=999
print('ichki qismli kontur',nn)
print('bino',len(B),'tashlandi',skip)
def clip(p,R=330):
    keep=kd.query(p)[0]<R;i=0
    while i<len(p):
        if not keep[i]: i+=1;continue
        j=i
        while j+1<len(p) and keep[j+1]: j+=1
        a,b=max(0,i-1),min(len(p)-1,j+1)
        if b>a: yield p[a:b+1]
        i=j+1
inM=lambda c:cv2.pointPolygonTest(MALL,(float(c[0]),float(c[1])),False)>=0
R=[]
for r in D['roads']:
    p=A(r['p'])
    if kd.query(p)[0].min()>330 or all(inM(c) for c in p): continue
    for z in clip(p): R.append([r['t'],r['w'],[int(round(v*10)) for v in z.ravel()]])
G=[]
for k,src in ((0,D['greens']),(1,D['water']),(2,D['plazas'])):
    for a in src:
        p=A(a['p'])
        if len(p)<3 or kd.query(dens(p))[0].min()>330 or inM(p.mean(0)): continue
        G.append([k,[int(v) for v in a['p']],[[int(v) for v in h] for h in a.get('ho',[])]])
# daraxtlar: yo'l, bino va suvdan chetda; butun hudud
T=A(D['trees']);dd,ix=kd.query(T);T=T[dd<360];dd,ix=kd.query(T)
x0,z0=q.min(0)-450;x1,z1=q.max(0)+450;mk=np.zeros((int(z1-z0),int(x1-x0)),np.uint8);im=lambda p:np.round(p-[x0,z0]).astype(np.int32)
for b in D['buildings']:
    p=A(b['p'])
    if x0<p[0][0]<x1 and z0<p[0][1]<z1: cv2.fillPoly(mk,[im(p)],1);cv2.polylines(mk,[im(p)],True,1,5)
for r in R:
    if r[0]<4: cv2.polylines(mk,[im(A(r[2]))],False,1,max(1,int(r[1]/10+2)))
    else: cv2.polylines(mk,[im(A(r[2]))],False,1,3)
for a in G:
    if a[0]>0: cv2.fillPoly(mk,[im(A(a[1]))],1)
cv2.fillPoly(mk,[MALL.reshape(-1,2).astype(np.int32)-np.array([int(x0),int(z0)])],1)
for i in range(N): cv2.circle(mk,tuple(im(q[i]-right[i]*off[i]).tolist()),int(hw[i]+6.8),1,-1)
u=im(T);ok=mk[np.clip(u[:,1],0,mk.shape[0]-1),np.clip(u[:,0],0,mk.shape[1]-1)]==0;T=T[ok];dd=dd[ok];ro=np.argsort(dd+np.random.RandomState(2).rand(len(dd))*90);cell={};out=[]
for i in ro:
    c=(int(T[i][0]//6),int(T[i][1]//6))
    if c in cell: continue
    cell[c]=1;out.append(T[i])
    if len(out)>=2300: break
print('daraxt',len(out))
json.dump({'att':'© OpenStreetMap contributors (ODbL)','step':round(float(step),5),'loop':0,'mall':[int(m0),int(m1)],'route':[int(round(v*10)) for v in q.ravel()],'LR':[v for a in LR for v in a],'sec':sec,'X':cr,'B':B,'S':S,'R':R,'G':G,'W':[],'T':[int(round(v*10)) for v in np.array(out).ravel()],'bus':[],'metro':[]},open('/home/claude/runner/city.json','w'),separators=(',',':'),ensure_ascii=False)
import os;print(os.path.getsize('/home/claude/runner/city.json'),len(R),len(G))
for k,z in enumerate(sec): print(k*40,z,end=' ')
v=cv2.imread('/home/claude/t/plan.png');cv2.polylines(v,[((q-[-1650,520])*1.5).astype(np.int32)],True,(255,120,0),3)
for i in range(0,N,50): cv2.putText(v,str(int(i*step)),tuple(((q[i]-[-1650,520])*1.5).astype(int).tolist()),0,.5,(0,120,0),2)
cv2.imwrite('/home/claude/t/plan2.png',v[100:1420,150:1500])

print()
for n,x,z in (('summit',-738,789),('jw',-868,1082),('hilton',-1108,1162),('aloqa',-1299,1180),('sqb',-1298,1335),('kongress',-1086,1340),('nest',-841,1380),('park',-1130,650),('pim',-849,680),('fav',-1487,845)):
    d=np.hypot(q[:,0]-x,q[:,1]-z);print(n,[ (int(i*step),int(d[i])) for i in range(1,N-1) if d[i]<=d[i-1] and d[i]<d[i+1] and d[i]<170])
for i in range(1,N):
    if W[li[i]][3]!=W[li[i-1]][3]: print(int(i*step),W[li[i]][3])

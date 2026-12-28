# Nest One oynalari atlasi: 8 xil oraliq (har biri 3 m), 4 qavat (har biri 3.9 m). Naqsh suratdagi bir qavatdan o'lchangan.
import re
exec(open('/home/claude/dl/fasad.py').read().split('def arch(')[0])
KICH['nestS']=.8
FL=3.9
f=F(24,4*FL,2496,1624,'#8c959e',41)
def oy(x,y,w,h,col='#a3aebb',c=.22,vr=.20): f.glass(x,y,w,h,col,vr=vr,curt=c,tilt=.03)
def chiz(x,y,h,w=.06,col='#c9ced2',z=3): f.rect(x-w/2,y,w,h,col,z)
def qav(t): return t*3.0
for j in range(4):
    y=j*FL
    # 0: jigarrang shaft, uch tavaqa; 7: xuddi shu, qavat orasi ochroq
    for t,sp in((0,'#2d3238'),(7,'#5b636c')):
        x=qav(t);w=[.92,1.08,1.0];a=x
        f.rect(x,y-.02,3,.72,sp,-3);f.rect(x,y+FL-.02,3,.04,sp,-3)
        for i,q in enumerate(w): oy(a+.04,y+.70,q-.08,FL-.70,['#98a4b3','#8d99a8','#9fa9b7'][(i+j)%3]);a+=q
        a=x
        for q in w: chiz(a,y+.7,FL-.7,.07,'#7d8389',2);a+=q
        chiz(x+3,y+.7,FL-.7,.07,'#7d8389',2);f.rect(x,y+.68,3,.05,'#8b9197',3);f.rect(x,y+1.32,3,.035,'#6e757c',2);f.rect(x,y+.32,3,.02,'#1c2025',-4)
    # 1: ikki tavaqa (jigarrang sharqiy yuz)
    x=qav(1);f.rect(x,y,3,.72,'#23282e',-3);oy(x+.05,y+.72,1.82,FL-.72,'#8794a4');oy(x+1.95,y+.72,1.0,FL-.72,'#59646f',c=.05);chiz(x+1.91,y+.72,FL-.72,.09,'#5c636a',2);f.rect(x,y+.70,3,.05,'#7b8188',3)
    # 2,3,4: oq shaft - tik tor chiziqlar: och oyna, to'q tirqish, oq reyka
    P={2:((.10,'w'),(.62,'g'),(.34,'d'),(.12,'w'),(.86,'g'),(.38,'d'),(.12,'w'),(.46,'g')),3:((.40,'d'),(.10,'w'),(.74,'g'),(.10,'w'),(.30,'d'),(.96,'g'),(.40,'d')),4:((.08,'w'),(1.02,'g'),(.10,'w'),(.40,'d'),(.78,'g'),(.12,'w'),(.50,'d'))}
    for t,L in P.items():
        a=qav(t);s=3/sum(q for q,_ in L)
        for k,(q,kind) in enumerate(L):
            q*=s
            if kind=='g':
                n=2 if q>.8 else 1
                for i in range(n): oy(a+i*q/n+.02,y+.55,q/n-.04,FL-.55,['#a4aebb','#98a4b1','#adb6c1'][(k+j+i)%3],vr=.24)
                f.rect(a,y-.30,q,.85,'#3a4047' if (k+j+t)%3 else '#4c535b',-3);f.rect(a,y+FL-.30,q,.32,'#3a4047' if (k+j+1+t)%3 else '#4c535b',-3);f.rect(a,y+.53,q,.045,'#a9b0b6',2)
            elif kind=='d': f.glass(a+.02,y,q-.04,FL,'#262d35',vr=.12,curt=0,room=0,z=-9);f.shadow(a,y,.05,FL,.6)
            else: f.rect(a,y,q,FL,'#c4c9cd',6);f.shadow(a+q,y,.05,FL,.6)
            a+=q
    # 5: balkon ichi - eshik, oyna, devor
    x=qav(5);f.rect(x,y,3,FL,'#6d7174',-2);f.rect(x,y,3,.14,'#4a4e52',0);oy(x+.18,y+.14,1.02,2.5,'#59646e',c=.35);oy(x+1.28,y+.14,1.02,2.5,'#525d67',c=.35);f.rect(x+1.2,y+.14,.08,2.5,'#c8ccce',2);f.rect(x+.12,y+2.62,2.24,.08,'#c8ccce',2);f.rect(x+.10,y+.14,.08,2.5,'#c8ccce',2);f.rect(x+2.30,y+.14,.08,2.5,'#c8ccce',2);f.shadow(x,y+2.6,3,1.3,.45);f.shadow(x,y+1.9,3,.7,.75)
    # 6: texnik qavat - panjara
    x=qav(6);f.rect(x,y,3,FL,'#3a3631',-6)
    for k in range(26): f.rect(x,y+k*.15,3,.085,'#6d6459',4);f.shadow(x,y+k*.15-.02,3,.03,.6)
f.save('nestO',gm=.45,dirt=.04)
# Ofis minorasi: 2 m li modul, qavatda baland oyna + och belbog', har uchinchi modulda tik to'q tirqish (suratda bir chiziqda)
f=F(12,14.4,1536,1843,'#6c7884',27)
for j in range(4):
    y=j*3.6
    for i in range(6):
        x=i*2.0;f.glass(x+.025,y+.80,1.95,2.76,['#94a1ae','#8f9caa','#99a5b1'][(i*5+j*3)%3],vr=.10,curt=.05,room=.3,tilt=.018);f.glass(x+.025,y+.04,1.95,.70,'#9caab6',vr=.05,curt=0,room=0,tilt=.012)
    for i in(2,5): f.rect(i*2.0+1.50,y+.80,.42,2.76,'#1d232a',-9);f.rect(i*2.0+1.46,y+.80,.045,2.76,'#6b7783',2,.4)
    f.rect(0,y-.05,12,.11,'#3b4650',2,.4);f.rect(0,y+.735,12,.09,'#3b4650',2,.4)
for i in range(7): f.rect(i*2.0-.045,0,.09,14.4,'#3b4650',3,.4)
f.save('nestS',gm=.62)

# G'arbiy turar joy minorasi: tik oq, kulrang va qora bo'laklar mozaikasi, tor oynalar
f=F(9.6,12.4,1280,1653,'#c9cccd',30);RR=np.random.RandomState(8)
for j in range(4):
    y=j*3.1;x=0
    while x<9.55:
        w=[.4,.6,.8,1.1][RR.randint(4)];w=min(w,9.6-x);k=RR.rand()
        if k<.42: f.glass(x+.03,y+.5,w-.06,2.45,['#6b7682','#7b8793','#59646f'][RR.randint(3)],vr=.2,curt=.3);f.rect(x,y,w,.5,'#3b4249',-2);f.rect(x,y+.48,w,.04,'#b9bec1',2)
        elif k<.62: f.rect(x,y,w,3.1,'#2c3238',-2)
        elif k<.78: f.rect(x,y,w,3.1,'#8d949a',1)
        else: f.rect(x,y,w,3.1,'#d3d6d7',2)
        f.rect(x-.015,y,.03,3.1,'#9ba1a5',2);x+=w
    f.rect(0,y-.07,9.6,.16,'#d6d8d9',4);f.shadow(0,y+2.86,9.6,.17,.65)
f.save('turarOq',gm=.4)
# Hilton (40-surat): silliq moviy shisha, 1.5 x 1.2 m nozik to'r; ba'zi tavaqa bir oz ochroq
f=F(12,14.4,1536,1843,'#1b2a3a',14);RR=np.random.RandomState(3)
for j in range(12):
    for i in range(8): f.glass(i*1.5+.025,j*1.2+.022,1.45,1.156,'#7199bd' if RR.rand()<.035 else ['#5f8ab2','#5a84ac','#648fb6'][(j*2+i)%3],vr=.09,curt=.05,room=.25,tilt=.014)
    f.rect(0,j*1.2-.022,12,.044 if j%3 else .07,'#25384b',1,.4)
for i in range(8): f.rect(i*1.5-.025,0,.05,14.4,'#25384b',1,.4)
f.save('hiltonG',gm=.74)

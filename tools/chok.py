import sys;sys.path.insert(0,'/home/claude/bake')
from cam4 import *
p=np.load('/home/claude/bake/cam4.npy');a0,b0,n=23.6,17,4.4
zs=lambda x:b0*max(0,1-abs(x/a0)**n)**(1/n)
xs=np.linspace(-23,23,461);ys=np.linspace(8,92,337)
G=np.array([H(x,y,-(zs(x)+.5)) for x in xs for y in ys]);q=proj(p,G).reshape(len(xs),len(ys),2)
def inv(u,v): d=((q-[u,v])**2).sum(2);i,j=np.unravel_index(d.argmin(),d.shape);return round(xs[i],1),round(ys[j],1),round(d.min()**.5,1)
print('chap',[inv(*t) for t in((264,560),(274,600),(280,650),(276,700),(262,760),(248,820),(235,880),(229,920))])
print('ong',[inv(*t) for t in((334,575),(328,630),(318,690),(312,740),(308,790),(310,840),(325,880),(350,915))])
print('sign',inv(278,554),inv(322,554),'top',inv(300,541),inv(264,585),inv(334,585))
# Aloqa shimoliy yuzidagi nuqtalar
def inv2(F,z,u,v):
    X=np.linspace(-45,45,361);Y=np.linspace(0,150,601);g=proj(p,np.array([F(x,y,z) for x in X for y in Y])).reshape(361,601,2);d=((g-[u,v])**2).sum(2);i,j=np.unravel_index(d.argmin(),d.shape);return round(X[i],1),round(Y[j],1),round(d.min()**.5,1)
for n_,z,u,v in(('glassL',-21,945,490),('glassR',-21,1020,490),('lamR',-21,1127,500),('lamRbot',-21,1146,880),('signL',-21,1052,508),('signR',-21,1122,514),('plateY',-22,1100,546),('plateR',-24,1158,546),('band1',-21,1080,645),('band2',-21,1080,828),('podTop',-26,1100,892),('podL',-26,872,875),('boxL',-10,1040,440),('boxR',-10,1087,440),('boxLback',-10,988,455),('darkL',-20,880,490),('darkR',-20,938,478)): print(n_,inv2(A,z,u,v))
for n_,z,u,v in(('L',-21,818,540),('signC',-21,853,543),('glassslabL',-20,769,552),('glassslabR',-20,791,548),('split',-21,840,715),('bot',-21,840,820),('Rtop',-21,878,528)): print('BoMI',n_,inv2(B,z,u,v))

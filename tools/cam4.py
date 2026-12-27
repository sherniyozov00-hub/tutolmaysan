import numpy as np,json,sys
sys.path.insert(0,'/home/claude/bake')
from scipy.optimize import least_squares
def proj(p,X):
    cx,cy,cz,ya,pi,ro,f=p;d=np.asarray(X,float)-[cx,cy,cz];c,s=np.cos(ya),np.sin(ya)
    fw=d[:,2]*c+d[:,0]*s;rt=-d[:,0]*c+d[:,2]*s;uy=d[:,1];c2,s2=np.cos(pi),np.sin(pi);z=fw*c2+uy*s2;y=uy*c2-fw*s2;c3,s3=np.cos(ro),np.sin(ro);a,b=rt*c3-y*s3,rt*s3+y*c3;return np.c_[640+f*a/z,480-f*b/z]
def L(cx,cz,ry,x,y,z): c,s=np.cos(ry),np.sin(ry);return (cx+x*c+z*s,y,cz-x*s+z*c)
H=lambda x,y,z:L(-1081,1164,-.085,x,y,z);S=lambda x,y,z:L(-1298,1335,-.085,x,y,z);A=lambda x,y,z:L(-1299,1180,-.085,x,y,z);B=lambda x,y,z:L(-1377,1341,-.085,x,y,z)
C=[(H(-4.7,89.3,-18),300,554),(H(24.3,80,0),155,600),(H(-24.3,80,0),392,600),(H(-24.3,20,0),390,900),(H(24,20,0),156,880),(S(0,158,-20.8),705,458),(S(15,158,-20.5),652,454),(S(-15,158,-20.5),754,460),(S(20.5,158,-15),641,456),(S(20.5,158,15),594,470),(S(0,100,-20.8),709,635),(S(0,51,-20.8),713,780),(A(-5,143,0),1063,440)]
P=np.array([c[0] for c in C]);U=np.array([c[1:] for c in C],float)
if __name__=='__main__':
    best=None
    for cx,cz in((-850,700),(-900,600),(-760,680),(-950,750),(-1000,650)):
        for ya in(-.4,-.6,-.8):
            r=least_squares(lambda p:np.clip(np.nan_to_num((proj(p,P)-U).ravel()),-900,900),[cx,25,cz,ya,.05,0,1100],loss='soft_l1',f_scale=6,x_scale=[30,10,30,.2,.1,.05,200])
            if best is None or r.cost<best.cost: best=r
    p=best.x;print(p.round(3),best.cost)
    for c,e in zip(C,(proj(p,P)-U).round(0)): print(c[1:],e)
    np.save('/home/claude/bake/cam4.npy',p)
    for n,X in {'A sign model':A(14,119.6,-21.7),'A sign mirror':A(-14,119.6,-21.7),'A E top':A(27,124,-21),'A W top':A(-27,124,-21),'Bomi sign':B(14,140,-21),'Bomi sign mir':B(-14,140,-21),'B e':B(28,132,-21),'B w':B(-28,132,-21)}.items(): print(n,proj(p,[X]).round(0))

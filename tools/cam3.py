import numpy as np
from scipy.optimize import least_squares
C=[('SumCrownTopNW',26,114,-151,337,72),('SumCrownBotNW',26,102,-151,332,142),('SumCrownTopNE',78,114,-151,135,165),('SumTopSW',26,114,-137.5,396,108),('Sum2TopN',21,100,-127.5,441,178),('Sum2TopS',21,100,-114,489,209),
('MallTopE',-15,20,-129.4,589,682),('MallTopW',-77.4,20,-129.4,1110,711),('LedBotE',-18.4,5.3,-129.8,626,850),('LedTopW',-73.6,11.7,-129.8,1134,806),('LedBotW',-73.6,5.3,-129.8,1140,890),('JWtopE',-20,128,154,1002,433),('JWtopW',-70,128,154,1159,408),('JWcrE',-20,113,154,1005,468),('ResE',74,115,156,808,497),('ResW',22,115,156,922,480)]
P=np.array([c[1:4] for c in C],float);U=np.array([c[4:] for c in C],float)
def proj(p,X):
    cx,cy,cz,ya,pi,ro,f=p;d=X-[cx,cy,cz];c,s=np.cos(ya),np.sin(ya)
    # +z ga qaraydi, chapda +x
    fw=d[:,2]*c+d[:,0]*s;rt=-d[:,0]*c+d[:,2]*s;uy=d[:,1];c2,s2=np.cos(pi),np.sin(pi);z=fw*c2+uy*s2;y=uy*c2-fw*s2;c3,s3=np.cos(ro),np.sin(ro);a,b=rt*c3-y*s3,rt*s3+y*c3;return np.c_[640+f*a/z,480-f*b/z]
best=None
for cx in(-60,-20,20,60):
  for cz in(-200,-240,-300):
    for ya in(-.4,0,.4):
      r=least_squares(lambda p:np.clip(np.nan_to_num((proj(p,P)-U).ravel()),-900,900),[cx,25,cz,ya,.05,0,900],loss='soft_l1',f_scale=10,x_scale=[30,10,30,.2,.1,.05,200])
      if best is None or r.cost<best.cost: best=r
p=best.x;print(p.round(3),best.cost)
for c,e in zip(C,(proj(p,P)-U).round(0)): print(c[0],e)
np.save('/home/claude/bake/cam3.npy',p)

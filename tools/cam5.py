import sys;sys.path.insert(0,'/home/claude/bake')
from cam4 import proj,L,A,H,B,S
import numpy as np
from scipy.optimize import least_squares
CX,CZ,RY=[float(v) for v in open('/home/claude/bake/mall.txt').read().split()]
M=lambda x,y,z:L(CX,CZ,RY,x,y,z)
HW,HH=640,426.5
def pr(p,X): return proj(p,X)-[0,480-426.5]
C=[((-841,262,1378),462,82),((-841,296,1378),458,34),(M(48,115,170),853,226),(M(-45,128,169),960,210),(A(-13,140,-5),1130,284),(M(-45,14,169),960,447),(M(48,14,170),853,447),((-821,248,1370),515,100),((-841,14,1378),458,440)]
P=np.array([c[0] for c in C],float);U=np.array([c[1:] for c in C],float)
best=None
for cx,cz in((-300,700),(-200,900),(-400,500),(-100,600),(-600,300),(-800,200),(-1200,300)):
    a=np.arctan2(-870-cx,1150-cz)
    for f in(1500,2500):
        r=least_squares(lambda p:np.clip(np.nan_to_num((pr(p,P)-U).ravel()),-900,900),[cx,30,cz,a,.05,0,f],loss='soft_l1',f_scale=6,x_scale=[60,10,60,.2,.1,.05,300])
        if best is None or r.cost<best.cost: best=r
p=best.x;print(p.round(3),best.cost)
for c,e in zip(C,(pr(p,P)-U).round(0)): print(c[1:],e)
np.save('/home/claude/bake/cam5.npy',p)

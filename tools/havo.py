from sol import *
import sys
p=np.load('/home/claude/bake/cam.npy');c=[p[0],p[1],p[2],np.pi-p[3],-p[4],p[5],p[6]]
solish(c,1280,853,None,'x.png',s=1300,local=False,dpr=2);Image.open('z0.png').convert('RGB').save('c_havo.png')

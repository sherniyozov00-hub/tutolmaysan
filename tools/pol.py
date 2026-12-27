# City Mall poli: milliy girih naqshli marmar. polgul (12x12 m), polhosh (hoshiya 1.2 x 2.4 m), polmed (medalyon)
import cairocffi as cairo, numpy as np, cv2, math
O='/home/claude/runner/t/'
def rgb(h): return [int(h[i:i+2],16)/255 for i in(1,3,5)]
def noise(n,cells,seed,per=.55):
    r=np.random.RandomState(seed);o=np.zeros((n,n),np.float32);a=1
    for c in cells:
        g=np.pad(r.rand(c,c).astype(np.float32),2,mode='wrap');g=cv2.resize(g,None,fx=n/c,fy=n/c,interpolation=cv2.INTER_CUBIC);k=int(2*n/c);o+=a*g[k:k+n,k:k+n];a*=per
    return (o-o.min())/(o.max()-o.min())
def tomir(n,seed,k=3.2): # marmar tomirlari
    a=noise(n,(4,8,16,32,64),seed);b=noise(n,(8,16,32,64,128),seed+1);v=np.abs(a-.5+.18*(b-.5));return np.clip(1-v*n/ (n/60)*k/3,0,1)**2
class S:
    def __init__(s,w,h,mw): s.w,s.h=w,h;s.sf=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h);s.c=cairo.Context(s.sf);s.c.scale(w/mw,w/mw);s.c.set_antialias(cairo.ANTIALIAS_BEST)
    def poly(s,p,col,lw=0,close=True):
        c=s.c;c.move_to(*p[0]);[c.line_to(*q) for q in p[1:]];
        if close: c.close_path()
        c.set_source_rgb(*rgb(col))
        if lw: c.set_line_width(lw);c.set_line_join(cairo.LINE_JOIN_MITER);c.stroke()
        else: c.fill()
    def circ(s,x,y,r,col,lw=0):
        c=s.c;c.arc(x,y,r,0,7);c.set_source_rgb(*rgb(col))
        if lw: c.set_line_width(lw);c.stroke()
        else: c.fill()
    def arr(s): return np.frombuffer(s.sf.get_data(),np.uint8).reshape(s.h,s.w,4)[...,:3].astype(np.float32).copy()
def star(x,y,r,n,k,rot=0): return [(x+math.cos(rot+i*math.pi/n)*(r if i%2==0 else r*k),y+math.sin(rot+i*math.pi/n)*(r if i%2==0 else r*k)) for i in range(2*n)]
def reg(x,y,r,n,rot=0): return [(x+math.cos(rot+i*2*math.pi/n)*r,y+math.sin(rot+i*2*math.pi/n)*r) for i in range(n)]
KR='#d8c3a0';KR2='#cdb48c';JG='#5b3d28';JG2='#7a563a';TL='#2f6f78';TL2='#1f4d58';TR='#a5512f';OL='#c79a4e';OQ='#efe3cc'
def rosetta(s,x,y,R,n=16,full=True):
    # ko'p qatlamli yulduz: hoshiya, gulbarglar, ichki yulduzlar
    s.circ(x,y,R,JG);s.circ(x,y,R*.965,OL);s.circ(x,y,R*.95,OQ);s.circ(x,y,R*.80,JG);s.circ(x,y,R*.785,TL2)
    for i in range(n*2): a=i*math.pi/n;s.poly(star(x+math.cos(a)*R*.875,y+math.sin(a)*R*.875,R*.058,4,.62,a),[TR,TL][i%2]);
    for i in range(n):
        a=i*2*math.pi/n;d=math.pi/n
        p=lambda r,t:(x+math.cos(a+t)*r,y+math.sin(a+t)*r)
        s.poly([p(R*.775,0),p(R*.70,d*.62),p(R*.50,d*.62),p(R*.40,0),p(R*.50,-d*.62),p(R*.70,-d*.62)],[OQ,KR][i%2]);s.poly([p(R*.735,0),p(R*.68,d*.40),p(R*.51,d*.40),p(R*.44,0),p(R*.51,-d*.40),p(R*.68,-d*.40)],[TR,TL][i%2]);s.poly([p(R*.69,0),p(R*.60,d*.2),p(R*.50,0),p(R*.60,-d*.2)],OL)
        s.poly([p(R*.775,d),p(R*.71,d*.72),p(R*.71,d*1.28)],OL)
    s.circ(x,y,R*.40,OL);s.poly(star(x,y,R*.395,n//2,.76),JG);s.poly(star(x,y,R*.36,n//2,.76),OQ);s.poly(star(x,y,R*.29,n//2,.70,math.pi/n*2),TL);s.poly(star(x,y,R*.25,n//2,.70,math.pi/n*2),TL2);s.poly(star(x,y,R*.16,n//2,.60),OL);s.poly(star(x,y,R*.12,n//2,.60),OQ);s.circ(x,y,R*.045,TR)
def tosh(A,n,seed,mask=None): # tosh qiyofasi: bo'lakma-bo'lak tus, tomir, mayda dona
    v=noise(n,(3,6,12,24,48),seed);t=tomir(n,seed+3);g=noise(n,(256,512),seed+7)
    A=A*(1+(v-.5)*.16+(g-.5)*.07)[...,None];A=A*(1-t[...,None]*.10)+np.array([200,222,236])*t[...,None]*.07;return A
def out(A,name,q=90): cv2.imwrite(O+name+'.webp',np.clip(A,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]);print(name,A.shape)
N=2048;s=S(N,N,12.)
c=s.c;c.set_source_rgb(*rgb(KR));c.paint()
r=np.random.RandomState(4)
for i in range(10):
    for j in range(10):
        h=np.array(rgb([KR,KR2,'#dfcdae','#d2bb95'][r.randint(4)]))*(1+(r.rand()-.5)*.05);c.rectangle(i*1.2,j*1.2,1.2,1.2);c.set_source_rgb(*np.clip(h,0,1));c.fill()
c.set_line_width(.008);c.set_source_rgb(*rgb('#a98f6a'))
for i in range(11): c.move_to(i*1.2,0);c.line_to(i*1.2,12);c.move_to(0,i*1.2);c.line_to(12,i*1.2)
c.stroke()
# romb tasmalar: jigarrang ichida tilla chiziq
def tasma(p,q,w):
    for lw,col in((w,JG),(w*.72,JG2),(w*.16,OL)): s.poly([p,q],col,lw,False)
for k in range(-2,4):
    tasma((k*6-6,-6),(k*6+18,18),.42);tasma((k*6+18,-6),(k*6-6,18),.42)
# tugunlarda 8 qirrali yulduz (6 m to'r, shaxmat tartibida)
for x,y in [(0,0),(12,0),(0,12),(12,12),(6,6),(0,6),(12,6),(6,0),(6,12),(3,3),(9,3),(3,9),(9,9)]:
    big=(x%6==0 and y%6==0)
    if not big: 
        s.poly(star(x,y,.62,8,.77,math.pi/8),JG);s.poly(star(x,y,.54,8,.77,math.pi/8),OL);s.poly(star(x,y,.50,8,.77,math.pi/8),TL);s.poly(star(x,y,.30,8,.70,math.pi/8),OQ);s.poly(star(x,y,.16,8,.6,math.pi/8),TR);continue
    s.poly(reg(x,y,1.18,8,math.pi/8),JG);s.poly(reg(x,y,1.10,8,math.pi/8),OQ);s.poly(star(x,y,1.02,8,.77),JG);s.poly(star(x,y,.95,8,.77),TR);s.poly(star(x,y,.72,8,.77,math.pi/8),OL);s.poly(star(x,y,.67,8,.77,math.pi/8),TL2);s.poly(star(x,y,.42,8,.66),OQ);s.poly(star(x,y,.24,8,.6),OL)
    for i in range(8): a=i*math.pi/4+math.pi/8;s.circ(x+math.cos(a)*.93,y+math.sin(a)*.93,.045,OL)
# romblar o'rtasida ingichka ramka
for x,y in [(3,0),(9,0),(3,12),(9,12),(0,3),(0,9),(12,3),(12,9),(6,3),(6,9),(3,6),(9,6)]:
    s.poly(reg(x,y,1.62,4),JG2,.05);s.poly(reg(x,y,1.42,4),OL,.022);s.poly(star(x,y,.42,4,.42,math.pi/4),JG2);s.poly(star(x,y,.33,4,.42,math.pi/4),TR)
out(tosh(s.arr(),N,21),'polgul',91)
# hoshiya: 1.2 m eni (u), 2.4 m bo'yi (v)
s=S(512,1024,1.2);c=s.c;c.set_source_rgb(*rgb(JG));c.paint()
for x in(.06,1.14): s.poly([(x,-1),(x,4)],OL,.03,False)
c.rectangle(.12,0,.96,2.4);c.set_source_rgb(*rgb('#3d2a1d'));c.fill()
for k in range(-1,4):
    y=k*.8
    s.poly([(.12,y),(.6,y-.4),(1.08,y),(.6,y+.4)],OQ);s.poly([(.17,y),(.6,y-.355),(1.03,y),(.6,y+.355)],TL2);s.poly(star(.6,y,.30,8,.77),OL);s.poly(star(.6,y,.27,8,.77),OQ);s.poly(star(.6,y,.17,8,.72,math.pi/8),TR);s.poly(star(.6,y,.08,8,.6),OL)
    for q in(.12,1.08): s.poly([(q,y+.12),(q+(.26 if q<.6 else -.26),y+.4),(q,y+.68)],TR);s.poly([(q,y+.2),(q+(.17 if q<.6 else -.17),y+.4),(q,y+.60)],OL)
A=s.arr();v=np.tile(noise(512,(4,9,20,60),51),(2,1));A=A*(1+(v-.5)*.16)[...,None];out(A,'polhosh',90)
s=S(1536,1536,2.);s.c.set_source_rgb(*rgb(JG));s.c.paint();rosetta(s,1,1,.995,16);out(tosh(s.arr(),1536,61),'polmed',90)

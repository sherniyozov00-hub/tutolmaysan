import numpy as np,cairocffi as cairo,math,cv2
from scipy.spatial import cKDTree
O='/home/claude/runner/t/';R=np.random.RandomState(5)
def noise(n,f,oct=5,s=0,per=.5):
    r=np.random.RandomState(s);o=np.zeros((n,n),np.float32);a=1;t=0
    for k in range(oct):
        q=min(n,f*2**k);g=r.rand(q,q).astype(np.float32);g=np.pad(g,2,mode='wrap');z=n/q
        m=cv2.resize(g,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);p=int(round(2*z));o+=a*m[p:p+n,p:p+n];t+=a;a*=per
    return o/t
def nrm(h,k):
    dx=np.roll(h,-1,1)-np.roll(h,1,1);dy=np.roll(h,-1,0)-np.roll(h,1,0);v=np.dstack([-dx*k,dy*k,np.ones_like(h)]);v/=np.linalg.norm(v,axis=2,keepdims=True);return v*.5+.5
def save(n,a,q=86): cv2.imwrite(O+n+'.webp',(np.clip(a,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def C(h): return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
def voro(n,cnt,s):
    r=np.random.RandomState(s);p=r.rand(cnt,2)*n;P=np.concatenate([p+[i*n,j*n] for i in(-1,0,1) for j in(-1,0,1)]);y,x=np.mgrid[0:n,0:n];d,i=cKDTree(P).query(np.stack([x.ravel(),y.ravel()],1),k=2,workers=-1);return (i[:,0]%cnt).reshape(n,n),d[:,0].reshape(n,n).astype(np.float32),d[:,1].reshape(n,n).astype(np.float32)
n=1024
# asfalt: 3.9 m
i,d1,d2=voro(n,42000,1);r=np.random.RandomState(2);tone=r.rand(42000)**2.2;e=np.clip((d2-d1)/2.2,0,1)
st=tone[i]*e;big=noise(n,3,4,3);mid=noise(n,24,4,4)
v=.235+.20*st+.07*(mid-.5)+.10*(big-.5);warm=r.rand(42000)[i]-.5
a=np.dstack([v*(1.02+.05*warm),v,v*(.975-.05*warm)]);h=e*.6+tone[i]*.5+mid*1.2
cr=np.zeros((n,n),np.float32)
for q in range(5):
    x,y=R.rand(2)*n;an=R.rand()*6.28
    for k in range(260):
        an+=R.randn()*.28;nx,ny=x+math.cos(an)*3.4,y+math.sin(an)*3.4
        for ox in(-n,0,n):
            for oy in(-n,0,n): cv2.line(cr,(int(x+ox),int(y+oy)),(int(nx+ox),int(ny+oy)),1,1 if k%3 else 2,cv2.LINE_AA)
        x,y=nx%n,ny%n
a*=(1-.55*cr[...,None]);h-=cr*1.6
save('asph',a);save('asph_n',nrm(h,1.15),80)
# bruschatka: 2.4 m, har g'isht alohida tusda
def pavers(nx,ny,cols,gap,seed,sand,herr=False,off=True,speck=.12):
    r=np.random.RandomState(seed);img=np.zeros((n,n,3),np.float32)+C(sand);H=np.zeros((n,n),np.float32);w=n/nx;hh=n/ny;y,x=np.mgrid[0:n,0:n].astype(np.float32);wx=x+(noise(n,40,3,seed+1)-.5)*3;wy=y+(noise(n,40,3,seed+2)-.5)*3
    row=np.floor(wy/hh).astype(int);xs=(wx+(row%2)*(w/2 if off else 0));col=np.floor(xs/w).astype(int);u=xs-col*w;v=wy-row*hh;m=np.minimum(np.minimum(u,w-u),np.minimum(v,hh-v));k=np.clip((m-gap)/2.2,0,1)
    row%=ny;col%=nx;ci=r.randint(0,len(cols),(ny,nx));T=r.normal(0,.055,(ny,nx));tilt=r.normal(0,.010,(ny,nx,2));P=np.array([C(c) for c in cols])
    g=noise(n,200,3,seed+3)-.5;dirt=noise(n,5,5,seed+4)
    b=P[ci[row,col]]*(1+T[row,col]+g*speck*3+(dirt-.5)*.42)[...,None];b=b*(.82+.18*np.clip((m-gap)/9,0,1))[...,None]
    img=img*(.6+.5*noise(n,120,3,seed+5))[...,None];img=img*(1-k[...,None])+b*k[...,None]
    H=np.clip((m-gap)/5,0,1)**.6*5+g*2.2+tilt[row,col,0]*u*3+tilt[row,col,1]*v*3+r.normal(0,.6,(ny,nx))[row,col];return img,nrm(H,.55)
a,h=pavers(10,20,['#a39c92','#9a9389','#aba49a','#8f8a83','#a5958a'],1.6,20,'#8b8173');save('brus',a);save('brus_n',h,80)
a,h=pavers(10,20,['#8d5b4a','#96634f','#83523f','#a06e58','#8a6a5c','#a39c92'],1.6,30,'#8f8272');save('brusq',a);save('brusq_n',h,80)
a,h=pavers(4,8,['#b9b5ae','#b1ada7','#c0bbb3','#aaa7a2'],1.2,40,'#8c867d',speck=.22);save('gran',a);save('gran_n',h,78)
a,h=pavers(8,32,['#c4a77d','#b99a70','#cdb189','#b28f66','#c0a181'],1.8,50,'#b5a78f');save('gisht',a);save('gisht_n',h,78)
# zal poli
a,_=pavers(4,4,['#cfc6b8','#cbc1b2','#d3cabd'],.9,60,'#a79e90',off=False,speck=.03)
ve=np.abs(noise(n,4,6,61,.6)-.5);a*=(1-.13*np.exp(-ve*60))[...,None];save('zal',a)
# suvoq devor
v=noise(n,4,6,70);f=noise(n,150,3,71);a=np.dstack([np.ones((n,n))]*3)*(.86+.16*(v-.5)+.08*(f-.5))[...,None];st=noise(n,9,4,72);y=np.linspace(0,1,n)[:,None];save('suvoq',a);save('suvoq_n',nrm(f*3+v*4,.5),76)
# maysa
i,d1,d2=voro(n,9000,80);base=noise(n,6,5,81);a=np.zeros((n,n,3),np.float32);a[:]=C('#3c4a22');G=[C(c) for c in('#5d7432','#6d8440','#4c632a','#7f8f4d','#8b8a52')]
im=(a*255).astype(np.uint8).copy()
for q in range(46000):
    x,yq=R.rand(2)*n;L=6+R.rand()*15;an=-1.57+R.randn()*.75;c=G[R.randint(5)]*(.75+.5*R.rand());p2=(int(x+math.cos(an)*L),int(yq+math.sin(an)*L));cv2.line(im,(int(x),int(yq)),p2,tuple(float(z*255) for z in c),1,cv2.LINE_AA)
a=im/255.*(.72+.6*base)[...,None];save('mays',a)
print('ok')
# ---- fasadlar ----
H=lambda h:[int(h[i:i+2],16)/255 for i in(1,3,5)]
def finish(s,seed,dirt=.2,grain=.03):
    w,h=s.get_width(),s.get_height();a=np.frombuffer(s.get_data(),np.uint8).reshape(h,s.get_stride()//4,4)[:,:w,2::-1].astype(np.float32)/255
    N=noise(1024,5,6,seed);N=cv2.resize(N,(w,h));g=np.random.RandomState(seed).randn(h,w)*grain;st=cv2.resize(noise(1024,64,3,seed+9),(w,h));st=cv2.blur(st,(1,81));return a*(1+(N-.5)*dirt*2+g+(st-.5)*dirt)[...,None]
def rect(c,x,y,w,h,col,al=1): c.set_source_rgba(*(H(col) if isinstance(col,str) else col),al);c.rectangle(x,y,w,h);c.fill()
def grad(c,x,y,w,h,c0,c1,sl=.25):
    p=cairo.LinearGradient(x,y,x+w*sl,y+h);p.add_color_stop_rgb(0,*c0);p.add_color_stop_rgb(1,*c1);c.set_source(p);c.rectangle(x,y,w,h);c.fill()
def window(c,m,x,y,w,h,r,frame='#e6e3dc',sash=2):
    rect(c,x-5,y-5,w+10,h+14,'#00000a',.18);grad(c,x,y,w,h,[.33+r.rand()*.12,.40+r.rand()*.1,.47+r.rand()*.1],[.07,.09,.11])
    k=r.rand()
    if k<.62: # parda
        cc=[['#d9d2c2','#c9b79a','#b9c2c4','#d8c9b8','#9fae9a'][r.randint(5)],r.rand()*.35+.35];cw=w*(.18+r.rand()*.3)
        for sx in((x,1),(x+w-cw,1)):
            for q in range(int(cw/6)): rect(c,sx[0]+q*6,y,6,h,cc[0],cc[1]*(.7+.3*math.sin(q*1.9)))
    if r.rand()<.3: rect(c,x,y,w,h*(.2+r.rand()*.4),'#ddd8cc',.5)
    p=cairo.LinearGradient(x,y,x+w,y+h);p.add_color_stop_rgba(0,.75,.85,.95,.30);p.add_color_stop_rgba(.45,.75,.85,.95,.05);p.add_color_stop_rgba(1,0,0,0,0);c.set_source(p);c.rectangle(x,y,w,h);c.fill()
    c.set_source_rgb(*H(frame));c.set_line_width(6);c.rectangle(x,y,w,h);c.stroke()
    for i in range(1,sash): rect(c,x+w*i/sash-2.5,y,5,h,frame)
    rect(c,x+w/sash,y+h*.28,w/sash,4,frame);rect(c,x-8,y+h+3,w+16,7,'#b8b2a6');rect(c,x-8,y+h+10,w+16,5,'#000000',.25)
    if r.rand()<.42: # yorug' deraza
        q=.75+.25*r.rand();rect(m,x,y,w,h,[q,q*.74,q*.42]); rect(m,x+w/sash-2,y,4,h,'#000000')
def ac(c,x,y,r):
    rect(c,x+3,y+6,54,36,'#000000',.28);rect(c,x,y,54,36,'#dcdad3');c.set_source_rgb(.35,.36,.36);c.arc(x+20,y+18,13,0,7);c.fill();c.set_line_width(1.2);c.set_source_rgb(.7,.7,.69)
    for k in range(4): c.arc(x+20,y+18,3+k*3,0,7);c.stroke()
    rect(c,x+38,y+6,11,2,'#a9a7a0');rect(c,x+38,y+11,11,2,'#a9a7a0');rect(c,x+50,y+36,2,60,'#c9c6bd')
def surf(w,h): s=cairo.ImageSurface(cairo.FORMAT_RGB24,w,h);return s,cairo.Context(s)
def out(name,s,m,seed,**k): save(name,finish(s,seed,**k),84);mm=finish(m,seed,0,0);save(name+'_e',cv2.resize(cv2.GaussianBlur(mm,(0,0),1.2),(mm.shape[1]//2,mm.shape[0]//2)),70)
r=np.random.RandomState(9);W=1024
# panel uy: 4 oraliq x 4 qavat (12 x 12 m)
s,c=surf(W,W);m_,m=surf(W,W);rect(c,0,0,W,W,'#c9bfab')
for j in range(4):
    for i in range(4):
        x,y=i*256,j*256;t=r.normal(0,.02);rect(c,x+2,y+2,252,252,[.79+t,.75+t,.675+t]);rect(c,x,y,256,3,'#8f8778');rect(c,x,y,3,256,'#8f8778')
        if i%2: # naqshli panel (Toshkent uylari uslubi)
            c.set_line_width(5);c.set_source_rgb(.70,.60,.46)
            for q in range(4): cx=x+34;cy=y+32+q*64;c.move_to(cx,cy-28);c.line_to(cx+20,cy);c.line_to(cx,cy+28);c.line_to(cx-20,cy);c.close_path();c.stroke()
        window(c,m,x+(86 if i%2 else 52),y+66,128 if i%2 else 150,122,r)
        if r.rand()<.45: ac(c,x+(160 if i%2 else 190),y+204,r)
out('panel',s,m_,90,dirt=.16)
# g'ishtli/suvoqli yangi uy: 4 x 4
s,c=surf(W,W);m_,m=surf(W,W);rect(c,0,0,W,W,'#d8cfc0')
for j in range(4):
    rect(c,0,j*256,W,14,'#efe9de');rect(c,0,j*256+14,W,6,'#000000',.2)
    for i in range(4):
        x,y=i*256,j*256;rect(c,x+44,y+34,168,196,'#eee8dd');rect(c,x+48,y+38,160,190,'#cfc6b6');window(c,m,x+60,y+48,136,170,r,'#4d4640',2);rect(c,x+50,y+176,156,3,'#2f2d2b')
        for q in range(13): rect(c,x+52+q*12,y+176,2.4,46,'#2f2d2b')
        rect(c,x+50,y+220,156,3,'#2f2d2b')
out('uy',s,m_,91,dirt=.12)
# shisha fasad: 8 x 4 oyna
s,c=surf(W,W);m_,m=surf(W,W)
sk=noise(W,3,5,93)
for j in range(4):
    for i in range(8):
        x,y=i*128,j*256;b=r.rand()*.10;q=sk[(y+100)%W,(x+60)%W];c0=[.36+q*.22+b,.45+q*.22+b,.52+q*.2+b];c1=[.17+b+q*.1,.23+b+q*.1,.28+b+q*.1];grad(c,x,y,128,256,c0,c1,.5)
        if r.rand()<.3: rect(c,x,y,128,60+r.rand()*130,'#cfccc2',.22)
        rect(c,x,y+206,128,50,'#2b343a',.75)
        if r.rand()<.36: z=.7+.3*r.rand();rect(m,x+4,y+6,120,196,[z,z*.82,z*.56]);rect(m,x+4,y+100+r.rand()*60,120,60,[z*.55,z*.42,z*.28])
        rect(c,x,y,7,256,'#aeb2b3');rect(c,x+7,y,3,256,'#000000',.35);rect(c,x,y+202,128,4,'#9da2a4');rect(c,x,y,128,5,'#aeb2b3')
out('shisha',s,m_,92,dirt=.07,grain=.012)
# tosh qoplama, tik derazalar (mehmonxona)
s,c=surf(W,W);m_,m=surf(W,W);rect(c,0,0,W,W,'#cbbfa9')
for j in range(8):
    for i in range(8): t=r.normal(0,.022);rect(c,i*128+1,j*128+1,126,126,[.80+t,.745+t,.655+t])
for j in range(4):
    for i in range(4):
        x,y=i*256+70,j*256+28;rect(c,x-6,y-4,130,214,'#000000',.22);q=.2*r.rand();grad(c,x,y,116,200,[.36+q,.42+q,.47+q],[.10,.12,.14],.4)
        if r.rand()<.6: rect(c,x,y,28,200,'#d8d0c0',.5);rect(c,x+88,y,28,200,'#d8d0c0',.5)
        rect(c,x+56,y,5,200,'#7a6548');rect(c,x,y,116,5,'#7a6548');rect(c,x,y+196,116,8,'#e2d8c6')
        if r.rand()<.45: z=.75+.25*r.rand();rect(m,x+5,y+5,50,190,[z,z*.72,z*.4]);rect(m,x+62,y+5,50,190,[z,z*.72,z*.4])
out('tosh',s,m_,94,dirt=.10)
# do'kon vitrinalari: 4 ta, 2048x512
s,c=surf(2048,512);kinds=['kiyim','non','choy','kitob']
for i,k in enumerate(kinds):
    x=i*512;grad(c,x,0,512,512,[.93,.84,.68],[.45,.36,.27],0)
    for q in range(6): c.set_source_rgba(1,.97,.85,.9);c.arc(x+50+q*82,36,9,0,7);c.fill()
    rect(c,x,400,512,112,'#6d5a47')
    if k=='kiyim':
        rect(c,x+20,120,472,5,'#3b3b3d')
        for q in range(34): cc=[.25+r.rand()*.55 for _ in 'abc'];g=np.mean(cc);cc=[g+(z-g)*.55 for z in cc];rect(c,x+26+q*13.6,125,12,150+r.rand()*60,cc)
        for q in range(3): bx=x+90+q*160;rect(c,bx-34,185,68,130,[[.45,.16,.18],[.82,.79,.72],[.18,.24,.34]][q]);rect(c,bx-30,310,26,130,'#2b2f38');rect(c,bx+4,310,26,130,'#2b2f38');c.set_source_rgb(.86,.80,.72);c.arc(bx,158,20,0,7);c.fill()
    elif k=='kitob':
        for a in range(4):
            rect(c,x+20,92+a*88,472,8,'#5c4029');xx=x+24
            while xx<x+478: w=6+r.rand()*14;g=.25+r.rand()*.45;rect(c,xx,92+a*88-(52+r.rand()*18),w-1,80 if 0 else 60,[g+r.rand()*.2,g*.85+r.rand()*.1,g*.75+r.rand()*.1]);xx+=w
            rect(c,x+20,92+a*88,472,8,'#5c4029')
    else:
        for a in range(3):
            rect(c,x+20,150+a*92,472,9,'#7a5a3c')
            for q in range(11):
                bx=x+48+q*42;by=138+a*92
                if k=='non': c.save();c.translate(bx,by-6);c.scale(20,13);c.arc(0,0,1,0,7);c.restore();c.set_source_rgb(.74+r.rand()*.1,.50+r.rand()*.08,.24);c.fill();c.save();c.translate(bx,by-8);c.scale(9,5);c.arc(0,0,1,0,7);c.restore();c.set_source_rgb(.88,.72,.45);c.fill()
                else: rect(c,bx-12,by-42,24,46,[[.20,.34,.30],[.62,.48,.25],[.55,.22,.18],[.85,.82,.72]][r.randint(4)]);rect(c,bx-9,by-30,18,14,'#e9e2cf')
        rect(c,x+20,400,300,80,'#8a6a4a')
    for q in range(5): rect(c,x+q*128-5,0,10,512,'#33373a')
    rect(c,x,0,512,12,'#33373a');rect(c,x,494,512,18,'#4a4a48');rect(c,x+300,250,6,70,'#c9c9c4')
a=finish(s,95,.05,.01);a=cv2.GaussianBlur(a,(0,0),1.1)*.7+a*.3;sh=np.zeros(a.shape[:2],np.float32)
for i in range(16): cv2.fillPoly(sh,[np.array([[i*128+10,500],[i*128+60,10],[i*128+96,10],[i*128+46,500]])],1)
a=a*.93+.085*cv2.GaussianBlur(sh,(0,0),7)[...,None];save('vitrina',a,84)
# aks uchun osmon rasmlari
for k,nm,e in(('sky','kun',1.),('esplanade','zal_env',.42),('sunset','oqshom',2.4)):
    q=np.load(f'hdr_{k}.npy')*e;q=q/(1+q*.35);save(nm,np.clip(q,0,1)**(1/2.2),80)

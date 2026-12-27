# lobbi: mehmonxona va bank birinchi qavati (12 x 5 m) - shisha ortida yoritilgan zal; led: mall ekrani
import sys;sys.argv=['x'];exec(open('/home/claude/dl/pol.py').read().split("N=2048;s=S(N,N,12.)")[0])
import random
W,H=2048,853;s=S(W,H,12.);c=s.c;rnd=random.Random(3)
def grad(x,y,w,h,stops,vert=True):
    g=cairo.LinearGradient(x,y,x if vert else x+w,y+h if vert else y)
    for t,col in stops: g.add_color_stop_rgb(t,*rgb(col))
    c.rectangle(x,y,w,h);c.set_source(g);c.fill()
Y=lambda m:5-m # m - poldan balandlik
grad(0,0,12,1.15,[(0,'#6a5236'),(1,'#c79a5f')]);grad(0,1.15,12,2.75,[(0,'#8a6a45'),(.5,'#6d5236'),(1,'#4a3826')]);grad(0,3.9,12,1.1,[(0,'#3d3126'),(1,'#7a6750')])
# orqa devor: yog'och panel, tosh, yoritilgan tokchalar
for i in range(48):
    x=i*.25;c.rectangle(x,1.2,.235,2.7);v=.30+.09*rnd.random();c.set_source_rgb(v*1.25,v*.92,v*.62);c.fill()
for x,w in((.6,2.0),(4.4,3.0),(9.0,2.2)):
    grad(x,1.45,w,2.1,[(0,'#e9c88f'),(1,'#a27a4a')])
    for k in range(int(w/.5)):
        for r in range(4): 
            c.rectangle(x+.06+k*.5,1.55+r*.5,.40,.40);c.set_source_rgb(*rgb(['#5b3f2a','#7c5836','#3f2c1e','#8c6a45'][rnd.randint(0,3)]));c.fill()
            c.rectangle(x+.12+k*.5+rnd.random()*.1,1.68+r*.5,.08+rnd.random()*.16,.27);c.set_source_rgb(*rgb(['#e6d2ac','#b5452f','#2f6f78','#d9b25c','#f2ead9'][rnd.randint(0,4)]));c.fill()
# shift chiroqlari
for i in range(24):
    x=.25+i*.5;g=cairo.RadialGradient(x,.55,0,x,.55,.22);g.add_color_stop_rgba(0,1,.95,.78,1);g.add_color_stop_rgba(.25,1,.88,.62,.8);g.add_color_stop_rgba(1,1,.8,.5,0);c.set_source(g);c.arc(x,.55,.22,0,7);c.fill()
c.rectangle(0,1.10,12,.05);c.set_source_rgb(1,.90,.66);c.fill()
# osma qandil
for x in(2.0,6.0,10.0):
    c.set_source_rgb(.2,.15,.1);c.set_line_width(.015);c.move_to(x,.0);c.line_to(x,1.5);c.stroke()
    for k in range(7): a=(k-3)*.13;g=cairo.RadialGradient(x+a,1.62,0,x+a,1.62,.12);g.add_color_stop_rgba(0,1,.97,.85,1);g.add_color_stop_rgba(.4,1,.85,.55,.9);g.add_color_stop_rgba(1,1,.7,.3,0);c.set_source(g);c.arc(x+a,1.62,.12,0,7);c.fill()
# ustunlar
for x in(3.3,7.9,11.6): grad(x,.9,.42,3.5,[(0,'#b89a74'),(.35,'#e4cfa8'),(1,'#8a7050')],False)
# qabulxona stoli, divan, gul
def odam(x,h,ust,shim,soch='#2b211b',y0=4.55):
    k=h/1.75;hd=y0-h
    def e(cx,cy,rx,ry,col): c.save();c.translate(cx,cy);c.scale(rx,ry);c.arc(0,0,1,0,7);c.restore();c.set_source_rgb(*rgb(col));c.fill()
    for d in(-.075,.075): c.rectangle(x+d*k-.065*k,y0-.86*k,.13*k,.86*k);c.set_source_rgb(*rgb(shim));c.fill()
    c.move_to(x-.23*k,hd+.36*k);c.curve_to(x-.12*k,hd+.27*k,x+.12*k,hd+.27*k,x+.23*k,hd+.36*k);c.line_to(x+.19*k,y0-.80*k);c.line_to(x-.19*k,y0-.80*k);c.close_path();c.set_source_rgb(*rgb(ust));c.fill()
    for d in(-1,1): c.move_to(x+d*.22*k,hd+.37*k);c.line_to(x+d*.27*k,hd+.92*k);c.set_line_width(.085*k);c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_source_rgb(*rgb(ust));c.stroke()
    e(x,hd+.13*k,.095*k,.125*k,'#c99a78');e(x,hd+.075*k,.105*k,.085*k,soch)
odam(5.5,1.72,'#22262d','#22262d',y0=4.25);odam(6.3,1.66,'#e8e2d6','#2c3036',y0=4.25);
grad(4.7,3.35,2.4,.85,[(0,'#d9c39c'),(1,'#8e7350')]);c.rectangle(4.62,3.30,2.56,.08);c.set_source_rgb(*rgb('#f0e4cb'));c.fill()
odam(1.5,1.74,'#4b5a6b','#262a30');odam(1.95,1.64,'#a8433a','#2d2f36','#3a2417');odam(8.9,1.76,'#d8d2c4','#3c4148');odam(10.5,1.68,'#3b6b62','#22252b')
for x in(2.6,8.45,11.2):
    grad(x-.22,4.15,.44,.5,[(0,'#e6e0d4'),(1,'#a59c8c')])
    for k in range(26): a=-1.57+(rnd.random()-.5)*2.3;l=.45+rnd.random()*.55;c.move_to(x,4.18);c.curve_to(x+math.cos(a)*l*.4,4.18+math.sin(a)*l*.6,x+math.cos(a)*l*.8,4.18+math.sin(a)*l*.9,x+math.cos(a)*l,4.2+math.sin(a)*l*.8);c.set_line_width(.045);c.set_source_rgb(.16+.12*rnd.random(),.30+.18*rnd.random(),.13);c.stroke()
A=s.arr();A=cv2.GaussianBlur(A,(0,0),1.1);v=noise(2048,(6,12,24),5)[:H];A*=(.86+.18*v)[...,None]
# shisha ustidagi romlar
B=S(W,H,12.);c2=B.c;c2.set_source_rgb(0,0,0);c2.paint()
def rm(x,y,w,h,col='#ffffff'): c2.rectangle(x,y,w,h);c2.set_source_rgb(*rgb(col));c2.fill()
for i in range(9): rm(i*1.5-.035,0,.07,5)
rm(0,.0,12,.14);rm(0,1.55,12,.06);rm(0,4.86,12,.14)
M=(B.arr()[...,0:1]/255);fr=np.array([44,40,36],np.float32)*(1+.0*M);sh=np.clip(np.linspace(1.08,.80,H)[:,None,None],0,2);A=A*sh;A=A*(1-M)+fr*M
out(A,'lobbi',90)
g=(1-M[...,0]);h=cv2.GaussianBlur(M[...,0],(0,0),1.5)*6;dx=np.roll(h,-1,1)-np.roll(h,1,1);dy=np.roll(h,-1,0)-np.roll(h,1,0);n=np.dstack([np.ones_like(h),dy*.5,-dx*.5]);n/=np.linalg.norm(n,axis=2,keepdims=True);sz=(1024,428)
cv2.imwrite(O+'lobbi_n.webp',(cv2.resize((n+1)*127.5,sz,interpolation=cv2.INTER_AREA)).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
orm=np.dstack([(g*.30)*255,(g*.06+(1-g)*.4)*255,np.full_like(g,255)]);cv2.imwrite(O+'lobbi_r.webp',cv2.resize(orm,(512,212),interpolation=cv2.INTER_AREA).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
# LED ekran: 48 x 8 nisbat
W,H=3072,512;s=S(W,H,48.);c=s.c
g=cairo.LinearGradient(0,0,48,0)
for t,col in((0,'#06324f'),(.25,'#0b5f7c'),(.5,'#0a2f57'),(.75,'#14586b'),(1,'#06324f')): g.add_color_stop_rgb(t,*rgb(col))
c.rectangle(0,0,48,8);c.set_source(g);c.fill()
for k in range(5): # ipak to'lqinlar
    for sgn in(0,1):
        c.move_to(0,8);xs=np.linspace(0,48,200)
        for x in xs: c.line_to(x,4.6+k*.62+math.sin(x*2*math.pi/48*(2+k%2)+k*1.3)*(1.1-.12*k))
        c.line_to(48,8);c.close_path();c.set_source_rgba(*rgb(['#1fb6b0','#e0a93e','#c44d32','#1a7f9e','#f0d79a'][k]),.30);c.fill();break
for i in range(12): 
    x=i*4+2
    for r,col in((.95,'#f0d79a'),(.80,'#0a2f57'),(.62,'#1fb6b0'),(.42,'#f7ecd2'),(.22,'#c44d32')): s.poly(star(x,.0,r,8,.77),col);s.poly(star(x-2,8,r,8,.77),col)
c.select_font_face('DejaVu Sans',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD)
def yoz(t,x,y,z,col='#ffffff'):
    c.set_font_size(z);e=c.text_extents(t);c.move_to(x-e[2]/2-e[0],y+z*.36);c.set_source_rgb(*rgb(col));c.show_text(t)
yoz('TASHKENT CITY MALL',12,3.4,1.7);yoz('XUSH KELIBSIZ',12,5.35,1.05,'#ffd98a');yoz('YANGI KOLLEKSIYA',36,3.4,1.8);yoz('AVTOSALON  ·  1-QAVAT',36,5.35,1.05,'#ffd98a')
A=s.arr();yy,xx=np.mgrid[0:H,0:W];A*=(.90+.10*((xx%4)<3)*((yy%4)<3))[...,None];out(A,'led',90)

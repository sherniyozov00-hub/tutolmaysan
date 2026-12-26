from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,glob,os,cairocffi as cairo,math
O='/home/claude/runner/m/'
N={'Male_Adult_06':'m06','Male_Adult_07':'m07','Male_Adult_10':'m10','Male_Adult_20':'m20','Sports_Male_04':'s04','Female_Adult_07':'f07','Female_Adult_05':'f05','Female_Adult_01':'f01','Female_Adult_04':'f04','Sports_Female_02':'s02','Security_Male_01':'guard'}
def sv(im,name,q=84): im.save(O+name+'.webp',quality=q,method=6)
def pat(kind,n=1024):
    s=cairo.ImageSurface(cairo.FORMAT_RGB24,n,n);c=cairo.Context(s);H=lambda h:[int(h[i:i+2],16)/255 for i in(1,3,5)]
    r=np.random.RandomState(4)
    if kind=='adras':
        c.set_source_rgb(*H('#e9e0cb'));c.paint();W=n/7
        cols=['#7d1f35','#1f5a5c','#b9822b','#2b2f56']
        for i in range(-1,9):
            for j in range(-1,8):
                cx=i*W+W/2;cy=j*W*1.5+(W*.75 if i%2 else 0)
                for k,(sz,col) in enumerate([(1,cols[(i+j)%4]),(.66,'#e9e0cb'),(.42,cols[(i+j+1)%4])]):
                    # ikat: qirrasi tishli
                    pts=[]
                    for t in range(60):
                        a=t/60*2*math.pi; q=abs(math.cos(a))+abs(math.sin(a)); R=sz/q
                        pts.append((cx+math.cos(a)*R*W*.52+r.randn()*1.2,cy+math.sin(a)*R*W*.78+r.randn()*7*sz))
                    c.move_to(*pts[0]);[c.line_to(*p) for p in pts[1:]];c.close_path();c.set_source_rgb(*H(col));c.fill()
    if kind=='beqasam':
        x=0;cols=['#23463d','#c8a24a','#5a1f33','#d9cdb2','#23463d','#1f3558','#8f3a2c','#c8a24a'];i=0
        while x<n: 
            w=[10,3,14,4,8,12,6,3][i%8]*n/1024*1.25;c.set_source_rgb(*H(cols[i%8]));c.rectangle(x,0,w+1,n);c.fill();x+=w;i+=1
    if kind=='zar':
        c.set_source_rgb(*H('#3c1022'));c.paint();W=n/8;c.set_source_rgb(*H('#c79a3f'))
        for i in range(9):
            for j in range(9):
                cx=i*W+(W/2 if j%2 else 0);cy=j*W
                for k in range(6):
                    a=k*math.pi/3;c.save();c.translate(cx,cy);c.rotate(a);c.scale(W*.09,W*.22);c.arc(0,-1,1,0,7);c.restore();c.fill()
                c.arc(cx,cy,W*.07,0,7);c.fill();c.set_line_width(2.4);c.arc(cx,cy,W*.46,0,7);c.stroke()
    a=np.frombuffer(s.get_data(),np.uint8).reshape(n,s.get_stride()//4,4)[:,:n,2::-1].astype(np.float32)/255
    # mato to'qimasi
    yy,xx=np.mgrid[0:n,0:n];return a*(1+.05*np.sin(xx*2.1)[...,None]+.04*np.sin(yy*2.3)[...,None])
def dye(im,mask,kind,ref):
    a=np.asarray(im).astype(np.float32)/255;l=a.mean(2);m=Image.fromarray((mask*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.2));m=np.asarray(m)[...,None]/255.
    sh=np.clip(l/np.median(l[mask]),.25,1.5)[...,None]**.85
    return Image.fromarray((np.clip(a*(1-m)+pat(kind)*sh*ref*m,0,1)*255).astype(np.uint8))
def hsv(im): h=np.asarray(im.convert('HSV')).astype(np.float32)/255;return h[...,0],h[...,1],h[...,2]
yy,xx=np.mgrid[0:1024,0:1024]/1024.
for d,k in N.items():
    for f in glob.glob(f'a/{d}/*.tga'):
        t='_'.join(os.path.basename(f)[:-4].split('_')[1:]);im=Image.open(f)
        if t.startswith('body_color'):
            b=im.convert('RGB').resize((1024,1024),Image.LANCZOS);h,s,v=hsv(b)
            if k=='guard':
                x=Image.new('RGBA',(1024,1024),(0,0,0,0));dr=ImageDraw.Draw(x);F=[p for p in glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True) if 'Sans' in p or 'Rubik' in p][0];ft=ImageFont.truetype(F,58)
                w=dr.textlength('QO‘RIQCHI',font=ft);tx=Image.new('RGBA',(int(w)+8,76),(0,0,0,0));ImageDraw.Draw(tx).text((4,2),'QO‘RIQCHI',font=ft,fill=(232,232,224,240));tx=tx.rotate(180)
                W=int(1024*.185);tx=tx.resize((W,int(tx.height*W/tx.width*1.35)),Image.LANCZOS);x.paste(tx,(int(1024*.5)-W//2,int(1024*.2)));b=Image.alpha_composite(b.convert('RGBA'),x).convert('RGB')
            sv(b,k+'_b')
            if k=='m06': sv(dye(b,((h<.04)|(h>.94))&(s>.62)&(v>.2)&(xx>.0)&(yy>.02)&((yy<.86)),'adras',1),'m06_adras')
            if k=='f01': 
                m=(h>.88)&(s>.28)&(v>.25); sv(dye(b,m,'adras',1),'f01_adras')
            if k=='m07':
                m=(((xx>.27)&(xx<.75)&(yy<.86))|((yy>.43)&(yy<.83)&((xx<.29)|(xx>.71))))&(s<.33)&(v>.08); 
                for q in('beqasam','zar'): sv(dye(b,m,q,1),'m07_'+q)
            if k=='f05':
                m=(s<.62)&(((yy>.02)&(yy<.52)&(xx>.32)&(xx<.68))|((yy>.27)&(yy<.52))|((yy>.5)&(yy<.77)&(xx>.3)&(xx<.7)))&((h<.07)|(h>.9))&(v>.35)
                for q in('beqasam','zar'): sv(dye(b,m,q,1),'f05_'+q)
        elif t=='body_normal': sv(im.convert('RGB').resize((1024,1024),Image.LANCZOS),k+'_bn',80)
        elif t=='head_color': sv(im.convert('RGB').resize((768,768),Image.LANCZOS),k+'_h')
        elif t=='head_normal': sv(im.convert('RGB').resize((512,512),Image.LANCZOS),k+'_hn',80)
        elif t=='opacity_color': sv(im.convert('RGBA').resize((512,512),Image.LANCZOS),k+'_o')
        elif t=='equipment_color': sv(im.convert('RGB').resize((512,256),Image.LANCZOS),k+'_e')
L=['m06_adras','f01_adras','m07_beqasam','m07_zar','f05_beqasam','f05_zar','guard_b'];im=Image.new('RGB',(7*280,280))
for i,n in enumerate(L): im.paste(Image.open(O+n+'.webp').convert('RGB').resize((276,276)),(i*280,0))
im.save('tx2.png')
# sochni to'q jigarrang qilish
def dark(n,m,q=84):
    a=np.asarray(Image.open(O+n+'.webp').convert('RGBA')).astype(np.float32);l=a[...,:3].mean(2,keepdims=True);d=(a[...,:3]*.45+l*.55)*np.array([.34,.27,.23]);a[...,:3]=a[...,:3]*(1-m[...,None])+d*m[...,None];im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    im=im if n.endswith('_o') else im.convert('RGB');im.save(O+n+'.webp',quality=q,method=6)
m=Image.new('L',(700,700),255);d=ImageDraw.Draw(m);d.polygon([(222,215),(228,150),(262,108),(350,82),(438,108),(476,150),(482,215),(512,205),(552,215),(585,262),(700,330),(700,430),(650,440),(480,515),(340,640),(340,700),(0,700),(0,330),(115,262),(148,215),(190,205)],fill=0);m=m.filter(ImageFilter.GaussianBlur(9)).resize((768,768))
dark('f01_h',np.asarray(m)/255.);dark('f01_o',np.ones((512,512)))

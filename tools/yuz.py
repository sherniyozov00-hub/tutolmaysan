from PIL import Image,ImageDraw,ImageFilter
import numpy as np,glob,os,json,base64
O='/home/claude/runner/m/'
N={'Male_Adult_06':'m06','Male_Adult_07':'m07','Male_Adult_10':'m10','Male_Adult_20':'m20','Sports_Male_04':'s04','Female_Adult_07':'f07','Female_Adult_05':'f05','Female_Adult_01':'f01','Female_Adult_04':'f04','Sports_Female_02':'s02','Security_Male_01':'guard'}
WARM={'m06':.8,'m20':1,'s04':.7,'f07':.7,'f01':.35,'f04':.7,'guard':.6,'f05':.2}
HAIR={'m06':([(215,170),(232,118),(268,92),(330,80),(400,84),(430,110),(465,165),(480,215),(505,205),(556,215),(570,270),(700,350)],.85,(.42,.34,.29)),'f01':([(222,215),(228,150),(262,108),(350,82),(438,108),(476,150),(482,215),(512,205),(552,215),(585,262),(700,330)],1,(.34,.27,.23)),'f04':([(200,215),(215,150),(250,112),(350,86),(450,112),(485,150),(500,215),(520,190),(560,200),(580,262),(700,330)],1,(.30,.24,.20)),'f07':([(215,215),(225,150),(260,110),(350,86),(440,110),(478,150),(485,215),(512,205),(552,215),(585,262),(700,330)],.6,(.55,.47,.42))}
def warm(a,k): 
    l=a.mean(2,keepdims=True);return a*(1-k*np.array([.05,.13,.22]))
def dark(a,m,c): l=a.mean(2,keepdims=True);d=(a*.4+l*.6)*np.array(c);return a*(1-m[...,None])+d*m[...,None]
S=1536
for d,k in N.items():
    f=glob.glob(f'a/{d}/*head_color.tga')[0];im=Image.open(f).convert('RGB').resize((S,S),Image.LANCZOS);a=np.asarray(im).astype(np.float32)/255
    if k in WARM: a=warm(a,WARM[k])
    if k in HAIR:
        p,st,c=HAIR[k];q=p[:-1];sk=[p[0]]+q[1:]+[p[-1],(700,440)];left=[(700-x if False else x,y) for x,y in sk]
        poly=[(190,205),(148,215),(115,262),(0,p[-1][1]),(0,700),(345,700)] if False else None
        m=Image.new('L',(700,700),255);dr=ImageDraw.Draw(m);L=[(0,p[-1][1]),(115,262),(148,215),(190,205)]+p+[(700,430),(650,440),(480,515),(345,640),(345,700),(0,700)];dr.polygon(L,fill=0)
        if k[0]=='m': dr.rectangle((0,430,700,700),fill=0)
        m=np.asarray(m.filter(ImageFilter.GaussianBlur(8)).resize((S,S)))/255.*st;a=dark(a,m,c)
    # ko'z: jigarrang gavhar
    yy,xx=np.mgrid[0:S,0:S]/S;cx,cy=.264,.932;r=np.hypot(xx-cx,yy-cy);reg=a[int(.90*S):int(.965*S),int(.235*S):int(.295*S)];l=a.mean(2)
    m=np.clip((.0185-r)/.0025,0,1);t=np.clip(l*1.0,0,1)[...,None]*np.array([.62,.36,.20])*1.25;hi=(l>.8);a=np.where((m[...,None]>0)&~hi[...,None],a*(1-m[...,None])+t*m[...,None],a)
    Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(O+k+'_h.webp',quality=86,method=6)
    g=glob.glob(f'a/{d}/*head_normal.tga')[0];Image.open(g).convert('RGB').resize((1024,1024),Image.LANCZOS).save(O+k+'_hn.webp',quality=82,method=6)
    for t in ['b','adras','beqasam','zar']:
        p=O+f'{k}_{t}.webp'
        if k in WARM and os.path.exists(p) and k!='guard': x=np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255;x=warm(x,WARM[k]*(1 if t=='b' else .5));Image.fromarray((x*255).astype(np.uint8)).save(p,quality=84,method=6)
    if k in('m06','f04','f07'):
        p=O+k+'_o.webp';o=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255;o[...,:3]=dark(o[...,:3],np.full(o.shape[:2],HAIR[k][1]),HAIR[k][2]);Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).save(p,quality=84,method=6)

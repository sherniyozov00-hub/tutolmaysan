import cv2,numpy as np
im=cv2.imread('/home/claude/dl/foto/00.jpg')
S=1.5;ox,oy=960,60
def R(q,w,h,n):
    p=np.float32([[x/S+ox,y/S+oy] for x,y in q]);d=np.float32([[0,0],[w,0],[w,h],[0,h]])
    o=cv2.warpPerspective(im,cv2.getPerspectiveTransform(p,d),(w,h),flags=cv2.INTER_CUBIC);cv2.imwrite(n,o);return o
# burchaklar: yuqori-chap, yuqori-o'ng, pastki-o'ng, pastki-chap (a.png koordinatasi)
a=R([(88,348),(229,228),(264,1200),(90,1258)],620,1560,'r1.png') # oq shaft yuqori
b=R([(88,1318),(262,1262),(287,1822),(88,1800)],620,900,'r2.png') # oq pastki
c=R([(272,345),(386,268),(470,1812),(318,1812)],560,2300,'r3.png') # jigarrang chap yuz
d=R([(440,630),(565,690),(652,1800),(492,1800)],560,1700,'r4.png') # jigarrang o'ng yuz pastki
e=R([(530,205),(612,258),(668,905),(585,878)],420,1150,'r5.png') # shisha
g=R([(770,868),(1108,775),(1228,1535),(850,1592)],1000,1300,'r6.png') # ofis minorasi
H=2300;c2=np.zeros((H,0,3),np.uint8)
def P(o):
    q=np.zeros((H,o.shape[1]+20,3),np.uint8);q[:o.shape[0],:o.shape[1]]=o[:H];return q
cv2.imwrite('rek.png',np.hstack([P(np.vstack([a[:1390],b])) ,P(c),P(d),P(e)]));cv2.imwrite('rek2.png',g)

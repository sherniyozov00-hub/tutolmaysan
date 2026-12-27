# suratdagi va o'yindagi bir xil joylarning o'rtacha rangi
from sol import *
import sys
P3={'osmon tepa':(700,60,120,60),'osmon past':(650,560,100,40),'Summit shimol':(180,420,120,120),'Summit gʻarb':(335,420,30,120),'Summit toj N':(200,150,110,20),'Summit toj W':(350,110,30,40),'Summit oʻzak':(405,480,25,60),'mall koʻzgu':(620,695,160,14),'mall oq':(620,745,200,25),'LED koʻk':(700,805,200,8),'LED siyoh':(700,822,200,8),'JW oyna':(1030,490,100,40),'JW toj':(1020,440,130,8),'turar':(820,540,90,60),'turar toj':(820,503,90,12)}
P2={'Hilton N':(225,620,40,120),'Hilton oʻrta':(285,640,30,120),'SQB N':(660,520,40,90),'SQB E':(600,520,30,90),'Aloqa shisha':(985,560,30,60),'Aloqa lamel':(1035,680,80,100),'Aloqa toʻq':(885,560,40,120),'BoMI past':(835,740,45,60),'BoMI lamel':(840,630,40,60)}
def olch(a,b,P,dy=0):
    for n,(x,y,w,h) in P.items():
        f=lambda i,d=0:np.asarray(i)[y+d:y+d+h,x:x+w,:3].reshape(-1,3);A,B=f(a),f(b,dy);print(f'{n:14s} surat {A.mean(0).round().astype(int)} ±{A.mean(1).std():.0f}   oyin {B.mean(0).round().astype(int)} ±{B.mean(1).std():.0f}')
if __name__=='__main__':
    for cam,ph,P,s,l,dy in(('cam3.npy','tashkent-city-park/3.jpg',P3,560,True,8),('cam4.npy','tashkent-city-park/2.jpg',P2,250,False,55)):
        solish(np.load('/home/claude/bake/'+cam),1280,960,PH+ph,'x.png',s=s,local=l);a=Image.open(PH+ph).convert('RGB');b=Image.open('z0.png').convert('RGB');b.save(f'c_{cam[:4]}.png');olch(a,b,P,dy);print()

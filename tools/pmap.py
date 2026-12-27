import json,numpy as np,cv2
d=json.load(open('/home/claude/runner/city.json'))
x0,z0,S=-1560,560,2.6;W,H=int(900*S),int(920*S)
v=np.full((H,W,3),235,np.uint8);P=lambda p:((np.asarray(p,float).reshape(-1,2)/10-[x0,z0])*S).round().astype(np.int32)
for g in d['G']:
    if g[0]==2: cv2.fillPoly(v,[P(g[1])],(200,215,225))
for g in d['G']:
    if g[0]==0: cv2.fillPoly(v,[P(g[1])]+[P(h) for h in g[2]],(120,200,130))
for g in d['G']:
    if g[0]==1: cv2.fillPoly(v,[P(g[1])]+[P(h) for h in g[2]],(230,190,40))
for r in d['R']: cv2.polylines(v,[P(r[2])],False,(120,120,125) if r[0]<4 else (170,190,215),max(1,int(r[1]/10*S)))
for i,b in enumerate(d['B']): cv2.fillPoly(v,[P(b[0])],(150,150,190));c=P(b[0]).mean(0).astype(int);cv2.putText(v,str(b[1]//10),tuple(c.tolist()),0,.5,(0,0,120),1)
cv2.polylines(v,[P(d['route'])],False,(0,60,255),2)
for x in range(-1500,-660,100): cv2.line(v,(int((x-x0)*S),0),(int((x-x0)*S),H),(90,90,90),1);cv2.putText(v,str(x),(int((x-x0)*S)+3,16),0,.6,(0,0,0),2)
for z in range(600,1480,100): cv2.line(v,(0,int((z-z0)*S)),(W,int((z-z0)*S)),(90,90,90),1);cv2.putText(v,str(z),(3,int((z-z0)*S)-3),0,.6,(0,0,0),2)
cv2.imwrite('/home/claude/t/pmap.png',v)

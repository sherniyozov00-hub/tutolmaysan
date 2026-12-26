import json,cv2,numpy as np,heapq
D=json.load(open('/home/claude/dl/map_toshkent-gta/data/tashkent.json'))
P=lambda px:(px[0]*30-28500,px[1]*30-28500)
adj={}
for i,r in enumerate(D['roads']):
    if r['t']>4: continue
    p=[tuple(r['p'][k:k+2]) for k in range(0,len(r['p']),2)]
    for a,b in zip(p,p[1:]):
        L=np.hypot(a[0]-b[0],a[1]-b[1]); 
        if L<1: continue
        pen={0:1,1:1.15,2:1.5,3:2,4:2.6}[r['t']]*(1.0 if r['w']>=60 else 1.6)
        adj.setdefault(a,[]).append((b,L*pen,i)); adj.setdefault(b,[]).append((a,L*pen,i))
seen=set();best=[]
for n0 in adj:
    if n0 in seen: continue
    st=[n0];comp=[];seen.add(n0)
    while st:
        u=st.pop();comp.append(u)
        for v,_,_ in adj[u]:
            if v not in seen: seen.add(v);st.append(v)
    if len(comp)>len(best): best=comp
nodes=np.array(best); used={}
def near(q): return tuple(nodes[np.argmin(((nodes-np.array(q))**2).sum(1))])
def path(a,b):
    d={a:0};pr={};h=[(0,a)]
    while h:
        c,u=heapq.heappop(h)
        if u==b: break
        if c>d[u]: continue
        for v,w,i in adj[u]:
            k=used.get((min(u,v),max(u,v)),0); nc=c+w*(1+6*k)
            if nc<d.get(v,1e18): d[v]=nc;pr[v]=(u,i);heapq.heappush(h,(nc,v))
    o=[];u=b
    while u!=a: o.append((u,pr[u][1]));u=pr[u][0]
    o.append((a,None));o.reverse()
    for (x,_),(y,_) in zip(o,o[1:]): e=(min(x,y),max(x,y)); used[e]=used.get(e,0)+1
    return o
# mall binosi
mall=[b for b in D['buildings'] if cv2.pointPolygonTest(np.array(b['p'],np.float32).reshape(-1,1,2),P((685,1255)),False)>0]
for b in mall: a=np.array(b['p']).reshape(-1,2);print('mall',a.min(0),a.max(0),b['h'],len(a),a.tolist()[:14])
W=[(572,1168),(655,1180),'mall',(640,1322),(632,1425),(712,1440),(900,1447),(1100,1505),(1145,1518),(1385,1465),(1496,1440),(1475,1240),(1220,1160),(1025,1100),(745,1075),(415,1040),(236,1024),(100,920),(70,964),(130,890),(215,776),(318,794),(408,950),(414,1040),(400,1200),(405,1400),(632,1425)]
if __name__=='__main__':
    im=cv2.imread('/home/claude/t/map.png');full=[];cur=None
    for w in W[:2]+W[3:]:
        n=near(P(w));print(w,((np.array(n)+28500)/30).round())
        if cur is not None: full+=path(cur,n)
        cur=n
    pts=np.array([f[0] for f in full]);print(len(pts),np.hypot(*np.diff(pts,axis=0).T).sum()/10)
    cv2.polylines(im,[((pts+28500)/30).astype(np.int32)],False,(255,0,255),4,cv2.LINE_AA)
    cv2.imwrite('/home/claude/t/map2.png',im[700:1700,0:1700])

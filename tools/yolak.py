import json
d=json.loads(json.loads(open('joy2.txt').read().strip()))
X=[4+.3*i for i in range(len(d['1'][0]))];out={}
for q in ('1','-1'):
    G=d[q];n=len(G);C=[]
    for k,row in enumerate(G):
        z=-120+2*k;c=[]
        for i,x in enumerate(X):
            # juft odam: x va x+.75; atrofi .4 m bo'sh bo'lsin
            near=[row[j]=='1' for j in range(len(X)) if x-.45<=X[j]<=x+.75+.45]
            bad=any(near) or x+1.2>13 or (abs(z)<13 and (x-.5)**2+z*z<10.6**2) or x<4.6
            c.append(1e3 if bad else abs(x-6.5)*.15)
        C.append(c)
    D=[C[0]];P=[]
    for k in range(1,n):
        r=[];p=[]
        for i in range(len(X)):
            b=min(range(max(0,i-4),min(len(X),i+5)),key=lambda j:D[-1][j]+abs(i-j)*.6)
            r.append(D[-1][b]+abs(i-b)*.6+C[k][i]);p.append(b)
        D.append(r);P.append(p)
    i=min(range(len(X)),key=lambda j:D[-1][j]);tot=D[-1][i];s=[i]
    for p in reversed(P): i=p[i];s.append(i)
    s=s[::-1];out[q]=[round(X[i],1) for i in s];print(q,tot,[ -120+2*k for k,i in enumerate(s) if C[k][i]>=1e3])
print(json.dumps(out).replace(' ',''))
